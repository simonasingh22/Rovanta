const ApiError = require('../utils/ApiError');
const Project = require('../models/Project');
const Deployment = require('../models/Deployment');

const ALLOWED_UPDATE_FIELDS = ['name', 'description', 'repositoryUrl', 'defaultBranch', 'supportedEnvironments'];

/**
 * Create a project.
 */
const createProject = async (data) => {
  return Project.create(data);
};

/**
 * List projects.
 */
const listProjects = async () => {
  return Project.find().sort({ createdAt: -1 });
};

/**
 * Get project by ID.
 */
const getProjectById = async (id) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return project;
};

/**
 * Update project with allowed fields only.
 */
const updateProject = async (id, updates) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  ALLOWED_UPDATE_FIELDS.forEach((field) => {
    if (updates[field] !== undefined) {
      project[field] = updates[field];
    }
  });

  await project.save();
  return project;
};

/**
 * Delete project only if no deployments reference it (prevents orphans).
 */
const deleteProject = async (id) => {
  const project = await Project.findById(id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const deploymentCount = await Deployment.countDocuments({ project: id });
  if (deploymentCount > 0) {
    throw new ApiError(409, `Cannot delete project: ${deploymentCount} deployment(s) still reference it.`);
  }

  await project.deleteOne();
  return project;
};

module.exports = {
  createProject,
  listProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
