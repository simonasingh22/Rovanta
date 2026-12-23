/**
 * Centralized error handling middleware.
 * Keeps controllers lean and responses consistent.
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  const response = {
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error',
  };

  // In production, avoid leaking stack traces
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
