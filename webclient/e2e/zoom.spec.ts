import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Small windows and large text (test plan 4): at 200% browser zoom a 1360 pixel window is 680 wide, so these sizes stand
// for that. Nothing may scroll sideways, and the controls that matter must stay on the screen.
const SIZES = [{ width: 1024, height: 640 }, { width: 680, height: 430 }]

async function noSidewaysScroll(page: Page, where: string) {
  const over = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: document.documentElement.clientWidth }))
  expect(over.scroll, `${where}: the page is ${over.scroll} wide in a ${over.view} window`).toBeLessThanOrEqual(over.view + 1)
}

async function onScreen(page: Page, selector: string, where: string) {
  const el = page.locator(selector).first()
  await expect(el, `${where}: ${selector}`).toBeVisible()
  await el.scrollIntoViewIfNeeded()
  const box = (await el.boundingBox())!
  const view = page.viewportSize()!
  expect(box.x >= -1 && box.x + box.width <= view.width + 1, `${where}: ${selector} is across the screen (x ${Math.round(box.x)}, width ${Math.round(box.width)} of ${view.width})`).toBe(true)
}

for (const size of SIZES) {
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size })

    test('sign-in, lobby and deck editor', async ({ page }) => {
      await page.goto('/')
      await noSidewaysScroll(page, 'sign-in')
      await onScreen(page, 'input[placeholder="Pick any name"]', 'sign-in')
      await login(page, uniqueName('zoom'))
      await noSidewaysScroll(page, 'lobby')
      await onScreen(page, '[data-testid=create-table]', 'lobby')
      await page.getByTestId('open-editor').click()
      await expect(page.getByTestId('deck-editor')).toBeVisible()
      await noSidewaysScroll(page, 'deck editor')
    })

    test('the game screen keeps its prompt, hand and menu on the screen', async ({ page }) => {
      await page.goto(`/?${Date.now()}#/demo/board`) // a new query, as a new address after the # alone loads nothing
      await expect(page.getByTestId('board')).toBeVisible()
      await noSidewaysScroll(page, 'game')
      await onScreen(page, '.prompt', 'game')
      await onScreen(page, ':is(.hand, .ph-fan) .card-tile', 'game') // the smaller size gets the phone's table
      await onScreen(page, '[data-testid=game-menu-button]', 'game')
      await onScreen(page, '[data-testid=done]', 'game')
    })
  })
}
