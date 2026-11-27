import AxeBuilder from '@axe-core/playwright'
import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// An automatic accessibility scan (test plan 4) of every screen and window, in each look. Serious and critical
// findings fail the test, the rest are printed.
test.describe.configure({ timeout: 120_000 })

async function scan(page: Page, where: string) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const bad = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  const text = (v: (typeof result.violations)[number]) => `${v.id} (${v.impact}, ${v.nodes.length}x): ${v.help}; first: ${v.nodes[0].target.join(' ')}`
  for (const v of result.violations.filter((v) => !bad.includes(v))) console.log(`  [${where}] minor: ${text(v)}`)
  expect(bad.map(text), `${where}: serious or critical findings`).toEqual([])
}

const LOOKS = ['', 'island', 'coffee', 'carbon']
const look = (page: Page, id: string) => page.evaluate((t) => (t ? (document.documentElement.dataset.theme = t) : delete document.documentElement.dataset.theme), id)

test('the sign-in screen and the lobby', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByPlaceholder(/letters, digits/)).toBeVisible()
  for (const id of LOOKS) {
    await look(page, id)
    await scan(page, `sign-in ${id || 'default'}`)
  }
  await login(page, uniqueName('axe'))
  for (const id of LOOKS) {
    await look(page, id)
    await scan(page, `lobby ${id || 'default'}`)
  }
})

test('the deck editor and its windows', async ({ page }) => {
  await login(page, uniqueName('axe'))
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await expect(page.locator('[data-testid=card-browser] .result').first()).toBeVisible()
  for (const id of LOOKS) {
    await look(page, id)
    await scan(page, `deck editor ${id || 'default'}`)
  }
  await look(page, '')
  await page.getByRole('button', { name: 'Import' }).click()
  await scan(page, 'import window')
})

test('the printing, token art and Randomize prints windows', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('axe'))
  await page.getByTestId('open-editor').click()
  await page.getByRole('button', { name: 'Import' }).click()
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n4 Treasure Map\n20 Mountain')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: 'Replace deck' }).click()
  await expect(page.getByTestId('deck-tokens')).toBeVisible()
  await scan(page, 'deck editor with the Tokens panel')
  await page.locator('[data-testid=deck-deck] .dpile-card').first().getByRole('button', { name: /prints: pick a printing of/ }).click()
  await expect(page.getByTestId('print-picker').locator('.print').first()).toBeVisible()
  await scan(page, 'print picker')
  await page.keyboard.press('Escape')
  await page.getByTestId('deck-tokens').getByRole('button', { name: /art (of|for) the .* token$/ }).first().click()
  await expect(page.getByTestId('token-picker')).toBeVisible()
  await scan(page, 'token picker')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Randomize prints' }).click()
  await expect(page.getByTestId('randomize-dialog')).toBeVisible()
  await scan(page, 'Randomize prints window')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Token art' }).click()
  await expect(page.getByTestId('my-token-art')).toBeVisible()
  await scan(page, 'Token art window')
})

test('the whole-hand window', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 640 })
  await page.goto('/#/demo/board?noprompt')
  await page.reload()
  await page.getByTestId('hand-show-all').click()
  await expect(page.getByTestId('hand-window')).toBeVisible()
  await scan(page, 'whole-hand window')
})

test('the game screen and its windows', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt')
  await page.reload()
  await expect(page.getByTestId('board')).toBeVisible()
  for (const id of LOOKS) {
    await look(page, id)
    await scan(page, `game ${id || 'default'}`)
  }
  await look(page, '')
  await page.getByRole('button', { name: 'Keyboard shortcuts' }).click()
  await scan(page, 'shortcuts window')
  await page.keyboard.press('Escape')
  await page.getByTestId('settings-button').click()
  await scan(page, 'settings window')
  await page.keyboard.press('Escape')
  await page.getByTestId('game-menu-button').click()
  await scan(page, 'game menu')
})
