import { type Page } from '@playwright/test'
import { expect, test } from './test'

// The 0.8 table on captured games (src/fixtures), no server play: player boxes, step rail, turn strip, hand views,
// zone piles, fonts, the floating card and its keywords, art tiles and the side column's tabs.

async function open(page: Page, fixture: string, query = '?noprompt', ui: Record<string, unknown> = {}) {
  await page.addInitScript((ui) => {
    if (location.protocol === 'about:') return
    if (ui.view === '3d') localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, ...ui } }))
  }, ui)
  await page.goto('about:blank')
  await page.goto(`/#/demo/${fixture}${query}`)
  await expect(page.getByTestId('board')).toBeVisible()
  // the 3D table draws its cards itself
  if (ui.view !== '3d') await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.waitForTimeout(600)
}

/** elements whose text runs outside their own box, or out of the window */
const clipped = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const bad: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      // Firefox's line box runs 2 px past an 18 px box with the digits whole
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) bad.push(`${selector}: ${el.textContent}`)
      if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(`${selector} off screen: ${el.textContent}`)
    }
    return bad
  }, selector)

for (const players of [2, 3, 4, 6]) {
  for (const size of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
    test(`${players} players at ${size.width}x${size.height}: every box, the step rail and the turn strip fit`, async ({ page }) => {
      await page.setViewportSize(size)
      await open(page, 'board', `?noprompt&players=${players}`)
      await expect(page.getByTestId('turn-strip').locator('li')).toHaveCount(players)
      await expect(page.getByTestId('player-panel')).toHaveCount(players)
      await expect(page.getByTestId('phases').locator('li.on')).toHaveCount(1)
      expect(await clipped(page, '[data-testid=life]')).toEqual([])
      // names may end in an ellipsis; the priority diamond on a plaque reaches past its edge on purpose
      const overflow = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight + (document.documentElement.scrollWidth - innerWidth))
      expect(overflow).toBe(0)
      await page.screenshot({ path: test.info().outputPath(`table-${players}-${size.width}.png`) })
    })
  }
}

test('a click on a name in the turn strip brings that board forward in Focus', async ({ page }) => {
  await open(page, 'board', '?noprompt&players=4', { boardLayout: 'focus', followActive: false })
  const plaques = page.getByTestId('turn-strip').locator('.plaque')
  for (const i of [2, 3]) {
    const name = (await plaques.nth(i).locator('.nm').textContent())!
    await plaques.nth(i).click()
    // the board in front has the Show every board button
    await expect(page.getByTestId('seat-theirs').filter({ has: page.getByRole('button', { name: 'Show every board' }) })).toContainText(name)
  }
})

test('the fonts come with the page and load without asking another site', async ({ page }) => {
  const outside: string[] = []
  page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)|typekit/.test(r.url())) outside.push(r.url()) })
  await open(page, 'board')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => [document.fonts.check('20px "Cormorant SC"'), document.fonts.check('14px Inter')])).toEqual([true, true])
  expect(outside).toEqual([])
})

for (const view of ['peek', 'open', 'whole', 'large'] as const) {
  test(`hand view ${view}: 1 and 11 cards stay on the screen and the action bar stays usable`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 })
    for (const hand of [1, 11]) {
      await open(page, 'board', `?noprompt&hand=${hand}`, { handView: view })
      const cards = page.getByTestId('hand').locator('.card-tile')
      await expect(cards).toHaveCount(hand)
      const boxes = await cards.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right, t: r.top })))
      for (const b of boxes) {
        expect(b.l).toBeGreaterThanOrEqual(-1)
        expect(b.r).toBeLessThanOrEqual(1367)
        expect(b.t).toBeLessThan(768) // at least peeking
      }
      if (view === 'whole' || view === 'large') {
        const bottoms = await cards.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().bottom))
        for (const b of bottoms) expect(b).toBeLessThanOrEqual(769)
      }
      await expect(page.getByTestId('auto-pass')).toBeInViewport()
    }
    if (view === 'open') {
      const hand = page.getByTestId('hand')
      await hand.locator('.card-tile').first().hover()
      await expect(page.locator('.hand.open')).toBeVisible()
      await page.waitForTimeout(500) // the rise eases in
      const raised = await hand.locator('.card-tile').first().evaluate((e) => e.getBoundingClientRect().bottom)
      expect(raised).toBeLessThanOrEqual(769)
      await page.keyboard.press('Escape')
      await expect(page.locator('.hand.open')).toHaveCount(0)
    }
  })
}

test('the zone piles sit beside the hand, the library shows the card back', async ({ page }) => {
  await open(page, 'board')
  const piles = page.locator('.zone-piles')
  await expect(piles).toBeVisible()
  await expect(page.getByTestId('pile-library')).toBeVisible()
  await expect(page.locator('.zone-piles img.card-back, .zone-piles .card-back').first()).toBeVisible()
})

