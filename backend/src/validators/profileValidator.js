const ApiError = require('../utils/ApiError');

function validateProfileBody(body) {
  const errors = {};
  const firstName = String(body.firstName || '').trim();
  const lastName = String(body.lastName || '').trim();
  const phone = String(body.phone || '').trim();
  const location = String(body.location || '').trim();
  const bio = String(body.bio || '').trim();
  const website = String(body.website || '').trim();

  if (firstName.length < 2 || firstName.length > 40) errors.firstName = 'First name must be between 2 and 40 characters';
  if (lastName.length < 2 || lastName.length > 40) errors.lastName = 'Last name must be between 2 and 40 characters';
  if (phone && !/^[+\d][\d\s\-()]{6,19}$/.test(phone)) errors.phone = 'Enter the phone number in a valid format';
  if (location.length > 60) errors.location = 'Location must be 60 characters or fewer';
  if (bio.length > 200) errors.bio = 'Bio must be 200 characters or fewer';
  if (website && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(website)) {
    errors.website = 'Website must start with http:// or https://';
  }

  if (Object.keys(errors).length) throw new ApiError(422, 'Please fix the errors in the profile form', errors);

  return { firstName, lastName, phone, location, bio, website };
}

function validatePreferencesBody(body) {
  const errors = {};
  const updates = {};

  if (body.density !== undefined) {
    if (!['comfortable', 'compact'].includes(body.density)) errors.density = 'Invalid density';
    else updates.density = body.density;
  }

  if (body.pageSize !== undefined) {
    if (![10, 20, 50].includes(Number(body.pageSize))) errors.pageSize = 'Page size must be 10, 20 or 50';
    else updates.pageSize = Number(body.pageSize);
  }

  ['sidebarCollapsed', 'reduceMotion', 'lowStockAlerts'].forEach((field) => {
    if (body[field] !== undefined) {
      if (typeof body[field] !== 'boolean') errors[field] = `${field} must be true or false`;
      else updates[field] = body[field];
    }
  });

  if (body.lowStockThreshold !== undefined) {
    const threshold = Number(body.lowStockThreshold);
    if (!Number.isInteger(threshold) || threshold < 1 || threshold > 100) {
      errors.lowStockThreshold = 'Threshold must be a whole number between 1 and 100';
    } else updates.lowStockThreshold = threshold;
  }

  if (Object.keys(errors).length) throw new ApiError(422, 'Please fix the errors in the settings', errors);

  return updates;
}

module.exports = { validateProfileBody, validatePreferencesBody };
