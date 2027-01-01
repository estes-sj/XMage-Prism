import AxeBuilder from '@axe-core/playwright'
import { type Page } from '@playwright/test'
import { CHANGES } from '../src/changelog'
import { expect, test } from './test'
import { login, playStep, uniqueName } from './helpers'

// Checks for the release review findings, one test or more per ID.

async function registerUntilCode(page: Page) {
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(uniqueName('rc'))
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill('password123')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByTestId('recovery-code')).toBeVisible()
}

test('A3: a refused copy of the recovery code says so, selects the code and leaves "I saved it" unchecked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copy')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
  const selected = await page.evaluate(() => window.getSelection()?.toString().trim())
  expect(selected).toBe((await page.getByTestId('recovery-code-value').textContent())!.trim())
})

test('A3: without a clipboard the copy fails the same way', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
})

test('A3: a successful copy says Copied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copied')
  await expect(page.getByTestId('recovery-copy-status')).toHaveText('')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
})

async function openEditor(page: Page) {
  await login(page, uniqueName('d1'))
  await page.getByTestId('open-editor').click()
  await expect(page.locator('[data-testid=card-browser] .result').first()).toBeVisible()
  await page.getByLabel('Search cards').fill('Lightning Bolt')
}

test('D1: a double-click on an add button adds exactly two, in both views, and the count shows beside it', async ({ page }) => {
  await openEditor(page)
  const bolt = page.locator('.result', { has: page.locator('[data-name="Lightning Bolt"]') }).first()
  await bolt.getByRole('button', { name: /Deck/ }).dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
  await bolt.getByRole('button', { name: /Side/ }).dblclick()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (2)')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (2)')
  await expect(bolt.locator('.in-deck')).toContainText('2 in the deck, 2 in the sideboard')
  // bare art still adds one
  await bolt.locator('[data-name="Lightning Bolt"]').dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (3)')
  await page.getByTitle('Show the cards as a list').click()
  const row = page.locator('.row-line', { hasText: 'Lightning Bolt' }).first()
  await row.locator('button.small').first().dblclick()
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (5)')
  await row.locator('button.small').nth(1).dblclick()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (4)')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (5)')
})

test('D3: each add button names its card, and keyboard focus previews that card', async ({ page }) => {
  await openEditor(page)
  const deckButton = page.getByRole('button', { name: 'Deck: add Lightning Bolt' }).first()
  await expect(deckButton).toBeAttached()
  await expect(page.getByRole('button', { name: 'Side: add Lightning Bolt to the sideboard' }).first()).toBeAttached()
  await deckButton.focus()
  await expect(page.locator('.card-preview')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('deck-deck')).toContainText('Deck (1)')
  await page.getByTitle('Show the cards as a list').click()
  await expect(page.locator('.row-line').getByRole('button', { name: 'Deck: add Lightning Bolt' }).first()).toBeVisible()
})

test('D2: on a phone the deck is one tap away, and each pane keeps its place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openEditor(page)
  await page.getByLabel('Search cards').fill('')
  const result = page.locator('[data-testid=card-browser] .result')
  await expect(result.first()).toBeVisible()
  await page.locator('.load-more').click()
  await expect.poll(() => result.count()).toBeGreaterThan(50)
  await result.nth(30).scrollIntoViewIfNeeded()
  await result.nth(30).getByRole('button', { name: /^Deck: add/ }).click()
  await result.nth(31).getByRole('button', { name: /^Side: add/ }).click()
  const body = page.locator('.editor-body')
  const findScroll = await body.evaluate((el) => el.scrollTop)
  expect(findScroll).toBeGreaterThan(500)
  await expect(page.getByTestId('pane-main')).toContainText('1')
  await page.getByTestId('pane-main').click()
  await expect(page.getByTestId('deck-deck')).toBeInViewport()
  await expect(page.getByTestId('deck-sideboard')).toBeHidden()
  await page.getByTestId('pane-side').click()
  await expect(page.getByTestId('deck-sideboard')).toBeInViewport()
  await expect(page.getByTestId('deck-sideboard')).toContainText('Sideboard (1)')
  await page.getByTestId('pane-find').click()
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(findScroll)
  await expect(page.getByRole('button', { name: 'Use this deck' })).toBeInViewport()
  await page.setViewportSize({ width: 320, height: 640 })
  await expect(page.getByTestId('pane-side')).toBeInViewport()
})

for (const width of [320, 390, 430]) {
  test(`B3: at ${width} px all four lobby pages stay visible in the nav`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await login(page, uniqueName('b3'))
    for (const id of ['play', 'tables', 'decks', 'replays']) {
      const b = page.getByTestId(`nav-${id}`)
      await expect(b).toBeInViewport({ ratio: 1 })
      expect(await b.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    }
    // a two-digit count does not push a label out
    await page.getByTestId('nav-tables').evaluate((el) => el.insertAdjacentHTML('beforeend', '<b class="nb">12</b>'))
    await expect(page.getByTestId('nav-replays')).toBeInViewport({ ratio: 1 })
    await page.getByTestId('nav-replays').click()
    await expect(page.getByTestId('nav-replays')).toHaveAttribute('aria-current', 'page')
    await expect(page.getByTestId('settings-button')).toBeInViewport({ ratio: 1 })
  })
}

test('C1: a deck that fails the rules says why beside Play and offers the mode it fits, ignoring stale checks', async ({ page }) => {
  await login(page, uniqueName('c1'))
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).first().click()
  const list = page.getByPlaceholder(/Paste a decklist/).first()
  await list.fill('20 Mountain\n40 Lightning Bolt')
  await expect(page.getByTestId('deck-fix')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('deck-fix').getByRole('button', { name: 'Play a Duel instead' })).toBeVisible()
  // a quick switch to another list drops the old answer
  await list.fill('1 Mountain')
  await list.fill('20 Mountain\n40 Lightning Bolt')
  await page.getByTestId('deck-fix').getByRole('button', { name: 'Play a Duel instead' }).click()
  await expect(page.getByTestId('deck-fix')).toBeHidden({ timeout: 10_000 })
  await expect(page.getByTestId('create-table')).toBeEnabled()
})

