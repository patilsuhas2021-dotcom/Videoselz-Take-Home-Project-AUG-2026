/**
 * Global Error Handling Middleware
 * Converts uncaught errors into clean, structured JSON responses.
 * Prevents internal implementation details and stack traces from leaking to clients.
 */
function errorHandler(err, req, res, next) {
  // If headers are already sent, delegate to default Express handler
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'An unexpected internal server error occurred.' : err.message;

  // Log error internally in non-test environments
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error] ${statusCode} - ${err.message}`, err.stack);
  }

  res.status(statusCode).json({
    error: {
      message,
      statusCode
    }
  });
}

/**
 * Custom application error class with HTTP status code support
 */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

module.exports = {
  errorHandler,
  AppError
};
