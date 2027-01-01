import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Forward API calls and uploaded photos to the Spring Boot backend, so phones on the
    // same Wi-Fi work too (they only ever talk to this dev server).
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: false },
      '/uploads': { target: 'http://localhost:8080', changeOrigin: false },
    },
  },
})
