const express = require('express');
const router = express.Router();
const {
  createDeployment,
  getDeploymentById,
  updateDeployment,
  transitionStatus,
  listDeployments,
  getDashboardStats,
} = require('../services/deploymentService');

// @route   POST /api/deployments
router.post('/', async (req, res) => {
  try {
    const deployment = await createDeployment(req.body);
    res.status(201).json({ success: true, data: deployment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @route   GET /api/deployments/:id
router.get('/:id', async (req, res) => {
  try {
    const deployment = await getDeploymentById(req.params.id);
    res.json({ success: true, data: deployment });
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// @route   PUT /api/deployments/:id
router.put('/:id', async (req, res) => {
  try {
    const deployment = await updateDeployment(req.params.id, req.body);
    res.json({ success: true, data: deployment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @route   POST /api/deployments/:id/status
router.post('/:id/status', async (req, res) => {
  try {
    const { newStatus } = req.body;
    const deployment = await transitionStatus(
      req.params.id,
      newStatus,
      req.user ? req.user.id || req.user.username : undefined,
      req.body.notes
    );
    res.json({ success: true, data: deployment });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @route   GET /api/deployments
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { search, environment, status, projectId } = req.query;

    const result = await listDeployments({
      page,
      limit,
      search,
      environment,
      status,
      projectId,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
