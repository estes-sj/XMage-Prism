import { cheat, cheatsEnabled, myCard, payAndResolve, toMyMain } from './cheats'
import { login, uniqueName } from './helpers'
import { expect, test } from './test'

// Beaten, not gone, at a table of four with three computers (test plan 8, B4.9): the engine stops there and calls the first
// computer the winner, the page must not.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })

test('beaten with three computers still in: You lost, and no winner is named', async ({ page }) => {
  page.setDefaultTimeout(20_000)
  await login(page, uniqueName('beat'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const types = await page.getByLabel('Game type').locator('option').allTextContents()
  await page.getByLabel('Game type').selectOption(types.find((t) => /free for all/i.test(t) && !/commander/i.test(t))!)
  await page.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await page.getByTestId('seats').getByLabel('Computer opponents').fill('3')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await toMyMain(page, 180_000)
  await cheat(page, 'end-life')
  await myCard(page, 'hand', 'Fireball').dispatchEvent('click')
  const over = async () => (await page.evaluate(() => (globalThis as any).__xmageStore.getState().game?.over)) === true
  await payAndResolve(page, over, 90_000, async (s) => {
    if (s.type === 'GAME_PLAY_XMANA' || s.type === 'GAME_GET_AMOUNT') {
      const dialog = page.getByTestId('amount-dialog')
      await dialog.locator('input').fill('20')
      await dialog.getByRole('button', { name: 'OK' }).click()
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    if (/selected [1-9]/.test(s.message)) await page.getByTestId('done').click()
    else await page.locator('.seat.mine .player-panel.hl-target .pp-head').click()
    return true
  })
  const end = page.getByTestId('game-over')
  await expect(end).toContainText('You lost', { timeout: 60_000 })
  await expect(end).toContainText('The others were still playing when you went out.')
  await expect(end).not.toContainText(/won the match|Winner|Match score/)
})
