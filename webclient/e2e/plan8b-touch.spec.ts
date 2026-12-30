import { type Page } from '@playwright/test'
import { toMyMain } from './cheats'
import { editorLoad, login, newDuel, uniqueName } from './helpers'
import { expect, test } from './test'

// A phone by touch alone (test plan 8, B7.1 and B7.4): what can be tapped is large enough, text can be read, a deck is
// edited and a replay watched without a mouse.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
test.skip(({ browserName }) => browserName === 'firefox', 'Playwright has no phone mode for Firefox')

/** Buttons whose tappable area, their invisible margins included, is under `least` px in a direction; and text under 10 px. */
const small = (page: Page, least: number) =>
  page.evaluate((least) => {
    const reach = (el: Element, x: number, y: number, dx: number, dy: number) => {
      let n = 0
      while (n < 24) {
        const hit = document.elementFromPoint(x + dx * (n + 1), y + dy * (n + 1))
        if (!hit || !(el === hit || el.contains(hit))) break
        n++
      }
      return n
    }
    const buttons = new Set<string>()
    for (const el of document.querySelectorAll('button, a[href], select, input:not([type=hidden]), summary, [role=tab]')) {
      // the whole label of a box can be tapped
      if (el.matches('[type=checkbox], [type=radio]') && el.closest('label')) continue
      const r = el.getBoundingClientRect()
      const [x, y] = [r.x + r.width / 2, r.y + r.height / 2]
      if (!r.width || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
      const top = document.elementFromPoint(x, y)
      if (!top || !(el === top || el.contains(top))) continue
      const [w, h] = [Math.max(r.width, reach(el, x, y, 1, 0) + reach(el, x, y, -1, 0) + 1), Math.max(r.height, reach(el, x, y, 0, 1) + reach(el, x, y, 0, -1) + 1)]
      // long thin ones: the bars of the curve are a finger high, the print badge opens from the card's menu too, and the faces from the tab beside them
      if (least < 44 && el.matches('[aria-label^="Show the "], [aria-label*="pick a printing"], .faces')) continue
      if (Math.min(w, h) < least) buttons.add(`${(el.getAttribute('data-testid') ?? el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)} ${Math.round(w)}x${Math.round(h)}`)
    }
    const texts = new Set<string>()
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!
      if (!n.textContent!.trim() || el.closest('.card-tile, .sr-only, [aria-hidden=true]')) continue
      const r = el.getBoundingClientRect()
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue
      const zoom = el.offsetWidth ? r.width / el.offsetWidth : 1
      const size = parseFloat(getComputedStyle(el).fontSize) * (zoom > 0.3 && zoom < 3 ? zoom : 1)
      if (size < 10) texts.add(`${size.toFixed(1)}: ${n.textContent!.trim().slice(0, 30)}`)
    }
    return { buttons: [...buttons], texts: [...texts] }
  }, least)

test('what can be tapped and read on the main screens', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  const report = async (where: string) => {
    if (process.env.REPORT) console.log(where, JSON.stringify(await small(page, 44)))
    expect.soft(await small(page, 24), where).toEqual({ buttons: [], texts: [] })
  }
  await page.goto('/')
  await expect(page.getByPlaceholder('Pick any name')).toBeVisible()
  await report('sign-in')
  await login(page, uniqueName('tch'))
  await report('play')
  for (const nav of ['nav-tables', 'nav-decks', 'nav-replays']) {
    await page.getByTestId(nav).tap()
    await page.waitForTimeout(500)
    await report(nav)
  }
  await page.getByTestId('nav-play').tap()
  await page.getByTestId('open-editor').first().tap()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  await page.waitForTimeout(800)
  await report('editor')
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt&players=4')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  await page.waitForTimeout(800)
  await report('table')
})

test('a deck is edited by touch: a card added, one taken out, undone, named and saved', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  await login(page, uniqueName('ted'))
  await page.getByTestId('open-editor').first().tap()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  const total = () => page.evaluate(() => /(\d+) of 100/.exec(document.body.textContent ?? '')?.[1])
  await expect.poll(total).toBe('100')
  await page.getByTestId('pane-find').tap()
  await page.locator('[data-testid=card-browser] .result').first().getByRole('button', { name: /to the deck|Deck/ }).first().tap()
  await expect.poll(total).toBe('101')
  await page.getByRole('button', { name: 'Undo' }).tap()
  await expect.poll(total).toBe('100')
  await page.getByLabel('Deck name').fill('By thumb')
  await page.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(page.locator('.ed-state')).toContainText(/Saved/)
  expect(await page.evaluate(() => localStorage.getItem('xmage.decks.v2'))).toContain('By thumb')
})

