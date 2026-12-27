import { type Page } from '@playwright/test'
import { expect, test } from './test'

// Screen sizes, keys and dialogs, on captured games (no server needed except for the login page).

const overflowX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function open(page: Page, fixture = 'board') {
  await page.goto(`/?${Date.now()}#/demo/${fixture}?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the login page fits a phone without scrolling sideways', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
    expect(await overflowX(page)).toBe(0)
  })

  test('a game fits a phone without scrolling sideways', async ({ page }) => {
    await open(page)
    expect(await overflowX(page)).toBe(0)
  })
})

test('Escape closes a zone window and the settings', async ({ page }) => {
  await open(page)
  await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
  await expect(page.getByTestId('zone-viewer')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('zone-viewer')).toHaveCount(0)
  await page.getByTestId('settings-button').click()
  await expect(page.locator('.modal')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.modal')).toHaveCount(0)
})

test('a dialog takes the keyboard focus, so Tab and Enter work inside it', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  const inside = await page.evaluate(() => !!document.activeElement?.closest('.modal'))
  expect(inside).toBe(true)
})

test('buttons and cards have names a screen reader can say', async ({ page }) => {
  await open(page)
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('button')]
      .filter((b) => !(b.textContent?.trim() || b.getAttribute('aria-label') || b.getAttribute('title')))
      .map((b) => b.outerHTML.slice(0, 120)),
  )
  expect(unnamed).toEqual([])
})
