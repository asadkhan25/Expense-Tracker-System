import AppError from '../utils/AppError.js';
import config from '../config/index.js';

const handleDuplicateKeyError = (err) => {
  const message = `Duplicate field value. Please use another value.`;
  return new AppError(message, 400);
};

const handleValidationError = (err) => {
  // Handle express-validator errors
  if (err.errors && Array.isArray(err.errors)) {
    const errors = err.errors.map((e) => e.msg || e.message || e);
    const message = `Invalid input data. ${errors.join('. ')}`;
    return new AppError(message, 400);
  }
  // Handle other validation errors
  return new AppError(err.message || 'Validation error', 400);
};

const handlePostgresError = (err) => {
  // Handle PostgreSQL constraint violations
  if (err.code === '23505') {
    return handleDuplicateKeyError(err);
  }
  if (err.code === '23503') {
    return new AppError('Referenced record does not exist', 400);
  }
  if (err.code === '23502') {
    return new AppError('Required field is missing', 400);
  }
  if (err.code === '23514') {
    return new AppError('Check constraint violation', 400);
  }
  // Return the original error message for debugging
  return new AppError(err.message || 'Database error occurred', 400);
};

const handleJWTError = () => new AppError('Invalid token. Please log in again.', 401);

const handleJWTExpiredError = () => new AppError('Your token has expired. Please log in again.', 401);

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    console.error('ERROR 💥', err);
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong!',
    });
  }
};

export default (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error for debugging (skip JWT errors as they're expected)
  if (config.nodeEnv === 'development' && err.name !== 'JsonWebTokenError' && err.name !== 'TokenExpiredError') {
    console.error('Error Details:', {
      message: err.message,
      code: err.code,
      name: err.name,
      stack: err.stack,
    });
  }

  // Handle JWT errors first (both dev and prod)
  if (err.name === 'JsonWebTokenError') {
    const error = handleJWTError();
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
    });
  }
  if (err.name === 'TokenExpiredError') {
    const error = handleJWTExpiredError();
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
    });
  }

  if (config.nodeEnv === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    // Handle PostgreSQL errors
    if (err.code && err.code.startsWith('23')) {
      error = handlePostgresError(err);
    }
    if (err.name === 'ValidationError') error = handleValidationError(err);

    sendErrorProd(error, res);
  }
};
