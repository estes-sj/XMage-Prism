import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { concede, editorLoad, editorMenu, login, newDuel, uniqueName } from './helpers'

// The deck editor at every size, and undo through a long run of changes (test plan 8, B3.1 and B3.3).

const store = (page: Page, body: string) => page.evaluate((b) => new Function('s', `return (async () => { ${b} })()`)((globalThis as any).__xmageStore.getState()), body)

/** Opens the editor on a deck of about `size` cards; the large one is three Commander decks in one. */
async function openWith(page: Page, size: number) {
  if (size === 1) await store(page, "s.setDeckText('1 [M10:146] Lightning Bolt')")
  if (size === 0) await store(page, "s.setDeckText('')")
  if (size === 250)
    await store(page, `const { decks } = await s.rpc('precons')
      const texts = []
      for (const d of decks.slice(0, 3)) texts.push((await s.rpc('preconDeck', { name: d.name })).text)
      s.setDeckText(texts.join('\\n').split('\\n').filter((l) => /^\\d/.test(l)).join('\\n'))`)
  if (size !== 100) return page.getByTestId('open-editor').click()
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
}

const SIZES = [[1280, 720], [1920, 1080], [2560, 1440], [820, 1180], [390, 844], [844, 390], [360, 640]] as const
for (const [width, height] of SIZES) {
  test(`decks of 1, 100 and about 250 cards fit every view at ${width}x${height}`, async ({ page }) => {
    test.setTimeout(240_000) // Firefox on a busy server takes two minutes
    await page.setViewportSize({ width, height })
    for (const size of [1, 100, 250]) {
      await login(page, uniqueName('edit'))
      await openWith(page, size)
      await expect(page.getByTestId('deck-editor')).toBeVisible()
      const pane = page.getByTestId('pane-main')
      if (await pane.isVisible()) await pane.click()
      const deck = page.getByTestId('deck-deck')
      await expect(deck.locator('.dentry').first()).toBeAttached({ timeout: 15_000 })
      for (const view of ['Piles', 'Rows', 'Whole cards']) {
        const button = deck.getByRole('button', { name: view, exact: true })
        if (!(await button.isVisible())) continue
        await button.click()
        await page.waitForTimeout(350)
        const seen = await page.evaluate((v) => {
          const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth
          const box = document.querySelector('[data-testid=deck-deck]')!.getBoundingClientRect()
          const cards = [...document.querySelectorAll('[data-testid=deck-deck] .dentry')].map((e) => e.getBoundingClientRect())
          const out = cards.filter((r) => r.width > 0 && (r.right > box.right + 2 || r.left < box.left - 2)).length
          // piles cover each other on purpose; rows and whole cards never may
          let over = 0
          if (v !== 'Piles')
            for (let i = 0; i < cards.length; i++)
              for (let j = i + 1; j < Math.min(cards.length, i + 14); j++) {
                const [a, b] = [cards[i], cards[j]]
                if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) over++
              }
          return { wide, out, over, n: cards.length }
        }, view)
        if (process.env.SHOTS) await page.waitForTimeout(3000)
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ed-${width}-${size}-${view.split(' ')[0]}.png` })
        expect.soft(seen, `${size} cards as ${view}`).toMatchObject({ wide: 0, out: 0, over: 0 })
      }
    }
  })
}

test('undo takes back a hundred changes one by one, to the deck it started from', async ({ page }) => {
  await login(page, uniqueName('undo'))
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  const stats = page.getByTestId('deck-stats')
  await expect(stats).toContainText('100 of 100 cards')
  await page.getByRole('button', { name: 'Rows', exact: true }).click()
  const names = () => page.locator('[data-testid=deck-deck] .dentry').evaluateAll((els) => els.map((e) => `${(e as HTMLElement).dataset.name} ${e.textContent}`))
  const before = await names()
  const add = page.locator('[data-testid=card-browser] .result').first().getByRole('button', { name: /to the deck|Deck/ }).first()
  for (let i = 0; i < 100; i++) await add.click()
  await expect(stats).toContainText('200 of 100 cards')
  await page.getByLabel('Deck name').blur()
  for (let i = 0; i < 100; i++) await page.keyboard.press('Control+z')
  await expect(stats).toContainText('100 of 100 cards')
  expect(await names()).toEqual(before)
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('every sort order keeps all 100 cards, in every view, wide and on a phone', async ({ page }) => {
  test.setTimeout(100_000)
  await login(page, uniqueName('sort'))
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  const deck = page.getByTestId('deck-deck')
  for (const [width, height] of [[1360, 860], [390, 844]] as const) {
    await page.setViewportSize({ width, height })
    if (await page.getByTestId('pane-main').isVisible()) await page.getByTestId('pane-main').click()
    for (const view of ['Piles', 'Rows', 'Whole cards'])
      for (const order of ['type', 'cost', 'color', 'rarity', 'name', 'bracket']) {
        await deck.getByRole('button', { name: view, exact: true }).click()
        await deck.getByLabel('Sort by').selectOption(order)
        await expect(deck.locator('.dentry'), `${view} by ${order}`).toHaveCount(64)
        await page.waitForTimeout(250)
        const bad = await deck.evaluate((d) => {
          const box = d.getBoundingClientRect()
          return [...d.querySelectorAll<HTMLElement>('.dentry')].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 20 || r.left < box.left - 2 || r.right > box.right + 2 }).map((e) => e.dataset.name)
        })
        expect.soft(bad, `${view} by ${order} at ${width}`).toEqual([])
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${view} by ${order} at ${width} scrolls sideways`).toBe(0)
      }
  }
})

