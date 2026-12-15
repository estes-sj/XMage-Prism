import { expect, test } from './test'
import { cheatsEnabled, gameState, myCard, payAndResolve, seed, snapshot } from './cheats'

// The card viewer's gained and lost abilities, the zoom's text and resolving part of the stack, on seeded boards from
// docker/dev/init.txt.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-viewer
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

test('an ability an effect gives a permanent is marked in the card viewer and the zoom', async ({ page }) => {
  await seed(page, 'gained-ability')
  await myCard(page, 'battlefield', 'Grizzly Bears').hover()
  const gained = page.getByTestId('inspector').locator('.rule-gained')
  await expect(gained).toHaveCount(1)
  await expect(gained).toContainText('First strike')
  // the Archetype prints "creatures you control have first strike", not the keyword, so it gains first strike too,
  // and its printed lines stay unmarked
  await myCard(page, 'battlefield', 'Archetype of Courage').hover()
  await expect(page.getByTestId('inspector').locator('.inspector-title')).toContainText('Archetype of Courage')
  await expect(page.getByTestId('inspector').locator('.rule-gained')).toHaveText([/^First strike/])
  await expect(page.getByTestId('inspector').locator('.rule-lost')).toHaveCount(0)
  // the zoom shows the same text beside the picture
  await myCard(page, 'battlefield', 'Grizzly Bears').hover()
  await page.keyboard.down('z')
  await expect(page.getByTestId('zoom').locator('.zoom-text .rule-gained')).toContainText('First strike')
  await page.keyboard.up('z')
})

test('a token marks an ability an effect gave it too', async ({ page }) => {
  await seed(page, 'gained-token')
  await myCard(page, 'battlefield', 'Soldier Token').hover()
  await expect(page.getByTestId('inspector').locator('.rule-gained')).toHaveText([/^First strike/])
})

test('printed abilities a permanent lost are shown struck through', async ({ page }) => {
  await seed(page, 'lost-ability')
  await myCard(page, 'battlefield', 'Serra Angel').hover()
  const lost = page.getByTestId('inspector').locator('.rule-lost')
  await expect(lost).toHaveCount(2)
  await expect(lost.first()).toContainText('Flying')
  await expect(lost.nth(1)).toContainText('Vigilance')
})

test('Resolve passes priority until that many items have left the stack, then stops', async ({ page }) => {
  await seed(page, 'stack-resolve')
  await myCard(page, 'hand', 'Raise the Alarm').dispatchEvent('click')
  const size = async () => ((await gameState(page))?.stack.length ?? 0) as number
  // two Soldiers enter under three Soul Wardens: six triggers
  await payAndResolve(page, async () => (await size()) >= 4)
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  const before = await size()
  await page.getByTestId('resolve-count').fill('2')
  await page.getByTestId('resolve-n').click()
  await expect.poll(size, { timeout: 30_000 }).toBe(before - 2)
  // it stops there and gives priority back
  await page.waitForTimeout(2000)
  expect(await size()).toBe(before - 2)
  await expect(page.getByTestId('resolve-n')).toBeVisible()
  await page.getByTestId('resolve-all').click()
  await expect.poll(size, { timeout: 30_000 }).toBe(0)
})
