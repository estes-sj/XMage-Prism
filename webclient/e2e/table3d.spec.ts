import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// The 3D table on the offline demo. Headless Chromium draws in software, which the client refuses for the 3D table,
// so these tests turn the override on. Cards on the canvas are found through window.__table3d.

async function open(page: Page, fixture = 'board', query = '') {
  await page.addInitScript(() => location.protocol === 'about:' || localStorage.setItem('xmage.force3d', '1'))
  // FINE=1 runs every test on the high-detail table too
  if (process.env.FINE)
    await page.addInitScript(() => {
      if (location.protocol === 'about:') return
      const kept = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...kept, ui: { ...kept.ui, animations: true, calm: false, highDetail: true } }))
    })
  await page.goto('about:blank')
  await page.goto(`/#/demo/${fixture}?noprompt${query}`)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 20_000 })
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas').first()).toBeVisible({ timeout: 30_000 })
  if (process.env.FINE) await expect(page.locator('.table3d.fine')).toBeVisible()
  // the scene mounts a moment after its canvas
  await page.waitForFunction(() => !!window.__table3d)
}

test.beforeEach(({ browserName }, testInfo) => {
  // headless Firefox has no WebGL 2: it can only show the refusal
  if (!testInfo.title.startsWith('without a graphics card')) test.skip(browserName !== 'chromium', 'headless Firefox cannot draw 3D')
})

const screenOf = (page: Page, name: string) => page.evaluate((n) => window.__table3d?.screenOf(n) ?? null, name)

async function at(page: Page, name: string) {
  await expect.poll(() => screenOf(page, name)).not.toBeNull()
  return (await screenOf(page, name))!
}

test('changing the graphics in Settings keeps the 3D table: the canvas it replaces is no failure', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByTestId('graphics-high').click()
  await expect(page.locator('.table3d.fine')).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('graphics-regular').click()
  await expect(page.locator('.table3d.fine')).toHaveCount(0)
  // a context that is lost for good is given up after 3 seconds
  await page.waitForTimeout(4500)
  await expect(page.getByRole('heading', { name: 'The 3D table could not load' })).toHaveCount(0)
  await expect(page.getByTestId('table3d').locator('canvas').first()).toBeVisible()
  // the layouts belong to the flat board: Settings says so, and picking one goes there
  await expect(page.getByTestId('layout-note')).toContainText('3D table')
  await page.getByTestId('layout-focus').click()
  await expect(page.locator('main.table')).toBeVisible()
  await expect(page.getByTestId('layout-focus')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('layout-note')).toHaveCount(0)
})

test('switch to the 3D table, play a land from the scene hand, read a card, switch back', async ({ page }) => {
  await open(page)
  const hand = page.locator('.hand .card-tile')
  const before = await hand.count()
  const land = (await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().getAttribute('data-card-id'))!
  const p = await at(page, land)
  await page.mouse.move(p.x, p.y)
  await expect(page.getByTestId('inspector')).toContainText('Basic Land')
  await page.mouse.click(p.x, p.y)
  await expect(hand).toHaveCount(before - 1)
  await expect(page.getByTestId('log')).toContainText('You play')
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d')).toHaveCount(0)
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
})

test('while paying, the untapped land of a pile lies on top of the tapped ones, also when the pointer comes over those', async ({ page }) => {
  await open(page)
  type Store = { getState: () => any; setState: (s: object) => void }
  const [free, spent] = await page.evaluate(() => {
    const S = (globalThis as unknown as { __xmageStore: Store }).__xmageStore
    const { game } = S.getState()
    const forests = game.state.players.find((p: any) => p.you).battlefield.filter((c: any) => c.name === 'Forest')
    const [first, ...rest] = forests.map((c: any) => c.id) as string[]
    const players = game.state.players.map((p: any) => (!p.you ? p : { ...p, battlefield: p.battlefield.map((c: any) => (c.name === 'Forest' ? { ...c, playable: c.id === first, permanent: { ...c.permanent, tapped: c.id !== first } } : { ...c, playable: false })) }))
    S.setState({ game: { ...game, state: { ...game.state, players }, prompt: { type: 'GAME_PLAY_MANA', event: { message: 'Pay {G}' } } } })
    return [first, rest.at(-1)!]
  })
  await page.waitForTimeout(1500)
  const [a, b] = [await at(page, spent), await at(page, free)]
  await page.mouse.move(a.x + (a.x - b.x), a.y + (a.y - b.y))
  await page.mouse.move(b.x, b.y, { steps: 6 })
  // the pile spreads under the pointer: the land is taken where it lies then
  await page.waitForTimeout(900)
  const c = await at(page, free)
  await page.mouse.move(c.x, c.y, { steps: 3 })
  await expect(page.getByTestId('inspector')).toContainText('Forest')
  await expect(page.getByTestId('inspector')).not.toContainText('Tapped')
})

