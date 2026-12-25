// Static, deterministic, read-only demo dataset for exploring Rovanta offline.
// Matches the shapes consumed by Projects, Deployments, Summary, Activity, and Details.
// No API calls, no side effects, and no external dependencies.

const ENVIRONMENTS = ['development', 'staging', 'production']

const CHECKLIST_TEMPLATE = [
  { id: 'build_verification', label: 'Build Verification', category: 'Build', critical: true },
  { id: 'env_config', label: 'Environment Configuration', category: 'Configuration', critical: true },
  { id: 'db_connectivity', label: 'Database Connectivity', category: 'Infrastructure', critical: true },
  { id: 'api_health', label: 'API Health Check', category: 'Infrastructure', critical: true },
  { id: 'test_execution', label: 'Test Execution', category: 'Quality', critical: false },
  { id: 'code_review', label: 'Code Review Approval', category: 'Quality', critical: true },
  { id: 'rollback_plan', label: 'Rollback Plan Documented', category: 'Process', critical: true },
]

const EVIDENCE_NOTES = {
  build_verification: 'Production bundle compiled cleanly with zero build errors.',
  env_config: 'Environment variables verified against release manifest.',
  db_connectivity: 'Primary and replica connectivity checks recorded.',
  api_health: 'Health endpoint returned expected status payload.',
  test_execution: 'Automated unit and integration suite results reviewed.',
  code_review: 'Peer review approval recorded for the tagged commit.',
  rollback_plan: 'Previous stable version and rollback steps documented.',
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze)
    Object.freeze(value)
  }
  return value
}

function calculateReadiness(checklist) {
  const total = checklist.length
  const completed = checklist.filter(item => item.completed).length
  const readinessScore = total > 0 ? Math.round((completed / total) * 100) : 0
  const criticalIncomplete = checklist.some(item => item.critical && !item.completed)
  const nonCriticalIncomplete = checklist.some(item => !item.critical && !item.completed)

  let readinessOutcome = 'Blocked'
  if (!criticalIncomplete && !nonCriticalIncomplete) readinessOutcome = 'Ready'
  else if (!criticalIncomplete && nonCriticalIncomplete) readinessOutcome = 'At Risk'

  return { readinessScore, readinessOutcome }
}

const pad = n => String(n).padStart(2, '0')
const addMinutes = (iso, minutes) => new Date(Date.parse(iso) + minutes * 60000).toISOString()

const PROJECTS_SEED = [
  {
    _id: 'demo-proj-01',
    name: '[Demo] CertGuard',
    description: 'TLS certificate monitoring, expiry alerts, and automated renewal tracking.',
    repositoryUrl: 'https://github.com/example-org/certguard',
    defaultBranch: 'main',
    supportedEnvironments: [...ENVIRONMENTS],
    createdAt: '2026-11-25T09:00:00.000Z',
    updatedAt: '2026-12-20T14:30:00.000Z',
  },
  {
    _id: 'demo-proj-02',
    name: '[Demo] PulsePay API',
    description: 'Invoice settlement service with webhook retries and idempotent ledger writes.',
    repositoryUrl: 'https://github.com/example-org/pulsepay-api',
    defaultBranch: 'main',
    supportedEnvironments: [...ENVIRONMENTS],
    createdAt: '2026-11-26T10:15:00.000Z',
    updatedAt: '2026-12-21T11:45:00.000Z',
  },
  {
    _id: 'demo-proj-03',
    name: '[Demo] HarborDocs',
    description: 'Collaborative engineering handbook with versioned release runbooks.',
    repositoryUrl: 'https://github.com/example-org/harbordocs',
    defaultBranch: 'main',
    supportedEnvironments: [...ENVIRONMENTS],
    createdAt: '2026-11-27T08:40:00.000Z',
    updatedAt: '2026-12-22T16:10:00.000Z',
  },
  {
    _id: 'demo-proj-04',
    name: '[Demo] Rovanta',
    description: 'Deployment tracking, release ledger, and manual readiness gate platform.',
    repositoryUrl: 'https://github.com/example-org/rovanta',
    defaultBranch: 'main',
    supportedEnvironments: [...ENVIRONMENTS],
    createdAt: '2026-11-28T12:00:00.000Z',
    updatedAt: '2026-12-25T08:00:00.000Z',
  },
]

