import { expect, test, type Page } from './test'
import { gameState, newCheatGame, startCheatGame, storeCall } from './cheats'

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

test('a land dragged onto the battlefield enters untapped, its mana flies to the pool, and the finished game counts on Replays', async ({ page, browserName }) => {
  await motionOn(page)
  await startCheatGame(page)
  // an opening hand may hold no land: a new game until one does
  const inHand = page.locator('.hand .card-tile[data-types*="Land"]')
  for (let i = 0; i < 3 && !(await inHand.count()); i++) await newCheatGame(page)

  // the drag lights the battlefield, the drop plays the land as a click would
  const lands = page.locator('.seat.mine .battlefield .card-tile[data-types*="Land"]')
  const before = await lands.count()
  // Playwright's own drag never ends in WebKit
  if (browserName === 'webkit') await inHand.first().click()
  else await inHand.first().dragTo(page.locator('.seat.mine .battlefield'))
  await expect(lands).toHaveCount(before + 1, { timeout: 20_000 })
  await expect(page.locator('.seat.mine .battlefield')).not.toHaveClass(/drop-here/)
  await expect(page.locator('.hand-ghost')).toHaveCount(0, { timeout: 5_000 })
  const me = async () => (await gameState(page)).players.find((p: { you: boolean }) => p.you)
  expect((await me()).battlefield.filter((c: { types: string[] }) => c.types.includes('Land')).every((c: { permanent: { tapped: boolean } }) => !c.permanent.tapped)).toBe(true)

  // tapped for mana: a red pip rises and lands in the pool pill
  await lands.first().dispatchEvent('click')
  await expect(page.locator('.mana-pip').first()).toBeAttached({ timeout: 20_000 })
  await expect(page.locator('.seat.mine .pool-btn[data-sym="R"] b')).toHaveText('1')
  await expect(page.locator('.mana-pip')).toHaveCount(0, { timeout: 5_000 })

  // the finished game folds into Replays, counted until Replays is opened
  await storeCall(page, 'playerAction', 'CONCEDE')
  await page.getByTestId('back-to-lobby').click({ timeout: 60_000 })
  await expect(page.getByTestId('nav-replays').locator('.nb')).toHaveText(/^[1-4]/) // one more for each game started again above
  await expect(page.locator('.end-ghost')).toHaveCount(0, { timeout: 5_000 })
  await page.getByTestId('nav-replays').click()
  await expect(page.getByTestId('nav-replays').locator('.nb')).toHaveCount(0)
})
