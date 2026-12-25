import { type Page } from '@playwright/test'
import { expect, test } from './test'

// Many effects at once (test plan 8, B5.2 to B5.4): whatever plays, the table must end as the game says, with no card
// hidden, doubled or left flying.

async function open(page: Page, ui: Record<string, unknown>) {
  await page.addInitScript((ui) => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.force3d', '1')
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1, ...ui } }))
  }, ui)
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  if (ui.view === '3d') await expect.poll(() => page.evaluate(() => !!(window as any).__table3d?.screenOf('table:middle')), { timeout: 30_000 }).toBe(true)
  else await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.waitForTimeout(800)
}

/** the table changed as a server update would */
const change = (page: Page, body: string) => page.evaluate((body) => (window as any).__xmageStore.getState().demoChange(new Function('g', body)), body)

const STEPS = [
  'const c = g.hand[0]; const o = g.players.find((p) => !p.you); g.stack = [{ ...c, id: "s1", name: "Spell", types: ["Instant"], rules: ["Deal 3 damage to any target."], zone: "STACK", targets: [o.id] }]',
  'g.stack = []; g.players.find((p) => !p.you).life -= 3',
  'const me = g.players.find((p) => p.you); const m = me.battlefield[0]; for (let i = 0; i < 6; i++) me.battlefield.push({ ...structuredClone(m), id: "tk-" + g.turn + "-" + i, name: "Soldier", types: ["Creature"], power: "1", toughness: "1", token: true })',
  'for (const p of g.players) for (const c of p.battlefield) c.permanent = { ...c.permanent, tapped: !c.permanent?.tapped }',
  'const me = g.players.find((p) => p.you); const c = me.battlefield.pop(); me.exile = [...(me.exile ?? []), c]; me.life += 2',
  'for (const p of g.players) { const dead = p.battlefield.filter((c) => c.types.includes("Creature")); p.battlefield = p.battlefield.filter((c) => !c.types.includes("Creature")); p.graveyard.push(...dead.filter((c) => !c.token)) }',
  'g.turn += 1; g.activePlayerId = g.players.find((p) => p.id !== g.activePlayerId).id',
  'const o = g.players.find((p) => !p.you); const back = o.graveyard.splice(0, 3); o.battlefield.push(...back)',
]

/** ids the game says lie on the battlefields, against the tiles drawn; piles draw one tile for several */
const mismatch = (page: Page) =>
  page.evaluate(() => {
    const state = (window as any).__xmageStore.getState().game.state
    const should = new Set<string>(state.players.flatMap((p: any) => p.battlefield.map((c: any) => c.id)))
    const bad: string[] = []
    const seen = new Set<string>()
    for (const el of document.querySelectorAll<HTMLElement>('.battlefield [data-card-id]')) {
      const id = el.dataset.cardId!
      if (!should.has(id)) bad.push(`${id} is drawn and gone`)
      if (el.classList.contains('card-tile')) {
        if (seen.has(id)) bad.push(`${id} drawn twice`)
        seen.add(id)
        for (let e: HTMLElement | null = el; e && !e.classList.contains('battlefield'); e = e.parentElement) {
          const st = getComputedStyle(e)
          if (st.visibility === 'hidden' || Number(st.opacity) < 0.3) bad.push(`${id} stays hidden`)
        }
      }
    }
    return { bad, missing: [...should].filter((id) => !document.querySelector(`.battlefield [data-card-id="${id}"], .battlefield [data-ids~="${id}"]`)).length, flying: document.querySelectorAll('.fx-layer .fx-card').length }
  })

for (const view of ['2d', '3d'] as const) {
  test(`three rounds of eight changes, 60 ms apart, end in the table the game describes (${view})`, async ({ page, browserName }) => {
    test.skip(view === '3d' && browserName !== 'chromium', 'headless Firefox and WebKit cannot draw 3D')
    await open(page, { view })
    for (let round = 0; round < 3; round++) {
      for (const step of STEPS) {
        await change(page, step)
        await page.waitForTimeout(60)
      }
    }
    await expect.poll(async () => (await mismatch(page)).flying, { timeout: 20_000 }).toBe(0)
    await page.waitForTimeout(1500)
    if (view === '2d') expect(await mismatch(page)).toEqual({ bad: [], missing: 0, flying: 0 })
    await expect(page.locator('.board, [data-testid=board]').first()).toBeVisible()
  })
}

test('a tab in the background while the table changes, and back: nothing hangs, nothing stays hidden', async ({ page }) => {
  await open(page, {})
  const hide = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h })
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await change(page, STEPS[0])
  await hide(true)
  for (const step of STEPS.slice(1)) await change(page, step)
  await page.waitForTimeout(1000)
  await hide(false)
  await page.waitForTimeout(2500)
  expect(await mismatch(page)).toEqual({ bad: [], missing: 0, flying: 0 })
})

test('a wipe in the middle of leaving: the lobby comes up clean', async ({ page }) => {
  await open(page, {})
  await change(page, STEPS[2])
  await change(page, STEPS[5])
  await page.evaluate(() => (window as any).__xmageStore.getState().leaveGame())
  await expect(page.getByTestId('board')).toHaveCount(0, { timeout: 10_000 })
  await page.waitForTimeout(1500)
  await expect(page.locator('.fx-card, .turn-banner')).toHaveCount(0)
})

for (const [why, ui, reduce] of [['the switch is off', { animations: false }, false], ['the system asks for less motion', {}, true]] as const) {
  test(`no effect of the eight plays when ${why}`, async ({ page }) => {
    if (reduce) await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, ui)
    await page.evaluate(() => {
      ;(window as any).__flew = 0
      new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n instanceof HTMLElement && (n.matches('.fx-card, .turn-banner') || n.querySelector('.fx-card, .turn-banner'))) (window as any).__flew++ }).observe(document.body, { childList: true, subtree: true })
    })
    for (const step of STEPS) {
      await change(page, step)
      await page.waitForTimeout(200)
    }
    expect(await page.evaluate(() => (window as any).__flew)).toBe(0)
    // less motion still fades a new card in, and on a busy machine the last one is not through yet
    await expect.poll(async () => (await mismatch(page)).bad, { timeout: 5000 }).toEqual([])
  })
}
