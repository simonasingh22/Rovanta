const express = require('express');
const router = express.Router();
const { validateProject, validateProjectId } = require('../middleware/validateProject');
const {
  createProject,
  listProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');

// @route   GET /api/projects
router.get('/', async (req, res) => {
  try {
    const projects = await listProjects();
    res.json({ success: true, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// @route   POST /api/projects
router.post('/', validateProject, async (req, res) => {
  try {
    const project = await createProject(req.body);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @route   GET /api/projects/:id
router.get('/:id', validateProjectId, async (req, res) => {
  try {
    const project = await getProjectById(req.params.id);
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(404).json({ success: false, error: err.message });
  }
});

// @route   PUT /api/projects/:id
router.put('/:id', validateProjectId, validateProject, async (req, res) => {
  try {
    const project = await updateProject(req.params.id, req.body);
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// @route   DELETE /api/projects/:id
router.delete('/:id', validateProjectId, async (req, res) => {
  try {
    await deleteProject(req.params.id);
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
