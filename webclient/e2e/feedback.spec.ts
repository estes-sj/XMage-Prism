import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Feedback goes to the server's Discord webhook. The first test posts for real, so it only runs with FEEDBACK_E2E=1, against
// a server whose FEEDBACK_WEBHOOK points at a catcher (see docs/guides/testing.md), never against the live channel.
const file = (name: string) => path.join(import.meta.dirname, 'files', name)

test('feedback with a name and three pictures, a big one shrunk, and a fake picture refused', async ({ page }) => {
  test.skip(!process.env.FEEDBACK_E2E, 'posts to the feedback webhook')
  await login(page, uniqueName('fb'))
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Send feedback' }).click()
  const dialog = page.getByTestId('feedback')
  await dialog.getByLabel('Title').fill('The 3D table is great')
  await dialog.getByLabel('Name or email').fill('Tester')
  await dialog.getByPlaceholder('What happened').fill('A test message from the end-to-end tests.')
  // a text file named .png gets past the browser, the server checks the bytes
  await page.getByTestId('feedback-file').setInputFiles(file('not-a-picture.png'))
  await dialog.getByTestId('feedback-send').click()
  await expect(dialog.getByRole('alert')).toContainText('Only PNG, JPEG, GIF and WebP')
  await dialog.getByRole('button', { name: /Remove/ }).click()
  // random noise does not compress, so a 2000 x 1600 PNG is about 9 MB, over the 3 MB limit that makes the client shrink it
  const large = await page.evaluate(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 2000
    canvas.height = 1600
    const context = canvas.getContext('2d')!
    const pixels = context.createImageData(canvas.width, canvas.height)
    for (let i = 0; i < pixels.data.length; i += 65536) crypto.getRandomValues(pixels.data.subarray(i, i + 65536))
    for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = 255
    context.putImageData(pixels, 0, 0)
    const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/png'))
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let binary = ''
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(binary)
  })
  const largeFile = { name: 'large.png', mimeType: 'image/png', buffer: Buffer.from(large, 'base64') }
  expect(largeFile.buffer.length).toBeGreaterThan(3 * 1024 * 1024)
  // Playwright cannot mix file paths and buffers in one call
  const small = { name: 'small.png', mimeType: 'image/png', buffer: readFileSync(file('small.png')) }
  await page.getByTestId('feedback-file').setInputFiles([small, largeFile, small])
  await expect(dialog.locator('.feedback-picture')).toHaveCount(3)
  await expect(page.getByTestId('feedback-file')).toHaveCount(0)
  await dialog.getByTestId('feedback-send').click()
  await expect(page.getByTestId('feedback-done')).toBeVisible()
})

test('pictures can be attached to feedback', async ({ page }) => {
  await login(page, uniqueName('fp'))
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Send feedback' }).click()
  await page.getByTestId('feedback-file').setInputFiles([file('small.png'), file('small.png')])
  await expect(page.getByTestId('feedback').locator('.feedback-picture')).toHaveCount(2)
  await expect(page.getByTestId('feedback').getByRole('alert')).toHaveCount(0)
})
