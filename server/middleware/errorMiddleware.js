/**
 * Global error-handling middleware.
 * Attach after routes. Sends JSON error response and optionally logs.
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode ?? (res.statusCode !== 200 ? res.statusCode : 500);
  res.status(statusCode).json({
    message: err.message ?? 'Server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
