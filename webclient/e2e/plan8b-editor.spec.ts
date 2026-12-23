import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { editorLoad, login, uniqueName } from './helpers'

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
    test.setTimeout(100_000)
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
