/**
 * Consistent JSON response helpers.
 */
const success = (res, statusCode, data, message = 'Success') => {
  return res.status(statusCode).json({ success: true, message, data });
};

const fail = (res, statusCode, error) => {
  return res.status(statusCode).json({ success: false, error });
};

const handle = (action, status = 200) => async (req, res, next) => {
  try {
    return success(res, status, await action(req));
  } catch (error) {
    next(error);
  }
};

module.exports = { success, fail, handle };
