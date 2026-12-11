const ApiError = require('../utils/ApiError');
const { toSlug } = require('../utils/helpers');

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

// Validates a number field and returns a clean number; on failure it adds a message to the errors object
function readNumber(body, field, label, rules, errors) {
  const raw = body[field];
  if (isBlank(raw)) {
    if (rules.required) errors[field] = `${label} is required`;
    return rules.fallback;
  }

  const value = Number(raw);
  if (Number.isNaN(value)) errors[field] = `${label} must be a number`;
  else if (rules.integer && !Number.isInteger(value)) errors[field] = `${label} must be a whole number`;
  else if (rules.min !== undefined && value < rules.min) errors[field] = `${label} cannot be less than ${rules.min}`;
  else if (rules.max !== undefined && value > rules.max) errors[field] = `${label} cannot be more than ${rules.max}`;
  else return value;

  return rules.fallback;
}

function validateProductBody(body) {
  const errors = {};

  const title = String(body.title || '').trim();
  if (!title) errors.title = 'Product name is required';
  else if (title.length < 2) errors.title = 'Name must be at least 2 characters';
  else if (title.length > 120) errors.title = 'Name must be 120 characters or fewer';

  const category = toSlug(body.category);
  if (!category) errors.category = 'Category is required';

  const description = String(body.description || '').trim();
  if (description.length > 2000) errors.description = 'Description must be 2000 characters or fewer';

  const brand = String(body.brand || '').trim();
  if (brand.length > 60) errors.brand = 'Brand name must be 60 characters or fewer';

  const thumbnail = String(body.thumbnail || '').trim();
  if (thumbnail && !/^https?:\/\/.+/i.test(thumbnail)) {
    errors.thumbnail = 'Image URL must start with http:// or https://';
  }

  const price = readNumber(body, 'price', 'Price', { required: true, min: 0, max: 1000000 }, errors);
  const stock = readNumber(body, 'stock', 'Stock', { required: true, min: 0, max: 1000000, integer: true }, errors);
  const rating = readNumber(body, 'rating', 'Rating', { min: 0, max: 5, fallback: 0 }, errors);
  const discountPercentage = readNumber(body, 'discountPercentage', 'Discount', { min: 0, max: 100, fallback: 0 }, errors);

  if (Object.keys(errors).length) throw new ApiError(422, 'Please fix the errors in the product form', errors);

  return {
    title,
    description,
    brand,
    category,
    price,
    stock,
    rating,
    discountPercentage,
    thumbnail,
    images: thumbnail ? [thumbnail] : [],
  };
}

module.exports = { validateProductBody };
