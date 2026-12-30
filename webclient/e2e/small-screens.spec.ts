import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// What fell off a small screen once: the end of the user menu, a button of the setup, the hand's settings, the question under a raised hand.

const settings = (ui: object) => `localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: ${JSON.stringify(ui)} }))`

test('on a phone held sideways the user menu scrolls to its last line', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await login(page, uniqueName('sm'))
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByPlaceholder('Pick any name')).toBeVisible()
})

test('with large text the setup keeps its buttons on the screen, and the hand settings keep their width on a phone', async ({ page }) => {
  await page.addInitScript(settings({ textSize: 1.3 }))
  await login(page, uniqueName('sm'))
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByTestId('settings-button').click()
  await page.locator('.snav').getByRole('button', { name: 'Look' }).click()
  expect((await page.getByTestId('hand-view').boundingBox())!.width).toBeGreaterThan(150)
  await page.evaluate(() => (location.hash = '#/setup'))
  for (const [width, height] of [[1360, 860], [320, 568]]) {
    await page.setViewportSize({ width, height })
    await expect(page.getByTestId('setup-skip')).toBeInViewport({ ratio: 1 })
  }
})

test('a raised hand on a phone leaves the question and its button free', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/demo/target?players=2')
  await page.getByTestId('ph-fan').click()
  const hand = (await page.getByTestId('hand-window').boundingBox())!
  expect(hand.width).toBeGreaterThan(380)
  expect(hand.y + hand.height).toBeLessThanOrEqual((await page.locator('.prompt .prompt-title').boundingBox())!.y + 1)
})
