import { expect, test } from './test'
import { login, playUntil, uniqueName, concede } from './helpers'

test('three people play a free for all: every seat shows, the game goes on after one concedes, and the last one wins', async ({ browser }) => {
  test.setTimeout(400_000)
  const pages = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).newPage()))
  const [a, b, c] = pages
  const names = [uniqueName('ffaA'), uniqueName('ffaB'), uniqueName('ffaC')]
  for (const [i, p] of pages.entries()) {
    p.on('dialog', (d) => void d.accept())
    await login(p, names[i])
    await p.getByRole('button', { name: /Load: Mono red/ }).click()
  }

  // A opens a free for all with two open seats
  const types = await a.getByLabel('Game type').locator('option').allTextContents()
  const ffa = types.find((t) => /free for all/i.test(t) && !/commander/i.test(t))
  expect(ffa, `a free for all game type in ${types.join(', ')}`).toBeTruthy()
  await a.getByLabel('Game type').selectOption(ffa!)
  await a.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('seats').getByLabel('Open seats').fill('2')
  await a.getByTestId('create-table').click()
  for (const p of [b, c]) await p.getByTestId('table-row').filter({ hasText: names[0] }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  for (const p of pages) await expect(p.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // each player sees itself and two opponents
  for (const p of pages) {
    await expect(p.locator('.seat.mine')).toHaveCount(1)
    await expect(p.locator('.seat.theirs')).toHaveCount(2)
  }

  // play a round so every player has had a turn
  await playUntil(pages, async () => Number(((await a.getByTestId('turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0) >= 4, 240_000)

  // A concedes: B and C play on
  await concede(a)
  // the engine takes A out of the game the next time it runs, so B and C keep playing meanwhile
  await playUntil([b, c], async () => (await a.getByTestId('game-over').count()) > 0, 90_000)
  await expect(a.getByTestId('game-over')).toContainText('You lost')
  await expect(b.getByTestId('game-over')).toHaveCount(0)
  await expect(c.getByTestId('game-over')).toHaveCount(0)
  await expect(b.locator('.seat.theirs').filter({ hasText: names[0] })).toBeVisible()

  // B concedes: C wins
  await playUntil([b, c], async () => (await b.getByTestId('game-menu-button').isVisible()) && (await b.locator('.prompt[data-prompt]').count()) > 0, 60_000).catch(() => undefined)
  await concede(b)
  // two were left, so C has really won
  await expect(b.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
  await expect(c.getByTestId('game-over')).toContainText('You won', { timeout: 30_000 })
})
