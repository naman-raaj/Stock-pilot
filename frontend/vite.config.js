import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, requests to /api and /uploads are forwarded to the backend (port 5000),
// so there are no CORS issues in the browser.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
