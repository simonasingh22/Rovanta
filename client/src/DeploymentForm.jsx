import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from './api'
import { Modal, Field, Notes, Notice } from './ui'

export default function DeploymentForm({ record, projects=[], projectId, close, reload }) {
  const [selected, select] = useState(projectId)
  const current = projects.find(p => p._id === selected) || projects[0]
  const notify = useContext(Notice)
  const navigate = useNavigate()
  async function save(form) {
    const data = Object.fromEntries(form)
    if (!data.version.trim() || !data.branch.trim()) throw Error('Enter a version and branch.')
    const saved = await api(record ? '/deployments/'+record._id : '/deployments', record ? 'PUT' : 'POST', data)
    notify(record ? 'Deployment updated' : 'Deployment created')
    if (record) reload()
    else navigate('/deployments/'+saved._id)
  }
  return <Modal title={record ? 'Edit deployment' : 'New deployment'} submit={save}
    action={record ? 'Save changes' : 'Create deployment'} close={close}>
    {!record && <>
      <h3>Deployment target</h3>
      <label>Project<select name="project" value={current._id} onChange={e => select(e.target.value)}>
        {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
      </select></label>
      <div className="choices" key={current._id} role="radiogroup" aria-label="Environment">
        {current.supportedEnvironments.map((env,i) => <label className="check" key={env}>
          <input type="radio" required name="environment" value={env} defaultChecked={i===0}/>{env}
        </label>)}
      </div>
      <small>Only environments enabled for this project are available.</small>
    </>}
    {record && <p>{record.status === 'running' ? 'Release identity is locked while running.' : 'Changing version, branch or commit resets all checks and verification notes.'}</p>}
    <h3>Release identity</h3>
    <div className="pair">
      <Field readOnly={record?.status === 'running'} label="Version" name="version" placeholder="v1.0.0" required maxLength={50} record={record}/>
      <Field readOnly={record?.status === 'running'} key={current?._id} label="Branch" name="branch" required record={record || {branch:current.defaultBranch}}/>
    </div>
    <Field readOnly={record?.status === 'running'} label="Commit hash (optional)" name="commitHash" record={record} maxLength={64} pattern="[0-9a-fA-F]{7,64}" title="7–64 hexadecimal characters"/>
    <h3>Release context</h3>
    <Field label="Triggered by (optional)" name="triggeredBy" record={record}/>
    <Notes record={record}/>
  </Modal>
}
