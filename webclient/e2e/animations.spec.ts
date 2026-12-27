import { type Page } from '@playwright/test'
import { expect, test } from './test'

// The table animations: a cast flies to the stack, and nothing waits on it. The other specs turn animations off.

const fxCount = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { count: number } }).__fx().count)

async function open(page: Page) {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

async function castBolt(page: Page) {
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
}

test('with animations off, events are still worked out but nothing flies', async ({ page }) => {
  await open(page)
  const before = await fxCount(page)
  await castBolt(page)
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
  await expect.poll(() => fxCount(page)).toBeGreaterThan(before)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0)
})

test('a cast flies to the stack, and the prompt can be answered while it flies', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await page.getByTestId('motion-full').click()
  await page.getByRole('button', { name: 'Slow' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('settings')).toHaveCount(0)

  await castBolt(page)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(1)
  // the real stack item is there and clickable under the flight
  await page.getByTestId('done').click()
  await expect(page.getByTestId('stack-item')).toHaveCount(0)
  await expect(page.locator('.seat.theirs [data-testid=life]')).toHaveText('17')
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
})

test('Settings, Sound: the modern sounds by default, the classic recordings as a choice, and a your-move setting', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await expect(page.getByTestId('sound-pack-modern')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Try it' }).click()
  await page.getByTestId('sound-pack-classic').click()
  await expect(page.getByTestId('sound-pack-classic')).toHaveAttribute('aria-pressed', 'true')
  await page.getByTestId('priority-cue').selectOption('priority')
  await expect(page.getByTestId('priority-cue')).toHaveValue('priority')
})

test('the turn ribbon leaves even when the turn passes again before it is gone', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await page.getByTestId('motion-full').click()
  await page.keyboard.press('Escape')
  const pass = () =>
    page.evaluate(() => {
      const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (s: unknown) => void } }).__xmageStore
      const { game } = store.getState()
      const next = game.state.players.find((p: { id: string }) => p.id !== game.state.activePlayerId)
      store.setState({ game: { ...game, state: { ...game.state, turn: game.state.turn + 1, activePlayerId: next.id } } })
    })
  await pass()
  await expect(page.getByTestId('turn-banner')).toBeVisible()
  // the second pass shows no ribbon of its own, as when the table is behind
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await pass()
  await expect(page.getByTestId('turn-banner')).toHaveCount(0)
})

async function motion(page: Page, on: boolean) {
  await page.addInitScript((on) => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: on, animSpeed: 1 } }))
  }, on)
}

test('a bolt floats −3 over the player', async ({ page }) => {
  await motion(page, true)
  await open(page)
  await castBolt(page)
  await page.getByTestId('done').click()
  await expect(page.locator('.fx-layer .fx-float').filter({ hasText: /3/ }).first()).toBeVisible()
  await expect(page.locator('.seat.theirs [data-testid=life]')).toHaveText('17')
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
})

test('when the system asks for reduced motion nothing flies, even with the animations on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await motion(page, true)
  await open(page)
  await castBolt(page)
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
  await page.waitForTimeout(300)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0)
})

/** the demo board on the flat board or the 3D table */
async function openView(page: Page, view: '2d' | '3d') {
  if (view === '2d') return open(page)
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1')
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, view: '3d' } }))
  })
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible({ timeout: 30_000 })
  // the table is drawn and its places can be found on screen
  await expect.poll(() => page.evaluate(() => !!(window as unknown as { __table3d?: { screenOf: (n: string) => unknown } }).__table3d?.screenOf('table:middle'))).toBe(true)
}

/** frames per second and the longest frame over `ms` */
const frames = (page: Page, ms: number) =>
  page.evaluate(
    (ms) =>
      new Promise<{ fps: number; worstMs: number }>((resolve) => {
        const times: number[] = []
        const t0 = performance.now()
        const tick = (t: number) => {
          times.push(t)
          if (t - t0 < ms) requestAnimationFrame(tick)
          else resolve({ fps: Math.round((times.length / (t - t0)) * 1000), worstMs: Math.round(Math.max(...times.slice(1).map((x, i) => x - times[i]))) })
        }
        requestAnimationFrame(tick)
      }),
    ms,
  )