test('a pile spreads while the pointer rests on it, stays open over all its cards, and closes when the pointer leaves', async ({ page }) => {
  await open(page)
  const ids = await page.evaluate(() => {
    const { game } = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState()
    return game.state.players.find((p: any) => p.you).battlefield.filter((c: any) => c.name === 'Forest' && !c.permanent.tapped).map((c: any) => c.id) as string[]
  })
  expect(ids.length).toBeGreaterThan(1)
  const width = async () => {
    const xs = await Promise.all(ids.map(async (id) => (await at(page, id)).x))
    return Math.max(...xs) - Math.min(...xs)
  }
  await page.waitForTimeout(1500)
  const closed = await width()
  const top = await at(page, ids[ids.length - 1])
  await page.mouse.move(top.x, top.y, { steps: 4 })
  await expect.poll(width).toBeGreaterThan(closed * 1.8)
  await page.waitForTimeout(900)
  const spread = await width()
  for (const id of ids) {
    const p = await at(page, id)
    await page.mouse.move(p.x, p.y, { steps: 5 })
    await page.waitForTimeout(350)
    expect(Math.abs((await width()) - spread)).toBeLessThan(4)
  }
  await page.mouse.move(5, 5, { steps: 4 })
  await expect.poll(width).toBeLessThan(closed * 1.2)
})

test('aim Lightning Bolt at the opponent through their life plate', async ({ page }) => {
  await open(page)
  const bolt = (await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().getAttribute('data-card-id'))!
  const b = await at(page, bolt)
  await page.mouse.click(b.x, b.y)
  await expect(page.getByTestId('prompt')).toContainText('Select target')
  const opponent = (await page.locator('.panels3d [data-player-id]').first().getAttribute('data-player-id'))!
  const plate = await at(page, opponent)
  await page.mouse.click(plate.x, plate.y)
  await page.getByTestId('done').click()
  await expect(page.locator('.panels3d [data-testid=life]').first()).toHaveText('17')
})

test('high detail: a card dragged out of the hand fan is played, one let go in the hand is not', async ({ page }) => {
  test.skip(!process.env.FINE, 'the hand fan belongs to the high-detail table')
  await open(page)
  const bolt = (await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().getAttribute('data-card-id'))!
  const from = await at(page, bolt)
  const drag = async (dx: number, dy: number) => {
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x + dx, from.y + dy, { steps: 6 })
    await page.mouse.up()
  }
  await drag(60, -10)
  await page.waitForTimeout(1000)
  await expect(page.getByTestId('prompt')).not.toContainText('Select target')
  await drag(-60, -260)
  await expect(page.getByTestId('prompt')).toContainText('Select target')
})

test('a card that leaves the hand while it is held lets go of the camera', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page)
  const spot = () => page.evaluate(() => window.__table3d!.screenOf((globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: any) => p.you).battlefield[0].id)!)
  const bolt = (await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().getAttribute('data-card-id'))!
  const from = await at(page, bolt)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 30, from.y - 60, { steps: 4 })
  // a discard takes it away
  await page.evaluate((id) => {
    const S = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const { game } = S.getState()
    S.setState({ game: { ...game, state: { ...game.state, hand: game.state.hand.filter((c: any) => c.id !== id) } } })
  }, bolt)
  await expect(page.locator(`.hand .card-tile[data-card-id="${bolt}"]`)).toHaveCount(0)
  await page.mouse.up()
  // the camera starts locked
  await page.getByTestId('camera-lock').click()
  const before = await spot()
  const box = (await page.getByTestId('table3d').locator('canvas').first().boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3)
  await page.mouse.wheel(0, -600)
  await expect.poll(async () => Math.hypot((await spot()).x - before.x, (await spot()).y - before.y), { timeout: 30_000 }).toBeGreaterThan(5)
})

