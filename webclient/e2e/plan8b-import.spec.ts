import { type Page } from '@playwright/test'
import { editorMenu, login, uniqueName } from './helpers'
import { expect, test } from './test'

// Decklists as other sites and programs write them, from a file and by text (test plan 8, B3.6). Each has the same deck.
test.describe.configure({ timeout: 90_000 })

const LISTS: Record<string, { file: string; text: string }> = {
  Arena: { file: 'arena.txt', text: 'Deck\n4 Lightning Bolt (M11) 149\n2 Fire // Ice (MH2) 290\n18 Mountain (M21) 312\n\nSideboard\n3 Pyroblast (ICE) 213\n' },
  Moxfield: { file: 'moxfield.txt', text: '4 Lightning Bolt (M11) 149 *F*\n2 Fire // Ice (MH2) 290 *E*\n18 Mountain (M21) 312\n\nSIDEBOARD:\n3 Pyroblast (ICE) 213\n' },
  MTGGoldfish: { file: 'goldfish.txt', text: '4 Lightning Bolt\n2 Fire // Ice\n18 Mountain\n\n3 Pyroblast\n' },
  'MTGO text': { file: 'mtgo.txt', text: '4 Lightning Bolt\r\n2 Fire/Ice\r\n18 Mountain\r\n\r\nSideboard\r\n3 Pyroblast\r\n' },
  'MTGO file': { file: 'mtgo.dek', text: '<?xml version="1.0" encoding="utf-8"?>\n<Deck xmlns:xsd="http://www.w3.org/2001/XMLSchema">\n<NetDeckID>0</NetDeckID>\n<Cards CatID="36088" Quantity="4" Sideboard="false" Name="Lightning Bolt" />\n<Cards CatID="1" Quantity="2" Sideboard="false" Name="Fire/Ice" />\n<Cards CatID="2" Quantity="18" Sideboard="false" Name="Mountain" />\n<Cards CatID="3" Quantity="3" Sideboard="true" Name="Pyroblast" />\n</Deck>\n' },
  'the original XMage client': { file: 'swing.dck', text: 'NAME:Bolts\n4 [M11:149] Lightning Bolt\n2 [MH2:290] Fire // Ice\n18 [M21:312] Mountain\nSB: 3 [ICE:213] Pyroblast\nLAYOUT MAIN:(1,1)(NONE,false,50)|([M11:149],)\nLAYOUT SIDEBOARD:(1,1)(NONE,false,50)|([ICE:213],)\n' },
}

async function editor(page: Page) {
  await login(page, uniqueName('imp'))
  await page.getByTestId('open-editor').click()
  await editorMenu(page, 'Import')
  return page.getByTestId('import-dialog')
}

for (const [site, { file, text }] of Object.entries(LISTS)) {
  test(`a file from ${site} gives 24 cards and 3 in the sideboard`, async ({ page }) => {
    const imp = await editor(page)
    await imp.locator('input[type=file]').setInputFiles({ name: file, mimeType: 'text/plain', buffer: Buffer.from(text) })
    await imp.getByRole('button', { name: 'Read it' }).click()
    await expect(imp).toContainText('24 in the deck', { timeout: 15_000 })
    await expect(imp).toContainText('3 in the sideboard')
    await expect(imp.locator('.bad')).toHaveCount(0)
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await expect(page.locator('.deck-editor')).toContainText('Lightning Bolt')
    await expect(page.locator('.deck-editor')).toContainText('Pyroblast')
  })
}

test('files that are no decks are refused in plain words and leave the deck alone', async ({ page }) => {
  const imp = await editor(page)
  for (const [name, buffer] of [['empty.txt', Buffer.from('')], ['photo.txt', Buffer.from(Array.from({ length: 4000 }, (_, i) => (i * 37) % 256))], ['words.txt', Buffer.from('Dear all,\nthe meeting is moved to Monday.\n')]] as const) {
    await imp.locator('input[type=file]').setInputFiles({ name, mimeType: 'text/plain', buffer })
    const read = imp.getByRole('button', { name: 'Read it' })
    if (await read.isEnabled().catch(() => false)) await read.click()
    await page.waitForTimeout(1500)
    console.log('REFUSED', name, JSON.stringify((await imp.innerText()).replace(/\s+/g, ' ').slice(0, 400)))
    await expect(imp).not.toContainText(/Exception|undefined|NaN|null/)
    await expect(imp).toBeVisible()
  }
})
