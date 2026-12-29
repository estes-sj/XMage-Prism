import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, myCard, passUntil, payAndResolve, seed, snapshot, storeCall, type Snapshot } from './cheats'

// the table events told apart by the log or the command zone, in a real game on the test-mode dev stack
test.describe.configure({ timeout: 240_000 })
test.beforeEach(({ browserName }, testInfo) => test.skip(browserName !== 'chromium' && /3d/i.test(testInfo.title), 'headless Firefox cannot draw 3D'))
test.beforeEach(({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
})

/** movement on (the tests turn it off), for the checks that count what played */
const motion = (page: Page, force3d = false) =>
  page.addInitScript((f) => {
    if (location.protocol === 'about:') return
    if (f) localStorage.setItem('xmage.force3d', '1')
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  }, force3d)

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
    if (card === 'Demonic Tutor') await motion(page)
    await seed(page, 'table-events')
    await myCard(page, 'hand', card).click()
    await payAndResolve(page, async () => (await recent(page)).some((r) => seen.test(r)), 90_000, (s) => answer(page, s))
    if (card !== 'Demonic Tutor') return
    // the word shows once, though the flight waits a frame or two for the card in the hand
    await page.waitForTimeout(1500)
    expect((await page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)).filter((b) => b === 'tutor')).toHaveLength(1)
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
  // the camera starts locked, and a locked one does not lean
  await page.getByTestId('camera-lock').click()
  // once the opening hands are kept the table is seen from above
  await page.getByTitle('Your seat (H)').click()
  await page.waitForTimeout(1500)
  const home = (await middle())!
  await passUntil(page, async () => (await turn()) === 'theirs', 120_000)
  // leaning toward the seat across the table, the middle of the table moves down the screen
  await expect.poll(async () => (await middle())!.y - home.y, { timeout: 10_000 }).toBeGreaterThan(20)
  await passUntil(page, async () => (await turn()) === 'mine', 180_000)
  await expect.poll(async () => Math.abs((await middle())!.y - home.y), { timeout: 10_000 }).toBeLessThan(5)
})

test('on the 3D table a face-down creature turned face up turns over', async ({ page }) => {
  await motion(page, true)
  await seed(page, 'table-events')
  await myCard(page, 'hand', 'Ainok Tracker').click()
  await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /face down|morph/i }).first().click()
  const down = page.locator('.seat.mine .battlefield .card-tile:not([data-name])')
  await payAndResolve(page, async () => (await down.count()) === 1)
  const id = (await down.first().getAttribute('data-card-id'))!
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible()
  await expect.poll(() => page.evaluate((i) => window.__table3d?.screenOf(i) ?? null, id)).not.toBeNull()
  await page.waitForTimeout(1500)
  const at = (await page.evaluate((i) => window.__table3d?.screenOf(i) ?? null, id))!
  await page.mouse.click(at.x, at.y)
  const up = page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /face up/i }).first()
  if (await up.isVisible().catch(() => false)) await up.click()
  const played = () => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
  // pay: a Mountain first for the red, then any untapped land
  await expect.poll(async () => {
    if ((await snapshot(page)).type === 'GAME_PLAY_MANA') {
      const land = await page.evaluate(() => {
        const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
        const free = s.players.find((p: { you: boolean }) => p.you).battlefield.filter((c: any) => c.types.includes('Land') && !c.permanent?.tapped)
        return (free.find((c: any) => c.name === 'Mountain') ?? free[0])?.id ?? null
      })
      // lands lie in piles on the table, so the land is sent as a click on it would send it
      if (land) await storeCall(page, 'answerUuid', land)
    }
    return (await played()).includes('transform 3d')
  }, { timeout: 60_000, intervals: [700] }).toBe(true)
})

for (const [what, view, on] of [
  ['shakes', '2d', true],
  ['shakes', '3d', true],
  ['does not shake with Screen shake off', '2d', false],
] as const) {
  test(`a board wipe ${what} (${view})`, async ({ page }) => {
    await page.addInitScript(([v, s]) => {
      if (location.protocol === 'about:') return
      if (v === '3d') localStorage.setItem('xmage.force3d', '1')
      const st = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...st, ui: { ...st.ui, animations: true, screenShake: s } }))
    }, [view, on] as const)
    await seed(page, 'shake')
    if (view === '3d') await storeCall(page, 'playerAction', 'HOLD_PRIORITY', null, true)
    await myCard(page, 'hand', 'Wrath of God').click()
    const played = () => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
    const table = page.getByTestId('table3d')
    await payAndResolve(page, async () => (await played()).some((b) => b.startsWith('wipe ')), 90_000, async (s) => {
      if (view !== '3d' || s.type !== 'GAME_SELECT' || (await table.isVisible()) || !(await page.getByTestId('stack-chip').isVisible().catch(() => false))) return answer(page, s)
      await page.getByTestId('view-toggle').click()
      await expect(table.locator('canvas')).toBeVisible()
      return true
    })
    if (on) {
      await expect.poll(played).toContain('shake big')
      // the shake waits for the shock wave, then dies away: let it play out (and show on a recording)
      await page.waitForTimeout(2500)
    }
    else {
      await page.waitForTimeout(1500)
      expect(await played()).not.toContain('shake big')
    }
  })
}
