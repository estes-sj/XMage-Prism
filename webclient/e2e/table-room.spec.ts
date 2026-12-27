import type { Browser } from '@playwright/test'
import { expect, test } from './test'
import { login, playUntil, uniqueName } from './helpers'
import { gameState, storeCall } from './cheats'

// With High detail a game is played in the room of its table, the same for everyone, whatever each player chose alone.
async function visitor(browser: Browser, arena: string) {
  const page = await (await browser.newContext()).newPage()
  await page.addInitScript((arena) => {
    localStorage.setItem('xmage.setupDone', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena, view: '2d' }, engine: {} }))
    // the still picture is enough here
    const real = HTMLCanvasElement.prototype.getContext as (kind: string, options?: unknown) => RenderingContext | null
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: unknown) {
      return kind.startsWith('webgl') ? null : real.call(this, kind, options)
    } as typeof HTMLCanvasElement.prototype.getContext
  }, arena)
  return page
}

async function duel(browser: Browser, room?: string) {
  const [a, b] = await Promise.all(['manor', 'library'].map((arena) => visitor(browser, arena)))
  const name = uniqueName('roomA')
  await Promise.all([login(a, name), login(b, uniqueName('roomB'))])
  for (const page of [a, b]) {
    await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
    await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  }
  const rooms = a.getByTestId('table-arena')
  await expect(rooms.locator('[data-room="random"]')).toHaveAttribute('aria-pressed', 'true')
  if (room) {
    await a.getByTestId('more-rooms').click()
    await rooms.locator(`[data-room="${room}"]`).click()
    await a.getByTestId('more-rooms').click()
    await expect(rooms.locator(`[data-room="${room}"]`)).toHaveAttribute('aria-pressed', 'true')
  }
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: name }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  const seen = (page: typeof a) => page.getByTestId('live-arena').evaluate((e) => /arenas\/(\w+)\.webp/.exec((e as HTMLElement).style.backgroundImage)?.[1])
  for (const page of [a, b]) await expect(page.getByTestId('live-arena')).toBeAttached({ timeout: 60_000 })
  return { a, b, name, seen }
}

test('both players see the room the table was made with', async ({ browser }) => {
  const { a, b, seen } = await duel(browser, 'tavern')
  for (const page of [a, b]) await expect.poll(() => seen(page)).toBe('tavern')
})

test('a random room is the same for both players and for who watches, who follows them to another', async ({ browser }) => {
  test.setTimeout(150_000)
  const { a, b, name, seen } = await duel(browser)
  await expect.poll(async () => (await seen(a)) === (await seen(b))).toBe(true)
  // the watcher's own choice alone is another room
  const w = await visitor(browser, 'desert')
  await login(w, uniqueName('roomW'))
  await w.getByTestId('table-row').filter({ hasText: name }).getByTestId('watch').click({ timeout: 30_000 })
  await expect(w.getByTestId('watching-bar')).toBeVisible({ timeout: 30_000 })
  const first = await seen(a)
  await expect.poll(() => seen(w)).toBe(first)
  const next = first === 'shrine' ? 'hoard' : 'shrine'
  await a.getByTestId('settings-button').click()
  await a.getByRole('button', { name: 'Look', exact: true }).click()
  await a.locator(`[data-arena="${next}"]`).click()
  await b.getByTestId('room-ask').getByRole('button', { name: 'Go there' }).click()
  for (const page of [a, b, w]) await expect.poll(() => seen(page)).toBe(next)
  // somebody who comes later starts in the new one
  const late = await visitor(browser, 'desert')
  await login(late, uniqueName('roomL'))
  await late.getByTestId('table-row').filter({ hasText: name }).getByTestId('watch').click({ timeout: 30_000 })
  await expect.poll(() => seen(late).catch(() => null), { timeout: 30_000 }).toBe(next)
})