test('high detail: a portrait opens its player’s panel, and creatures meet in the middle once blocks are made', async ({ page }) => {
  test.skip(!process.env.FINE, 'belongs to the high-detail table')
  test.setTimeout(90_000)
  await open(page)
  const panel = page.locator('.panels3d [data-player-id]').first()
  await expect(panel).toBeHidden()
  const face = await at(page, (await panel.getAttribute('data-player-id'))!)
  await page.mouse.click(face.x, face.y)
  await expect(panel).toBeVisible()
  type Store = { getState: () => any; setState: (s: object) => void }
  const ids = await page.evaluate(() => {
    const S = (globalThis as unknown as { __xmageStore: Store }).__xmageStore
    const { game } = S.getState()
    const [mine, his] = [true, false].map((you) => game.state.players.find((p: any) => p.you === you))
    const a = mine.battlefield.filter((c: any) => c.types.includes('Creature')).at(-1).id
    const b = his.battlefield.find((c: any) => c.types.includes('Creature')).id
    S.setState({ game: { ...game, state: { ...game.state, step: 'DECLARE_BLOCKERS', combat: [{ defenderId: his.id, attackers: [a], blockers: [b] }] } } })
    return [a, b] as string[]
  })
  await expect.poll(async () => {
    const [a, b] = await Promise.all(ids.map((id) => screenOf(page, id)))
    return Math.abs(a!.x - b!.x) < 30 && a!.y > b!.y
  }, { timeout: 40_000 }).toBe(true)
})

test('high detail: a big moment plays in full over the table and then leaves it as it is', async ({ page }) => {
  test.skip(!process.env.FINE, 'belongs to the high-detail table')
  test.setTimeout(90_000)
  await open(page, 'board', '&trial')
  await page.waitForFunction(() => '__clip' in window)
  const full = page.locator('.table3d-full')
  await expect(full).toBeHidden()
  // a slow renderer shows it only for a moment, before the table goes back to the usual effects
  await full.evaluate((c: HTMLElement) => new MutationObserver(() => c.style.visibility === 'visible' && (c.dataset.shown = '1')).observe(c, { attributeFilter: ['style'] }))
  await page.evaluate(() => (window as unknown as { __clip: { scenes: Record<string, [unknown, () => void]> } }).__clip.scenes.hdExile[1]())
  await expect(full).toHaveAttribute('data-shown', '1', { timeout: 40_000 })
  await expect(full).toBeHidden({ timeout: 40_000 })
})

test('high detail: a room stands around the table, and a commander steps out of the smoke once', async ({ page }) => {
  test.skip(!process.env.FINE, 'belongs to the high-detail table')
  test.setTimeout(180_000)
  await page.route('**/painting?*', (r) => r.fulfill({ status: 204 })) // without the service the whole art is shown
  await open(page, 'board', '&trial')
  const picture = page.waitForResponse(/arenas\/manor-b\.webp/)
  await page.locator('[data-arena=manor]').click()
  expect((await picture).ok()).toBe(true)
  await page.locator('[data-commander="Krenko, Mob Boss"]').click()
  await expect(page.locator('.entrance-name')).toContainText('Krenko', { timeout: 20_000 })
  await expect(page.locator('.entrance')).toHaveCount(0, { timeout: 40_000 })
  // a click on the painting ends the next one early, and reaches nothing behind it
  await page.locator('[data-commander="Krenko, Mob Boss"]').click()
  await expect(page.locator('.entrance-shield')).toBeAttached({ timeout: 20_000 })
  await page.evaluate(() => addEventListener('click', (e) => ((window as any).hit = (e.target as Element).className)))
  await page.mouse.click(page.viewportSize()!.width / 2, page.viewportSize()!.height * 0.46)
  await expect(page.locator('.entrance')).toHaveCount(0, { timeout: 1_000 })
  expect(await page.evaluate(() => (window as any).hit)).toBe('entrance-shield')
})

