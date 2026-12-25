const service = require('../services/releaseReadinessService');
const { handle } = require('../utils/response');

exports.get = handle(({ params }) => service.getReadinessReport(params.deploymentId));
exports.check = handle(({ params, body }) => service.updateChecklistItem(params.deploymentId, params.itemId, body));
exports.reevaluate = handle(({ params }) => service.reevaluate(params.deploymentId));