test('C3: without a deck a table offers Choose deck, which loads one and returns to the same row without joining', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  const na = uniqueName('c3a')
  await login(a, na)
  await login(b, uniqueName('c3b'))
  await a.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByPlaceholder(/Paste a decklist/).first().fill('')
  const row = b.getByTestId('table-row').filter({ hasText: na })
  await expect(row.getByTestId('choose-deck-button')).toBeVisible({ timeout: 15_000 })
  await row.getByTestId('choose-deck-button').click()
  await b.getByTestId('choose-deck').getByRole('button', { name: /Mono red/ }).click()
  await expect(b.getByTestId('choose-deck')).toBeHidden()
  const join = row.getByRole('button', { name: 'Join' })
  await expect(join).toBeFocused()
  // not joined by choosing
  await expect(row).not.toContainText(/c3b/)
  await join.click()
  await expect(a.getByRole('button', { name: /Start the game/ })).toBeVisible({ timeout: 30_000 })
  await a.getByRole('button', { name: 'Remove the table' }).click()
})

// ---------- E1: the opening circle ----------
async function motionOn(page: Page) {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1 } }))
  })
}
const fxPlayed = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
const deals = async (page: Page) => (await fxPlayed(page)).filter((b) => /^deal \d+/.test(b)).length
/** answers who starts and keeps the hand, until the hand is in */
async function openingQuestions(page: Page) {
  for (let i = 0; i < 30 && !(await page.locator('.hand .card-tile').count()); i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(500)
  }
}

async function startVsComputer(page: Page, deck: RegExp, mode: string) {
  await motionOn(page)
  await login(page, uniqueName('e1'))
  await page.getByRole('button', { name: mode, exact: true }).first().click()
  await page.getByRole('button', { name: deck }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('game-intro')).toBeAttached({ timeout: 90_000 })
}

/** presses, then reads in the next frame whether the circle is still there */
const goneNextFrame = (page: Page) =>
  page.evaluate(() => new Promise<boolean>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(!document.querySelector('.game-intro'))))))

test('E1: Esc while the circle waits for the commanders skips it at once, answers nothing and deals the hand once', async ({ page }) => {
  await startVsComputer(page, /Load: Krenko goblins/, 'Commander Duel')
  await page.keyboard.press('Escape')
  expect(await goneNextFrame(page)).toBe(true)
  await expect(page.getByTestId('board')).toBeVisible()
  // the opening question (who starts, or the mulligan when the computer chose) is still asked: Esc did not answer it
  await expect(page.locator('.player-panel.hl-target').or(page.getByRole('button', { name: 'Keep', exact: true })).first()).toBeVisible({ timeout: 30_000 })
  await openingQuestions(page)
  await expect.poll(() => deals(page), { timeout: 15_000 }).toBe(1)
  await page.waitForTimeout(1500)
  expect(await deals(page)).toBe(1)
  await expect(page.getByTestId('game-intro')).toHaveCount(0)
})

test('E1: a click while the circle plays skips it at once and deals once; the circle never comes back', async ({ page }) => {
  await startVsComputer(page, /Load: Mono red/, 'Duel')
  await expect(page.locator('.game-intro:not(.waiting)')).toBeAttached()
  await page.waitForTimeout(700)
  await page.mouse.click(400, 400)
  expect(await goneNextFrame(page)).toBe(true)
  // the click answered nothing underneath: who starts, or the mulligan when the computer won the toss, is still asked
  await expect(page.locator('.player-panel.hl-target').or(page.getByRole('button', { name: 'Keep', exact: true })).first()).toBeVisible({ timeout: 30_000 })
  await openingQuestions(page)
  await expect.poll(() => deals(page), { timeout: 15_000 }).toBe(1)
  await page.waitForTimeout(2000)
  expect(await deals(page)).toBe(1)
  await expect(page.getByTestId('game-intro')).toHaveCount(0)
})

test('E1: left alone the circle plays to its end and then deals once', async ({ page }) => {
  await startVsComputer(page, /Load: Mono red/, 'Duel')
  const t0 = Date.now()
  await expect(page.getByTestId('game-intro')).toHaveCount(0, { timeout: 15_000 })
  // a Duel runs 3.09 s at 1x after it is ready
  expect(Date.now() - t0).toBeGreaterThan(2500)
  await openingQuestions(page)
  await expect.poll(() => deals(page), { timeout: 15_000 }).toBe(1)
})

test('E2: a player you can choose is one named button beside the zone buttons, which open their zone without choosing', async ({ page }) => {
  await login(page, uniqueName('e2'))
  await page.getByRole('button', { name: 'Duel', exact: true }).first().click()
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByTestId('create-table').click()
  // the computer may choose who starts; play games until the question is ours
  const mine = page.locator('.player-panel.mine.hl-target')
  await expect(mine.or(page.getByRole('button', { name: 'Keep', exact: true })).first()).toBeVisible({ timeout: 90_000 })
  test.skip(!(await mine.count()), 'the computer chose who starts this time')
  const { default: AxeBuilder } = await import('@axe-core/playwright')
  const axe = await new AxeBuilder({ page }).include('.player-panel').withRules(['nested-interactive']).analyze()
  expect(axe.violations).toEqual([])
  await expect(mine.getByRole('button', { name: 'Choose yourself' })).toBeVisible()
  // a zone button by keyboard opens the zone and leaves the question open
  await mine.getByTestId('graveyard-chip').focus()
  await page.keyboard.press('Space')
  await expect(page.getByTestId('zone-viewer').or(page.locator('[role=dialog]')).first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(mine).toHaveClass(/hl-target/)
  // choosing the player sends one answer: the question moves on to the mulligan
  await mine.getByRole('button', { name: 'Choose yourself' }).press('Enter')
  await expect(page.getByRole('button', { name: 'Keep', exact: true })).toBeVisible({ timeout: 30_000 })
})

test('E3: the hand card the keyboard is on rises above its neighbours and shows its name, pointer or not', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 })
  await page.goto('/#/demo/board')
  const cards = page.locator('[data-testid=hand] .hand-row > .card-tile[tabindex]')
  await expect(cards.first()).toBeVisible()
  const count = await cards.count()
  expect(count).toBeGreaterThan(1)
  await cards.first().focus()
  // keyboard focus, as Tab gives it
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  for (let i = 0; i < Math.min(count, 5); i++) {
    const ok = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      if (!el?.closest('.hand-row')) return 'not in the hand'
      const r = el.getBoundingClientRect()
      const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight - 4))
      const label = document.querySelector('.hand-focus-name')?.textContent
      return hit && el.contains(hit) && label === el.dataset.name ? 'ok' : `centre hits ${hit?.closest('[data-card-id]')?.getAttribute('data-name')}, label ${label}`
    })
    expect(ok).toBe('ok')
    // the pointer leaving the row keeps the keyboard's card up
    await page.mouse.move(5, 5)
    await page.keyboard.press('Tab')
    if (!(await page.evaluate(() => !!document.activeElement?.closest('.hand-row')))) break
  }
})

