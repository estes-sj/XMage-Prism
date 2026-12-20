import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName, editorMenu } from './helpers'

// Phones and tablets (test plan 4), drawn by Chromium with a device's size, pixel ratio and touch. Taps, not clicks.
//   for d in 'iPhone 13' 'Pixel 7' 'iPad (gen 7)'; do DEVICE="$d" BASE_URL=http://localhost:8080 npm run e2e -- phones; done
test.skip(!process.env.DEVICE, 'set DEVICE to a Playwright device name')
test.describe.configure({ timeout: 400_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })


/** a phone held upright is asked to turn it; the tests play on upright */
async function playUpright(page: Page) {
  const upright = page.getByRole('button', { name: 'Play upright anyway' })
  if (await upright.isVisible({ timeout: 3000 }).catch(() => false)) await upright.tap()
}

test('lobby, deck editor, and a game against the computer to the end', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const sideways = async (where: string) => {
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    expect(w[0], `${where}: the page is ${w[0]} wide in a ${w[1]} window`).toBeLessThanOrEqual(w[1] + 1)
  }
  await login(page, uniqueName('ph'))
  await sideways('lobby')
  await page.getByTestId('open-editor').tap()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await sideways('deck editor')
  await page.goto('/')
  if (await page.getByPlaceholder(/letters, digits/).isVisible().catch(() => false)) await login(page, uniqueName('ph'))
  await expect(page.getByTestId('create-table')).toBeVisible()
  await page.getByRole('button', { name: /Load: Mono red/ }).tap()
  await page.getByRole('button', { name: 'Duel', exact: true }).tap()
  await page.getByTestId('create-table').tap()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await sideways('game')
  await playUpright(page)
  // the 3D table is not offered where it cannot draw well, or it falls back to the flat board
  // the opening question is on the screen and its button can be tapped (a whole game is played by the other specs)
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })
  // who starts (when the coin gives it) and the mulligan question are answered with taps
  for (let i = 0; i < 40 && (await page.locator('.prompt[data-prompt]').getAttribute('data-prompt').catch(() => null)) !== 'GAME_SELECT'; i++) {
    if (await page.getByTestId('ask-right').isVisible().catch(() => false)) await page.getByTestId('ask-right').tap()
    else if (await page.locator('.seat.mine .player-panel.hl-target').isVisible().catch(() => false)) await page.locator('.seat.mine .player-panel.hl-target .pp-head').tap()
    await page.waitForTimeout(500)
  }
  await expect(page.locator('.prompt[data-prompt=GAME_SELECT]')).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('game-menu-button').tap()
  await page.getByTestId('concede-match').tap()
  await page.getByTestId('confirm-yes').tap()
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
})

test('the printing, token art and whole-hand windows fit the screen and can be tapped', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const fits = async (where: string, testId: string) => {
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    expect(w[0], `${where}: the page is ${w[0]} wide in a ${w[1]} window`).toBeLessThanOrEqual(w[1] + 1)
    const box = (await page.getByTestId(testId).boundingBox())!
    const view = page.viewportSize()!
    expect(box.x, `${where} starts on the screen`).toBeGreaterThanOrEqual(-1)
    expect(box.x + box.width, `${where} ends on the screen`).toBeLessThanOrEqual(view.width + 1)
  }
  await login(page, uniqueName('ph'))
  await page.getByTestId('open-editor').tap()
  await editorMenu(page, 'Import', true)
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n20 Mountain')
  await imp.getByRole('button', { name: 'Read it' }).tap()
  await imp.getByRole('button', { name: 'Replace deck' }).tap()
  await expect(page.getByTestId('deck-tokens')).toBeAttached()

  // a phone shows one of Find / Deck / Sideboard at a time
  if (await page.getByTestId('pane-main').isVisible()) await page.getByTestId('pane-main').tap()
  await page.locator('[data-testid=deck-deck] .prints-chip').first().tap()
  await expect(page.getByTestId('print-picker').locator('.print').first()).toBeVisible()
  await fits('the print picker', 'print-picker')
  await page.getByTestId('print-picker').locator('.print:not(.current)').first().tap()
  await expect(page.getByTestId('print-picker')).toBeHidden()

  await page.getByTestId('deck-tokens').getByRole('button', { name: /art (of|for) the Goblin token$/ }).tap()
  await expect(page.getByTestId('token-picker')).toBeVisible()
  await fits('the token picker', 'token-picker')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Randomize prints', true)
  await expect(page.getByTestId('randomize-dialog')).toBeVisible()
  await fits('the Randomize prints window', 'randomize-dialog')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Token art', true)
  await expect(page.getByTestId('my-token-art')).toBeVisible()
  await fits('the Token art window', 'my-token-art')

  await page.goto('/#/demo/board?noprompt')
  await page.reload()
  await expect(page.getByTestId('board')).toBeVisible()
  await playUpright(page)
  const showAll = page.getByTestId('hand-show-all')
  if (await showAll.isVisible()) {
    await showAll.tap()
    await expect(page.getByTestId('hand-window')).toBeVisible()
    await fits('the whole-hand window', 'hand-window')
  }
})

test('the 0.8 table and the Play strip fit the screen: nothing runs off sideways, the action bar and the hand stay in view', async ({ page }) => {
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await login(page, uniqueName('ph8'))
  await expect(page.getByTestId('create-table')).toBeVisible()
  expect(await sideways()).toBeLessThanOrEqual(1)
  for (const players of [2, 4]) {
    await page.goto(`/#/demo/board?noprompt&players=${players}`)
    await expect(page.getByTestId('board')).toBeVisible()
    await playUpright(page)
    await page.waitForTimeout(800)
    expect(await sideways(), `${players} players`).toBeLessThanOrEqual(1)
    await expect(page.getByTestId('done')).toBeInViewport()
    await expect(page.getByTestId('hand').locator('.card-tile').first()).toBeInViewport({ ratio: 0.3 })
    await page.getByTestId('settings-button').tap()
    await expect(page.getByTestId('settings')).toBeInViewport()
    await page.getByTestId('settings').getByRole('button', { name: 'Look', exact: true }).tap()
    await page.keyboard.press('Escape')
  }
})
