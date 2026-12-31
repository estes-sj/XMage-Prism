import { expect, test } from './test'
import { login, newDuel, uniqueName } from './helpers'

// Invite links and deck folders (test plan 8, B1.7 and B1.10).

test('an invite link points at an open table signed out, signed in and on a phone, and says when the table is gone', async ({ browser }) => {
  const host = await (await browser.newContext()).newPage()
  await login(host, uniqueName('host'))
  await host.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(host)
  await host.getByLabel('Play against the computer').uncheck()
  await host.getByTestId('create-table').click()
  const card = host.getByTestId('waiting-card')
  await expect(card).toBeVisible({ timeout: 15_000 })
  // the settings it was made from close: the page goes to the table
  await expect(card.getByTestId('rename-table')).toBeInViewport()
  const id = await host.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState()
    return s.tables.find((t: any) => t.seats.some((x: any) => x.name === s.username)).id as string
  })

  for (const width of [1360, 390]) {
    const guest = await (await browser.newContext({ viewport: { width, height: 844 } })).newPage()
    // the address the link carries: the server sends a browser on to the page
    await guest.goto(`/join/${id}`)
    await guest.getByPlaceholder('Pick any name').fill(uniqueName('gst'))
    await guest.getByRole('button', { name: 'Enter the lobby' }).click()
    await expect(guest.getByTestId('notice')).toContainText('You were invited to')
    await expect(guest.locator(`[data-table="${id}"]`).first()).toBeInViewport()
    // signed in already, the link pasted in the same tab
    await guest.getByTestId('notice').click()
    await guest.getByTestId('nav-decks').click()
    await guest.evaluate((t) => void (location.hash = `#/join/${t}`), id)
    await expect(guest.getByTestId('notice')).toContainText('You were invited to')
    await expect(guest.locator(`[data-table="${id}"]`).first()).toBeInViewport()
    await guest.context().close()
  }

  await card.getByRole('button', { name: 'Remove the table' }).click()
  await host.getByTestId('confirm-yes').click()
  await expect(card).toHaveCount(0, { timeout: 15_000 })
  const late = await (await browser.newContext()).newPage()
  await late.goto(`/join/${id}`)
  await late.getByPlaceholder('Pick any name').fill(uniqueName('late'))
  await late.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(late.getByTestId('notice')).toContainText('gone, full, or already playing')
})

test('an invite to a table with a password shows through old filters and asks for it, and a full table says so', async ({ browser }) => {
  const host = await (await browser.newContext()).newPage()
  await login(host, uniqueName('host'))
  await host.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(host)
  await host.getByLabel('Play against the computer').uncheck()
  await host.getByTestId('table-options').locator('summary').click()
  await host.getByTestId('table-options').getByLabel('Password', { exact: true }).fill('goblin')
  await host.getByTestId('create-table').click()
  await expect(host.getByTestId('waiting-card')).toContainText('password', { timeout: 15_000 })
  const id = await host.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState()
    return s.tables.find((t: any) => t.seats.some((x: any) => x.name === s.username)).id as string
  })

  const guest = await (await browser.newContext()).newPage()
  await login(guest, uniqueName('gst'))
  await guest.getByRole('button', { name: /Load: Mono red/ }).click()
  await guest.getByTestId('nav-tables').click()
  await guest.locator('.tables-find').fill('no table is called this')
  await expect(guest.locator(`[data-table="${id}"]`)).toHaveCount(0)
  await guest.evaluate((t) => void (location.hash = `#/join/${t}`), id)
  const row = guest.locator(`[data-table="${id}"]`).first()
  await expect(row).toBeInViewport()
  await expect(row).toContainText('Password required')
  // a wrong password keeps the seat free, the right one takes it
  for (const word of ['wrong', 'goblin']) {
    await row.getByRole('button', { name: /^Join/ }).click()
    await guest.getByTestId('confirm-input').fill(word)
    await guest.getByTestId('confirm-yes').click()
    if (word === 'wrong') {
      const said = guest.getByRole('dialog').filter({ hasText: /wrong password/i })
      await expect(said).toBeVisible()
      if (process.env.SHOTS) await guest.screenshot({ path: `${process.env.SHOTS}/wrong-password.png` })
      await said.getByRole('button', { name: /^(OK|Close)$/ }).first().click()
      await expect(said).toHaveCount(0)
    }
  }
  await expect(host.getByTestId('waiting-card')).toContainText('Ready to start', { timeout: 15_000 })

  const late = await (await browser.newContext()).newPage()
  await late.goto(`/join/${id}`)
  await late.getByPlaceholder('Pick any name').fill(uniqueName('late'))
  await late.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(late.getByTestId('notice')).toContainText('gone, full, or already playing')
  await host.getByTestId('waiting-card').getByRole('button', { name: 'Remove the table' }).click()
  await host.getByTestId('confirm-yes').click()
})

