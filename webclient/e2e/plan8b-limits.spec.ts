import { type Page, type WebSocketRoute } from '@playwright/test'
import { editorLoad, editorMenu, login, uniqueName } from './helpers'
import { expect, test } from './test'

// A full lobby and a deck editor in trouble (test plan 8, B2.5, B2.6, B3.4, B3.5, B3.8).

for (const [width, height] of [[1360, 860], [390, 844]] as const) {
  test(`a hundred tables and two hundred people at ${width}x${height}: all there, nothing slides sideways, search finds one`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await login(page, uniqueName('full'))
    await page.evaluate(() => {
      const store = (globalThis as any).__xmageStore
      const tables = Array.from({ length: 100 }, (_, i) => ({
        id: `t${i}`, name: `Table number ${i} with a rather long name`, owner: `Owner${i}`, owned: false, gameType: i % 2 ? 'Two Player Duel' : 'Commander Free For All', deckType: 'Constructed - Freeform',
        state: i % 4 === 3 ? 'Dueling' : 'Waiting for players', seatsInfo: '1/2', tournament: false, passworded: i % 5 === 0, created: Date.now() - i * 60_000,
        seats: [{ playerId: `p${i}`, name: `Owner${i}`, playerType: 'Human' }, { playerId: '', name: '', playerType: 'Human' }],
        skillLevel: 'Casual', rated: false, spectatorsAllowed: true, limited: false, quitRatio: '', minimumRating: '',
      }))
      const users = Array.from({ length: 200 }, (_, i) => ({ name: `Person${i}`, flag: '', matchHistory: '', matchQuitRatio: 0, infoGames: '', infoPing: '', generalRating: 0, constructedRating: 0, limitedRating: 0 }))
      const real = store.getState().rpc
      store.setState({ tables, refreshLobby: async () => undefined, rpc: (type: string, p: unknown) => (type === 'roomUsers' ? Promise.resolve({ users }) : real(type, p)) })
    })
    const slides = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    await page.getByTestId('nav-tables').click()
    await page.evaluate(() => (globalThis as any).__xmageStore.setState((s: any) => ({ tables: s.tables })))
    const rows = page.getByTestId('table-row')
    await expect.poll(() => rows.count()).toBe(100)
    await rows.last().scrollIntoViewIfNeeded()
    await expect(rows.last()).toBeInViewport()
    expect(await slides()).toBeLessThanOrEqual(0)
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/full-tables-${width}.png` })
    const find = page.getByPlaceholder(/find|search|filter/i).first()
    if (await find.isVisible()) {
      await find.fill('number 42 ')
      await expect(rows).toHaveCount(1)
      await find.fill('')
    }
    const tab = page.getByRole('tab', { name: /^Players/ })
    if (await tab.isVisible()) {
      await expect(tab).toContainText('200', { timeout: 15_000 })
      await tab.click()
      const last = page.getByTestId('room-users').getByText('Person199', { exact: true })
      await last.scrollIntoViewIfNeeded()
      await expect(last).toBeInViewport()
      expect(await slides()).toBeLessThanOrEqual(0)
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/full-people-${width}.png` })
    }
  })
}

test('the connection drops in the deck editor: the deck stays, and it can be saved once the line is back', async ({ page }) => {
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  let down = false
  await page.routeWebSocket(/\/ws$/, (ws) => {
    if (down) return void ws.close()
    sockets.push({ page: ws, server: ws.connectToServer() })
  })
  await login(page, uniqueName('drop'))
  await page.getByTestId('open-editor').click()
  await editorLoad(page, { label: 'Krenko goblins (Commander)' })
  await expect(page.getByTestId('deck-stats')).toContainText('100 of 100 cards')
  await page.locator('[data-testid=card-browser] .result').first().getByRole('button', { name: /to the deck|Deck/ }).first().click()
  await expect(page.getByTestId('deck-stats')).toContainText('101 of 100 cards')
  down = true
  await sockets.at(-1)!.server.close()
  await sockets.at(-1)!.page.close()
  await expect(page.getByText(/reconnecting/i)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByTestId('deck-stats')).toContainText('101 of 100 cards')
  down = false
  await expect(page.getByText(/reconnecting/i)).toBeHidden({ timeout: 60_000 })
  await expect(page.getByTestId('deck-stats')).toContainText('101 of 100 cards')
  await page.getByLabel('Deck name').fill('After the drop')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.locator('.ed-state')).toContainText(/Saved/)
})

test('two tabs save decks of their own: neither wipes out the other', async ({ page, context }) => {
  const save = async (p: Page, name: string) => {
    await p.getByTestId('open-editor').click()
    await editorLoad(p, { label: 'Krenko goblins (Commander)' })
    // the loaded deck brings its own name: typed before that, ours would be lost
    await expect(p.getByTestId('deck-stats')).toContainText('100 of 100 cards')
    await p.getByLabel('Deck name').fill(name)
    await p.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(p.locator('.ed-state')).toContainText(/Saved/)
  }
  await login(page, uniqueName('tabA'))
  const other = await context.newPage()
  // both are open before either saves
  await login(other, uniqueName('tabB'))
  await save(page, 'From tab one')
  await save(other, 'From tab two')
  await page.reload()
  const names = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.decks.v2') ?? '[]').map((d: { name: string }) => d.name))
  expect(names).toEqual(expect.arrayContaining(['From tab one', 'From tab two']))
})

test('Brawl takes a planeswalker to lead, and the Maybe list does not count against the deck', async ({ page }) => {
  await login(page, uniqueName('brawl'))
  await page.getByTestId('open-editor').click()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill('60 Mountain\nMAYBE: 9 Shock')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await expect(page.getByTestId('deck-maybe')).toContainText('Shock')
  await page.locator('.ed-badge').click()
  const legal = page.getByTestId('legality-dialog')
  // nine of one card would break every format with a limit of four
  await expect(legal.locator('li.legal').filter({ hasText: /Modern$/ })).toHaveCount(1, { timeout: 30_000 })
  await page.keyboard.press('Escape')
  await editorMenu(page, 'Import')
  await imp.getByLabel('Decklist').fill('59 Mountain\nSB: 1 Chandra, Torch of Defiance')
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await page.locator('.ed-badge').click()
  const brawl = legal.locator('li').filter({ hasText: /Brawl/ }).first()
  await expect(brawl).toBeVisible({ timeout: 30_000 })
  // whatever else a set list says about her, being a planeswalker is no reason
  expect(await brawl.textContent()).not.toMatch(/commander invalid|can.t be your commander|not a legal commander/i)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('commander-slot').getByRole('img', { name: /Chandra/ })).toBeVisible()
})