test('mixed changes are undone in order, also after a save, and another deck starts with nothing to undo', async ({ page }) => {
  await login(page, uniqueName('mix'))
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  await page.getByRole('button', { name: 'Rows', exact: true }).click()
  const row = (name: string) => page.locator(`[data-testid=deck-deck] .dentry[data-name="${name}"]`)
  const state = () => page.evaluate(() => [...document.querySelectorAll('[data-testid^=deck-] .dentry')].map((e) => `${e.closest('[data-zone]')?.getAttribute('data-zone')} ${(e as HTMLElement).dataset.name} ${e.textContent}`))
  await expect(row('Shock')).toBeVisible()
  const steps = [await state()]
  const press = async (card: string, button: string) => {
    await row(card).hover()
    await row(card).getByRole('button', { name: button, exact: true }).click()
    await page.mouse.move(5, 5)
    steps.push(await state())
  }
  await press('Shock', 'Add one Shock')
  await press('Goblin Guide', 'Remove one Goblin Guide')
  await press('Lightning Bolt', 'Move to the Maybe list: Lightning Bolt')
  await page.getByLabel('Deck name').fill('Mixed')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await press('Goblin Lackey', 'Remove one Goblin Lackey')
  await press('Shock', 'Remove one Shock')
  expect(new Set(steps.map((x) => x.join('|'))).size, 'every step changed the deck').toBe(steps.length)
  for (const want of steps.slice(0, -1).reverse()) {
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect.poll(state).toEqual(want)
  }
  await press('Shock', 'Add one Shock')
  await editorLoad(page, { label: 'Mono red burn (60)' })
  await page.getByRole('button', { name: 'Replace it' }).click()
  await expect(page.getByTestId('deck-stats')).toContainText('60')
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('closing the tab asks while the deck has unsaved changes, and not after a save', async ({ page, browserName }) => {
  await login(page, uniqueName('close'))
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  await expect(page.getByTestId('deck-stats')).toContainText('100 of 100 cards')
  const asked: string[] = []
  page.on('dialog', (d) => (asked.push(d.type()), void d.dismiss()))
  await page.locator('[data-testid=card-browser] .result').first().getByRole('button', { name: /to the deck|Deck/ }).first().click()
  await expect(page.locator('.ed-state')).toHaveText('Unsaved changes')
  // Playwright's WebKit asks now and then only, and a tab that asked once cannot be closed there: put the question to the page
  const holds = () => page.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })))
  if (browserName === 'webkit') {
    expect(await holds()).toBe(true)
    await page.getByLabel('Deck name').fill('Kept')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.locator('.ed-state')).toContainText(/Saved/)
    expect(await holds()).toBe(false)
    return
  }
  await page.close({ runBeforeUnload: true })
  await expect.poll(() => asked).toEqual(['beforeunload'])
  await expect(page.getByTestId('deck-stats')).toContainText('101 of 100 cards')
  await page.getByLabel('Deck name').fill('Kept')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.locator('.ed-state')).toContainText(/Saved/)
  await page.close({ runBeforeUnload: true })
  await expect.poll(() => page.isClosed()).toBe(true)
  expect(asked).toHaveLength(1)
})

