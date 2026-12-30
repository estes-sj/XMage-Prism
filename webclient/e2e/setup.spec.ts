import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// The setup, a panel beside a sample game: it opens after sign-in until it is skipped or finished, and Settings can open it again.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('xmage.setupDone'))
})

test('Skip closes the setup and it does not come back', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await expect(page.getByTestId('first-setup')).toBeVisible()
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
  await page.reload()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
})

test('Finish now starts with the graphics that suit the device, here Regular', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.getItem('once') ?? (sessionStorage.setItem('once', '1'), localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true }, engine: {} }))))
  await login(page, uniqueName('setup'))
  await page.getByTestId('setup-skip').click()
  // no graphics card in the tests
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui.highDetail), { timeout: 20_000 }).toBe(false)
})

test('the steps can be walked through to the end', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  for (let i = 0; i < 8; i++) await page.getByTestId('setup-next').click()
  await expect(dialog.getByText('That is all.')).toBeVisible()
  await page.getByTestId('setup-next').click()
  await expect(dialog).toHaveCount(0)
})

test('the setup passes the accessibility checks', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await expect(page.getByTestId('first-setup')).toBeVisible()
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include('[data-testid=first-setup]').analyze()
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
})

test('the Board step turns the choice marks on cards off and on, and the sample table shows it at once', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  await dialog.getByRole('button', { name: 'Board', exact: true }).click()
  const marks = dialog.getByTestId('choice-marks')
  await expect(marks).toBeChecked()
  await expect(page.locator('.hl-mark').first()).toBeVisible()
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
  await marks.uncheck()
  await expect(page.locator('.hl-mark')).toHaveCount(0)
  // off holds in a game: lit cards keep their frame and spoken verb, without the corner mark
  await expect(page.locator('.hand .card-tile.hl-playable').first()).toBeVisible()
})

test('the sample table follows the choices: playmat, players and what it shows', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  await dialog.getByRole('button', { name: 'Your seat', exact: true }).click()
  await dialog.getByTestId('mat-tide').click()
  await expect(page.locator('.seat.mine[data-mat=tide]')).toBeVisible()
  await dialog.getByRole('button', { name: '4 players' }).click()
  await expect(page.locator('.player-panel')).toHaveCount(4)
  await dialog.getByRole('button', { name: 'Board wipe' }).click()
  await expect(page.locator('.seat.mine .card-tile', { hasText: 'Baneslayer Angel' }).or(page.locator('.seat.mine [aria-label*="Baneslayer Angel"]'))).toHaveCount(0, { timeout: 8000 })
  // the table is put back
  await expect(dialog.getByRole('button', { name: 'Board wipe' })).toBeEnabled({ timeout: 10_000 })
  await expect(page.locator('.seat.mine[data-mat=tide]')).toBeVisible()
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('nav-replays')).toBeVisible()
  await expect(page.getByTestId('board')).toHaveCount(0)
})

test('a helper changed in the setup reaches the server when it ends', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await page.getByTestId('first-setup').getByRole('button', { name: 'Helpers', exact: true }).click()
  await page.getByLabel(/Ask before passing with mana/).uncheck()
  const sent = page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState(): { applyEngineSettings(s: unknown): Promise<void> }; setState(s: unknown): void } }).__xmageStore
    return new Promise((done) => store.setState({ applyEngineSettings: async (s: unknown) => done(s) }))
  })
  await page.getByTestId('setup-skip').click()
  expect(await sent).toMatchObject({ confirmEmptyManaPool: false })
})

test('Settings opens the setup again, and the browser’s Back leaves it', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.setupDone', '1'))
  await login(page, uniqueName('setup'))
  await page.getByTestId('settings-button').click()
  await page.getByTestId('review-setup').click()
  await expect(page.getByTestId('first-setup')).toBeVisible()
  await expect(page.getByTestId('board')).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
  await expect(page.getByTestId('settings-button')).toBeVisible()
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('the panel folds down to show the table, and comes back', async ({ page }) => {
    await page.goto('/#/setup')
    await expect(page.getByTestId('setup-next')).toBeInViewport()
    await page.getByTestId('setup-fold').click()
    await expect(page.getByTestId('setup-next')).toBeHidden()
    await expect(page.locator('.game.phone')).toBeVisible()
    await page.getByTestId('setup-fold').click()
    await expect(page.getByTestId('setup-next')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})

test('the Graphics step says which look suits the device, and the choice is kept', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await page.getByTestId('setup-next').click()
  // the test browser draws in software, so it is told so and gets Regular
  await expect(page.getByTestId('detail-advice')).toContainText('We recommend Regular', { timeout: 20_000 })
  await expect(page.getByTestId('detail-regular')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('detail-regular')).toContainText('Best for this device')
  await page.getByTestId('detail-high').click()
  await expect(page.getByTestId('detail-high')).toHaveAttribute('aria-pressed', 'true')
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include('[data-testid=first-setup]').analyze()
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
  await page.getByTestId('setup-next').click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByTestId('detail-high')).toHaveAttribute('aria-pressed', 'true')
})

test('the Look step can keep a room still under the mouse', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await page.getByTestId('setup-next').click()
  await page.getByTestId('detail-high').click()
  await page.getByTestId('setup-next').click()
  await page.locator('.setup-arena').filter({ hasText: 'Library' }).click()
  await page.getByTestId('room-follows').uncheck()
  await page.getByTestId('room-life').uncheck()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-setup.png` })
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui.roomFollows)).toBe(false)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui.roomLife)).toBe(false)
})

test('the Board step explains the 3D camera lock, which starts on', async ({ page }) => {
  await login(page, uniqueName('setup'))
  while (!(await page.getByTestId('camera-lock-setting').isVisible())) await page.getByTestId('setup-next').click()
  const lock = page.getByTestId('camera-lock-setting')
  await expect(lock).toBeChecked()
  await lock.uncheck()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-lock.png` })
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui.cameraLock)).toBe(false)
})

