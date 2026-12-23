import { type Page } from '@playwright/test'
import { expect, test } from './test'

// The table at its limits (test plan 8, B4) on the saved games: every layout with 2 to 6 players, card sizes at both
// ends and up to 300 permanents, hands of 0 to 60 cards, and question windows of 1 and 200 choices.

async function open(page: Page, query: string, ui: Record<string, unknown> = {}) {
  await page.addInitScript((ui) => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, ...ui } }))
  }, ui)
  await page.goto('about:blank')
  await page.goto(`/#/demo/board?noprompt${query}`)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

/** Changes the store's game `g` and its state `s`. */
const change = (page: Page, patch: string) =>
  page.evaluate((body) => {
    const store = (globalThis as any).__xmageStore
    const g = structuredClone(store.getState().game)
    new Function('s', 'g', body)(g.state, g)
    store.setState({ game: g })
  }, patch)

/** how far the page can be moved, to the side and down */
const pageSlides = (page: Page) => page.evaluate(() => { scrollTo(500, 500); const at = [Math.round(scrollX), Math.round(scrollY)]; scrollTo(0, 0); return at })

/** Seats over each other, seats out of the window, and cards out of their battlefield where it does not scroll. */
const misplaced = (page: Page) =>
  page.evaluate(() => {
    const bad: string[] = []
    const seats = [...document.querySelectorAll<HTMLElement>('.seat')].map((el) => ({ el, r: el.getBoundingClientRect(), name: el.dataset.testid })).filter((s) => s.r.width > 0)
    for (const [i, a] of seats.entries()) {
      if (a.r.left < -1 || a.r.top < -1 || a.r.right > innerWidth + 1 || a.r.bottom > innerHeight + 1) bad.push(`${a.name} ${i} off screen`)
      for (const [j, b] of seats.entries()) {
        if (j <= i) continue
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
        if (w > 2 && h > 2) bad.push(`${a.name} ${i} over ${b.name} ${j} by ${Math.round(w)}x${Math.round(h)}`)
      }
    }
    for (const field of document.querySelectorAll<HTMLElement>('.battlefield')) {
      const f = field.getBoundingClientRect()
      if (!f.width) continue
      const down = field.classList.contains('scrolls')
      const out = [...field.querySelectorAll('.card-tile')].filter((c) => {
        const r = c.getBoundingClientRect()
        const x = (r.left + r.right) / 2
        const y = (r.top + r.bottom) / 2
        return r.width > 0 && (x < f.left || x > f.right || (!down && (y < f.top || y > f.bottom)))
      })
      if (out.length) bad.push(`${out.length} cards outside ${field.className}`)
    }
    return bad
  })

for (const boardLayout of ['focus', 'grid', 'arena', 'table', 'compact']) {
  test(`${boardLayout}: 2 to 6 players, smallest to largest cards, 1 to 300 permanents stay in their places`, async ({ page }) => {
    for (const players of [2, 3, 4, 6]) {
      for (const battlefieldScale of [0.6, 1.8]) {
        await open(page, `&players=${players}`, { boardLayout, battlefieldScale })
        for (const total of [1, 40, 300]) {
          // every kind of card of the saved boards in turn, one in five tapped
          await change(page, `const from = globalThis.__cards ??= s.players.flatMap((p) => p.battlefield)
            for (const [k, p] of s.players.entries()) p.battlefield = Array.from({ length: Math.ceil(${total} / s.players.length) }, (_, i) => {
              const c = structuredClone(from[(i + k) % from.length])
              return { ...c, id: p.id + '-' + i, name: c.name + ' ' + (i % 40), permanent: { ...c.permanent, tapped: i % 5 === 0 } }
            })`)
          await page.waitForTimeout(400)
          const at = `${players} players, size ${battlefieldScale}, ${total} permanents`
          expect.soft(await misplaced(page), at).toEqual([])
          expect.soft(await pageSlides(page), at).toEqual([0, 0])
          if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/t-${boardLayout}-${players}-${battlefieldScale}-${total}.png` })
        }
      }
    }
  })
}

test('a round table of six at 1360: each box shows its name beside the life, and all its counts', async ({ page }) => {
  await open(page, '&players=6', { boardLayout: 'table' })
  await page.waitForTimeout(400)
  const bad = await page.locator('.seat.theirs .player-panel').evaluateAll((panels) =>
    panels.flatMap((panel, i) => {
      const box = panel.getBoundingClientRect()
      const life = panel.querySelector('.pp-life')!.getBoundingClientRect()
      const name = panel.querySelector('.pp-name')!.getBoundingClientRect()
      const cut = [...panel.querySelectorAll('.pp-zones .chip')].filter((c) => c.getBoundingClientRect().right > box.right + 1 || c.getBoundingClientRect().bottom > box.bottom + 1)
      return [...(cut.length ? [`box ${i}: ${cut.length} counts cut`] : []), ...(name.right > life.left + 1 ? [`box ${i}: the life over the name`] : []), ...(name.width < 20 ? [`box ${i}: no room for the name`] : [])]
    }),
  )
  expect(bad).toEqual([])
})

for (const handView of ['peek', 'open', 'whole', 'large']) {
  test(`a hand of 0, 1, 7, 20 and 60 cards in the ${handView} view: every card can be pointed at`, async ({ page }) => {
    await open(page, '', { handView })
    for (const n of [0, 1, 7, 20, 60]) {
      await change(page, `const from = globalThis.__hand ??= s.hand; s.hand = Array.from({ length: ${n} }, (_, i) => ({ ...structuredClone(from[i % from.length]), id: 'h-' + i }))`)
      const cards = page.locator('.hand .hand-row .card-tile')
      await expect(cards).toHaveCount(n)
      if (!n) await expect(page.locator('.hand')).toContainText('Your hand is empty')
      expect(await pageSlides(page), `${n} cards`).toEqual([0, 0])
      // sweep the row: the card under the pointer comes whole to the front
      const row = (await page.locator('.hand-row').boundingBox())!
      const seen = new Set<string>()
      for (let x = row.x + 2; n && x < row.x + row.width; x += Math.min(20, row.width / n / 3)) {
        await page.mouse.move(x, row.y + row.height * 0.6)
        const id = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('.hand [data-card-id]')?.getAttribute('data-card-id'), [x, row.y + row.height * 0.6])
        if (id) seen.add(id)
      }
      expect(seen.size, `${n} cards, reached with the pointer`).toBe(n)
      await page.mouse.move(5, 5)
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/h-${handView}-${n}.png` })
    }
  })
}