test('fifty decks in folders: move, rename, a name taken, a very long one, and delete', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('xmage.decks.v2')) return
    const deck = (i: number) => ({ name: i < 10 ? `Goblins / Deck ${i}` : `Deck ${i}`, text: `4 [M10:146] Lightning Bolt\n${20 + i} [M10:242] Mountain`, cards: 24 + i, updated: 1 })
    localStorage.setItem('xmage.decks.v2', JSON.stringify(Array.from({ length: 50 }, (_, i) => deck(i))))
  })
  await login(page, uniqueName('fold'))
  await page.getByTestId('nav-decks').click()
  await expect(page.getByTestId('deck-store')).toContainText('50/50 saved')
  const tile = (name: string) => page.locator('.deck-tile').filter({ has: page.getByRole('heading', { name, exact: true }) })
  const move = async (name: string, to: string) => {
    await tile(name).getByRole('button', { name: 'Move…' }).click()
    await page.getByLabel('Folder', { exact: true }).last().fill(to)
    await page.getByRole('button', { name: 'Move', exact: true }).click()
  }
  const saved = () => page.evaluate(() => (JSON.parse(localStorage.getItem('xmage.decks.v2')!) as { name: string }[]).map((d) => d.name))

  await move('Deck 12', 'Elves')
  await expect.poll(saved).toContain('Elves / Deck 12')
  await page.getByTestId('deck-folder').selectOption('Goblins')
  await expect(page.locator('.deck-tile.box')).toHaveCount(10)
  // out of its folder again, and the folder that loses its last deck goes from the list
  await page.getByTestId('deck-folder').selectOption('Elves')
  await move('Deck 12', '')
  await expect.poll(saved).toContain('Deck 12')
  await expect(page.getByTestId('deck-folder').locator('option')).toHaveText(['Every folder', 'Goblins'])
  await expect(page.locator('.deck-tile.box').first()).toBeVisible()

  const long = 'A folder with a name that goes on for much longer than sixty letters'
  await move('Deck 13', long)
  await expect(page.locator('.decks-page .bad')).toContainText('1 to 60 characters')
  expect(await saved()).toContain('Deck 13')
  expect(await saved()).toHaveLength(50)

  await tile('Deck 3').getByRole('button', { name: 'Delete' }).click()
  await page.getByTestId('confirm-yes').click()
  await expect.poll(saved).toHaveLength(49)
  expect(await saved()).not.toContain('Goblins / Deck 3')
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/folders.png` })
})

test('an invite to a game that has started says so', async ({ browser }) => {
  const host = await (await browser.newContext()).newPage()
  const name = uniqueName('host')
  await login(host, name)
  await host.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(host)
  await host.getByTestId('create-table').click()
  await expect(host.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  const guest = await (await browser.newContext()).newPage()
  await login(guest, uniqueName('gst'))
  const table = () => guest.evaluate((n) => (globalThis as any).__xmageStore.getState().tables.find((t: any) => t.seats.some((x: any) => x.name === n))?.id as string | undefined, name)
  await expect.poll(table, { timeout: 15_000 }).toBeTruthy()
  await guest.evaluate((t) => void (location.hash = `#/join/${t}`), await table())
  await expect(guest.getByTestId('notice')).toContainText('gone, full, or already playing')
  await host.evaluate(() => (globalThis as any).__xmageStore.getState().playerAction('CONCEDE'))
})

test('with fifty decks saved a ready-made deck still plays, and a copy says to delete one first', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('xmage.decks.v2')) localStorage.setItem('xmage.decks.v2', JSON.stringify(Array.from({ length: 50 }, (_, i) => ({ name: `Deck ${i}`, text: '20 [M10:242] Mountain', cards: 20, updated: 1 }))))
  })
  await login(page, uniqueName('shelf'))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('shelf-tab').click()
  const shelf = page.getByTestId('shelf')
  await expect(shelf.locator('.deck-tile').first()).toBeVisible({ timeout: 15_000 })
  await shelf.getByRole('button', { name: 'Save a copy' }).first().click()
  await expect(page.getByText('You have 50 saved decks. Delete one first.')).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.decks.v2')!).length)).toBe(50)
  await shelf.getByRole('button', { name: 'Play', exact: true }).first().click()
  await expect.poll(() => page.evaluate(() => ((globalThis as any).__xmageStore.getState().deckText as string).length)).toBeGreaterThan(500)
})

test('a closed portrait frame cannot be picked, and one win opens its frame', async ({ page }) => {
  await login(page, uniqueName('frame'))
  // a registered name's record, without playing for it
  const record = (games: unknown[]) => page.evaluate((r) => (globalThis as any).__xmageStore.setState({ registered: true, record: r }), games)
  await record([])
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Look', exact: true }).or(page.getByRole('tab', { name: 'Look', exact: true })).first().click()
  const frames = page.locator('[data-testid^="frame-"]')
  await expect(frames).toHaveCount(15)
  for (const f of await frames.all()) await expect(f).toBeDisabled()
  await record([{ gameId: 'g1', at: 1, result: 'won', gameType: 'Two Player Duel', deck: 'Red', colors: 'R', opponents: [{ name: 'Bot', human: false }], turns: 12, hit: 5, how: '' }])
  await expect(page.getByTestId('frame-first')).toBeEnabled()
  await page.getByTestId('frame-first').click()
  await expect(page.getByTestId('frame-first')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('frame-hundred')).toBeDisabled()
})

test.describe('a phone held sideways', () => {
  test.use({ viewport: { width: 844, height: 340 }, hasTouch: true })
  test('Play is in view without scrolling, and another page opens at its top', async ({ page }) => {
    await login(page, uniqueName('side'))
    await page.getByRole('button', { name: /Load: Krenko/ }).click()
    // without a deck the box to paste one is open
    await page.getByRole('button', { name: 'Hide the list' }).click()
    const bottom = () => page.getByTestId('create-table').evaluate((e) => e.getBoundingClientRect().bottom)
    await expect.poll(bottom).toBeLessThanOrEqual(340)
    const lobby = page.locator('.lobby')
    await lobby.evaluate((e) => e.scrollTo(0, 600))
    await expect.poll(() => lobby.evaluate((e) => e.scrollTop)).toBeGreaterThan(200)
    await page.getByTestId('nav-tables').click()
    await expect.poll(() => lobby.evaluate((e) => e.scrollTop)).toBe(0)
  })
})
