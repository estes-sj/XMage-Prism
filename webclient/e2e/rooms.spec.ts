import { expect, test } from './test'

// The flat board in a room lies tilted on its floor (styles/room.css); offline, on the demo board. Without WebGL the room
// is a still picture, which a machine with no graphics card draws fast enough.
test.skip(({ isMobile }) => isMobile, 'a phone has its own table, see phones.spec.ts')
test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext as (kind: string, options?: unknown) => RenderingContext | null
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: unknown) {
      return kind.startsWith('webgl') ? null : real.call(this, kind, options)
    } as typeof HTMLCanvasElement.prototype.getContext
  }),
)

for (const players of [2, 4])
  test(`in a room every card of the tilted board answers where it is seen, with ${players} players`, async ({ page, browserName }) => {
    await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library', view: '2d', mat: 'tide' }, engine: {} })))
    await page.goto(`/#/demo/board?noprompt&players=${players}`)
    await expect(page.locator('.in-room .seat.mine [data-card-id]').first()).toBeVisible({ timeout: 30_000 })
    const missed = () =>
      page.evaluate(() => {
        const floor = document.querySelector('.dock')!.getBoundingClientRect().top
        return [...document.querySelectorAll('.table .battlefield [data-card-id]')].filter((e) => {
          const r = e.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          return r.bottom > floor + 1 || !hit?.closest('[data-card-id]')
        }).length
      })
    await expect.poll(missed, { timeout: 15_000 }).toBe(0)
    // the divider between the boards, and the numbers on a player's plaque
    for (const what of ['.table [role=separator]', '.seat.mine [data-zone=graveyard]', '.opponents [data-zone=graveyard]']) await page.locator(what).first().click({ trial: true })
    // the test WebKit sometimes never answers the mouse during a drag, although the page goes on; by single moves it works
    if (browserName === 'webkit') return
    const land = page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first()
    const id = await land.getAttribute('data-card-id')
    await land.dragTo(page.locator('.seat.mine .battlefield'), { force: true })
    await expect(page.locator(`.hand [data-card-id="${id}"]`)).toHaveCount(0, { timeout: 15_000 })
  })

test('nothing of the page itself covers the room, and its own color is back after the game', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library', view: '2d' }, engine: {} })))
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('live-arena')).toBeAttached({ timeout: 30_000 })
  const body = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(await body()).toBe('rgba(0, 0, 0, 0)')
  // by a class: a player's Firefox did not follow :has()
  await expect(page.locator('html')).toHaveClass(/room-behind/)
  await page.goto('/#/privacy')
  await expect(page.locator('html')).not.toHaveClass(/room-behind/)
  await expect.poll(body).not.toBe('rgba(0, 0, 0, 0)')
})

test('the settings show either the rooms or the flat backgrounds', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt')
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Look', exact: true }).click()
  const group = page.locator('.arena-group')
  await page.getByTestId('behind-room').click()
  await expect(group).toContainText('Black spire')
  await expect(group).not.toContainText('Nebula')
  await page.getByTestId('behind-flat').click()
  await expect(group).toContainText('Nebula')
  await expect(group).not.toContainText('Black spire')
})

test('the room follows the mouse until its switch is turned off', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library', view: '2d' }, engine: {} })))
  await page.goto('/#/demo/board?noprompt')
  const at = () => page.getByTestId('live-arena').evaluate((e) => getComputedStyle(e).transform)
  await expect(page.getByTestId('live-arena')).toBeAttached({ timeout: 30_000 })
  await page.mouse.move(100, 100)
  await page.mouse.move(120, 120)
  await expect.poll(at).not.toBe('matrix(1, 0, 0, 1, 0, 0)')
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Look', exact: true }).click()
  await page.getByTestId('room-follows').uncheck()
  await expect.poll(at).toBe('matrix(1, 0, 0, 1, 0, 0)')
  await page.mouse.move(700, 500)
  await page.mouse.move(720, 520)
  await page.waitForTimeout(200)
  expect(await at()).toBe('matrix(1, 0, 0, 1, 0, 0)')
})

test('the demo seats as many players as chosen, and keeps them when an effect plays', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt&trial')
  await page.locator('[data-players="5"]').click()
  await expect(page.locator('[data-players="5"]')).toHaveAttribute('aria-pressed', 'true')
  const players = () => page.evaluate(() => (window as unknown as { __xmageStore: { getState(): { game: { state: { players: unknown[] } } } } }).__xmageStore.getState().game.state.players.length)
  await expect.poll(players).toBe(5)
  await page.locator('[data-effect="castR"]').click()
  await expect.poll(players).toBe(5)
  await page.locator('[data-players="2"]').click()
  await expect.poll(players).toBe(2)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('the log and chat open whole in a room, though the log starts folded beside a wide board', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library', view: '2d' }, engine: {} })))
    await page.goto('/#/demo/board?noprompt')
    await page.getByTestId('ph-log').tap()
    const tab = page.locator('aside.ph-log').getByRole('tab', { name: 'Rules' })
    await expect(tab).toBeVisible()
    expect((await tab.boundingBox())!.height).toBeLessThan(60)
  })
})
