import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, counters, myCard, permanent, seed, snapshot } from './cheats'

// Trigger chains: All keeps resolving through the triggers it adds, identical triggers are ordered without a dialog, and
// one target picked with "Same target for the next: All" answers every Heliod trigger after it.
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const stackNames = (page: Page): Promise<string[]> =>
  page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.stack.map((c: { name: string; source?: { name: string } }) => c.source?.name ?? c.name))

test('a lifegain chain resolves with one press of All and one target pick', async ({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  await seed(page, 'chains')
  await myCard(page, 'hand', 'Hornet Queen').click()
  let allPressed = false
  let picks = 0
  let mixed = 0
  const deadline = Date.now() + 150_000
  while (Date.now() < deadline) {
    const s = await snapshot(page)
    const stack = await stackNames(page)
    const dialog = page.getByTestId('card-list-dialog')
    if (await page.getByTestId('order-steps').isVisible()) await page.getByTestId('order-steps').click()
    else if (await dialog.isVisible()) {
      // only different triggers may still ask for their order (Trostani's and Hornet Queen's own, as it enters)
      const groups = await dialog.locator('.grid-card').count()
      if (groups === 1) {
        await page.waitForTimeout(1000)
        expect(await dialog.isVisible(), 'identical triggers are ordered without the dialog').toBe(false)
      } else {
        // Hornet Queen's own trigger first: it then resolves last, its Insects' triggers arriving over an empty stack
        const queen = dialog.locator('.grid-card .card-tile', { hasText: 'Hornet Queen' }).first()
        await ((await queen.count()) ? queen : dialog.locator('.grid-card .card-tile').first()).click()
        mixed++
      }
    } else if (s.type === 'GAME_PLAY_MANA') await page.locator('.seat.mine .battlefield .card-tile.hl-pay').first().dispatchEvent('click').catch(() => undefined)
    else if (s.type === 'GAME_TARGET' && picks > 0) {
      // the repeat answers after a short pause; a prompt still waiting a moment later is asked of the player
      await page.waitForTimeout(1500)
      const later = await snapshot(page)
      expect(later.type === 'GAME_TARGET' && (await page.getByTestId('repeat-chip').count()) === 0, 'the target was asked only once').toBe(false)
    } else if (s.type === 'GAME_TARGET' && (await page.getByTestId('repeat-box').isVisible())) {
      await page.getByTestId('repeat-all').click()
      await myCard(page, 'battlefield', 'Hornet Queen').click()
      picks++
      await expect(page.getByTestId('repeat-chip')).toBeVisible()
    } else if (s.type === 'GAME_SELECT' && stack.length > 1 && !allPressed) {
      await page.getByTestId('resolve-all').click()
      allPressed = true
    } else if (s.type === 'GAME_SELECT' && stack.length > 0 && !allPressed) await page.getByTestId('done').click().catch(() => undefined)
    else if (allPressed && picks > 0 && stack.length === 0) break
    await page.waitForTimeout(300)
  }
  expect(allPressed, 'All was pressed with the chain on the stack').toBe(true)
  expect(picks).toBe(1)
  await expect.poll(async () => (await stackNames(page)).length, { timeout: 30_000 }).toBe(0)
  expect(mixed, 'Trostani and Hornet Queen triggering together still asked for their order').toBe(1)
  // five life gains (Hornet Queen and four Insects), five Heliod triggers, all on the one target
  await expect.poll(async () => counters(await permanent(page, true, 'Hornet Queen'), '+1/+1'), { timeout: 15_000 }).toBe(5)
  // All stopped with the stack empty and did not pass on into the next step
  expect(await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.step)).toBe('PRECOMBAT_MAIN')
  // the chain over, the repeat target is gone
  await expect(page.getByTestId('repeat-chip')).toHaveCount(0)
})

test("the loop question is a dialog that Space can't answer, Draw game waits five seconds", async ({ page }) => {
  await page.goto('/#/demo/swarm?noprompt')
  await expect(page.locator('.stack-panel')).toBeVisible()
  await page.evaluate(() => {
    const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (fn: (s: any) => any) => void } }).__xmageStore
    store.setState((s) => ({ game: { ...s.game, prompt: { type: 'GAME_ASK', event: { ...s.game.prompt?.event, game: s.game.state, message: 'Draw game because of infinite looping?', options: {} } } } }))
  })
  const dialog = page.getByTestId('loop-dialog')
  await expect(dialog).toBeVisible()
  await expect(page.getByTestId('ask-left')).toHaveCount(0)
  await expect(page.getByTestId('loop-draw')).toBeDisabled()
  for (let i = 0; i < 5; i++) await page.keyboard.press('Space')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(page.getByTestId('loop-draw')).toBeEnabled({ timeout: 7_000 })
  await expect(page.getByTestId('loop-no')).toBeEnabled()
  // Escape does not end the game either, once the button works
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
})
