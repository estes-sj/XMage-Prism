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

test('the steps can be walked through to the end', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  for (let i = 0; i < 5; i++) await page.getByTestId('setup-next').click()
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
