import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev only: /api calls are proxied to the local Express backend.
// In production (Vercel) set VITE_API_URL to the live Render backend URL.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
});
