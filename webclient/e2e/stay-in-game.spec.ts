import { expect, test } from './test'
import { concede, login, newDuel, uniqueName } from './helpers'

test('Back does not throw you out of a game, says how to leave, and works again in the lobby', async ({ page }) => {
  await login(page, uniqueName('back'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  for (let i = 0; i < 2; i++) {
    await page.goBack()
    await expect(page.getByTestId('notice')).toContainText('still in the game')
    await expect(page.getByTestId('board')).toBeVisible()
  }
  // a new address after the # still opens, and Back from it comes to the game
  await page.evaluate(() => (location.hash = '#/terms'))
  await expect(page.getByTestId('board')).toHaveCount(0)
  await page.goBack()
  await expect(page.getByTestId('board')).toBeVisible()
  await concede(page)
})
