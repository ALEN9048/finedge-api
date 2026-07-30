const { AppError } = require('../utils/errors');

/**
 * Catches errors passed via next(err) or thrown in async route handlers
 * (see utils/catchAsync.js) and returns a consistent JSON error shape.
 * Must be registered last, after all routes.
 */
function errorHandler(err, req, res, next) {
  // Known / operational errors -> use their status code and message as-is.
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Unexpected errors -> log full detail, return a generic message.
  console.error('Unexpected error:', err);
  return res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

module.exports = { errorHandler, notFoundHandler };