const LONG = 'Create a token that is a copy of target creature, except it has haste. Sacrifice it at the beginning of the next end step.'
const QUESTIONS: Record<string, { testId: string; patch: (n: number) => string }> = {
  'a choice from a list': { testId: 'choice-dialog', patch: (n) => `g.prompt = { type: 'GAME_CHOOSE_CHOICE', event: { message: 'Choose', options: {}, choice: { message: 'Choose a creature type', required: true, options: Object.fromEntries(Array.from({ length: ${n} }, (_, i) => ['k' + i, 'Type ' + i])) } } }` },
  'a choice of abilities': { testId: 'ability-dialog', patch: (n) => `g.prompt = { type: 'GAME_CHOOSE_ABILITY', event: { message: 'Choose an ability', options: {}, abilities: Array.from({ length: ${n} }, (_, i) => ({ id: 'a' + i, text: i + '. ${LONG}' })) } }` },
  'a list of cards': { testId: 'card-list-dialog', patch: (n) => `const c = s.players.flatMap((p) => p.battlefield); g.prompt = { type: 'GAME_TARGET', event: { message: 'Select a card', options: {}, targets: [], cards: Array.from({ length: ${n} }, (_, i) => ({ ...structuredClone(c[i % c.length]), id: 'c' + i, name: 'Card ' + i })) } }` },
  'amounts for many targets': { testId: 'multi-amount-dialog', patch: (n) => `g.prompt = { type: 'GAME_GET_MULTI_AMOUNT', event: { message: 'Distribute', options: {}, min: 1, max: 5, amountLabels: Array.from({ length: ${n} }, (_, i) => 'Creature ' + i + ' - from 0 to 5 - default 0') } }` },
}
for (const [what, { testId, patch }] of Object.entries(QUESTIONS)) {
  for (const size of [{ width: 1360, height: 860 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    test(`${what}, 1 and 200 of them, fits ${size.width}x${size.height} and the last one can be reached`, async ({ page }) => {
      await page.setViewportSize(size)
      await open(page, '')
      for (const n of [1, 200]) {
        await change(page, 'g.prompt = null')
        await expect(page.getByTestId(testId)).toHaveCount(0)
        await change(page, patch(n))
        const box = page.getByTestId(testId)
        await expect(box).toBeVisible()
        const r = (await box.boundingBox())!
        expect(r.x, 'left').toBeGreaterThanOrEqual(-1)
        expect(r.y, 'top').toBeGreaterThanOrEqual(-1)
        expect(r.x + r.width, 'right').toBeLessThanOrEqual(size.width + 1)
        expect(r.y + r.height, 'bottom').toBeLessThanOrEqual(size.height + 1)
        const last = box.locator('.choice-list li button, .card-tile, .modal-body input[type=number]').last()
        await last.scrollIntoViewIfNeeded()
        await expect(last).toBeInViewport({ ratio: 0.5 })
        // not under the window's own head or foot
        expect(await last.evaluate((el) => { const q = el.getBoundingClientRect(); const top = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return !!top && (el.contains(top) || top.contains(el)) })).toBe(true)
        expect(await pageSlides(page)).toEqual([0, 0])
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/q-${testId}-${n}-${size.width}.png` })
      }
    })
  }
}

for (const [what, { testId, patch }] of Object.entries(QUESTIONS)) {
  test(`turning the phone while ${what} is open keeps the window whole, both ways`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, '')
    await change(page, patch(30))
    const box = page.getByTestId(testId)
    for (const size of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size)
      await page.waitForTimeout(300)
      const r = (await box.boundingBox())!
      expect(r.x >= -1 && r.y >= -1 && r.x + r.width <= size.width + 1 && r.y + r.height <= size.height + 1, `${JSON.stringify(r)} in ${size.width}x${size.height}`).toBe(true)
      expect(await pageSlides(page)).toEqual([0, 0])
    }
  })
}
