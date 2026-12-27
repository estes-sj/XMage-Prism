import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, count, myCard, payAndResolve, seed, snapshot, storeCall } from './cheats'

// Cards that roll a d20 or flip a coin, seeded from the [dice] group in docker/dev/init.txt. The engine rolls; with the
// "Show the dice and coins cards roll" setting on, the client also shows each result as a toy for a few seconds.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ browserName }, testInfo) => test.skip(browserName !== 'chromium' && /3d/i.test(testInfo.title), 'headless Firefox cannot draw 3D'))
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const rollLines = (page: Page) =>
  page.evaluate(() =>
    ((globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.log as string[])
      .map((l) => l.replace(/<[^>]*>/g, ''))
      .filter((l) => /\[Roll a die\]| flipped /.test(l)),
  )

test('a d20, a d20 with advantage and coin flips are shown as toys with the engine result', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { rollToys: true } })))
  await seed(page, 'dice')
  const chips = page.getByTestId('card-roll')

  // Contact Other Plane: one d20
  await myCard(page, 'hand', 'Contact Other Plane').first().click()
  await payAndResolve(page, async () => (await rollLines(page)).length >= 1)
  const first = (await rollLines(page))[0]
  expect(first).toMatch(/^\[Roll a die\] .+ rolled a d20, result: \d+/)
  await expect(chips).toHaveCount(1)
  await expect(chips.locator('b')).toHaveText(first.match(/result: (\d+)/)![1])
  // after the chip's tumble
  await page.waitForTimeout(900)
  await page.screenshot({ path: test.info().outputPath('d20-chip.png') })
  // the result may ask to scry: finish the spell
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Contact Other Plane')) === 1)
  // it leaves after a few seconds
  await expect(chips).toHaveCount(0, { timeout: 10_000 })

  // Pixie Guide gives advantage: two d20, the lower one ignored, one toy for the kept result
  await myCard(page, 'hand', 'Pixie Guide').click()
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Pixie Guide')) === 1)
  await myCard(page, 'hand', 'Contact Other Plane').click()
  await payAndResolve(page, async () => (await rollLines(page)).length >= 2)
  const second = (await rollLines(page))[1]
  expect(second).toMatch(/rolled 2d20, result: \d+, ignoring \d+/)
  await expect(chips.locator('b')).toHaveText(second.match(/result: (\d+)/)![1])
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Contact Other Plane')) === 2)

  // Fiery Gambit asks heads or tails, then flips until a loss or until I stop: Tails, then stop
  await myCard(page, 'hand', 'Fiery Gambit').click()
  await payAndResolve(
    page,
    async () => (await count(page, true, 'graveyard', 'Fiery Gambit')) === 1,
    30_000,
    async (s) => {
      if (s.type !== 'GAME_ASK') return false
      await page.getByTestId('ask-right').click()
      return true
    },
  )
  const flips = (await rollLines(page)).slice(2)
  expect(flips.length).toBeGreaterThan(0)
  expect(flips[0]).toMatch(/ flipped (Heads|Tails)/)
  await expect(page.locator('.card-roll-toy.roll-coin b').first()).toHaveText(flips[0].match(/flipped (Heads|Tails)/)![1])
  test.info().annotations.push({ type: 'log', description: (await rollLines(page)).join('\n') })
})

test('with the setting off, card rolls stay in the log only', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { rollToys: false } })))
  await seed(page, 'dice')
  await myCard(page, 'hand', 'Contact Other Plane').first().click()
  await payAndResolve(page, async () => (await rollLines(page)).length >= 1)
  await page.waitForTimeout(500)
  await expect(page.getByTestId('card-roll')).toHaveCount(0)
})

test('on the 3D table a coin flip is a real coin that lands on the engine result', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { rollToys: true } }))
    localStorage.setItem('xmage.force3d', '1')
  })
  await seed(page, 'dice')
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible()
  // Fiery Gambit: its "flip again?" question sits in the prompt bar, so the table stays in view
  const gambit = await page.evaluate(() => {
    const hand = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.hand
    return (Object.values(hand) as any[]).find((c) => c.name === 'Fiery Gambit')?.id as string
  })
  await storeCall(page, 'answerUuid', gambit)
  // pay with Mountains through the store, the lands are on the canvas
  await expect
    .poll(
      async () => {
        const s = await snapshot(page)
        if (s.type === 'GAME_PLAY_MANA') {
          const island = await page.evaluate(() => {
            const g = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game
            const me = g.state.players.find((p: any) => p.you)
            return me.battlefield.find((c: any) => c.name === 'Mountain' && !c.permanent?.tapped)?.id ?? null
          })
          if (island) await storeCall(page, 'answerUuid', island)
        } else if (s.type === 'GAME_TARGET') {
          // the computer may have played a creature of its own beside the bears, then the engine asks which
          const bears = await page.evaluate(() => {
            const g = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game
            return g.state.players.find((p: any) => !p.you).battlefield.find((c: any) => c.name === 'Grizzly Bears')?.id ?? null
          })
          await storeCall(page, 'answerUuid', bears)
        } else if (s.type === 'GAME_SELECT' && s.mine) await storeCall(page, 'answerBoolean', true)
        // "Heads or tails?" before the first flip
        else if (s.type === 'GAME_ASK' && !(await rollLines(page)).length) await storeCall(page, 'answerBoolean', true)
        return (await rollLines(page)).length
      },
      { timeout: 30_000, intervals: [500] },
    )
    .toBeGreaterThan(0)
  const id = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.cardRolls?.[0]?.id ?? null)
  expect(id).not.toBeNull()
  await expect.poll(() => page.evaluate((n) => window.__table3d?.screenOf(n) ?? null, `toy:${id}`)).not.toBeNull()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: test.info().outputPath('d20-3d.png') })
})
