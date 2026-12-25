const service = require('../services/deploymentService');
const { handle } = require('../utils/response');
const { matchedData } = require('express-validator');

exports.list = handle(req => service.listDeployments(matchedData(req)));
exports.stats = handle(() => service.getDashboardStats());
exports.create = handle(({ body }) => service.createDeployment(body), 201);
exports.get = handle(({ params }) => service.getDeploymentById(params.id));
exports.update = handle(({ params, body }) => service.updateDeployment(params.id, body));
exports.transition = handle(({ params, body }) => service.transitionStatus(params.id, body.newStatus, body.changedBy, body.notes));
