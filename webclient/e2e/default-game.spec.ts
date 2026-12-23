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