test('a finished game is watched by touch: step, play, pause, the line of the game, stop', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  page.on('dialog', (d) => void d.accept())
  const me = uniqueName('trp')
  await login(page, me)
  await page.getByRole('button', { name: /Load: Mono red/ }).tap()
  // the test plays a land, and an ordinary opening hand can be without one
  await page.evaluate(() => (globalThis as any).__xmageStore.setState({ deckText: '52 Mountain\n4 Lightning Bolt\n4 Lava Spike' }))
  await newDuel(page)
  await page.getByTestId('create-table').tap()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await toMyMain(page)
  // the replay keeps no state for a plain pass
  // by the hand's window: Playwright's fake fingers lose the tap after a card pushed up (a blank page does it too)
  await page.getByTestId('ph-fan').tap()
  await page.getByTestId('hand-window').locator('.card-tile.hl-playable[data-types~="Land"]').first().tap()
  await expect.poll(() => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.log.join(' '))).toMatch(new RegExp(`${me}</font> plays`))
  await page.evaluate(() => (globalThis as any).__xmageStore.getState().playerAction('CONCEDE'))
  await page.getByTestId('back-to-lobby').tap({ timeout: 60_000 })
  await page.getByTestId('nav-replays').tap()
  const replay = page.locator('.replay-row', { has: page.locator('.rr-yours') }).getByTestId('replay').first()
  await replay.tap({ timeout: 40_000 })
  await expect(page.getByTestId('replay-bar')).toBeVisible({ timeout: 30_000 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const at = () => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.replayAt ?? 0)
  await page.getByTestId('replay-next').tap()
  await expect.poll(at).toBeGreaterThan(0)
  await page.getByTestId('replay-play').tap()
  await expect(page.getByTestId('replay-play')).toHaveText('Pause')
  await page.getByTestId('replay-play').tap()
  const line = page.getByTestId('timeline-range')
  if (await line.isVisible()) {
    const r = (await line.boundingBox())!
    await page.touchscreen.tap(r.x + r.width * 0.8, r.y + r.height / 2)
    const size = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.timeline.size)
    await expect.poll(at).toBeGreaterThan(size / 2)
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/touch-replay.png` })
  await page.getByTestId('replay-stop').tap()
  await expect(page.getByTestId('nav-replays')).toBeVisible({ timeout: 20_000 })
})

test('the replay bar on a phone: every button in the window with nothing over it, upright, sideways and small', async ({ page }) => {
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  await page.evaluate(() => {
    const store = (globalThis as any).__xmageStore
    const { game } = store.getState()
    const steps = Array.from({ length: 120 }, (_, index) => ({ index, turn: 1 + Math.floor(index / 10), player: 'You', step: 'PRECOMBAT_MAIN' }))
    const moments = [{ index: 40, turn: 5, kind: 'hit', text: 'A big hit' }, { index: 90, turn: 10, kind: 'wipe', text: 'A wipe' }]
    store.setState({ game: { ...game, replay: true, replayAt: 60, timeline: { size: 120, steps, moments } } })
  })
  await expect(page.getByTestId('replay-bar')).toBeVisible()
  for (const [width, height] of [[390, 844], [844, 390], [360, 640], [667, 375]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(500)
    const covered = await page.getByTestId('replay-bar').evaluate((bar) =>
      [...bar.querySelectorAll('.skip-btn, input')].flatMap((b) => {
        const r = b.getBoundingClientRect()
        const at = [r.x + 3, r.x + r.width / 2, r.right - 3].map((x) => document.elementFromPoint(x, r.y + r.height / 2))
        return at.every((e) => e && b.contains(e)) && r.x >= 0 && r.right <= innerWidth && r.bottom <= innerHeight ? [] : [`${b.textContent || 'line'} ${Math.round(r.x)},${Math.round(r.y)}`]
      }),
    )
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/replay-bar-${width}.png` })
    // the hand lets taps through between its cards, so it is measured, not hit
    const overlap = await page.evaluate(() => {
      const left = Math.min(...[...document.querySelectorAll('.replay-dock .skip-btn')].map((b) => b.getBoundingClientRect().x))
      const top = Math.min(...[...document.querySelectorAll('.replay-dock .skip-btn')].map((b) => b.getBoundingClientRect().y))
      const bottom = Math.max(...[...document.querySelectorAll('.replay-dock .skip-btn')].map((b) => b.getBoundingClientRect().bottom))
      return [...document.querySelectorAll('.ph-fan .card-tile, .ph-me .player-panel')].map((c) => c.getBoundingClientRect()).filter((r) => r.right > left + 2 && r.top < bottom - 2 && r.bottom > top + 2).length
    })
    expect.soft(overlap, `${width}x${height}: cards over the buttons`).toBe(0)
    expect.soft(covered, `${width}x${height}`).toEqual([])
  }
})

