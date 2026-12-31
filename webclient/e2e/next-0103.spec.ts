import { type Page } from '@playwright/test'
import { expect, test } from './test'

// Features of 0.10.3 on the saved games: no server is needed.

/* eslint-disable @typescript-eslint/no-explicit-any */
async function demo(page: Page, fixture: string, query = '?noprompt') {
  await page.goto(`/#/demo/${fixture}${query}`)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

/** Changes the game in the store: `patch` is the body of a function of the game state `s` and the store's game `g`. */
const change = (page: Page, patch: string) =>
  page.evaluate((body) => {
    const store = (globalThis as any).__xmageStore
    const g = structuredClone(store.getState().game)
    new Function('s', 'g', body)(g.state, g)
    store.setState({ game: g })
  }, patch)

test('a card whose picture the browser dropped shows its text, not a blank tile', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'clears the cache over the DevTools protocol')
  let hold = false
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
  await page.route(/\/img\?u=/, (r) => (hold ? undefined : r.fulfill({ contentType: 'image/png', body: pixel })))
  await demo(page, 'board')
  const cards = page.locator('.battlefield .card-tile')
  await expect(cards.first().locator('.card-img.loaded')).toBeVisible()
  await expect(cards.first().locator('.card-face')).toHaveCount(0)
  hold = true
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  // the same cards leave the table and come back
  await change(page, 'window.kept = s.players.map((p) => p.battlefield); s.players.forEach((p) => (p.battlefield = []))')
  await expect(cards).toHaveCount(0)
  await cdp.send('HeapProfiler.collectGarbage')
  await change(page, 's.players.forEach((p, i) => (p.battlefield = window.kept[i]))')
  await expect(cards.first().locator('.card-face')).toBeVisible()
})

for (const layout of ['arena', 'grid', 'table', 'focus'])
  test(`the mark for damage on its way is whole and covers no name: ${layout}`, async ({ page }) => {
    await page.addInitScript((boardLayout) => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { boardLayout } })), layout)
    await page.setViewportSize({ width: 1366, height: 768 })
    await demo(page, 'board', '?noprompt&players=4')
    await change(
      page,
      `const from = s.players[1], bear = s.players.flatMap((p) => p.battlefield).find((c) => c.types.includes('Creature'))
      s.step = 'DECLARE_ATTACKERS'
      s.combat = s.players.filter((p) => p !== from).map((p, i) => {
        from.battlefield.push({ ...bear, id: 'atk' + i, power: '7' })
        return { attackers: ['atk' + i], blockers: [], defenderId: p.id, defenderName: p.name, blocked: false }
      })`,
    )
    const marks = page.getByTestId('incoming')
    await expect(marks).toHaveCount(3)
    const bad = await marks.evaluateAll((all) =>
      all.flatMap((mark) => {
        const m = mark.getBoundingClientRect()
        const panel = mark.closest('.player-panel')!
        const cut = [...document.querySelectorAll('.pp-head, .player-panel')].filter((e) => e.contains(mark) && getComputedStyle(e).overflowY !== 'visible').some((e) => m.top < e.getBoundingClientRect().top - 1)
        const over = [...panel.querySelectorAll('.pp-name, .chip')].some((e) => {
          const r = e.getBoundingClientRect()
          return r.left < m.right - 1 && r.right > m.left + 1 && r.top < m.bottom - 1 && r.bottom > m.top + 1
        })
        return [...(cut ? ['cut'] : []), ...(over ? ['over a name or count'] : [])]
      }),
    )
    expect(bad).toEqual([])
  })
