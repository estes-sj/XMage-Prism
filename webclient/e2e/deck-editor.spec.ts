import { expect, test } from './test'
import { login, uniqueName, editorMenu, editorLoad } from './helpers'

/** with Z held, the zoom stays up wherever the pointer goes and turns towards it */
async function tiltsBothWays(page: import('@playwright/test').Page) {
  const turn = () => page.locator('[data-testid=zoom] .zoom-card').evaluate((el) => parseFloat(el.style.getPropertyValue('--ry')))
  await page.mouse.move(5, 300, { steps: 4 })
  await expect(page.getByTestId('zoom')).toBeVisible()
  await expect.poll(turn).toBeLessThan(0)
  await page.mouse.move(page.viewportSize()!.width - 5, 300, { steps: 4 })
  await expect(page.getByTestId('zoom')).toBeVisible()
  await expect.poll(turn).toBeGreaterThan(0)
}

async function openEditor(page: import('@playwright/test').Page) {
  await login(page, uniqueName('deckr'))
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await expect(page.locator('[data-testid=card-browser] .result').first()).toBeVisible()
}

test.describe('deck editor', () => {
  test('search narrows the cards, double-click adds one and the stats follow', async ({ page }) => {
    await openEditor(page)
    await page.getByLabel('Search cards').fill('Lightning Bolt')
    const bolt = page.locator('.result', { has: page.locator('[data-name="Lightning Bolt"]') }).first()
    await expect(bolt).toBeVisible()
    await bolt.dblclick()
    await bolt.dblclick()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
    await expect(page.getByTestId('deck-stats')).toContainText('2 cards')
    await page.locator('.dpile-card').first().hover()
    await page.getByRole('button', { name: 'Remove one Lightning Bolt' }).first().click()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
    // alt + double-click goes to the sideboard
    await bolt.dblclick({ modifiers: ['Alt'] })
    await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (1)')
  })

  test('the piles of a loaded deck stand side by side', async ({ page }) => {
    await openEditor(page)
    await editorLoad(page, { label: 'Mono red burn (60)' })
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
    const tops = await page.locator('[data-testid=deck-deck] .dpile').evaluateAll((els) => els.slice(0, 3).map((e) => e.getBoundingClientRect().top))
    expect(tops).toHaveLength(3)
    expect(new Set(tops).size).toBe(1)
  })

  test('a card dragged onto the sideboard moves there with every copy, and back again', async ({ page }) => {
    await openEditor(page)
    await editorLoad(page, { label: 'Mono red burn (60)' })
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
    const drag = async (from: import('@playwright/test').Locator, to: import('@playwright/test').Locator) => {
      const a = (await from.boundingBox())!
      const b = (await to.boundingBox())!
      await page.mouse.move(a.x + a.width / 2, a.y + 12)
      await page.mouse.down()
      await page.mouse.move(a.x + a.width / 2 + 20, a.y + 30, { steps: 4 })
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 })
      await page.mouse.up()
    }
    const bolt = page.locator('[data-testid=deck-deck] .dpile-card', { has: page.locator('[data-name="Lightning Bolt"]') })
    await drag(bolt, page.getByTestId('deck-sideboard'))
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (56)')
    await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (4)')
    const back = page.locator('[data-testid=deck-sideboard] .dentry[data-name="Lightning Bolt"]')
    await drag(back, page.getByTestId('deck-deck'))
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (60)')
    await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (0)')
  })

  test('holding Z enlarges the card under the pointer, and typing a z in the search does not', async ({ page }) => {
    await openEditor(page)
    await page.locator('[data-testid=card-browser] .result').first().hover()
    await expect(page.locator('.card-preview .preview-card')).toBeVisible()
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom')).toBeVisible()
    // the zoomed card stays while the pointer moves away, and turns towards it
    await tiltsBothWays(page)
    await page.keyboard.up('z')
    await expect(page.getByTestId('zoom')).toHaveCount(0)
    await page.getByLabel('Search cards').type('z')
    await expect(page.getByTestId('zoom')).toHaveCount(0)
  })

  test('the commander in its slot and the deck\'s card in the lobby can be zoomed', async ({ page }) => {
    await login(page, uniqueName('deckz'))
    await page.locator('.deck-chip', { hasText: 'Krenko' }).first().click()
    await expect(page.getByTestId('deck-card')).toContainText('Krenko')
    await page.locator('.ps-deck .deck-title').hover()
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom')).toBeVisible()
    await tiltsBothWays(page)
    await page.keyboard.up('z')
    await expect(page.getByTestId('zoom')).toHaveCount(0)
    await page.getByTestId('open-editor').click()
    await expect(page.getByTestId('commander-slot').getByRole('img', { name: 'Krenko, Mob Boss' })).toBeVisible()
    // the editor can open with the card right under the pointer, which then never enters it
    await page.mouse.move(0, 0)
    await page.locator('.lead-card').hover()
    await expect(page.locator('.card-preview .preview-card')).toBeVisible()
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom')).toBeVisible()
    await tiltsBothWays(page)
    await page.keyboard.up('z')
  })

  test('the stats tabs switch between the curve, colours, types and rarity', async ({ page }) => {
    await openEditor(page)
    await page.getByRole('button', { name: 'More stats' }).click()
    for (const tab of ['Colours', 'Types', 'Rarity', 'Curve']) {
      await page.getByRole('tab', { name: tab }).click()
      await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true')
    }
  })

  test('colour and type filters apply', async ({ page }) => {
    await openEditor(page)
    await page.getByLabel('Search cards').fill('a')
    await page.getByRole('button', { name: '{R}', exact: true }).first().click()
    await page.getByRole('button', { name: 'Instant', exact: true }).click()
    await page.getByRole('button', { name: 'List' }).first().click()
    const types = () => page.locator('.results.list .row-line .t').allTextContents()
    await expect.poll(async () => {
      const t = await types()
      return t.length > 3 && t.every((x) => x.includes('Instant'))
    }).toBe(true)
  })

  test('a deck is generated, exported in every format and imported back', async ({ page }) => {
    await openEditor(page)
    await editorMenu(page, 'Generate')
    const gen = page.getByTestId('generate-dialog')
    await gen.getByRole('button', { name: '{R}', exact: true }).click()
    await gen.getByRole('button', { name: 'Generate' }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards', { timeout: 30_000 })

    await editorMenu(page, 'Export')
    const exp = page.getByTestId('export-dialog')
    for (const format of ['xmage', 'xmage-info', 'mtgo', 'arena']) {
      await exp.getByRole('combobox').selectOption(format)
      await expect(exp.getByLabel('Exported deck')).not.toHaveValue('')
    }
    await exp.getByRole('combobox').selectOption('arena')
    const text = await exp.getByLabel('Exported deck').inputValue()
    await exp.getByRole('button', { name: 'Close' }).click()

    await editorMenu(page, 'New')
    await page.getByTestId('confirm-yes').click()
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    await imp.getByLabel('Decklist').fill(text)
    await imp.getByRole('button', { name: 'Read it' }).click()
    await expect(imp).toContainText('in the deck')
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
  })

  test('basic lands are suggested from the deck and added', async ({ page }) => {
    await openEditor(page)
    await page.getByLabel('Search cards').fill('Lightning Bolt')
    await page.locator('.result', { has: page.locator('[data-name="Lightning Bolt"]') }).first().dblclick()
    await editorMenu(page, 'Lands')
    const lands = page.getByTestId('lands-dialog')
    await lands.getByRole('button', { name: 'Suggest lands' }).click()
    await expect(lands.getByLabel('Mountain')).toHaveValue('59')
    await lands.getByRole('button', { name: 'Add lands' }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
  })

  test('the deck is saved in the browser, validated, and used in the lobby', async ({ page }) => {
    await openEditor(page)
    await page.getByRole('button', { name: 'Load…' }).first().isVisible().catch(() => undefined)
    await editorLoad(page, { label: 'Mono red burn (60)' })
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
    await page.getByLabel('Deck name').fill('Burn test')
    await page.getByRole('button', { name: 'Save' }).click()
    await editorMenu(page, 'Validate')
    // the server checks about fifty deck types, which takes a few seconds
    await expect(page.getByTestId('legality-dialog')).toContainText('Legal', { timeout: 20_000 })
    await page.getByTestId('legality-dialog').getByRole('button', { name: 'Close' }).click()
    await page.getByRole('button', { name: 'Use this deck' }).click()
    await expect(page.getByRole('heading', { name: 'Your deck' })).toBeVisible()
    await expect(page.locator('textarea').first()).toHaveValue(/4 \[[^\]]+\] Lightning Bolt/)
    const saved = page.getByTestId('saved-decks')
    await expect(saved).toContainText('Burn test')
    await expect(saved).toContainText('1/50')
    await saved.getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByLabel('Deck name')).toHaveValue('Burn test')
    await expect(page.getByTestId('deck-stats')).toContainText('60 cards')
  })

  test('a card with other printings shows a badge, and a picked printing is added beside the first', async ({ page }) => {
    await openEditor(page)
    await page.getByLabel('Search cards').fill('Forest')
    const forest = page.locator('.result', { has: page.locator('[data-name="Forest"]') }).first()
    await forest.dblclick()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
    await forest.getByRole('button', { name: /prints: pick a printing of Forest$/ }).click()
    const picker = page.getByTestId('print-picker')
    await expect(picker.locator('.print').nth(5)).toBeVisible()
    // sorting and finding a set
    const newest = await picker.locator('.print').nth(1).getAttribute('data-print')
    await picker.getByLabel('Sort printings').selectOption('oldest')
    await expect(picker.locator('.print').nth(1)).not.toHaveAttribute('data-print', newest!)
    await picker.getByLabel('Find a set').fill('Zendikar Rising')
    await expect(picker.locator('.print:not(.current)').first()).toHaveAttribute('data-print', /^ZNR:/)
    await picker.getByLabel('Find a set').fill('')
    // Choose random picks one of the printings shown and closes the picker
    await picker.getByRole('button', { name: 'Choose random' }).click()
    await expect(picker).toBeHidden()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
    await forest.getByRole('button', { name: /prints: pick a printing of Forest$/ }).click()
    await picker.getByLabel('Find a set').fill('Zendikar Rising')
    await picker.locator('.print:not(.current)').first().click()
    await expect(picker).toBeHidden()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (3)')
    await expect(page.locator('[data-testid=deck-deck] .dpile-card')).toHaveCount(3)

    // the badge in the deck swaps that entry's printing
    await page.locator('[data-testid=deck-deck] .dpile-card').first().hover({ position: { x: 30, y: 8 } })
    await page.locator('[data-testid=deck-deck] .dpile-card').first().getByRole('button', { name: /prints: pick a printing of Forest$/ }).click()
    await picker.locator('.print.current').waitFor()
    await picker.locator('.print:not(.current)').nth(10).click()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (3)')
  })

  test('randomizing prints spreads the copies over several printings and survives a save', async ({ page }) => {
    await openEditor(page)
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    // a printing on one line must not make the plain lines disappear
    await imp.getByLabel('Decklist').fill('13 Forest\n4 [M10:146] Lightning Bolt')
    await imp.getByRole('button', { name: 'Read it' }).click()
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('17 cards')
    await editorMenu(page, 'Randomize prints')
    const dialog = page.getByTestId('randomize-dialog')
    await expect(dialog.getByLabel('English only')).toBeChecked()
    await dialog.getByRole('button', { name: 'Randomize' }).click()
    await expect(page.locator('.deck-editor .topbar')).toContainText('save to keep them')
    await expect(page.getByTestId('deck-stats')).toContainText('17 cards')
    expect(await page.locator('[data-testid=deck-deck] .dpile-card').count()).toBeGreaterThan(4)
    await page.getByLabel('Deck name').fill('Prints test')
    await page.getByRole('button', { name: 'Save' }).click()
    const piles = await page.locator('[data-testid=deck-deck] .dpile-card').count()
    await page.getByRole('button', { name: 'Use this deck' }).click()
    const text = await page.locator('textarea').first().inputValue()
    expect(new Set(text.match(/\[[^\]]+\] Forest/g)).size).toBeGreaterThan(2)
    await page.getByTestId('saved-decks').getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('17 cards')
    await expect(page.locator('[data-testid=deck-deck] .dpile-card')).toHaveCount(piles)
  })

  test('Randomize prints can be limited to some card types, such as only the lands', async ({ page }) => {
    await openEditor(page)
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    await imp.getByLabel('Decklist').fill('13 Forest\n4 [M10:146] Lightning Bolt')
    await imp.getByRole('button', { name: 'Read it' }).click()
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await editorMenu(page, 'Randomize prints')
    const dialog = page.getByTestId('randomize-dialog')
    await dialog.getByRole('button', { name: 'Only lands' }).click()
    await expect(dialog.getByLabel('Lands')).toBeChecked()
    await expect(dialog.getByLabel('Instants')).not.toBeChecked()
    await dialog.getByRole('button', { name: 'Randomize' }).click()
    await expect(page.locator('.deck-editor .topbar')).toContainText('New printings for 1 cards')
    await page.getByRole('button', { name: 'Use this deck' }).click()
    const text = await page.locator('textarea').first().inputValue()
    expect(text).toContain('4 [M10:146] Lightning Bolt')
    expect(new Set(text.match(/\[[^\]]+\] Forest/g)).size).toBeGreaterThan(2)
  })

  test('a token under the pointer in the token picker shows in the viewer and Z enlarges it', async ({ page }) => {
    await openEditor(page)
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n20 Mountain')
    await imp.getByRole('button', { name: 'Read it' }).click()
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await page.getByTestId('deck-tokens').getByRole('button', { name: /art (of|for) the Goblin token$/ }).click()
    const picker = page.getByTestId('token-picker')
    await picker.locator('.print').nth(2).hover()
    // the large picture lies over the normal one already on screen, so look for the one that names the card
    await expect(page.locator('.card-preview img[alt]:not([alt=""])')).toHaveAttribute('alt', /Goblin/)
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom')).toBeVisible()
    // on top of the picker, not behind it (the overlay lets the pointer through, so compare the layers)
    const layer = (sel: string) => page.locator(sel).first().evaluate((e) => Number(getComputedStyle(e).zIndex))
    expect(await layer('[data-testid=zoom]')).toBeGreaterThan(await layer('.modal-backdrop'))
    await page.screenshot({ path: test.info().outputPath('token-zoom.png') })
    await page.keyboard.up('z')
    await expect(page.getByTestId('zoom')).toBeHidden()
  })

  test('the piles open up under the pointer, and a card can be dragged out and put back', async ({ page }) => {
    await openEditor(page)
    await editorLoad(page, { label: 'Mono red burn (60)' })
    const cards = page.locator('[data-testid=deck-deck] .dpile', { has: page.locator('.dpile-card:nth-child(3)') }).first().locator('.dpile-card')
    await expect(cards.nth(2)).toBeVisible()
    const before = (await cards.nth(2).boundingBox())!.y
    await cards.nth(1).hover({ position: { x: 60, y: 10 } })
    // the card after the one under the pointer moves down instead of being covered
    await expect.poll(async () => (await cards.nth(2).boundingBox())!.y).toBeGreaterThan(before + 100)

    // one card dragged out of its pile stays where it is dropped, the others stay put
    const card = (await cards.nth(0).boundingBox())!
    const other = (await cards.nth(1).boundingBox())!
    await page.mouse.move(card.x + 60, card.y + 10)
    await page.mouse.down()
    await page.mouse.move(card.x + 360, card.y + 110, { steps: 6 })
    await page.mouse.up()
    await page.mouse.move(5, 5)
    await expect.poll(async () => Math.round((await cards.nth(0).boundingBox())!.x - card.x)).toBe(300)
    expect(Math.round((await cards.nth(1).boundingBox())!.x)).toBe(Math.round(other.x))
    await page.getByTestId('deck-deck').getByRole('button', { name: 'Reset view' }).click()
    await expect.poll(async () => Math.round((await cards.nth(0).boundingBox())!.x)).toBe(Math.round(card.x))
  })

  test('Archidekt text exports import with their printings, categories and commander', async ({ page }) => {
    await openEditor(page)
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    // set and number, set alone, categories, foil, colour tag, the commander and a maybeboard card, all mixed
    await imp.getByLabel('Decklist').fill(
      [
        '1 Abandon Attachments (tla) 205',
        '1 Arcane Signet (soc)',
        '1x Blasphemous Act (soc) 238 *F* [Removal] ^Have,#37d67a^',
        '1 Runescale Stormbrood // Chilling Screech (tdm) [Removal]',
        '1 Krenko, Mob Boss (m13) 139 [Commander{top}]',
        '1 Shock (m21) 159 [Maybeboard{noDeck}{noPrice}]',
        '10 Mountain [Land]',
      ].join('\n'),
    )
    await imp.getByRole('button', { name: 'Read it' }).click()
    await expect(imp).toContainText('14 in the deck, with Krenko, Mob Boss as commander')
    await expect(imp.locator('.bad')).toHaveCount(0)
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await expect(page.getByTestId('deck-stats')).toContainText('15 of 100 cards')
    await expect(page.getByTestId('commander-slot').getByRole('img', { name: 'Krenko, Mob Boss' })).toBeVisible()
    await expect(page.getByTestId('deck-sideboard')).toHaveCount(0)
  })

  const krenko = async (page: import('@playwright/test').Page) => {
    await openEditor(page)
    await editorLoad(page, { label: 'Krenko goblins (Commander)' })
    await expect(page.getByTestId('deck-stats')).toContainText('100 of 100 cards')
  }

  test('a Commander deck fits the screen as piles, and the search, a type and the curve narrow it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await krenko(page)
    const cards = page.locator('[data-testid=deck-deck] .dentry')
    await expect(cards).toHaveCount(64)
    const bottom = await page.locator('.piles').evaluate((e) => e.getBoundingClientRect().bottom)
    expect(bottom).toBeLessThanOrEqual(900)
    // every card's Prints badge can be pressed, covered cards too
    const covered = await page.locator('.dpile-card .prints-chip').evaluateAll((els) =>
      els.filter((e) => {
        const r = e.getBoundingClientRect()
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== e
      }).length,
    )
    expect(covered).toBe(0)

    await page.getByLabel('Find in this deck').fill('goblin haste')
    await expect.poll(() => cards.count()).toBeLessThan(20)
    await page.getByRole('button', { name: 'Show all' }).click()
    await expect(cards).toHaveCount(64)
    await page.getByTestId('deck-deck').getByRole('button', { name: 'Instant 10' }).click()
    await expect(cards).toHaveCount(10)
    await page.getByRole('button', { name: 'Show all' }).click()
    await page.getByRole('button', { name: /^Show the 16 spells that cost 1$/ }).click()
    await expect(cards).toHaveCount(16)
  })

  test('the commander is changed in its slot, a card waits on the Maybe list, and both survive a save', async ({ page }) => {
    await krenko(page)
    const slot = page.getByTestId('commander-slot')
    await expect(page.getByTestId('deck-sideboard')).toHaveCount(0)
    await slot.getByRole('button', { name: /^Change the commander/ }).click()
    await page.getByTestId('commander-picker').getByRole('button', { name: 'Zurgo Bellstriker' }).click()
    await expect(slot.getByRole('img', { name: 'Zurgo Bellstriker' })).toBeVisible()
    // Krenko went back to the deck, so the count is the same
    await expect(page.locator('[data-testid=deck-deck] .dentry[data-name="Krenko, Mob Boss"]')).toHaveCount(1)
    await expect(page.getByTestId('deck-stats')).toContainText('100 of 100 cards')

    await page.getByRole('button', { name: 'Rows', exact: true }).click()
    await page.locator('[data-testid=deck-deck] .dentry[data-name="Shock"]').hover()
    await page.getByRole('button', { name: 'Move to the Maybe list: Shock' }).click()
    await expect(page.getByTestId('deck-maybe')).toContainText('Maybe (1)')
    await expect(page.getByTestId('deck-stats')).toContainText('99 of 100 cards')
    await page.keyboard.press('Control+z')
    await expect(page.getByTestId('deck-maybe')).toContainText('Maybe (0)')
    await expect(page.getByTestId('deck-stats')).toContainText('100 of 100 cards')
    await page.locator('[data-testid=deck-deck] .dentry[data-name="Shock"]').hover()
    await page.getByRole('button', { name: 'Move to the Maybe list: Shock' }).click()

    await page.getByLabel('Deck name').fill('Maybe test')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.getByRole('button', { name: 'Use this deck' }).click()
    // the lobby counts the deck without it
    await expect(page.getByTestId('deck-card')).toContainText('99 cards')
    await page.getByTestId('saved-decks').getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByTestId('deck-maybe').locator('.dentry[data-name="Shock"]')).toBeVisible()
    await expect(slot.getByRole('img', { name: 'Zurgo Bellstriker' })).toBeVisible()
    // the view is the one left behind
    await expect(page.getByRole('button', { name: 'Rows', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('the card search folds away and stays folded, keeping its words', async ({ page }) => {
    await krenko(page)
    await page.getByLabel('Search cards').fill('Shock')
    const before = (await page.getByTestId('deck-deck').boundingBox())!.width
    await page.getByRole('button', { name: 'Fold away' }).click()
    await expect(page.getByLabel('Search cards')).toBeHidden()
    await expect.poll(async () => (await page.getByTestId('deck-deck').boundingBox())!.width).toBeGreaterThan(before + 200)
    const unfold = page.getByRole('button', { name: 'Show the card search' })
    await unfold.click()
    await expect(page.getByLabel('Search cards')).toHaveValue('Shock')
    await page.getByRole('button', { name: 'Fold away' }).click()
    await page.getByRole('button', { name: 'Use this deck' }).click()
    await page.getByTestId('open-editor').click()
    await expect(unfold).toBeVisible()
  })

  test('the large picture never covers the search box', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await krenko(page)
    const field = (await page.getByLabel('Search cards').boundingBox())!
    for (const i of [0, 1, 2]) {
      await page.locator('[data-testid=card-browser] .result').nth(i).hover()
      await expect(page.locator('.card-preview')).toBeVisible()
      expect((await page.locator('.card-preview').boundingBox())!.x).toBeGreaterThan(field.x + field.width)
    }
  })

  test('on a phone a loaded deck shows first, and a tapped row has its buttons', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: test.info().project.use.baseURL })
    const page = await context.newPage()
    await login(page, uniqueName('deckp'))
    await page.getByRole('button', { name: /Load: Krenko/ }).first().tap()
    await expect(page.getByTestId('deck-card')).toContainText('Krenko')
    await page.getByTestId('open-editor').tap()
    const row = page.locator('[data-testid=deck-deck] .row-line').first()
    await expect(row).toBeInViewport()
    await expect(page.getByTestId('pane-side')).toHaveText('Commander')
    const name = (await row.getAttribute('data-name'))!
    await row.locator('.n').tap()
    // the tap shows the buttons and presses none of them
    await expect(page.getByTestId('pane-main')).toContainText('100')
    await page.getByRole('button', { name: `Remove one ${name}` }).tap()
    await expect(page.getByTestId('pane-main')).toContainText('99')
    await page.getByRole('button', { name: 'Undo' }).tap()
    await expect(page.getByTestId('pane-main')).toContainText('100')
    await context.close()
  })

  test('the computer can be given a generated deck', async ({ page }) => {
    await login(page, uniqueName('aigen'))
    await page.getByRole('button', { name: 'Load: Mono red burn (60)' }).click()
    await page.getByRole('button', { name: 'Duel', exact: true }).click()
    await page.getByLabel('The computer plays').selectOption('generated')
    await page.getByRole('button', { name: /Choose colours/ }).click()
    const gen = page.getByTestId('generate-dialog')
    await gen.getByRole('button', { name: '{G}', exact: true }).click()
    await gen.getByRole('button', { name: 'Use this deck' }).click()
    await expect(page.getByTestId('ai-deck')).toContainText('60 cards', { timeout: 30_000 })
    await page.getByTestId('create-table').click()
    await expect(page.getByTestId('seat-theirs')).toBeVisible({ timeout: 30_000 })
  })
})
