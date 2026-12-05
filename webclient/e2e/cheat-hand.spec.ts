import { expect, test } from './test'
import { cheatsEnabled, myCard, seed, snapshot } from './cheats'

// A big hand (spread under the pointer, sort, filter, Show all), the X amount dialog and generic mana symbols Scryfall
// has no picture for, on seeded boards from docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-hand
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(20_000)
  await page.setViewportSize({ width: 1600, height: 900 })
})

const topCardAt = (page: import('@playwright/test').Page, x: number, y: number) =>
  page.evaluate(([x, y]) => (document.elementFromPoint(x, y)?.closest('[data-card-id]') as HTMLElement | null)?.dataset.cardId ?? null, [x, y])

test('the hand spreads around the card under the pointer, so it shows whole', async ({ page }) => {
  await seed(page, 'big-hand')
  const tiles = page.locator('.hand .card-tile')
  expect(await tiles.count()).toBeGreaterThan(25)
  const row = (await page.locator('.hand-row').boundingBox())!
  await page.mouse.move(row.x + row.width * 0.5, row.y + row.height * 0.7)
  await page.waitForTimeout(400)
  // the card under the pointer is on top across its whole width, not only along a sliver
  const under = await topCardAt(page, row.x + row.width * 0.5, row.y + row.height * 0.7)
  expect(under).not.toBeNull()
  const box = (await page.locator(`.hand [data-card-id="${under}"]`).boundingBox())!
  for (const fx of [0.1, 0.5, 0.9]) expect(await topCardAt(page, box.x + box.width * fx, box.y + box.height * 0.6)).toBe(under)
})

test('the hand can be sorted, filtered and shown whole in a window', async ({ page }) => {
  await seed(page, 'big-hand')
  await page.getByTestId('hand-tools-open').click()
  await page.getByTestId('hand-sort').selectOption('name')
  const names = await page.locator('.hand .card-tile').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.name ?? ''))
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))

  // the Creature chip greys out the other cards, which stay clickable
  await page.getByTestId('hand-filter-Creature').click()
  await expect(page.locator('.hand .card-tile[data-name="Grizzly Bears"]').first()).not.toHaveClass(/hand-dim/)
  await expect(page.locator('.hand .card-tile[data-name="Forest"]').first()).toHaveClass(/hand-dim/)
  // the search narrows it further
  await page.getByTestId('hand-search').fill('elves')
  await expect(page.locator('.hand .card-tile[data-name="Grizzly Bears"]').first()).toHaveClass(/hand-dim/)
  await expect(page.locator('.hand .card-tile[data-name="Llanowar Elves"]').first()).not.toHaveClass(/hand-dim/)
  await page.getByTestId('hand-search').fill('')
  await page.getByTestId('hand-filter-Creature').click()

  // Show all lists every card at a readable size
  await page.getByTestId('hand-show-all').click()
  const win = page.getByTestId('hand-window')
  await expect(win).toBeVisible()
  await expect(win.locator('.card-tile')).toHaveCount(await page.locator('.hand .card-tile').count())
  // a land played from the window goes onto the battlefield
  await win.locator('.card-tile.hl-playable[data-name="Forest"]').first().click()
  await expect(win).toBeHidden()
  await expect.poll(async () => (await page.locator('.seat.mine .battlefield .card-tile[data-name="Forest"]').count())).toBeGreaterThan(3)
})

test('an X with no limit reads "0 or more" and offers your mana, and {70} is drawn as a symbol', async ({ page }) => {
  await seed(page, 'x-amount')
  await myCard(page, 'battlefield', 'Mirror Entity').dispatchEvent('click')
  const pick = page.getByRole('dialog').getByRole('button', { name: /X\/X/ }).first()
  if (await pick.waitFor({ timeout: 5000 }).then(() => true, () => false)) await pick.click()
  const dialog = page.getByTestId('amount-dialog')
  await expect(dialog).toContainText('0 or more')
  await expect(dialog).not.toContainText('2147483647')
  await dialog.getByTestId('amount-mana').click()
  await expect(dialog.locator('input')).toHaveValue('6')
  await dialog.locator('input').fill('70')
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_PLAY_MANA')
  await expect(page.getByTestId('prompt').locator('.mana-generic', { hasText: '70' })).toBeVisible()
})
