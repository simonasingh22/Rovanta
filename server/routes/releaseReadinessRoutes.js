const express = require('express');
const router = express.Router();
const {
  validateChecklistItem,
  validateDeploymentId,
} = require('../middleware/validateReleaseReadiness');
const {
  getOrCreateReadiness,
  updateChecklistItem,
  getReadinessReport,
} = require('../controllers/releaseReadinessController');

// @route   GET /api/release-readiness/:deploymentId
router.get('/:deploymentId', validateDeploymentId, async (req, res) => {
  try {
    const readiness = await getReadinessReport(req.params.deploymentId);
    res.json({ success: true, data: readiness });
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// @route   POST /api/release-readiness/:deploymentId/checklist/:itemId
router.post(
  '/:deploymentId/checklist/:itemId',
  validateDeploymentId,
  validateChecklistItem,
  async (req, res) => {
    try {
      const readiness = await updateChecklistItem(
        req.params.deploymentId,
        req.params.itemId,
        req.body
      );
      res.json({ success: true, data: readiness });
    } catch (err) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

// @route   POST /api/release-readiness/:deploymentId/re-evaluate
router.post(
  '/:deploymentId/re-evaluate',
  validateDeploymentId,
  async (req, res) => {
    try {
      const readiness = await getOrCreateReadiness(req.params.deploymentId);
      res.json({ success: true, data: readiness });
    } catch (err) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

module.exports = router;