test('in a room a large hand leaves its buttons free, and the piles stand whole on a low screen too', async ({ page }) => {
  for (const [width, height, textSize] of [[1500, 860, 1], [1280, 720, 1], [1366, 640, 1], [1024, 780, 1.3]]) {
    await page.setViewportSize({ width, height })
    await open(page, 'board', '?noprompt', { arena: 'grove', showRooms: true, highDetail: false, view: '2d', textSize })
    // a click only lands when no card lies over the button
    await page.getByTestId('hand-tools-open').click({ position: { x: 4, y: 10 }, timeout: 5000 })
    for (const pile of await page.locator('.zone-piles .pile').all()) {
      const box = (await pile.boundingBox())!
      expect(box.y + box.height, `${width}x${height}`).toBeLessThanOrEqual(height)
    }
    // no name runs into the next pile, with large text neither
    for (const name of await page.locator('.zone-piles .pile-name').all()) expect(await name.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
  }
})

test('the card under the pointer floats large with reminder text for its keywords', async ({ page }) => {
  await open(page, 'board')
  await page.locator('.battlefield .card-tile').filter({ has: page.getByAltText('Serra Angel') }).first().hover()
  await expect(page.getByTestId('inspector').locator('.reminder').first()).toContainText('flying or reach')
  await expect(page.getByTestId('inspector')).toBeInViewport()
})

test('art tiles show the name on a landscape tile, and Auto keeps whole cards on a roomy board', async ({ page }) => {
  await open(page, 'board', '?noprompt', { cardLook: 'compact' })
  const tile = page.locator('.battlefield .card-tile.compact').first()
  await expect(tile).toBeVisible()
  const r = await tile.evaluate((e) => e.getBoundingClientRect())
  expect(r.width).toBeGreaterThan(r.height)
  await expect(tile.locator('.tile-name')).not.toBeEmpty()
  await open(page, 'board', '?noprompt', { cardLook: 'auto' })
  await expect(page.getByTestId('battlefield').first().locator('.card-tile.compact')).toHaveCount(0)
})

test('lands of one name share a pile, and the setting puts them back in a row', async ({ page }) => {
  await open(page, 'board', '?noprompt', { rowSharing: true })
  const grouped = await page.locator('.battlefield .card-tile').count()
  await open(page, 'board', '?noprompt', { rowSharing: false })
  const apart = await page.locator('.battlefield .card-tile').count()
  expect(apart).toBeGreaterThanOrEqual(grouped)
})

test('the side column has a Rules tab with a search, and folds the log to one line', async ({ page }) => {
  await open(page, 'board')
  await page.getByTestId('log-fold').click()
  const h = await page.getByTestId('log-panel').evaluate((e) => e.getBoundingClientRect().height)
  expect(h).toBeLessThan(80)
  await page.getByTestId('log-fold').click()
  await page.getByRole('tab', { name: 'Rules' }).click()
  const search = page.getByRole('searchbox').or(page.getByPlaceholder(/search|find/i)).first()
  await search.fill('trample')
  await expect(page.getByTestId('log-panel')).toContainText(/Trample/i)
})

test('seat colours can be turned off', async ({ page }) => {
  await open(page, 'board', '?noprompt&players=3')
  const colored = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid=player-panel]')].map((e) => getComputedStyle(e).getPropertyValue('--seat').trim()))
  const on = await colored()
  expect(new Set(on).size).toBeGreaterThan(1)
  await open(page, 'board', '?noprompt&players=3', { seatColors: false })
  expect(new Set(await colored()).size).toBeLessThanOrEqual(1)
})

test('while an opponent holds priority the bar says whom the game waits for, with their clock under the rail', async ({ page }) => {
  await open(page, 'board')
  const name = await page.evaluate(() => {
    const store = (globalThis as any).__xmageStore
    const g = store.getState().game
    const players = g.state.players.map((p: any) => ({ ...p, hasPriority: !p.you }))
    store.setState({ game: { ...g, prompt: null, answered: null, state: { ...g.state, players } } })
    return players.find((p: any) => !p.you).name
  })
  await expect(page.getByTestId('waiting-for')).toContainText(`Waiting for ${name}`)
  await expect(page.locator('.rail-clock img')).toBeVisible()
})

test('More stops lists the other stops with their keys', async ({ page }) => {
  await open(page, 'board')
  await page.getByTestId('more-stops').click()
  const menu = page.locator('.skip-menu')
  await expect(menu).toBeVisible()
  await expect(menu).toContainText(/F\d/)
  expect(await menu.getByRole('button').count()).toBeGreaterThan(2)
  await page.getByTestId('more-stops').click()
  await expect(menu).toBeHidden()
})

