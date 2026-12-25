import Clock from 'lucide-react/dist/esm/icons/clock.js'
import CircleCheck from 'lucide-react/dist/esm/icons/circle-check.js'
import CircleX from 'lucide-react/dist/esm/icons/circle-x.js'
import Activity from 'lucide-react/dist/esm/icons/activity.js'
﻿import { useEffect, useRef, useState, createContext } from 'react'
import X from 'lucide-react/dist/esm/icons/x.js'
import LoaderCircle from 'lucide-react/dist/esm/icons/loader-circle.js'

export const Notice = createContext(null)
export const environments = ['development','staging','production']
export const date = value => new Date(value).toLocaleString(undefined, { dateStyle:'medium', timeStyle:'short' })

export function Load({ resource, children }) {
  if (resource.error) return <div className="panel empty" role="alert">{resource.error} <button onClick={resource.reload}>Try again</button></div>
  if (resource.data === undefined) return <div className="panel empty" role="status"><LoaderCircle className="spin"/> Loading…</div>
  return children(resource.data)
}

export function Title({ title, subtitle, children }) {
  return <header><div><h1>{title}</h1><p>{subtitle}</p></div>{children}</header>
}

export function Badge({ status }) {
  const Icon = { pending:Clock, successful:CircleCheck, failed:CircleX, running:Activity,
    'readiness-ready':CircleCheck, 'readiness-at-risk':Clock, 'readiness-blocked':CircleX }[status]
  return <span className={'badge '+status}>{Icon && <Icon aria-hidden="true"/>}{status.replace(/^readiness-/, '').replaceAll('-', ' ')}</span>
}

export function Modal({ title, close, submit, action, children, danger }) {
  const ref = useRef()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { ref.current.showModal() }, [])
  async function save(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await submit(new FormData(event.currentTarget))
      close()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return <dialog ref={ref} aria-labelledby="dialogTitle" onCancel={e => busy ? e.preventDefault() : close()}>
    <form onSubmit={save}>
      <div className="row"><h2 id="dialogTitle">{title}</h2><button type="button" disabled={busy} aria-label="Close" onClick={close}><X/></button></div>
      <fieldset disabled={busy}>{children}</fieldset>
      {error && <div role="alert">{error}</div>}
      <footer><button type="button" onClick={close} disabled={busy}>Cancel</button>
        <button className={danger ? 'danger' : 'primary'} disabled={busy}>{busy ? 'Saving…' : action}</button></footer>
    </form>
  </dialog>
}

export function Field({ label, name, record, maxLength = 100, ...props }) {
  return <label>{label}<input name={name} defaultValue={record?.[name] || ''} maxLength={maxLength} {...props}/></label>
}

export function Notes({ name='notes', label='Notes', record }) {
  return <label>{label}<textarea name={name} rows="3" maxLength="500" defaultValue={record?.[name] || ''}/></label>
}