/** what the canvas effects played, with " 3d" on the 3D table */
const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)

/** shows the demo table changed by `change`, as a server update would */
const change = (page: Page, body: string) => page.evaluate((body) => (window as unknown as { __xmageStore: { getState: () => { demoChange: (f: (g: unknown) => void) => void } } }).__xmageStore.getState().demoChange(new Function('g', body) as (g: unknown) => void), body)

const WIPE = 'for (const p of g.players) { const dead = p.battlefield.filter((c) => c.types.includes("Creature")); p.battlefield = p.battlefield.filter((c) => !c.types.includes("Creature")); p.graveyard.push(...dead.filter((c) => !c.token)) }'
// after the wipe no creature is left to copy: the tokens are made from a land
const TOKENS = 'const me = g.players.find((p) => p.you); const model = me.battlefield[0]; for (let i = 0; i < 5; i++) me.battlefield.push({ ...structuredClone(model), id: "token-" + i, name: "Soldier", types: ["Creature"], subtypes: ["Soldier"], power: "1", toughness: "1", token: true })'

const ON_STACK = (id: string, rules: string) => `const c = g.hand[0]; const them = g.players.find((p) => !p.you); g.stack = [{ ...c, id: "${id}", name: "Spell ${id}", types: ["Instant"], rules: ["${rules}"], zone: "STACK", targets: [them.id] }]`
const OFF_STACK = 'const me = g.players.find((p) => p.you); me.graveyard.push({ ...g.stack[0], id: g.stack[0].id + "-gy" }); g.stack = []'

test.beforeEach(({ browserName }, testInfo) => {
  test.skip(testInfo.title.endsWith('(3d)') && browserName !== 'chromium', 'headless Firefox cannot draw 3D')
})

