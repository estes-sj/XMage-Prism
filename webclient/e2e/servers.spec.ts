import { expect, test } from './test'

// The sign-in page offers the other XMage servers this one connects to. Nothing here signs in on them: a test must not
// use a public server.
test('choosing another XMage server explains it and hides what only this server has', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('server-fold').locator('summary').click()
  const choice = page.getByTestId('server-choice')
  await expect(choice).toBeVisible()
  await expect(choice.getByRole('radio')).toHaveCount(2)
  await expect(choice).toContainText('This server')
  await expect(choice).toContainText('XMage betabeta.xmage.today')
  await choice.getByRole('radio', { name: /XMage beta/ }).check()
  await expect(page.getByTestId('remote-note')).toContainText('same XMage version')
  await expect(page.getByTestId('create-toggle')).toHaveCount(0)
  await expect(page.getByTestId('forgot-link')).toHaveCount(0)
  // remembered for the next visit
  await page.reload()
  await expect(page.getByTestId('server-choice').locator('input[value="r:beta.xmage.today:17171"]')).toBeChecked()
  await page.getByTestId('server-choice').getByRole('radio', { name: /This server/ }).check()
  await expect(page.getByTestId('create-toggle')).toBeVisible()
})

test('a server on another XMage version is marked before anyone tries to sign in there', async ({ page }) => {
  await page.route('**/config.json', async (route) => {
    const config = await (await route.fetch()).json()
    await route.fulfill({ json: { ...config, xmageVersion: '1.4.64-V1', remoteServers: [{ name: 'XMage beta', host: 'beta.xmage.today', port: 17171, otherVersion: '1.4.65-V1' }] } })
  })
  await page.goto('/')
  await page.getByTestId('server-fold').locator('summary').click()
  await expect(page.getByTestId('server-choice')).toContainText('not available right now')
  await expect(page.getByTestId('remote-version')).toHaveCount(0)
  await page.getByTestId('server-choice').getByRole('radio', { name: /XMage beta/ }).check()
  await expect(page.getByTestId('remote-version')).toContainText('It runs XMage 1.4.65-V1, this server 1.4.64-V1')
})
