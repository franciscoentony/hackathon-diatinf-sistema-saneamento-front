import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// A API roda na porta 8001. O site usa só caminhos relativos.
const proxy = {
  '/api': 'http://localhost:8001',
  '/media': 'http://localhost:8001',
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, host: true, allowedHosts: true, proxy },
  preview: { host: true, allowedHosts: true, proxy },
})
