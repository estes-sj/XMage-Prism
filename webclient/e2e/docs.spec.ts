import { expect, test } from '@playwright/test'

// The documentation is a service next to the game: DOCS_URL=http://localhost:8081 npm run e2e
const docs = process.env.DOCS_URL

test.skip(!docs, 'set DOCS_URL to the running documentation to test it')

const PAGES = ['/', '/roadmap', '/guides/demo', '/guides/using-the-client', '/guides/developing-the-client', '/guides/testing', '/guides/test-plan', '/guides/running-with-docker', '/architecture/wire-protocol', '/architecture/client-layout', '/architecture/engine-quirks']

test('every page is served, with or without a trailing slash', async ({ request }) => {
  for (const path of PAGES) {
    for (const url of [path, path === '/' ? path : `${path}/`]) {
      const response = await request.get(docs + url, { maxRedirects: 0 })
      expect(response.status(), url).toBe(200)
    }
  }
  expect((await request.get(docs + '/no-such-page')).status()).toBe(404)
})

test('the demo guide is there and explains its limits', async ({ page }) => {
  await page.goto(`${docs}/guides/demo`)
  await expect(page.getByRole('heading', { name: 'The offline demo', level: 1 })).toBeVisible()
  for (const heading of ['A first game, step by step', 'What the stand-in simulates', 'What it does not simulate', 'How it works']) {
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  }
  await expect(page.getByText('Mana colours')).toBeVisible()
})

test('the demo is reachable from the sidebar and the start page', async ({ page }) => {
  await page.goto(docs!)
  await page.getByRole('link', { name: 'The offline demo' }).first().click()
  await expect(page).toHaveURL(/\/guides\/demo/)
  await expect(page.getByRole('heading', { name: 'The offline demo', level: 1 })).toBeVisible()
})

test('internal links on the main pages all resolve', async ({ page, request }) => {
  const seen = new Set<string>()
  for (const path of PAGES) {
    await page.goto(docs + path)
    const links = await page.locator('main a[href], nav a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
    for (const href of links) {
      const url = new URL(href)
      if (url.origin !== new URL(docs!).origin || seen.has(url.pathname)) continue
      seen.add(url.pathname)
      expect((await request.get(url.href)).status(), `${path} links to ${url.pathname}`).toBe(200)
    }
  }
  expect(seen.size).toBeGreaterThan(10)
})

test('the game links to the documentation, from the login page and from inside a game', async ({ page, baseURL }) => {
  await page.goto(baseURL!)
  const login = page.getByTestId('docs-link')
  await expect(login).toHaveAttribute('href', docs!.replace(/\/$/, ''))
  await page.goto(`${baseURL}/#/demo/board`)
  await page.reload()
  await expect(page.getByTestId('board')).toBeVisible()
  await expect(page.getByTestId('docs-link')).toHaveAttribute('href', docs!.replace(/\/$/, ''))
})
