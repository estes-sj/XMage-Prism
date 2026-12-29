import { test as base, expect, type BrowserContext, type Page } from '@playwright/test'

/**
 * The Playwright test with guards: a test fails when any of its pages throws, logs a console error, or receives a
 * server callback the client has no mapping for. A test that expects errors names them with the `allowErrors` pattern.
 */
export const test = base.extend<{ allowErrors: RegExp | null; askStart: boolean; guards: void }>({
  // one pattern (an array would read as a fixture tuple in test.use)
  allowErrors: [null, { option: true }],
  // the editor asks how to start a blank deck; most tests build theirs by hand, so it is answered for them
  askStart: [false, { option: true }],
  guards: [
    async ({ browser, context, allowErrors, askStart }, use, testInfo) => {
      const problems: string[] = []
      const pages: Page[] = []
      const watch = (page: Page) => {
        pages.push(page)
        const start = page.getByTestId('start-dialog')
        if (!askStart) void page.addLocatorHandler(start, () => start.getByRole('button', { name: /^Start from scratch/ }).click()).catch(() => undefined)
        // WebKit says this of a request to our own address that a reload or a new page cut short
        const cutShort = (text: string) => text.includes('due to access control checks') && text.includes(new URL(page.url()).host)
        // a notice, not an error: a size change was answered one frame later
        page.on('pageerror', (e) => cutShort(e.message) || e.message.startsWith('ResizeObserver loop') || problems.push(`page error: ${e.message}`))
        page.on('console', async (m) => {
          // a failed request is reported below with its address, the console line has none
          if (m.type() !== 'error' || m.text().startsWith('Failed to load resource')) return
          // React passes the details as arguments ("%s"), fill them in so the report says which key or component
          const args = await Promise.all(m.args().slice(1).map((a) => a.jsonValue().catch(() => '?')))
          let text = m.text()
          for (const a of args) text = text.replace('%s', String(a).slice(0, 300))
          // an object logged alone: Firefox names it only "JSHandle@object"
          if (text.startsWith('JSHandle@')) text = String(await m.args()[0]?.evaluate((o) => (o instanceof Error ? o.stack || o.message : JSON.stringify(o))).catch(() => text)).slice(0, 500)
          // Firefox logs what a reload or a new address cut short: 2152398850 is NS_BINDING_ABORTED
          if (/NS_BINDING_ABORTED|status=2152398850/.test(text) || cutShort(text)) return
          problems.push(`console error: ${text}`)
        })
        page.on('response', (r) => {
          // card pictures try several addresses on purpose, as the original does: a 404 there moves to the next one.
          // 503 is the picture proxy with too many pictures to fetch at once, as with the empty cache in CI
          if (r.status() >= 400 && !([404, 503].includes(r.status()) && new URL(r.url()).pathname === '/img')) problems.push(`HTTP ${r.status()}: ${r.url()}`)
        })
      }
      const watchContext = (c: BrowserContext) => {
        c.pages().forEach(watch)
        c.on('page', watch)
      }
      const startReady = (c: BrowserContext) => c.addInitScript(() => {
        try {
          localStorage.setItem('xmage.setupDone', '1')
          // the phone's add-to-home-screen tip would sit over the foot of the page
          localStorage.setItem('xmage.installTip', 'off')
          // the lobby's full table form and decklist open, as most specs fill them in
          localStorage.setItem('xmage.allOptions', '1')
          localStorage.setItem('xmage.editList', '1')
          // the tables as the list most specs read rows from; the lobby's own default is cards
          localStorage.setItem('xmage.tablesView', 'list')
          // the lobby chat open beside the page, as the chat specs read it
          localStorage.setItem('xmage.chatOpen', '1')
          // the sign-in's password field unfolded, as the account specs type into it
          localStorage.setItem('xmage.pwOpen', '1')
          // no deck, where a first visit now starts with a ready one
          if (localStorage.getItem('xmage.deckText') === null) localStorage.setItem('xmage.deckText', '')
          // the board changes at once and no tip holds it back, as the specs expect; the specs for those turn them back on
          const settings = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
          localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...settings, ui: { ...settings.ui, animations: false, tips: false, detailAsked: true } }))
        } catch {
          // storage blocked, the page asks
        }
      })
      watchContext(context)
      await startReady(context)
      const newContext = browser.newContext.bind(browser)
      browser.newContext = async (...args) => {
        const c = await newContext(...args)
        watchContext(c)
        await startReady(c)
        return c
      }
      await use()
      browser.newContext = newContext
      for (const page of pages) {
        if (page.isClosed()) continue
        const dropped = await page.evaluate(() => (globalThis as unknown as { __xmageDropped?: string[] }).__xmageDropped ?? []).catch(() => [])
        for (const type of new Set(dropped)) problems.push(`unmapped server callback: ${type}`)
      }
      const left = problems.filter((p) => !allowErrors?.test(p))
      if (left.length && testInfo.status === testInfo.expectedStatus) {
        throw new Error(`guards found ${left.length} problem(s):\n${[...new Set(left)].slice(0, 20).join('\n')}`)
      }
    },
    { auto: true },
  ],
})

export { expect }
