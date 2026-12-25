// Opt-in local demo only. Never use the application's configured MongoDB URI.
const mongoose = require('mongoose');
// Model initialization must not create collections before the empty database check.
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);
const { createProject } = require('./services/projectService');
const { createDeployment, transitionStatus } = require('./services/deploymentService');
const { DEFAULT_CHECKLIST, updateChecklistItem } = require('./services/releaseReadinessService');

async function seed() {
  const port = Number(process.env.SAMPLE_MONGO_PORT || 27017);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid sample MongoDB port');
  const portfolio = process.argv.includes('--portfolio');
  const database = portfolio ? 'rovanta_portfolio_demo' : 'rovanta_sample';
  const uri = 'mongodb://127.0.0.1:' + port + '/' + database;
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  if (await mongoose.connection.db.listCollections().hasNext()) {
    console.log('Skipped. The local ' + database + ' database is not empty.');
    return;
  }

  await Promise.all(Object.values(mongoose.models).map(model => model.createIndexes()));
  if (portfolio) return require('./portfolioSample')();
  const projects = await Promise.all(['Orders API', 'Storefront'].map(name =>
    createProject({ name: '[Sample] ' + name, description: 'Fictional sample project for local exploration.' })
  ));
  const examples = [
    [0, 'development', 'sample-1.0', 'failed', 'Sample scenario: configuration mismatch.'],
    [1, 'production', 'sample-2.0', 'successful', 'Sample scenario: release completed.'],
    [0, 'staging', 'sample-1.1', 'running', 'Sample scenario: staging rollout in progress.'],
    [1, 'production', 'sample-2.1', 'pending', 'Sample scenario: awaiting manual verification.'],
  ];
  const actor = 'Sample data';
  for (const [index, environment, version, status, notes] of examples) {
    const deployment = await createDeployment({
      project: projects[index]._id, environment, version, branch: 'main', triggeredBy: actor, notes,
    });
    if (status === 'pending') continue;
    if (status !== 'failed') {
      for (const check of DEFAULT_CHECKLIST) {
        if (status === 'running' && !check.critical) continue;
        await updateChecklistItem(deployment._id, check.id, {
          completed: true, verificationNotes: 'Sample only. No real verification performed.',
        });
      }
    }
    await transitionStatus(deployment._id, 'running', actor, 'Sample rollout started.');
    if (status !== 'running') await transitionStatus(deployment._id, status, actor, notes);
  }
  console.log('Created 2 sample projects and 4 sample deployments in ' + uri);
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
