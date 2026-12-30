import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// What fell off a small screen once: the end of the user menu, a button of the setup, the hand's settings, the question under a raised hand.

const settings = (ui: object) => `localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: ${JSON.stringify(ui)} }))`

test('on a phone held sideways the user menu scrolls to its last line', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await login(page, uniqueName('sm'))
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByPlaceholder('Pick any name')).toBeVisible()
})

test('with large text the setup keeps its buttons on the screen, and the hand settings keep their width on a phone', async ({ page }) => {
  await page.addInitScript(settings({ textSize: 1.3 }))
  await login(page, uniqueName('sm'))
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByTestId('settings-button').click()
  await page.locator('.snav').getByRole('button', { name: 'Look' }).click()
  // the settings load after the page and may draw twice
  await expect.poll(async () => (await page.getByTestId('hand-view').boundingBox())?.width ?? 0).toBeGreaterThan(150)
  await page.evaluate(() => (location.hash = '#/setup'))
  for (const [width, height] of [[1360, 860], [320, 568]]) {
    await page.setViewportSize({ width, height })
    await expect(page.getByTestId('setup-skip')).toBeInViewport({ ratio: 1 })
  }
})

test('a raised hand on a phone leaves the question and its button free', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/demo/target?players=2')
  await page.getByTestId('ph-fan').click()
  const hand = (await page.getByTestId('hand-window').boundingBox())!
  expect(hand.width).toBeGreaterThan(380)
  expect(hand.y + hand.height).toBeLessThanOrEqual((await page.locator('.prompt .prompt-title').boundingBox())!.y + 1)
})

test('a folded window follows your board into another layout', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 860 })
  await page.goto('/#/demo/target?players=4&noprompt')
  await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
  const float = page.getByTestId('dock-float')
  await expect(float.or(page.locator('.float-win'))).toBeVisible()
  if (await float.isVisible()) await float.click()
  await page.getByRole('button', { name: 'Fold to the title' }).click()
  const offBoard = async () => {
    const [win, board] = await Promise.all([page.locator('.float-win.folded').boundingBox(), page.locator('.seat.mine .battlefield').boundingBox()])
    return Math.abs(win!.x - board!.x - 8) + Math.abs(win!.y - board!.y - 8)
  }
  for (const layout of ['focus', 'grid', 'table', 'arena']) {
    await page.getByTestId('layout-select').selectOption(layout)
    await expect.poll(offBoard).toBeLessThan(3)
  }
})

test('the list of tables on a phone keeps its buttons in view', async ({ page, browser }) => {
  const host = await (await browser.newContext()).newPage()
  const name = uniqueName('ho')
  await login(host, name)
  await host.getByRole('button', { name: /Load: Mono red/ }).click()
  await host.getByRole('button', { name: 'Duel', exact: true }).click()
  await host.getByLabel('Play against the computer').uncheck()
  await host.getByTestId('create-table').click()
  await login(page, uniqueName('sm'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByTestId('nav-tables').click()
  await page.getByRole('button', { name: 'List', exact: true }).click()
  await expect(page.getByTestId('table-row').filter({ hasText: name }).getByRole('button')).toBeInViewport({ ratio: 1, timeout: 15_000 })
  await host.getByRole('button', { name: 'Remove the table' }).click()
})

test('a hand left raised in the last game does not cover the question about the new one', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true })).newPage()
  await page.goto('/#/demo/target?players=2')
  await page.getByTestId('ph-fan').tap()
  await expect(page.getByTestId('hand-window')).toBeVisible()
  await page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const game = store.getState().game
    store.setState({ game: { ...game, gameId: 'the next one', prompt: { type: 'GAME_ASK', event: { message: 'Keep?', options: { 'UI.left.btn.text': 'Mulligan', 'UI.right.btn.text': 'Keep' } } } } })
  })
  await expect(page.getByTestId('opening-hand').getByRole('button').first()).toBeVisible()
  await expect(page.getByTestId('hand-window')).toHaveCount(0)
})

for (const players of [3, 4]) {
  test(`on a phone with ${players} players every opponent's hand and lands are in view, also while one is picked`, async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 660 })
    await page.goto(`/#/demo/target?players=${players}&noprompt`)
    const counts = page.locator('.ph-opp [data-zone=hand], .ph-opp [data-testid=land-chip]')
    const inView = async () => {
      await expect(counts).toHaveCount(2 * (players - 1))
      for (const count of await counts.all()) await expect(count).toBeInViewport({ ratio: 1 })
    }
    await inView()
    await page.evaluate(() => {
      const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
      const game = store.getState().game
      const targets = game.state.players.filter((p: { you: boolean }) => !p.you).map((p: { id: string }) => p.id)
      store.setState({ game: { ...game, prompt: { type: 'GAME_TARGET', event: { message: 'Select target opponent', targets, options: {} } } } })
    })
    await expect(page.locator('.ph-opp .hl-target')).toHaveCount(players - 1)
    await inView()
  })
}
