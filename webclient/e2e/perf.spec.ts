import { type CDPSession, type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheat, cheatsEnabled, gameState, myCard, payAndResolve, seed } from './cheats'
import { concede, login, newDuel, uniqueName } from './helpers'

// Page speed and memory (test plan 4). The numbers are printed so they can be written into the plan.
test.describe.configure({ timeout: 1_500_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

/** JS heap in MB and number of DOM nodes after a garbage collection. */
async function footprint(page: Page, cdp: CDPSession) {
  await cdp.send('HeapProfiler.collectGarbage')
  const { metrics } = await cdp.send('Performance.getMetrics')
  const get = (n: string) => metrics.find((m) => m.name === n)!.value
  return { heapMB: Math.round(get('JSHeapUsedSize') / 1e6), nodes: get('Nodes'), listeners: get('JSEventListeners') }
}

test('the page does not grow over 30 games in a row', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the heap is read through Chromium\'s DevTools protocol')
  page.on('dialog', (d) => void d.accept())
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  await login(page, uniqueName('mem'))
  const samples: { game: number; heapMB: number; nodes: number; listeners: number }[] = []
  for (let game = 1; game <= 30; game++) {
    // the lobby forgets the table settings between games
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
    await newDuel(page)
    await page.getByTestId('create-table').click()
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
    // the game must have started for real before leaving: wait for its first question
    await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })
    await concede(page, true)
    await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
    await page.getByTestId('back-to-lobby').click()
    await expect(page.getByTestId('create-table')).toBeVisible()
    if (game === 1 || game % 5 === 0) samples.push({ game, ...(await footprint(page, cdp)) })
  }
  console.log('PAGE MEMORY', JSON.stringify(samples))
  const first = samples[0]
  const last = samples[samples.length - 1]
  // allow for caches that fill up once (card images, textures), but not a climb that continues
  expect(last.heapMB, 'heap after 30 games').toBeLessThan(first.heapMB * 2 + 20)
  expect(last.nodes, 'DOM nodes after 30 games').toBeLessThan(first.nodes * 2 + 2000)
  const mid = samples[Math.floor(samples.length / 2)]
  expect(last.heapMB - mid.heapMB, 'heap growth in the second half').toBeLessThan(Math.max(30, mid.heapMB * 0.5))
})

/** Frames per second for three seconds (or ms), and the longest gap between two frames. */
async function frames(page: Page, ms = 3000) {
  return page.evaluate(
    (ms) =>
      new Promise<{ fps: number; worstMs: number }>((resolve) => {
        const times: number[] = []
        const t0 = performance.now()
        const tick = (t: number) => {
          times.push(t)
          if (t - t0 < ms) requestAnimationFrame(tick)
          else resolve({ fps: Math.round((times.length / (t - t0)) * 1000), worstMs: Math.round(Math.max(...times.slice(1).map((x, i) => x - times[i]))) })
        }
        requestAnimationFrame(tick)
      }),
    ms,
  )
}

test.describe('big boards', () => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')

  test('a board of 300 tokens: frame rate, click response, flat and in 3D', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'headless Firefox cannot draw 3D')
    await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
    await seed(page, 'big-board')
    await expect.poll(async () => ((await gameState(page)).players as { battlefield: unknown[] }[]).reduce((n, p) => n + p.battlefield.length, 0), { timeout: 60_000 }).toBeGreaterThan(250)
    await page.waitForTimeout(2000)
    const flat = await frames(page)
    // a click on a card of mine is answered: the log or the prompt changes, measured as the time to the next frame after the click
    const response = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const t0 = performance.now()
          document.querySelector('.hand .card-tile')?.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(Math.round(performance.now() - t0))))
        }),
    )
    await page.getByTestId('view-toggle').click()
    await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible({ timeout: 30_000 })
    await page.waitForTimeout(3000)
    const three = await frames(page)
    console.log('BIG BOARD', JSON.stringify({ flat, hoverResponseMs: response, table3d: three }))
    expect(flat.fps, 'flat board frame rate').toBeGreaterThan(5)
    expect(three.worstMs, 'longest 3D frame').toBeLessThan(5000)
  })

  test('with movement on, Wrath of God over 300 tokens: frame times while they burn', async ({ page }) => {
    await page.addInitScript(() => {
      if (location.protocol === 'about:') return
      const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      // lands in rows: the Plains in a pile sit behind 150 tokens, out of reach of the payment helper
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1, boardRows: false } }))
    })
    await seed(page, 'big-wipe')
    const onBoard = async () => ((await gameState(page)).players as { battlefield: { name: string }[] }[]).reduce((n, p) => n + p.battlefield.filter((c) => /Soldier|Zombie/.test(c.name)).length, 0)
    await expect.poll(onBoard, { timeout: 60_000 }).toBeGreaterThan(250)
    await page.waitForTimeout(2000)
    const idle = await frames(page)
    await myCard(page, 'hand', 'Wrath of God').click()
    // measure from the cast through the burning: the frames run while the payment and the resolution go on
    const during = frames(page, 15_000)
    await payAndResolve(page, async () => (await onBoard()) === 0, 60_000)
    const wipe = await during
    console.log('BIG WIPE', JSON.stringify({ idle, wipe }))
    expect(wipe.worstMs, 'longest frame while 300 tokens burn').toBeLessThan(2000)
    // the whole board went as one wipe beat, which plays however full the board was
    const played = await page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
    expect(played.some((p) => /^wipe \d{3}/.test(p)), played.join(', ')).toBe(true)
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 30_000 })
  })
})