test('high detail: a room fills the whole screen, and the pointer still meets the cards and the panels', async ({ page }) => {
  test.skip(!process.env.FINE, 'belongs to the high-detail table')
  test.setTimeout(180_000)
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const kept = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...kept, ui: { ...kept.ui, arena: 'manor' } }))
  })
  await open(page)
  const canvas = (await page.getByTestId('table3d').locator('canvas').first().boundingBox())!
  const view = page.viewportSize()!
  expect([canvas.x, canvas.y, canvas.width, canvas.height].map(Math.round)).toEqual([0, 0, view.width, view.height])
  // the log waits folded, and opens
  await expect(page.locator('.log-panel')).toHaveClass(/folded/)
  await page.locator('.log-panel .log-fold').click()
  await expect(page.locator('.log-panel')).not.toHaveClass(/folded/)
  // a card in the hand, then a card on the table
  const bolt = (await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().getAttribute('data-card-id'))!
  const from = await at(page, bolt)
  // the card stands large where it is, so the preview beside it has only the text
  await page.mouse.move(from.x, from.y, { steps: 3 })
  await expect(page.getByTestId('inspector')).toContainText('Lightning Bolt', { timeout: 20_000 })
  await expect(page.getByTestId('inspector').locator('.preview-tilt')).toHaveCount(0)
  await page.mouse.click(from.x, from.y)
  await expect(page.getByTestId('prompt')).toContainText('Select target', { timeout: 20_000 })
  const face = await at(page, (await page.locator('.panels3d [data-player-id]').first().getAttribute('data-player-id'))!)
  await page.mouse.click(face.x, face.y)
  await expect(page.getByTestId('prompt')).not.toContainText('Select target', { timeout: 20_000 })
})

test('drag a card from the hand bar onto the table to play it', async ({ page }) => {
  test.skip(!!process.env.FINE, 'the high-detail table holds the hand itself, there is no bar')
  await open(page)
  const bolt = page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first()
  await bolt.dragTo(page.getByTestId('table3d'), { targetPosition: { x: 400, y: 200 } })
  await expect(page.getByTestId('prompt')).toContainText('Select target')
})

test('toys: roll a die, count, and see them in the flat board too', async ({ page }) => {
  await open(page)
  const bar = page.getByTestId('toy-bar')
  await bar.getByRole('button', { name: 'd20' }).click()
  await bar.getByRole('button', { name: 'Counter' }).click()
  await page.getByTestId('toy-text').fill('poison')
  await page.getByTestId('toy-save').click()
  if (process.env.FINE) await page.getByTestId('panels-toggle').click()
  const chips = page.locator('.panels3d [data-testid=toy-chips]').last()
  await expect(chips.locator('button.die')).toHaveText(/^d20: \d+$/)
  const counter = chips.locator('button.counter')
  await counter.click()
  await counter.click()
  await counter.click({ button: 'right' })
  await expect(counter).toHaveText('poison: 1')
  // clicking the die on the table rolls it, shift-click removes it
  const id = (await chips.locator('button.die').getAttribute('data-toy-id'))!
  // the open panels lie over the near left corner, where new toys are put
  if (process.env.FINE) await page.getByTestId('panels-toggle').click()
  const die = await at(page, `toy:${id}`)
  await page.keyboard.down('Shift')
  await page.mouse.click(die.x, die.y)
  await page.keyboard.up('Shift')
  await expect(chips.locator('button.die')).toHaveCount(0)
  await page.getByTestId('view-toggle').click()
  await expect(page.locator('.seat.mine [data-testid=toy-chips] button.counter')).toHaveText('poison: 1')
})

