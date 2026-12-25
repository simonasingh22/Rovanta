import { CreateLink } from './Onboarding'
import { Score } from './Summary'
import { useState, useContext, useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import Pencil from 'lucide-react/dist/esm/icons/pencil.js'
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js'
import GitBranch from 'lucide-react/dist/esm/icons/git-branch.js'
import Search from 'lucide-react/dist/esm/icons/search.js'
import { api, useData, DEMO_MODE } from './api'
import { Load, Title, Badge, date, Modal, Notes, Field, environments, Notice } from './ui'
import DeploymentForm from './DeploymentForm'

const transitions = {
  pending: ['running','failed'], running: ['successful','failed'],
  successful: ['pending'], failed: ['pending','running']
}

export function Table({ rows, children }) {
  return <div className="scroll" role="region" aria-label="Deployments" tabIndex={0}><table>
    <thead><tr>{['Project / version','Environment','Status','Source','Created'].map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map(d => <tr key={d._id}>
      <td><Link className="release" to={'/deployments/'+d._id}><span>{d.project?.name || 'Unknown project'}</span><code>{d.version}</code></Link></td>
      <td><span className={"env "+d.environment}>{d.environment}</span></td><td><Badge status={d.status}/></td>
      <td><code><GitBranch/> {d.branch}</code><small className="hash">{d.commitHash?.slice(0,9) || 'No commit'}</small></td>
      <td><time dateTime={d.createdAt}>{new Date(d.createdAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}
        <small>{new Date(d.createdAt).toLocaleTimeString(undefined,{timeStyle:'short'})}</small></time></td>
    </tr>)}</tbody>
  </table>
  {!rows.length && <div className="empty">{children || <><GitBranch/><b>No recent deployments</b><p>Versions and status changes will appear here.</p></>}</div>}</div>
}

function Readiness({ deploymentId, environment }) {
  const resource = useData('/release-readiness/' + deploymentId)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const notify = useContext(Notice)

  async function save(item, form) {
    const values = new FormData(form)
    setSaving(item.id)
    setError('')
    try {
      const updated = await api('/release-readiness/' + deploymentId + '/checklist/' + item.id, 'POST', {
        completed: values.get('completed') === 'on',
        verificationNotes: values.get('verificationNotes')
      })
      resource.replace(updated)
      notify('Readiness check saved')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  return <section className="panel card readiness">
    <Load resource={resource}>{report => <>
      <div className="row">
        <h2>Release readiness</h2>
        <small>Manually verified · Save each check individually</small>
      </div>
      <Score report={report} environment={environment}>
        <b>{environment !== 'production' ? 'Advisory checklist' :
          report.checklist.some(c => c.critical && !c.completed) ? 'Production blockers' : 'Critical checks complete'}</b>
      </Score>
      <div className="readiness-checklist">
        {[true,false].map(critical => <section key={String(critical)}>
        <h3>{critical ? 'Required for production' : 'Additional verification'}</h3>
        {report.checklist.filter(item => item.critical === critical).map(item => DEMO_MODE ?
          <div key={item.id} className="readiness-item">
            <label className="readiness-toggle">
              <input type="checkbox" checked={item.completed} readOnly disabled/>
              <span>{item.label}</span>
              {item.critical && <span className="critical">Critical</span>}
            </label>
            <label>Verification notes
              <textarea rows="1" value={item.verificationNotes || ''} readOnly disabled/>
            </label>
            <small>Sample verification data · read-only in Demo Mode.</small>
          </div> :
          <form key={item.id} className="readiness-item" onSubmit={event => {
            event.preventDefault()
            save(item, event.currentTarget)
          }}>
            <label className="readiness-toggle">
              <input type="checkbox" name="completed" defaultChecked={item.completed}/>
              <span>{item.label}</span>
              {item.critical && <span className="critical">Critical</span>}
            </label>
            <label>Verification notes
              <textarea name="verificationNotes" placeholder="What did you verify?" rows="1" maxLength="500"
                defaultValue={item.verificationNotes || ''}/>
            </label>
            <button aria-label={'Save check: '+item.label} disabled={saving !== ''}>{saving === item.id ? 'Saving…' : 'Save check'}</button>
          </form>
        )}
        </section>)}
      </div>
      {error && <div role="alert">{error}</div>}
    </>}</Load>
  </section>
}

export function Deployments() {
  const [params, setParams] = useSearchParams()
  const stats = useData('/deployments/stats')
  const projects = useData('/projects')
  const [creating, create] = useState(() => !DEMO_MODE && params.has('new'))
  useEffect(() => {
    if (!params.has('new')) return
    const next = new URLSearchParams(params)
    next.delete('new')
    setParams(next, { replace:true })
  }, [params, setParams])
  const filters = new URLSearchParams(params)
  filters.delete('new')
  const results = useData('/deployments?' + filters)
  function change(key, value) {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }
  function filter(key, label, items) {
    return <select aria-label={label} value={params.get(key) || ''} onChange={e => change(key,e.target.value)}>
      <option value="">{label}</option>
      {items.map(i => <option key={i._id || i} value={i._id || i}>{i.name || i}</option>)}
    </select>
  }
  return <>
    <Title title="Deployments" subtitle="Release ledger · Search versions, branches and commits across environments.">
      {!DEMO_MODE && projects.data?.length > 0 && <button className="primary" onClick={() => create(true)}><Plus/>New deployment</button>}
    </Title>
    <Load resource={stats}>{s => <div className="strip panel">
      <b>{s.totalDeployments} total</b>
      {Object.entries(s.statusBreakdown).map(([status,count]) => <button key={status} aria-pressed={params.get('status')===status}
        onClick={() => change('status',params.get('status')===status ? '' : status)}><Badge status={status}/>{count}</button>)}
    </div>}</Load>
    <Load resource={projects}>{items => <section className="ledger panel">
      <div className="filters">
        <form role="search" onSubmit={e => { e.preventDefault(); change('search', e.currentTarget.elements.term.value.trim()) }}>
          <input key={params.get('search')} type="search" name="term" aria-label="Search deployments" maxLength="100"
            defaultValue={params.get('search') || ''} placeholder="Version, branch or commit"/>
          <button aria-label="Search"><Search/></button>
        </form>
        {filter('projectId','All projects',items)}
        {filter('environment','All environments',environments)}
        {filter('status','All statuses',Object.keys(transitions))}
        <select aria-label="Sort by creation date" value={params.get('sortOrder') || 'desc'} onChange={e => change('sortOrder',e.target.value)}>
          <option value="desc">Newest first</option><option value="asc">Oldest first</option>
        </select>
        {params.size > 0 && <button onClick={() => setParams({})}>Reset</button>}
      </div>
      <Load resource={results}>{({data,pagination:p}) => <>
        <Table rows={data}>
          <Search/>
          {['status','search','environment','projectId','page'].some(k=>params.has(k)) ?
            <><h2>No matching releases</h2><p>Try another version, branch or environment.</p><button onClick={() => setParams({})}>Clear filters</button></> :
            <><h2>No deployments yet</h2><p>{items.length ? 'Record the first version and target environment.' : 'Create a project to enable deployment tracking.'}</p>
              {!DEMO_MODE && (items.length ? <button className="secondary" onClick={() => create(true)}>Plan deployment</button> : <CreateLink/>)}</>}
        </Table>
        <footer><span>{p.total} results · Page {p.page} of {p.totalPages || 1}</span><div className="actions">
          <button disabled={p.page <= 1} onClick={() => change('page',p.page-1)}>Previous</button>
          <button disabled={p.page >= p.totalPages} onClick={() => change('page',p.page+1)}>Next</button>
        </div></footer>
      </>}</Load>
      {!DEMO_MODE && creating && items.length > 0 && <DeploymentForm projects={items} projectId={params.get('projectId')} close={() => create(false)}/>}
    </section>}</Load>
  </>
}

export function Details() {
  const { id } = useParams()
  const resource = useData('/deployments/'+id)
  const [mode, setMode] = useState('')
  const notify = useContext(Notice)
  const close = () => setMode('')
  async function transition(form) {
    await api('/deployments/'+id+'/status','POST',Object.fromEntries(form))
    close()
    resource.reload()
    notify('Status updated')
  }
  return <><Link to="/deployments">← Deployments</Link>
    <Load resource={resource}>{d => <>
      <Title title={<>{d.project?.name} <code>{d.version}</code></>} subtitle={<><span className={'env '+d.environment}>{d.environment}</span> · <code>{d.commitHash || 'No commit recorded'}</code> · {date(d.createdAt)}</>}>
        <div className="actions"><Badge status={d.status}/>{!DEMO_MODE && <><button onClick={() => setMode('edit')}><Pencil/>Edit</button><button className="primary" onClick={() => setMode('status')}>Update status<ArrowRight/></button></>}</div>
      </Title>
      <div className="detail-grid">
        <Readiness key={id} deploymentId={id} environment={d.environment}/>
        <div className="rail">
        <section className="panel card"><div className="row"><h2>Deployment details</h2></div>
          <dl>{Object.entries({ Environment:d.environment, Branch:d.branch, Commit:d.commitHash,
            'Triggered by':d.triggeredBy, Started:d.startedAt && date(d.startedAt),
            Completed:d.completedAt && date(d.completedAt), Notes:d.notes }).map(([key,value]) =>
            <div key={key}><dt>{key}</dt><dd className={['Branch','Commit'].includes(key) ? 'mono' : ''}>{value || '—'}</dd></div>)}</dl>
        </section>
        <section className="panel card"><h2>Status history</h2>
          <ol>{[...d.statusHistory].reverse().map((entry,i) => <li key={i}>
            <Badge status={entry.status}/><p>{entry.notes}</p><small>{date(entry.changedAt)} · {entry.changedBy}</small>
          </li>)}</ol>
        </section>
      </div>
      </div>
      {!DEMO_MODE && mode === 'edit' && <DeploymentForm record={d} close={close} reload={resource.reload}/>}
      {!DEMO_MODE && mode === 'status' && <Modal title="Update status" action="Save status" close={close} submit={transition}>
        <label>New status<select name="newStatus">{transitions[d.status].map(s => <option key={s}>{s}</option>)}</select></label>
        {d.environment === 'production' && transitions[d.status].includes('running') &&
          <p>Production starts require every critical check. Review the manual checklist below before starting.</p>}
        <Field label="Changed by (optional)" name="changedBy"/><Notes/>
      </Modal>}
    </>}</Load></>
}
