import GitBranch from 'lucide-react/dist/esm/icons/git-branch.js'
import { useContext, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FolderGit2 from 'lucide-react/dist/esm/icons/folder-git-2.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import Pencil from 'lucide-react/dist/esm/icons/pencil.js'
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js'
import { api, useData, DEMO_MODE } from './api'
import { Title, Load, Badge, Field, Notes, Modal, environments, Notice } from './ui'

function LatestRelease({ id }) {
  const latest = useData('/deployments?projectId='+id+'&limit=1')
  return <div className="latest"><small>Latest release</small>
    <Load resource={latest}>{({data:[release]}) => release ?
      <Link className="row" to={'/deployments/'+release._id}>
        <code>{release.version}</code><Badge status={release.status}/>
      </Link> : <span>No deployments yet</span>}</Load>
  </div>
}

export default function Projects() {
  const projects = useData('/projects')
  const [params, setParams] = useSearchParams()
  const [dialog, setDialog] = useState(() => !DEMO_MODE && params.has('new') ? {} : null)
  function close() {
    setDialog(null)
    if (params.has('new')) setParams({}, { replace:true })
  }
  const notify = useContext(Notice)
  const project = dialog?.project
  const remove = dialog?.remove
  async function save(form) {
    const data = Object.fromEntries(form)
    data.supportedEnvironments = form.getAll('supportedEnvironments')
    if (!remove && !data.supportedEnvironments.length) throw Error('Select at least one environment.')
    await api('/projects' + (project ? '/' + project._id : ''),
      remove ? 'DELETE' : project ? 'PUT' : 'POST', remove ? undefined : data)
    notify(remove ? 'Project deleted' : 'Project saved')
    projects.reload()
  }
  return <>
    <Title title={<>Projects <span className="count">{projects.data?.length}</span></>} subtitle="Manage repositories and deployment environments.">
      {!DEMO_MODE && <button className="primary" onClick={() => setDialog({})}><Plus/>New project</button>}
    </Title>
    <Load resource={projects}>{items =>
      <div className={items.length ? "projects" : "projects first-project"}>{items.map(p => <article key={p._id} className="panel card">
        <div className="row"><span className="tile"><FolderGit2/></span>{!DEMO_MODE && <div className="actions"><button aria-label={'Edit '+p.name} onClick={() => setDialog({project:p})}><Pencil/></button><button aria-label={'Delete '+p.name} onClick={() => setDialog({project:p, remove:true})}><Trash2/></button></div>}</div>
        <div><h2>{p.name}</h2><p>{p.description}</p></div>
        <div className="repo">
          {/^https?:\/\//i.test(p.repositoryUrl) ? <a href={p.repositoryUrl} target="_blank" rel="noreferrer">{p.repositoryUrl.replace(/^https?:\/\//i,'')} ↗</a> : <span>No repository linked</span>}
          <code title="Default branch"><GitBranch/> {p.defaultBranch}</code>
        </div>
        <div className="actions">{p.supportedEnvironments.map(env => <span className={"env "+env} key={env}>{env}</span>)}</div>
        <LatestRelease id={p._id}/>
        <footer><small>Created {new Date(p.createdAt).toLocaleDateString()}</small><Link to={'/deployments?projectId='+p._id}>Deployments →</Link></footer>
      </article>)}
      {!DEMO_MODE && <button className="add-project" onClick={() => setDialog({})}><Plus/><b>{items.length ? 'Create project' : 'Create your first project'}</b><span>{items.length ? 'Track another repository.' : 'Set the default branch and choose where this project can deploy.'}</span></button>}
      {!items.length && <section className="panel card defaults">
        <h2>Project defaults</h2>
        <p>You can change these settings when creating a project.</p>
        <dl>
          <div><dt>Repository</dt><dd>Optional HTTP or HTTPS link</dd></div>
          <div><dt>Branch</dt><dd><code><GitBranch/> main</code></dd></div>
          <div><dt>Targets</dt><dd className="actions">{environments.map(env => <span key={env} className={'env '+env}>{env}</span>)}</dd></div>
        </dl>
      </section>}
      </div>}</Load>
    {!DEMO_MODE && dialog && <Modal title={remove ? 'Delete project?' : project ? 'Edit project' : 'New project'}
      action={remove ? 'Delete project' : 'Save project'} danger={remove} submit={save} close={close}>
      {remove ? <p>This permanently deletes {project.name}. Projects with deployment history cannot be deleted.</p> : <>
        <h3>Project identity</h3>
        <Field label="Project name" placeholder="e.g. Orders API" name="name" required pattern=".*\S.*" record={project}/>
        <Notes name="description" label="Description" record={project}/>
        <Field label="Repository URL (optional)" name="repositoryUrl" type="url" pattern="https?://.+" placeholder="https://…" maxLength={2048} record={project}/>
        <Field label="Default branch" name="defaultBranch" required maxLength={50} record={project || {defaultBranch:'main'}}/>
        <h3>Deployment targets</h3><small>Select at least one environment.</small>
        <div className="choices" role="group" aria-label="Deployment targets">{environments.map(env => <label key={env} className="check">
          <input type="checkbox" name="supportedEnvironments" value={env} defaultChecked={!project || project.supportedEnvironments.includes(env)}/>{env}
        </label>)}</div>
      </>}
    </Modal>}
  </>
}
