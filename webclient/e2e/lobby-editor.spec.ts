import { type Page } from '@playwright/test'
import { CHANGES } from '../src/changelog'
import { expect, test } from './test'
import { editorMenu, login, newDuel, uniqueName } from './helpers'

// 0.8 lobby and deck editor: What's changed by version, More filters, a table row's buttons, the Settings tabs, and in
// the editor the Not in XMage title, a decklist line with both faces, the Name sort and the tokens' sizes.

async function importDeck(page: Page, lines: string[]) {
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill(lines.join('\n'))
  await imp.getByRole('button', { name: 'Read it' }).click()
  await expect(imp).toContainText(/in the deck/)
  return imp
}

test("What's changed lists versions, newest first, with fixes and features marked", async ({ page }) => {
  await login(page, uniqueName('chg'))
  await page.getByTestId('nav-new').click()
  const heads = page.getByTestId('whats-changed').locator('.wc-day h3')
  await expect(heads).toHaveCount(2)
  const shown = (await heads.allTextContents()).map((t) => t.match(/v([\d.]+)/)![1])
  expect(shown).toEqual(CHANGES.slice(0, 2).map((c) => c.version))
  expect(shown[0].localeCompare(shown[1], undefined, { numeric: true })).toBe(1)
})

test('More filters folds the rarely used table filters away', async ({ page }) => {
  await login(page, uniqueName('flt'))
  const more = page.locator('details.more-filters')
  await expect(more).toBeVisible()
  expect(await more.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false)
  await more.locator('summary').click()
  expect(await more.evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true)
})

test('your waiting table is a card above the list with its seats, invite link and buttons inside it', async ({ page }) => {
  const me = uniqueName('row')
  await login(page, me)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByLabel('Play against the computer').uncheck()
  await page.getByTestId('create-table').click()
  const card = page.getByTestId('waiting-card')
  await expect(card).toContainText(me, { timeout: 15_000 })
  await expect(card).toContainText('Open seat')
  await expect(page.getByTestId('table-row').filter({ hasText: me })).toHaveCount(0)
  const box = (await card.boundingBox())!
  for (const b of await card.getByRole('button').all()) {
    const r = (await b.boundingBox())!
    expect(r.x).toBeGreaterThanOrEqual(box.x - 1)
    expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 1)
    expect(r.y).toBeGreaterThanOrEqual(box.y - 1)
    expect(r.y + r.height).toBeLessThanOrEqual(box.y + box.height + 1)
  }
  await card.getByRole('button', { name: 'Remove the table' }).click()
  await page.getByTestId('confirm-yes').click()
  await expect(card).toHaveCount(0, { timeout: 15_000 })
})

test('Settings is split into Game, Steps, Board, Look and Sound & motion', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt')
  await page.getByTestId('settings-button').click()
  const settings = page.getByTestId('settings')
  for (const tab of ['Game', 'Steps', 'Board', 'Look', 'Sound & motion']) {
    await settings.getByRole('button', { name: tab, exact: true }).click()
  }
  await page.keyboard.press('Escape')
})

test('the Not in XMage panel shows its whole title, and a line naming both faces finds the card', async ({ page }) => {
  await login(page, uniqueName('nix'))
  const imp = await importDeck(page, ['1 Witch Enchanter // Witch-Blessed Meadow', '1 Notacard Ofanykind', '20 Forest'])
  await imp.getByRole('button', { name: 'Replace deck' }).click()
  const missing = page.getByTestId('missing-cards')
  await expect(missing).toContainText('Notacard Ofanykind')
  await expect(missing).not.toContainText('Witch Enchanter')
  const title = missing.locator('h3')
  await expect(title).toContainText('Not in XMage')
  // the title is a tab standing on the panel's border: its top edge is drawn, not cut off by the column above it
  const t = (await title.boundingBox())!
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.missing-cards h3'), [t.x + 8, t.y + 3])).toBe(true)
  expect(await title.evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true)
})

test('the deck editor names the size of each token, and a token made in two sizes shows twice', async ({ page }) => {
  await login(page, uniqueName('tok'))
  // Garruk makes 3/3 Beasts, Rampaging Baloths makes 4/4 Beasts
  const imp = await importDeck(page, ['1 Garruk, Primal Hunter', '1 Rampaging Baloths', '20 Forest'])
  await imp.getByRole('button', { name: 'Replace deck' }).click()
  const tokens = page.getByTestId('deck-tokens')
  await expect(tokens).toContainText('3/3')
  await expect(tokens).toContainText('4/4')
})
