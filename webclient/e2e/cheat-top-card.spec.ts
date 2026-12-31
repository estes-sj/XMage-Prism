import { expect, test } from './test'
import { cheatsEnabled, count, names, seed, snapshot } from './cheats'

test.skip(!cheatsEnabled, 'needs the test-mode server, set CHEATS=1')

test('Oracle of Mul Daya: the top card of the library is shown and played from there', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 'top-card')
  const lands = await count(page, true, 'battlefield', 'Forest')
  const hand = (await names(page, true, 'hand')).length
  // the count on your panel opens it large, the pile beside your hand plays it at once
  await expect(page.getByTestId('library-chip').first()).toHaveAttribute('title', /top card revealed: Forest, can be played/)
  await page.getByTestId('library-chip').first().click()
  const card = page.getByTestId('zone-viewer').locator('.card-tile[data-name="Forest"]')
  await expect(card).toBeVisible()
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/top-card.png` })
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('pile-library').locator('.lit')).toBeVisible()
  await page.getByTestId('pile-library').click()
  await expect.poll(() => count(page, true, 'battlefield', 'Forest')).toBe(lands + 1)
  expect((await names(page, true, 'hand')).length, 'it came from the library').toBe(hand)
  // the next card is up at once
  await expect(page.getByTestId('library-chip').first()).toHaveAttribute('title', /top card revealed: (?!undefined)/)
})

test('Vizier of the Menagerie: a top card only its owner sees is cast from the library', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 'top-look')
  // seed closed the window the card opened in: it still lies on the library
  await expect(page.getByTestId('pile-library')).toHaveAttribute('title', /on top: Grizzly Bears, click to play it/)
  await page.getByTestId('pile-library').click()
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_PLAY_MANA')
})