for (const view of ['2d', '3d'] as const) {
  test(`a cast flies to the stack, and a loss of life floats over the player (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    // a card from the hand onto the stack, as the server shows a cast
    await change(page, 'const i = g.hand.findIndex((c) => c.name === "Lightning Bolt"); const [c] = g.hand.splice(i, 1); const them = g.players.find((p) => !p.you); g.stack = [{ ...c, id: "cast-1", zone: "STACK", targets: [them.id] }]')
    await expect(page.getByTestId('stack-item')).toHaveCount(1)
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(1)
    await change(page, 'g.stack = []; g.players.find((p) => !p.you).life -= 3')
    await expect(page.locator('.fx-layer .fx-float').filter({ hasText: /3/ }).first()).toBeVisible()
  })

  test(`a spell resolves with its look, a countered one shatters, one without its targets fizzles (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    for (const [id, rules, log, beat] of [
      ['bolt', 'Spell bolt deals 3 damage to any target.', 'Spell bolt resolves.', 'resolve damage bolt'],
      ['negated', 'Spell negated deals 3 damage to any target.', 'Spell negated [a1] is countered by Negate', 'shatter'],
      ['lost', 'Spell lost deals 3 damage to any target.', 'Spell lost has been fizzled.', 'fizzle'],
    ]) {
      await change(page, ON_STACK(id, rules))
      await expect(page.getByTestId('stack-item')).toHaveCount(1)
      await page.evaluate(([body, log]) => (window as unknown as { __xmageStore: { getState: () => { demoChange: (f: (g: unknown) => void, log: string[]) => void } } }).__xmageStore.getState().demoChange(new Function('g', body) as (g: unknown) => void, [log]), [OFF_STACK, log])
      await expect.poll(() => played(page)).toContain(`${beat}${tag}`)
    }
  })

  test(`a permanent exiled turns to motes, one bounced flies to its hand, one sent to the command zone goes through runes (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, `const them = g.players.find((p) => !p.you); const me = g.players.find((p) => p.you);
      const ex = them.battlefield.find((c) => c.types.includes("Creature")); them.battlefield = them.battlefield.filter((c) => c !== ex); them.exile.push(ex);
      const back = them.battlefield.find((c) => c.types.includes("Creature")); them.battlefield = them.battlefield.filter((c) => c !== back); them.handCount += 1;
      const cmd = me.battlefield.find((c) => c.types.includes("Creature")); me.battlefield = me.battlefield.filter((c) => c !== cmd); me.command.push(cmd)`)
    for (const beat of ['leave exile', 'leave hand', 'leave command']) await expect.poll(() => played(page)).toContain(`${beat}${tag}`)
  })

  test(`a board wipe plays as one wave, and a swarm of tokens rises out of a glow (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, WIPE)
    await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(new RegExp(`^wipe \\d+${tag}$`)))
    // one wave, not a card at a time
    expect((await played(page)).filter((p) => p.startsWith('leave'))).toEqual([])
    await change(page, TOKENS)
    await expect.poll(() => played(page)).toContain(`tokens 5${tag}`)
  })

  test(`a permanent that transforms turns over to its other face (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    // a card with a back face, so its picture is there
    await change(page, 'const them = g.players.find((p) => !p.you); const c = them.battlefield.find((c) => c.types.includes("Creature")); c.name = "Insectile Aberration"; c.setCode = "ISD"; c.number = "51"; c.twoFaced = true; c.permanent.transformed = true')
    await expect.poll(() => played(page)).toContain(`transform${tag}`)
  })

  test(`a player out while the others play on cracks, and shows where they placed (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, 'const them = g.players.find((p) => !p.you); g.players.push({ ...structuredClone(them), id: "third", name: "Third", active: false, hasPriority: false, battlefield: [], graveyard: [], exile: [], command: [] })')
    await change(page, 'g.players.find((p) => p.id === "third").left = true')
    await expect.poll(() => played(page)).toContain(`out 3rd${tag}`)
    await expect(page.getByTestId('turn-strip').locator('.plaque.out')).toHaveCount(1)
  })

  test(`the monarch's crown flies to its new holder, and night falls with a faint tint that stays (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, 'g.players.find((p) => !p.you).monarch = true')
    await change(page, 'g.players.find((p) => !p.you).monarch = false; g.players.find((p) => p.you).monarch = true')
    await expect.poll(async () => (await played(page)).filter((p) => p === `crown monarch${tag}`).length).toBe(2)
    await change(page, 'g.dayNight = "night"')
    await expect.poll(() => played(page)).toContain(`daynight night${tag}`)
    await expect(page.getByTestId('board')).toHaveAttribute('data-night', 'true')
  })

  test(`commander damage flies to a ring on the player it hit, which turns red from 18 (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    const hit = (n: number) => `const them = g.players.find((p) => !p.you); const c = g.players.find((p) => p.you).battlefield.find((c) => c.types.includes("Creature")); c.commanderInfo = { castCount: 1, tax: 2, damage: { [them.name]: ${n} } }`
    // a commander on the battlefield, then its hits
    await change(page, hit(0))
    await change(page, hit(14))
    await expect.poll(() => played(page)).toContain(`commander damage 14${tag}`)
    const badge = page.locator('.player-panel .cmdr-badge')
    await expect(badge).toHaveCount(1)
    await expect(badge).not.toHaveClass(/danger/)
    await change(page, hit(18))
    await expect.poll(() => played(page)).toContain(`commander damage 18${tag}`)
    await expect(badge).toHaveClass(/danger/)
  })

  test(`milled cards riffle into the graveyard, and a discarded one flies there from the hand (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, 'const them = g.players.find((p) => !p.you); const model = them.battlefield.find((c) => c.types.includes("Creature")); them.libraryCount -= 4; for (let i = 0; i < 4; i++) them.graveyard.push({ ...structuredClone(model), id: "milled-" + i, zone: "GRAVEYARD" })')
    await expect.poll(() => played(page)).toContain(`mill 4${tag}`)
    await change(page, 'const me = g.players.find((p) => p.you); const c = g.hand[g.hand.length - 1]; g.hand = g.hand.slice(0, -1); me.graveyard.push({ ...c, id: c.id + "-gy", zone: "GRAVEYARD" })')
    await expect.poll(() => played(page)).toContain(`discard 1${tag}`)
  })

  test(`a card's coin and die land on the table by default, and a shuffled library riffles (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    const say = (lines: string[]) => page.evaluate((lines) => (window as unknown as { __xmageStore: { getState: () => { demoChange: (f: () => void, log: string[]) => void } } }).__xmageStore.getState().demoChange(() => {}, lines), lines)
    const me = await page.evaluate(() => (window as unknown as { __xmageStore: { getState: () => { game: { state: { players: { you: boolean; name: string }[] } } } } }).__xmageStore.getState().game.state.players.find((p) => p.you)!.name)
    await say([`${me} flipped Heads (source: Krark's Thumb)`, `[Roll a die] ${me} rolled a d20, result: 17`])
    await expect.poll(() => page.evaluate(() => (window as unknown as { __xmageStore: { getState: () => { game: { cardRolls?: unknown[] } } } }).__xmageStore.getState().game.cardRolls?.length ?? 0)).toBe(2)
    if (view === '2d') await expect(page.locator('.card-roll-toy.roll-coin b')).toHaveText('Heads')
    await say([`${me}'s library is shuffled`])
    await expect.poll(() => played(page)).toContain(`shuffle${tag}`)
  })

  test(`a match clock goes amber under a minute and red under ten seconds, with the screen edge for yours (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    await change(page, 'for (const o of g.players) { o.timeLeftSeconds = o.you ? 59 : 300; o.timerActive = !!o.you; o.hasPriority = !!o.you }')
    await expect(page.getByTestId('rail-clock')).toHaveClass(/low-amber/)
    await expect(page.locator('.player-panel .pp-timer.low-amber')).toHaveCount(1)
    await expect(page.locator('.clock-edge')).toHaveCount(0)
    await change(page, 'for (const o of g.players) if (o.you) o.timeLeftSeconds = 9')
    await expect(page.getByTestId('rail-clock')).toHaveClass(/low-red/)
    await expect(page.locator('.clock-edge')).toHaveCount(1)
  })

  test(`a mulligan sends the hand back and deals the new one, and your untap step glints (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, 'g.activePlayerId = ""')
    await change(page, 'g.hand = g.hand.slice(0, 7).map((c, i) => ({ ...c, id: "new-" + i }))')
    await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(new RegExp(`^mulligan \\d+${tag}$`)))
    await expect.poll(() => played(page)).toContain(`deal 7${tag}`)
    await change(page, 'const me = g.players.find((p) => p.you); g.activePlayerId = me.id; g.step = "END_TURN"; for (const c of me.battlefield) c.permanent.tapped = true')
    await change(page, 'const me = g.players.find((p) => p.you); g.turn += 1; g.step = "UPKEEP"; for (const c of me.battlefield) c.permanent.tapped = false')
    await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(new RegExp(`^untap \\d+${tag}$`)))
  })

  test(`a board of 150 tapped permanents untaps with one band of light, and the frames keep up (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, `const me = g.players.find((p) => p.you); const model = me.battlefield.find((c) => c.types.includes("Creature"));
      for (let i = 0; i < 150; i++) me.battlefield.push({ ...structuredClone(model), id: "swarm-" + i, name: "Soldier", token: true });
      for (const c of me.battlefield) c.permanent.tapped = true; g.activePlayerId = me.id; g.step = "END_TURN"`)
    // the tokens' own beat is over before the untap
    await page.waitForTimeout(3000)
    const during = frames(page, 2000)
    await change(page, 'const me = g.players.find((p) => p.you); g.turn += 1; g.step = "UPKEEP"; for (const c of me.battlefield) c.permanent.tapped = false')
    const f = await during
    test.info().annotations.push({ type: 'frames', description: JSON.stringify(f) })
    await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(new RegExp(`^untap \\d{3}${tag}$`)))
    expect(f.worstMs, 'longest frame while the board untaps').toBeLessThan(view === '3d' ? 3000 : 1000)
  })

  test(`declared attackers charge at what they attack, and blockers brace (${view})`, async ({ page }) => {
    await motion(page, true)
    await openView(page, view)
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, `const them = g.players.find((p) => !p.you); const me = g.players.find((p) => p.you); g.step = "DECLARE_ATTACKERS";
      g.combat = [{ defenderId: them.id, defenderName: them.name, blocked: false, attackers: me.battlefield.filter((c) => c.types.includes("Creature")).slice(0, 2).map((c) => c.id), blockers: [] }]`)
    await expect.poll(() => played(page)).toContain(`attack 2${tag}`)
    await change(page, `const them = g.players.find((p) => !p.you); g.step = "DECLARE_BLOCKERS"; g.combat[0].blockers = [them.battlefield.find((c) => c.types.includes("Creature")).id]; g.combat[0].blocked = true`)
    await expect.poll(() => played(page)).toContain(`block 1${tag}`)
  })
}

test('a tapped card turns on its own rotate and stays in its place, and the transform only places it', async ({ page }) => {
  await motion(page, true)
  await open(page)
  const tile = page.locator('.battlefield .bf-canvas > .card-tile').first()
  const id = await tile.getAttribute('data-card-id')
  const before = await tile.boundingBox()
  await change(page, `for (const p of g.players) for (const c of p.battlefield) if (c.id === ${JSON.stringify(id)}) c.permanent.tapped = true`)
  const tapped = page.locator(`.bf-canvas > .card-tile[data-card-id="${id}"]`)
  await expect(tapped).toHaveClass(/tapped/)
  await expect.poll(() => tapped.evaluate((e) => getComputedStyle(e).rotate)).toBe('90deg')
  expect(await tapped.evaluate((e) => e.style.transform)).not.toContain('rotate')
  // turned about its own centre: the middle of the card stays put
  const after = (await tapped.boundingBox())!
  expect(Math.abs(after.y + after.height / 2 - (before!.y + before!.height / 2))).toBeLessThan(2)
})

test('a flier that enters lands and shows, floating only once it is down', async ({ page }) => {
  await motion(page, true)
  await open(page)
  await change(
    page,
    `const me = g.players.find((p) => p.you)
     const bear = g.players.flatMap((p) => p.battlefield).find((c) => c.types.includes('Creature'))
     me.battlefield.push({ ...structuredClone(bear), id: 'new-flier', rules: ['Flying'], permanent: { ...structuredClone(bear.permanent), tapped: false, attacking: false, blocking: false } })`
  )
  const flier = page.locator('.bf-canvas > .card-tile[data-card-id="new-flier"]')
  await expect(flier).toHaveClass(/rest-flying/)
  await expect(page.locator('.fx-layer .fx-card').first()).toBeAttached()
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
  await expect(flier).toHaveCSS('opacity', '1')
  expect(await flier.evaluate((e) => getComputedStyle(e).animationName)).toBe('rest-float')
})

test('Calm keeps the flight of a cast and drops the shake, the idle loops and the living mats', async ({ page }) => {
  await motion(page, true)
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, calm: true } }))
  })
  await open(page)
  await expect(page.locator('.live-mat')).toHaveCount(0)
  await castBolt(page)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(1)
  const loops = () => page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && (a.effect as KeyframeEffect).target?.closest('.game')).length)
  expect(await loops()).toBe(0)
})