test('E3: on a phone the hand is one stop for the keyboard, and Enter opens it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/demo/board')
  await page.getByRole('button', { name: /^Show your hand/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('hand-window')).toBeVisible()
})

test('E4: Order opens the automatic ordering by keyboard; arrows move, Escape closes it untouched and returns the focus', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/swarm`) // a new query, as a new address after the # alone loads nothing
  const dialog = page.getByTestId('card-list-dialog')
  await expect(dialog).toContainText('Use Order, or right-click one')
  const order = dialog.getByRole('button', { name: /^Order .* automatically$/ }).first()
  await order.focus()
  await page.keyboard.press('Enter')
  const menu = page.getByTestId('order-menu')
  await expect(menu.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem').nth(1)).toBeFocused()
  await page.keyboard.press('End')
  await expect(menu.getByRole('menuitem', { name: 'Reset all automatic ordering' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(order).toBeFocused()
  await expect(dialog.locator('.stack-count')).toHaveText(['×40', '×40'])
  // right-click still opens it
  await dialog.locator('.card-tile').first().click({ button: 'right' })
  await expect(menu).toBeVisible()
})

test('E4: a tap on Order opens the menu on a touch screen', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 800, height: 900 } })
  const page = await context.newPage()
  await page.goto(`/?${Date.now()}#/demo/swarm`) // a new query, as a new address after the # alone loads nothing
  const dialog = page.getByTestId('card-list-dialog')
  await dialog.getByRole('button', { name: /^Order .* automatically$/ }).first().tap()
  await expect(page.getByTestId('order-menu').getByRole('menuitem', { name: 'Always put this ability first' })).toBeVisible()
  await context.close()
})

test('H1: a screenshot opened with Enter closes with Escape, and the focus returns to its thumbnail', async ({ page }) => {
  await page.goto('/#/gallery')
  const shots = page.locator('.gallery-shot')
  await expect(shots.first()).toBeVisible()
  for (const i of [0, 1]) {
    await shots.nth(i).focus()
    const scroll = await page.evaluate(() => scrollY)
    await page.keyboard.press('Enter')
    const box = page.getByTestId('gallery-lightbox')
    await expect(box).toBeVisible()
    await expect(box.getByRole('heading')).not.toBeEmpty()
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Close' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(box).toHaveCount(0)
    await expect(shots.nth(i)).toBeFocused()
    expect(await page.evaluate(() => scrollY)).toBe(scroll)
  }
})

test('A4: reduced motion asked by the system mid-wait stops the loading mark and is explained in Settings, keeping the stored choices', async ({ page }) => {
  await login(page, uniqueName('a4'))
  const spin = () =>
    page.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<svg class="rune-mark" id="probe"><circle class="sweep"/><g class="core"><circle/></g></svg>')
      const probe = document.getElementById('probe')!
      const names = [getComputedStyle(probe.querySelector('.sweep')!).animationName, getComputedStyle(probe.querySelector('.core circle')!).animationName]
      probe.remove()
      return names
    })
  expect((await spin())[0]).toBe('rune-spin')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await spin()).toEqual(['none', 'none'])
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).first().click()
  await expect(page.getByTestId('motion-override')).toBeVisible()
  await expect(page.getByTestId('screen-shake')).toBeDisabled()
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').ui?.screenShake)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.getByTestId('motion-override')).toHaveCount(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').ui?.screenShake)).toBe(stored)
})

// a change to the demo game's state, as the server would send it
const demoChange = (page: Page, body: string) =>
  page.evaluate((body) => (window as unknown as { __xmageStore: { getState: () => { demoChange: (f: (g: unknown) => void) => void } } }).__xmageStore.getState().demoChange(new Function('g', body) as (g: unknown) => void), body)

// G1: the result can be brought up while the last effects still play, and the ending shows its crest
async function endDemo(page: Page, end: Record<string, unknown>) {
  await page.evaluate((end) => {
    const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (f: (s: any) => any) => void } }).__xmageStore
    const players = store.getState().game.state.players.map((p: any) => ({ ...p }))
    store.setState((s) => ({ game: { ...s.game, prompt: null, over: true, end: { gameInfo: '', matchInfo: '', additionalInfo: '', wins: 0, loses: 0, winsNeeded: 1, players, ...end } } }))
  }, end)
}
const inked = (page: Page) =>
  page.locator('.go-crest').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
    let n = 0
    for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++
    return n
  })

test('G1: Show the result and Escape bring up the result during the effects tail; crests for a win and a loss, none for a draw', async ({ page }) => {
  await motionOn(page)
  await page.clock.install()
  let n = 0
  const board = async () => {
    await page.clock.resume()
    await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
    await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
    // a paused clock holds the effects settle open: the result exists, the last effects have not finished
    await page.clock.pauseAt(Date.now() + 600_000 * ++n)
  }
  await board()
  await endDemo(page, { won: true, gameInfo: 'You won the game on turn 9.' })
  const now = page.getByTestId('show-result')
  await expect(now).toBeVisible()
  await page.clock.runFor(150)
  await expect(page.getByTestId('game-over')).toHaveCount(0)
  await page.screenshot({ path: 'test-results/g1-show-result.png' })
  await now.dispatchEvent('click')
  await page.clock.runFor(400)
  await expect(page.getByTestId('game-over')).toContainText('You won')
  await page.clock.runFor(1500)
  expect(await inked(page)).toBeGreaterThan(500)
  await page.screenshot({ path: 'test-results/g1-victory.png' })
  // Look at the table and back: the ending is at rest, not played again
  await page.getByTestId('look-at-table').dispatchEvent('click')
  await page.clock.runFor(200)
  await now.dispatchEvent('click')
  await page.clock.runFor(200)
  await expect(page.getByTestId('game-over')).toContainText('You won')
  await expect(page.getByTestId('game-outro')).toHaveClass(/rest/)

  for (const [how, ink] of [['lost', true], ['draw', false]] as const) {
    await board()
    await endDemo(page, how === 'lost' ? { won: false, gameInfo: 'You lost the game.' } : { won: false, gameInfo: 'The game is a draw.' })
    await expect(now).toBeVisible()
    await page.keyboard.press('Escape')
    await page.clock.runFor(400)
    await expect(page.getByTestId('game-over')).toContainText(how === 'lost' ? 'You lost' : 'A draw')
    await page.clock.runFor(1500)
    if (ink) expect(await inked(page)).toBeGreaterThan(300)
    else expect(await inked(page)).toBe(0)
    await page.screenshot({ path: `test-results/g1-${how}.png` })
  }
})

