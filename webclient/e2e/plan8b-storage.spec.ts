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
      for (const k of keys as string[]) localStorage.setItem(k, v as string)
    }, [KEYS, value] as const)
    await everyScreen(page, 'bad')
  })
}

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
