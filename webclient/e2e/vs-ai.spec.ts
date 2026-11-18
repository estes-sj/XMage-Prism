import { expect, test } from '@playwright/test'
import { login, playUntil, uniqueName } from './helpers'

test('play a duel against the computer and concede', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('solo'))

  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Create table' }).click()
  await page.getByRole('button', { name: 'Start' }).click({ timeout: 30_000 })
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // play until the game has gone a couple of turns and we hold a land on the battlefield
  await playUntil(
    [page],
    async () => {
      const turn = Number(((await page.locator('.turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)
      return turn >= 2 && (await page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]').count()) > 0
    },
    90_000,
  )

  await page.getByTestId('concede').click()
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 30_000 })
  await page.getByTestId('back-to-lobby').click()
  await expect(page.getByRole('heading', { name: 'Tables' })).toBeVisible()
})

test('Undo is offered after tapping a land and asks the engine to undo', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const sentFrames: string[] = []
  page.on('websocket', (ws) => ws.on('framesent', (f) => sentFrames.push(String(f.payload))))
  await login(page, uniqueName('undo'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Create table' }).click()
  await page.getByRole('button', { name: 'Start' }).click({ timeout: 30_000 })
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  const land = page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first()
  for (let i = 0; i < 160 && !(await land.isVisible()); i++) {
    if (await page.getByRole('button', { name: 'Keep', exact: true }).isVisible()) await page.getByRole('button', { name: 'Keep', exact: true }).click()
    else if (await page.locator('.seat.mine .player-panel.hl-target').isVisible()) await page.locator('.seat.mine .player-panel.hl-target .pp-head').click() // go first
    else if (i % 6 === 5) await page.getByRole('button', { name: /To your turn/ }).click() // let the computer's turn pass
    await page.waitForTimeout(500)
  }
  await land.click()
  // the engine takes a land drop for good, tapping a land for mana is what Undo takes back
  const mine = page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]').first()
  await expect(mine).toBeVisible()
  await mine.click()
  await expect(mine).toHaveClass(/tapped/)
  await expect(page.getByTestId('undo')).toBeVisible()
  // the client's part: the button is offered and asks the engine to undo. Whether the engine takes the tap back is
  // upstream's: its own TODO calls undo from the network thread "a critical bug"
  await page.getByTestId('undo').click()
  await expect.poll(() => sentFrames.some((f) => /"action":"UNDO"/.test(f))).toBe(true)
})
