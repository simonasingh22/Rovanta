const { createHash } = require('node:crypto');
const { createProject } = require('./services/projectService');
const { createDeployment, transitionStatus } = require('./services/deploymentService');
const { DEFAULT_CHECKLIST, updateChecklistItem } = require('./services/releaseReadinessService');
const Deployment = require('./models/Deployment');
const Project = require('./models/Project');
const Report = require('./models/ReleaseReadiness');

const catalog = [
  ['CertGuard', 'Certificate renewal and expiry alerts', '2', 'renewal-window', 'Renewal reminders', 'Certificate chain validation'],
  ['Digital Farmers Market', 'Produce listings and farm pickup orders', '1', 'stock-sync', 'Seasonal inventory updates', 'Pickup slot reservations'],
  ['Consultancy Platform', 'Client bookings and consultant availability', '3', 'calendar-sync', 'Calendar conflict checks', 'Rescheduling notifications'],
  ['Rovanta', 'Deployment tracking and manual readiness checks', '1', 'release-ledger', 'Deployment filters', 'Production readiness gate'],
];

// Four releases per row, one per project. The final two rows show work in flight.
const outcomes = [
  ['successful', 'successful', 'failed', 'successful'],
  ['successful', 'failed', 'successful', 'successful'],
  ['successful', 'successful', 'successful', 'successful'],
  ['failed', 'successful', 'successful', 'successful'],
  ['successful', 'successful', 'failed', 'successful'],
  ['successful', 'successful', 'successful', 'successful'],
  ['successful', 'failed', 'pending', 'successful'],
  ['running', 'running', 'pending', 'pending'],
];
const targets = ['development', 'staging', 'production', 'development', 'staging', 'production', 'development', 'staging'];
const evidence = {
  build_verification: 'Release artifact reviewed.',
  env_config: 'Target settings reviewed.',
  db_connectivity: 'Connection checklist signed off.',
  api_health: 'Health response reviewed.',
  test_execution: 'Regression results reviewed.',
  code_review: 'Reviewer sign-off recorded.',
  rollback_plan: 'Previous version and rollback steps documented.',
};

module.exports = async function seedPortfolio() {
  if (Deployment.db.name !== 'rovanta_portfolio_demo') throw Error('Unexpected demo database');
  const now = Date.now();
  const minute = 60000;
  const ago = minutes => new Date(now - minutes * minute);
  const projects = [];
  for (const [name, description] of catalog) {
    const project = await createProject({ name: '[Demo] ' + name, description: 'Fictional demo · ' + description });
    await Project.collection.updateOne({ _id: project._id }, { $set: { createdAt: ago(30 * 1440), updatedAt: ago(20 * 1440) } });
    projects.push(project);
  }

  // Distribute older records by local calendar day and keep the newest five recent.
  const dates = [];
  for (const [days, count] of [[14,4],[10,4],[6,2],[5,3],[4,4],[3,2],[2,5],[1,3]]) {
    for (let j = 0; j < count; j++) {
      const day = new Date(now);
      day.setDate(day.getDate() - days);
      day.setHours(8 + 2*j, (days*7 + j*13) % 60, 0, 0);
      dates.push(day);
    }
  }
  dates.push(...[125, 49, 31, 20, 9].map(ago));
  dates.sort((a,b) => a-b);

  for (const [i, createdAt] of dates.entries()) {
    const p = i % 4;
    const cycle = Math.floor(i / 4);
    const [name, , major, topic, first, second] = catalog[p];
    const status = outcomes[cycle][p];
    const environment = i >= 30 ? 'production' : targets[cycle];
    const version = 'v' + major + '.' + (4 + p + Math.floor(cycle / 3)) + '.' + (cycle % 3);
    const branch = environment === 'production' ? 'main' : environment === 'staging'
      ? 'release/' + version : 'feature/' + topic;
    const actor = ['Demo / Asha', 'Demo / Dev', 'Demo / Mira', 'Demo / Ravi'][(cycle+p)%4];
    const at = offset => new Date(createdAt.getTime() + offset * minute);
    const release = await createDeployment({
      project: projects[p]._id, environment, branch, version, triggeredBy: actor,
      commitHash: createHash('sha1').update('fictional-demo/'+name+'/'+version).digest('hex'),
      notes: '[Demo] ' + (cycle < 3 ? first : second) + ' · Fictional release for local demonstration.',
    });
    const missing = i === 31 ? ['code_review','rollback_plan'] : i === 26 ? ['env_config','api_health','test_execution'] :
      (i === 30 || i === 29 || i % 6 === 0) ? ['test_execution'] : [];
    for (const item of DEFAULT_CHECKLIST) {
      const completed = !missing.includes(item.id);
      await updateChecklistItem(release._id, item.id, {
        completed, verificationNotes: '[Demo] ' + (completed ? evidence[item.id] : 'Awaiting manual confirmation.'),
      });
    }

    const events = [[0,'pending','Release planned.']];
    if (status !== 'pending') events.push([6+i%4,'running','Rollout started.']);
    if (i === 9 || i === 21) events.push([12,'failed','Worker timeout.'],[19,'running','Retried after worker recovery.']);
    if (status === 'successful') events.push([23+i%13,'successful','Release confirmed.']);
    if (status === 'failed') events.push([14+i%7,'failed',i%2 ? 'Migration lock timeout.' : 'Service startup timeout.']);
    for (const [,state,note] of events.slice(1)) await transitionStatus(release._id, state, actor, '[Demo] '+note);

    // Only backdate documents just created by this isolated seed. All transitions used the real services.
    const history = events.map(([offset,state,note]) => ({
      status: state, changedAt: at(offset), changedBy: actor, notes: '[Demo] '+note,
    }));
    const fields = { createdAt, updatedAt: history.at(-1).changedAt, statusHistory: history };
    if (status !== 'pending') fields.startedAt = history.filter(e => e.status === 'running').at(-1).changedAt;
    if (['failed','successful'].includes(status)) fields.completedAt = fields.updatedAt;
    const evaluatedAt = at(4);
    await Deployment.collection.updateOne({ _id: release._id }, { $set: fields });
    await Report.collection.updateOne({ deployment: release._id }, { $set: { createdAt, evaluatedAt, updatedAt: evaluatedAt } });
  }
  console.log('Created 4 fictional demo projects and 32 releases.');
};
