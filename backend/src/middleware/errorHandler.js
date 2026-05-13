const { ZodError } = require('zod');

class HttpError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan` });
}

 
function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(422).json({
      message: 'Validasi gagal',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(422).json({
      message: 'Data tidak valid',
      issues: err.errors.map((e) => ({ path: e.path, message: e.message })),
    });
  }
  const status = err.status || 500;
  const payload = { message: err.message || 'Internal server error' };
  if (err.detail) payload.detail = err.detail;
  if (status >= 500) {
     
    console.error('[error]', err);
  }
  res.status(status).json(payload);
}

module.exports = { errorHandler, notFoundHandler, HttpError };
