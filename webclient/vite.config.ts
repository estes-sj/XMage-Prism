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
  '/join': { target: `http://${gateway}` },
  '/client-error': { target: `http://${gateway}` },
}

/** Every text size in the stylesheets follows the Comfort setting: `13px` becomes `calc(13px * var(--text-size, 1))`. */
const textSize = {
  postcssPlugin: 'text-size',
  Declaration(d: { prop: string; value: string }) {
    if ((d.prop !== 'font-size' && d.prop !== 'font') || d.value.includes('(--text-size') || /(clamp|max|min|calc)\(/.test(d.value)) return
    d.value = d.value.replace(/(^|\s)(\d*\.?\d+)px(?=$|[\s/])/, '$1calc($2px * var(--text-size, 1))')
  },
}

export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [textSize] } },
  preview: { proxy },
  test: {
    include: ['src/**/*.test.ts'], // the Playwright specs in e2e/ run with `npm run e2e`
  },
  server: { proxy },
})
