import { type Browser, type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, playUntil, uniqueName } from './helpers'
import { gameState, player, snapshot, storeCall, toMyMain, startCheatGame } from './cheats'

// The finish list: lessons, the shelf of decks, the empty lobby, reactions, looks, rematches, the record, kept and
// shared replays, reasons for cards that cannot be played.

const BURN = '40 [M10:242] Mountain\n20 [M10:146] Lightning Bolt'

async function twoPeople(browser: Browser, names: [string, string], sign: (p: Page, n: string) => Promise<unknown> = login) {
  const pages = [await (await browser.newContext()).newPage(), await (await browser.newContext()).newPage()]
  for (const [i, p] of pages.entries()) {
    p.on('dialog', (d) => void d.accept())
    await sign(p, names[i])
    await p.evaluate((t) => (globalThis as any).__xmageStore.getState().setDeckText(t), BURN)
  }
  const [a, b] = pages
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('nav-tables').click()
  await b.getByTestId('table-row').filter({ hasText: names[0] }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await started(a, b)
  return [a, b]
}

/** the host may still have to press Start */
async function started(a: Page, b: Page) {
  for (let i = 0; i < 60 && !(await b.getByTestId('board').isVisible()); i++) {
    await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 500 }).catch(() => undefined)
  }
  for (const p of [a, b]) await expect(p.getByTestId('board')).toBeVisible({ timeout: 30_000 })
}

test('the five lessons can be played through without signing in', async ({ page }) => {
  await page.goto('/#/learn')
  const coach = page.getByTestId('coach')
  const card = (name: string, where: string) => page.locator(`${where} .card-tile[data-name="${name}"]`).first()
  // a phone raises its hand first
  const play = async (name: string) => {
    const phone = (await page.locator('.game.phone').count()) > 0
    if (phone) await page.getByTestId('ph-fan').click()
    await card(name, phone ? '[data-testid="hand-window"]' : '.hand').click()
  }
  const pass = () => page.getByTestId('done').click()
  const next = async (title: string) => {
    await page.getByTestId('lesson-next').click()
    await expect(coach).toContainText(title)
  }
  await expect(coach).toContainText('Play a land')
  await play('Forest')
  await next('Cast a creature')
  await play('Grizzly Bears')
  await pass()
  await next('Attack')
  await pass()
  await card('Grizzly Bears', '.seat.mine .battlefield').click()
  await pass()
  await pass()
  await next('Block')
  await card('Grizzly Bears', '.seat.mine .battlefield').click()
  await expect(page.getByTestId('forecast')).toBeVisible()
  await expect(page.getByTestId('fate')).toHaveCount(2)
  await pass()
  await next('Respond')
  await play('Giant Growth')
  await card('Grizzly Bears', '.seat.mine .battlefield').click()
  await pass()
  await pass()
  await page.getByTestId('lesson-done').click()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
})

test('a deck from the shelf plays at once, and a copy can be saved', async ({ page }) => {
  await login(page, uniqueName('shelf'))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('shelf-tab').click()
  const tiles = page.getByTestId('shelf').locator('.deck-tile')
  // the first look after a start has the server read every deck
  await expect(tiles.first()).toBeVisible({ timeout: 20_000 })
  const all = await tiles.count()
  await page.getByRole('button', { name: 'Blue', exact: true }).click()
  expect(await tiles.count()).toBeLessThan(all)
  await tiles.first().getByRole('button', { name: 'Save a copy' }).click()
  await expect(page.getByText('is in your decks now')).toBeVisible()
  await tiles.first().getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(() => page.evaluate(() => ((globalThis as any).__xmageStore.getState().deckText as string).length)).toBeGreaterThan(500)
})

test('the shelf sorts by bracket, name and colours', async ({ page }) => {
  await login(page, uniqueName('sorts'))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('shelf-tab').click()
  const tiles = page.getByTestId('shelf').locator('.deck-tile')
  await expect(tiles.first()).toBeVisible()
  const sort = page.getByLabel('Sort', { exact: true })
  const brackets = () => tiles.locator('.shelf-line').evaluateAll((all) => all.map((l) => Number(/bracket (\d)/.exec(l.textContent!)![1])))
  await sort.selectOption('low')
  const low = await brackets()
  expect(new Set(low).size, 'more than one bracket on the shelf').toBeGreaterThan(1)
  expect(low).toEqual([...low].sort((a, b) => a - b))
  await sort.selectOption('high')
  expect(await brackets()).toEqual([...low].sort((a, b) => b - a))
  if (process.env.SHOTS) {
    await page.waitForTimeout(4000)
    await page.screenshot({ path: `${process.env.SHOTS}/sort.png` })
  }
  // 60 card decks have no bracket: back to the name, and that choice is gone
  await page.getByRole('button', { name: '60 card', exact: true }).last().click()
  await expect(sort).toHaveValue('name')
  await expect(sort.locator('option')).toHaveCount(3)
  const symbols = () => tiles.evaluateAll((all) => all.map((t) => t.querySelectorAll('.shelf-line > :not(.muted)').length))
  await sort.selectOption('many')
  const many = await symbols()
  expect(many).toEqual([...many].sort((a, b) => b - a))
})

