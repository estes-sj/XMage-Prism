import AxeBuilder from '@axe-core/playwright'
import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, uniqueName } from './helpers'

// Every question is our own dialog: the browser's confirm and prompt show nothing in a desktop shell or a tab that
// blocks them, and answer no. A native dialog here fails the test.
function noNativeDialogs(page: Page) {
  const seen: string[] = []
  page.on('dialog', (d) => (seen.push(`${d.type()}: ${d.message()}`), void d.dismiss()))
  return () => expect(seen, 'native dialogs').toEqual([])
}

const dialog = (page: Page) => page.getByTestId('confirm-dialog')

/** no serious accessibility problem in the open dialog */
async function scanDialog(page: Page) {
  const result = await new AxeBuilder({ page }).include('[data-testid=confirm-dialog]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
}

test('conceding asks in our own dialog, Keep playing and Escape keep the game going', async ({ page }) => {
  const done = noNativeDialogs(page)
  await login(page, uniqueName('ask'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  for (const [item, title] of [
    ['concede', 'Concede this game?'],
    ['concede-match', 'Concede the match?'],
  ] as const) {
    await page.getByTestId('game-menu-button').click()
    await page.getByTestId(item).click()
    await expect(dialog(page)).toContainText(title)
    await expect(dialog(page).getByRole('button', { name: 'Keep playing' })).toBeVisible()
    await scanDialog(page)
    await dialog(page).getByRole('button', { name: 'Keep playing' }).click()
    await expect(dialog(page)).toHaveCount(0)
    // Escape is the same as Keep playing
    await page.getByTestId('game-menu-button').click()
    await page.getByTestId(item).click()
    await expect(dialog(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toHaveCount(0)
  }
  await expect(page.getByTestId('game-over')).toHaveCount(0)
  await expect(page.getByTestId('board')).toBeVisible()

  await page.getByTestId('game-menu-button').click()
  await page.getByTestId('concede').click()
  await dialog(page).getByTestId('confirm-yes').click()
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
  done()
})

test('leaving the deck editor with changes asks first: keep editing, leave, or save and leave', async ({ page }) => {
  // the editor's bar shows all four lobby pages from 1361 px
  await page.setViewportSize({ width: 1440, height: 860 })
  const done = noNativeDialogs(page)
  await login(page, uniqueName('ask'))
  const open = async () => {
    await page.getByTestId('open-editor').click()
    await expect(page.getByTestId('deck-editor')).toBeVisible()
    await page.getByLabel('Search cards').fill('Lightning Bolt')
    const bolt = page.locator('.result', { has: page.locator('[data-name="Lightning Bolt"]') }).first()
    await bolt.dblclick()
    await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
  }
  const back = () => page.locator('.deck-editor .ed-nav').getByRole('button', { name: 'Play', exact: true }).click()

  // without changes Back just goes
  await page.getByTestId('open-editor').click()
  await back()
  await expect(page.getByTestId('deck-editor')).toHaveCount(0)
  await expect(dialog(page)).toHaveCount(0)

  await open()
  await back()
  await expect(dialog(page)).toContainText('Leave the deck editor?')
  await expect(dialog(page)).toContainText('changes that are not saved')
  await expect(dialog(page).getByRole('button')).toContainText(['Keep editing', 'Leave without saving', 'Save and leave'])
  await scanDialog(page)
  // Escape and Keep editing stay, with the card still there
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await back()
  await dialog(page).getByRole('button', { name: 'Keep editing' }).click()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
  // Leave without saving goes, and nothing is saved
  await back()
  await dialog(page).getByRole('button', { name: 'Leave without saving' }).click()
  await expect(page.getByTestId('deck-editor')).toHaveCount(0)
  await expect(page.locator('.saved-deck')).toHaveCount(0)

  // Save and leave asks for a name in our own text field, then saves it
  await open()
  await back()
  await dialog(page).getByRole('button', { name: 'Save and leave' }).click()
  await expect(dialog(page)).toContainText('Give the deck a name.')
  await expect(page.getByTestId('confirm-input')).toBeFocused()
  await scanDialog(page)
  await page.getByTestId('confirm-input').fill('One bolt')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('deck-editor')).toHaveCount(0)
  const saved = page.locator('.saved-deck', { hasText: 'One bolt' })
  await expect(saved).toContainText('1 cards')

  // deleting it asks too: Cancel keeps it, Delete removes it
  await saved.getByRole('button', { name: 'Delete' }).click()
  await expect(dialog(page)).toContainText('Delete the saved deck “One bolt”?')
  await dialog(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(saved).toBeVisible()
  await saved.getByRole('button', { name: 'Delete' }).click()
  await dialog(page).getByTestId('confirm-yes').click()
  await expect(saved).toHaveCount(0)
  done()

  // the logo leads to the lobby too, and asks the same when there is something to lose
  const logo = page.locator('.deck-editor a.brand')
  await page.getByTestId('open-editor').click()
  await page.getByLabel('Deck name').fill('Logo')
  await logo.click()
  await expect(dialog(page)).toContainText('Leave the deck editor?')
  await dialog(page).getByRole('button', { name: 'Leave without saving' }).click()
  await expect(page.locator('.lobby.page-play')).toBeVisible()
  await page.getByTestId('open-editor').click()
  await logo.click()
  await expect(page.locator('.lobby.page-play')).toBeVisible()
})
