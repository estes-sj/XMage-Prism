import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName } from './helpers'

test('the default table is a commander duel with a free mulligan and a 120 minute clock against a precon of my deck’s bracket, and it starts by itself', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('cmdr'))
  await expect(page.getByLabel('Game type')).toHaveValue('Commander Two Player Duel')
  await expect(page.getByLabel('Deck rules')).toHaveValue('Variant Magic - Commander')
  await expect(page.getByLabel('The computer plays')).toHaveValue('precon')
  await expect(page.getByLabel('Computer bracket')).toHaveValue('-1')
  await expect(page.getByTestId('table-options').locator('label', { hasText: 'Time limit' }).locator('select')).toHaveValue('MIN_120')
  await expect(page.getByTestId('table-options').getByLabel('Free mulligans')).toHaveValue('1')
  await expect(page.getByRole('button', { name: 'Commander Duel', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  await expect(page.locator('.seat.theirs')).toHaveCount(1)
})

test('a deck that breaks the rules is explained before the table is made', async ({ page }) => {
  await login(page, uniqueName('bad'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('deck-confirm-verdict')).toContainText('Not valid for Commander')
  await expect(page.getByTestId('deck-confirm-play')).toBeDisabled()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByTestId('board')).toHaveCount(0)
})

test('a deck that does not fit can be swapped for one that does, and the game starts', async ({ page }) => {
  await login(page, uniqueName('ask'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByTestId('create-table').click()
  const dialog = page.getByTestId('deck-confirm')
  await expect(dialog).toContainText('Mono red burn (60)')
  await dialog.getByLabel('Play another deck').selectOption({ label: 'Krenko goblins (Commander)' })
  await expect(dialog).toContainText('Commander: Krenko, Mob Boss')
  await expect(page.getByTestId('deck-confirm-verdict')).toContainText('Valid for Commander')
  await page.getByTestId('deck-confirm-play').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
})

test('the deck rules on offer fit the kind of game', async ({ page }) => {
  await login(page, uniqueName('mix'))
  const rules = page.getByLabel('Deck rules')
  await expect(rules).toHaveValue('Variant Magic - Commander')
  await expect(rules.locator('option[value="Constructed - Freeform"]')).toHaveCount(0)
  await page.getByLabel('Game type').selectOption('Two Player Duel')
  await expect(rules.locator('option[value="Constructed - Freeform"]')).toBeAttached()
  await expect(rules.locator('option[value="Variant Magic - Commander"]')).toHaveCount(0)
  await expect(page.getByTestId('mismatch')).toHaveCount(0)
})

test('a player who sits in the lobby for four minutes can still create a table', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('idle'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.waitForTimeout(240_000)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
})

test('the prompt bar and its first button stay put from prompt to prompt, and opponents sit side by side', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('shape'))
  await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await page.getByRole('button', { name: 'Commander Free For All', exact: true }).click()
  await page.getByLabel('Opponents', { exact: true }).selectOption('c2')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  await expect(page.locator('.seat.theirs')).toHaveCount(2)
  const xs = await page.locator('.seat.theirs').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)))
  expect(new Set(xs).size).toBe(2)
  // record the boxes on every frame while the game plays on. The question who starts has no button but Undo, so it is not a frame
  await page.evaluate(() => {
    const w = window as unknown as { __boxes: string[] }
    w.__boxes = []
    const tick = () => {
      const bar = document.querySelector('.prompt')?.getBoundingClientRect()
      const btn = document.querySelector('.prompt .prompt-buttons button:not([data-testid=undo])')?.getBoundingClientRect()
      if (bar && btn) w.__boxes.push([bar.x, bar.y, bar.width, bar.height, btn.x, btn.y].map(Math.round).join(','))
      requestAnimationFrame(tick)
    }
    tick()
  })
  for (let i = 0; i < 12; i++) {
    await playStep(page)
    await page.waitForTimeout(400)
  }
  const boxes = await page.evaluate(() => (window as unknown as { __boxes: string[] }).__boxes)
  expect(boxes.length).toBeGreaterThan(20)
  expect([...new Set(boxes)]).toHaveLength(1)
})

test('a table for people opens once, and a player whose deck does not fit can generate one there and join', async ({ browser }) => {
  const [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()))
  const owner = uniqueName('one')
  await login(a, owner)
  await a.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  await a.getByLabel('Opponents', { exact: true }).selectOption('h1')
  await a.getByTestId('create-table').dblclick()
  await expect(a.getByTestId('waiting-card')).toBeVisible({ timeout: 30_000 })
  await expect(a.getByTestId('create-table')).toBeDisabled()
  await expect(a.getByTestId('create-table')).toContainText('Your table is already open')

  await login(b, uniqueName('gen'))
  await b.getByRole('button', { name: /Load: Mono red/ }).click()
  await b.getByTestId('nav-tables').click()
  const row = b.getByTestId('table-row').filter({ hasText: owner })
  await expect(row).toHaveCount(1, { timeout: 30_000 })
  await row.getByRole('button', { name: 'Join' }).click()
  const dialog = b.getByTestId('deck-confirm')
  await expect(b.getByTestId('deck-confirm-verdict')).toContainText('Not valid for Commander')
  if (process.env.SHOTS) await b.screenshot({ path: `${process.env.SHOTS}/before.png` })
  // Cancel gives back the deck you came with
  const loaded = () => b.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => { deckText: string } } }).__xmageStore.getState().deckText)
  const mine = await loaded()
  await dialog.getByRole('button', { name: 'Generate a deck' }).click()
  await expect(b.getByTestId('deck-confirm-verdict')).toContainText('Valid for Commander', { timeout: 60_000 })
  expect(await loaded()).not.toBe(mine)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  expect(await loaded()).toBe(mine)
  await row.getByRole('button', { name: 'Join' }).click()
  await expect(b.getByTestId('deck-confirm-verdict')).toContainText('Not valid for Commander')
  await dialog.getByRole('button', { name: 'Generate a deck' }).click()
  await expect(b.getByTestId('deck-confirm-verdict')).toContainText('Valid for Commander', { timeout: 60_000 })
  await expect(dialog).toContainText('Generated Commander')
  if (process.env.SHOTS) await b.screenshot({ path: `${process.env.SHOTS}/after.png` })
  await b.getByTestId('deck-confirm-play').click()
  await expect(a.getByTestId('waiting-card')).toContainText('Ready to start', { timeout: 30_000 })
})
