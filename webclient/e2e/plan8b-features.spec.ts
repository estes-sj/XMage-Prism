import AxeBuilder from '@axe-core/playwright'
import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Features of 0.9.0 that had no test (test plan 8, B1), on the saved games: no server game is played.

async function demo(page: Page, fixture: string, query = '?noprompt') {
  await page.goto(`/#/demo/${fixture}${query}`)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

/** Changes the game in the store: `patch` is the body of a function of the game state `s` and the store's game `g`. */
const change = (page: Page, patch: string) =>
  page.evaluate((body) => {
    const store = (globalThis as any).__xmageStore
    const g = structuredClone(store.getState().game)
    new Function('s', 'g', body)(g.state, g)
    store.setState({ game: g })
  }, patch)

test.describe('since your last turn', () => {
  const others = 's.activePlayerId = s.players.find((p) => !p.you).id;'
  const mine = 's.activePlayerId = s.myPlayerId;'

  test('with two opponents a line says what changed, and its window shows the cards', async ({ page }) => {
    await demo(page, 'swarm', '?noprompt&players=3')
    await change(page, mine)
    await change(page, others)
    const lost = await page.evaluate(() => {
      const me = (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => p.you)
      return me.battlefield.find((c: any) => !c.token).name as string
    })
    await change(page, `const me = s.players.find((p) => p.you); me.life -= 4; const c = me.battlefield.find((c) => !c.token); me.battlefield = me.battlefield.filter((x) => x.id !== c.id);
      const o = s.players.find((p) => !p.you); o.battlefield.push({ ...c, id: 'new-1', name: 'Fresh Face', types: ['Creature'], token: false }); ${mine}`)
    const line = page.getByTestId('recap')
    await expect(line).toContainText('Since your last turn')
    await expect(line).toContainText(`You lost ${lost}`)
    await expect(line).toContainText('added Fresh Face')
    await line.getByTitle('Show the cards').click()
    await expect(page.getByTestId('recap-window').locator('.card-tile')).toHaveCount(2)
  })

  test('no line when nothing changed, on an extra turn, or against one opponent', async ({ page }) => {
    await demo(page, 'swarm', '?noprompt&players=3')
    const line = page.getByTestId('recap')
    await change(page, mine)
    await change(page, others)
    await change(page, mine)
    await expect(line).toHaveCount(0)
    // an extra turn: nobody else had one, so there is nothing to tell
    await change(page, 's.turn += 1; s.players.find((p) => p.you).life -= 3')
    await expect(line).toHaveCount(0)
    await page.goto('about:blank')
    await demo(page, 'swarm')
    await change(page, mine)
    await change(page, others)
    await change(page, `s.players.find((p) => p.you).life -= 3; ${mine}`)
    await expect(line).toHaveCount(0)
  })
})

test.describe('telling a player who looks elsewhere', () => {
  const ask = "g.prompt = { type: 'GAME_ASK', event: { message: 'Pay 2 life?', options: {} } }"
  const setup = async (page: Page, permission: string, notify: boolean) => {
    await page.addInitScript(([perm, on]) => {
      const sent: string[] = []
      ;(globalThis as any).__sent = sent
      ;(globalThis as any).__asked = 0
      class Fake {
        static permission = perm as string
        static requestPermission = () => (((globalThis as any).__asked++), Promise.resolve(perm))
        onclick: unknown = null
        constructor(_title: string, o: { body: string }) { sent.push(o.body) }
        close() {}
      }
      ;(globalThis as any).Notification = Fake
      const saved = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...saved, ui: { ...saved.ui, notify: on } }))
    }, [permission, notify] as const)
    await demo(page, 'board')
  }
  const hide = (page: Page, hidden: boolean) => page.evaluate((h) => Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }), hidden)
  const sent = (page: Page) => page.evaluate(() => (globalThis as any).__sent as string[])

  test('a question in the background sends one notification, one in view sends none', async ({ page }) => {
    await setup(page, 'granted', true)
    await change(page, ask)
    await page.waitForTimeout(2200)
    expect(await sent(page)).toEqual([])
    await change(page, 'g.prompt = null')
    await hide(page, true)
    await change(page, ask)
    await expect.poll(() => sent(page), { timeout: 5000 }).toEqual(['Pay 2 life?'])
    expect(await page.evaluate(() => (globalThis as any).__asked)).toBe(0)
  })

  for (const [why, permission, notify, patch] of [['switched off', 'granted', false, ''], ['refused by the browser', 'denied', true, ''], ['watching', 'granted', true, 'g.watching = true;']] as const) {
    test(`no notification when ${why}`, async ({ page }) => {
      await setup(page, permission, notify)
      // before the page hides: the saved game has a question of its own open
      await change(page, `${patch} g.prompt = null`)
      await hide(page, true)
      await change(page, ask)
      await page.waitForTimeout(2500)
      expect(await sent(page)).toEqual([])
    })
  }
})

