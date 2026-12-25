const router = require('express').Router();
const controller = require('../controllers/releaseReadinessController');
const rules = require('../middleware/validateReleaseReadiness');

router.get('/:deploymentId', rules.id, controller.get);
router.post('/:deploymentId/checklist/:itemId', rules.id, rules.check, controller.check);
router.post('/:deploymentId/re-evaluate', rules.id, controller.reevaluate);

module.exports = router;
