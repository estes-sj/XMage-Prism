import { expect, test } from '@playwright/test'
import { login, playUntil, uniqueName } from './helpers'

test('play a duel against the computer and concede', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('solo'))

  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Create table' }).click()
  await page.getByRole('button', { name: 'Start' }).click({ timeout: 30_000 })
  await expect(page.locator('.board')).toBeVisible({ timeout: 30_000 })

  // play until the game has gone a couple of turns and we hold a land on the battlefield
  await playUntil(
    [page],
    async () => {
      const turn = Number(((await page.locator('.turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)
      return turn >= 2 && (await page.locator('.seat.mine .battlefield .card[data-types~="Land"]').count()) > 0
    },
    90_000,
  )

  await page.getByRole('button', { name: 'Concede' }).click()
  await expect(page.locator('.overlay')).toContainText('You lost', { timeout: 30_000 })
  await page.getByRole('button', { name: 'Back to the lobby' }).click()
  await expect(page.getByRole('heading', { name: 'Tables' })).toBeVisible()
})
