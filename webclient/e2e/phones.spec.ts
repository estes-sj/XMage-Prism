import { expect, test } from './test'
import { login, uniqueName, editorMenu } from './helpers'

// Phones and tablets (test plan 4), drawn by Chromium with a device's size, pixel ratio and touch. Taps, not clicks.
//   for d in 'iPhone 13' 'Pixel 7' 'iPad (gen 7)'; do DEVICE="$d" BASE_URL=http://localhost:8080 npm run e2e -- phones; done
test.skip(!process.env.DEVICE, 'set DEVICE to a Playwright device name')
test.describe.configure({ timeout: 400_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })


test('lobby, deck editor, and a game against the computer, given up after the opening hand', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const sideways = async (where: string) => {
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    expect(w[0], `${where}: the page is ${w[0]} wide in a ${w[1]} window`).toBeLessThanOrEqual(w[1] + 1)
  }
  await login(page, uniqueName('ph'))
  await sideways('lobby')
  await page.getByTestId('open-editor').tap()
  await expect(page.getByTestId('deck-editor')).toBeVisible()
  await sideways('deck editor')
  await page.goto('/')
  if (await page.getByPlaceholder('Pick any name').isVisible().catch(() => false)) await login(page, uniqueName('ph'))
  await expect(page.getByTestId('create-table')).toBeVisible()
  await page.getByRole('button', { name: /Load: Mono red/ }).tap()
  await page.getByRole('button', { name: 'Duel', exact: true }).tap()
  await page.getByTestId('create-table').tap()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await sideways('game')
  // the 3D table is not offered where it cannot draw well, or it falls back to the flat board
  // the opening question is on the screen and its button can be tapped (a whole game is played by the other specs)
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })
  // who starts (when the coin gives it) and the mulligan question are answered with taps
  for (let i = 0; i < 40 && (await page.locator('.prompt[data-prompt]').getAttribute('data-prompt').catch(() => null)) !== 'GAME_SELECT'; i++) {
    if (await page.getByTestId('ask-right').isVisible().catch(() => false)) await page.getByTestId('ask-right').tap()
    else if (await page.locator(':is(.seat.mine, .ph-me) .player-panel.hl-target').isVisible().catch(() => false)) await page.locator(':is(.seat.mine, .ph-me) .player-panel.hl-target .pp-head').tap()
    await page.waitForTimeout(500)
  }
  await expect(page.locator('.prompt[data-prompt=GAME_SELECT]')).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('game-menu-button').tap()
  await page.getByTestId('concede-match').tap()
  await page.getByTestId('confirm-yes').tap()
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 60_000 })
  // the table of players keeps its rows, the card scrolls
  expect(await page.locator('.end-card .stats').evaluate((t) => t.parentElement!.clientHeight - t.clientHeight)).toBeGreaterThanOrEqual(0)
})

test('the printing, token art and whole-hand windows fit the screen and can be tapped', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const fits = async (where: string, testId: string) => {
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    expect(w[0], `${where}: the page is ${w[0]} wide in a ${w[1]} window`).toBeLessThanOrEqual(w[1] + 1)
    const box = (await page.getByTestId(testId).boundingBox())!
    const view = page.viewportSize()!
    expect(box.x, `${where} starts on the screen`).toBeGreaterThanOrEqual(-1)
    expect(box.x + box.width, `${where} ends on the screen`).toBeLessThanOrEqual(view.width + 1)
  }
  await login(page, uniqueName('ph'))
  await page.getByTestId('open-editor').tap()
  await editorMenu(page, 'Import', true)
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('4 Mogg War Marshal\n20 Mountain')
  await imp.getByRole('button', { name: 'Read it' }).tap()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).tap()
  await expect(page.getByTestId('deck-tokens')).toBeAttached()

  // a phone shows one of Add cards / Deck / Sideboard at a time
  if (await page.getByTestId('pane-main').isVisible()) await page.getByTestId('pane-main').tap()
  // a tap on the card brings its Prints button
  await page.locator('[data-testid=deck-deck] [data-name="Mogg War Marshal"]').first().tap()
  await page.locator('[data-testid=deck-deck] .prints-chip').first().tap()
  await expect(page.getByTestId('print-picker').locator('.print').first()).toBeVisible()
  await fits('the print picker', 'print-picker')
  await page.getByTestId('print-picker').locator('.print:not(.current)').first().tap()
  await expect(page.getByTestId('print-picker')).toBeHidden()

  await page.getByTestId('deck-tokens').getByRole('button', { name: /art (of|for) the Goblin token$/ }).tap()
  await expect(page.getByTestId('token-picker')).toBeVisible()
  await fits('the token picker', 'token-picker')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Randomize prints', true)
  await expect(page.getByTestId('randomize-dialog')).toBeVisible()
  await fits('the Randomize prints window', 'randomize-dialog')
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Token art', true)
  await expect(page.getByTestId('my-token-art')).toBeVisible()
  await fits('the Token art window', 'my-token-art')

  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('board')).toBeVisible()
  const showAll = page.getByTestId('hand-show-all')
  if (await showAll.isVisible()) {
    await showAll.tap()
    await expect(page.getByTestId('hand-window')).toBeVisible()
    await fits('the whole-hand window', 'hand-window')
  }
})

