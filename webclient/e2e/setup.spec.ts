import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// The first-time setup opens after sign-in until it is skipped or finished, and Settings can open it again.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('xmage.setupDone'))
})

test('Skip closes the setup and it does not come back', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await expect(page.getByTestId('first-setup')).toBeVisible()
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
  await page.reload()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
})

test('Finish now starts with the graphics that suit the device, here Regular', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.getItem('once') ?? (sessionStorage.setItem('once', '1'), localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true }, engine: {} }))))
  await login(page, uniqueName('setup'))
  await page.getByTestId('setup-skip').click()
  // no graphics card in the tests
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui.highDetail), { timeout: 20_000 }).toBe(false)
})

test('the steps can be walked through to the end', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  for (let i = 0; i < 6; i++) await page.getByTestId('setup-next').click()
  await expect(dialog.getByText('That is all.')).toBeVisible()
  await page.getByTestId('setup-next').click()
  await expect(dialog).toHaveCount(0)
})

test('the setup passes the accessibility checks', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await expect(page.getByTestId('first-setup')).toBeVisible()
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include('[data-testid=first-setup]').analyze()
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
})

test('the Board step turns the choice marks on cards off and on, and its example table shows them', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  for (let i = 0; i < 3; i++) await page.getByTestId('setup-next').click()
  const marks = dialog.getByTestId('choice-marks')
  await expect(marks).toBeChecked()
  await expect(dialog.getByTestId('setup-mark')).toHaveCount(2)
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
  await marks.uncheck()
  await expect(dialog.getByTestId('setup-mark')).toHaveCount(0)
  // off holds in a game: lit cards keep their frame and spoken verb, without the corner mark
  await page.goto('/#/demo/board?noprompt')
  await expect(page.locator('.hand .card-tile.hl-playable, [data-testid=ph-fan] .hl-playable').first()).toBeVisible()
  await expect(page.locator('.hl-mark')).toHaveCount(0)
})

test('the Graphics step says which look suits the device, and the choice is kept', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await page.getByTestId('setup-next').click()
  // the test browser draws in software, so it is told so and gets Regular
  await expect(page.getByTestId('detail-advice')).toContainText('We recommend Regular', { timeout: 20_000 })
  await expect(page.getByTestId('detail-regular')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('detail-regular')).toContainText('Best for this device')
  await page.getByTestId('detail-high').click()
  await expect(page.getByTestId('detail-high')).toHaveAttribute('aria-pressed', 'true')
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include('[data-testid=first-setup]').analyze()
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
  await page.getByTestId('setup-next').click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByTestId('detail-high')).toHaveAttribute('aria-pressed', 'true')
})