test('at 200% zoom (1366x768 seen as 683x384) the table keeps its action bar and hand in view and nothing runs off sideways', async ({ page }) => {
  await page.setViewportSize({ width: 683, height: 384 })
  await open(page, 'board', '?noprompt&players=4')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await expect(page.getByTestId('done')).toBeInViewport()
  await expect(page.getByTestId('ph-fan').locator('.ph-fan-card').first()).toBeInViewport({ ratio: 0.3 })
  await page.goto('/')
  await expect(page.locator('body')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

for (const height of [768, 1080])
  test(`in a 3D room with four players the stack stays below your lands and artifacts, ${height} px high`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width: Math.round((height * 16) / 9), height })
    await open(page, 'board', '?noprompt&players=4', { view: '3d', highDetail: true, animations: true, calm: false, arena: 'skytemple', roomLogFolded: false })
    const mine = await page.evaluate(() => {
      const store = (globalThis as any).__xmageStore
      const g = store.getState().game
      const me = g.state.players.find((p: any) => p.you)
      const stack = me.battlefield.slice(0, 3).map((c: any, i: number) => ({ ...c, id: `st-${i}`, targets: [] }))
      // as a real game: only there the camera rises to the view from above
      store.setState({ demo: false, game: { ...g, arena: 'skytemple', state: { ...g.state, stack } } })
      return me.battlefield.map((c: any) => c.id) as string[]
    })
    await expect(page.getByTestId('stack-item')).toHaveCount(3)
    // from the middle of your lowest card
    const gap = () =>
      page.evaluate((ids) => {
        const low = Math.max(...ids.map((id) => window.__table3d?.screenOf(id)?.y ?? Infinity))
        return document.querySelector('[data-testid=stack]')!.getBoundingClientRect().top - low
      }, mine)
    await expect.poll(gap, { timeout: 45_000 }).toBeGreaterThan(height * 0.04)
    await expect(page.getByTestId('stack-item').first().locator('.stack-name')).toBeInViewport()
  })

for (const animations of [true, false])
  test(`the name of a target on the stack shows where it is, animations ${animations ? 'on' : 'off'}`, async ({ page }) => {
    await open(page, 'board', '?noprompt&players=4', { animations })
    const target = await page.evaluate(() => {
      const store = (globalThis as any).__xmageStore
      const g = store.getState().game
      const theirs = g.state.players.find((p: any) => !p.you && p.battlefield.length).battlefield[0]
      const spell = { ...g.state.players.find((p: any) => p.you).battlefield[0], id: 'st-0', targets: [theirs.id] }
      store.setState({ game: { ...g, state: { ...g.state, stack: [spell, { ...spell, id: 'st-1' }] } } })
      return theirs as { id: string; name: string }
    })
    const names = page.getByTestId('stack-target')
    await expect(names).toHaveCount(2)
    await expect(names.first()).toHaveText(target.name)
    for (const i of [0, 1]) {
      await names.nth(i).click()
      await expect.poll(() => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.pointed?.id)).toBe(target.id)
    }
    await expect(page.locator(`.bf-canvas [data-card-id="${target.id}"]`).first()).toBeInViewport()
    await page.waitForTimeout(250)
    await page.screenshot({ path: test.info().outputPath('target.png') })
  })

test('Ctrl+Z presses Undo in a game, and only when there is something to take back', async ({ page }) => {
  await open(page, 'board')
  const presses = await page.evaluate(() => {
    document.querySelectorAll('[data-testid=undo]').forEach((b) => b.remove())
    const undo = Object.assign(document.createElement('button'), { disabled: true })
    undo.dataset.testid = 'undo'
    undo.onclick = () => (undo.dataset.n = String(Number(undo.dataset.n ?? 0) + 1))
    document.body.append(undo)
    const press = (init: KeyboardEventInit) => (window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true, ...init })), Number(undo.dataset.n ?? 0))
    const off = press({ ctrlKey: true })
    undo.disabled = false
    return [off, press({ ctrlKey: true }), press({ metaKey: true }), press({ ctrlKey: true, shiftKey: true }), press({ ctrlKey: true, altKey: true })]
  })
  expect(presses).toEqual([0, 1, 2, 2, 2])
})

test('in Focus a target on a board further back brings that board to the front', async ({ page }) => {
  await open(page, 'board', '?noprompt&players=4', { boardLayout: 'focus', followActive: false })
  const id = await page.evaluate(() => {
    const store = (globalThis as any).__xmageStore
    const g = store.getState().game
    const theirs = g.state.players.filter((p: any) => !p.you).at(-1).battlefield[0]
    const spell = { ...g.state.players.find((p: any) => p.you).battlefield[0], id: 'st-0', targets: [theirs.id] }
    store.setState({ game: { ...g, state: { ...g.state, stack: [spell] } } })
    return theirs.id as string
  })
  const card = page.locator(`.bf-canvas [data-card-id="${id}"]`)
  await expect(card).toHaveCount(0)
  await page.getByTestId('stack-target').click()
  await expect(card).toBeVisible()
})
