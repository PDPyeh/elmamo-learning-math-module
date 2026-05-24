const HttpError = require('../utils/httpError');

function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Route ${req.originalUrl} tidak ditemukan`));
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Terjadi kesalahan pada server';

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    message,
    ...(error.details ? { details: error.details } : {}),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
