import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, myCard, passUntil, payAndResolve, seed, storeCall, type Snapshot } from './cheats'

// the table events told apart by the log or the command zone, in a real game on the test-mode dev stack
test.describe.configure({ timeout: 240_000 })
test.beforeEach(({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
})

const recent = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { recent: string[] } }).__fx().recent)

/** the prompts on the way: yes to a question, the first choice, and my own creature as a target (the sacrifice, the Ring-bearer) */
async function answer(page: Page, s: Snapshot): Promise<boolean> {
  if (s.type === 'GAME_ASK') await page.getByTestId('ask-left').click().catch(() => undefined)
  else if (s.type === 'GAME_CHOOSE_CHOICE' || s.type === 'GAME_CHOOSE_ABILITY') await page.getByTestId(s.type === 'GAME_CHOOSE_ABILITY' ? 'ability-dialog' : 'choice-dialog').locator('.choice-list button').first().click().catch(() => undefined)
  else if (s.type === 'GAME_TARGET' && !(await page.getByTestId('card-list-dialog').isVisible()) && (await page.locator('.seat.mine .battlefield .card-tile.hl-target').count()) && !(await page.locator('.seat.theirs .battlefield .card-tile.hl-target').count()))
    await page.locator('.seat.mine .battlefield .card-tile.hl-target').first().dispatchEvent('click').catch(() => undefined)
  else return false
  return true
}

for (const [card, seen] of [
  ['Opt', /^scry 1$/],
  ['Consider', /^surveil 1$/],
  ['Village Rites', /^leave Raging Goblin to graveyard sacrificed$/],
  ['Demonic Tutor', /^tutor 1$/],
  ['Act of Treason', /^control Grizzly Bears$/],
  ['Claim the Precious', /^command ring$/],
  ['Cloister Gargoyle', /^command dungeon$/],
] as const) {
  test(`${card} plays as ${seen.source.replace(/[\^$]/g, '')}`, async ({ page }) => {
    await seed(page, 'table-events')
    await myCard(page, 'hand', card).click()
    await payAndResolve(page, async () => (await recent(page)).some((r) => seen.test(r)), 90_000, (s) => answer(page, s))
  })
}

test('a face-down creature turned face up turns over', async ({ page }) => {
  await seed(page, 'table-events')
  await myCard(page, 'hand', 'Ainok Tracker').click()
  await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /face down|morph/i }).first().click()
  const down = page.locator('.seat.mine .battlefield .card-tile:not([data-name])')
  await payAndResolve(page, async () => (await down.count()) === 1)
  await down.first().click()
  const up = page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /face up/i }).first()
  if (await up.isVisible().catch(() => false)) await up.click()
  await payAndResolve(page, async () => (await recent(page)).includes('transform Ainok Tracker'), 60_000, (s) => answer(page, s))
})

for (const [card, beat] of [
  ['Opt', 'scry'],
  ['Act of Treason', 'control'],
] as const) {
  test(`on the 3D table ${card} plays its ${beat} beat`, async ({ page }) => {
    await page.addInitScript(() => {
      if (location.protocol === 'about:') return
      localStorage.setItem('xmage.force3d', '1')
      const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
    })
    await seed(page, 'table-events')
    // the spell waits on the stack with my priority, instead of resolving as soon as it is paid
    await storeCall(page, 'playerAction', 'HOLD_PRIORITY', null, true)
    await myCard(page, 'hand', card).click()
    const played = () => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
    const table = page.getByTestId('table3d')
    // paid and targeted on the flat board (the helpers click its cards), then on to the 3D table while it waits on the stack
    await payAndResolve(page, async () => (await played()).includes(`${beat} 3d`), 90_000, async (s) => {
      if (s.type !== 'GAME_SELECT' || (await table.isVisible()) || !(await page.getByTestId('stack-chip').isVisible().catch(() => false))) return answer(page, s)
      await page.getByTestId('view-toggle').click()
      await expect(table.locator('canvas')).toBeVisible()
      return true
    })
    await expect(table).toBeVisible()
  })
}

test('on the 3D table the seated camera leans toward the opponent on their turn, and comes home on mine', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  await seed(page, 'table-events')
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible()
  const middle = () => page.evaluate(() => window.__table3d?.screenOf('table:middle') ?? null)
  const turn = () => page.evaluate(() => {
    const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return s.players.find((p: { id: string }) => p.id === s.activePlayerId)?.you ? 'mine' : 'theirs'
  })
  await expect.poll(middle).not.toBeNull()
  await page.waitForTimeout(1500)
  const home = (await middle())!
  await passUntil(page, async () => (await turn()) === 'theirs', 120_000)
  // leaning toward the seat across the table, the middle of the table moves down the screen
  await expect.poll(async () => (await middle())!.y - home.y, { timeout: 10_000 }).toBeGreaterThan(20)
  await passUntil(page, async () => (await turn()) === 'mine', 180_000)
  await expect.poll(async () => Math.abs((await middle())!.y - home.y), { timeout: 10_000 }).toBeLessThan(5)
})
