import { defineConfig, devices } from '@playwright/test'

// The tests drive a running server: BASE_URL=http://localhost:8080 npm run e2e
//   BROWSERS=firefox,chromium npm run e2e     other engines. WebKit needs system libraries Fedora lacks: run it in the image
//   mcr.microsoft.com/playwright:v<version of @playwright/test>-noble with --network host and this folder mounted
//   DEVICE="iPhone 13" npm run e2e            a phone or tablet shape, drawn by the first of BROWSERS
const engines = (process.env.BROWSERS ?? 'chromium').split(',') as ('chromium' | 'firefox' | 'webkit')[]
const device = process.env.DEVICE

export default defineConfig({
  testDir: 'e2e',
  timeout: 300_000,
  // a busy machine takes a while to open a page
  expect: { timeout: 12_000 },
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    viewport: { width: 1360, height: 860 },
    trace: 'off',
  },
  projects: device
    ? [{ name: device, use: { ...devices[device], browserName: engines[0] } }]
    : engines.map((browserName) => ({ name: browserName, use: { browserName } })),
  reporter: [['list']],
})
