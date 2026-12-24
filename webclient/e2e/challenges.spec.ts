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
