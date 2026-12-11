

export const validateUsername = (value) => {
  const username = value.trim();
  if (!username) return 'Username is required';
  if (username.length < 3) return 'Username must be at least 3 characters';
  if (username.length > 50) return 'Username is too long';
  if (/\s/.test(username)) return 'Username cannot contain spaces';
  if (!/^[a-zA-Z0-9._-]+$/.test(username)) return 'Only letters, numbers, dots, underscores and hyphens are allowed';
  return '';
};

export const validateLoginPassword = (value) => {
  if (!value) return 'Password is required';
  if (value.length < 6) return 'Password must be at least 6 characters';
  if (value.length > 100) return 'Password is too long';
  return '';
};

export const validateLoginForm = (values) => ({
  username: validateUsername(values.username),
  password: validateLoginPassword(values.password),
});

export const validateProductForm = (values) => {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = 'Product name is required';
  else if (title.length < 2) errors.title = 'Name must be at least 2 characters';
  else if (title.length > 120) errors.title = 'Name must be 120 characters or fewer';

  if (!values.category.trim()) errors.category = 'Category is required';

  if (values.price === '' || Number.isNaN(Number(values.price))) errors.price = 'Enter a valid price';
  else if (Number(values.price) < 0) errors.price = 'Price cannot be negative';

  if (values.stock === '' || Number.isNaN(Number(values.stock))) errors.stock = 'Enter a valid stock quantity';
  else if (!Number.isInteger(Number(values.stock))) errors.stock = 'Stock must be a whole number';
  else if (Number(values.stock) < 0) errors.stock = 'Stock cannot be negative';

  if (values.rating !== '' && (Number(values.rating) < 0 || Number(values.rating) > 5)) {
    errors.rating = 'Rating must be between 0 and 5';
  }
  if (values.discountPercentage !== '' && (Number(values.discountPercentage) < 0 || Number(values.discountPercentage) > 100)) {
    errors.discountPercentage = 'Discount must be between 0 and 100';
  }
  if (values.thumbnail.trim() && !/^https?:\/\/.+/i.test(values.thumbnail.trim())) {
    errors.thumbnail = 'Image URL must start with http:// or https://';
  }
  if (values.description.length > 2000) errors.description = 'Description must be 2000 characters or fewer';

  return errors;
};

export const validateProfileForm = (values) => {
  const errors = {};
  if (values.firstName.trim().length < 2) errors.firstName = 'First name must be at least 2 characters';
  if (values.lastName.trim().length < 2) errors.lastName = 'Last name must be at least 2 characters';
  if (values.phone.trim() && !/^[+\d][\d\s\-()]{6,19}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number';
  }
  if (values.location.length > 60) errors.location = 'Location must be 60 characters or fewer';
  if (values.bio.length > 200) errors.bio = 'Bio must be 200 characters or fewer';
  if (values.website.trim() && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(values.website.trim())) {
    errors.website = 'Website must start with http:// or https://';
  }
  return errors;
};

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