test('the table draws nothing while nothing changes, and the camera presets move it', async ({ page }) => {
  test.slow(!!process.env.FINE, 'the software renderer takes long to load the lit table')
  await open(page)
  const stats = () => page.evaluate(() => window.__table3d!.stats())
  // a card picture that arrives draws a frame, as it should: on a busy machine they come late, so first wait until the
  // table has been still for a second, then it must stay still
  await expect
    .poll(async () => {
      const before = (await stats()).frames
      await page.waitForTimeout(1000)
      return (await stats()).frames === before
    }, { timeout: process.env.FINE ? 70_000 : 30_000, intervals: [0] })
    .toBe(true)
  const a = await stats()
  await page.waitForTimeout(1500)
  expect((await stats()).frames).toBe(a.frames)
  // a permanent: the high-detail hand moves with the camera
  const land = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: any) => p.you).battlefield[0].id as string)
  const before = await at(page, land)
  await page.keyboard.press('v')
  await expect.poll(async () => (await screenOf(page, land))?.y).not.toBe(before.y)
  await page.keyboard.press('o')
  await expect(page.getByTestId('orbit-toggle')).toHaveAttribute('aria-pressed', 'true')
})

test('a middle drag orbits the table and the camera stays there until H', async ({ page }) => {
  // the software renderer needs far longer for a glide on the lit table
  const slow = { timeout: process.env.FINE ? 40_000 : 5_000 }
  test.setTimeout(120_000)
  await open(page)
  // the camera starts locked
  await page.getByTestId('camera-lock').click()
  // a permanent: the high-detail hand moves with the camera
  const land = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: any) => p.you).battlefield[0].id as string)
  // once the room is there and the camera has come to rest
  await page.waitForLoadState('networkidle')
  let seated = await at(page, land)
  let still = 0 // a page that is busy with the room can stand still for a second as well
  await expect.poll(async () => {
    const was = seated
    seated = await at(page, land)
    return (still = Math.hypot(seated.x - was.x, seated.y - was.y) < 0.05 ? still + 1 : 0)
  }, { ...slow, timeout: slow.timeout + 5000, intervals: [1000] }).toBeGreaterThan(2)
  const box = (await page.getByTestId('table3d').locator('canvas').first().boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3)
  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(box.x + box.width / 2 + 300, box.y + box.height / 3, { steps: 10 })
  await expect.poll(async () => (await screenOf(page, land))?.x, slow).not.toBeCloseTo(seated.x, 0)
  await page.mouse.up({ button: 'middle' })
  await page.waitForTimeout(1000)
  expect((await screenOf(page, land))!.x).not.toBeCloseTo(seated.x, 0)
  await page.keyboard.press('h')
  await expect.poll(async () => (await screenOf(page, land))?.x, slow).toBeCloseTo(seated.x, 0)
})

test('without a graphics card the 3D button is off and says why', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'the test WebKit names no software renderer, so the button stays on')
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('view-toggle')).toBeDisabled()
  await expect(page.getByTestId('view-toggle')).toHaveAttribute('title', /graphics card|no WebGL 2/)
})

test('on a tablet the toys and the camera buttons stay clear of each other', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await open(page)
  const toys = (await page.getByTestId('toy-bar').boundingBox())!
  expect(toys.x + toys.width).toBeLessThan((await page.locator('.camera-bar').boundingBox())!.x)
})

test('four players sit two to a side: you bottom right, the next player beside you, the other two across', async ({ page }) => {
  await open(page, 'board', '&players=4')
  // the panels list the other players in turn order, then you
  const ids = await page.locator('.panels3d [data-player-id]').evaluateAll((els) => els.map((e) => e.getAttribute('data-player-id')!))
  expect(ids).toHaveLength(4)
  const [next, across, last, me] = await Promise.all(ids.map((id) => at(page, id)))
  expect(me.x).toBeGreaterThan(next.x)
  expect(Math.abs(me.y - next.y)).toBeLessThan(5)
  expect(across.y).toBeLessThan(me.y)
  expect(across.x).toBeLessThan(last.x)
  expect(Math.abs(across.y - last.y)).toBeLessThan(5)
  // and the table still plays: a land from the scene hand
  const before = await page.locator('.hand .card-tile').count()
  const land = (await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().getAttribute('data-card-id'))!
  const p = await at(page, land)
  await page.mouse.click(p.x, p.y)
  await expect(page.locator('.hand .card-tile')).toHaveCount(before - 1)
})

