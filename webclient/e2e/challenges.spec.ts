import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

test('sealed opens six packs, builds forty cards and plays a computer that did the same', async ({ page }) => {
  await login(page, uniqueName('se'))
  await page.getByTestId('sealed-open').click()
  await page.getByTestId('open-packs').click()
  await expect(page.getByTestId('sealed-pool').locator('.sealed-card').first()).toBeVisible({ timeout: 15_000 })
  await expect(page.getByTestId('sealed-play')).toBeDisabled()
  await page.getByTestId('sealed-build').click()
  await expect(page.getByTestId('sealed-total')).toHaveText('40/40')

  // another printing for a card of the deck and for its first basic land: both sit down at the table
  const pick = async () => {
    const print = page.getByTestId('print-picker').locator('.print:not(.current)').first()
    const chosen = (await print.getAttribute('data-print'))!
    await print.click()
    return chosen
  }
  const card = page.locator('.sealed-spot:has(.sealed-card.in):has(.prints-chip)').first()
  await card.hover()
  await card.locator('.prints-chip').click()
  const one = await pick()
  await expect(page.getByTestId('sealed-total')).toHaveText('40/40')
  const land = page.locator('.sealed-lands > span').filter({ has: page.locator('b:not(:text-is("0"))') }).first()
  await land.locator('.sealed-land-art').click()
  const two = await pick()
  if (process.env.SHOTS) await page.waitForTimeout(1500).then(() => page.screenshot({ path: `${process.env.SHOTS}/sealed.png` }))

  await page.getByTestId('sealed-play').click()
  await expect(page.locator('.game')).toBeVisible({ timeout: 30_000 })
  const deck = () =>
    page.evaluate(async () => {
      const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState()
      const { main } = await s.rpc('myDeck', { gameId: s.game?.gameId })
      return main.map((c: { setCode: string; number: string }) => `${c.setCode}:${c.number}`)
    })
  await expect.poll(() => deck().catch(() => []), { timeout: 15_000 }).toEqual(expect.arrayContaining([one, two]))
})

test('a gauntlet game starts with the life kept from the last one, and a loss ends the run', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('xmage.runs.v1')) localStorage.setItem('xmage.runs.v1', JSON.stringify({ gauntlet: { kind: 'gauntlet', results: ['won'], deck: '', deckName: 'Goblins', life: 13, gameId: null } }))
  })
  await login(page, uniqueName('ga'))
  await expect(page.getByTestId('gauntlet')).toContainText('You start at 13 life')
  await page.getByRole('button', { name: 'Load: Krenko goblins (Commander)' }).click()
  await page.getByTestId('gauntlet-play').click()
  const life = () =>
    page.evaluate(() => {
      const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState()
      return s.game?.state?.players.find((p: { you: boolean }) => p.you)?.life
    })
  const answer = page.locator('.prompt-buttons button:enabled, [data-testid=ask-right], .player-panel.hl-target .pp-head').first()
  await expect(async () => {
    if ((await life()) !== 13) await answer.click({ timeout: 500 }).catch(() => undefined)
    expect(await life()).toBe(13)
  }).toPass({ timeout: 60_000 })
  await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().concedeMatch())
  await expect(page.getByTestId('end-run')).toContainText('Beaten in game 2 of 5', { timeout: 30_000 })
  // the engine empties a loser's hand and library, so there is no number to show
  await expect(page.locator('.stats tr.out td').nth(2)).toHaveText('–')
  await expect(page.locator('.stats tr.out td').nth(3)).toHaveText('–')
})

test('a gauntlet game conceded from the lobby is lost too', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('xmage.runs.v1')) localStorage.setItem('xmage.runs.v1', JSON.stringify({ gauntlet: { kind: 'gauntlet', results: ['won'], deck: '', deckName: 'Goblins', life: 13, gameId: null } }))
  })
  await login(page, uniqueName('gc'))
  await page.getByRole('button', { name: 'Load: Krenko goblins (Commander)' }).click()
  await page.getByTestId('gauntlet-play').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  // as after the browser's way back: the game goes on without this page
  await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().leaveGame())
  await page.getByTestId('gauntlet-play').click()
  await page.getByRole('button', { name: 'Concede it and start the new one' }).click()
  await expect(page.getByTestId('gauntlet')).toContainText('Beaten in game 2 of 5', { timeout: 15_000 })
})

test('a draft with a friend: both take cards, the friend leaves, computers fill in, and the pool is built and played', async ({ browser }) => {
  test.setTimeout(150_000)
  const [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()))
  const na = uniqueName('drafA')
  await login(a, na)
  await login(b, uniqueName('drafB'))
  for (const p of [a, b]) await p.getByTestId('draft-open').click()
  await a.getByTestId('open-draft').click()
  await expect(a.getByTestId('draft-room')).toBeVisible({ timeout: 15_000 })
  await b.locator('.draft-open li', { hasText: na }).getByRole('button', { name: 'Sit down' }).click({ timeout: 15_000 })
  await expect(a.locator('.draft-seats li').nth(1)).not.toHaveText('Computer')
  await expect(b.getByTestId('draft-start')).toHaveCount(0)
  await a.getByTestId('draft-start').click()

  const take = async (p: Page) => {
    await p.getByTestId('draft-cards').locator('.sealed-card').first().click()
    await p.getByTestId('draft-take').click()
  }
  await take(a)
  await expect(a.getByText(/^Waiting for drafB/)).toBeVisible()
  await take(b)
  for (const p of [a, b]) await expect(p.getByTestId('draft-at')).toHaveText('Pack 1 of 3, pick 2')
  await expect(a.getByTestId('draft-picks').locator('li')).toHaveCount(1)
  // signing in again after a reload, Play leads back to the same pack
  await b.reload()
  await b.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(b.getByTestId('draft-open')).toHaveText('Back to your draft')
  await b.getByTestId('draft-open').click()
  await expect(b.getByTestId('draft-at')).toHaveText('Pack 1 of 3, pick 2', { timeout: 15_000 })
  await b.getByRole('button', { name: 'Leave' }).click()
  await b.getByTestId('confirm-yes').click()
  await expect(b.getByRole('heading', { name: 'Booster draft' })).toBeVisible()

  // alone now: no clock, every pick brings the next pack at once
  // the counter and the pool that takes its place are read in one go: between two reads the last pick can swap them
  const at = () => a.evaluate(() => (document.querySelector('[data-testid=sealed-pool]') ? 'pool' : (document.querySelector('[data-testid=draft-at]')?.textContent ?? '')))
  for (let n = 1; n < 60; n++) {
    const before = await at()
    if (before === 'pool') break
    await a.getByTestId('draft-cards').locator('.sealed-card').first().dblclick()
    // empty for a moment while the pool loads
    await expect.poll(async () => ['', before].includes(await at())).toBe(false)
  }
  await a.getByTestId('sealed-build').click()
  await expect(a.getByTestId('sealed-total')).toHaveText('40/40')
  await a.getByTestId('sealed-play').click()
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 60_000 })
})

test('a draft that waits stays yours when you go on in another browser', async ({ browser }) => {
  const [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()))
  const name = uniqueName('dt')
  const rpc = (page: typeof a, type: string, payload = {}) => page.evaluate(([type, payload]) => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().rpc(type, payload), [type, payload] as const)
  await login(a, name)
  await rpc(a, 'draftOpen', { set: (await rpc(a, 'sealedSets')).sets[0].code })
  await login(b, name)
  await expect(a.getByRole('alert')).toContainText('went on in another tab')
  expect((await rpc(b, 'drafts')).mine).toBeTruthy()
})