test('A0: a failed or held client file gets a plain status and Reload, before React', async ({ page }) => {
  const entry = /\/assets\/index-[^/]+\.js$/
  await page.route(entry, (r) => r.abort())
  await page.goto('/')
  await expect(page.locator('.boot')).toContainText('could not load')
  await page.screenshot({ path: 'test-results/a0-failed.png' })
  await page.unroute(entry)
  await page.locator('.boot button', { hasText: 'Reload' }).click()
  await expect(page.locator('.boot')).toHaveCount(0)

  // held: the 10 s limit, on a fake clock
  await page.clock.install()
  let release = () => {}
  await page.route(entry, (r) => new Promise<void>((ok) => (release = ok)).then(() => r.continue()))
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('.boot svg')).toBeVisible()
  await expect(page.locator('.boot button')).toHaveCount(0)
  await page.clock.runFor(10_500)
  await expect(page.locator('.boot')).toContainText('longer than usual')
  release()
  await expect(page.locator('.boot')).toHaveCount(0)
})

test('A0: the boot mark is still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(/\/assets\/index-[^/]+\.js$/, () => undefined)
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('.boot svg')).toBeVisible()
  expect(await page.locator('.boot circle').first().evaluate((c) => getComputedStyle(c).animationName)).toBe('none')
})

test('A1: a blocked sign-in says why under the field, keeps the input and focuses it, without a layout jump', async ({ page }) => {
  await page.goto('/')
  const name = page.getByPlaceholder('Pick any name')
  const help = page.getByTestId('name-help')
  const enter = page.getByRole('button', { name: 'Enter the lobby' })
  await expect(help).toHaveText('3–14 letters, digits or _')
  const form = await page.locator('form.lform').boundingBox()
  await name.fill('a!')
  await expect(help).toHaveText('3–14 letters, digits or _')
  await expect(enter).toBeEnabled()
  await enter.click()
  await expect(help).toHaveText('“!” is not allowed: use letters, digits or _')
  await expect(name).toBeFocused()
  await expect(name).toHaveValue('a!')
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  expect((await page.locator('form.lform').boundingBox())!.height).toBe(form!.height)
  await page.screenshot({ path: 'test-results/a1-blocked.png' })
  await name.fill('ab')
  await name.blur()
  await expect(help).toHaveText('Too short: use 3 to 14 characters')
  // registering: eight characters or more
  await name.fill(uniqueName('a1'))
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill('seven77')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByTestId('pw-help')).toHaveText('Use at least 8 characters (7 so far)')
  await expect(page.getByPlaceholder('at least 8 characters')).toBeFocused()
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder(/only if the name is registered/).fill('')
  // a valid guest goes in
  await enter.click()
  await expect(page.getByTestId('nav-replays')).toBeVisible()
})

test.describe('first setup', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('xmage.setupDone'))
  })

  test('a new account sees its recovery code before the setup, not after it', async ({ page }) => {
    await registerUntilCode(page)
    await expect(page.getByTestId('first-setup')).toBeVisible()
    await page.getByTestId('recovery-saved').check()
    await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
    await expect(page.getByTestId('recovery-code')).toHaveCount(0)
    await page.getByTestId('setup-next').click()
    await page.getByTestId('first-setup').getByRole('button', { name: 'Finish now' }).click()
    await expect(page.getByTestId('nav-decks')).toBeVisible()
    await expect(page.getByTestId('recovery-code')).toHaveCount(0)
  })

  test('B1: after Next the keyboard is on the new step, the stops fold away and open at 200% zoom, Back keeps choices', async ({ page }) => {
    await login(page, uniqueName('b1'))
    const setup = page.getByTestId('first-setup')
    await expect(setup).toBeVisible()
    await page.getByTestId('setup-next').click()
    await expect(setup.locator('.scont h2').first()).toBeFocused()
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('.scont'))).toBe(true)
    // a choice on Look survives Next and Back
    await setup.getByRole('button', { name: 'Look', exact: true }).click()
    const island = setup.getByRole('button', { name: /Island/ }).first()
    await island.click()
    await page.getByTestId('setup-next').click()
    await setup.getByRole('button', { name: 'Back', exact: true }).click()
    await expect(island).toHaveAttribute('aria-pressed', 'true')
    await setup.getByRole('button', { name: 'Helpers' }).click()
    await expect(setup.locator('.scont h2').first()).toHaveText('Helpers')
    const stops = setup.getByTestId('setup-stops')
    await expect(stops).not.toHaveAttribute('open', '')
    // 200% zoom of 1440 x 900
    await page.setViewportSize({ width: 720, height: 450 })
    await stops.locator('summary').click()
    await expect(stops).toHaveAttribute('open', '')
    await stops.locator('summary').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('setup-next')).toBeInViewport()
    await page.screenshot({ path: 'test-results/b1-stops-zoom.png' })
  })

  test('B2: Finish now says what it keeps; a changed theme stays and an Auto face becomes a random portrait', async ({ page }) => {
    await login(page, uniqueName('b2'))
    const setup = page.getByTestId('first-setup')
    await expect(setup.getByRole('button', { name: 'Save & exit' })).toHaveCount(0)
    await expect(page.getByTestId('setup-skip')).toHaveText('Finish now')
    await expect(setup.locator('#setup-skip-note')).toContainText('random portrait')
    await setup.getByRole('button', { name: 'Look', exact: true }).click()
    await setup.getByRole('button', { name: /Coffee/ }).first().click()
    await page.getByTestId('setup-skip').click()
    await expect(setup).toHaveCount(0)
    const ui = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').ui)
    expect(ui.theme).toBe('coffee')
    expect(ui.avatar).not.toBe('')
  })

  test('B2: with a picked face the note does not promise a random one', async ({ page }) => {
    await login(page, uniqueName('b2'))
    const setup = page.getByTestId('first-setup')
    await setup.getByRole('button', { name: /^Avatar / }).nth(2).click()
    await expect(setup.locator('#setup-skip-note')).not.toContainText('random')
    const picked = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').ui.avatar)
    await page.getByTestId('setup-skip').click()
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').ui.avatar)).toBe(picked)
  })
})

