import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// A commander table can allow only some brackets: the creator's deck is checked, and the table list shows the rule.
test('a table that leaves my bracket out is refused, and one that allows it shows its name and rule to others', async ({ browser }) => {
  test.setTimeout(180_000)
  const [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()))
  const names = [uniqueName('brkA'), uniqueName('brkB')]
  await login(a, names[0])
  await a.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  const mine = ((await a.getByTestId('deck-bracket').textContent()) ?? '').match(/1–2|3|4–5/)?.[0]
  expect(mine).toBeTruthy()
  const other = mine === '1–2' ? '4–5' : '1–2'

  await a.getByTestId('table-options').locator('summary').click()
  const rule = a.getByTestId('bracket-rule')
  await rule.getByRole('button', { name: other, exact: true }).click()
  await expect(rule).toContainText(`Only decks of bracket ${other} may join`)
  await a.getByTestId('create-table').click()
  await expect(a.getByTestId('create-problem')).toContainText(`Your deck is bracket ${mine}`, { timeout: 30_000 })

  await rule.getByRole('button', { name: other, exact: true }).click()
  await expect(rule).toContainText('Decks of any bracket may join')
  await rule.getByRole('button', { name: mine!, exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('seats').getByLabel('Open seats').fill('1')
  await a.getByTestId('table-name').fill('Goblins only, no shit')
  await a.getByTestId('create-table').click()

  await login(b, names[1])
  await expect(b.getByTestId('table-row').filter({ hasText: names[0] }).filter({ hasText: /Goblins only, no \*+/ })).toContainText(`Bracket ${mine}`, { timeout: 30_000 })

  // the pencil on the waiting table changes the name for everyone; only its owner has it
  const card = a.getByTestId('waiting-card')
  await card.getByTestId('rename-table').click()
  await a.getByTestId('confirm-input').fill('Dragons welcome')
  await a.getByTestId('confirm-yes').click()
  await expect(card.getByRole('heading', { name: /Dragons welcome/ })).toBeVisible()
  await expect(b.getByTestId('table-row').filter({ hasText: names[0] }).filter({ hasText: 'Dragons welcome' })).toBeVisible({ timeout: 30_000 })
  await expect(b.getByTestId('rename-table')).toHaveCount(0)
})
