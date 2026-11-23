import { expect, test } from './test'
import { cheatsEnabled, gameState, myCard, payAndResolve, seed, snapshot } from './cheats'

// Rooms and a copy of a commander, each on a seeded board from docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-rooms
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const mine = async (page: Parameters<typeof gameState>[0]) => (await gameState(page)).players.find((p: { you: boolean }) => p.you)

test('a Room cast as one half enters with that door unlocked, and the other door unlocks later', async ({ page }) => {
  await seed(page, 'room-doors')
  const room = async () => ((await mine(page)).battlefield as { id: string; name: string }[]).find((c) => !/Island/.test(c.name))
  await myCard(page, 'hand', 'Bottomless Pool // Locker Room').dispatchEvent('click')
  // the computer thinks ahead while the spell is on the stack, which used to wipe out which half was cast
  await payAndResolve(page, async () => !!(await room()) && (await gameState(page)).stack.length === 0, 60_000, async (s) => {
    if (s.type !== 'GAME_CHOOSE_ABILITY') return false
    await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: 'Bottomless Pool' }).first().click()
    return true
  })
  await expect.poll(async () => (await room())?.name).toBe('Bottomless Pool')
  await expect(page.getByTestId('log')).toContainText('unlocked the left door')

  const id = (await room())!.id
  await page.locator(`.seat.mine .battlefield [data-card-id="${id}"]`).dispatchEvent('click')
  await payAndResolve(page, async () => (await room())?.name === 'Bottomless Pool // Locker Room' && (await gameState(page)).stack.length === 0, 60_000, async (s) => {
    if (s.type !== 'GAME_CHOOSE_ABILITY') return false
    await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /right half/i }).first().click()
    return true
  })
  await expect(page.getByTestId('log')).toContainText('unlocked the right door')
})

test('a token copy of my commander shows up, and the legend rule asks which one to keep', async ({ page }) => {
  await seed(page, 'commander-copy', true)
  const nivs = async () => ((await mine(page)).battlefield as { id: string; name: string; token: boolean }[]).filter((c) => c.name === 'Niv-Mizzet, Visionary')
  await page.locator('.seat.mine .command-zone .card-tile[data-name="Niv-Mizzet, Visionary"]').first().dispatchEvent('click')
  await payAndResolve(page, async () => (await nivs()).length === 1 && (await gameState(page)).stack.length === 0, 60_000)
  await myCard(page, 'hand', 'Quasiduplicate').dispatchEvent('click')
  // Niv-Mizzet is the only creature, so the spell targets it by itself
  await payAndResolve(page, async () => (await snapshot(page)).message.includes('to keep (Legendary Rule)'), 60_000)
  expect((await nivs()).map((c) => c.token).sort()).toEqual([false, true])
  await expect(page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name="Niv-Mizzet, Visionary"]')).toHaveCount(2)
  const token = (await nivs()).find((c) => c.token)!
  await page.locator(`.seat.mine .battlefield [data-card-id="${token.id}"]`).dispatchEvent('click')
  // the original leaves: my commander goes back to the command zone when asked
  await payAndResolve(page, async () => (await nivs()).length === 1 && (await mine(page)).command.some((c: { name: string }) => c.name === 'Niv-Mizzet, Visionary'), 60_000, async (s) => {
    if (s.type !== 'GAME_ASK' && s.type !== 'GAME_CHOOSE_CHOICE') return false
    await page.getByTestId('ask-left').click().catch(() => undefined)
    return true
  })
  expect((await nivs())[0].token).toBe(true)
})