// not 'xmage-info': the server cannot read back what it writes in that one
for (const format of ['xmage', 'arena', 'mtgo'])
  test(`a deck exported as ${format} and read back is the same deck, and the Maybe list stays out of it`, async ({ page }) => {
    await login(page, uniqueName('trip'))
    await page.getByTestId('open-editor').click()
    const read = async (text: string) => {
      await editorMenu(page, 'Import')
      const imp = page.getByTestId('import-dialog')
      await imp.getByLabel('Decklist').fill(text)
      await imp.getByRole('button', { name: 'Read it' }).click()
      await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
      await expect(imp).toHaveCount(0)
    }
    const text = async (as: string) => {
      await editorMenu(page, 'Export')
      const exp = page.getByTestId('export-dialog')
      await exp.getByRole('combobox').selectOption(as)
      await expect(exp.getByLabel('Exported deck')).not.toHaveValue('')
      await page.waitForTimeout(500) // the text of the format before stays until the new one is here
      const out = await exp.getByLabel('Exported deck').inputValue()
      await exp.getByRole('button', { name: 'Close' }).click()
      return out
    }
    // two printings of one card, a card with two faces, an accent, a comma, a sideboard and a Maybe card
    await read('13 Forest\n4 [M10:146] Lightning Bolt\n2 [M11:149] Lightning Bolt\n1 Fire // Ice\n1 Lim-D\u00fbl\u2019s Vault\n1 Krenko, Mob Boss\nSB: 3 Shatter\nMAYBE: 1 [M21:159] Shock')
    await expect(page.getByTestId('deck-maybe')).toContainText('Shock')
    const before = await text('xmage')
    expect(before).toContain('[M11:149]')
    expect(before).not.toContain('Shock')
    const out = await text(format)
    expect(out).not.toContain('Shock')
    await read(out)
    const lines = (t: string) => t.split('\n').filter((l) => /^(SB: )?\d/.test(l)).sort()
    // plain text has no place for printings, so there only names and numbers can come back
    const names = (t: string) => Object.entries(lines(t).reduce<Record<string, number>>((all, l) => {
      const [, side = '', n, name] = /^(SB: )?(\d+) (?:\[[^\]]*\] )?(.*)$/.exec(l)!
      all[side + name.trim()] = (all[side + name.trim()] ?? 0) + Number(n)
      return all
    }, {})).sort()
    const after = await text('xmage')
    expect(names(after)).toEqual(names(before))
    if (format !== 'mtgo') expect(lines(after)).toEqual(lines(before))
  })

test('the commander slot takes a pair, a background and a companion, and only the companion is not one of the 100', async ({ page }) => {
  await login(page, uniqueName('pair'))
  await page.getByTestId('open-editor').click()
  const slot = page.getByTestId('commander-slot')
  const read = async (text: string) => {
    await editorMenu(page, 'Import')
    const imp = page.getByTestId('import-dialog')
    await imp.getByLabel('Decklist').fill(text)
    await imp.getByRole('button', { name: 'Read it' }).click()
    await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
    await expect(imp).toHaveCount(0)
  }
  for (const [main, side, shown] of [
    [98, ['Tymna the Weaver', 'Thrasios, Triton Hero'], '100 of 100 cards'],
    [98, ['Wilson, Refined Grizzly', 'Raised by Giants'], '100 of 100 cards'],
    [99, ['Krenko, Mob Boss', 'Lurrus of the Dream-Den'], '100 of 100 cards'],
    [99, ['Lurrus of the Dream-Den'], '100 of 100 cards'],
  ] as const) {
    await read([`${main} Mountain`, ...side.map((n) => `SB: 1 ${n}`)].join('\n'))
    for (const name of side) await expect.soft(slot.getByRole('img', { name }), side.join(' + ')).toBeVisible()
    await expect.soft(page.getByTestId('deck-stats'), side.join(' + ')).toContainText(shown)
    await expect.soft(page.getByTestId('deck-sideboard'), side.join(' + ')).toHaveCount(0)
  }
  // a card that cannot lead stays where the player can see it
  await read('99 Mountain\nSB: 1 Krenko, Mob Boss\nSB: 1 Shock')
  await expect(page.locator('[data-testid=deck-sideboard] .dentry[data-name="Shock"]')).toBeVisible()
})

test('a card on the Maybe list does not come along into a game', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('mby'))
  await page.getByTestId('open-editor').click()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('56 Mountain\n4 Lightning Bolt\nMAYBE: 3 Shock')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await expect(page.getByTestId('deck-maybe')).toContainText('Shock')
  await page.getByRole('button', { name: 'Use this deck' }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('game-menu-button').click()
  await page.getByRole('button', { name: 'View my deck list' }).click()
  const list = page.getByTestId('deck-list')
  await expect(list.getByRole('heading', { name: 'Deck list (60)' })).toBeVisible({ timeout: 15_000 })
  await expect(list.locator('.card-tile[data-name="Shock"]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await concede(page)
})
