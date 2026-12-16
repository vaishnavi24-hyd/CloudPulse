
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  // Mongoose validation errors
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = error.message;
  }

  // Invalid MongoDB ObjectId
  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }

  // Duplicate MongoDB document
  if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
  }

  // Invalid JSON request body
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    message = 'Invalid JSON request body';
  }

  console.error(`[${statusCode}] ${req.method} ${req.originalUrl}: ${error.message}`);

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack
    })
  });
};

export { notFound, errorHandler };