test('C2: an empty Play offers one starting pair, which fills the mode and deck without making a table', async ({ page }) => {
  await login(page, uniqueName('c2'))
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).first().click()
  const list = page.getByPlaceholder(/Paste a decklist/).first()
  await list.fill('')
  const starter = page.getByTestId('starter-pair')
  await expect(starter).toBeVisible()
  await expect(page.getByText('Click a deck to load it')).toBeVisible()
  const tables = await page.locator('[data-testid=table-row], .table-card').count()
  await starter.getByRole('button', { name: 'Choose a Duel with Mono red burn' }).click()
  await expect(page.getByRole('button', { name: 'Duel', exact: true }).first()).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('deck-card')).toBeVisible()
  expect(await page.evaluate(() => (globalThis as any).__xmageStore.getState().deckText)).toContain('Lightning Bolt')
  await expect(starter).toHaveCount(0)
  expect(await page.locator('[data-testid=table-row], .table-card').count()).toBe(tables)
  // an edited deck is never replaced: the offer is gone while a list is there
  await list.fill('20 Mountain')
  await expect(starter).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await list.fill('')
  await page.screenshot({ path: 'test-results/c2-phone.png', fullPage: false })
})

test('C4: a filter that hides every table says so with Clear filters, in both views; Clear keeps the deck', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  await login(a, uniqueName('c4a'))
  await login(b, uniqueName('c4b'))
  await a.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByRole('button', { name: /Load: Mono red/ }).click()
  await b.getByTestId('nav-tables').click()
  const find = b.getByLabel('Filter tables')
  for (const view of ['Cards', 'List']) {
    await b.getByRole('button', { name: view, exact: true }).click()
    await find.fill('xyz-no-such-table')
    await expect(b.getByTestId('tables-none')).toContainText('No tables match your filters')
    await expect(b.getByTestId('tables-none')).not.toContainText('Create one')
    // a hidden format filter counts too
    await b.locator('.more-filters summary').click()
    await b.locator('.more-filters [aria-label=Format] button').first().click()
    await expect(b.locator('.more-filters summary')).toContainText('(1 on)')
    await b.getByTestId('clear-filters').click()
    await expect(find).toHaveValue('')
    await expect(b.locator('.more-filters summary')).toHaveText('More filters')
    await expect(b.getByTestId('tables-none')).toHaveCount(0)
    await b.locator('.more-filters summary').click()
  }
  expect(await b.evaluate(() => (globalThis as any).__xmageStore.getState().deckText)).toContain('Lightning Bolt')
  await b.screenshot({ path: 'test-results/c4-tables.png' })
  await a.getByRole('button', { name: 'Remove the table' }).click().catch(() => undefined)
})

test('C5: a passworded table reads Password required once with a drawn lock, in cards and list; deck pips name their colours', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  const na = uniqueName('c5a')
  await login(a, na)
  await login(b, uniqueName('c5b'))
  await a.getByRole('button', { name: /Load: Mono red/ }).click()
  await expect(a.locator('.deck-title .pips')).toHaveText('Red')
  const list = a.getByPlaceholder(/Paste a decklist/).first()
  if (!(await list.isVisible())) await a.getByRole('button', { name: 'Paste a list' }).click()
  await list.fill('20 Wastes')
  await expect(a.locator('.deck-title .pips')).toHaveText('Colorless', { timeout: 10_000 })
  await list.fill('10 Mountain\n10 Island\n4 Lightning Bolt\n4 Counterspell')
  await expect(a.locator('.deck-title .pips')).toHaveText('Blue, Red', { timeout: 10_000 })
  const axe = await new AxeBuilder({ page: a }).include('.deck-title').analyze()
  expect(axe.violations.map((v) => v.id)).toEqual([])
  await a.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('table-options').locator('summary').click()
  await a.getByTestId('table-options').getByLabel('Password').fill('sesame')
  await a.getByTestId('create-table').click()
  await b.getByTestId('nav-tables').click()
  for (const view of ['Cards', 'List']) {
    await b.getByRole('button', { name: view, exact: true }).click()
    const row = b.locator('[data-table]').filter({ hasText: na })
    await expect(row.locator('.tc-lock svg')).toBeVisible({ timeout: 15_000 })
    expect((await row.textContent())?.match(/Password required/g)).toHaveLength(1)
    await expect(row).not.toContainText('🔒')
  }
  await b.screenshot({ path: 'test-results/c5-list.png' })
  await a.getByRole('button', { name: 'Remove the table' }).click().catch(() => undefined)
})

test('C6: invite copy answers beside the link; a refused copy leaves it selected; Start keeps its own spinner and the full table is announced', async ({ page, browser }) => {
  // a clipboard that refuses once, then accepts
  await page.addInitScript(() => {
    let n = 0
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => (n++ ? Promise.resolve() : Promise.reject(new Error('denied'))) } })
  })
  const host = uniqueName('c6')
  await login(page, host)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByLabel('Play against the computer').uncheck()
  await page.getByTestId('create-table').click()
  const card = page.getByTestId('waiting-card')
  const status = card.getByTestId('invite-status')
  await card.getByTestId('invite-copy').click()
  await expect(status).toContainText('Copying was blocked')
  await expect(card.getByLabel('Invite link')).toBeFocused()
  expect(await card.getByLabel('Invite link').evaluate((i: HTMLInputElement) => i.value.slice(i.selectionStart!, i.selectionEnd!) === i.value)).toBe(true)
  await page.screenshot({ path: 'test-results/c6-refused.png' })
  // a seat fills while the answer shows: the state line (a live region) says so, and Start is ready, with no spinner
  const b = await (await browser.newContext()).newPage()
  await login(b, uniqueName('c6b'))
  await b.getByRole('button', { name: /Load: Mono red/ }).click()
  await card.getByTestId('invite-copy').click()
  await expect(status).toContainText('Copied')
  await b.getByTestId('table-row').filter({ hasText: host }).getByRole('button', { name: 'Join' }).click()
  const state = card.locator('.wait-state')
  await expect(state).toHaveAttribute('role', 'status')
  await expect(state).toHaveText('Ready to start', { timeout: 15_000 })
  await expect(card.getByRole('button', { name: /Start the game/ })).toBeEnabled()
  await expect(card.locator('.play .go-icon svg path')).toHaveCount(1)
  // a full table has no invite row left
  await expect(status).toHaveCount(0)
  await page.screenshot({ path: 'test-results/c6-ready.png' })
  await card.getByRole('button', { name: 'Remove the table' }).click({ timeout: 8000 })
  await page.getByTestId('confirm-yes').click({ timeout: 8000 })
  await expect(card).toHaveCount(0)
})

