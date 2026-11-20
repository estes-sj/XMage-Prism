import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, count, myCard, prompt, seed, snapshot, startCheatGame, storeCall } from './cheats'

// Controls on a live game: undo, the engine's stop settings, drag and drop on the 3D table, and the middle-drag orbit.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-controls
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

/** The id of a permanent of mine, the camera turns around it. */
const myCardOnTable = (page: Page) =>
  page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: { you: boolean }) => p.you).battlefield[0]?.id as string | undefined)

const untapped = (page: Page, name: string) => page.locator(`.seat.mine .battlefield .card-tile[data-name="${name}"]:not(.tapped)`)

test('undo: a land tapped for mana untaps, and a cast that is cancelled returns the card and the mana', async ({ page }) => {
  await seed(page, 'stack-response')
  await storeCall(page, 'playerAction', 'HOLD_PRIORITY', null, true)
  await prompt(page, 'GAME_SELECT')
  await page.locator('.seat.mine .battlefield .card-tile[data-name="Mountain"]').click()
  await expect(untapped(page, 'Mountain')).toHaveCount(0)
  await expect(page.getByTestId('undo')).toBeEnabled()
  await page.getByTestId('undo').click()
  await expect(untapped(page, 'Mountain')).toHaveCount(1)

  // start a cast and back out at the question for the mana: the engine puts the card back, the land stays untapped
  await myCard(page, 'hand', 'Shock').click()
  for (let i = 0; i < 20 && (await snapshot(page)).type !== 'GAME_PLAY_MANA'; i++) {
    const s = await snapshot(page)
    if (s.type === 'GAME_TARGET') await page.locator('.seat.theirs .battlefield .card-tile.hl-target').first().click()
    await page.waitForTimeout(300)
  }
  await prompt(page, 'GAME_PLAY_MANA')
  await page.getByTestId('prompt').getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  expect(await count(page, true, 'hand', 'Shock')).toBe(1)
  await expect(untapped(page, 'Mountain')).toHaveCount(1)
})

test('stops: a stop at the opponent’s upkeep waits there, and without it the turn passes by', async ({ page }) => {
  await startCheatGame(page)
  let upkeepStops = 0
  const seen: string[] = []
  const turnOf = () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.turn as number)
  /** Passes priority from my main phase to my next one, counting the times the game waited at the computer's upkeep. */
  const round = async () => {
    const from = await turnOf()
    const deadline = Date.now() + 120_000
    let last = 0
    while (Date.now() < deadline) {
      const s = await snapshot(page)
      const key = `${s.type} ${s.step} ${s.mine ? 'mine' : 'theirs'}`
      if (key !== seen[seen.length - 1]) seen.push(key)
      if (s.type === 'GAME_SELECT' && !s.mine && s.step === 'UPKEEP') upkeepStops++
      if (s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN' && (await turnOf()) > from) return
      if (s.type && Date.now() - last > 400) {
        last = Date.now()
        if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
        else if (s.type === 'GAME_TARGET' && /discard/i.test(s.message)) await page.locator('.hand .card-tile.hl-target').first().click()
        else if (s.type === 'GAME_TARGET') await storeCall(page, 'answerUuid', null)
        else await storeCall(page, 'answerBoolean', s.type === 'GAME_SELECT')
      }
      await page.waitForTimeout(150)
    }
    console.log(seen.join('\n'))
    throw new Error(`never got there, the prompt is ${JSON.stringify(await snapshot(page))}`)
  }

  await round()
  expect(upkeepStops).toBe(0)

  await page.getByTestId('settings-button').click()
  const dialog = page.getByTestId('settings')
  await dialog.getByRole('button', { name: 'Steps' }).click()
  await dialog.getByLabel('Opponents’ turn, upkeep').check()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await round()
  expect(upkeepStops).toBeGreaterThan(0)

  // and off again: the next turn of the computer goes by without a stop
  await page.getByTestId('settings-button').click()
  await page.getByTestId('settings').getByRole('button', { name: 'Steps' }).click()
  await page.getByTestId('settings').getByLabel('Opponents’ turn, upkeep').uncheck()
  await page.getByTestId('settings').getByRole('button', { name: 'Close' }).click()
  const before = upkeepStops
  await round()
  expect(upkeepStops).toBe(before)
})

test('3D table on a live game: a land dragged from the hand bar is played, and a middle drag turns the camera', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  await seed(page, 'land-hand')
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible()
  const lands = () => count(page, true, 'battlefield', 'Mountain')
  const before = await lands()
  await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().dragTo(page.getByTestId('table3d'), { targetPosition: { x: 400, y: 250 } })
  await expect.poll(lands).toBe(before + 1)
  // a second land the same turn is not allowed: the drop does nothing and nothing breaks
  await page.locator('.hand .card-tile[data-types~="Land"]').first().dragTo(page.getByTestId('table3d'), { targetPosition: { x: 400, y: 250 } })
  await page.waitForTimeout(1500)
  expect(await lands()).toBe(before + 1)

  // a card on the table, found by its id
  const card = (await myCardOnTable(page))!
  const spot = () => page.evaluate((id) => window.__table3d?.screenOf(id) ?? null, card)
  await expect.poll(spot).not.toBeNull()
  const seated = (await spot())!
  const box = (await page.getByTestId('table3d').locator('canvas').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3)
  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(box.x + box.width / 2 + 300, box.y + box.height / 3, { steps: 10 })
  await page.mouse.up({ button: 'middle' })
  await expect.poll(async () => (await spot())?.x).not.toBeCloseTo(seated.x, 0)
})
