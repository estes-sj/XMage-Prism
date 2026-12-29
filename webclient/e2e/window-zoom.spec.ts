import { expect, test } from './test'

// a looked-at card stays in its window after the engine cleared it from the game state: it must still open large
test('a card in a looked-at window shows large on hover and with Z', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('board')).toBeVisible()
  await page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const game = store.getState().game
    const card = { ...game.state.hand[0], id: 'looked-1' }
    store.setState({ game: { ...game, shown: { revealed: [], lookedAt: [{ name: 'Top card', cards: [card] }] } } })
  })
  const tile = page.getByTestId('info-window').locator('[data-card-id=looked-1]')
  await tile.hover()
  await expect(page.getByTestId('inspector')).toBeVisible()
  await page.keyboard.down('z')
  await expect(page.getByTestId('zoom')).toBeVisible()
  await page.keyboard.up('z')
  // a tab beside the log: the log takes its place back, and floated it is a window
  await expect(page.locator('.log-panel').getByTestId('info-window')).toBeVisible()
  await page.getByTestId('side-tab-log').click()
  await expect(tile).toHaveCount(0)
  await page.getByTestId('dock-tab').click()
  await expect(tile).toBeVisible()
  const tab = (await page.getByTestId('dock-tab').boundingBox())!
  await page.mouse.move(tab.x + 10, tab.y + 10)
  await page.mouse.down()
  await page.mouse.move(700, 300, { steps: 6 })
  await page.mouse.move(500, 250, { steps: 6 })
  await page.mouse.up()
  await expect(page.locator('.float-win').getByTestId('info-window').or(page.locator('.float-win[data-testid=info-window]'))).toBeVisible()
  await expect(page.getByTestId('dock-tab')).toHaveCount(0)
  // folded to its title and back, without closing it
  const win = page.getByTestId('info-window')
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fold-open.png` })
  await win.getByRole('button', { name: 'Fold to the title' }).click()
  await expect(tile).toBeHidden()
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fold-shut.png` })
  await win.getByRole('button', { name: 'Open' }).click()
  await expect(tile).toBeVisible()

  // folded by hand, it stays folded after a question came and went
  await win.getByRole('button', { name: 'Fold to the title' }).click()
  const ask = (on: boolean) =>
    page.evaluate((open) => {
      const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
      const game = store.getState().game
      const prompt = { type: 'GAME_TARGET', event: { message: 'Choose a card', cards: [{ ...game.state.hand[0], id: 'pick-1' }], targets: ['pick-1'], options: {} } }
      store.setState({ game: { ...game, prompt: open ? prompt : null } })
    }, on)
  await ask(true)
  await expect(page.getByTestId('card-list-dialog')).toBeVisible()
  await ask(false)
  await expect(page.getByTestId('card-list-dialog')).toHaveCount(0)
  await expect(tile).toBeHidden()
  await expect(win.getByRole('button', { name: 'Open' })).toBeVisible()
})

test('cards zoom in the deck list, a sideboard and a companion window too', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('board')).toBeVisible()
  await page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const { game, rpc } = store.getState()
    const card = (id: string) => ({ ...game.state.hand[0], id })
    store.setState({
      rpc: (type: string, ...rest: unknown[]) => (type === 'myDeck' ? Promise.resolve({ main: [card('deck-1')], sideboard: [card('deck-2')] }) : rpc(type, ...rest)),
      game: { ...game, state: { ...game.state, companions: [{ name: 'Lurrus of the Dream-Den', cards: [card('companion-1')] }], players: game.state.players.map((p: any) => (p.you ? { ...p, sideboard: [card('side-1')] } : p)) } },
    })
  })
  const zooms = async (id: string) => {
    await page.locator(`[data-card-id=${id}]`).hover()
    await expect(page.getByTestId('inspector'), id).toBeVisible()
    await page.keyboard.down('z')
    await expect(page.getByTestId('zoom'), id).toBeVisible()
    await page.keyboard.up('z')
    await page.mouse.move(2, 2)
    await expect(page.getByTestId('inspector')).toBeHidden()
  }
  await zooms('companion-1')
  await page.getByRole('button', { name: 'Close Companion' }).click()
  for (const [item, id] of [['View my deck list', 'deck-2'], ['View my sideboard', 'side-1']]) {
    await page.locator('.game-menu > button').first().click()
    await page.getByText(item, { exact: false }).first().click()
    await zooms(id)
    await page.keyboard.press('Escape')
    await expect(page.locator(`[data-card-id=${id}]`)).toHaveCount(0)
  }
})

test('with the log folded, a shown card floats and the side column stays small', async ({ page }) => {
  await page.goto(`/?${Date.now()}#/demo/board`)
  await expect(page.getByTestId('board')).toBeVisible()
  const panel = page.getByTestId('log-panel')
  if (!(await panel.evaluate((e) => e.classList.contains('folded')))) await page.getByTestId('log-fold').click()
  await expect(panel).toHaveClass(/folded/)
  const before = (await panel.boundingBox())!.height
  await page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const game = store.getState().game
    store.setState({ game: { ...game, shown: { revealed: [{ name: 'Shown', cards: [{ ...game.state.hand[0], id: 'shown-1' }] }], lookedAt: [] } } })
  })
  await expect(page.locator('.float-win[data-testid=info-window]')).toBeVisible()
  await expect(panel).toHaveClass(/folded/)
  expect((await panel.boundingBox())!.height).toBe(before)
  // opened again, the log takes the window in as a tab
  await page.getByTestId('log-fold').click()
  await expect(page.locator('.log-panel').getByTestId('info-window')).toBeVisible()
})

