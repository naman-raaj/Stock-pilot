import apiClient from './axiosClient';

// Each function maps to one backend endpoint and returns only the useful data.
const unwrap = (response) => response.data;

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials).then(unwrap),
  logout: () => apiClient.post('/auth/logout').then(unwrap),
};

export const dashboardApi = {
  getSummary: (threshold) => apiClient.get('/dashboard/summary', { params: { threshold } }).then(unwrap),
};

export const productApi = {
  list: (params) => apiClient.get('/products', { params }).then(unwrap),
  categories: () => apiClient.get('/products/categories').then(unwrap),
  lowStock: (threshold) => apiClient.get('/products/low-stock', { params: { threshold } }).then(unwrap),
  create: (payload) => apiClient.post('/products', payload).then(unwrap),
  update: (id, payload) => apiClient.put(`/products/${id}`, payload).then(unwrap),
  remove: (id) => apiClient.delete(`/products/${id}`).then(unwrap),
  importFromDummyJson: () => apiClient.post('/products/import').then(unwrap),
  exportCsv: (params) => apiClient.get('/products/export', { params, responseType: 'blob' }).then((res) => res.data),
};

export const userApi = {
  list: (params) => apiClient.get('/users', { params }).then(unwrap),
  getById: (id) => apiClient.get(`/users/${id}`).then(unwrap),
};

export const profileApi = {
  get: () => apiClient.get('/profile').then(unwrap),
  update: (payload) => apiClient.put('/profile', payload).then(unwrap),
  updatePreferences: (payload) => apiClient.put('/profile/preferences', payload).then(unwrap),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient.post('/profile/avatar', formData).then(unwrap);
  },
  activity: () => apiClient.get('/profile/activity').then(unwrap),
};

export const systemApi = {
  health: () => apiClient.get('/health').then(unwrap),
};
