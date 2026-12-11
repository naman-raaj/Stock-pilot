const ApiError = require('../utils/ApiError');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// All errors are sent to the frontend from here in a single format
// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
  let status = error.status || 500;
  let message = error.message || 'Something went wrong';
  let fieldErrors = error.fieldErrors;

  if (error.name === 'CastError') {
    status = 400;
    message = 'Invalid ID format';
  }

  if (error.name === 'ValidationError' && error.errors) {
    status = 422;
    message = 'Validation failed';
    fieldErrors = Object.fromEntries(
      Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
    );
  }

  if (error.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'Image must not be larger than 2MB';
  }

  if (status >= 500) console.error(error);

  res.status(status).json({
    success: false,
    message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message,
    errors: fieldErrors,
  });
};

module.exports = { notFoundHandler, errorHandler };
