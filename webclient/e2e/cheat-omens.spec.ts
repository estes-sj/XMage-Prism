import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, count, myCard, payAndResolve, seed, snapshot, storeCall } from './cheats'

// the moments of lib/fx/signs.ts, read from a real game's board and log on the test-mode dev stack
test.describe.configure({ mode: 'parallel', timeout: 120_000 })
test.beforeEach(async ({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await seed(page, 'omens')
})

const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
const plays = (page: Page, beat: string) => async () => (await played(page)).includes(beat)
const choose = (page: Page, text: RegExp) => page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: text }).first().click()

/** clicks a hand card until the game asks something about it */
const cast = (page: Page, name: string) =>
  expect(async () => {
    // a slow server asks after the wait below: then it is cast already
    if ((await snapshot(page)).type !== 'GAME_SELECT') return
    await myCard(page, 'hand', name).click({ timeout: 2000 })
    await expect.poll(async () => (await snapshot(page)).type, { timeout: 2000 }).not.toBe('GAME_SELECT')
  }).toPass({ timeout: 20_000 })

test('a Treasure glints, and its spell cast again rises from the graveyard', async ({ page }) => {
  await cast(page, 'Strike It Rich')
  await payAndResolve(page, async () => (await plays(page, 'glint')()) && (await count(page, true, 'graveyard', 'Strike It Rich')) === 1, 40_000)
  expect(await played(page)).not.toContain('grave cast')
  const id = await page.evaluate(() => {
    const g = (window as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return g.players.find((p: any) => p.you).graveyard.find((c: any) => c.name === 'Strike It Rich').id
  })
  await storeCall(page, 'answerUuid', id)
  await payAndResolve(page, plays(page, 'grave cast'), 40_000)
})

test('a card is cycled, one is suspended, and one comes back from the graveyard', async ({ page }) => {
  await cast(page, 'Lonely Sandbar')
  await choose(page, /cycling/i)
  await payAndResolve(page, plays(page, 'cycle'), 40_000)
  await cast(page, 'Rift Bolt')
  await choose(page, /suspend/i)
  await payAndResolve(page, plays(page, 'suspend'), 40_000)
  await cast(page, 'Raise Dead')
  await payAndResolve(page, plays(page, 'regrow'), 40_000)
})

test('creatures are goaded, one phases out, and one goes into its library', async ({ page }) => {
  await cast(page, 'Disrupt Decorum')
  await payAndResolve(page, plays(page, 'goad'), 40_000)
  await cast(page, 'Slip Out the Back')
  await payAndResolve(page, plays(page, 'phase out'), 40_000)
  await cast(page, 'Time Ebb')
  await payAndResolve(page, plays(page, 'tuck'), 40_000)
})

test('creatures tapped for a spell feed it', async ({ page }) => {
  const giants = await page.evaluate(() => {
    const g = (window as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return g.players.find((p: any) => p.you).battlefield.filter((c: any) => c.name === 'Hill Giant').map((c: any) => c.id)
  })
  await cast(page, 'Stoke the Flames')
  let asked = false
  await payAndResolve(page, plays(page, 'convoke'), 40_000, async (s) => {
    // convoke is offered behind a button of its own, then asks which creatures
    if (s.type === 'GAME_PLAY_MANA' && !asked) {
      asked = true
      await storeCall(page, 'answerString', 'special')
      return true
    }
    if (s.type === 'GAME_CHOOSE_ABILITY') return choose(page, /convoke|tap/i).then(() => true)
    if (s.type !== 'GAME_TARGET' || !asked) return false
    const id = giants.shift()
    await (id ? storeCall(page, 'answerUuid', id) : storeCall(page, 'answerBoolean', false))
    return true
  })
})
