const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const formatCurrency = (value) => currencyFormatter.format(Number(value) || 0);
export const formatCompactNumber = (value) => compactFormatter.format(Number(value) || 0);
export const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0);

// "home-decoration" -> "Home Decoration"
export const prettyCategory = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

export const timeAgo = (dateString) => {
  if (!dateString) return '';
  const seconds = Math.round((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const units = [
    [60, 'min'],
    [3600, 'hour'],
    [86400, 'day'],
    [2592000, 'month'],
  ];
  let label = 'min';
  let divisor = 60;
  units.forEach(([limit, name]) => {
    if (seconds >= limit) {
      label = name;
      divisor = limit;
    }
  });
  const amount = Math.floor(seconds / divisor);
  return `${amount} ${label}${amount > 1 ? 's' : ''} ago`;
};

export const formatDate = (dateString) =>
  dateString
    ? new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-';

// Images uploaded to the backend start with "/uploads/..."; all others are full external URLs
export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) return `${import.meta.env.VITE_ASSET_URL || ''}${url}`;
  return url;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getErrorMessage = (error, fallback = 'Something went wrong, please try again') =>
  error?.response?.data?.message || (error?.code === 'ERR_NETWORK' ? 'Could not connect to the server' : fallback);

export const getFieldErrors = (error) => error?.response?.data?.errors || {};
