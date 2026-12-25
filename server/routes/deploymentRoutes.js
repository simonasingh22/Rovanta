const router = require('express').Router();
const controller = require('../controllers/deploymentController');
const rules = require('../middleware/validateDeployment');

router.get('/', rules.list, controller.list);
router.get('/stats', controller.stats);
router.post('/', rules.create, controller.create);
router.get('/:id', rules.id, controller.get);
router.put('/:id', rules.id, rules.update, controller.update);
router.post('/:id/status', rules.id, rules.transition, controller.transition);

module.exports = router;