test('in 3D the open log lies over the table, which keeps its size, and clears the hand', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'headless Firefox cannot draw 3D')
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.force3d', '1') // also without a graphics card
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'library', view: '3d', roomLogFolded: true }, engine: {} }))
  })
  await page.goto(`/?${Date.now()}#/demo/board?noprompt`)
  const table = page.locator('.table3d-wrap')
  const log = page.getByTestId('log-panel')
  await expect(log).toHaveClass(/folded/)
  const before = await table.boundingBox()
  await page.getByTestId('log-fold').click()
  await expect(log).not.toHaveClass(/folded/)
  expect(await table.boundingBox()).toEqual(before)
  // its upper part of the column stays free for the stack
  const [box, view] = [(await log.boundingBox())!, page.viewportSize()!]
  expect(box.y).toBeGreaterThan(view.height * 0.4)
})

test('several exile zones share one tab, and the Log tab stays in view beside any number of tabs', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 860 })
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'sanctum', showRooms: true, view: '2d', sound: false, roomLogFolded: false } })))
  await page.goto('/#/demo/board')
  await expect(page.getByTestId('log-panel')).toBeVisible()
  const zones = (n: number, shown: object = {}) => page.evaluate(([n, shown]) => {
    const store = (window as any).__xmageStore
    const game = store.getState().game
    const exileZones = [...Array(n as number)].map((_, i) => ({ name: `Stone ${i} [abc] - Exile`, cards: [{ ...game.state.hand[i], id: `out-${i}` }] }))
    const pile = (name: string) => [{ name, cards: [{ ...game.state.hand[0], id: name }] }]
    store.setState({ game: { ...game, shown: (shown as any).more ? { revealed: pile('Seen'), lookedAt: pile('Top') } : game.shown, state: { ...game.state, exileZones, companions: (shown as any).more ? pile('Friend') : [], players: game.state.players.map((p: any) => ({ ...p, command: pile('Boss')[0].cards.map((c: any) => ({ ...c, commander: true })) })) } } })
  }, [n, shown] as const)
  await zones(2)
  const tabs = page.getByTestId('dock-tab')
  const log = page.getByTestId('side-tab-log')
  await expect(tabs).toHaveText(['Exile'])
  await expect(page.getByTestId('info-window').locator('.info-pile > h3')).toHaveText(['Stone 0 (1)', 'Stone 1 (1)'])
  // one more pile brings it to the front, one less does not
  await log.click()
  await zones(3)
  await expect(tabs).toHaveAttribute('aria-selected', 'true')
  await log.click()
  await zones(2)
  await expect(tabs).toHaveAttribute('aria-selected', 'false')
  // closed, it comes back with the new pile only
  await tabs.click()
  await page.getByRole('button', { name: 'Close Exile' }).click()
  await expect(tabs).toHaveCount(0)
  await zones(3)
  await expect(page.getByTestId('info-window').locator('[data-card-id]')).toHaveCount(1)
  await zones(3, { more: true })
  await expect(tabs).toHaveCount(4)
  await tabs.last().click()
  await expect(log).toBeInViewport({ ratio: 1 })
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/exile-tabs.png`, clip: { x: 1150, y: 0, width: 350, height: 860 } })
  await log.click()
  await expect(page.getByTestId('log')).toBeVisible()
})

// without animations the plain table with name plates, with them the room with its portraits
for (const room of [false, true])
  test(`in 3D the stack hides no player with the log open, ${room ? 'in a room' : 'on the plain table'}`, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'headless Firefox cannot draw 3D')
    await page.setViewportSize({ width: 1500, height: 860 })
    await page.addInitScript((room) => {
      if (location.protocol === 'about:') return
      localStorage.setItem('xmage.force3d', '1')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'sunken', view: '3d', roomLogFolded: true, sound: false, animations: room } }))
    }, room)
    await page.goto('/#/demo/board?players=4')
    await page.waitForFunction(() => (window as any).__table3d?.eye)
    await page.evaluate(() => (window as any).__xmageStore.setState((s: any) => ({ game: { ...s.game, state: { ...s.game.state, stack: s.game.state.hand.slice(-4).map((c: any, i: number) => ({ ...c, id: `st${i}`, zone: 'STACK' })) } } })))
    const plates = () => page.evaluate(() => (window as any).__xmageStore.getState().game.state.players.map((p: any) => (window as any).__table3d.screenOf(p.id)) as { x: number; y: number }[])
    // half of a portrait, or of a name plate
    const half = room ? 40 : 30
    // the room is slow to draw without a graphics card, so only the open log, which leaves less space
    for (const open of room ? [true] : [false, true]) {
      if (open) await page.getByTestId('log-fold').click()
      for (const view of [0, 1]) {
        await page.locator('.camera-bar button').nth(view).click()
        let last = await plates()
        await expect(async () => {
          const before = last
          await page.waitForTimeout(900)
          last = await plates()
          expect(Math.max(...last.map((p, i) => Math.hypot(p.x - before[i].x, p.y - before[i].y)))).toBeLessThan(0.5)
        }).toPass({ timeout: 45_000 })
        const box = (await page.getByTestId('stack').boundingBox())!
        expect(last).toHaveLength(4)
        for (const p of last) expect(p.x + half < box.x || p.y + half < box.y, `player at ${Math.round(p.x)}, ${Math.round(p.y)}, stack from ${Math.round(box.x)}, ${Math.round(box.y)}`).toBe(true)
      }
    }
  })
