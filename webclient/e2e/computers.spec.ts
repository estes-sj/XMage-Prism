import { expect, test } from './test'
import { login, uniqueName } from './helpers'
import { FORMATS } from '../src/lib/formats'

// Commander brackets for the computers' decks, each computer's own settings and saved presets.
test.describe.configure({ timeout: 180_000 })

test('my deck shows its bracket, and a precon for the computer at bracket 4 is one', async ({ page }) => {
  await login(page, uniqueName('brk'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await expect(page.getByTestId('deck-bracket')).toContainText('Bracket')
  await page.getByLabel('The computer plays').selectOption('precon')
  await page.getByLabel('Computer bracket').selectOption('4')
  await page.getByRole('button', { name: 'Look at the deck first' }).click()
  await expect(page.getByTestId('ai-deck')).toContainText('bracket 4–5', { timeout: 60_000 })
})

test('two computers with their own brackets', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('each'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByRole('button', { name: 'Commander Free For All', exact: true }).click()
  await page.getByLabel('Opponents', { exact: true }).selectOption('c2')
  await page.getByTestId('each-computer').click()
  const rows = page.getByTestId('bot-row')
  await expect(rows).toHaveCount(2)
  await page.getByLabel('Computer 1 bracket').selectOption('2')
  await page.getByLabel('Computer 2 bracket').selectOption('4')
  await page.getByLabel('Computer 2 colors, none for any').getByRole('button', { name: 'Blue' }).click()
  await rows.nth(0).getByRole('button', { name: 'Look' }).click()
  await expect(rows.nth(0)).toContainText('bracket 1–2', { timeout: 60_000 })
  await page.getByRole('button', { name: 'Close' }).click()
  await rows.nth(1).getByRole('button', { name: 'Look' }).click()
  await expect(rows.nth(1)).toContainText('bracket 4–5', { timeout: 60_000 })
  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  await expect(page.locator('.seat.theirs')).toHaveCount(2)
})

test('a computer gets a deck of the colors and size picked in its own row', async ({ page }) => {
  await login(page, uniqueName('row'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByTestId('each-computer').click()
  await page.getByLabel('Computer 1 deck').selectOption({ label: 'I pick the colors and size' })
  await expect(page.getByTestId('create-table')).toBeDisabled()
  await page.getByLabel('Computer 1 colors and options').click()
  const dialog = page.getByTestId('generate-dialog')
  await dialog.getByTitle('Green', { exact: true }).click()
  await dialog.getByLabel('Deck size').selectOption('100')
  await dialog.getByLabel('Singleton').check()
  await dialog.getByRole('button', { name: 'Use this deck' }).click()
  await expect(page.getByTestId('bot-row')).toContainText('100 cards', { timeout: 60_000 })
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
})

for (const [format, size] of [['Australian Highlander', 60], ['Canadian Highlander', 100], ['European Highlander', 100]] as const) {
  test(`a random deck for the computer is legal in ${format}`, async ({ page }) => {
    await login(page, uniqueName('hl'))
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
    await page.getByRole('button', { name: 'Duel', exact: true }).click()
    const deckType = `Constructed - ${format}`
    await page.getByLabel('Deck rules').selectOption(deckType)
    await page.getByLabel('The computer plays').selectOption('random')
    await page.getByRole('button', { name: 'Look at the deck first' }).click()
    await expect(page.getByTestId('ai-deck')).toContainText(`${size} cards`, { timeout: 60_000 })
    // my deck is basic lands and different cards from the generator; the server makes the computer's when the table opens
    await page.evaluate(
      async ({ deckType, size }) => {
        const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState()
        const options = { colors: 'XX', format: 'all', size, singleton: true, artifacts: false, nonBasicLands: false, colorless: false, commander: false, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' }
        // the generator does not know banned cards: another deck then
        for (let tries = 1; ; tries++) {
          const { deck } = await s.rpc('deckGenerate', { options })
          const deckText = deck.main.map((c: { count: number; name: string }) => `${c.count} ${c.name}`).join('\n')
          try {
            return await s.createTable({ name: 'hl', gameType: 'Two Player Duel', deckType, deckText, seats: ['COMPUTER_MAD'], aiRandom: true, skill: 1 })
          } catch (e) {
            if (tries === 5 || !/Your deck is not valid/.test(String(e))) throw e
          }
        }
      },
      { deckType, size },
    )
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  })
}

test('a built-in preset fills the form, and a saved one comes back after a reload', async ({ page }) => {
  const name = uniqueName('pre')
  await login(page, name)
  await page.getByLabel('Preset').selectOption({ label: 'Upgraded pod (bracket 3)' })
  await expect(page.getByLabel('Opponents', { exact: true })).toHaveValue('c3')
  await expect(page.getByLabel('Computer bracket')).toHaveValue('3')
  await expect(page.getByLabel('The computer plays')).toHaveValue('precon')
  // each computer its own skill, then saved under a name
  await page.getByTestId('each-computer').click()
  await page.getByLabel('Computer 3 skill').selectOption('5')
  await page.getByRole('button', { name: 'Save as preset…' }).click()
  await page.getByLabel('Preset name').fill('My pod')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  // a name that is not registered keeps its presets in the browser
  await page.reload()
  await login(page, name)
  await page.getByLabel('Preset').selectOption({ label: 'My pod' })
  await expect(page.getByTestId('bot-row')).toHaveCount(3)
  await expect(page.getByLabel('Computer 3 skill')).toHaveValue('5')
  await expect(page.getByLabel('Computer 1 bracket')).toHaveValue('3')
})

for (const kind of ['precon', 'random'] as const) {
  test(`a ${kind} deck for the computer at each bracket from 1 to 5 is of that bracket`, async ({ page }) => {
    test.setTimeout(400_000)
    await login(page, uniqueName('b15'))
    await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
    await page.getByLabel('The computer plays').selectOption(kind)
    for (const [bracket, label] of [[1, '1–2'], [2, '1–2'], [3, '3'], [4, '4–5'], [5, '4–5']] as const) {
      await page.getByLabel('Computer bracket').selectOption(String(bracket))
      await page.getByRole('button', { name: 'Look at the deck first' }).click()
      await expect(page.getByTestId('ai-deck'), `bracket ${bracket}`).toContainText(`bracket ${label}`, { timeout: 60_000 })
    }
  })
}

test("Match my deck gives the computer a deck of my deck's bracket, also when looked at first", async ({ page }) => {
  await login(page, uniqueName('mtc'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  const mine = ((await page.getByTestId('deck-bracket').textContent()) ?? '').match(/1–2|3|4–5/)?.[0]
  expect(mine).toBeTruthy()
  await page.getByLabel('The computer plays').selectOption('precon')
  await page.getByLabel('Computer bracket').selectOption('-1')
  await page.getByRole('button', { name: 'Look at the deck first' }).click()
  await expect(page.getByTestId('ai-deck')).toContainText(`bracket ${mine}`, { timeout: 60_000 })
})

test('computers get made-up names and an AI tag in the game', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('nam'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Free For All', exact: true }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  const names = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.filter((p: any) => !p.you).map((p: any) => p.name))
  expect(names.length).toBeGreaterThan(1)
  expect(new Set(names).size).toBe(names.length)
  for (const n of names) expect(n).not.toMatch(/^Computer/)
  await expect(page.locator('.seat.theirs').first()).toContainText('AI')
})

test('a random deck for a computer is legal in formats with their own cards', async ({ page }) => {
  await login(page, uniqueName('fmt'))
  // refused with an error when no legal deck comes out
  for (const deckType of ['Variant Magic - Oathbreaker', 'Constructed - Standard', 'Constructed - Modern', 'Constructed - Pauper', 'Constructed - Premodern', 'Variant Magic - Brawl', 'Variant Magic - Tiny Leaders', 'Variant Magic - Momir Basic', 'Variant Magic - Penny Dreadful Commander', 'Variant Magic - Duel Commander']) {
    const made = await page.evaluate(async (deckType) => {
      const { rpc } = (globalThis as unknown as { __xmageStore: { getState: () => { rpc: (m: string, p: object) => Promise<{ deck: { text: string } }> } } }).__xmageStore.getState()
      const { deck } = await rpc('botDeck', { deckType, source: 'random', bracket: 0, colors: '' })
      return deck.text
    }, deckType)
    expect(made, deckType).toContain('[')
  }
})

test('a format button sets the game, its rules and seats, and a Brawl game starts', async ({ page }) => {
  await login(page, uniqueName('fmt'))
  const formats = page.getByTestId('formats')
  const ready = page.getByTestId('ready-deck')
  await expect(formats.getByRole('button')).toHaveText(['Brawl', 'Momir Basic', 'Standard', 'Modern', 'Pauper', 'More…'])
  await formats.getByRole('button', { name: 'Brawl' }).click()
  await expect(ready).toContainText('led by a legendary creature')
  await ready.getByRole('group', { name: 'Players' }).getByRole('button', { name: '4' }).click()
  await expect(page.getByTestId('create-table')).toContainText('Brawl vs 3 computers')
  await expect(page.getByTestId('new-game')).toContainText('3 computers · skill 4 · ready-made deck')
  // every format is one the server knows, and one picked behind More stays in view
  await formats.getByRole('button', { name: 'More…' }).click()
  await expect(formats.getByRole('button')).toHaveCount(FORMATS.length + 1)
  await formats.getByRole('button', { name: 'Pioneer' }).click()
  await formats.getByRole('button', { name: 'Fewer' }).click()
  await expect(formats.getByRole('button')).toHaveText(['Brawl', 'Momir Basic', 'Standard', 'Modern', 'Pauper', 'Pioneer', 'More…'])
  await formats.getByRole('button', { name: 'Modern', exact: true }).click()
  await expect(page.getByTestId('create-table')).toContainText('Modern vs 1 computer')
  await expect(page.getByRole('button', { name: 'Duel', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await formats.getByRole('button', { name: 'Brawl' }).click()
  await expect(formats.getByRole('button', { name: 'Brawl' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
})

test('Play stays locked until the game is there, so a second press makes no second game', async ({ page }) => {
  // the server on the internet takes a moment to open the game it made
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    server.onMessage((m) => void (String(m).includes('"START_GAME"') ? setTimeout(() => ws.send(m), 4000) : ws.send(m)))
  })
  const name = uniqueName('twice')
  await login(page, name)
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
  const play = page.getByTestId('create-table')
  await play.click()
  for (let i = 0; i < 6; i++) {
    await expect(play).toBeDisabled({ timeout: 200 })
    await expect(play).toHaveAttribute('aria-busy', 'true')
    await expect(play).toContainText('Creating your game')
    await page.waitForTimeout(450)
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/creating-${page.viewportSize()!.width}.png` })
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  const games = await page.evaluate(async (n) => {
    const { getState } = (globalThis as unknown as { __xmageStore: { getState: () => { refreshLobby: () => Promise<void>; tables: { name: string }[] } } }).__xmageStore
    await getState().refreshLobby()
    return getState().tables.filter((t) => t.name.includes(n)).length
  }, name)
  expect(games).toBe(1)
})

test('a format button gives a new player a legal deck in the colors picked, and leaves a deck of their own alone', async ({ page }) => {
  test.setTimeout(180_000)
  await login(page, uniqueName('ready'))
  const formats = page.getByTestId('formats')
  const ready = page.getByTestId('ready-deck')
  const shot = (n: string) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${n}-${page.viewportSize()!.width}.png` }) : undefined)
  const text = () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => { deckText: string } } }).__xmageStore.getState().deckText)
  await formats.getByRole('button', { name: 'More…' }).click()
  for (const { name, about } of FORMATS) {
    await formats.getByRole('button', { name, exact: true }).click()
    await expect(ready).toContainText(about)
    await expect(page.getByTestId('deck-card').locator('.deck-valid.ok'), name).toContainText(`Valid for ${name}`, { timeout: 30_000 })
    await expect(page.getByTestId('create-table'), name).toBeEnabled()
    if (/Brawl|Modern/.test(name)) await shot(`ready-${name}`)
  }
  // each format has its own; more players or a larger Commander game change no deck
  await formats.getByRole('button', { name: 'Standard' }).click()
  await expect(page.getByTestId('create-table')).toBeEnabled()
  const standard = await text()
  await ready.getByRole('group', { name: 'Players' }).getByRole('button', { name: '4' }).click()
  await expect(page.getByTestId('create-table')).toContainText('Standard vs 3 computers')
  await expect(page.getByTestId('create-table')).toBeEnabled()
  expect(await text()).toBe(standard)
  await formats.getByRole('button', { name: 'Modern', exact: true }).click()
  await expect.poll(text).not.toBe(standard)
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
  await expect.poll(text).toContain('Krenko')
  await ready.getByRole('button', { name: 'Generate a deck' }).click()
  await expect(ready.getByRole('button', { name: 'Generate another' })).toBeEnabled()
  const precon = await text()
  // it has a tile of its own, and stays there while another deck is selected
  const tile = page.getByRole('button', { name: /Load: Generated Commander – / })
  const selected = page.getByTestId('deck-selected')
  await expect(selected).toContainText(/Currently selected: Generated Commander – \S/)
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await expect(selected).toHaveText(/Currently selected: Krenko goblins/)
  await tile.click()
  await expect(tile).toHaveClass(/on/)
  expect(await text()).toBe(precon)
  await page.getByRole('button', { name: 'Commander Free For All', exact: true }).click()
  await expect(page.getByTestId('create-table')).toBeEnabled()
  expect(await text()).toBe(precon)
  // Momir Basic: the lands follow the colors at once
  await formats.getByRole('button', { name: 'Momir Basic' }).click()
  // picked while the first deck is still being made
  await ready.getByRole('button', { name: 'Blue' }).click()
  await ready.getByRole('button', { name: 'Green' }).click()
  await expect.poll(text).toMatch(/30 .*Island[\s\S]*30 .*Forest/)
  await expect(page.getByTestId('deck-card').locator('.deck-valid.ok')).toBeVisible()
  await shot('ready-momir')
  // the editor opens it as what it is, whatever format was chosen there before, and gives it back untouched
  const lands = await text()
  await page.evaluate(() => localStorage.setItem('xmage.deckFormat', 'Constructed - Modern'))
  await page.getByTestId('open-editor').click()
  await expect(page.getByTestId('deck-format')).toHaveValue('Variant Magic - Momir Basic')
  await expect(page.locator('.ed-badge')).toContainText('Valid for Momir Basic')
  await expect(page.getByLabel('Deck name', { exact: true })).toHaveValue('Basic lands')
  await page.getByRole('button', { name: 'Use this deck' }).click()
  await expect(selected).toContainText('Generated Momir Basic')
  expect(await text()).toBe(lands)
  // back at a large button the sample is back, and a deck of my own stays
  await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
  await expect.poll(text).toContain('Krenko')
  await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => { setDeckText: (t: string) => void } } }).__xmageStore.getState().setDeckText('60 Mountain\n1 Shock'))
  await formats.getByRole('button', { name: 'Momir Basic' }).click()
  await expect(page.getByTestId('deck-fix')).toBeVisible()
  expect(await text()).toBe('60 Mountain\n1 Shock')
  await ready.getByRole('button', { name: 'Generate a deck' }).click()
  await expect.poll(text).toMatch(/30 .*Island/)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
})

for (const own of [false, true]) {
  test(`the computer plays a random saved deck, a legal one${own ? ', also with its own settings' : ''}`, async ({ page }) => {
    await page.addInitScript(() => {
      const deck = (name: string, text: string, cards: number) => ({ name, text, cards, updated: 1 })
      localStorage.setItem('xmage.decks.v2', JSON.stringify([deck('Too small', '4 Mountain', 4), deck('Ninety', '90 Mountain', 90)]))
    })
    await login(page, uniqueName('rsd'))
    await page.getByRole('button', { name: /Load: Mono red/ }).click()
    await page.getByRole('button', { name: 'Duel', exact: true }).click()
    await page.getByLabel('The computer plays').selectOption('saved')
    await expect(page.getByLabel("The computer's saved deck")).toHaveValue('')
    if (own) {
      await page.getByTestId('each-computer').click()
      await expect(page.getByLabel('Computer 1 saved deck')).toHaveValue('')
    }
    await page.getByTestId('create-table').click()
    await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
    // only the deck of ninety leaves it a library that large
    await expect.poll(() => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => !p.you).libraryCount)).toBeGreaterThan(75) // eslint-disable-line @typescript-eslint/no-explicit-any
  })
}
