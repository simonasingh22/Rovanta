import { useState, useEffect } from 'react'
import { DEMO_PROJECTS, DEMO_DEPLOYMENTS, DEMO_RELEASE_READINESS, DEMO_STATS } from './demoData'

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'

function demoApi(path, method) {
  if (method !== 'GET') {
    throw Error('Read-only demo mode: write operations are disabled without a live backend.')
  }

  const [pathname, query = ''] = path.split('?')
  const params = new URLSearchParams(query)

  if (pathname === '/health') {
    return { status: 'ok', workspace: 'demo', connected: true, timestamp: new Date().toISOString() }
  }
  if (pathname === '/projects') return DEMO_PROJECTS
  if (pathname.startsWith('/projects/')) {
    const id = pathname.slice('/projects/'.length)
    const project = DEMO_PROJECTS.find(p => p._id === id)
    if (!project) throw Error('Project not found')
    return project
  }
  if (pathname === '/deployments/stats') return DEMO_STATS
  if (pathname === '/deployments') {
    const projectId = params.get('projectId')
    const environment = params.get('environment')
    const status = params.get('status')
    const search = (params.get('search') || '').trim().toLowerCase()
    const sortBy = ['createdAt', 'version', 'status', 'environment'].includes(params.get('sortBy'))
      ? params.get('sortBy') : 'createdAt'
    const sortOrder = params.get('sortOrder') === 'asc' ? 1 : -1
    const page = Math.max(1, parseInt(params.get('page'), 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(params.get('limit'), 10) || 10))

    const filtered = DEMO_DEPLOYMENTS.filter(d =>
      (!projectId || d.project?._id === projectId) &&
      (!environment || d.environment === environment) &&
      (!status || d.status === status) &&
      (!search || [d.version, d.branch, d.commitHash].some(v => v?.toLowerCase().includes(search)))
    ).sort((a, b) => {
      const av = sortBy === 'createdAt' ? Date.parse(a.createdAt) : String(a[sortBy] || '')
      const bv = sortBy === 'createdAt' ? Date.parse(b.createdAt) : String(b[sortBy] || '')
      return av < bv ? -sortOrder : av > bv ? sortOrder : 0
    })

    const total = filtered.length
    const start = (page - 1) * limit
    return {
      data: filtered.slice(start, start + limit),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    }
  }
  if (pathname.startsWith('/deployments/')) {
    const id = pathname.slice('/deployments/'.length)
    const deployment = DEMO_DEPLOYMENTS.find(d => d._id === id)
    if (!deployment) throw Error('Deployment not found')
    return deployment
  }
  if (pathname.startsWith('/release-readiness/')) {
    const id = pathname.slice('/release-readiness/'.length)
    const report = DEMO_RELEASE_READINESS[id]
    if (!report) throw Error('Release readiness not found for this deployment')
    return report
  }

  throw Error('Unsupported demo API path: ' + pathname)
}

export async function api(path, method = 'GET', body, signal) {
  if (import.meta.env && import.meta.env.VITE_DEMO_MODE === 'true') {
    return demoApi(path, method)
  }
  const response = await fetch((import.meta.env.VITE_API_URL || '/api') + path, {
    method, signal,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(body)
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success) throw Error(result?.error || 'API unavailable. Check the server connection.')
  return result.data
}

export function useData(path) {
  const [revision, setRevision] = useState(0)
  const [state, setState] = useState({})
  useEffect(() => {
    const controller = new AbortController()
    const settle = result => {
      if (!controller.signal.aborted) setState({ path, revision, ...result })
    }
    api(path, 'GET', undefined, controller.signal)
      .then(data => settle({ data }), error => settle({ error: error.message }))
    return () => controller.abort()
  }, [path, revision])
  return {
    ...(state.path === path && state.revision === revision ? state : {}),
    replace: data => setState({ path, revision, data }),
    reload: () => setRevision(n => n + 1)
  }
}