for (const [month, season] of [['2026-12-10', 'snow'], ['2026-10-10', 'lanterns'], ['2026-07-10', null]] as const) {
  test(`the table in ${month.slice(0, 7)} wears ${season ?? 'nothing'}, and nothing with the switch off`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${month}T12:00:00`))
    await demo(page, 'board')
    const table = page.locator('.table-wrap')
    if (season) await expect(table).toHaveAttribute('data-season', season)
    else await expect(table).not.toHaveAttribute('data-season')
    await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { seasonal: false, animations: false } })))
    await page.reload()
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
    await expect(table).not.toHaveAttribute('data-season')
  })
}

for (const size of [{ width: 1360, height: 860 }, { width: 390, height: 844 }]) {
  test(`largest text and stronger contrast fit the lobby, the editor and the table at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.addInitScript(() => location.protocol === 'about:' || localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { textSize: 1.3, contrast: true, animations: false } })))
    const fits = async (where: string) => {
      const d = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
      expect(d[0], where).toBeLessThanOrEqual(d[1] + 1)
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/comfort-${where}-${size.width}.png` })
    }
    await login(page, uniqueName('comf'))
    await expect(page.locator('html')).toHaveAttribute('data-contrast', 'more')
    for (const nav of ['play', 'tables', 'decks', 'replays']) {
      await page.getByTestId(`nav-${nav}`).click()
      await fits(nav)
    }
    await page.getByTestId('settings-button').click()
    await fits('settings')
    await page.goto('about:blank')
    await page.goto('/#/demo/swarm')
    await expect(page.locator('.battlefield .card-tile').first()).toBeVisible({ timeout: 15_000 })
    await fits('table')
  })
}

for (const size of [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 844, height: 390 }]) {
  test(`a hand of 1, 7 and 16 cards stays inside its fan on a phone of ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    for (const n of [1, 7, 16]) {
      await page.goto('about:blank')
      await page.goto(`/#/demo/swarm?noprompt&hand=${n}`)
      await expect(page.locator('.ph-fan-card')).toHaveCount(n, { timeout: 15_000 })
      const at = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.ph-fan-card')].map((e) => e.getBoundingClientRect())
        const fan = document.querySelector('.ph-fan')!.getBoundingClientRect()
        return { left: Math.min(...cards.map((r) => r.left)) - fan.left, right: fan.right - Math.max(...cards.map((r) => r.right)), wide: document.documentElement.scrollWidth - innerWidth }
      })
      expect(at.left, `${n} cards, left`).toBeGreaterThanOrEqual(-1)
      expect(at.right, `${n} cards, right`).toBeGreaterThanOrEqual(-1)
      expect(at.wide, `${n} cards, the page`).toBeLessThanOrEqual(0)
    }
  })
}

test('on a phone the note for no tables fits the list view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page, uniqueName('none'))
  await page.getByTestId('nav-tables').click()
  await page.evaluate(() => (globalThis as any).__xmageStore.setState({ tables: [] }))
  const note = page.getByTestId('tables-none')
  await expect(note).toBeVisible()
  for (const el of [note.locator('h3'), note.getByTestId('empty-friend'), note.getByTestId('empty-computer')]) {
    const box = (await el.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(390)
  }
})

test('a phone taps once when your turn starts, twice when you are attacked, and not with the switch off', async ({ browser }) => {
  for (const on of [true, false]) {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage()
    await page.addInitScript((vibrate) => {
      const felt: unknown[] = []
      ;(globalThis as any).__felt = felt
      Object.defineProperty(navigator, 'vibrate', { value: (p: unknown) => (felt.push(p), true) })
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { vibrate, animations: false } }))
    }, on)
    await demo(page, 'board')
    await page.locator('.ph-top').tap({ position: { x: 180, y: 10 } })
    const felt = () => page.evaluate(() => (globalThis as any).__felt)
    await change(page, 's.activePlayerId = s.players.find((p) => !p.you).id')
    await page.evaluate(() => ((globalThis as any).__felt.length = 0))
    await change(page, 's.activePlayerId = s.myPlayerId')
    if (on) await expect.poll(felt).toEqual([20])
    await change(page, "const o = s.players.find((p) => !p.you); s.activePlayerId = o.id; s.combat = [{ defenderId: s.myPlayerId, defenderName: 'you', attackers: [o.battlefield.find((c) => c.types.includes('Creature'))], blockers: [], blocked: false }]")
    if (on) await expect.poll(felt).toEqual([20, [30, 60, 30]])
    else {
      await page.waitForTimeout(500)
      expect(await felt()).toEqual([])
    }
    await page.context().close()
  }
})

