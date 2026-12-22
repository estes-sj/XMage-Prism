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
  await page.getByTestId('sealed-play').click()
  await expect(page.locator('.game')).toBeVisible({ timeout: 30_000 })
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
})
