import { expect, test } from './test'
import { login, newDuel, playUntil, uniqueName, concede, skip } from './helpers'

test('play a duel against the computer and concede', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('solo'))

  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // play until the game has gone a couple of turns and we hold a land on the battlefield
  await playUntil(
    [page],
    async () => {
      const turn = Number(((await page.getByTestId('turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)
      return turn >= 2 && (await page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]').count()) > 0
    },
    90_000,
  )

  await concede(page)
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
  await page.getByTestId('back-to-lobby').click()
  await expect(page.getByRole('heading', { name: /^(Tables|Join a table)/ })).toBeVisible()
})

test('Undo is offered after tapping a land and asks the engine to undo', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const sentFrames: string[] = []
  page.on('websocket', (ws) => ws.on('framesent', (f) => sentFrames.push(String(f.payload))))
  await login(page, uniqueName('undo'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  const land = page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first()
  // timed, not counted: on a slow runner the computer's turns used up a count of rounds and nothing passed on after it
  const until = Date.now() + 240_000
  for (let i = 0; Date.now() < until && !(await land.isVisible()); i++) {
    // a button can show disabled for a moment while the prompt changes: a short click that fails is retried on the next round
    const quick = { timeout: 2000 }
    if (await page.getByRole('button', { name: 'Keep', exact: true }).isVisible()) await page.getByRole('button', { name: 'Keep', exact: true }).click(quick).catch(() => undefined)
    else if (await page.locator('.seat.mine .player-panel.hl-target').isVisible()) await page.locator('.seat.mine .player-panel.hl-target .pp-head').click(quick).catch(() => undefined) // go first
    // the computer's Chain Lightning offers to copy it back for {R}{R}: no
    else if (await page.getByRole('button', { name: 'No', exact: true }).isVisible()) await page.getByRole('button', { name: 'No', exact: true }).click(quick).catch(() => undefined)
    else if (i % 6 === 5) await skip(page, /To your turn/, 2000).catch(() => undefined) // let the computer's turn pass
    await page.waitForTimeout(500)
  }
  await land.click()
  // the engine takes a land drop for good, tapping a land for mana is what Undo takes back
  // the land just played is the last one on the battlefield, earlier lands may already be tapped
  const mine = page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]').last()
  await expect(mine).toBeVisible()
  await mine.click()
  await expect(mine).toHaveClass(/tapped/)
  await expect(page.getByTestId('undo')).toBeVisible()
  await page.getByTestId('undo').click()
  await expect.poll(() => sentFrames.some((f) => /"action":"UNDO"/.test(f))).toBe(true)
  // and the engine takes the tap back (upstream's restoreState refused this before the fork's fix)
  await expect(mine).not.toHaveClass(/tapped/, { timeout: 10_000 })
})

test('the Game menu shows my deck list, sorted by name and not in library order', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('decklist'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  await page.getByTestId('game-menu-button').click()
  await page.getByRole('button', { name: 'View my deck list' }).click()
  const list = page.getByTestId('deck-list')
  await expect(list.getByRole('heading', { name: 'Deck list (60)' })).toBeVisible({ timeout: 15_000 })
  await expect(list.locator('.card-tile').first()).toBeVisible()
  const names = await list.locator('.card-tile').evaluateAll((tiles) => tiles.map((t) => t.getAttribute('data-name') ?? ''))
  expect(names).toEqual([...names].sort())
  // a card held more than once is one tile with its count
  expect(new Set(names).size).toBe(names.length)
  await expect(list.locator('.grid-card').filter({ has: page.locator('[data-name="Mountain"]') })).toContainText(/\d+ of 24 left/)
  await list.getByRole('button', { name: 'Close' }).click()
  await expect(list).toHaveCount(0)
})
