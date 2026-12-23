import { expect, test } from './test'
import { login, playUntil, uniqueName, concede } from './helpers'

const COMMANDER_DECK = 'Variant Magic - Commander'

test('two players play a Commander duel, with an attack and commander damage', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  a.on('dialog', (d) => void d.accept())

  const na = uniqueName('cmdrA')
  await login(a, na)
  await login(b, uniqueName('cmdrB'))

  // both load a 100-card Commander deck and the server accepts it
  for (const page of [a, b]) {
    await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
    await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
    await page.getByRole('button', { name: 'Check deck' }).click()
    await expect(page.locator('.preview')).toContainText('valid for Commander')
    await expect(page.locator('.preview')).toContainText('99 main · 1 sideboard')
  }

  // A opens a table for a second human, B finds it and joins, A starts
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  // A's table by name: an earlier spec's table can still be waiting in the list
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await expect(b.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // each player starts with their commander in the command zone
  await expect(a.locator('.seat.mine .command-zone [data-name="Krenko, Mob Boss"]')).toBeVisible({ timeout: 30_000 })
  await expect(b.locator('.seat.mine .command-zone [data-name="Krenko, Mob Boss"]')).toBeVisible()

  // play until both commanders have been cast and resolved: each left the command zone and sits on its owner's battlefield
  const onBattlefield = async (page: typeof a) =>
    (await page.locator('.seat.mine .battlefield [data-name="Krenko, Mob Boss"]').count()) > 0
  await playUntil([a, b], async () => (await onBattlefield(a)) && (await onBattlefield(b)), 220_000)
  await expect(a.locator('.seat.mine .command-zone')).toHaveCount(0)
  await expect(b.locator('.seat.mine .command-zone')).toHaveCount(0)

  // A attacks with its commander. B does not block, so B takes 3 commander damage and both players see it tracked
  await playUntil([a, b], async () => (await b.locator('.seat.mine .cmdr-damage').count()) > 0, 220_000, a)
  await expect(b.locator('.seat.mine .cmdr-damage')).toContainText('Krenko, Mob Boss: 3/21')
  await expect(a.locator('.seat.theirs .cmdr-damage')).toContainText('Krenko, Mob Boss: 3/21')
  await expect(b.locator('.seat.mine [data-testid=life]')).toHaveText('37')

  // A concedes, B sees the win
  await concede(a)
  await expect(a.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
  await expect(b.getByTestId('game-over')).toContainText('You won', { timeout: 30_000 })
})
