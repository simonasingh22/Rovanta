const ApiError = require('../utils/ApiError');
const Deployment = require('../models/Deployment');
const Project = require('../models/Project');
const { getOrCreateReadiness, DEFAULT_CHECKLIST } = require('./releaseReadinessService');

/**
 * Valid status transitions for deployments.
 * Only these transitions are allowed to prevent invalid state jumps.
 */
const ALLOWED_TRANSITIONS = {
  pending: ['running', 'failed'],
  running: ['successful', 'failed'],
  successful: ['pending'], // re-deploy
  failed: ['pending', 'running'], // retry
};

/**
 * Create a new deployment record.
 */
const createDeployment = async (data) => {
  const project = await Project.findById(data.project);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  // Validate environment is supported by project
  if (!project.supportedEnvironments.includes(data.environment)) {
    throw new ApiError(400, `Environment '${data.environment}' not supported by project`);
  }

  const deployment = await Deployment.create({
    ...data,
    status: 'pending',
    statusHistory: [
      {
        status: 'pending',
        changedAt: new Date(),
        changedBy: data.triggeredBy || 'system',
        notes: 'Deployment created',
      },
    ],
  });

  // Auto-create release readiness
  await getOrCreateReadiness(deployment._id, deployment);

  return deployment;
};

/**
 * Get deployment by ID with populated project.
 */
const getDeploymentById = async (id) => {
  const deployment = await Deployment.findById(id).populate('project');
  if (!deployment) {
    throw new ApiError(404, 'Deployment not found');
  }
  return deployment;
};

/**
 * Update deployment with validated fields.
 * Only certain fields can be updated after creation.
 */
const updateDeployment = async (id, updates) => {
  const deployment = await Deployment.findById(id);
  if (!deployment) {
    throw new ApiError(404, 'Deployment not found');
  }

  // Project and environment are immutable at the API boundary.
  const identityChanged = ['version', 'branch', 'commitHash'].some(field =>
    updates[field] !== undefined && updates[field] !== (deployment[field] || '')
  );
  if (identityChanged && deployment.status === 'running') {
    throw new ApiError(409, 'Finish the running deployment before changing the release.');
  }
  if (identityChanged) deployment.releaseRevision = (deployment.releaseRevision || 0) + 1;

  // Only allow updating these fields
  const allowedFields = ['version', 'branch', 'commitHash', 'triggeredBy', 'notes'];
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      deployment[field] = updates[field];
    }
  });

  await deployment.save();
  if (identityChanged) await getOrCreateReadiness(id, deployment);
  return deployment;
};

/**
 * Transition deployment status with validation.
 */
const transitionStatus = async (id, newStatus, changedBy, notes) => {
  const deployment = await Deployment.findById(id);
  if (!deployment) {
    throw new ApiError(404, 'Deployment not found');
  }

  const currentStatus = deployment.status;
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];

  if (!allowed.includes(newStatus)) {
    throw new ApiError(409, `Invalid status transition: ${currentStatus} -> ${newStatus}`);
  }

  if (deployment.environment === 'production' && newStatus === 'running') {
    const { checklist } = await getOrCreateReadiness(id, deployment);
    const missing = DEFAULT_CHECKLIST.filter(check =>
      check.critical && !checklist.some(item => item.id === check.id && item.completed)
    );
    if (missing.length) {
      throw new ApiError(409, 'Verify critical checks first: ' + missing.map(c => c.label).join(', '));
    }
  }

  if (newStatus === 'pending' || newStatus === 'running') {
    deployment.startedAt = undefined;
    deployment.completedAt = undefined;
  }
  deployment.status = newStatus;
  deployment.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy: changedBy || 'system',
    notes: notes || `Status changed to ${newStatus}`,
  });

  if (newStatus === 'running' && !deployment.startedAt) {
    deployment.startedAt = new Date();
  }
  if (['successful', 'failed'].includes(newStatus)) {
    deployment.completedAt = new Date();
  }

  await deployment.save();
  return deployment;
};

/**
 * List deployments with pagination, search, filters, and sorting.
 */
const listDeployments = async ({
  page = 1,
  limit = 10,
  search = '',
  environment,
  status,
  projectId,
  sortBy = 'createdAt',
  sortOrder = 'desc',
}) => {
  const query = {};

  if (projectId) {
    query.project = projectId;
  }
  if (environment) {
    query.environment = environment;
  }
  if (status) {
    query.status = status;
  }
  if (search) {
    search = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { version: { $regex: search, $options: 'i' } },
      { branch: { $regex: search, $options: 'i' } },
      { commitHash: { $regex: search, $options: 'i' } },
    ];
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1, _id: -1 };
  const skip = (page - 1) * limit;

  const [deployments, total] = await Promise.all([
    Deployment.find(query)
      .populate('project', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Deployment.countDocuments(query),
  ]);

  return {
    data: deployments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get dashboard statistics.
 */
const getDashboardStats = async () => {
  const [totalProjects, totalDeployments, statusCounts, recentDeployments] = await Promise.all([
    Project.countDocuments(),
    Deployment.countDocuments(),
    Deployment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Deployment.find()
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const statusMap = { pending: 0, running: 0, successful: 0, failed: 0 };
  statusCounts.forEach(({ _id, count }) => {
    statusMap[_id] = count;
  });

  return {
    totalProjects,
    totalDeployments,
    statusBreakdown: statusMap,
    recentDeployments,
  };
};

module.exports = {
  ALLOWED_TRANSITIONS,
  createDeployment,
  getDeploymentById,
  updateDeployment,
  transitionStatus,
  listDeployments,
  getDashboardStats,
};