test('the camera button saves a picture of the screen, the 3D table included, and of the flat board', async ({ page }) => {
  await open(page)
  for (const view of ['3D', '2D']) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('screenshot').click()])
    expect(download.suggestedFilename(), view).toMatch(/^xmage-turn-\d+-\d{4}-\d\d-\d\d-\d{4}\.png$/)
    const bytes = (await (await download.createReadStream()).toArray()).reduce((n, b) => n + b.length, 0)
    expect(bytes, view).toBeGreaterThan(50_000)
    await page.getByTestId('view-toggle').click()
  }
})

test('dice: the face on top after every roll is the number rolled, for the d6, the d20 and the coin', async ({ page }) => {
  await open(page)
  const bar = page.getByTestId('toy-bar')
  for (const name of ['d6', 'd20', 'Coin']) await bar.getByRole('button', { name, exact: true }).click()
  const toys = () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.toys as { id: string; sides: number; value: number; rolls: number }[])
  await expect.poll(async () => (await toys()).length).toBe(3)
  const seen = new Set<string>()
  for (const toy of await toys()) {
    for (let i = 0; i < 20; i++) {
      const before = (await toys()).find((t) => t.id === toy.id)!
      await page.evaluate(([id]) => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().toy('diceRoll', { id }), [toy.id])
      // the roll counts up even when the same number comes up, then the die settles
      await expect.poll(async () => (await toys()).find((t) => t.id === toy.id)!.rolls).toBe(before.rolls + 1)
      const now = (await toys()).find((t) => t.id === toy.id)!
      await expect
        .poll(() => page.evaluate((id) => window.__table3d?.dieFace(id) ?? null, toy.id), { message: `d${toy.sides} roll ${i + 1}` })
        .toEqual({ value: now.value, rolling: false })
      seen.add(`${toy.sides}:${now.value}`)
    }
  }
  // 20 rolls of each show more than one face, so the check could tell a stuck die
  for (const sides of [6, 20, 2]) expect([...seen].filter((s) => s.startsWith(`${sides}:`)).length, `faces seen on the ${sides}-sided die`).toBeGreaterThan(1)
})

test('high detail: a graphics card that cannot build the light layer still plays', async ({ page }) => {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: true, calm: false, highDetail: true } }))
    const real = WebGL2RenderingContext.prototype.getProgramParameter
    WebGL2RenderingContext.prototype.getProgramParameter = function (p, what) {
      return what === this.LINK_STATUS ? false : real.call(this, p, what)
    }
  })
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('board')).toBeVisible()
  await expect(page.locator('div.fx-canvas')).toHaveCount(1)
  await page.waitForTimeout(500)
  await expect(page.getByTestId('board')).toBeVisible()
})

