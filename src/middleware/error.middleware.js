const env = require('../config/env');

const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  const payload = {
    status: err.status || 'error',
    message: err.message || 'Internal server error',
  };

  if (err.name === 'ValidationError') {
    payload.message = 'Database validation failed.';
    payload.details = Object.values(err.errors).map((error) => error.message);
  }

  if (err.code === 11000) {
    payload.message = 'A unique field already exists.';
  }

  if (env.nodeEnv !== 'production') {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};

module.exports = errorHandler;
