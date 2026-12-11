import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

let refreshRequest = null;

// The store is not imported here (it would create a circular import); main.jsx injects it once
export function setupInterceptors({ getState, onTokensRefreshed, onSessionExpired }) {
  apiClient.interceptors.request.use((config) => {
    const { accessToken } = getState().auth;
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  });

  apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      const isAuthCall = originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh');

      if (error.response?.status !== 401 || isAuthCall || originalRequest._retried) {
        return Promise.reject(error);
      }

      originalRequest._retried = true;
      const { refreshToken } = getState().auth;
      if (!refreshToken) {
        onSessionExpired();
        return Promise.reject(error);
      }

      try {
        // If several requests fail at once, run the refresh only once
        if (!refreshRequest) {
          refreshRequest = axios
            .post(`${apiClient.defaults.baseURL}/auth/refresh`, { refreshToken })
            .finally(() => {
              refreshRequest = null;
            });
        }
        const { data } = await refreshRequest;
        onTokensRefreshed(data.data);

        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        onSessionExpired();
        return Promise.reject(refreshError);
      }
    }
  );
}

export default apiClient;
