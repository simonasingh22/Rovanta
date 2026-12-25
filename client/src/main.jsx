import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom'
import { Onboarding, CreateLink } from './Onboarding'
import { Analytics } from './Summary'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.js'
import FolderGit2 from 'lucide-react/dist/esm/icons/folder-git-2.js'
import Rocket from 'lucide-react/dist/esm/icons/rocket.js'
import CircleCheck from 'lucide-react/dist/esm/icons/circle-check.js'
import { Notice, Title, Load } from './ui'
import { api, useData, DEMO_MODE } from './api'
import Projects from './Projects'
import { Deployments, Details, Table } from './Deployments'
import './style.css'

const workspaces = {
  demo: 'http://127.0.0.1:5174',
  live: 'http://localhost:5173'
}

async function checkWorkspace(base) {
  if (import.meta.env.VITE_DEMO_MODE === 'true' && base === (import.meta.env.VITE_API_URL || '/api')) {
    const health = await api('/health')
    if (!health.connected || !Object.hasOwn(workspaces, health.workspace)) throw Error('Workspace unavailable')
    return health.workspace
  }
  const response = await fetch(base + '/health', {
    cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(3500)
  })
  const health = await response.json()
  if (!response.ok || !health.connected || !Object.hasOwn(workspaces, health.workspace)) {
    throw Error('Workspace unavailable')
  }
  return health.workspace
}

function WorkspaceSwitch() {
  const [mode, setMode] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const demo = mode === 'demo'
  const target = demo ? 'live' : 'demo'
  const local = ['localhost', '127.0.0.1'].includes(location.hostname)

  async function identify() {
    setError('')
    try {
      setMode(await checkWorkspace(import.meta.env.VITE_API_URL || '/api'))
    } catch {
      setMode('unknown')
    }
  }
  useEffect(() => { identify() }, [])

  async function switchWorkspace() {
    setBusy(true)
    setError('')
    try {
      const url = workspaces[target]
      if (await checkWorkspace(url + '/api') !== target) throw Error('Wrong workspace')
      location.assign(url)
    } catch {
      setError(demo ? 'Live unavailable. Start the live API and client, then retry.' :
        'Demo unavailable. Run node server/demo.js from the project root, then retry.')
      setBusy(false)
    }
  }

  return <section className={'workspace '+mode} aria-label="Workspace">
    {mode === 'unknown' ? <button onClick={identify}>Retry workspace check</button> :
      !mode ? <small>Checking workspace…</small> : <>
        <b>{demo ? 'Demo Mode' : 'Live Workspace'}</b>{demo && <small>Sample data · read-only</small>}
        {local && <button disabled={busy} onClick={switchWorkspace}>
          {busy ? 'Checking…' : demo ? 'Return to Live Workspace' : 'Open Demo Workspace'} →
        </button>}
      </>}
    {error && <small role="alert">{error}</small>}
  </section>
}

function Dashboard() {
  const stats = useData('/deployments/stats')
  return <>
    <Load resource={stats}>{s => <>
      <Title title="Release command center" subtitle="Plan confidently. Release reliably.">
        {!DEMO_MODE && <div className="actions">{s.totalProjects ? <><Link className="cta secondary" to="/projects?new=1"><FolderGit2/>Create project</Link><CreateLink deployment/></> : <CreateLink/>}</div>}
      </Title>
      {!s.totalDeployments && <Onboarding hasProject={s.totalProjects > 0}/>}
      <Analytics stats={s}/>
      <section className="panel"><div className="row heading"><h2>Recent deployments</h2>
        <Link to="/deployments">View all →</Link></div>
        <Table rows={s.recentDeployments}/>
      </section>
    </>}</Load>
  </>
}

function App() {
  const [notice, notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 3500)
    return () => clearTimeout(timer)
  }, [notice])
  return <Notice.Provider value={notify}>
    <aside><Link className="logo" to="/"><img src="/mark.svg" width="34" alt=""/>Rovanta</Link>
      <WorkspaceSwitch/>
      <nav aria-label="Main">
        <NavLink to="/"><LayoutDashboard/>Dashboard</NavLink>
        <small className="kicker">Release management</small>
        <NavLink to="/projects"><FolderGit2/>Projects</NavLink>
        <NavLink to="/deployments"><Rocket/>Deployments</NavLink>
      </nav>
    </aside>
    <main><Routes>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/projects" element={<Projects/>}/>
      <Route path="/deployments" element={<Deployments/>}/>
      <Route path="/deployments/:id" element={<Details/>}/>
      <Route path="*" element={<Link to="/">Page not found. Return to dashboard</Link>}/>
    </Routes></main>
    {notice && <div role="status" className="toast"><CircleCheck/>{notice}</div>}
  </Notice.Provider>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>)