test('a game opens at your seat, and glides up to the view from above once the opening hands are kept', async ({ page }) => {
  test.setTimeout(180_000)
  await page.addInitScript((high) => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.force3d', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: high } }))
    // a place somebody left the camera in before, high and far back, is not where it goes
    localStorage.setItem('xmage.camera3d', JSON.stringify({ 2: [0, 40, 30, 0, 0, 6] }))
  }, !!process.env.FINE)
  await login(page, uniqueName('rise'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByTestId('create-table').click()
  const seat = page.locator('.camera-bar button').nth(0)
  const above = page.locator('.camera-bar button').nth(1)
  const now = () => page.evaluate(() => { const g = (globalThis as any).__xmageStore.getState().game; return { step: g?.state?.step ?? null, type: g?.prompt?.type, message: g?.prompt?.event?.message ?? '' } })
  await expect(async () => {
    const at = await now()
    // who starts is asked first, now and then
    if (at.type === 'GAME_TARGET') await page.evaluate(() => { const s = (globalThis as any).__xmageStore.getState(); return s.answerUuid(s.game.state.players.find((p: any) => p.you).id) })
    expect(at.message).toMatch(/Mulligan/)
  }).toPass({ timeout: 90_000 })
  await expect(seat).toHaveClass(/on/)
  // a press on the table that moves nothing, such as a click on a card, does not hold the camera at the seat
  await page.locator('.table3d canvas').evaluate((el) => {
    const at = { pointerId: 1, pointerType: 'mouse', clientX: 600, clientY: 400, bubbles: true }
    el.dispatchEvent(new PointerEvent('pointerdown', { ...at, button: 0, buttons: 1 }))
    el.dispatchEvent(new PointerEvent('pointerup', at))
  })
  await page.evaluate(() => (globalThis as any).__xmageStore.getState().answerBoolean(false))
  await expect.poll(async () => (await now()).step, { timeout: 60_000 }).not.toBeNull()
  await expect(above).toHaveClass(/on/, { timeout: 15_000 })
  // it ends exactly where the button takes it
  const eye = () => page.evaluate(() => (window as any).__table3d.eye() as number[])
  const rest = async () => {
    let last = await eye()
    await expect(async () => {
      const before = last
      await page.waitForTimeout(500)
      last = await eye()
      expect(Math.hypot(...last.map((v, i) => v - before[i]))).toBeLessThan(0.002)
    }).toPass({ timeout: 45_000, intervals: [600] })
    return last
  }
  const glided = await rest()
  await seat.click()
  await rest()
  await above.click()
  const picked = await rest()
  expect(Math.hypot(...picked.map((v, i) => v - glided[i]))).toBeLessThan(0.1)
})

test('an attacker dragged onto the opponent attacks them', async ({ page }) => {
  await open(page, 'attack')
  const { mine, foe } = await page.evaluate(() => {
    const w = window as any
    const players = w.__xmageStore.getState().game.state.players
    w.answers = []
    w.__xmageStore.setState({ answerUuid: async (id: string) => void w.answers.push(id) })
    return { mine: players.find((p: any) => p.you).battlefield.find((c: any) => c.name === 'Serra Angel').id as string, foe: players.find((p: any) => !p.you).id as string }
  })
  const answers = () => page.evaluate(() => (window as any).answers as string[])
  // the cards glide to their places first
  await page.waitForTimeout(1500)
  const from = await at(page, mine)
  const to = await at(page, foe)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 12 })
  await page.mouse.up()
  await expect.poll(answers).toEqual([mine])
  // the engine asks whom it attacks: the drop is the answer
  await page.evaluate((foe) => {
    const store = (window as any).__xmageStore
    const { game } = store.getState()
    store.setState({ game: { ...game, prompt: { ...game.prompt, type: 'GAME_TARGET', event: { ...game.prompt.event, targets: [foe] } } } })
  }, foe)
  await expect.poll(answers).toEqual([mine, foe])
})

test('high detail shows the portrait frames of the seats round their portraits', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: true, frame: '' }, engine: {} }))
  })
  await page.goto('/#/demo/board?noprompt')
  await page.waitForFunction(() => !!(window as any).__table3d, null, { timeout: 30_000 })
  const shown = () => page.evaluate(() => !!(window as any).__table3d.screenOf('portrait-frame'))
  expect(await shown()).toBe(false)
  // the server passes on what the other player chose
  const theirs = (frame: string) => page.evaluate((frame) => {
    const store = (window as any).__xmageStore
    const { game } = store.getState()
    store.setState({ game: { ...game, looks: { [game.state.players.find((p: any) => !p.you).name]: { sleeve: '', mat: '', frame } } } })
  }, frame)
  await theirs('five')
  await expect.poll(shown, { timeout: 20_000 }).toBe(true)
  await theirs('')
  await expect.poll(shown, { timeout: 20_000 }).toBe(false)
})