test('Finish goes to the lobby without building the sample table again', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await expect(page.getByTestId('board')).toBeVisible()
  for (let i = 0; i < 8; i++) await page.getByTestId('setup-next').click()
  await page.evaluate(() => {
    const w = globalThis as unknown as { boards: number }
    w.boards = 0
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n instanceof Element && (n.matches('[data-testid=board]') || n.querySelector('[data-testid=board]')) && w.boards++))).observe(document.body, { childList: true, subtree: true })
  })
  await page.getByTestId('setup-next').click()
  await expect(page.getByTestId('user-menu')).toBeVisible()
  expect(await page.evaluate(() => (globalThis as unknown as { boards: number }).boards)).toBe(0)
})

test('the hand size slider changes the cards of the sample hand, and its button puts it back', async ({ page }) => {
  await login(page, uniqueName('setup'))
  await page.getByTestId('first-setup').getByRole('button', { name: 'Your seat' }).click()
  const width = () => page.locator('.hand-row > .hand-card').first().evaluate((e) => (e as HTMLElement).offsetWidth)
  const before = await width()
  const slider = page.getByRole('slider', { name: 'Hand card size' })
  await slider.fill('1.5')
  await expect.poll(width).toBeGreaterThan(before * 1.2)
  await page.getByRole('button', { name: /^Hand card size: Back to the default/ }).click()
  await expect(slider).toHaveValue('1')
  await expect.poll(width).toBe(before)
})

test('the Helpers step asks to pay for a spell, and Tap lands pays it; with the switch on the lands tap by themselves', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const dialog = page.getByTestId('first-setup')
  await dialog.getByRole('button', { name: 'Helpers', exact: true }).click()
  const prompt = page.locator('.dock .prompt')
  await expect(prompt.locator('.prompt-title')).toContainText('Pay')
  const tapped = () => page.evaluate(() => (window as any).__xmageStore.getState().game.state.players.find((p: any) => p.you).battlefield.filter((c: any) => c.permanent.tapped).length as number)
  expect(await tapped()).toBe(0)
  await page.getByTestId('tap-lands').click()
  await expect.poll(tapped).toBe(5)
  await expect(page.getByTestId('done')).toHaveText(/Pass priority/)
  // once more, by itself
  await dialog.getByTestId('auto-tap-lands').check()
  await expect(page.getByTestId('done')).toHaveText(/Pass priority/)
  await expect.poll(tapped).toBe(5)
  // closing in the middle of it does not bring the sample game back
  await dialog.getByTestId('setup-pay').click()
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('nav-replays')).toBeVisible()
  await expect(page.getByTestId('board')).toHaveCount(0)
})

test('each switch from the flat board to the 3D table opens with the camera move', async ({ page }) => {
  // the tests run without motion, and this one is about it
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await page.goto('/#/setup')
  const change = page.getByTestId('setup-view')
  await expect(page.getByTestId('board')).toBeVisible()
  for (let i = 0; i < 2; i++) {
    await change.click()
    await page.waitForFunction(() => (window as any).__table3d?.eye)
    const eyes = await page.evaluate(async () => {
      const out: number[] = []
      // a machine without a graphics card takes longer for the way
      for (const from = Date.now(); Date.now() - from < 25_000 && !(out.at(-1)! - out[0] > 3 && new Set(out.map((z) => Math.round(z))).size > 4); ) {
        out.push((window as any).__table3d.eye()[2])
        await new Promise((r) => setTimeout(r, 75))
      }
      return out
    })
    // from above the middle of the table down to your seat, with places in between
    expect(new Set(eyes.map((z) => Math.round(z))).size).toBeGreaterThan(4)
    expect(eyes.at(-1)! - eyes[0]).toBeGreaterThan(3)
    // past the rise to the view from above, which the second time must not leave behind
    await page.waitForTimeout(5000)
    await change.click()
    await expect(page.getByTestId('table3d')).toHaveCount(0)
  }
})

test('Play a round plays by itself, clicks do not disturb it, and Stop puts the table back', async ({ page }) => {
  await login(page, uniqueName('setup'))
  const play = page.getByTestId('setup-play')
  const state = () => page.evaluate(() => {
    const g = (window as any).__xmageStore.getState().game.state
    return { turn: g.turn, step: g.step, life: g.players.find((p: any) => p.you).life, stack: g.stack.map((c: any) => c.name) }
  })
  await expect(page.getByTestId('board')).toBeVisible()
  const before = await state()
  await play.click()
  await expect(play).toHaveText(/Stop/)
  await expect.poll(async () => (await state()).stack, { timeout: 10_000 }).toEqual(['Archangel of Thune'])
  await expect(page.locator('.dock .prompt')).toContainText(/Select blockers/i, { timeout: 15_000 })
  // Pass priority and its key would end the step in a game of your own
  await page.getByTestId('done').click()
  await expect.poll(async () => (await state()).life, { timeout: 15_000 }).toBe(39)
  await play.click()
  await expect(play).toHaveText(/Play a round/)
  expect(await state()).toEqual(before)
  await page.waitForTimeout(2500)
  expect(await state()).toEqual(before)
})
