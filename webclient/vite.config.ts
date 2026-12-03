import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The dev server proxies the socket to a running gateway, e.g. GATEWAY=localhost:8080 npm run dev
const gateway = process.env.GATEWAY ?? 'localhost:8080'

const proxy = {
  '/ws': { target: `ws://${gateway}`, ws: true },
  '/healthz': { target: `http://${gateway}` },
  '/img': { target: `http://${gateway}` },
  '/token-art': { target: `http://${gateway}` },
  '/config.json': { target: `http://${gateway}` },
}

export default defineConfig({
  plugins: [react()],
  preview: { proxy },
  test: {
    include: ['src/**/*.test.ts'], // the Playwright specs in e2e/ run with `npm run e2e`
  },
  server: { proxy },
})
