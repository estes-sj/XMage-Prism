import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Checks for the release review findings, one test or more per ID.

async function registerUntilCode(page: Page) {
  await page.goto('/')
  await page.getByPlaceholder(/letters, digits/).fill(uniqueName('rc'))
  await page.getByPlaceholder('at least 8 characters').or(page.getByPlaceholder('only if the name is registered')).fill('password123')
  await page.getByLabel('Register this name with that password').check()
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByTestId('recovery-code')).toBeVisible()
}

test('A3: a refused copy of the recovery code says so, selects the code and leaves "I saved it" unchecked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copy')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
  const selected = await page.evaluate(() => window.getSelection()?.toString().trim())
  expect(selected).toBe((await page.getByTestId('recovery-code-value').textContent())!.trim())
})

test('A3: without a clipboard the copy fails the same way', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
})

test('A3: a successful copy says Copied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copied')
  await expect(page.getByTestId('recovery-copy-status')).toHaveText('')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
})

async function openEditor(page: Page) {
  await login(page, uniqueName('d1'))
  await page.getByTestId('open-editor').click()
  await expect(page.locator('[data-testid=card-browser] .result').first()).toBeVisible()
  await page.getByLabel('Search cards').fill('Lightning Bolt')
}

test('D1: a double-click on an add button adds exactly two, in both views, and the count shows beside it', async ({ page }) => {
  await openEditor(page)
  const bolt = page.locator('.result', { has: page.locator('[data-name="Lightning Bolt"]') }).first()
  await bolt.getByRole('button', { name: /Deck/ }).dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
  await bolt.getByRole('button', { name: /Side/ }).dblclick()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (2)')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
  await expect(bolt.locator('.in-deck')).toContainText('2 in the deck, 2 in the sideboard')
  // bare art still adds one
  await bolt.locator('[data-name="Lightning Bolt"]').dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (3)')
  await page.getByTitle('Show the cards as a list').click()
  const row = page.locator('.row-line', { hasText: 'Lightning Bolt' }).first()
  await row.locator('button.small').first().dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (5)')
  await row.locator('button.small').nth(1).dblclick()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (4)')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (5)')
})

test('D3: each add button names its card, and keyboard focus previews that card', async ({ page }) => {
  await openEditor(page)
  const deckButton = page.getByRole('button', { name: 'Deck: add Lightning Bolt' }).first()
  await expect(deckButton).toBeAttached()
  await expect(page.getByRole('button', { name: 'Side: add Lightning Bolt to the sideboard' }).first()).toBeAttached()
  await deckButton.focus()
  await expect(page.locator('.card-preview')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
  await page.getByTitle('Show the cards as a list').click()
  await expect(page.locator('.row-line').getByRole('button', { name: 'Deck: add Lightning Bolt' }).first()).toBeVisible()
})

test('D2: on a phone the deck is one tap away, and each pane keeps its place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openEditor(page)
  await page.getByLabel('Search cards').fill('')
  const result = page.locator('[data-testid=card-browser] .result')
  await expect(result.first()).toBeVisible()
  await page.locator('.load-more').click()
  await expect.poll(() => result.count()).toBeGreaterThan(50)
  await result.nth(30).scrollIntoViewIfNeeded()
  await result.nth(30).getByRole('button', { name: /^Deck: add/ }).click()
  await result.nth(31).getByRole('button', { name: /^Side: add/ }).click()
  const body = page.locator('.editor-body')
  const findScroll = await body.evaluate((el) => el.scrollTop)
  expect(findScroll).toBeGreaterThan(500)
  await expect(page.getByTestId('pane-main')).toContainText('1')
  await page.getByTestId('pane-main').click()
  await expect(page.getByTestId('deck-deck')).toBeInViewport()
  await expect(page.getByTestId('deck-sideboard')).toBeHidden()
  await page.getByTestId('pane-side').click()
  await expect(page.getByTestId('deck-sideboard')).toBeInViewport()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (1)')
  await page.getByTestId('pane-find').click()
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(findScroll)
  await expect(page.getByRole('button', { name: 'Use this deck' })).toBeInViewport()
  await page.setViewportSize({ width: 320, height: 640 })
  await expect(page.getByTestId('pane-side')).toBeInViewport()
})

for (const width of [320, 390, 430]) {
  test(`B3: at ${width} px all four lobby pages stay visible in the nav`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await login(page, uniqueName('b3'))
    for (const id of ['play', 'tables', 'decks', 'replays']) {
      const b = page.getByTestId(`nav-${id}`)
      await expect(b).toBeInViewport({ ratio: 1 })
      expect(await b.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    }
    // a two-digit count does not push a label out
    await page.getByTestId('nav-tables').evaluate((el) => el.insertAdjacentHTML('beforeend', '<b class="nb">12</b>'))
    await expect(page.getByTestId('nav-replays')).toBeInViewport({ ratio: 1 })
    await page.getByTestId('nav-replays').click()
    await expect(page.getByTestId('nav-replays')).toHaveAttribute('aria-current', 'page')
    await expect(page.getByTestId('settings-button')).toBeInViewport({ ratio: 1 })
  })
}

test('C1: a deck that fails the rules says why beside Play and offers the mode it fits, ignoring stale checks', async ({ page }) => {
  await login(page, uniqueName('c1'))
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).first().click()
  const list = page.getByPlaceholder(/Paste a decklist/).first()
  await list.fill('20 Mountain\n40 Lightning Bolt')
  await expect(page.getByTestId('deck-fix')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('deck-fix').getByRole('button', { name: 'Play a Duel instead' })).toBeVisible()
  // a quick switch to another list drops the old answer
  await list.fill('1 Mountain')
  await list.fill('20 Mountain\n40 Lightning Bolt')
  await page.getByTestId('deck-fix').getByRole('button', { name: 'Play a Duel instead' }).click()
  await expect(page.getByTestId('deck-fix')).toBeHidden({ timeout: 10_000 })
  await expect(page.getByTestId('create-table')).toBeEnabled()
})

test('C3: without a deck a table offers Choose deck, which loads one and returns to the same row without joining', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  const na = uniqueName('c3a')
  await login(a, na)
  await login(b, uniqueName('c3b'))
  await a.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByPlaceholder(/Paste a decklist/).first().fill('')
  const row = b.getByTestId('table-row').filter({ hasText: na })
  await expect(row.getByTestId('choose-deck-button')).toBeVisible({ timeout: 15_000 })
  await row.getByTestId('choose-deck-button').click()
  await b.getByTestId('choose-deck').getByRole('button', { name: /Mono red/ }).click()
  await expect(b.getByTestId('choose-deck')).toBeHidden()
  const join = row.getByRole('button', { name: 'Join' })
  await expect(join).toBeFocused()
  // not joined by choosing
  await expect(row).not.toContainText(/c3b/)
  await join.click()
  await expect(a.getByRole('button', { name: /Start the game/ })).toBeVisible({ timeout: 30_000 })
  await a.getByRole('button', { name: 'Remove the table' }).click()
})
