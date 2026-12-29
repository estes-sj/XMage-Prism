import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName, editorMenu } from './helpers'

// Keyboard only (test plan 4): sign in, start a game against the computer, play a land, pass priority and leave the game
// without the mouse. Every step must be reachable with Tab, and the focus must be visible where it lands.
test.describe.configure({ timeout: 300_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

/** Presses Tab until the focus is on an element that matches the selector; fails when it never gets there. */
async function tabTo(page: Page, selector: string, what: string, max = 120, text?: RegExp) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate(([s, t]) => (document.activeElement?.matches(s) ?? false) && (!t || new RegExp(t).test(document.activeElement?.textContent ?? '')), [selector, text?.source ?? ''])) return
    const before = await page.evaluateHandle(() => document.activeElement)
    await page.keyboard.press('Tab')
    // Firefox tabs out of the page after its last element instead of wrapping: start again from the top
    if (await page.evaluate((b) => document.activeElement === b, before)) await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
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
  await tabTo(page, 'input[placeholder="Pick any name"]', 'the name box')
  await focusShows(page, 'the name box')
  await page.keyboard.type(name)
  await page.keyboard.press('Enter')
  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible()

  // a deck, then the table: the deck button, Duel, Create table
  await expect(page.getByLabel('Game type').locator('option')).not.toHaveCount(0)
  await tabTo(page, 'button', 'the Duel tile', 120, /^Duel/)
  await page.keyboard.press('Enter')
  await tabTo(page, 'button', 'the Mono red deck button', 120, /Load: Mono red/)
  await page.keyboard.press('Enter')
  await tabTo(page, '[data-testid=create-table]', 'the Play button', 120)
  await focusShows(page, 'the Play button')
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
      // who starts: the player's own panel; or a card to discard, when no land came down
      await tabTo(page, '.seat.mine [data-testid=player-target], .hand .card-tile.hl-target', 'my player panel or a card to discard', 200)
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
        // the pass key works from anywhere that is not a text box or a card (a played card hands its focus to the next one)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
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
  await tabTo(page, '[data-testid=confirm-yes]', 'Concede in the confirm', 10)
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
})

/** a 1×1 red PNG */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64')

test('pick a printing, pick token art, upload a picture and delete it with the keyboard only', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  // the deck is set up with the mouse, the steps under test use Tab and Enter only
  await login(page, uniqueName('keyart'))
  await page.getByTestId('open-editor').click()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n20 Mountain')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await expect(page.getByTestId('deck-tokens')).toBeVisible()
  await page.locator('body').click({ position: { x: 1, y: 1 } })

  // a printing of a card in the deck
  await tabTo(page, '[data-testid=deck-deck] .prints-chip', 'a printings button in the deck', 300)
  await focusShows(page, 'the printings badge')
  await page.keyboard.press('Enter')
  const picker = page.getByTestId('print-picker')
  await expect(picker).toBeVisible()
  await tabTo(page, '[data-testid=print-picker] .print:not(.current)', 'another printing')
  await focusShows(page, 'a printing')
  const chosen = await page.evaluate(() => document.activeElement?.getAttribute('data-print'))
  await page.keyboard.press('Enter')
  await expect(picker).toBeHidden()
  await expect(page.locator(`[data-testid=deck-deck] [data-print="${chosen}"], [data-testid=deck-deck] .dpile-card`).first()).toBeVisible()

  // token art: upload one, pick it, then delete it in the Token art window
  await tabTo(page, '[data-testid=deck-tokens] button', "the Goblin token's art button", 300, /^Pick art$/)
  await page.keyboard.press('Enter')
  const tokens = page.getByTestId('token-picker')
  await expect(tokens).toBeVisible()
  await tabTo(page, '[data-testid=token-picker] .token-upload', 'the upload button')
  await focusShows(page, 'the upload button')
  // Playwright turns on its file chooser catch as the wait starts, and a key pressed at once can beat it: press again
  let chooser = null
  for (let i = 0; i < 3 && !chooser; i++) {
    const waiting = page.waitForEvent('filechooser', { timeout: 4_000 }).catch(() => null)
    await page.keyboard.press('Enter')
    chooser = await waiting
  }
  await chooser!.setFiles({ name: 'goblin.png', mimeType: 'image/png', buffer: PNG })
  await expect(tokens.getByTestId('token-art-mine').locator('.print')).toHaveCount(1)
  await tabTo(page, '[data-testid=token-art-mine] .print', 'the uploaded picture')
  await page.keyboard.press('Enter')
  await expect(tokens).toBeHidden()
  await expect(page.getByTestId('deck-tokens').locator('img[src^="/token-art/"]')).toBeVisible()

  await tabTo(page, 'button.ed-menu', 'the Tools menu', 300, /^Tools/)
  await page.keyboard.press('Enter')
  await tabTo(page, '[role=menuitem]', 'Token art in the Tools menu', 20, /^Token art$/)
  await page.keyboard.press('Enter')
  const all = page.getByTestId('my-token-art')
  await expect(all).toContainText('Your token art (1/20)')
  await tabTo(page, '[data-testid=my-token-art] button', 'Delete', 60, /Delete/)
  await focusShows(page, 'Delete')
  await page.keyboard.press('Enter')
  await tabTo(page, '[data-testid=confirm-yes]', 'Delete in the confirm', 10)
  await page.keyboard.press('Enter')
  await expect(all).toContainText('Your token art (0/20)')
})

test('the first-time setup can be walked through with the keyboard only', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('xmage.setupDone'))
  await login(page, uniqueName('kset'))
  const dialog = page.getByTestId('first-setup')
  await expect(dialog).toBeVisible()
  for (let i = 0; i < 9; i++) {
    await tabTo(page, '[data-testid=setup-next]', 'the Next button')
    await focusShows(page, 'the Next button')
    await page.keyboard.press('Enter')
  }
  await expect(dialog).toHaveCount(0)
})

test('Peek and rise: Tab onto a hand card raises the hand, Escape lowers it', async ({ page }) => {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, handView: 'open' } }))
  })
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('hand').locator('.card-tile').first()).toBeVisible()
  await tabTo(page, '[data-testid=hand] .card-tile, [data-testid=hand] .card-tile *', 'a hand card', 200)
  await focusShows(page, 'a hand card')
  await expect(page.locator('.hand.open')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.hand.open')).toHaveCount(0)
})

test('a letter moved to another key works there and not on its old one, and goes back', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.keyboard.press('?')
  await page.getByTestId('key-l').click()
  await page.keyboard.press('h')
  await expect(page.getByTestId('shortcuts')).toContainText('H turns the 3D table')
  await page.getByTestId('key-l').click()
  await page.keyboard.press('q')
  await expect(page.getByTestId('key-l')).toHaveText('Q')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('shortcuts')).toHaveCount(0)
  await page.keyboard.press('l')
  await expect(page.getByTestId('side-tab-log')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('q')
  await expect(page.getByTestId('side-tab-chat')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('?')
  await page.getByTestId('keys-reset').click()
  await expect(page.getByTestId('key-l')).toHaveText('L')
})
