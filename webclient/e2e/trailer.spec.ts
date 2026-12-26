import { expect, test } from './test'

// "Watch the trailer" on the sign-in page: only with a TRAILER_URL on the server, and the video loads once it is pressed.

const config = (page: import('@playwright/test').Page, trailerUrl: string) => page.route('**/config.json', (r) => r.fulfill({ json: { trailerUrl } }))

test.describe('a trailer', () => {
  // the test's video is not there, on purpose
  test.use({ allowErrors: /trailer-test/ })
  test('it opens in a window, is fetched only then, says when it cannot be loaded, and Escape closes it', async ({ page }) => {
  const asked: string[] = []
  await config(page, '/trailer-test.mp4')
  await page.route('**/trailer-test.mp4', (r) => (asked.push(r.request().url()), r.fulfill({ status: 404 })))
  await page.goto('/')
  const button = page.getByTestId('trailer-open')
  await expect(button).toBeVisible()
  expect(asked).toEqual([])
  await button.click()
  await expect(page.getByTestId('trailer')).toBeVisible()
  await expect.poll(() => asked.length).toBeGreaterThan(0)
  // a video that is not there says so
  await expect(page.getByTestId('trailer').getByRole('alert')).toContainText('could not be loaded')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('trailer')).toHaveCount(0)
  await expect(button).toBeFocused()
  })
})

test('without a trailer there is no button', async ({ page }) => {
  await config(page, '')
  await page.goto('/')
  await expect(page.getByTestId('demo-links')).toBeVisible()
  await expect(page.getByTestId('trailer-open')).toHaveCount(0)
})
