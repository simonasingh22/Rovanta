const service = require('../services/projectService');
const { handle } = require('../utils/response');

exports.list = handle(() => service.listProjects());
exports.create = handle(({ body }) => service.createProject(body), 201);
exports.get = handle(({ params }) => service.getProjectById(params.id));
exports.update = handle(({ params, body }) => service.updateProject(params.id, body));
exports.remove = handle(({ params }) => service.deleteProject(params.id));
