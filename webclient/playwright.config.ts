import { defineConfig } from '@playwright/test'

// The tests drive a running server: BASE_URL=http://localhost:8080 npm run e2e
export default defineConfig({
  testDir: 'e2e',
  timeout: 300_000,
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    viewport: { width: 1360, height: 860 },
    trace: 'off',
  },
  reporter: [['list']],
})
