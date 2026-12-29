import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// The board layouts, on the offline four-player demo: picked from the top bar, Focus shows one opponent's board at a time.

async function open(page: Page) {
  await page.goto('about:blank')
  await page.goto('/#/demo/target?players=4&noprompt')
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible({ timeout: 15_000 }) // WebKit draws in software: 5 s is too short on a busy machine
}

test('Focus shows one opponent large; a click on another panel brings that board forward, and the button again shows them all', async ({ page }) => {
  await open(page)
  await expect(page.getByTestId('seat-theirs')).toHaveCount(3)
  await page.getByTestId('layout-select').selectOption('focus')
  await expect(page.getByTestId('seat-theirs')).toHaveCount(1)
  await expect(page.getByTestId('seat-mini')).toHaveCount(2)

  const mini = page.getByTestId('seat-mini').first()
  const name = (await mini.locator('.pp-name').textContent()) ?? ''
  await mini.getByTestId('focus-board').click()
  await expect(page.getByTestId('seat-theirs').locator('.pp-name')).toHaveText(name)

  await page.getByTestId('seat-theirs').getByTestId('focus-board').click()
  await expect(page.getByTestId('seat-theirs')).toHaveCount(3)
  await expect(page.getByTestId('seat-mini')).toHaveCount(0)
})

test('Pod grid and Round table show every board, the table with its turn dial; the choice is remembered', async ({ page }) => {
  await open(page)
  await page.getByTestId('layout-select').selectOption('grid')
  await expect(page.locator('.table.layout-grid')).toBeVisible()
  await expect(page.getByTestId('seat-theirs')).toHaveCount(3)
  await page.getByTestId('layout-select').selectOption('table')
  await expect(page.getByTestId('turn-dial')).toContainText('Turn')
  await expect(page.getByTestId('seat-theirs')).toHaveCount(3)
  await page.reload()
  await expect(page.getByTestId('turn-dial')).toBeVisible()
  await expect(page.getByTestId('layout-select')).toHaveValue('table')
})

test('a new layout glides: cards start from where they lay and end in place, and every board clips again', async ({ page }) => {
  // the other specs run with the animations off
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await open(page)
  const card = page.locator('[data-testid=seat-theirs] .battlefield .card-tile').first()
  const id = await card.getAttribute('data-card-id')
  // the first frame of the glide, held still; where the card lay is read in the same breath, as late pictures move the row
  const { before, ...first } = await page.evaluate((id) => new Promise<{ x: number; y: number; moves: boolean; before: DOMRect }>((done) => {
    const before = document.querySelector(`.battlefield [data-card-id="${id}"]`)!.getBoundingClientRect().toJSON()
    const select = document.querySelector<HTMLSelectElement>('[data-testid=layout-select]')!
    select.value = 'grid'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`.battlefield [data-card-id="${id}"]`)!
      const glides = el.getAnimations().filter((a) => a.id === 'glide')
      // a slow browser is some way into it by now
      for (const a of glides) a.currentTime = 0
      const r = el.getBoundingClientRect()
      done({ x: r.x + r.width / 2, y: r.y + r.height / 2, moves: glides.length > 0, before })
    })
  }), id)
  expect(first.moves).toBe(true)
  // by its middle, which the change of size leaves alone
  expect(Math.abs(first.x - before.x - before.width / 2)).toBeLessThan(12)
  expect(Math.abs(first.y - before.y - before.height / 2)).toBeLessThan(12)
  await expect(page.locator('.game[data-glide]')).toHaveCount(0)
  const after = (await page.locator(`.battlefield [data-card-id="${id}"]`).boundingBox())!
  expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeGreaterThan(20)
})

test('Settings offers the same layouts with pictures', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Board', exact: true }).click()
  await page.getByTestId('layout-focus').click()
  await expect(page.getByTestId('layout-focus')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('seat-mini')).toHaveCount(2)
})

test('on a phone, Settings shows only Compact and says where the other layouts work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  await page.getByTestId('settings-button').click()
  await expect(page.getByTestId('view-note')).toContainText('On a phone, games use the Compact layout')
  await expect(page.getByTestId('layout-compact')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('layout-note')).toContainText('larger screen, such as a desktop')
  await expect(page.getByTestId('layout-focus')).toHaveCount(0)
})

test('Focus shows every board while a spell asks for a target on a board folded away', async ({ page }) => {
  await open(page)
  await page.getByTestId('layout-select').selectOption('focus')
  await expect(page.getByTestId('seat-mini')).toHaveCount(2)
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await expect(page.getByTestId('seat-mini')).toHaveCount(0)
  await expect(page.getByTestId('seat-theirs')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('seat-mini')).toHaveCount(2)
})

test('Compact on a large screen keeps the layout menu, and shows the background picked in Settings', async ({ page }) => {
  await page.addInitScript(() => {
    // a sealed frame in the page has no storage
    try { localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { arena: 'nebula', boardLayout: 'compact' }, engine: {} })) } catch { /* not the page itself */ }
  })
  await open(page)
  await expect(page.locator('.game.board.phone')).toBeVisible()
  expect(await page.locator('.game.board').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('nebula')
  expect(await page.locator('.ph-boards').evaluate((e) => getComputedStyle(e).backgroundImage)).toBe('none')
  await page.getByTestId('layout-select').selectOption('arena')
  await expect(page.locator('.game.board:not(.phone)')).toBeVisible()
})

for (const width of [1100, 1366, 1920]) {
  test(`a big hand in a room stays on the page and beside its buttons, ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 1400 ? 1080 : 768 })
    await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library' } })))
    await page.goto('/#/demo/board?noprompt')
    const cards = page.locator('.hand .hand-card')
    await expect(cards).toHaveCount(11, { timeout: 15_000 })
    // the outer cards lean out, further than their own width
    const ends = () => cards.evaluateAll((all) => all.map((c) => c.getBoundingClientRect()).reduce((e, r) => [Math.min(e[0], r.left), Math.max(e[1], r.right)], [9999, 0]))
    await expect.poll(async () => (await ends())[0]).toBeGreaterThanOrEqual(0)
    const button = (await page.getByTestId('hand-show-all').boundingBox())!
    expect((await ends())[1]).toBeLessThanOrEqual(button.x)
    expect(button.width).toBeGreaterThanOrEqual(66)
  })
}

test('the deck editor bar keeps every button on the screen, on a tablet and with the largest text', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { textSize: 1.3 }, engine: {} })))
  await login(page, uniqueName('bar'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByTestId('nav-decks').click()
  await page.getByRole('button', { name: 'Open the deck editor' }).click()
  await expect(page.locator('.ed-badge')).toBeVisible()
  for (const width of [1024, 1100, 1280, 1366, 1600]) {
    await page.setViewportSize({ width, height: 768 })
    for (const button of await page.locator('.deck-editor > .topbar > button').all()) await expect(button, `${width}`).toBeInViewport({ ratio: 0.99 })
  }
})
