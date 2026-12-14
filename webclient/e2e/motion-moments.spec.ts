import { expect, test, type Page } from './test'
import { gameState, myCard, startCheatGame, storeCall } from './cheats'

// Moments with motion in a real game against the computer: dragging a land from the hand plays it untapped, its mana
// flies into the pool, and leaving the finished game counts a new replay on the lobby's Replays.
test.describe.configure({ timeout: 300_000 })

async function motionOn(page: Page) {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1 } }))
  })
}

test('a land dragged onto the battlefield enters untapped, its mana flies to the pool, and the finished game counts on Replays', async ({ page }) => {
  await motionOn(page)
  await startCheatGame(page)

  // the drag lights the battlefield, the drop plays the land as a click would
  const before = (await myCard(page, 'battlefield', 'Mountain').count()) ? 1 : 0
  await myCard(page, 'hand', 'Mountain').dragTo(page.locator('.seat.mine .battlefield'))
  await expect(page.locator('.seat.mine .battlefield .card-tile[data-name="Mountain"]')).toHaveCount(before + 1, { timeout: 20_000 })
  await expect(page.locator('.seat.mine .battlefield')).not.toHaveClass(/drop-here/)
  await expect(page.locator('.hand-ghost')).toHaveCount(0, { timeout: 5_000 })
  const me = async () => (await gameState(page)).players.find((p: { you: boolean }) => p.you)
  expect((await me()).battlefield.filter((c: { name: string; permanent: { tapped: boolean } }) => c.name === 'Mountain').every((c: { permanent: { tapped: boolean } }) => !c.permanent.tapped)).toBe(true)

  // tapped for mana: a red pip rises and lands in the pool pill
  await myCard(page, 'battlefield', 'Mountain').dispatchEvent('click')
  await expect(page.locator('.mana-pip').first()).toBeAttached({ timeout: 20_000 })
  await expect(page.locator('.seat.mine .pool-btn[data-sym="R"] b')).toHaveText('1')
  await expect(page.locator('.mana-pip')).toHaveCount(0, { timeout: 5_000 })

  // the finished game folds into Replays, counted until Replays is opened
  await storeCall(page, 'playerAction', 'CONCEDE')
  await page.getByTestId('back-to-lobby').click({ timeout: 60_000 })
  await expect(page.getByTestId('nav-replays').locator('.nb')).toHaveText(/^1/)
  await expect(page.locator('.end-ghost')).toHaveCount(0, { timeout: 5_000 })
  await page.getByTestId('nav-replays').click()
  await expect(page.getByTestId('nav-replays').locator('.nb')).toHaveCount(0)
})
