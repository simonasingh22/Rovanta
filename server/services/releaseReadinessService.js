const ReleaseReadiness = require('../models/ReleaseReadiness');
const Deployment = require('../models/Deployment');

/**
 * Default release checklist items.
 * Each item has a stable id, label, category, and critical flag.
 */
const DEFAULT_CHECKLIST = [
  { id: 'build_verification', label: 'Build Verification', category: 'Build', critical: true },
  { id: 'env_config', label: 'Environment Configuration', category: 'Configuration', critical: true },
  { id: 'db_connectivity', label: 'Database Connectivity', category: 'Infrastructure', critical: true },
  { id: 'api_health', label: 'API Health Check', category: 'Infrastructure', critical: true },
  { id: 'test_execution', label: 'Test Execution', category: 'Quality', critical: false },
  { id: 'code_review', label: 'Code Review Approval', category: 'Quality', critical: true },
  { id: 'rollback_plan', label: 'Rollback Plan Documented', category: 'Process', critical: true },
];

/**
 * Calculate readiness score and outcome based on checklist state.
 * Rules:
 * - Any incomplete critical check => Blocked
 * - All critical complete, some non-critical incomplete => At Risk
 * - All required checks complete => Ready
 */
const calculateReadiness = (checklist) => {
  const total = checklist.length;
  const completed = checklist.filter((item) => item.completed).length;
  const score = total > 0 ? Math.round((completed / total) * 100) : 0;

  // No checklist means no required checks can be confirmed.
  // Treat it as Blocked rather than Ready.
  if (total === 0) {
    return { readinessScore: 0, readinessOutcome: 'Blocked' };
  }

  const criticalIncomplete = checklist.some(
    (item) => item.critical && !item.completed
  );
  const nonCriticalIncomplete = checklist.some(
    (item) => !item.critical && !item.completed
  );

  let outcome = 'Blocked';
  if (!criticalIncomplete && !nonCriticalIncomplete) {
    outcome = 'Ready';
  } else if (!criticalIncomplete && nonCriticalIncomplete) {
    outcome = 'At Risk';
  }
  // else Blocked (criticalIncomplete)

  return { readinessScore: score, readinessOutcome: outcome };
};

/**
 * Create or get release readiness for a deployment.
 * Initializes with default checklist if not exists.
 */
const getOrCreateReadiness = async (deploymentId) => {
  let readiness = await ReleaseReadiness.findOne({ deployment: deploymentId });

  if (!readiness) {
    const checklist = DEFAULT_CHECKLIST.map((item) => ({
      ...item,
      completed: false,
      verificationNotes: '',
    }));
    readiness = await ReleaseReadiness.create({
      deployment: deploymentId,
      checklist,
      ...calculateReadiness(checklist),
      evaluatedAt: new Date(),
    });
  }

  return readiness;
};

/**
 * Update a single checklist item and re-evaluate readiness.
 */
const updateChecklistItem = async (deploymentId, itemId, updates) => {
  const readiness = await ReleaseReadiness.findOne({ deployment: deploymentId });
  if (!readiness) {
    throw new Error('Release readiness not found for this deployment');
  }

  const item = readiness.checklist.find((i) => i.id === itemId);
  if (!item) {
    throw new Error(`Checklist item with id '${itemId}' not found`);
  }

  // Only allow specific fields to be updated
  if (typeof updates.completed === 'boolean') {
    item.completed = updates.completed;
  }
  if (typeof updates.verificationNotes === 'string') {
    item.verificationNotes = updates.verificationNotes;
  }

  const calculated = calculateReadiness(readiness.checklist);
  readiness.readinessScore = calculated.readinessScore;
  readiness.readinessOutcome = calculated.readinessOutcome;
  readiness.evaluatedAt = new Date();

  await readiness.save();
  return readiness;
};

/**
 * Get readiness report for a deployment.
 */
const getReadinessReport = async (deploymentId) => {
  const readiness = await ReleaseReadiness.findOne({ deployment: deploymentId });
  if (!readiness) {
    throw new Error('Release readiness not found for this deployment');
  }
  return readiness;
};

module.exports = {
  DEFAULT_CHECKLIST,
  calculateReadiness,
  getOrCreateReadiness,
  updateChecklistItem,
  getReadinessReport,
};