test('windows folded into the top line stand side by side and leave the opponents where they are', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 659 })
  await page.goto('/#/demo/board?noprompt&players=4')
  await expect(page.locator('.ph-folds')).toBeAttached({ timeout: 20_000 })
  const top = () => page.locator('.ph-opps').evaluate((e) => e.getBoundingClientRect().top)
  const before = await top()
  // three copies of the button beside them stand in for three folded windows
  await page.evaluate(() => document.querySelector('.ph-folds')!.append(...[0, 1, 2].map(() => document.querySelector('[data-testid=ph-log]')!.cloneNode(true))))
  expect(await page.locator('.ph-folds').evaluate((e) => e.getBoundingClientRect().height)).toBeLessThan(40)
  expect(await top()).toBe(before)
})

test('a long question wraps and stays on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await login(page, uniqueName('ask'))
  await page.getByRole('button', { name: /Load: Mono red/ }).first().click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  const first = page.getByRole('button', { name: 'I play first' })
  const mulligan = page.getByTestId('ask-left')
  await expect(first.or(mulligan)).toBeVisible({ timeout: 30_000 })
  if (await first.isVisible()) await first.click()
  await page.getByRole('button', { name: /^Mulligan/ }).click()
  const question = page.locator('.prompt-text', { hasText: 'to put on the bottom of your library' })
  await expect(question).toBeInViewport({ ratio: 1, timeout: 15_000 })
})

test('a hand folded into the top line opens again with a tap on the hand', async ({ page }) => {
  await page.goto('/#/demo/board')
  const fold = page.getByRole('button', { name: 'Fold to the title' })
  await page.getByTestId('ph-fan').tap()
  for (let i = 0; i < 2; i++) {
    await fold.tap()
    await expect(fold).toHaveCount(0)
    await page.getByTestId('ph-fan').tap()
    await expect(fold).toBeVisible()
  }
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap()
  await expect(page.getByTestId('hand-window')).toHaveCount(0)
})

test('held sideways, floating mana is whole and the stack strip shows a picture without words', async ({ page }) => {
  await page.setViewportSize({ width: 734, height: 329 })
  await page.goto('/#/demo/board')
  await expect(page.getByTestId('ph-fan')).toBeVisible()
  await page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const store = (globalThis as any).__xmageStore
    const s = store.getState()
    const g = structuredClone(s.game.state)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const me = g.players.find((p: any) => p.you)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bear = me.battlefield.find((c: any) => c.types.includes('Creature'))
    me.mana.red = 1
    g.stack = [{ ...bear, id: 'trigger', permanent: null, ability: true, source: bear, rules: ['When this enters, draw a card.'] }]
    store.setState({ game: { ...s.game, state: g } })
  })
  await expect(page.locator('.ph-me .pp-pool')).toBeInViewport({ ratio: 1 })
  await expect(page.getByTestId('ph-strip').locator('.ability-art')).toBeVisible()
  await expect(page.getByTestId('ph-strip').locator('.ability-head')).toBeHidden()
  await expect(page.getByTestId('ph-strip').locator('.pt-box')).toBeHidden()
})

test('the player box grows for floating mana over several frames, and does not bounce', async ({ page, browserName }) => {
  // a test WebKit paints fewer frames on a busy server: one size on the way is enough there
  const sizes = browserName === 'webkit' ? 2 : 3
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await page.goto('/#/demo/board')
  await expect(page.getByTestId('ph-fan')).toBeVisible()
  await page.waitForTimeout(800)
  /** the heights of a player's box after a change of their state, frame by frame */
  const heights = (you: boolean, change: 'mana' | 'spent' | 'counter') =>
    page.evaluate(
      async ([you, change]) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const store = (globalThis as any).__xmageStore
        const s = store.getState()
        const g = structuredClone(s.game.state)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = g.players.find((p: any) => p.you === you)
        if (change === 'counter') p.counters = [{ name: 'poison', count: 1 }]
        else p.mana.red = change === 'mana' ? 1 : 0
        const box = document.querySelector<HTMLElement>(`[data-player-id="${p.id}"]`)!
        const seen = [box.offsetHeight]
        store.setState({ game: { ...s.game, state: g } })
        for (const end = performance.now() + 700; performance.now() < end; ) {
          await new Promise(requestAnimationFrame)
          seen.push(box.offsetHeight)
        }
        return seen
      },
      [you, change] as const,
    )
  const up = await heights(true, 'mana')
  expect(up.at(-1)!).toBeGreaterThan(up[0] + 20)
  expect(new Set(up).size, 'sizes on the way').toBeGreaterThan(sizes)
  expect(up, 'only ever taller').toEqual([...up].sort((a, b) => a - b))
  const down = await heights(true, 'spent')
  expect(down.at(-1)).toBe(up[0])
  expect(new Set(down).size, 'sizes on the way').toBeGreaterThan(sizes)
  // an opponent's tab grows sideways only
  expect(new Set(await heights(false, 'counter')).size).toBe(1)
})
