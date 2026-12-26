import AxeBuilder from '@axe-core/playwright'
import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName, editorMenu } from './helpers'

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
  await expect(page.getByPlaceholder('Pick any name')).toBeVisible()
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
  await editorMenu(page, 'Import')
  await scan(page, 'import window')
})

test('the printing, token art and Randomize prints windows', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('axe'))
  await page.getByTestId('open-editor').click()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n4 Treasure Map\n20 Mountain')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await expect(page.getByTestId('deck-tokens')).toBeVisible()
  await scan(page, 'deck editor with the Tokens panel')
  await page.locator('[data-testid=deck-deck] .dpile-card').first().hover({ position: { x: 30, y: 8 } })
  await page.locator('[data-testid=deck-deck] .dpile-card').first().getByRole('button', { name: /prints: pick a printing of/ }).click()
  await expect(page.getByTestId('print-picker').locator('.print').first()).toBeVisible()
  await scan(page, 'print picker')
  await page.keyboard.press('Escape')
  await page.getByTestId('deck-tokens').getByRole('button', { name: /art (of|for) the .* token$/ }).first().click()
  await expect(page.getByTestId('token-picker')).toBeVisible()
  await scan(page, 'token picker')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Randomize prints')
  await expect(page.getByTestId('randomize-dialog')).toBeVisible()
  await scan(page, 'Randomize prints window')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Token art')
  await expect(page.getByTestId('my-token-art')).toBeVisible()
  await scan(page, 'Token art window')
})

test('the whole-hand window', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 640 })
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await page.getByTestId('hand-show-all').click()
  await expect(page.getByTestId('hand-window')).toBeVisible()
  await scan(page, 'whole-hand window')
})

test('the game screen and its windows', async ({ page }) => {
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 }) // WebKit draws in software: 5 s is too short on a busy machine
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

test('the 0.8 table: six player boxes, every Settings tab, More stops and the loop question', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt&players=6')
  await expect(page.getByTestId('player-panel')).toHaveCount(6)
  await scan(page, 'six players')
  await page.getByTestId('settings-button').click()
  const settings = page.getByTestId('settings')
  for (const tab of ['Game', 'Steps', 'Board', 'Look', 'Sound & motion']) {
    await settings.getByRole('button', { name: tab, exact: true }).click()
    await scan(page, `settings ${tab}`)
  }
  await page.keyboard.press('Escape')
  // on a phone the list is behind the button for the stops
  const phone = await page.getByTestId('ph-stops').isVisible()
  if (phone) await page.getByTestId('ph-stops').click()
  await page.getByTestId('more-stops').click()
  await scan(page, 'more stops')
  if (!phone) await page.getByTestId('more-stops').click()
  await page.goto('/#/demo/swarm?noprompt')
  // a phone shows the stack as a strip instead of the panel
  await expect(page.locator('.stack-panel, .ph-strip, .ph-stack, [data-testid=stack-chip]').filter({ visible: true }).first()).toBeVisible()
  for (const id of LOOKS) {
    await look(page, id)
    await scan(page, `stack with triggers ${id || 'default'}`)
  }
  await look(page, '')
  await page.evaluate(() => {
    const store = (globalThis as unknown as { __xmageStore: { setState: (fn: (s: any) => any) => void } }).__xmageStore
    store.setState((s) => ({ game: { ...s.game, prompt: { type: 'GAME_ASK', event: { ...s.game.prompt?.event, game: s.game.state, message: 'Draw game because of infinite looping?', options: {} } } } }))
  })
  await expect(page.getByTestId('loop-dialog')).toBeVisible()
  await scan(page, 'loop dialog')
})