test('E8: dialogs are named by their heading; a floating window keeps its title bar and Close on screen, and Close returns the focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  const chip = page.locator('.seat.mine [data-testid=graveyard-chip]')
  await chip.focus()
  await page.keyboard.press('Enter')
  // it opens beside the log; closing it there gives the focus back too
  const tab = page.getByRole('tab', { name: 'Graveyard' })
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  // with the keyboard: after a click Firefox shows no ring on the chip, and Enter then belongs to the game
  await page.getByRole('button', { name: 'Close Graveyard' }).press('Enter')
  await expect(chip).toBeFocused()
  await page.keyboard.press('Enter')
  await page.getByTestId('dock-float').click()
  const win = page.getByRole('dialog', { name: /Graveyard/ })
  await expect(win).toBeVisible()
  const head = win.locator('.float-head')
  const hb = (await head.boundingBox())!
  await page.mouse.move(hb.x + 30, hb.y + hb.height / 2)
  await page.mouse.down()
  await page.mouse.move(3000, 2000, { steps: 5 })
  await page.mouse.up()
  const close = win.getByRole('button', { name: 'Close' })
  await expect(close).toBeInViewport({ ratio: 1 })
  // a smaller window, still wider than a phone: back in reach
  await page.setViewportSize({ width: 1000, height: 700 })
  await expect(close).toBeInViewport({ ratio: 1 })
  await close.click()
  await expect(win).toHaveCount(0)
  await expect(chip).toBeFocused()
  // a modal: the result card
  await page.evaluate(() => {
    const store = (globalThis as any).__xmageStore
    store.setState((s: any) => ({ game: { ...s.game, prompt: null, over: true, end: { won: true, gameInfo: 'You won.', matchInfo: '', additionalInfo: '', wins: 1, loses: 0, winsNeeded: 1, players: [] } } }))
  })
  await expect(page.getByRole('dialog', { name: 'You won' })).toBeVisible()
})

test('E6: stop coins expose the current step, pressed state and whose turn a press changes; Steps opens the two-column panel', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  const rail = page.getByTestId('phases')
  const current = rail.locator('[aria-current=step]')
  await expect(current).toHaveCount(1)
  const main1 = rail.getByRole('button', { name: /^Main 1: stop on your turn$/ })
  await expect(main1).toHaveAttribute('aria-current', 'step')
  const before = await main1.getAttribute('aria-pressed')
  await main1.click()
  await expect(main1).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
  // the current step stays the current step whatever its stop
  await expect(main1).toHaveAttribute('aria-current', 'step')
  // shift-click changes the opponents' column, not yours
  const engine = () => page.evaluate(() => JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}').engine?.stops)
  const s1 = await engine()
  await main1.click({ modifiers: ['Shift'] })
  await expect.poll(async () => (await engine())?.opponentTurn?.main1).toBe(!s1.opponentTurn.main1)
  expect((await engine()).yourTurn.main1).toBe(s1.yourTurn.main1)
  await main1.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(main1.locator('.phase-tip')).toBeVisible()
  await page.screenshot({ path: 'test-results/e6-focus.png' })
  await page.getByTestId('rail-steps').click()
  await expect(page.getByTestId('settings')).toBeVisible()
  await expect(page.getByTestId('settings').getByText(/opponent/i).first()).toBeVisible()
})

test('E5: lit cards carry a shaped mark and a verb; Pass priority only for a plain pass; one polite prompt line', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  const set = (type: string, edit: string) =>
    page.evaluate(
      ([type, edit]) => {
        const store = (globalThis as any).__xmageStore
        const state = structuredClone(store.getState().game.state)
        const me = state.players.find((p: { you: boolean }) => p.you)
        const them = state.players.find((p: { you: boolean }) => !p.you)
        const event: Record<string, unknown> = { message: 'Choose', flag: false, targets: [], cards: [], options: {} }
        new Function('state', 'me', 'them', 'event', edit)(state, me, them, event)
        store.setState((s: any) => ({ game: { ...s.game, state, prompt: { type, event: { ...event, game: state } } } }))
      },
      [type, edit] as const,
    )
  // a plain priority select: playable cards in hand
  await set('GAME_SELECT', "state.hand.forEach((c, i) => (c.playable = i === 0)); event.message = 'Play spells and abilities'")
  await expect(page.getByTestId('done')).toContainText('Pass priority')
  await expect(page.getByTestId('prompt-live')).toHaveText('Play spells and abilities')
  const playable = page.locator('.hand .card-tile.hl-playable').first()
  await expect(playable.locator('.hl-mark.playable')).toBeVisible()
  await expect(playable.locator('.sr-only')).toContainText('Can use: ')
  // declaring attackers: Done, and attackers marked
  await set('GAME_SELECT', "state.step = 'DECLARE_ATTACKERS'; state.activePlayerId = me.id; const a = me.battlefield.find((c) => c.types.includes('Creature')); a.canAttack = true; event.options = { possibleAttackers: '[' + a.id + ']' }; event.message = 'Select attackers'")
  await expect(page.getByTestId('done')).toContainText('Done')
  await expect(page.locator('.battlefield .card-tile.hl-playable .hl-mark').first()).toBeVisible()
  // a target, and one already chosen
  await set('GAME_TARGET', "const t = them.battlefield.filter((c) => c.types.includes('Creature')); event.targets = t.map((c) => c.id); event.options = { chosenTargets: '[' + t[0].id + ']' }; event.message = 'Select target creature'")
  await expect(page.locator('.card-tile.hl-target .hl-mark.target').first()).toBeVisible()
  await expect(page.locator('.card-tile.hl-select .hl-mark.select').first()).toBeVisible()
  await expect(page.locator('.card-tile.hl-target .sr-only').first()).toContainText('Can target: ')
  await page.locator('.card-tile.hl-target').first().focus()
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addStyleTag({ content: 'html { filter: grayscale(1) }' })
  await page.screenshot({ path: 'test-results/e5-grayscale-targets.png' })
  // paying mana: lands that can pay are marked, one that cannot is not
  await set('GAME_PLAY_MANA', "me.battlefield.forEach((c) => { if (c.permanent) c.permanent.tapped = false; c.playable = c.types.includes('Land') }); event.message = 'Pay {R}'")
  await expect(page.locator('.card-tile.hl-pay .hl-mark.pay').first()).toBeVisible()
  await expect(page.locator('.card-tile.hl-weak .hl-mark')).toHaveCount(0)
})

