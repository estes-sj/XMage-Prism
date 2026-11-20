import path from 'node:path'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Feedback goes to the server's Discord webhook. This test posts for real, so it only runs with FEEDBACK_E2E=1, against
// a server whose FEEDBACK_WEBHOOK points at a catcher (see docs/guides/testing.md), never against the live channel.
test.skip(!process.env.FEEDBACK_E2E, 'posts to the feedback webhook')

const file = (name: string) => path.join(import.meta.dirname, 'files', name)

test('feedback with a name and three pictures, a big one shrunk, and a fake picture refused', async ({ page }) => {
  await login(page, uniqueName('fb'))
  await page.getByRole('button', { name: 'Feedback' }).click()
  const dialog = page.getByTestId('feedback')
  await dialog.getByLabel('Title').fill('The 3D table is great')
  await dialog.getByLabel('Name or email (optional)').fill('Tester')
  await dialog.getByPlaceholder('What happened').fill('A test message from the end-to-end tests.')
  // a text file named .png gets past the browser, the server checks the bytes
  await page.getByTestId('feedback-file').setInputFiles(file('not-a-picture.png'))
  await dialog.getByTestId('feedback-send').click()
  await expect(dialog.getByRole('alert')).toContainText('Only PNG, JPEG, GIF and WebP')
  await dialog.getByRole('button', { name: /Remove/ }).click()
  await page.getByTestId('feedback-file').setInputFiles([file('small.png'), file('large.png'), file('small.png')])
  await expect(dialog.locator('.feedback-picture')).toHaveCount(3)
  await expect(page.getByTestId('feedback-file')).toHaveCount(0)
  await dialog.getByTestId('feedback-send').click()
  await expect(page.getByTestId('feedback-done')).toBeVisible()
})
