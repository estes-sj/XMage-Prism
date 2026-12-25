import { expect, test } from './test'
import { cheatsEnabled, myCard, seed, snapshot } from './cheats'

test.skip(!cheatsEnabled, 'needs the test-mode server, set CHEATS=1')

test('with mana floating in my main phase, a hand card still answers a click', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 't8b-reasons')
  const land = await page.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState()
    return s.game.state.players.find((p: any) => p.you).battlefield.find((c: any) => c.types.includes('Land') && !c.permanent.tapped).id as string
  })
  await page.locator(`.seat.mine .battlefield [data-card-id="${land}"]`).dispatchEvent('click')
  await expect(page.locator('.seat.mine .pool-btn.has').first()).toBeVisible()
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  // real clicks: one card that cannot be played, then one that can
  await myCard(page, 'hand', 'Craterhoof Behemoth').click()
  await expect(page.getByTestId('prompt-hint').first()).toContainText('Craterhoof Behemoth costs')
  await page.mouse.move(1, 1)
  await myCard(page, 'hand', "Kolaghan's Command").click()
  await expect(page.getByTestId('ability-dialog')).toBeVisible({ timeout: 15_000 })
})
