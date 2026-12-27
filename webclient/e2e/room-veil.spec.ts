import { expect, test } from '@playwright/test'

test('a loading screen covers the table until another room stands', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt&trial')
  await page.locator('[data-arena=manor]').click()
  await expect(page.getByTestId('live-arena').locator('canvas')).toBeVisible({ timeout: 30000 })
  await expect(page.getByTestId('room-veil')).toHaveCount(0, { timeout: 15000 })
  let send = () => {}
  const held = new Promise<void>((r) => (send = r))
  await page.route('**/arenas/library-a.webp', async (r) => (await held, r.continue()))
  await page.locator('[data-arena=library]').dispatchEvent('click')
  await expect(page.getByTestId('room-veil')).toContainText('Library')
  send()
  await expect(page.getByTestId('room-veil')).toHaveCount(0, { timeout: 15000 })
  await expect(page.getByTestId('live-arena').locator('canvas')).toBeVisible()
})