test('another room is for everyone at the table, once the others agree; a flat background is for yourself', async ({ browser }) => {
  test.setTimeout(150_000)
  const { a, b, seen } = await duel(browser, 'tavern')
  const settings = async (page: typeof a) => {
    await page.getByTestId('settings-button').click()
    await page.getByRole('button', { name: 'Look', exact: true }).click()
  }
  await expect.poll(() => seen(a)).toBe('tavern')
  await settings(a)
  await expect(a.getByTestId('arena-note')).toContainText('Tavern, the same for everyone')
  await expect(a.locator('[data-arena="tavern"]')).toHaveAttribute('aria-pressed', 'true')
  await a.locator('[data-arena="shrine"]').click()
  await expect(a.getByTestId('room-said')).toContainText('Asked the others')
  // nothing moves before the answer
  await expect(b.getByTestId('room-ask')).toContainText('Moonlit shrine')
  expect(await seen(a)).toBe('tavern')
  await b.getByTestId('room-ask').getByRole('button', { name: 'Go there' }).click()
  for (const page of [a, b]) await expect.poll(() => seen(page)).toBe('shrine')

  // a no leaves everyone where they are
  await settings(b)
  await b.locator('[data-arena="hoard"]').click()
  // the first answer came, so the line about asking is gone; the other's wish shows above Settings
  await expect(a.getByTestId('room-said')).toHaveCount(0)
  await expect(a.getByTestId('room-ask')).toBeVisible()
  if (process.env.PICTURE) await a.screenshot({ path: process.env.PICTURE })
  await a.getByTestId('room-ask').getByRole('button', { name: 'Stay here' }).click()
  await expect(b.getByText(/would like to stay in this room/)).toBeVisible()
  for (const page of [a, b]) expect(await seen(page)).toBe('shrine')

  // a flat background is only for who picks it, and who sees no room is not asked about one
  await b.getByTestId('behind-flat').click()
  await b.locator('[data-arena="nebula"]').click()
  await expect(b.getByTestId('live-arena')).toHaveCount(0)
  expect(await seen(a)).toBe('shrine')
  await a.locator('[data-arena="library"]').click()
  await expect.poll(() => seen(a)).toBe('library')
  await expect(b.getByTestId('room-ask')).toHaveCount(0)
})

test('whoever asks for a rematch may choose another room for it', async ({ browser }) => {
  test.setTimeout(240_000)
  const { a, b, seen } = await duel(browser, 'tavern')
  await expect.poll(() => gameState(b), { timeout: 60_000 }).toBeTruthy()
  await storeCall(b, 'playerAction', 'CONCEDE')
  await playUntil([a, b], async () => (await a.getByTestId('game-over').count()) > 0, 90_000)
  await a.getByTestId('next-game').locator('summary').click()
  // the rest of the settings are the table's
  await expect(a.getByTestId('next-all')).toHaveCount(0)
  await a.getByTestId('more-rooms').click()
  await a.getByTestId('table-arena').locator('[data-room="shrine"]').click()
  await a.getByTestId('rematch').click()
  await expect(b.getByTestId('rematch')).toContainText('Join', { timeout: 30_000 })
  // the room is chosen already, a deck may still change
  await b.getByTestId('next-game').locator('summary').click()
  await expect(b.getByTestId('next-deck')).toBeVisible()
  await expect(b.getByTestId('table-arena')).toHaveCount(0)
  await b.getByTestId('rematch').click()
  for (const page of [a, b]) await expect.poll(() => seen(page).catch(() => null), { timeout: 60_000 }).toBe('shrine')
})

test('Play again takes another deck and room, or leads back to all the settings', async ({ page }) => {
  test.setTimeout(240_000)
  const burn = '40 [M10:242] Mountain\n20 [M10:146] Lightning Bolt'
  await page.addInitScript((burn) => {
    localStorage.setItem('xmage.setupDone', '1')
    localStorage.setItem('xmage.decks.v2', JSON.stringify([{ name: 'Only burn', text: burn, cards: 60, updated: 1 }, { name: 'A pod deck', text: '100 Mountain', cards: 100, updated: 1 }]))
  }, burn)
  await login(page, uniqueName('again'))
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const over = async () => {
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
    await expect.poll(() => gameState(page), { timeout: 60_000 }).toBeTruthy()
    await storeCall(page, 'playerAction', 'CONCEDE')
    await playUntil([page], async () => (await page.getByTestId('game-over').count()) > 0, 90_000)
    await page.getByTestId('next-game').locator('summary').click()
  }
  const state = (what: string) => page.evaluate((what) => (globalThis as any).__xmageStore.getState()[what], what)
  await page.getByTestId('create-table').click()
  await over()
  // the test server has no feedback webhook: this reaches only its own list
  await page.getByTestId('end-feedback').getByRole('textbox').fill('A good game, the test says')
  await page.getByTestId('end-feedback-send').click()
  await expect(page.getByTestId('end-feedback-done')).toBeVisible()
  const first = (await state('game')).gameId
  // only decks that fit the table
  await expect(page.getByTestId('next-deck').locator('option')).toHaveCount(2)
  await page.getByTestId('next-deck').selectOption('Only burn')
  await page.getByTestId('table-arena').locator('[data-room="hoard"]').click()
  await page.getByTestId('play-again').click()
  await expect.poll(async () => (await state('game'))?.gameId, { timeout: 60_000 }).not.toBe(first)
  expect(await state('deckText')).toBe(burn)
  expect(await state('lastTable')).toMatchObject({ arena: 'hoard', deckText: burn })
  await over()
  await page.getByTestId('next-all').click()
  await expect(page.getByTestId('all-options')).toBeVisible()
})
