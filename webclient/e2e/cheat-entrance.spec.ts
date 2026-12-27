import { expect, test } from './test'
import { cheatsEnabled, count, payAndResolve, seed } from './cheats'

test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')

test('a commander cast in a real game steps out of the smoke', async ({ page }) => {
  test.setTimeout(180_000)
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true } }))
    // it lasts a few seconds, and paying for the spell goes on meanwhile
    new MutationObserver(() => {
      const name = document.querySelector('.entrance-name')?.textContent
      if (name && document.querySelector('canvas.entrance')) (window as any).entered = name
    }).observe(document, { childList: true, subtree: true })
  })
  // fetched as soon as the commander is there (the deck's own is from FDN); the first time ever that takes a while
  const painting = page.waitForResponse((r) => /\/painting\?(?!.*FDN)/.test(r.url()), { timeout: 60_000 })
  await seed(page, 'commander-tax', true)
  await painting
  await page.locator('.seat.mine .command-zone .card-tile[data-name="Silvercoat Lion"]').click()
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Silvercoat Lion')) === 1)
  await expect.poll(() => page.evaluate(() => (window as any).entered ?? ''), { timeout: 20_000 }).toContain('Silvercoat Lion')
  await expect(page.locator('canvas.entrance')).toHaveCount(0, { timeout: 30_000 })
})