test('the button for true card colors is on a simple board too, and the cards change with it', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: true, arena: 'felt' }, engine: {} }))
  })
  await page.goto('/#/demo/board?noprompt')
  await page.waitForFunction(() => !!(window as any).__table3d, null, { timeout: 30_000 })
  const tint = page.getByTestId('tint-toggle')
  await expect(tint).toHaveAttribute('aria-pressed', 'false')
  const drawn = () => page.evaluate(() => (window as any).__table3d.stats().frames as number)
  await expect(async () => {
    const before = await drawn()
    await page.waitForTimeout(700)
    expect(await drawn()).toBe(before)
  }).toPass({ timeout: 30_000 })
  const still = await drawn()
  await tint.click()
  await expect(tint).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(drawn).toBeGreaterThan(still)
})

test('a locked camera is moved by the view buttons only, and free orbit unlocks it', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: true }, engine: {} }))
  })
  await page.goto('/#/demo/board?noprompt')
  await page.waitForFunction(() => !!(window as any).__table3d, null, { timeout: 30_000 })
  const eye = () => page.evaluate(() => (window as any).__table3d.eye() as number[])
  // slow without a graphics card, so not after a fixed time
  const still = async () => {
    let last = await eye()
    await expect(async () => {
      const before = last
      last = await eye()
      expect(Math.hypot(...last.map((v, i) => v - before[i]))).toBeLessThan(0.002)
    }).toPass({ timeout: 40_000, intervals: [2500] }) // the next frame of the opening glide can take over a second
    return last
  }
  const moved = async (act: () => Promise<void>) => {
    await page.waitForTimeout(1500)
    const a = await still()
    await act()
    await page.waitForTimeout(900)
    const b = await still()
    return Math.hypot(...a.map((v, i) => v - b[i]))
  }
  const { width, height } = page.viewportSize()!
  const drag = async () => {
    await page.mouse.move(width * 0.2, height * 0.45)
    await page.mouse.wheel(0, 400)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(width * 0.3, height * 0.3, { steps: 5 })
    await page.mouse.up({ button: 'right' })
  }
  // it starts locked
  await expect(page.getByTestId('camera-lock')).toHaveAttribute('aria-pressed', 'true')
  expect(await moved(drag)).toBeLessThan(0.02)
  expect(await moved(() => page.locator('.camera-bar button').nth(1).click())).toBeGreaterThan(0.5)
  await page.getByTestId('orbit-toggle').click()
  await expect(page.getByTestId('camera-lock')).toHaveAttribute('aria-pressed', 'false')
  expect(await moved(drag)).toBeGreaterThan(0.5)
})

test('the setup shows your seat for five seconds, then glides to the view from above', async ({ page }) => {
  test.setTimeout(120_000)
  await page.addInitScript((high) => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.force3d', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: high } }))
    localStorage.setItem('xmage.setupDone', '1')
  }, !!process.env.FINE)
  await page.goto('/#/setup')
  const seat = page.locator('.camera-bar button').nth(0)
  const above = page.locator('.camera-bar button').nth(1)
  await expect(seat).toHaveClass(/on/, { timeout: 60_000 })
  const from = Date.now()
  await expect(above).toHaveClass(/on/, { timeout: 30_000 })
  expect(Date.now() - from).toBeGreaterThan(2500) // the button is seen lit a little late on a busy machine
})

test('on a narrow screen the toys and the camera buttons do not lie on each other', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', highDetail: false } }))
  })
  await page.goto('/#/demo/board?noprompt')
  for (const [width, height] of [[320, 568], [390, 844], [732, 412], [768, 1024]]) {
    await page.setViewportSize({ width, height })
    const [table, toys, camera] = await Promise.all([page.getByTestId('table3d'), page.getByTestId('toy-bar'), page.getByRole('toolbar', { name: 'Camera' })].map(async (bar) => {
      await expect(bar).toBeVisible({ timeout: 20_000 })
      return (await bar.boundingBox())!
    }))
    expect(camera.y >= toys.y + toys.height || camera.x >= toys.x + toys.width, `${width} px wide`).toBe(true)
    expect(toys.x + toys.width).toBeLessThanOrEqual(table.x + table.width)
    expect(camera.x).toBeGreaterThanOrEqual(table.x)
  }
})
