import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, count, myCard, payAndResolve, permanent, player, seed, snapshot, storeCall, type Snapshot } from './cheats'

// effects with a picture of their own, told apart in a real game on the test-mode dev stack
test.describe.configure({ timeout: 120_000 })
test.beforeEach(async ({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await seed(page, 'signs')
})

const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
const plays = (page: Page, beat: string) => async () => (await played(page)).includes(beat)
const choose = (page: Page, text: RegExp) => page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: text }).first().click()

/** targets by id, one after the other, then done */
const pick = (page: Page, ids: string[]) => async (s: Snapshot) => {
  if (s.type !== 'GAME_TARGET') return false
  const id = ids.shift()
  await (id ? storeCall(page, 'answerUuid', id) : storeCall(page, 'answerBoolean', false))
  return true
}

test('a proliferate lights its counters, and the ultimate it pays for breaks out', async ({ page }) => {
  const nissa = await permanent(page, true, 'Nissa, Vital Force')
  await myCard(page, 'battlefield', 'Contagion Clasp').click()
  await payAndResolve(page, plays(page, 'proliferate'), 60_000, pick(page, [nissa.id]))
  await myCard(page, 'battlefield', 'Nissa, Vital Force').click()
  await choose(page, /emblem/i)
  await payAndResolve(page, plays(page, 'ultimate'), 40_000)
})

test('a storm spell counts itself and its copies', async ({ page }) => {
  const foe = (await player(page, false)).id
  await myCard(page, 'hand', 'Opt').click()
  await payAndResolve(page, async () => (await plays(page, 'scry')()) && (await count(page, true, 'graveyard', 'Opt')) === 1, 40_000)
  await expect(async () => {
    await myCard(page, 'hand', 'Grapeshot').click({ timeout: 2000 })
    await expect.poll(async () => (await snapshot(page)).type, { timeout: 2000 }).not.toBe('GAME_SELECT')
  }).toPass({ timeout: 20_000 })
  await payAndResolve(page, plays(page, 'storm 2'), 40_000, pick(page, [foe, foe]))
})

test('a spacecraft lifts off when it is charged', async ({ page }) => {
  const giant = await permanent(page, true, 'Hill Giant')
  await myCard(page, 'battlefield', 'Galvanizing Sawship').click()
  await choose(page, /station/i)
  await payAndResolve(page, plays(page, 'station'), 60_000, pick(page, [giant.id]))
})

test('an elf and a beast arrive in character', async ({ page }) => {
  await myCard(page, 'hand', 'Llanowar Elves').click()
  await payAndResolve(page, plays(page, 'arrives elf'), 40_000)
  await myCard(page, 'hand', 'Kalonian Tusker').click()
  await payAndResolve(page, plays(page, 'arrives beast'), 40_000)
})
