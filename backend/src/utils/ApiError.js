// Custom error so controllers can throw a clear message along with a status code
class ApiError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

module.exports = ApiError;
