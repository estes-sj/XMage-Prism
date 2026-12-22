import { type Page } from '@playwright/test'
import { expect, test } from './test'

// The board layouts, on the offline four-player demo: picked from the top bar, Focus shows one opponent's board at a time.

async function open(page: Page) {
  await page.goto('/#/demo/target?players=4&noprompt')
  await page.reload()
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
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
  const before = (await card.boundingBox())!
  // the first frame of the glide, held still
  const first = await page.evaluate((id) => new Promise<{ x: number; y: number; moves: boolean }>((done) => {
    const select = document.querySelector<HTMLSelectElement>('[data-testid=layout-select]')!
    select.value = 'grid'
    select.dispatchEvent(new Event('change', { bubbles: true }))
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`.battlefield [data-card-id="${id}"]`)!
      const r = el.getBoundingClientRect()
      done({ x: r.x, y: r.y, moves: el.getAnimations().some((a) => a.id === 'glide') })
    })
  }), id)
  expect(first.moves).toBe(true)
  expect(Math.abs(first.x - before.x)).toBeLessThan(12)
  expect(Math.abs(first.y - before.y)).toBeLessThan(12)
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
