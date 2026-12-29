import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json' with { type: 'json' }

// The dev server proxies the socket to a running gateway, e.g. GATEWAY=localhost:8080 npm run dev
const gateway = process.env.GATEWAY ?? 'localhost:8080'

const proxy = {
  '/ws': { target: `ws://${gateway}`, ws: true },
  '/healthz': { target: `http://${gateway}` },
  '/img': { target: `http://${gateway}` },
  '/token-art': { target: `http://${gateway}` },
  '/config.json': { target: `http://${gateway}` },
  '/join': { target: `http://${gateway}` },
  // the paintings of the commander entrances, see design/paintings
  '/painting': { target: 'http://127.0.0.1:19098' },
  '/client-error': { target: `http://${gateway}` },
}

/** Text comes in six sizes, none under 11 pixels: whatever a stylesheet asks for, it gets the nearest. Titles from 24 up keep theirs, and 0 hides. */
const SIZES = [11, 12, 13, 15, 18, 22]
const step = (px: number) => (px === 0 || px >= 24 ? px : SIZES.reduce((a, b) => (Math.abs(b - px) < Math.abs(a - px) ? b : a)))

/** Every text size in the stylesheets follows the Comfort setting: `13px` becomes `calc(13px * var(--text-size, 1))`. */
const textSize = {
  postcssPlugin: 'text-size',
  Declaration(d: { prop: string; value: string }) {
    if ((d.prop !== 'font-size' && d.prop !== 'font') || d.value.includes('(--text-size') || /(clamp|max|min|calc)\(/.test(d.value)) return
    d.value = d.value.replace(/(^|\s)(\d*\.?\d+)px(?=$|[\s/])/, (_, lead: string, px: string) => `${lead}calc(${step(Number(px))}px * var(--text-size, 1))`)
  },
}

export default defineConfig({
  // the server reads the version here, to announce a new one
  plugins: [react(), { name: 'version', generateBundle() { this.emitFile({ type: 'asset', fileName: 'info/version.txt', source: pkg.version }) } }],
  css: { postcss: { plugins: [textSize] } },
  // the notices the bundled packages ask for, linked from #/terms
  build: { license: { fileName: 'info/web-licenses.txt' } },
  preview: { proxy },
  test: {
    include: ['src/**/*.test.ts'], // the Playwright specs in e2e/ run with `npm run e2e`
  },
  server: { proxy },
})
