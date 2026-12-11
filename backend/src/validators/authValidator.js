const ApiError = require('../utils/ApiError');

function validateLoginBody(body) {
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = {};

  if (!username) errors.username = 'Username is required';
  else if (username.length < 3) errors.username = 'Username must be at least 3 characters';
  else if (username.length > 50) errors.username = 'Username is too long';
  else if (/\s/.test(username)) errors.username = 'Username cannot contain spaces';

  if (!password) errors.password = 'Password is required';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
  else if (password.length > 100) errors.password = 'Password is too long';

  if (Object.keys(errors).length) throw new ApiError(422, 'Please fix the errors in the form', errors);

  return { username, password };
}

module.exports = { validateLoginBody };
