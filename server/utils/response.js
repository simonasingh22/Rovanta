/**
 * Consistent JSON response helpers.
 */
const success = (res, statusCode, data, message = 'Success') => {
  return res.status(statusCode).json({ success: true, message, data });
};

const fail = (res, statusCode, error) => {
  return res.status(statusCode).json({ success: false, error });
};

module.exports = { success, fail };
