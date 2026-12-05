import { expect, test } from './test'

// The sign-in page offers the other XMage servers this one connects to. Nothing here signs in on them: a test must not
// use a public server.
test('choosing another XMage server explains it and hides what only this server has', async ({ page }) => {
  await page.goto('/')
  const choice = page.getByTestId('server-choice')
  await expect(choice).toBeVisible()
  await expect(choice.locator('option')).toContainText(['This server', 'XMage beta (beta.xmage.today)', 'XDHS (mage.xdhs.net)'])
  await choice.selectOption({ label: 'XMage beta (beta.xmage.today)' })
  await expect(page.getByTestId('remote-note')).toContainText('same XMage version')
  await expect(page.getByText('Register this name with that password')).toHaveCount(0)
  await expect(page.getByTestId('forgot-link')).toHaveCount(0)
  // remembered for the next visit
  await page.reload()
  await expect(page.getByTestId('server-choice')).toHaveValue('r:beta.xmage.today:17171')
  await page.getByTestId('server-choice').selectOption('here')
  await expect(page.getByText('Register this name with that password')).toBeVisible()
})