test('E9: a stack target traces once then holds still; focus and hover isolate the same source; reduced motion is static', async ({ page }) => {
  await motionOn(page)
  await page.goto(`/?${Date.now()}#/demo/target`) // a new query, as a new address after the # alone loads nothing
  const arrow = page.locator('.arrow.target').first()
  await expect(arrow).toBeAttached({ timeout: 10_000 })
  await page.waitForTimeout(600)
  // nothing left running on the settled arrows
  expect(await page.locator('.arrow.target').evaluateAll((els) => els.flatMap((e) => e.getAnimations()).filter((a) => a.playState === 'running').length)).toBe(0)
  const item = page.getByTestId('stack-item').first()
  const id = await item.getAttribute('data-stack-id')
  await item.hover()
  const lit = await page.locator('.arrow-group.lit-src').count()
  await page.mouse.move(0, 0)
  await expect(page.locator('.arrow-group.lit-src')).toHaveCount(0)
  await item.focus()
  await expect(page.locator('.arrow-group.lit-src')).toHaveCount(lit)
  expect(id).toBeTruthy()
  await page.screenshot({ path: 'test-results/e9-focused.png' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await arrow.evaluate((e) => getComputedStyle(e).animationName)).toBe('none')
})

test('G2: sideboarding says where a copy goes and whether the newest change is saved; old replies never claim newer ones, Retry resends', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.evaluate(() => {
    const w = window as any
    const store = w.__xmageStore
    // saves answer when the test says: each call waits on its own promise
    w.__saves = []
    store.setState({
      submitDeck: (_deck: unknown, final: boolean) => (final ? (store.setState({ deckRequest: null }), Promise.resolve(true)) : new Promise((ok) => w.__saves.push(ok))),
      deckRequest: { tableId: 't', parentTableId: '', time: 600, construct: false, name: 'Game 2', main: [{ name: 'Mountain', setCode: 'M10', number: '242', count: 20 }, { name: 'Lightning Bolt', setCode: 'M10', number: '146', count: 4 }], sideboard: [{ name: 'Pyroclasm', setCode: 'M10', number: '153', count: 3 }] },
    })
  })
  const dialog = page.getByTestId('sideboarding')
  const status = dialog.getByTestId('sideboard-saved')
  await expect(dialog.getByRole('button', { name: /Lightning Bolt/ })).toContainText('→ Sideboard')
  await expect(dialog.getByRole('button', { name: /Pyroclasm/ })).toContainText('← Deck')
  const answer = (i: number, ok: boolean) => page.evaluate(([i, ok]) => (window as any).__saves[i](ok), [i, ok] as const)
  // two quick opposite moves; the newer fails first, then the older succeeds late
  await dialog.getByRole('button', { name: /Lightning Bolt/ }).click()
  await dialog.getByRole('button', { name: /Lightning Bolt/ }).last().click()
  await expect(status).toHaveText('Saving…')
  await answer(1, false)
  await expect(status).toHaveText('Last change not saved')
  await answer(0, true)
  await expect(status).toHaveText('Last change not saved')
  await page.screenshot({ path: 'test-results/g2-failed.png' })
  await dialog.getByTestId('sideboard-retry').click()
  await expect(status).toHaveText('Saving…')
  await answer(2, true)
  await expect(status).toHaveText('Changes saved')
  await expect(dialog.getByText('left')).toBeVisible()
  await dialog.getByTestId('submit-deck').click()
  await expect(dialog).toHaveCount(0)
})

test.describe('F1 and F3 on the demo board', () => {
  test.beforeEach(async ({ page }) => {
    await motionOn(page)
    await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
    await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 10_000 })
  })
  /** the next board: n cards from the library into your hand, or a creature to the graveyard */
  const next = (page: Page, edit: string) =>
    page.evaluate((edit) => {
      const store = (globalThis as any).__xmageStore
      store.getState().demoChange((state: any) => new Function('state', 'me', edit)(state, state.players.find((p: { you: boolean }) => p.you)))
    }, edit)
  const drawN = (n: number) =>
    `for (let i = 0; i < ${n}; i++) { const c = structuredClone(state.hand[0]); c.id = crypto.randomUUID(); state.hand.push(c) } me.libraryCount -= ${n}; me.handCount += ${n}`

  test('F1: one draw flies quickly; seven each fly on their own', async ({ page }) => {
    await next(page, drawN(1))
    const card = page.locator('.fx-layer .fx-card').first()
    await expect(card).toBeAttached()
    const ms = await card.evaluate((e) => e.getAnimations().reduce((m, a) => Math.max(m, Number(a.effect?.getComputedTiming().endTime ?? 0)), 0))
    expect(ms).toBeLessThanOrEqual(500)
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
    await next(page, drawN(7))
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(7)
    await page.screenshot({ path: 'test-results/f1-batch.png' })
  })

  test('F3: a creature to the graveyard is one 360 ms fading trip with an edge, no embers', async ({ page }) => {
    await next(page, "const i = me.battlefield.findIndex((c) => c.types.includes('Creature')); const [c] = me.battlefield.splice(i, 1); c.permanent = undefined; me.graveyard.push(c)")
    const card = page.locator('.fx-layer .fx-card').first()
    await expect(card).toBeAttached()
    const ms = await card.evaluate((e) => e.getAnimations().reduce((m, a) => Math.max(m, Number(a.effect?.getComputedTiming().endTime ?? 0)), 0))
    expect(ms).toBeLessThanOrEqual(400)
    await expect(page.locator('.fx-embers')).toHaveCount(0)
    await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
    await expect(page.locator('.seat.mine [data-testid=graveyard-chip]')).toContainText('1')
  })
})

