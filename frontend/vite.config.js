import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy /api ke backend Java (Spring Boot) agar frontend dan backend
// dapat dijalankan terpisah tanpa konfigurasi CORS tambahan.
export default defineConfig({
  plugins: [react()],
  server: {
    // 5173 dipakai repo GovConnect utama. SIMPustaka dipatok di 5174.
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
