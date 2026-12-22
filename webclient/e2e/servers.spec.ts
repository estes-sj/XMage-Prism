import { expect, test } from './test'

// The sign-in page offers the other XMage servers this one connects to. Nothing here signs in on them: a test must not
// use a public server.
test('choosing another XMage server explains it and hides what only this server has', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('server-fold').locator('summary').click()
  const choice = page.getByTestId('server-choice')
  await expect(choice).toBeVisible()
  await expect(choice.getByRole('radio')).toHaveCount(3)
  await expect(choice).toContainText('This server')
  await expect(choice).toContainText('XMage betabeta.xmage.today')
  await expect(choice).toContainText('XDHSmage.xdhs.net')
  await choice.getByRole('radio', { name: /XMage beta/ }).check()
  await expect(page.getByTestId('remote-note')).toContainText('same XMage version')
  await expect(page.getByText('Register this name with that password')).toHaveCount(0)
  await expect(page.getByTestId('forgot-link')).toHaveCount(0)
  // remembered for the next visit
  await page.reload()
  await expect(page.getByTestId('server-choice').locator('input[value="r:beta.xmage.today:17171"]')).toBeChecked()
  await page.getByTestId('server-choice').getByRole('radio', { name: /This server/ }).check()
  await expect(page.getByText('Register this name with that password')).toBeVisible()
})
