import { expect, test } from './test'
import { cheatsEnabled, gameState, myCard, names, payAndResolve, seed } from './cheats'

// Features added after plan 3 (test plan 4), each on a seeded board from docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-plan4
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

test('a modal double-faced card cast as its spell side is the back face on the stack and the front face in the graveyard', async ({ page }) => {
  await seed(page, 'mdfc-spell')
  await myCard(page, 'hand', 'Augmenter Pugilist').dispatchEvent('click')
  const onStack: { name: string; backFace?: boolean }[] = []
  await payAndResolve(page, async () => (await names(page, true, 'graveyard')).includes('Augmenter Pugilist'), 60_000, async (s) => {
    for (const c of (await gameState(page)).stack as { name: string; backFace?: boolean }[]) if (!onStack.some((x) => x.name === c.name)) onStack.push({ name: c.name, backFace: c.backFace })
    if (s.type === 'GAME_CHOOSE_ABILITY') {
      await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /Echoing Equation/ }).first().click()
      return true
    }
    if (s.type === 'GAME_TARGET') {
      // the creature to copy: one of my Bears
      await page.locator('.seat.mine .battlefield .card-tile.hl-target').first().dispatchEvent('click')
      return true
    }
    return false
  })
  // on the stack the spell is the card's back side, whose picture is the back of the card
  expect(onStack.find((c) => c.name === 'Echoing Equation'), `the stack held ${JSON.stringify(onStack)}`).toMatchObject({ backFace: true })
  // after it resolves the card is in the graveyard, where it has only its front face
  await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
  const picture = page.getByTestId('zone-viewer').locator('.card-tile[data-name="Augmenter Pugilist"] img').first()
  await expect(picture).toBeVisible()
  expect(await picture.getAttribute('src')).not.toMatch(/face%3Dback/)
})

for (const size of [{ width: 1360, height: 600 }, { width: 800, height: 500 }]) {
  test(`a Room card held up with the zoom key shows whole and centred at ${size.width}x${size.height}`, async ({ page }) => {
    await seed(page, 'room')
    await page.setViewportSize(size)
    const card = page.locator(':is(.hand, .ph-fan) .card-tile[data-name="Bottomless Pool // Locker Room"]').first()
    // near the left edge: the next card in the fan covers the rest. force: in a low window the fan takes the mouse for its cards
    await card.hover({ position: { x: 16, y: 50 }, force: true })
    await page.keyboard.down('z')
    const zoom = page.locator('.zoom-card.sideways')
    await expect(zoom).toBeVisible()
    await page.waitForTimeout(400) // the zoom grows in from the card
    const box = (await zoom.boundingBox())!
    expect(box.x, 'left edge').toBeGreaterThanOrEqual(-1)
    expect(box.y, 'top edge').toBeGreaterThanOrEqual(-1)
    expect(box.x + box.width, 'right edge').toBeLessThanOrEqual(size.width + 1)
    expect(box.y + box.height, 'bottom edge').toBeLessThanOrEqual(size.height + 1)
    expect(Math.abs(box.x + box.width / 2 - size.width / 2), 'centred across').toBeLessThan(3)
    expect(Math.abs(box.y + box.height / 2 - size.height / 2), 'centred down').toBeLessThan(3)
    await page.keyboard.up('z')
  })
}
