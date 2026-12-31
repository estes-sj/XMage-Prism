import { expect, test } from '@playwright/test'

test('a loading screen covers the table until another room stands', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'headless Firefox cannot draw 3D')
  await page.goto('/#/demo/board?noprompt&trial')
  await page.locator('[data-arena=manor]').click()
  await expect(page.getByTestId('live-arena').locator('canvas:not(.room-pets)')).toBeVisible({ timeout: 30000 })
  await expect(page.getByTestId('room-veil')).toHaveCount(0, { timeout: 15000 })
  let send = () => {}
  const held = new Promise<void>((r) => (send = r))
  await page.route('**/arenas/library-a.webp', async (r) => (await held, r.continue()))
  await page.locator('[data-arena=library]').dispatchEvent('click')
  await expect(page.getByTestId('room-veil')).toContainText('Library')
  send()
  await expect(page.getByTestId('room-veil')).toHaveCount(0, { timeout: 15000 })
  // in motion, or its picture alone where drawing it is too slow
  await expect(page.getByTestId('live-arena')).toHaveAttribute('style', /arenas\/library\.webp/)
})
