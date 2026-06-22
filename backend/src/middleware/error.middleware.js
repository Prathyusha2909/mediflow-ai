function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found.` });
}

function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || (error.code === 'P2002' ? 409 : 500);
  const message = error.code === 'P2002' ? 'A record with that value already exists.' : error.message;
  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') console.error(error);
  res.status(statusCode).json({
    success: false,
    message: message || 'Internal server error.',
    ...(error.details ? { details: error.details } : {})
  });
}

module.exports = { notFound, errorHandler };

