import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // Permite abrir o frontend por um túnel do ngrok.
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev'],
    // Repassa /api para o backend, assim um único túnel serve frontend e API.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
