import { Link } from 'react-router-dom'
import { useData } from './api'
import { Load } from './ui'

function Week({ data, pagination }) {
  const today = new Date()
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index - 6)
    const count = data.filter(d => new Date(d.createdAt).toDateString() === day.toDateString()).length
    return { label: day.toLocaleDateString(undefined, {weekday:'short'}), count }
  })
  const peak = Math.max(1,...days.map(d => d.count))
  return <>
    <div className="row"><h2>Deployment activity</h2><small>Last 7 days</small></div>
    <div className="week">{days.map(({label,count}) => <div key={label}>
      <b>{count}</b><i style={{height: (count/peak*65)+'px'}}/><small>{label}</small>
    </div>)}</div>
    <small>{data.length ? 'Created per day · Local time' : 'No deployments recorded yet'}{pagination.total > data.length && ' · Latest 100 records only'}</small>
  </>
}

export function Activity() {
  const history=useData('/deployments?limit=100')
  return <section className="panel card activity"><Load resource={history}>{result => <Week {...result}/>}</Load></section>
}

export function SuccessRate({ counts }) {
  const finished = counts.successful + counts.failed
  const rate = finished ? counts.successful / finished * 100 : null
  return <section className="panel card rate">
    <div className="row"><h2>Success rate</h2><small>Completed only</small></div>
    <div className="ratio">{rate === null ? '—' : Number(rate.toFixed(1))+'%'}<small>{finished ? finished+' completed' : 'No completed deployments'}</small></div>
    <div className="track">{finished > 0 && <i style={{width:rate+'%'}}/>}</div>
    <div className="row">
      <Link to="/deployments?status=successful">{counts.successful} successful</Link>
      <Link to="/deployments?status=failed">{counts.failed} failed</Link>
    </div>
  </section>
}
