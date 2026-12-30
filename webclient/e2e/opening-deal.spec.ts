import type { Page } from '@playwright/test'
import { newDuel, login, uniqueName } from './helpers'
import { expect, test } from './test'

const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` })
}

test('the opening hand is dealt into the window that asks about it, goes back from there, and glides down once kept', async ({ page }) => {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1 } }))
  })
  await login(page, uniqueName('Deal'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  const start = page.getByTestId('opening-start').getByRole('button', { name: 'I play first' })
  const hand = page.getByTestId('opening-hand')
  await expect(start.or(hand)).toBeVisible({ timeout: 40_000 })
  if (await start.isVisible()) await start.click()
  await expect(hand).toBeVisible()
  await expect(hand.locator('.opening-cards .card-tile')).toHaveCount(7)
  await expect.poll(() => played(page), { timeout: 15_000 }).toContainEqual(expect.stringMatching(/^deal 7/))
  // the cards that fly in are the window's own: each is hidden until its flight ends
  const running = () => hand.locator('.opening-cards .card-tile').evaluateAll((els) => els.filter((el) => el.getAnimations().some((a) => a.effect?.getTiming().duration as number > 400)).length)
  expect(await running()).toBeGreaterThan(0)
  await shot(page, 'deal-1')
  await expect.poll(running).toBe(0)
  await shot(page, 'deal-2')

  await page.getByTestId('ask-left').click()
  await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(/^mulligan 7/))
  await shot(page, 'deal-3')
  // the new seven come first, then one of them goes to the bottom, and only then the window asks again (rule 103.5)
  await expect(page.getByText(/to put on the bottom of your library/).first()).toBeVisible({ timeout: 20_000 })
  const cards = page.locator('.hand .card-tile')
  await expect(cards).toHaveCount(7)
  await shot(page, 'deal-4')
  await cards.first().click()
  await expect(hand).toBeVisible({ timeout: 20_000 })
  await expect(hand.locator('.opening-cards .card-tile')).toHaveCount(6)

  await page.getByTestId('ask-right').click()
  await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(/^keep 6/))
  await shot(page, 'deal-5')
})

test('on a small phone with large text the answers to the opening hand stay in reach', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, textSize: 1.3 } }))
  })
  await login(page, uniqueName('open'))
  await page.getByRole('button', { name: /Load: Mono red/ }).first().click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  const keep = page.getByTestId('ask-right')
  await expect(page.getByRole('button', { name: 'I play first' }).or(keep)).toBeVisible({ timeout: 30_000 })
  if (!(await keep.isVisible())) await page.getByRole('button', { name: 'I play first' }).click()
  // a click fails when something lies over the button
  await page.getByTestId('ask-left').click({ trial: true, timeout: 5000 })
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
  await keep.click({ timeout: 5000 })
  await expect(page.getByTestId('opening-hand')).toHaveCount(0)
  await page.evaluate(() => (globalThis as any).__xmageStore.getState().playerAction('CONCEDE'))
})
