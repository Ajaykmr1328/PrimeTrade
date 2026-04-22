const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return errorResponse(res, message, statusCode);
};

const notFound = (req, res) => {
  return errorResponse(res, `Route ${req.method} ${req.path} not found.`, 404);
};

module.exports = { errorHandler, notFound };
