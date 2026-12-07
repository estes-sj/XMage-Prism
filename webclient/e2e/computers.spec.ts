import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Commander brackets for the computers' decks, each computer's own settings and saved presets.
test.describe.configure({ timeout: 180_000 })

test('my deck shows its bracket, and a precon for the computer at bracket 4 is one', async ({ page }) => {
  await login(page, uniqueName('brk'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await expect(page.getByTestId('deck-bracket')).toContainText('Bracket')
  await page.getByLabel('The computer plays').selectOption('precon')
  await page.getByLabel('Computer bracket').selectOption('4')
  await page.getByRole('button', { name: 'Look at the deck first' }).click()
  await expect(page.getByTestId('ai-deck')).toContainText('bracket 4–5', { timeout: 60_000 })
})

test('two computers with their own brackets', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('each'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByRole('button', { name: 'Commander Free For All', exact: true }).click()
  await page.getByLabel('Opponents', { exact: true }).selectOption('c2')
  await page.getByTestId('each-computer').click()
  const rows = page.getByTestId('bot-row')
  await expect(rows).toHaveCount(2)
  await page.getByLabel('Computer 1 bracket').selectOption('2')
  await page.getByLabel('Computer 2 bracket').selectOption('4')
  await page.getByLabel('Computer 2 colours, none for any').getByRole('button', { name: 'Blue' }).click()
  await rows.nth(0).getByRole('button', { name: 'Look' }).click()
  await expect(rows.nth(0)).toContainText('bracket 1–2', { timeout: 60_000 })
  await page.getByRole('button', { name: 'Close' }).click()
  await rows.nth(1).getByRole('button', { name: 'Look' }).click()
  await expect(rows.nth(1)).toContainText('bracket 4–5', { timeout: 60_000 })
  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  await expect(page.locator('.seat.theirs')).toHaveCount(2)
})

test('a built-in preset fills the form, and a saved one comes back after a reload', async ({ page }) => {
  const name = uniqueName('pre')
  await login(page, name)
  await page.getByLabel('Preset').selectOption({ label: 'Upgraded pod (bracket 3)' })
  await expect(page.getByLabel('Opponents', { exact: true })).toHaveValue('c3')
  await expect(page.getByLabel('Computer bracket')).toHaveValue('3')
  await expect(page.getByLabel('The computer plays')).toHaveValue('precon')
  // each computer its own skill, then saved under a name
  await page.getByTestId('each-computer').click()
  await page.getByLabel('Computer 3 skill').selectOption('5')
  await page.getByRole('button', { name: 'Save as preset…' }).click()
  await page.getByLabel('Preset name').fill('My pod')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  // a name that is not registered keeps its presets in the browser
  await page.reload()
  await login(page, name)
  await page.getByLabel('Preset').selectOption({ label: 'My pod' })
  await expect(page.getByTestId('bot-row')).toHaveCount(3)
  await expect(page.getByLabel('Computer 3 skill')).toHaveValue('5')
  await expect(page.getByLabel('Computer 1 bracket')).toHaveValue('3')
})

for (const kind of ['precon', 'random'] as const) {
  test(`a ${kind} deck for the computer at each bracket from 1 to 5 is of that bracket`, async ({ page }) => {
    test.setTimeout(400_000)
    await login(page, uniqueName('b15'))
    await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
    await page.getByLabel('The computer plays').selectOption(kind)
    for (const [bracket, label] of [[1, '1–2'], [2, '1–2'], [3, '3'], [4, '4–5'], [5, '4–5']] as const) {
      await page.getByLabel('Computer bracket').selectOption(String(bracket))
      await page.getByRole('button', { name: 'Look at the deck first' }).click()
      await expect(page.getByTestId('ai-deck'), `bracket ${bracket}`).toContainText(`bracket ${label}`, { timeout: 60_000 })
    }
  })
}

test("Match my deck gives the computer a deck of my deck's bracket, also when looked at first", async ({ page }) => {
  await login(page, uniqueName('mtc'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  const mine = ((await page.getByTestId('deck-bracket').textContent()) ?? '').match(/1–2|3|4–5/)?.[0]
  expect(mine).toBeTruthy()
  await page.getByLabel('The computer plays').selectOption('precon')
  await page.getByLabel('Computer bracket').selectOption('-1')
  await page.getByRole('button', { name: 'Look at the deck first' }).click()
  await expect(page.getByTestId('ai-deck')).toContainText(`bracket ${mine}`, { timeout: 60_000 })
})

test('computers get made-up names and an AI tag in the game', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('nam'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Free For All', exact: true }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  const names = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.filter((p: any) => !p.you).map((p: any) => p.name))
  expect(names.length).toBeGreaterThan(1)
  expect(new Set(names).size).toBe(names.length)
  for (const n of names) expect(n).not.toMatch(/^Computer/)
  await expect(page.locator('.seat.theirs').first()).toContainText('AI')
})
