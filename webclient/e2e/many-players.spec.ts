import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, playUntil, uniqueName, concede } from './helpers'

// A free for all with computers: the seats, the panels on the 3D table, a few turns, and a concession.
test.describe.configure({ timeout: 400_000 })
// random computer decks hold cards whose picture Scryfall does not have, the 3D table asks for those directly and a 404 is the answer
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

async function freeForAll(page: Page, total: number, kind = 'COMPUTER_MAD') {
  page.on('dialog', (d) => void d.accept())
  await page.addInitScript(() => localStorage.setItem('xmage.force3d', '1'))
  await login(page, uniqueName('ffa'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  const types = await page.getByLabel('Game type').locator('option').allTextContents()
  const ffa = types.find((t) => /free for all/i.test(t) && !/commander/i.test(t))
  expect(ffa, `a free for all game type in ${types.join(', ')}`).toBeTruthy()
  await page.getByLabel('Game type').selectOption(ffa!)
  await page.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await page.getByTestId('seats').getByLabel('Computer opponents').fill(String(total - 1))
  if (kind !== 'COMPUTER_MAD') await page.getByLabel('Kind of computer player').selectOption(kind)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
}

const turnOf = async (page: Page) => Number(((await page.getByTestId('turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)

for (const total of [4, 5, 6, 8]) {
  test(`${total} players: every seat shows in 2D and on the 3D table without overlapping, and the game plays on`, async ({ page, browserName }) => {
    await freeForAll(page, total)
    await expect(page.locator('.seat.mine')).toHaveCount(1)
    await expect(page.locator('.seat.theirs')).toHaveCount(total - 1)

    // the opening questions (who starts, the mulligan) are answered on the flat board first, the 3D table is for the game after them
    await playUntil([page], async () => (await turnOf(page)) >= 2, 120_000)
    // headless Firefox has no WebGL 2, so the 3D table is Chromium's
    if (browserName === 'chromium') {
      await page.getByTestId('view-toggle').click()
      const canvas = page.getByTestId('table3d').locator('canvas')
      await expect(canvas).toBeVisible()
      const panels = page.locator('.panels3d [data-player-id]')
      await expect(panels).toHaveCount(total)
      const boxes = (await panels.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))) as { x: number; y: number; width: number; height: number }[]
      for (const b of boxes) expect(b.width * b.height, 'a panel with a size').toBeGreaterThan(0)
      for (const [i, a] of boxes.entries()) {
        for (const b of boxes.slice(i + 1)) {
          const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
          expect(overlap, `panels ${i} and ${boxes.indexOf(b)} do not overlap`).toBe(false)
        }
      }
    }

    // a few turns with everybody playing, then a concession ends it
    await playUntil([page], async () => (await turnOf(page)) >= total + 1, 240_000)
    await concede(page)
    await expect(page.getByTestId('game-over')).toContainText('You left on turn', { timeout: 60_000 })
  })
}

test('the lobby offers both kinds of computer, and a duel against Monte Carlo plays on', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('kind'))
  const kinds = page.getByLabel('Kind of computer player')
  await expect(kinds).toBeVisible()
  expect(await kinds.locator('option').allTextContents()).toEqual(['Computer', 'Computer, slow thinker'])
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await kinds.selectOption('COMPUTER_MONTE_CARLO')
  // Monte Carlo plays badly on short think times, so its skill starts at 4
  const skill = page.getByLabel('Computer skill')
  await expect(skill).toHaveValue('4')
  expect(await skill.locator('option').first().textContent()).toBe('4, steady')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await playUntil([page], async () => (await turnOf(page)) >= 4, 240_000)
  await concede(page)
  await expect(page.getByTestId('game-over')).toContainText('You lost', { timeout: 60_000 })
})
