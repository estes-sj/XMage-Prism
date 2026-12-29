import { expect, test } from './test'

// the two swords at the start of a combat are only a picture: what lies behind them takes the click, on both tables
for (const view of ['2d', '3d']) {
  test(`the table takes clicks while a combat begins (${view})`, async ({ page, browserName }) => {
    test.skip(view === '3d' && browserName === 'firefox', 'headless Firefox cannot draw 3D')
    await page.addInitScript((view) => {
      if (location.protocol === 'about:') return
      localStorage.setItem('xmage.force3d', '1') // also without a graphics card
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view, arena: 'shrine' } }))
    }, view)
    await page.goto('/#/demo/board?noprompt')
    if (view === '3d') await expect(page.locator('.table3d canvas').first()).toBeVisible({ timeout: 60_000 })
    else await expect(page.locator('.seat.mine .card-tile').first()).toBeVisible()
    await page.evaluate(() => {
      const S = (window as any).__xmageStore
      const step = (state: object) => S.setState((s: any) => ({ game: { ...s.game, state: { ...s.game.state, ...state } } }))
      step({ step: 'PRECOMBAT_MAIN', activePlayerId: S.getState().game.state.players.find((p: any) => p.you).id })
      // asked the moment it shows: it lasts little more than a second
      new MutationObserver((_, seen) => {
        const call = document.querySelector('.combat-call')
        if (!call) return
        seen.disconnect()
        const { left, top, width, height } = call.getBoundingClientRect()
        const spots = [[0.5, 0.4], [0.5, 0.6], [0.3, 0.5]].map(([x, y]) => document.elementFromPoint(left + width * x, top + height * y))
        ;(window as any).behind = spots.every((el) => el && !el.closest('.combat-call'))
      }).observe(document.body, { childList: true, subtree: true })
      setTimeout(() => step({ step: 'BEGIN_COMBAT' }), 100)
    })
    await expect.poll(() => page.evaluate(() => (window as any).behind), { timeout: 10_000 }).toBe(true)
    await expect(page.locator('.combat-call')).toHaveCount(0, { timeout: 5_000 })
  })
}
