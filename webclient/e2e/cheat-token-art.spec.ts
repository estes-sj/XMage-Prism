import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheat, cheatsEnabled, myCard, payAndResolve, snapshot, storeCall, toMyMain } from './cheats'
import { login, newDuel, playUntil, uniqueName } from './helpers'

// Uploaded token art seen from every seat: the owner, the opponent and a watcher, flat and on the 3D table, in the
// card viewer and the zoom, and the text face once the picture is deleted. Needs the test-mode dev stack:
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-token-art
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
// a deck that still names a deleted picture asks the gateway for it once, which answers 404 before the text face shows
test.use({ allowErrors: /HTTP 404: .*\/token-art\// })

/** a 1×1 red PNG */
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='

const goblins = (page: Page, seat: 'mine' | 'theirs') => page.locator(`.seat.${seat} .battlefield .card-tile[data-name^="Goblin"]`)

/** Passes for the other player while the test acts for the first, until stopped. */
function keepPassing(page: Page): () => void {
  let on = true
  void (async () => {
    while (on) {
      const s = await snapshot(page).catch(() => null)
      if (s?.type === 'GAME_SELECT') await storeCall(page, 'answerBoolean', true).catch(() => undefined)
      await page.waitForTimeout(400).catch(() => undefined)
    }
  })()
  return () => { on = false }
}

test('uploaded token art shows to its owner, the opponent and a watcher, and a deleted one falls back to the text face', async ({ browser, browserName }) => {
  const [a, b, c] = await Promise.all([1, 2, 3].map(async () => (await browser.newContext()).newPage()))
  for (const p of [a, b, c]) p.on('dialog', (d) => void d.accept())
  // headless Chromium draws WebGL in software, which the page turns down unless told otherwise
  await a.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  const [na, nb, nc] = [uniqueName('artA'), uniqueName('artB'), uniqueName('artC')]
  await login(a, na)
  await login(b, nb)
  await login(c, nc)

  // A uploads a Goblin picture and names it in the deck
  const put = (await storeCall(a, 'rpc', 'tokenArtPut', { name: 'Goblin', data: PNG })) as { arts: { id: number }[] }
  const id = put.arts.at(-1)!.id
  const img = `img[src="/token-art/${id}"]`
  for (const p of [a, b]) await p.getByRole('button', { name: /Load: Mono red/ }).click()
  const deck = a.locator('textarea').first()
  await deck.fill(`${await deck.inputValue()}\nTOKEN: [CUSTOM:${id}] Goblin`)
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click({ timeout: 15_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await c.getByTestId('table-row').filter({ hasText: na }).getByTestId('watch').click({ timeout: 30_000 })
  await expect(c.getByTestId('watching-bar')).toBeVisible({ timeout: 30_000 })

  // A in a main phase with priority, then casts Mogg War Marshal, which makes a Goblin (B gets one from the cheat)
  await playUntil([a, b], async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && /MAIN/.test(s.step ?? '')
  }, 120_000)
  await cheat(a, 'custom-token')
  await expect(myCard(a, 'hand', 'Mogg War Marshal').first()).toBeVisible({ timeout: 30_000 })
  const stop = keepPassing(b)
  // the token's chosen print comes from the card that makes it, so a cheat token would not show it
  await myCard(a, 'hand', 'Mogg War Marshal').first().click()
  await payAndResolve(a, async () => (await goblins(a, 'mine').count()) > 0, 60_000)
  stop()

  // flat board: A's goblins wear the upload for A, B and the watcher; B's own goblin does not
  await expect(goblins(a, 'mine').first().locator(img)).toBeVisible()
  await expect(goblins(b, 'theirs').first().locator(img)).toBeVisible({ timeout: 15_000 })
  await expect(goblins(b, 'mine').locator(img)).toHaveCount(0)
  const watched = c.locator('.seat .battlefield .card-tile[data-name^="Goblin"]').locator(img)
  await expect(watched.first()).toBeVisible({ timeout: 15_000 })

  // the card viewer and the zoom
  await goblins(a, 'mine').first().hover()
  await expect(a.getByTestId('inspector').locator(img)).toBeVisible()
  await a.keyboard.down('z')
  await expect(a.getByTestId('zoom').locator(img)).toBeVisible()
  await a.keyboard.up('z')

  // the 3D table draws its card faces from the same picture
  // headless Firefox cannot draw 3D
  if (browserName === 'chromium') {
    await a.getByTestId('view-toggle').click()
    await expect(a.getByTestId('table3d').locator('canvas')).toBeVisible()
    await expect.poll(() => a.evaluate((id) => window.__table3d?.textures().some((k) => k.includes(`/token-art/${id}`)) ?? false, id), { timeout: 20_000 }).toBe(true)
    await a.getByTestId('view-toggle').click()
  }

  // deleted: the deck still names it, so a new watcher (an empty picture cache) sees the goblin's text face, with no
  // broken picture
  await storeCall(a, 'rpc', 'tokenArtDelete', { id })
  expect((await a.request.get(`/token-art/${id}`)).status()).toBe(404)
  const d = await (await browser.newContext()).newPage()
  await login(d, uniqueName('artD'))
  await d.getByTestId('table-row').filter({ hasText: na }).getByTestId('watch').click({ timeout: 30_000 })
  // A's seat: B's own goblin has a normal printing and keeps its picture
  const fresh = d.locator('.seat', { hasText: na }).locator('.battlefield .card-tile[data-name^="Goblin"]').first()
  await expect(fresh).toBeVisible({ timeout: 30_000 })
  await expect(fresh.locator('img:visible')).toHaveCount(0, { timeout: 15_000 })
  await expect(fresh).toContainText('Goblin')

  await storeCall(a, 'playerAction', 'CONCEDE')
})

test('a replay shows uploaded token art', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const me = uniqueName('artR')
  await login(page, me)
  const put = (await storeCall(page, 'rpc', 'tokenArtPut', { name: 'Goblin', data: PNG })) as { arts: { id: number }[] }
  const id = put.arts.at(-1)!.id
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const deck = page.locator('textarea').first()
  await deck.fill(`${await deck.inputValue()}\nTOKEN: [CUSTOM:${id}] Goblin`)
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await toMyMain(page)
  await cheat(page, 'custom-token')
  await expect(myCard(page, 'hand', 'Mogg War Marshal').first()).toBeVisible({ timeout: 30_000 })
  await myCard(page, 'hand', 'Mogg War Marshal').first().click()
  await payAndResolve(page, async () => (await goblins(page, 'mine').count()) > 0, 60_000)
  await expect(goblins(page, 'mine').first().locator(`img[src="/token-art/${id}"]`)).toBeVisible()
  // a turn later, so the replay record holds the board with the goblins
  await storeCall(page, 'playerAction', 'CONCEDE')
  await page.getByTestId('back-to-lobby').click({ timeout: 30_000 })
  await page.getByTestId('nav-replays').click()
  const replay = page.getByTestId('finished-matches').locator('.replay-row', { has: page.locator('.rr-yours') }).getByTestId('replay').first()
  await expect(replay).toBeVisible({ timeout: 40_000 })
  await replay.click()
  await expect(page.getByTestId('replay-bar')).toBeVisible({ timeout: 30_000 })
  const art = page.locator(`.seat .battlefield .card-tile[data-name^="Goblin"] img[src="/token-art/${id}"]`)
  for (let i = 0; i < 300 && (await art.count()) === 0; i++) {
    await page.getByTestId('replay-next').click()
    await page.waitForTimeout(60)
  }
  await expect(art.first()).toBeVisible()
  await page.getByTestId('replay-stop').click()
})
