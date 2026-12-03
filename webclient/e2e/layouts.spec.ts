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