test('a 60 card deck from the shelf plays against a computer', async ({ page }) => {
  test.setTimeout(90_000)
  await login(page, uniqueName('starter'))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('shelf-tab').click()
  const shelf = page.getByTestId('shelf')
  await expect(shelf.locator('.deck-tile').first()).toBeVisible()
  await page.getByRole('group', { name: 'Deck size' }).getByRole('button', { name: '60 card' }).click()
  await expect.poll(() => shelf.locator('.deck-tile').count()).toBeGreaterThan(35)
  await shelf.locator('.deck-tile', { hasText: 'Elves vs. Goblins: Elves' }).getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(() => page.evaluate(() => (globalThis as any).__xmageStore.getState().deckText as string)).toContain('Allosaurus Rider')
  // the server takes the deck at a table
  const started = await page.evaluate(async () => {
    const s = (globalThis as any).__xmageStore.getState()
    return s.rpc('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: s.deckText, name: 'starter', vsAi: true }).then(() => 'ok', (e: Error) => e.message)
  })
  expect(started).toBe('ok')
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 40_000 })
})

test('an empty lobby starts a game against a computer', async ({ page }) => {
  test.setTimeout(90_000)
  await login(page, uniqueName('empty'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByTestId('nav-tables').click()
  const now = page.getByTestId('empty-computer')
  test.skip(!(await now.isVisible()), 'other tables are open on this server')
  await now.click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 40_000 })
})

test('two people: looks, reactions, a rematch, and a record that counts it', async ({ browser }) => {
  test.setTimeout(240_000)
  const names: [string, string] = [uniqueName('fina'), uniqueName('finb')]
  const [a, b] = await twoPeople(browser, names, async (p, name) => {
    if (name !== names[0]) return login(p, name)
    await p.goto('/')
    await p.getByPlaceholder('Pick any name').fill(name)
    await p.getByTestId('create-toggle').click()
    await p.getByPlaceholder('at least 8 characters').fill('first-password')
    await p.getByRole('button', { name: 'Create account' }).click()
    await p.getByTestId('recovery-saved').check()
    await p.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
    await p.getByRole('button', { name: 'Keep these' }).click()
    await expect(p.getByText(`Signed in as ${name}`)).toBeAttached()
  })

  // who starts is asked on the portraits, which are targets until it is answered
  await expect
    .poll(async () => {
      for (const p of [a, b]) {
        const q = await snapshot(p)
        if (q.type === 'GAME_TARGET') await storeCall(p, 'answerUuid', q.myId)
      }
      return (await snapshot(a)).type === 'GAME_ASK' || (await snapshot(b)).type === 'GAME_ASK'
    }, { timeout: 30_000 })
    .toBe(true)

  // a sleeve and a mat chosen by one show at the other's table
  await a.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState()
    return s.rpc('look', { sleeve: 'tide', mat: 'grove' })
  })
  await expect(b.locator('.seat.theirs')).toHaveAttribute('data-mat', 'grove')

  // a phrase from a portrait, and muting whoever says it
  await a.getByTestId('react').click()
  await a.getByRole('menuitem', { name: 'Good game' }).click()
  await expect(b.getByTestId('reaction')).toContainText('Good game')
  // a line of chat pops up there as well, for the other player only
  await a.evaluate(() => (globalThis as any).__xmageStore.getState().sendChat('nice topdeck'))
  await expect(b.getByTestId('reaction')).toContainText('nice topdeck')
  await expect(a.getByTestId('reaction')).not.toContainText('nice topdeck')
  await b.getByTestId('mute').click()
  await b.getByRole('menuitem', { name: /^Mute/ }).click()
  await expect(b.getByTestId('reaction')).toHaveCount(0, { timeout: 15_000 })
  await a.getByTestId('react').click()
  await expect(a.getByRole('menuitem', { name: 'Oops' })).toBeInViewport({ ratio: 1 })
  await a.getByRole('menuitem', { name: 'Oops' }).click()
  await b.waitForTimeout(1000)
  await expect(b.getByTestId('reaction')).toHaveCount(0)

  // the engine takes a player out when it next runs, so both answer what they are asked meanwhile
  const giveUp = async () => {
    await storeCall(b, 'playerAction', 'CONCEDE')
    await playUntil([a, b], async () => (await a.getByTestId('game-over').count()) > 0, 60_000)
  }
  // B gives up; A won a game against a person and asks for another
  await giveUp()
  await expect(a.getByTestId('rematch')).toBeVisible()
  await expect(a.getByTestId('end-marks')).toContainText(/win/i)
  await a.getByTestId('rematch').click()
  await expect(b.getByTestId('rematch')).toContainText(`Join ${names[0]}`, { timeout: 30_000 })
  await b.getByTestId('rematch').click()
  // the last one in starts it
  for (const p of [a, b]) await expect.poll(async () => (await gameState(p))?.players.every((x: { left: boolean }) => !x.left) && !(await p.getByTestId('game-over').count()), { timeout: 30_000 }).toBe(true)
  await giveUp()
  await a.getByTestId('back-to-lobby').click({ timeout: 60_000 })

  await a.getByTestId('user-menu').click()
  await a.getByTestId('record-button').click()
  await expect(a.getByTestId('record')).toContainText('won against people')
  await expect(a.getByTestId('record')).toContainText('2 of 2')

  // the replay stays when starred, and its link opens it for somebody else
  await a.getByTestId('nav-replays').click()
  const row = a.locator('.replay-row').filter({ hasText: names[1] }).first()
  await expect(row).toBeVisible({ timeout: 40_000 })
  await row.getByTestId('keep-replay').click()
  await expect(row.getByTestId('keep-replay')).toHaveAttribute('aria-pressed', 'true')
  const game = await a.evaluate(() => (globalThis as any).__xmageStore.getState().rpc('finishedMatches').then((r: any) => r.matches[0].games.at(-1)))
  const c = await (await browser.newContext()).newPage()
  await c.goto(`/#/replay/${game}`)
  await c.getByPlaceholder('Pick any name').fill(uniqueName('finc'))
  await c.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(c.getByTestId('board')).toBeVisible({ timeout: 30_000 })
})