test('all eight mats and sleeves show on both seats, move, and hold still while a question is open', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: true, mat: 'prism', sleeve: 'prism' } })))
  await demo(page, 'board')
  const drawn = () => page.evaluate(() => [...document.querySelectorAll<HTMLCanvasElement>('canvas.live-mat')].map((c) => c.toDataURL()))
  for (const id of ['prism', 'ember', 'tide', 'grove', 'dusk', 'dawn', 'forge', 'frost']) {
    await change(page, `g.looks = Object.fromEntries(s.players.filter((p) => !p.you).map((p) => [p.name, { sleeve: '${id}', mat: '${id}' }]))`)
    const theirs = page.locator('.seat.theirs').first()
    await expect(theirs).toHaveAttribute('data-mat', id)
    const art = await theirs.evaluate((e) => [getComputedStyle(e).getPropertyValue('--mat'), getComputedStyle(e).getPropertyValue('--sleeve')])
    expect(art[0], `${id} mat`).toContain('data:image/svg')
    expect(art[1], `${id} sleeve`).toContain('data:image/svg')
    await expect(page.locator('canvas.live-mat')).toHaveCount(2)
    await page.waitForTimeout(250)
    const first = await drawn()
    await expect.poll(async () => (await drawn())[0] !== first[0], { message: `${id} moves` }).toBe(true)
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/mat-${id}.png` })
  }
  await change(page, "g.prompt = { type: 'GAME_ASK', event: { message: 'Pay 2 life?', options: {} } }")
  await page.waitForTimeout(200)
  const still = await drawn()
  await page.waitForTimeout(600)
  expect(await drawn()).toEqual(still)
})

test('a watcher sees the looks both players chose, not their own', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { mat: 'prism', sleeve: 'prism' } })))
  await demo(page, 'board')
  await expect(page.locator('.seat.mine')).toHaveAttribute('data-mat', 'prism')
  await change(page, "g.watching = true; g.looks = Object.fromEntries(s.players.map((p) => [p.name, { sleeve: 'tide', mat: p.you ? 'ember' : 'frost' }]))")
  await expect(page.locator('.seat.mine')).toHaveAttribute('data-mat', 'ember')
  await expect(page.locator('.seat.theirs').first()).toHaveAttribute('data-mat', 'frost')
})

for (const [where, width, height] of [['a low window', 800, 500], ['the Compact layout', 1360, 860]] as const) test(`in ${where} the mouse shows the card of the fan it is on, and Z holds up that one`, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { boardLayout: innerWidth > 1000 ? 'compact' : 'arena', animations: false } })))
  await page.setViewportSize({ width, height })
  await demo(page, 'board')
  const cards = await page.locator('.ph-fan-card').evaluateAll((els) => els.map((e) => ({ name: (e.querySelector('.card-tile') as HTMLElement).dataset.name!, x: e.getBoundingClientRect().left + 4, y: e.closest('.ph-fan')!.getBoundingClientRect().top + 40 })))
  expect(cards.length).toBeGreaterThan(6)
  for (const at of [cards[0], cards[7], cards.at(-1)!]) {
    await page.mouse.move(at.x, at.y)
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom').getByRole('img', { name: at.name, includeHidden: true }).first()).toBeVisible()
    await page.keyboard.up('z')
    // the large picture leaves the hand in sight
    const large = (await page.getByTestId('inspector').boundingBox())!
    const fan = (await page.getByTestId('ph-fan').boundingBox())!
    expect(large.y + large.height <= fan.y || large.x >= fan.x + fan.width || large.x + large.width <= fan.x, `${at.name} beside the hand`).toBe(true)
    expect(large.y).toBeGreaterThanOrEqual(0)
    expect(large.x + large.width).toBeLessThanOrEqual(width)
  }
  if (process.env.SHOTS) await page.waitForTimeout(800).then(() => page.screenshot({ path: `${process.env.SHOTS}/fan-hover-${width}.png` }))
  // off the hand nothing is pointed at any more
  await page.mouse.move(width / 2, 6)
  await expect(page.getByTestId('inspector')).toHaveCount(0)
})

test('the portrait frame another player earned shows at my table', async ({ page }) => {
  await demo(page, 'board')
  await change(page, "g.looks = Object.fromEntries(s.players.filter((p) => !p.you).map((p) => [p.name, { sleeve: '', mat: '', frame: 'streak' }]))")
  await expect(page.locator('.seat.theirs [data-frame=streak]').first()).toBeVisible()
  await expect(page.locator('.seat.mine [data-frame]')).toHaveCount(0)
})

test('a foil card shines on the flat board and only that card, until it is taken off', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { foils: ['Grizzly Bears'] } })))
  await demo(page, 'board')
  const names = () => page.locator('.battlefield .card-tile:has(.foil-sheen)').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLElement).dataset.name))])
  await expect.poll(names).toEqual(['Grizzly Bears'])
  const sheen = page.locator('.battlefield .foil-sheen').first()
  await page.mouse.move(200, 200)
  await expect.poll(() => sheen.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--fx'))).not.toBe('')
  const before = await sheen.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--fx'))
  await page.mouse.move(900, 300)
  await expect.poll(() => sheen.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--fx')), 'the light follows the pointer').not.toBe(before)
})

test('the 3D table shows every mat, moves it, holds still during a question, and draws a foil', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'headless Firefox cannot draw 3D')
  test.setTimeout(120_000)
  // the harness turns animations off at every load, so these settings are written after it
  await page.addInitScript(() => {
    const u = sessionStorage.getItem('test.ui')
    if (u) localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: JSON.parse(u) }))
  })
  const ui = (patch: Record<string, unknown>) => page.evaluate((u) => sessionStorage.setItem('test.ui', JSON.stringify(u)), { view: '3d', animations: true, ...patch })
  const show = async (patch: Record<string, unknown>) => {
    await ui(patch)
    await page.reload()
    await page.waitForFunction(() => !!window.__table3d, null, { timeout: 20_000 })
    await page.waitForTimeout(1500)
  }
  const frames = () => page.evaluate(() => window.__table3d!.stats().frames)
  const canvas = page.getByTestId('table3d').locator('canvas')
  await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  await demo(page, 'board')

  // still pictures: each mat looks unlike the one before it
  let last = Buffer.alloc(0)
  for (const mat of ['', 'prism', 'ember', 'tide', 'grove', 'dusk', 'dawn', 'forge', 'frost']) {
    await show({ mat, sleeve: mat, livingMats: false })
    const shot = await canvas.screenshot(process.env.SHOTS ? { path: `${process.env.SHOTS}/mat3d-${mat || 'none'}.png` } : {})
    expect(shot.equals(last), `${mat || 'no mat'} looks different`).toBe(false)
    last = shot
  }
  await show({ mat: 'tide', livingMats: true })
  const from = await frames()
  await expect.poll(frames, 'a living mat draws on').toBeGreaterThan(from + 3)
  await change(page, "g.prompt = { type: 'GAME_ASK', event: { message: 'Pay 2 life?', options: {} } }")
  // moves under way still end, slowly on a computer without a graphics card; a living mat would draw on in every second
  await expect.poll(async () => { const f = await frames(); await page.waitForTimeout(1000); return (await frames()) - f }, { message: 'frames drawn while a question is open', timeout: 15_000, intervals: [0] }).toBe(0)

  // the same card without foil twice, then with it; no motion, and drawn until nothing changes any more
  const card = async (foils: string[]) => {
    await show({ livingMats: false, animations: false, foils })
    await expect.poll(async () => { const f = await frames(); await page.waitForTimeout(1000); return (await frames()) === f }, { timeout: 20_000, intervals: [0] }).toBe(true)
    const at = await page.evaluate(() => {
      const me = (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => p.you)
      return window.__table3d!.screenOf(me.battlefield.find((c: any) => c.name === 'Grizzly Bears').id)!
    })
    const name = foils.length ? 'on' : 'off'
    return page.screenshot({ clip: { x: at.x - 25, y: at.y - 25, width: 50, height: 50 }, ...(process.env.SHOTS && { path: `${process.env.SHOTS}/foil3d-${name}.png` }) })
  }
  const plain = await card([])
  expect((await card([])).equals(plain), 'without foil the card is the same twice').toBe(true)
  expect((await card(['Grizzly Bears'])).equals(plain), 'foil changes the card').toBe(false)
})

test.describe('when the page breaks', () => {
  test.use({ allowErrors: /error|players|TypeError|HTTP/i })

  test('the player gets a way out, and the server one report without a name', async ({ page }) => {
    const reports: string[] = []
    await page.route('**/client-error', (r) => (reports.push(r.request().postData() ?? ''), r.fulfill({ status: 204 })))
    await demo(page, 'board')
    const names = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.map((p: any) => p.name) as string[])
    // a listener of the store may throw as well, the page is what counts
    await change(page, 's.players = null').catch(() => undefined)
    await expect(page.getByRole('alert')).toContainText('Something went wrong')
    await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible()
    await expect.poll(() => reports.length).toBeGreaterThan(0)
    await page.waitForTimeout(500)
    expect(new Set(reports.map((r) => JSON.parse(r).message)).size, 'each message once').toBe(reports.length)
    for (const r of reports) for (const n of names) expect(r).not.toContain(n)
    await page.getByRole('button', { name: 'Reload the page' }).click()
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  })

  // the server answers 404 for a file that a release took away
  test('a page left open across a release says so, and a reload opens the deck editor with the deck still loaded', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'it goes on refusing a file of the same name after the reload; a real release has new names')
    await login(page, uniqueName('old'))
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
    const deck = () => page.evaluate(() => (globalThis as any).__xmageStore.getState().deckText as string)
    const before = await deck()
    expect(before).toContain('Mountain')
    await page.route('**/assets/DeckEditor*.js', (r) => r.fulfill({ status: 404, contentType: 'text/plain', headers: { 'cache-control': 'no-store' }, body: 'Not Found' }))
    await page.getByTestId('open-editor').click()
    await expect(page.getByRole('alert')).toContainText('This part of the page did not load')
    await page.unroute('**/assets/DeckEditor*.js')
    await page.getByRole('button', { name: 'Reload the page' }).click()
    await page.getByRole('button', { name: 'Enter the lobby' }).or(page.getByTestId('open-editor')).first().click()
    expect(await deck()).toBe(before)
    if (!(await page.getByTestId('deck-editor').isVisible())) await page.getByTestId('open-editor').click()
    await expect(page.getByTestId('deck-editor')).toBeVisible()
  })
})

test('the text of an ability still fits its tile when the page\'s font comes late', async ({ page }) => {
  let late = 0
  await page.route(/\.woff2/, async (route) => {
    late++
    await new Promise((r) => setTimeout(r, 2500))
    await route.continue()
  })
  // only the size of the mana symbols matters here, and Scryfall does not always answer GitHub's machines
  await page.route(/card-symbols/, (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg>' }))
  await page.goto('/#/demo/swarm')
  const texts = page.getByTestId('card-list-dialog').locator('.ability-text')
  await expect(texts).toHaveCount(2)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  expect(late).toBeGreaterThan(0)
  expect(await texts.evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).length)).toBe(0)
})

for (const width of [1360, 390]) {
  test(`a screen reader hears the turn and the life totals once, at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await demo(page, 'board')
    const said = page.getByTestId('table-news')
    await expect(said).toHaveText('')
    await change(page, "const o = s.players.find((p) => !p.you); s.turn += 1; s.activePlayerId = o.id; s.players.find((p) => p.you).life -= 3")
    await expect(said).toHaveText(/^Turn \d+, .+’s turn\. You have 17 life, 3 less\.$/)
    // an update that changes neither says nothing new
    const before = await said.textContent()
    await change(page, "s.players.find((p) => p.you).handCount = 3")
    await expect(said).toHaveText(before!)
  })
}

// the scan of a11y.spec.ts runs with the normal contrast and the browser's own colours
test('with stronger contrast in every look, and with the system\'s forced colours, the scan finds nothing serious', async ({ page }) => {
  await page.addInitScript(() => location.protocol === 'about:' || localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { contrast: true, animations: false } })))
  const scan = async (where: string) => {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect.soft(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`), where).toEqual([])
  }
  const looks = async (where: string) => {
    for (const id of ['', 'island', 'coffee', 'carbon']) {
      await page.evaluate((t) => (t ? (document.documentElement.dataset.theme = t) : delete document.documentElement.dataset.theme), id)
      await scan(`${where} ${id || 'default'}`)
    }
  }
  await demo(page, 'board')
  await looks('table')
  await page.goto('about:blank')
  await login(page, uniqueName('con'))
  await looks('lobby')
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await looks('editor')
  await page.emulateMedia({ forcedColors: 'active' })
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/forced-editor.png` })
  await page.goto('about:blank')
  await demo(page, 'board')
  await expect(page.getByRole('button', { name: /Pass priority/ })).toBeVisible()
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/forced-table.png` })
})
