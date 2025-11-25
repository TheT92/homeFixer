import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy rule example
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true, // Modify the Origin in request header to target address
        rewrite: (path) => path.replace(/^\/api/, ''), // Optional: rewrite path (remove /api prefix)
      },
    },
  },
});