test('the 0.8 table and the Play strip fit the screen: nothing runs off sideways, the action bar and the hand stay in view', async ({ page }) => {
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await login(page, uniqueName('ph8'))
  await expect(page.getByTestId('create-table')).toBeVisible()
  expect(await sideways()).toBeLessThanOrEqual(1)
  for (const players of [2, 4]) {
    await page.goto(`/#/demo/board?noprompt&players=${players}`)
    await expect(page.getByTestId('board')).toBeVisible()
      await page.waitForTimeout(800)
    expect(await sideways(), `${players} players`).toBeLessThanOrEqual(1)
    await expect(page.getByTestId('done')).toBeInViewport()
    await expect(page.locator('[data-testid=ph-fan] .ph-fan-card, [data-testid=hand] .card-tile').first()).toBeInViewport({ ratio: 0.3 })
    await page.getByTestId('settings-button').tap()
    await expect(page.getByTestId('settings')).toBeInViewport()
    await page.getByTestId('settings').getByRole('button', { name: 'Look', exact: true }).tap()
    await page.keyboard.press('Escape')
  }
})

test('a whole game by touch: cards are pushed up out of the fan, lands and targets tapped, until somebody wins', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'fingers that slide are sent through Chromium')
  test.setTimeout(900_000)
  await login(page, uniqueName('phg'))
  await page.getByRole('button', { name: /Load: Mono red/ }).tap()
  await page.getByRole('button', { name: 'Duel', exact: true }).tap()
  await page.getByTestId('create-table').tap()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  test.skip(!(await page.getByTestId('ph-fan').isVisible()), 'this screen has the table of a computer')
  const touch = await page.context().newCDPSession(page)
  const push = async (x: number, y: number) => {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let up = 20; up <= 200; up += 30) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - up }] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const quick = { timeout: 2000 }
  const tried = new Set<string>() // a card taken back once is left alone for the turn
  const seen: Record<string, number> = {}
  let played = 0
  const until = Date.now() + 840_000
  while (Date.now() < until && !(await page.getByTestId('game-over').isVisible())) {
    const kind = await page.locator('.prompt[data-prompt]').getAttribute('data-prompt', quick).catch(() => null)
    const turn = (await page.getByTestId('turn').textContent(quick).catch(() => '')) ?? ''
    seen[kind ?? 'none'] = (seen[kind ?? 'none'] ?? 0) + 1
    const act = async () => {
      if (kind === 'GAME_ASK') return page.getByTestId('ask-right').tap(quick)
      if (kind === 'GAME_CHOOSE_ABILITY') return page.locator('[data-testid=ability-dialog] .choice-list button').first().tap(quick)
      if (kind === 'GAME_PLAY_MANA') {
        const lands = page.getByRole('button', { name: /^Tap lands/ })
        return (await lands.isVisible()) ? lands.tap(quick) : page.locator('.prompt').getByRole('button', { name: 'Cancel' }).tap(quick)
      }
      if (kind === 'GAME_TARGET') {
        // the opponent first, then whatever may be chosen
        for (const target of ['.seat.theirs .player-panel.hl-target .pp-head', '.seat.mine .player-panel.hl-target .pp-head', '.ph-me .player-panel.hl-target .pp-head', '[data-testid=card-list-dialog] .ask-ctl .card-tile', '.card-tile.hl-target'])
          if (await page.locator(target).first().isVisible()) return page.locator(target).first().tap(quick)
        return page.getByTestId('done').tap(quick)
      }
      if (kind === 'GAME_SELECT') {
        const next = await page.locator('.ph-fan-card .card-tile.hl-playable').evaluateAll((els, done) => {
          const e = els.find((x) => !done.includes((x as HTMLElement).dataset.cardId!)) as HTMLElement | undefined
          const r = e?.getBoundingClientRect()
          return r ? { id: e!.dataset.cardId!, x: r.left + 5, y: Math.min(r.top + 30, innerHeight - 8) } : null
        }, [...tried].filter((t) => t.startsWith(turn)).map((t) => t.slice(turn.length)))
        if (next) {
          tried.add(turn + next.id)
          played++
          return push(next.x, next.y)
        }
      }
      if (kind) return page.getByTestId('done').tap(quick)
    }
    await act().catch(() => undefined) // the table changes under us: look again
    await page.waitForTimeout(250)
  }
  console.log(`${played} cards pushed up, questions ${JSON.stringify(seen)}, ${(await page.getByTestId('game-over').textContent().catch(() => 'no end'))?.slice(0, 80)}`)
  await expect(page.getByTestId('game-over')).toContainText(/You (won|lost)/)
  await expect(page.getByTestId('game-over').locator('.end-match')).toContainText(/Match score (1 – 0|0 – 1), 1 win needed/)
  expect(played).toBeGreaterThan(3)
})

test('the grid button shows every board of a pod, and a tap on one brings it forward', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`/?${Date.now()}#/demo/board?noprompt&players=4`) // a new query, as a new address after the # alone loads nothing
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.getByTestId('ph-pod').click()
  await expect(page.getByTestId('ph-pod-tap')).toHaveCount(4)
  // once the boards have slid into place, no card is cut off by its own
  const cut = () => page.evaluate(() => [...document.querySelectorAll('.pod .seat')].flatMap((s) => [...s.querySelectorAll('.card-tile')].filter((c) => c.getBoundingClientRect().bottom > s.getBoundingClientRect().bottom + 1)).length)
  await expect.poll(cut).toBe(0)
  await page.getByRole('button', { name: 'Bring Computer 3’s board forward' }).click()
  await expect(page.getByTestId('ph-pod-tap')).toHaveCount(0)
  await expect(page.getByTestId('seat-theirs')).toHaveCount(1)
})
