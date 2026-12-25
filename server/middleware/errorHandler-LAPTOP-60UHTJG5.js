const ApiError = require('../utils/ApiError');
const { fail } = require('../utils/response');

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ApiError) return fail(res, err.status, err.message);
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON body');
  if (err.status === 413) return fail(res, 413, 'Request too large');
  if (err.code === 11000 || err.name === 'VersionError') {
    return fail(res, 409, 'Record changed. Refresh and retry.');
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return fail(res, 400, 'Invalid record fields');
  }
  console.error('Request failed', err.name);
  return fail(res, 500, 'Internal server error');
};
