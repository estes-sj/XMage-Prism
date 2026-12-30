import { expect, test } from './test'

// What must stay on the screen when many seats meet a low window, or the Compact layout a tablet

const table = async (page: import('@playwright/test').Page, boardLayout: string, players: number) => {
  await page.addInitScript((ui) => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui, engine: {} })), { boardLayout, arena: 'manor', detailAsked: true })
  await page.goto(`/#/demo/attack?players=${players}`)
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible({ timeout: 15_000 })
}

for (const [width, height] of [[1280, 720], [1366, 768]])
  for (const layout of ['focus', 'grid'])
    test(`six players in ${layout} at ${width}x${height}: no plate lies on another or under the prompt`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await table(page, layout, 6)
      await expect(page.locator('.player-panel')).toHaveCount(6)
      const lap = () =>
        page.evaluate(() => {
          const r = [...document.querySelectorAll('.player-panel, .prompt')].map((e) => e.getBoundingClientRect())
          return Math.max(...r.flatMap((a, i) => r.slice(i + 1).map((b) => Math.min(Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)))))
        })
      await expect.poll(lap).toBeLessThan(8)
    })

test('Compact on a tablet held upright: every answer is on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await table(page, 'compact', 2)
  for (const name of [/^Done/, /^All attack/]) await expect(page.getByRole('button', { name }).first()).toBeInViewport({ ratio: 1 })
})
