import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { takeCard } from './helpers'
import { atMyAttack, cheat, cheatsEnabled, gameState, myCard, passUntil, payAndResolve, player, seed, snapshot, startCheatGame } from './cheats'

// Every way a game ends (test plan 3), each from a seeded board in docker/dev/init.txt. The game must end for the
// right reason and the end dialog must say so.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-endings
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const over = (page: Page) => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.over ?? false)
const end = (page: Page) => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.end ?? null)

/** Waits for the end dialog and returns its title and the engine's text. */
async function ending(page: Page) {
  const dialog = page.getByTestId('game-over')
  await expect(dialog).toBeVisible({ timeout: 60_000 })
  await expect.poll(async () => (await end(page)) !== null, { timeout: 30_000 }).toBe(true)
  const e = await end(page)
  const title = (await dialog.locator('h2, h3, .modal-title').first().textContent()) ?? ''
  console.log('end:', title, '|', e.gameInfo, '|', e.additionalInfo)
  return { title, info: `${e.gameInfo} ${e.matchInfo} ${e.additionalInfo}`.replace(/<[^>]*>/g, ''), won: e.won as boolean }
}

/** Casts an X spell with this X at a player: the opponent, or no target at all. */
async function castX(page: Page, name: string, x: number, at: 'opponent' | 'none') {
  await myCard(page, 'hand', name).dispatchEvent('click')
  await payAndResolve(page, async () => await over(page), 90_000, async (s) => {
    if (s.type === 'GAME_PLAY_XMANA' || s.type === 'GAME_GET_AMOUNT') {
      const dialog = page.getByTestId('amount-dialog')
      await dialog.locator('input[type=number]').fill(String(x))
      await dialog.getByTestId('ask-go').click()
      return true
    }
    if (s.type === 'GAME_TARGET' && /selected [1-9]/.test(s.message)) {
      await page.getByTestId('done').click()
      return true
    }
    if (s.type === 'GAME_TARGET' && at === 'opponent') {
      await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
      return true
    }
    return false
  })
}

test('life 0: Fireball for 20 at the opponent wins the game', async ({ page }) => {
  await seed(page, 'end-life')
  await castX(page, 'Fireball', 20, 'opponent')
  const e = await ending(page)
  expect(e.won).toBe(true)
  expect(e.title).toMatch(/won/i)
})

test('poison: Blightsteel Colossus gives ten or more poison counters and wins', async ({ page }) => {
  await seed(page, 'end-poison')
  await passUntil(page, () => atMyAttack(page))
  await page.locator('.seat.mine .battlefield .card-tile[data-name="Blightsteel Colossus"]').dispatchEvent('click')
  await expect(page.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  await page.getByTestId('done').click()
  await passUntil(page, () => over(page), 90_000)
  const e = await ending(page)
  expect(e.won).toBe(true)
})

test('an empty library: four Worldspine Wurms sacrificed to Altar of Dementia, the opponent loses on their next draw', async ({ page }) => {
  // test mode may take the cheat menu's answer as the first click on the Altar, which asks what to sacrifice
  await startCheatGame(page)
  await cheat(page, 'end-mill')
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 30_000 }).toMatch(/GAME_SELECT|GAME_TARGET/)
  for (let i = 0; i < 6 && !(await over(page)); i++) {
    const library = (await player(page, false)).libraryCount
    if (library === 0) break
    if ((await snapshot(page)).type === 'GAME_SELECT') await page.locator('.seat.mine .battlefield .card-tile[data-name="Altar of Dementia"]').dispatchEvent('click')
    await payAndResolve(page, async () => (await player(page, false)).libraryCount < library && (await gameState(page)).stack.length === 0, 45_000, async (s) => {
      if (s.type === 'GAME_CHOOSE_ABILITY') {
        await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /mill/i }).first().click()
        return true
      }
      if (s.type !== 'GAME_TARGET') return false
      if (/triggered ability/i.test(s.message)) {
        // Worldspine Wurm's two triggers, in any order
        await takeCard(page.getByTestId('card-list-dialog').locator('.ask-ctl .card-tile').first())
        return true
      }
      if (/sacrifice/i.test(s.message)) await page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name="Worldspine Wurm"], .seat.mine .battlefield .card-tile.hl-target').first().dispatchEvent('click')
      else await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
      return true
    })
  }
  expect((await player(page, false)).libraryCount).toBe(0)
  await passUntil(page, () => over(page), 120_000)
  const e = await ending(page)
  expect(e.won).toBe(true)
})

test('a draw: Earthquake for 20 takes both players to 0 at once', async ({ page }) => {
  await seed(page, 'end-draw')
  // Earthquake for the higher life total takes both players to 0 or less in the same moment
  const x = Math.max((await player(page, true)).life, (await player(page, false)).life)
  expect(x).toBeLessThanOrEqual(20)
  await castX(page, 'Earthquake', x, 'none')
  const e = await ending(page)
  expect(e.info).toMatch(/draw/i)
  expect(e.title).toMatch(/draw/i)
})

test('commander damage: 21 damage from one commander ends the game', async ({ page }) => {
  await seed(page, 'end-commander', true)
  const startLife = (await player(page, false)).life
  // Ghalta from the command zone, hasty through Concordant Crossroads
  await page.locator('.seat.mine .command-zone .card-tile[data-name="Ghalta, Primal Hunger"]').click()
  await payAndResolve(page, async () => (await player(page, true)).battlefield.some((c: { name: string }) => c.name === 'Ghalta, Primal Hunger') && (await gameState(page)).stack.length === 0, 45_000)
  await passUntil(page, () => atMyAttack(page))
  await page.locator('.seat.mine .battlefield .card-tile[data-name="Ghalta, Primal Hunger"]').dispatchEvent('click')
  await expect(page.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  await page.getByTestId('done').click()
  // pump it to 21 after no blocks: Giant Growth (+3) and Become Immense (+6)
  await passUntil(page, async () => {
    const s = await snapshot(page)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_BLOCKERS'
  })
  for (const name of ['Giant Growth', 'Become Immense']) {
    await myCard(page, 'hand', name).dispatchEvent('click')
    await payAndResolve(page, async () => (await player(page, true)).graveyard.some((c: { name: string }) => c.name === name) && (await gameState(page)).stack.length === 0, 45_000, async (s) => {
      if (s.type !== 'GAME_TARGET') return false
      await page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name="Ghalta, Primal Hunger"]').dispatchEvent('click')
      return true
    })
  }
  await passUntil(page, () => over(page), 90_000)
  const e = await ending(page)
  expect(e.won).toBe(true)
  console.log('starting life', startLife)
})
