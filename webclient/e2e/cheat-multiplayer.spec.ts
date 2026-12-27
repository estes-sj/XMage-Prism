import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { atMyAttack, cheat, cheatsEnabled, gameState, myCard, passUntil, payAndResolve, player, snapshot, toMyMain } from './cheats'
import { login, uniqueName } from './helpers'

// More than one opponent, and what each browser may know (test plan 3). Seeded from docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-multiplayer
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 400_000 })
// random computer decks hold cards whose picture Scryfall does not have
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

/** Records every frame the server sends this page, from the moment it opens its socket. */
function record(page: Page): string[] {
  const frames: string[] = []
  page.on('websocket', (ws) => ws.on('framereceived', (f) => frames.push(String(f.payload))))
  return frames
}

test('hidden information: the opponent and a watcher never receive my hand, my library or a face-down card', async ({ browser }) => {
  const [a, b, c] = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).newPage()))
  const frames = { a: record(a), b: record(b), c: record(c) }
  for (const page of [a, b, c]) {
    page.on('dialog', (d) => void d.accept())
    page.setDefaultTimeout(20_000)
  }
  const na = uniqueName('hidA')
  await login(a, na)
  await login(b, uniqueName('hidB'))
  await login(c, uniqueName('hidC'))
  for (const page of [a, b]) await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await c.getByTestId('table-row').filter({ hasText: na }).getByTestId('watch').click({ timeout: 30_000 })
  await expect(c.getByTestId('watching-bar')).toBeVisible({ timeout: 30_000 })

  const aId = async () => (await player(a, true))?.id ?? null
  const aMain = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN'
  }
  await Promise.all([passUntil(a, aMain), passUntil(b, aMain, 120_000, aId)])
  const from = { b: frames.b.length, c: frames.c.length }
  await cheat(a, 'hidden')
  await expect(a.locator('.hand .card-tile[data-name="Ancestral Recall"]')).toHaveCount(1, { timeout: 30_000 })

  // Ainok Tracker cast face down
  await myCard(a, 'hand', 'Ainok Tracker').dispatchEvent('click')
  await a.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /face down|morph/i }).first().click()
  const faceDown = async (page: Page, mine: boolean) => (await player(page, mine))?.battlefield.filter((x: { faceDown: boolean }) => x.faceDown).length ?? 0
  // B passes priority so the spell resolves
  await Promise.all([payAndResolve(a, async () => (await faceDown(a, true)) === 1, 60_000), passUntil(b, async () => (await faceDown(b, false)) === 1, 60_000)])
  await expect.poll(() => faceDown(b, false), { timeout: 20_000 }).toBe(1)
  // a few more updates go out to everyone
  await a.waitForTimeout(3000)

  const seenBy = (list: string[], since: number) => list.slice(since).join('\n')
  expect(seenBy(frames.a, 0)).toContain('Ancestral Recall')
  for (const [who, since] of [['b', from.b], ['c', from.c]] as const) {
    const text = seenBy(frames[who], since)
    expect(text.length, `${who} received updates`).toBeGreaterThan(1000)
    for (const secret of ['Ancestral Recall', 'Ainok Tracker', 'Sol Ring']) expect(text.includes(secret), `${who} saw ${secret}`).toBe(false)
  }
  // the watcher sees no hand at all
  expect((await gameState(c))?.hand.length ?? 0).toBe(0)
})

test('three players: two attackers go at two different players, and a player who loses leaves with their permanents while the turns skip them', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  page.setDefaultTimeout(20_000)
  await login(page, uniqueName('multi'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const types = await page.getByLabel('Game type').locator('option').allTextContents()
  await page.getByLabel('Game type').selectOption(types.find((t) => /free for all/i.test(t) && !/commander/i.test(t))!)
  await page.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await page.getByTestId('seats').getByLabel('Computer opponents').fill('2')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await toMyMain(page)
  await cheat(page, 'multi')
  await expect.poll(async () => (await gameState(page)).players.some((p: { battlefield: { name: string }[] }) => p.battlefield.some((x) => x.name === 'Craw Wurm')), { timeout: 30_000 }).toBe(true)
  const state = await gameState(page)
  const loser = state.players.find((p: { battlefield: { name: string }[] }) => p.battlefield.some((x) => x.name === 'Craw Wurm')).id as string
  const other = state.players.find((p: { you: boolean; id: string }) => !p.you && p.id !== loser).id as string

  // one Bears at each opponent: the engine asks which player each attacker attacks
  await passUntil(page, () => atMyAttack(page))
  for (const [i, target] of [loser, other].entries()) {
    await page.locator('.seat.mine .battlefield .card-tile[data-name="Grizzly Bears"]:not(.attacking)').first().dispatchEvent('click')
    await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_TARGET')
    await page.locator(`.player-panel[data-player-id="${target}"] .pp-head`).click()
    await expect(page.locator('.seat.mine .card-tile.attacking')).toHaveCount(i + 1)
    await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  }
  const defenders = new Set(((await gameState(page)).combat as { defenderId: string }[]).map((g) => g.defenderId))
  expect([...defenders].sort()).toEqual([loser, other].sort())
  await page.getByTestId('done').click()

  // after combat, Fireball for 20 at the player with the Wurm
  await passUntil(page, async () => {
    const s = await snapshot(page)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'POSTCOMBAT_MAIN'
  })
  await myCard(page, 'hand', 'Fireball').dispatchEvent('click')
  await payAndResolve(page, async () => (await gameState(page)).players.find((p: { id: string }) => p.id === loser).life <= 0, 60_000, async (s) => {
    if (s.type === 'GAME_PLAY_XMANA' || s.type === 'GAME_GET_AMOUNT') {
      const dialog = page.getByTestId('amount-dialog')
      await dialog.locator('input[type=number]').fill('20')
      await dialog.getByTestId('ask-go').click()
      return true
    }
    if (s.type === 'GAME_SELECT' && (await gameState(page)).hand.some((c: { name: string }) => c.name === 'Fireball')) {
      // the first click can land while the prompt is still on its way
      await myCard(page, 'hand', 'Fireball').dispatchEvent('click')
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    if (/selected [1-9]/.test(s.message)) await page.getByTestId('done').click()
    else await page.locator(`.player-panel[data-player-id="${loser}"] .pp-head`).click()
    return true
  })
  await expect.poll(async () => (await gameState(page)).players.find((p: { id: string }) => p.id === loser).battlefield.length, { timeout: 30_000 }).toBe(0)
  // a player beaten on life leaves the game as one who concedes does: the table greys their seat and plays the player out moment
  expect((await gameState(page)).players.find((p: { id: string }) => p.id === loser).left).toBe(true)

  // two more rounds: the player who lost never gets a turn
  const turn = (await gameState(page)).turn as number
  const active = new Set<string>()
  await passUntil(
    page,
    async () => {
      const s = await gameState(page)
      if (s?.activePlayerId) active.add(s.activePlayerId)
      return (s?.turn ?? 0) >= turn + 4 || (await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.over ?? false))
    },
    240_000,
  )
  expect(active.has(loser)).toBe(false)
  expect(active.has(other)).toBe(true)
})
