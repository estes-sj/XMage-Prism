import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// What a browser may hold from an older version, a half-written save or another tool. Nothing in it may keep a player out.
const KEYS = [
  'xmage.decks.v1', 'xmage.decks.v2', 'xmage.runs.v1', 'xmage.presets.v1', 'xmage.setups.v1', 'xmage.settings.v1', 'xmage.printFilter.v1', 'xmage.arrange.v1',
  'xmage.deckLook', 'xmage.marks', 'xmage.deckFormat', 'xmage.seenChanges', 'xmage.restoreSession', 'xmage.tablesView', 'xmage.deckText',
]

async function everyScreen(page: Page, prefix: string) {
  await login(page, uniqueName(prefix))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('nav-play').click()
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await expect(page.locator('.crash')).toHaveCount(0)
}

for (const [what, value] of [['null', 'null'], ['a list', '[]'], ['a list of nothing', '[null]'], ['an object', '{"a":null}'], ['a number', '5'], ['half a save', '{"ui":{"cardSc']] as const) {
  test(`every kept value is ${what}: sign-in, lobby and deck editor still open`, async ({ page }) => {
    await page.addInitScript(([keys, v]) => {
      if (location.protocol === 'about:') return
      for (const k of keys as string[]) localStorage.setItem(k, v as string)
    }, [KEYS, value] as const)
    await everyScreen(page, 'bad')
  })
}

// what 0.8.0 wrote, with choices off their defaults
const OLD = {
  ui: { battlefieldScale: 1.2, handScale: 0.9, handView: 'peek', arrows: false, seatColors: true, combatSummary: true, shareRows: false, boardRows: true, cardLook: 'compact', boardLayout: 'grid', followActive: true, logStyle: 'text', logFolded: false, arena: 'felt', avatar: '', sound: false, soundPack: 'classic', volume: 0.3, sfxVolume: 1, uiVolume: 0.6, voiceVolume: 1, priorityCue: 'idle', theme: 'gold', copyArt: true, rollToys: false, autoPass: false, view: '2d', handSort: 'cost', animations: false, animSpeed: 1, screenShake: true },
}

test('the settings and decks of 0.8.0 are kept', async ({ page }) => {
  await page.addInitScript((old) => {
    if (location.protocol === 'about:' || localStorage.getItem('xmage.decks.v2')) return
    localStorage.setItem('xmage.settings.v1', JSON.stringify(old))
    localStorage.setItem('xmage.decks.v2', JSON.stringify([{ name: 'Old burn', text: '4 [M10:146] Lightning Bolt\n20 [M10:242] Mountain', cards: 24, updated: 1 }]))
  }, OLD)
  await login(page, uniqueName('old'))
  await page.getByTestId('nav-decks').click()
  await expect(page.getByRole('heading', { name: 'Old burn', exact: true })).toBeVisible()
  // any change writes the settings again: the old choices are still there, under their new names
  await page.getByTestId('settings-button').click()
  await page.getByRole('checkbox', { name: /Tap lands to pay automatically/ }).check()
  const ui = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1')!).ui)
  const { shareRows, ...same } = OLD.ui
  expect(ui).toMatchObject({ ...same, rowSharing: shareRows, autoTapLands: true })
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
})

test('with storage blocked, sign-in, lobby and deck editor still open', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('blocked', 'SecurityError') } })
  })
  await login(page, uniqueName('blk'))
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await expect(page.locator('.crash')).toHaveCount(0)
})

test('with storage full, a format is still chosen in the deck editor', async ({ page }) => {
  await login(page, uniqueName('full'))
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') }
  })
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await page.getByTestId('deck-format').selectOption({ index: 1 })
  await expect(page.locator('.crash')).toHaveCount(0)
})