// 8 deterministic deployments per project (32 total).
// Statuses: 22 successful, 5 failed, 3 running (in progress), 2 pending.
// Environments: 11 development, 10 staging, 11 production.
const RELEASE_SPECS = [
  // Project 1: CertGuard
  { p: 0, version: 'v2.4.0', env: 'development', branch: 'feature/expiry-digest', status: 'successful', createdAt: '2026-12-12T08:20:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Added daily expiry digest summary for expiring leaf certificates.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340101' },
  { p: 0, version: 'v2.4.1', env: 'staging', branch: 'release/v2.4.1', status: 'successful', createdAt: '2026-12-14T10:05:00.000Z', actor: 'Dev Patel', missing: ['test_execution'], notes: 'Validated staging webhook payload format for Slack alerts.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340102' },
  { p: 0, version: 'v2.4.2', env: 'production', branch: 'main', status: 'failed', createdAt: '2026-12-16T14:40:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Rollout halted due to OCSP responder timeout on legacy CA bundle.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340103' },
  { p: 0, version: 'v2.4.3', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-18T09:15:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Increased OCSP timeout threshold and added cached fallback.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340104' },
  { p: 0, version: 'v2.5.0', env: 'development', branch: 'feature/chain-audit', status: 'successful', createdAt: '2026-12-19T13:10:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Implemented intermediate certificate chain validation check.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340105' },
  { p: 0, version: 'v2.5.1', env: 'staging', branch: 'release/v2.5.1', status: 'successful', createdAt: '2026-12-21T11:30:00.000Z', actor: 'Dev Patel', missing: [], notes: 'Verified chain audit report export and pagination.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340106' },
  { p: 0, version: 'v2.5.2', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-23T15:00:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Promoted chain validation updates to production.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340107' },
  { p: 0, version: 'v2.6.0', env: 'staging', branch: 'release/v2.6.0', status: 'running', createdAt: '2026-12-25T07:15:00.000Z', actor: 'Ravi Iyer', missing: ['test_execution'], notes: 'Rolling out renewal window scheduling UI to staging.', commit: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012340108' },

  // Project 2: PulsePay API
  { p: 1, version: 'v1.8.0', env: 'development', branch: 'feature/ledger-index', status: 'successful', createdAt: '2026-12-13T07:50:00.000Z', actor: 'Dev Patel', missing: [], notes: 'Added compound index for settlement lookup queries.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340201aa' },
  { p: 1, version: 'v1.8.1', env: 'staging', branch: 'release/v1.8.1', status: 'failed', createdAt: '2026-12-15T12:10:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Staging smoke check failed on duplicate webhook retry header.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340202bb' },
  { p: 1, version: 'v1.8.2', env: 'staging', branch: 'release/v1.8.2', status: 'successful', createdAt: '2026-12-17T10:25:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Fixed idempotency key canonicalization before retry dispatch.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340203cc' },
  { p: 1, version: 'v1.8.3', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-18T16:40:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Deployed settlement query index and webhook retry patch.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340204dd' },
  { p: 1, version: 'v1.9.0', env: 'development', branch: 'feature/refund-audit', status: 'successful', createdAt: '2026-12-20T09:05:00.000Z', actor: 'Dev Patel', missing: ['test_execution'], notes: 'Added immutable audit trail entries for partial refunds.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340205ee' },
  { p: 1, version: 'v1.9.1', env: 'staging', branch: 'release/v1.9.1', status: 'successful', createdAt: '2026-12-22T14:20:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Completed reconciliation dry run against staging fixtures.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f9012340206ff' },
  { p: 1, version: 'v1.9.2', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-24T08:30:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Released partial refund audit logging to production.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f901234020701' },
  { p: 1, version: 'v2.0.0', env: 'staging', branch: 'release/v2.0.0', status: 'running', createdAt: '2026-12-25T07:35:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Running canary verification for v2 webhook signing scheme.', commit: 'b2c3d4e5f60718293a4b5c6d7e8f901234020802' },

  // Project 3: HarborDocs
  { p: 2, version: 'v3.1.0', env: 'development', branch: 'feature/search-tokens', status: 'successful', createdAt: '2026-12-12T15:00:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Improved markdown heading tokenization for quick search.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340301aa01' },
  { p: 2, version: 'v3.1.1', env: 'staging', branch: 'release/v3.1.1', status: 'successful', createdAt: '2026-12-14T13:45:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Verified sidebar navigation ordering on large doc trees.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340302bb02' },
  { p: 2, version: 'v3.1.2', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-16T08:15:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Published heading tokenization and sidebar ordering update.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340303cc03' },
  { p: 2, version: 'v3.2.0', env: 'development', branch: 'feature/runbook-diff', status: 'failed', createdAt: '2026-12-19T11:00:00.000Z', actor: 'Dev Patel', missing: ['env_config', 'api_health'], notes: 'Diff preview worker crashed on oversized release changelog fixture.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340304dd04' },
  { p: 2, version: 'v3.2.1', env: 'development', branch: 'feature/runbook-diff', status: 'successful', createdAt: '2026-12-20T16:20:00.000Z', actor: 'Mira Rao', missing: [], notes: 'Switched diff renderer to bounded chunk comparisons.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340305ee05' },
  { p: 2, version: 'v3.2.2', env: 'staging', branch: 'release/v3.2.2', status: 'successful', createdAt: '2026-12-22T09:50:00.000Z', actor: 'Ravi Iyer', missing: ['test_execution'], notes: 'Validated side-by-side runbook diff rendering in staging.', commit: 'c3d4e5f60718293a4b5c6d7e8f9012340306ff06' },
  { p: 2, version: 'v3.2.3', env: 'production', branch: 'main', status: 'successful', createdAt: '2026-12-24T12:15:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Rolled out chunked runbook diff view to production.', commit: 'c3d4e5f60718293a4b5c6d7e8f90123403070107' },
  { p: 2, version: 'v3.3.0', env: 'production', branch: 'main', status: 'pending', createdAt: '2026-12-25T07:50:00.000Z', actor: 'Dev Patel', missing: ['test_execution'], notes: 'All critical checks verified; awaiting final regression sign-off.', commit: 'c3d4e5f60718293a4b5c6d7e8f90123403080208' },

  // Project 4: Rovanta
  { p: 3, version: 'v1.4.0', env: 'development', branch: 'feature/filter-bar', status: 'successful', createdAt: '2026-12-13T14:15:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Added combined environment, status, and project filter controls.', commit: 'd4e5f60718293a4b5c6d7e8f9012340401aa1101' },
  { p: 3, version: 'v1.4.1', env: 'staging', branch: 'release/v1.4.1', status: 'successful', createdAt: '2026-12-15T16:30:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Verified literal regex escaping for ledger search queries.', commit: 'd4e5f60718293a4b5c6d7e8f9012340402bb1102' },
  { p: 3, version: 'v1.4.2', env: 'production', branch: 'main', status: 'failed', createdAt: '2026-12-17T15:10:00.000Z', actor: 'Dev Patel', missing: [], notes: 'Deployment failed during migration lock check on audit index.', commit: 'd4e5f60718293a4b5c6d7e8f9012340403cc1103' },
  { p: 3, version: 'v1.4.3', env: 'development', branch: 'feature/readiness-gate', status: 'failed', createdAt: '2026-12-19T08:45:00.000Z', actor: 'Mira Rao', missing: ['code_review'], notes: 'Rejected invalid stale readiness outcome during retry test.', commit: 'd4e5f60718293a4b5c6d7e8f9012340404dd1104' },
  { p: 3, version: 'v1.5.0', env: 'development', branch: 'feature/readiness-gate', status: 'successful', createdAt: '2026-12-21T10:00:00.000Z', actor: 'Ravi Iyer', missing: [], notes: 'Enforced critical item verification against live checklist state.', commit: 'd4e5f60718293a4b5c6d7e8f9012340405ee1105' },
  { p: 3, version: 'v1.5.1', env: 'staging', branch: 'release/v1.5.1', status: 'successful', createdAt: '2026-12-23T11:20:00.000Z', actor: 'Asha Nair', missing: [], notes: 'Confirmed release revision resets stale checklist approvals.', commit: 'd4e5f60718293a4b5c6d7e8f9012340406ff1106' },
  { p: 3, version: 'v1.5.2', env: 'production', branch: 'main', status: 'running', createdAt: '2026-12-25T07:55:00.000Z', actor: 'Dev Patel', missing: [], notes: 'Production rollout in progress after full checklist sign-off.', commit: 'd4e5f60718293a4b5c6d7e8f9012340407011107' },
  { p: 3, version: 'v1.6.0', env: 'production', branch: 'main', status: 'pending', createdAt: '2026-12-25T08:10:00.000Z', actor: 'Mira Rao', missing: ['code_review', 'rollback_plan'], notes: 'Blocked pending code review approval and rollback plan notes.', commit: 'd4e5f60718293a4b5c6d7e8f9012340408021108' },
]

const deployments = []
const releaseReadinessReports = {}

RELEASE_SPECS.forEach((spec, idx) => {
  const seq = pad(idx + 1)
  const deploymentId = `demo-dep-${seq}`
  const reportId = `demo-rr-${seq}`
  const project = PROJECTS_SEED[spec.p]

  const statusHistory = [
    {
      status: 'pending',
      changedAt: spec.createdAt,
      changedBy: spec.actor,
      notes: 'Release planned.',
    },
  ]

  let startedAt
  let completedAt

  if (spec.status !== 'pending') {
    startedAt = addMinutes(spec.createdAt, 6)
    statusHistory.push({
      status: 'running',
      changedAt: startedAt,
      changedBy: spec.actor,
      notes: 'Rollout started.',
    })
  }
  if (spec.status === 'successful') {
    completedAt = addMinutes(spec.createdAt, 22)
    statusHistory.push({
      status: 'successful',
      changedAt: completedAt,
      changedBy: spec.actor,
      notes: spec.notes,
    })
  } else if (spec.status === 'failed') {
    completedAt = addMinutes(spec.createdAt, 15)
    statusHistory.push({
      status: 'failed',
      changedAt: completedAt,
      changedBy: spec.actor,
      notes: spec.notes,
    })
  }

  const updatedAt = statusHistory[statusHistory.length - 1].changedAt

  deployments.push({
    _id: deploymentId,
    releaseRevision: 0,
    project: { _id: project._id, name: project.name },
    version: spec.version,
    environment: spec.env,
    branch: spec.branch,
    commitHash: spec.commit,
    status: spec.status,
    triggeredBy: spec.actor,
    notes: spec.notes,
    ...(startedAt ? { startedAt } : {}),
    ...(completedAt ? { completedAt } : {}),
    statusHistory,
    createdAt: spec.createdAt,
    updatedAt,
  })

  const checklist = CHECKLIST_TEMPLATE.map(item => {
    const completed = !spec.missing.includes(item.id)
    return {
      ...item,
      completed,
      verificationNotes: completed ? EVIDENCE_NOTES[item.id] : 'Awaiting manual confirmation.',
    }
  })

  const evaluatedAt = addMinutes(spec.createdAt, 4)
  releaseReadinessReports[deploymentId] = {
    _id: reportId,
    releaseRevision: 0,
    deployment: deploymentId,
    checklist,
    ...calculateReadiness(checklist),
    evaluatedAt,
    createdAt: spec.createdAt,
    updatedAt: evaluatedAt,
  }
})

// Sort newest first to match the API's default sort order.
deployments.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

const statusBreakdown = { pending: 0, running: 0, successful: 0, failed: 0 }
deployments.forEach(d => {
  statusBreakdown[d.status] += 1
})

export const DEMO_PROJECTS = deepFreeze(PROJECTS_SEED)
export const DEMO_DEPLOYMENTS = deepFreeze(deployments)
export const DEMO_RELEASE_READINESS = deepFreeze(releaseReadinessReports)
export const DEMO_STATS = deepFreeze({
  totalProjects: DEMO_PROJECTS.length,
  totalDeployments: DEMO_DEPLOYMENTS.length,
  statusBreakdown,
  recentDeployments: DEMO_DEPLOYMENTS.slice(0, 5),
})
