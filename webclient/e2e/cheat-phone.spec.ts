import { devices } from '@playwright/test'
import { expect, test } from './test'
import { takeCard } from './helpers'
import { cheatsEnabled, gameState, payAndResolve, seed, snapshot, storeCall } from './cheats'

// The engine's questions on a phone held sideways and upright: each window fits the screen and is answered with taps, on seeded boards
// from docker/dev/init.txt.  SHOTS=<folder> saves a picture of each.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-phone
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

type Page = import('@playwright/test').Page

/** casts a card from my hand as a click on it would, without opening the phone's hand window */
const cast = async (page: Page, name: string) => {
  const id = (await gameState(page)).hand.find((c: { name: string }) => c.name === name).id
  await storeCall(page, 'answerUuid', id)
}
/** the window is whole on the screen, and a picture of it when SHOTS is set */
const fits = async (page: Page, testId: string, shot: string) => {
  const box = (await page.getByTestId(testId).boundingBox())!
  const view = page.viewportSize()!
  expect(box.x, `${testId} starts on the screen`).toBeGreaterThanOrEqual(-1)
  expect(box.y, `${testId} starts on the screen`).toBeGreaterThanOrEqual(-1)
  expect(box.x + box.width, `${testId} ends on the screen`).toBeLessThanOrEqual(view.width + 1)
  expect(box.y + box.height, `${testId} ends on the screen`).toBeLessThanOrEqual(view.height + 1)
  // the card pictures load after the window opens
  if (process.env.SHOTS) await page.waitForTimeout(2500).then(() => page.screenshot({ path: `${process.env.SHOTS}/${shot}-${page.viewportSize()!.width}.png` }))
}

for (const name of ['iPhone 13 landscape', 'iPhone 13']) {
  test.describe(name, () => {
    const { defaultBrowserType: _, ...phone } = devices[name]
    test.use(phone)

    test('choose a mode: the choices fit and are tapped', async ({ page }) => {
      await seed(page, 'modal')
      await cast(page, "Kolaghan's Command")
      await expect.poll(async () => (await snapshot(page)).type).toMatch(/GAME_CHOOSE_(MODE|CHOICE|ABILITY)/)
      const dialog = page.locator('[data-testid=choice-dialog], [data-testid=ability-dialog]').first()
      await expect(dialog).toBeVisible()
      await fits(page, await dialog.getAttribute('data-testid') as string, 'mode')
      await dialog.locator('.choice-list button').first().tap()
      await expect.poll(async () => (await snapshot(page)).type).not.toBe(null)
    })

    test('choose X: the amount window fits, its quick buttons and OK are tapped', async ({ page }) => {
      await seed(page, 'x-spell')
      await cast(page, 'Fireball')
      const dialog = page.getByTestId('amount-dialog')
      await expect(dialog).toBeVisible()
      await fits(page, 'amount-dialog', 'amount')
      await dialog.getByTestId('amount-mana').tap()
      await dialog.getByTestId('ask-go').tap()
      await expect(dialog).toBeHidden()
    })

    test('your priority with a spell on the stack: the bar keeps its text inside and the fan its width', async ({ page }) => {
      await page.goto(`/?${Date.now()}#/demo/board`) // a new query, as a new address after the # alone loads nothing
      const fan = () => page.getByTestId('ph-fan').evaluate((e) => Math.round(e.getBoundingClientRect().width))
      await expect(page.getByTestId('ph-fan')).toBeVisible()
      const before = await fan()
      // the opponent's turn with a spell of theirs on the stack, as it is when you may respond
      await page.evaluate(() => {
        const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (s: any) => void } }).__xmageStore
        const g = store.getState().game
        const them = g.state.players.find((p: { you: boolean }) => !p.you)
        store.setState({ game: { ...g, state: { ...g.state, activePlayerId: them.id, stack: [them.battlefield[0]] } } })
      })
      await expect(page.getByTestId('respond-chip')).toBeVisible()
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/respond-${page.viewportSize()!.width}.png` })
      expect(await fan(), 'the fan keeps its width').toBe(before)
      // the prompt's title stays inside the bar along the bottom
      const bar = (await page.locator('.ph-bottom').boundingBox())!
      const title = (await page.locator('.ph-act .prompt-title').boundingBox())!
      expect(title.y).toBeGreaterThanOrEqual(bar.y - 1)
    })

    test('pick from the library: the window fits, steps aside to look at the table and comes back', async ({ page }) => {
      await seed(page, 'library')
      await cast(page, 'Demonic Tutor')
      await payAndResolve(page, async () => page.getByTestId('card-list-dialog').isVisible())
      const dialog = page.getByTestId('card-list-dialog')
      await fits(page, 'card-list-dialog', 'library')
      await dialog.getByTestId('ask-fold').tap()
      await expect(dialog.locator('.ask-ctl')).toBeHidden()
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/library-peek-${page.viewportSize()!.width}.png` })
      await dialog.getByTestId('ask-fold').tap()
      await expect(dialog.locator('.ask-ctl')).toBeVisible()
      await takeCard(dialog.locator('.ask-ctl .card-tile').first())
      await expect(dialog).toBeHidden({ timeout: 15_000 })
    })
  })
}
