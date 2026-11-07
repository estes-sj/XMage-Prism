import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server proxies the socket to a running gateway, e.g. GATEWAY=localhost:18080 npm run dev
const gateway = process.env.GATEWAY ?? 'localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/ws': { target: `ws://${gateway}`, ws: true },
      '/healthz': { target: `http://${gateway}` },
    },
  },
})
