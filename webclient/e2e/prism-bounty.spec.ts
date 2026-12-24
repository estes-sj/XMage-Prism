import { existsSync } from 'node:fs'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'
import { atMyAttack, cheat, cheatsEnabled, gameState, myCard, passUntil, payAndResolve, player, snapshot, theirCard } from './cheats'

const ship = 'H.M.S. Bounty, Unlikely Timeship'
test.skip(!existsSync('../patches/cards/hms-bounty-unlikely-timeship/card.json'), 'Bounty retired upstream')
test.skip(!cheatsEnabled, 'requires a private test server with the prism-bounty fixture')
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

test('Prism category shows the Bounty', async ({ page }) => {
  await login(page, uniqueName('catalog'))
  await page.getByTestId('open-editor').click()
  await page.getByRole('button', { name: '◆ Prism cards' }).click()
  const results = page.getByTestId('card-browser')
  await expect(results.locator(`[data-name="${ship}"] .prism-badge`)).toBeVisible({ timeout: 20000 })
  await expect(results.locator('.result:not(:has(.prism-badge))')).toHaveCount(0)
})

test('Bounty stations and grants a single extra turn in a two-player duel', async ({ browser }) => {
  const [a, b] = await Promise.all([browser.newPage(), browser.newPage()])
  const names = [uniqueName('whale'), uniqueName('whale')]
  for (const [i, page] of [a, b].entries()) {
    page.on('dialog', d => void d.accept())
    page.setDefaultTimeout(15000)
    await login(page, names[i])
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
  }
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: names[0] }).getByRole('button', { name: 'Join' }).click()
  await a.getByRole('button', { name: /^Start the game/ }).click()
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30000 })
  const both = (stop: () => Promise<boolean>) => Promise.all([
    passUntil(a, stop, 45000), passUntil(b, stop, 45000, async () => (await player(a, true))?.id),
  ])
  const main = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN'
  }
  await both(main)
  await cheat(a, 'prism-bounty')
  const bounty = myCard(a, 'battlefield', ship)
  await expect(theirCard(b, ship).locator('.prism-badge')).toBeAttached()
  await both(main)
  await bounty.dispatchEvent('click')
  await expect.poll(async () => (await snapshot(a)).type).toMatch(/GAME_TARGET|GAME_CHOOSE_ABILITY/)
  if ((await snapshot(a)).type === 'GAME_CHOOSE_ABILITY') {
    const dialog = a.getByTestId('ability-dialog')
    await dialog.locator('.choice-list button', { hasText: /station/i }).first().click()
    await expect.poll(async () => (await snapshot(a)).type).toBe('GAME_TARGET')
  }
  await myCard(a, 'battlefield', 'Crash of Rhinos').dispatchEvent('click')
  const ready = async () => (await player(b, false)).battlefield.some((c: any) => c.name === ship && c.power === '3' && c.toughness === '4')
  await Promise.all([payAndResolve(a, ready), passUntil(b, ready, 30000)])
  for (const life of [17, 14]) {
    await both(() => atMyAttack(a))
    const turn = (await gameState(a)).turn
    const hand = (await gameState(a)).hand.length
    await bounty.dispatchEvent('click')
    await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
    await both(async () => (await gameState(a)).step === 'POSTCOMBAT_MAIN')
    expect((await player(b, true)).life).toBe(life)
    expect((await gameState(a)).hand.length).toBe(hand + 1)
    await both(async () => (await gameState(a)).turn > turn)
    expect((await snapshot(a)).mine).toBe(life === 17)
    console.log({ turn, life, hand, nextTurn: (await gameState(a)).turn, extraTurn: (await snapshot(a)).mine })
  }
  await a.close()
  await b.close()
})
