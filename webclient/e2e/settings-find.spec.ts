import { expect, test } from './test'
import { login, uniqueName } from './helpers'

test('settings can be searched over every page, and a page put back to its defaults', async ({ page }) => {
  await login(page, uniqueName('find'))
  await page.getByTestId('settings-button').click()
  const find = page.getByRole('searchbox', { name: 'Find a setting' })
  await find.fill('music games')
  await expect(page.getByRole('checkbox', { name: /Music in games/ })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Play sounds' })).toBeHidden()
  await page.getByRole('checkbox', { name: /Music in games/ }).check()
  await find.fill('zzz')
  await expect(page.getByText('No setting fits “zzz”.')).toBeVisible()
  await find.fill('')
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await expect(page.getByRole('checkbox', { name: /Music in games/ })).toBeChecked()
  await page.getByTestId('restore-section').click()
  await expect(page.getByRole('checkbox', { name: /Music in games/ })).not.toBeChecked()
})
