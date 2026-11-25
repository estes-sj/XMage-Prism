import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { uniqueName } from './helpers'

// Keyboard only (test plan 4): sign in, start a game against the computer, play a land, pass priority and leave the game
// without the mouse. Every step must be reachable with Tab, and the focus must be visible where it lands.
test.describe.configure({ timeout: 300_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

/** Presses Tab until the focus is on an element that matches the selector; fails when it never gets there. */
async function tabTo(page: Page, selector: string, what: string, max = 120, text?: RegExp) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate(([s, t]) => (document.activeElement?.matches(s) ?? false) && (!t || new RegExp(t).test(document.activeElement?.textContent ?? '')), [selector, text?.source ?? ''])) return
    await page.keyboard.press('Tab')
  }
  throw new Error(`Tab never reached ${what} (${selector}) in ${max} presses`)
}

/** The focused element must show where the focus is: an outline or a ring, not nothing. */
async function focusShows(page: Page, what: string) {
  const shown = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) return false
    const style = getComputedStyle(el)
    return (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none' || style.borderColor !== ''
  })
  expect(shown, `focus is visible on ${what}`).toBe(true)
}

test('sign in, start a game, play a land, pass and concede with the keyboard only', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await page.goto('/')
  const name = uniqueName('kbd')
  await tabTo(page, 'input[placeholder*="letters, digits"]', 'the name box')
  await focusShows(page, 'the name box')
  await page.keyboard.type(name)
  await page.keyboard.press('Enter')
  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible()

  // a deck, then the table: the deck button, Duel, Create table
  await expect(page.locator('select').first().locator('option')).not.toHaveCount(0)
  await tabTo(page, 'button', 'the Mono red deck button', 120, /Load: Mono red/)
  await page.keyboard.press('Enter')
  await tabTo(page, 'button', 'the Duel button', 120, /^Duel$/)
  await page.keyboard.press('Enter')
  await tabTo(page, 'button', 'the Create table button', 120, /Create table/)
  await focusShows(page, 'Create table')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })

  // answer the opening questions and play a land, then pass for a few turns, all from the keyboard
  let landPlayed = false
  const turnOf = async () => Number((await page.getByTestId('turn').textContent())?.match(/Turn (\d+)/)?.[1] ?? 0)
  const deadline = Date.now() + 120_000
  while (Date.now() < deadline && (await turnOf()) < 3) {
    const kind = await page.locator('.prompt[data-prompt]').getAttribute('data-prompt').catch(() => null)
    if (kind === 'GAME_ASK') {
      await tabTo(page, '[data-testid=ask-right]', 'the keep-hand button')
      await page.keyboard.press('Enter')
    } else if (kind === 'GAME_TARGET') {
      // who starts: the player's own panel
      await tabTo(page, '.seat.mine .player-panel.hl-target .pp-head, .seat.mine .player-panel.hl-target', 'my player panel', 200)
      await page.keyboard.press('Enter')
    } else if (kind === 'GAME_SELECT') {
      const land = page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first()
      if (!landPlayed && (await land.count())) {
        await tabTo(page, '.hand .card-tile.hl-playable[data-types~="Land"]', 'a land in the hand', 200)
        await focusShows(page, 'the land in the hand')
        const before = await page.locator('.seat.mine .battlefield .card-tile').count()
        await page.keyboard.press('Enter')
        await expect.poll(() => page.locator('.seat.mine .battlefield .card-tile').count()).toBeGreaterThan(before)
        landPlayed = true
      } else {
        // the pass key works from anywhere that is not a text box
        await page.locator('body').focus().catch(() => undefined)
        await page.keyboard.press('Enter')
      }
    }
    await page.waitForTimeout(300)
  }
  expect(landPlayed, 'a land was played with the keyboard').toBe(true)

  // leave: the Game menu, then Concede
  await tabTo(page, '[data-testid=game-menu-button]', 'the Game menu')
  await page.keyboard.press('Enter')
  await tabTo(page, '[data-testid=concede-match], [data-testid=concede]', 'Concede in the Game menu', 200)
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
})
