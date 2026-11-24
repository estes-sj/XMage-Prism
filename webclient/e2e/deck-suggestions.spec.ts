import { expect, test } from './test'
import { login, uniqueName } from './helpers'

test('cards XMage does not have are offered stand-ins in the deck editor', async ({ page }) => {
  await login(page, uniqueName('sug'))
  await page.getByPlaceholder(/Paste a decklist/).fill('20 Mountain\n4 Lightnig Bolt\n1 Zzyzx Quite Made Up Card')
  await page.getByRole('button', { name: 'Check deck' }).click()
  await page.getByTestId('see-suggestions').click()
  const rows = page.getByTestId('missing-row')
  await expect(rows).toHaveCount(2)
  // a misspelt name is answered with the right one, without asking the model
  const bolt = rows.filter({ hasText: 'Lightning Bolt' })
  await expect(bolt).toContainText('XMage has it under its right name', { timeout: 20_000 })
  await bolt.getByRole('button', { name: 'Replace Lightnig Bolt with Lightning Bolt' }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Scryfall does not know this card either', { timeout: 20_000 })
  await expect(page.getByTestId('deck-deck')).toContainText('(24)')
  await rows.first().getByRole('button', { name: 'Dismiss' }).click()
  await expect(page.getByTestId('missing-cards')).toHaveCount(0)
})

test('a card too new for XMage gets stand-ins that XMage has', async ({ page }) => {
  test.skip(!process.env.SUGGEST_CARD, 'asks the model, run with SUGGEST_CARD=<a card XMage lacks>')
  await login(page, uniqueName('sugai'))
  await page.getByPlaceholder(/Paste a decklist/).fill(`20 Mountain\n4 ${process.env.SUGGEST_CARD}`)
  await page.getByRole('button', { name: 'Check deck' }).click()
  await page.getByTestId('see-suggestions').click()
  const suggestions = page.getByTestId('suggestion')
  await expect(suggestions.first()).toBeVisible({ timeout: 30_000 })
  expect(await suggestions.count()).toBeLessThanOrEqual(3)
  await suggestions.first().getByRole('button', { name: /^Replace / }).click()
  await expect(page.getByTestId('deck-deck')).toContainText('(24)')
})