test('a card that cannot be played says why', async ({ page }) => {
  test.skip(!process.env.CHEATS, 'needs the test-mode server')
  test.setTimeout(120_000)
  await startCheatGame(page, 'Mono red')
  // the first land drop, then the second land has a reason
  const land = page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first()
  test.skip(!(await page.locator('.hand .card-tile[data-types~="Land"]').count()), 'no land in this hand')
  await land.click()
  await expect.poll(async () => (await player(page, true)).battlefield.length).toBeGreaterThan(0)
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  const stuck = page.locator('.hand .card-tile:not(.hl-playable)').first()
  test.skip(!(await stuck.count()), 'everything in this hand can be played')
  await stuck.click()
  await expect(page.getByTestId('prompt-hint').first()).toContainText(/land|mana|turn|need/i)
  await toMyMain(page)
  expect((await gameState(page)).turn).toBeGreaterThan(0)
})

test('in a room the talk button stays clear of the life shield', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, animations: true, arena: 'grove', showRooms: true, view: '2d', sound: false } })))
  await page.goto('/#/demo/board')
  await expect(page.locator('.player-panel').first()).toBeVisible()
  // the button shows only where a person can hear it
  await page.evaluate(() => (window as any).__xmageStore.setState((s: any) => ({ demo: false, game: { ...s.game, state: { ...s.game.state, players: s.game.state.players.map((p: any) => ({ ...p, human: true })) } } })))
  await expect(page.locator('.game.in-room .pp-talk')).toHaveCount(2)
  for (const height of [860, 720]) {
    await page.setViewportSize({ width: 1500, height })
    const over = await page.evaluate(() =>
      [...document.querySelectorAll('.player-panel')].map((p) => {
        const [a, b] = ['.pp-talk', '.pp-life'].map((q) => p.querySelector(q)!.getBoundingClientRect())
        return a.right > b.left && b.right > a.left && a.bottom > b.top && b.bottom > a.top
      }),
    )
    expect(over).toEqual([false, false])
  }
})

test('in a room the open log lies above the strip behind the hand', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 860 })
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, animations: true, arena: 'sanctum', showRooms: true, view: '2d', sound: false } })))
  await page.goto('/#/demo/board')
  const log = page.getByTestId('log-panel')
  await expect(log).toBeVisible()
  if ((await log.getAttribute('class'))!.includes('folded')) await log.locator('.log-fold').click()
  await expect(log).not.toHaveClass(/folded/)
  // the strip is drawn by the dock's border image, which no hit test finds: the layers tell
  const layer = (sel: string) => page.locator(sel).first().evaluate((el) => Number(getComputedStyle(el).zIndex) || 0)
  expect(await layer('.game.in-room .sidebar')).toBeGreaterThan(await layer('.game.in-room .dock'))
})
