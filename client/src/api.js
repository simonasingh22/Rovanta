import { useState, useEffect } from 'react'

export async function api(path, method = 'GET', body, signal) {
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
