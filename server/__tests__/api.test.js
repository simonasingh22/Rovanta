const request = require('supertest');
const app = require('../index');
const Deployment = require('../models/Deployment');
const Project = require('../models/Project');
const Readiness = require('../models/ReleaseReadiness');
const { DEFAULT_CHECKLIST } = require('../services/releaseReadinessService');
const id = '0123456789abcdef01234567';
const path = '/api/deployments/' + id;

afterEach(() => jest.restoreAllMocks());

test('project create and partial edit use validated fields', async () => {
  const project = { name: 'Sample', save: jest.fn() };
  jest.spyOn(Project, 'create').mockResolvedValue(project);
  jest.spyOn(Project, 'findById').mockResolvedValue(project);
  await request(app).post('/api/projects').send({ name: 'Sample' }).expect(201);
  await request(app).put('/api/projects/' + id).send({ description: 'Edited' }).expect(200);
  expect(project.description).toBe('Edited');
});

test('rejects malformed filters, protected fields and invalid checks', async () => {
  await request(app).get('/api/deployments?limit=-1').expect(400);
  await request(app).put(path).send({ status: 'successful' }).expect(400);
  await request(app).post('/api/projects').send({ name: 'A', supportedEnvironments: [] }).expect(400);
  await request(app).post('/api/release-readiness/' + id + '/checklist/api_health')
    .send({ completed: 'false' }).expect(400);
});

test('readiness API updates checklist notes and reports calculated outcomes', async () => {
  const checklist = DEFAULT_CHECKLIST.map(item => ({
    ...item, completed: false, verificationNotes: ''
  }));
  jest.spyOn(Deployment, 'findById').mockResolvedValue({ releaseRevision: 0 });
  const readiness = {
    checklist, readinessScore: 0, readinessOutcome: 'Blocked',
    save: jest.fn().mockImplementation(function () { return Promise.resolve(this); })
  };
  jest.spyOn(Readiness, 'findOne').mockResolvedValue(readiness);

  const report = await request(app).get('/api/release-readiness/' + id).expect(200);
  expect(report.body.data.readinessOutcome).toBe('Blocked');
  expect(report.body.data.checklist).toHaveLength(DEFAULT_CHECKLIST.length);

  const update = itemId => request(app)
    .post('/api/release-readiness/' + id + '/checklist/' + itemId);
  await update('build_verification').send({
    completed: true, verificationNotes: 'Build passed'
  }).expect(200);
  expect(readiness.checklist[0].verificationNotes).toBe('Build passed');
  expect(readiness.readinessOutcome).toBe('Blocked');

  for (const item of checklist.filter(item => item.critical && item.id !== 'build_verification')) {
    await update(item.id).send({ completed: true }).expect(200);
  }
  expect(readiness.readinessOutcome).toBe('At Risk');
  expect(readiness.readinessScore).toBe(86);

  const ready = await update('test_execution').send({ completed: true }).expect(200);
  expect(ready.body.data.readinessOutcome).toBe('Ready');
  expect(ready.body.data.readinessScore).toBe(100);
  await update('unknown_check').send({ completed: true }).expect(404);
});

test('production retry checks the checklist even when stored outcome is stale', async () => {
  const deployment = { status: 'failed', environment: 'production', completedAt: new Date(),
    statusHistory: [], save: jest.fn() };
  const checklist = DEFAULT_CHECKLIST.map(item => ({ ...item, completed: false }));
  jest.spyOn(Deployment, 'findById').mockResolvedValue(deployment);
  jest.spyOn(Readiness, 'findOne').mockResolvedValue({ checklist, readinessOutcome: 'Ready' });
  const transition = newStatus => request(app).post(path + '/status').send({ newStatus });
  await transition('successful').expect(409);
  await transition('running').expect(409);
  expect(deployment.save).not.toHaveBeenCalled();
  checklist.forEach(item => { item.completed = item.critical; });
  await transition('running').expect(200);
  expect(deployment.completedAt).toBeUndefined();
  await transition('successful').expect(200);
  expect(deployment.statusHistory.map(entry => entry.status)).toEqual(['running', 'successful']);
});

test('missing deployment and unexpected errors have distinct safe responses', async () => {
  jest.spyOn(Deployment, 'findById').mockResolvedValueOnce(null).mockRejectedValueOnce(Error('private'));
  jest.spyOn(console, 'error').mockImplementation(() => {});
  await request(app).put(path).send({ notes: 'note' }).expect(404);
  const response = await request(app).put(path).send({ notes: 'note' }).expect(500);
  expect(response.text).not.toContain('private');
});

test('search treats regex syntax literally and parses pagination', async () => {
  const cursor = { populate: jest.fn().mockReturnThis(), sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(), limit: jest.fn().mockResolvedValue([]) };
  jest.spyOn(Deployment, 'find').mockReturnValue(cursor);
  jest.spyOn(Deployment, 'countDocuments').mockResolvedValue(0);
  await request(app).get('/api/deployments?search=.*&page=2&limit=5').expect(200);
  expect(Deployment.find.mock.calls[0][0].$or[0].version.$regex).toBe('\\.\\*');
  expect(cursor.skip).toHaveBeenCalledWith(5);
});


test.each(['version', 'branch', 'commitHash'])('changing %s resets verification and blocks production', async field => {
  const deployment = { status: 'pending', environment: 'production', save: jest.fn() };
  const report = { checklist: DEFAULT_CHECKLIST.map(c => ({ ...c, completed: true })),
    save: jest.fn().mockReturnThis() };
  jest.spyOn(Deployment, 'findById').mockResolvedValue(deployment);
  jest.spyOn(Readiness, 'findOne').mockResolvedValue(report);
  await request(app).put(path).send({ notes: 'metadata', commitHash: '' }).expect(200);
  expect(report.save).not.toHaveBeenCalled();
  await request(app).put(path).send({ [field]: 'abcdef0' }).expect(200);
  expect(report.readinessScore).toBe(0);
  expect(report.checklist.every(c => !c.completed && !c.verificationNotes)).toBe(true);
  await request(app).post(path + '/status').send({ newStatus: 'running' }).expect(409);
  deployment.status = 'running';
  await request(app).put(path).send({ [field]: 'fffffff' }).expect(409);
});

test('rejects immutable deployment changes and invalid sort input', async () => {
  for (const body of [{ project: id }, { environment: 'production' }]) {
    await request(app).put(path).send(body).expect(400);
  }
  await request(app).get('/api/deployments?sortBy=unknown').expect(400);
});
