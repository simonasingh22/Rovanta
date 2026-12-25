const router = require('express').Router();
const controller = require('../controllers/projectController');
const rules = require('../middleware/validateProject');

router.get('/', controller.list);
router.post('/', rules.create, controller.create);
router.get('/:id', rules.id, controller.get);
router.put('/:id', rules.id, rules.update, controller.update);
router.delete('/:id', rules.id, controller.remove);

module.exports = router;
