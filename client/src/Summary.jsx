import { Activity, SuccessRate } from './Activity'
﻿import { Link } from 'react-router-dom'
import { Load, Badge, environments } from './ui'
import { useData } from './api'

export function Score({ report, environment, children }) {
  const { readinessScore, readinessOutcome, checklist } = report
  const completed = checklist.filter(c => c.completed).length
  const blocked = checklist.filter(c => c.critical && !c.completed).length
  const advisory = environment === 'development' || environment === 'staging'
  const label = advisory ? (environment === 'development' ? 'Development' : 'Staging') : 'Production'
  return <div className="readiness-score">
    <div className="dial" style={{'--score':readinessScore+'%', '--tone':blocked ? '#ff909d' : completed === checklist.length ? 'var(--green)' : '#f9c46b'}}>
      <strong>{readinessScore}%</strong>
    </div>
    <div className="summary">
      <div className="actions"><Badge status={'readiness-'+readinessOutcome.toLowerCase().replace(' ','-')}/>
        <small>{completed} of {checklist.length} verified</small></div>
      {children}
      <p>{blocked ? blocked+' critical '+(blocked===1?'check remains.':'checks remain.') :
        completed === checklist.length ? 'All manual checks complete.' : 'Test verification pending.'}
        {' '}{advisory ? 'The production gate does not apply to '+label+' status changes.' :
          blocked ? 'Production is blocked until verified.' : 'The production readiness gate is satisfied.'}</p>
    </div>
  </div>
}

function PendingReport({ release }) {
  const report = useData('/release-readiness/'+release._id)
  return <Load resource={report}>{data => <Score report={data} environment={release.environment}>
    <Link to={'/deployments/'+release._id}>{release.project?.name} <code>{release.version}</code> →</Link>
  </Score>}</Load>
}

function EnvironmentRow({ name, total }) {
  const query = useData('/deployments?environment='+name+'&limit=1')
  const count = query.data?.pagination.total
  return <Link className="environment-line" to={'/deployments?environment='+name}>
    <span className={'env '+name}>{name}</span>
    <span className="track"><i className={name} style={{width:total && count ? count/total*100+'%' : '0%'}}/></span>
    <code>{count ?? (query.error ? 'N/A' : '…')}</code>
  </Link>
}

export function Analytics({ stats }) {
  const next = useData('/deployments?status=pending&limit=1')
  return <>
    <section className="metrics panel overview" aria-label="Workspace totals">
      {[['Projects',stats.totalProjects,'/projects'],['Deployments',stats.totalDeployments,'/deployments'],
        ...Object.entries(stats.statusBreakdown).map(([name,count]) => [name,count,'/deployments?status='+name])
      ].map(([name,count,path]) => <Link key={name} to={path}>
        <span>{name === name.toLowerCase() && <i className={name}/>}{name}</span><strong>{count}</strong>
      </Link>)}
    </section>
    <div className="analytics">
      <Activity/>

      <section className="panel card spotlight">
      <div className="row"><h2>Release readiness</h2><small>Latest pending</small></div>
      <Load resource={next}>{({data}) => data.length ? <PendingReport release={data[0]}/> :
        <div className="readiness-score"><div className="dial idle" aria-hidden="true"><strong>—</strong></div>
          <div className="summary"><b>No pending releases</b>
          <p>Manual checks and production blockers appear here when a deployment is planned.</p></div>
        </div>}</Load>
      </section>
      <section className="panel card distribution"><div className="row"><h2>Environments</h2><small>All deployments</small></div>
        {environments.map(name => <EnvironmentRow key={name} name={name} total={stats.totalDeployments}/>)}
      </section>
      <SuccessRate counts={stats.statusBreakdown}/>
  </div></>
}
