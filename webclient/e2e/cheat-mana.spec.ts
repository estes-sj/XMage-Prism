import { expect, test } from './test'
import { cheatsEnabled, gameState, myCard, seed } from './cheats'

// Restricted mana on a seeded board from docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-mana
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })

test('mana that can only pay for artifacts shows as restricted in the pool, with its rule', async ({ page }) => {
  await seed(page, 'restricted-mana')
  await myCard(page, 'battlefield', "Mishra's Workshop").dispatchEvent('click')
  await expect.poll(async () => (await gameState(page)).players.find((p: { you: boolean }) => p.you).mana.colorless, { timeout: 20_000 }).toBe(3)
  await expect(page.locator('.seat.mine .pool-btn.restricted')).toHaveCount(1)
  await expect(page.locator('.seat.mine [data-testid=restricted-mana]')).toContainText('artifact')
})