test('C7: lobby chat keeps a reader scrolled back in place and counts new lines until asked', async ({ page }) => {
  await login(page, uniqueName('c7'))
  // lines as the server's chat messages land in the store
  const add = (from: number, n: number, word: string) =>
    page.evaluate(
      ([from, n, word]) => {
        const store = (globalThis as any).__xmageStore
        const lines = Array.from({ length: n }, (_, i) => ({ username: 'someone', message: `${word} ${from + i}`, time: Date.now() + from + i, messageType: 'TALK' }))
        store.setState((s: any) => ({ roomChat: [...s.roomChat, ...lines] }))
      },
      [from, n, word] as const,
    )
  await add(0, 60, 'history')
  const log = page.getByTestId('room-chat').locator('.chat-log')
  await expect(log).toContainText('history 59')
  await log.evaluate((e) => (e.scrollTop = 0))
  await page.waitForTimeout(200)
  for (let i = 0; i < 3; i++) await add(100 + i, 1, 'fresh')
  // three of ours, and whatever other tests say in the same lobby meanwhile
  await expect(page.getByTestId('chat-unread')).toHaveText(/^([3-9]|\d\d+) new messages ↓$/)
  expect(await log.evaluate((e) => e.scrollTop)).toBe(0)
  await page.getByTestId('room-chat').screenshot({ path: 'test-results/c7-unread.png' })
  // the game settings drawer can lie over the chat at this width
  await page.getByTestId('chat-unread').dispatchEvent('click')
  await expect(page.getByTestId('chat-unread')).toHaveCount(0)
  await expect.poll(() => log.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)).toBeLessThan(24)
  // at the bottom the chat follows by itself
  await add(200, 1, 'followed')
  await expect(log).toContainText('followed 200')
  await expect(page.getByTestId('chat-unread')).toHaveCount(0)
  await expect.poll(() => log.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight)).toBeLessThan(24)
})

test('D4: Decks says where a guest deck is kept, beside New deck', async ({ page }) => {
  await login(page, uniqueName('d4'))
  await page.getByTestId('nav-decks').click()
  await expect(page.getByTestId('deck-store')).toHaveText('0/50 saved in this browser only')
  await page.screenshot({ path: 'test-results/d4-decks.png' })
})

test('D4: a registered name sees its decks kept on the server', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.setupDone', '1'))
  await registerUntilCode(page)
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await page.getByRole('button', { name: 'Keep these' }).click()
  await page.getByTestId('nav-decks').click()
  await expect(page.getByTestId('deck-store')).toHaveText('0/50 saved on the server')
})

test('H2: release notes open short, expand per release, and keep the chosen page across the gallery', async ({ page }) => {
  await login(page, uniqueName('wc'))
  await page.getByTestId('nav-new').click()
  const panel = page.locator('.lp-new').getByTestId('whats-changed')
  const older = panel.locator('.wc-foot').getByRole('button', { name: 'Older changes' })
  const pager = panel.locator('.wc-head .wc-pager')
  // a release opens on its pictures and its summary, with the first five lines under them; a small release has neither
  const top = panel.locator('.wc-day').first()
  await expect(top.locator('li').first()).toBeVisible()
  await expect(top.locator('figure')).toHaveCount(CHANGES[0].highlights?.length ?? 0)
  await expect(top.locator('.wc-summary dt')).toHaveCount(CHANGES[0].summary?.length ?? 0)
  const lines = CHANGES[0].items.length
  await expect(top.locator('li')).toHaveCount(Math.min(5, lines))
  if (lines > 5) {
    const more = top.getByTestId('wc-more')
    await expect(more).toContainText(`Show ${lines - 5} more`)
    await more.click()
    await expect(top.locator('li')).toHaveCount(lines)
  }
  await expect(top.getByTestId('wc-more')).toHaveCount(0)
  // the pager is under the notes as well, and the chosen page survives a visit to the gallery
  await older.click()
  await expect(pager).toContainText('2 /')
  await panel.getByRole('link', { name: 'Click here', exact: true }).click()
  await expect(page).toHaveURL(/#\/gallery/)
  await page.goBack()
  await page.getByTestId('nav-new').click()
  await expect(pager).toContainText('2 /')
})

test('E7: the 3D table lists its permanents for the keyboard, hides face-down names, and a stale entry sends nothing', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'headless Firefox cannot draw 3D')
  await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('board')).toBeVisible()
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible()
  // cast Lightning Bolt from the hand, then pick its target from the list with the keyboard alone
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await expect(page.getByTestId('prompt')).toContainText('Select target')
  // a face-down card and a token on the opponent's side
  await demoChange(
    page,
    `const them = g.players.find((p) => !p.you); const base = them.battlefield[0];
     them.battlefield.push({ ...base, id: "e7e7e7e7-0000-4000-8000-000000000001", name: "Secret Morph", faceDown: true, power: "2", toughness: "2", counters: [] });
     them.battlefield.push({ ...base, id: "e7e7e7e7-0000-4000-8000-000000000002", name: "Goblin", token: true, counters: [] })`,
  )
  await page.getByTestId('board-list-button').focus()
  await page.keyboard.press('Enter')
  const list = page.getByTestId('board-list')
  await expect(list).toBeVisible()
  await expect(list).toContainText('Face-down card')
  await expect(list).not.toContainText('Secret Morph')
  await expect(list.getByTestId('board-item').filter({ hasText: 'Goblin' })).toContainText('token')
  const targets = list.getByTestId('board-item').filter({ hasText: 'Can target' })
  expect(await targets.count()).toBeGreaterThan(0)
  await list.getByTestId('board-item').first().focus()
  for (let i = 0; i < 40 && !(await page.evaluate(() => document.activeElement?.textContent?.includes('Can target'))); i++) await page.keyboard.press('ArrowDown')
  await expect(page.getByTestId('inspector')).toBeVisible()
  // Enter on a target answers with its id; once the prompt moves on, Enter on the same entry sends nothing
  type W = { sent: string[]; __xmageStore: { getState: () => Record<string, unknown>; setState: (p: unknown) => void } }
  await page.evaluate(() => {
    const w = window as unknown as W
    w.sent = []
    w.__xmageStore.setState({ answerUuid: (id: string) => (w.sent.push(id), Promise.resolve()) })
  })
  const id = await page.evaluate(() => document.activeElement?.getAttribute('data-card-id'))
  await page.keyboard.press('Enter')
  expect(await page.evaluate(() => (window as unknown as W).sent)).toEqual([id])
  await page.evaluate(() => {
    const s = (window as unknown as W).__xmageStore
    s.setState({ game: { ...(s.getState().game as object), prompt: null } })
  })
  await page.keyboard.press('Enter')
  expect(await page.evaluate(() => (window as unknown as W).sent)).toEqual([id])
  // the switch to the flat board stays
  await page.getByTestId('view-toggle').click()
  await expect(page.getByTestId('board-list')).toHaveCount(0)
})
