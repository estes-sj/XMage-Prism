import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName } from './helpers'

const DECK = `4 Goblin Instigator
4 Mogg War Marshal
4 Beetleback Chief
4 Siege-Gang Commander
4 Goblin Rabblemaster
40 Mountain`

/** every token in the game updates the page received, as SET:imageNumber by name */
function tokensIn(frames: string[]): string[] {
  const out = new Set<string>()
  const walk = (v: unknown) => {
    if (!v || typeof v !== 'object') return
    const o = v as Record<string, unknown>
    if (o.token === true && typeof o.name === 'string') out.add(`${o.name}|${String(o.setCode)}:${String(o.imageNumber)}`)
    Object.values(o).forEach(walk)
  }
  for (const f of frames) {
    try {
      walk(JSON.parse(f))
    } catch {
      // not JSON
    }
  }
  return [...out]
}

test('the token art picked in the deck editor is the art the game gives your tokens', async ({ page }) => {
  test.setTimeout(600_000)
  page.on('dialog', (d) => void d.accept())
  const frames: string[] = []
  page.on('websocket', (ws) => ws.on('framereceived', (f) => frames.push(String(f.payload))))
  await login(page, uniqueName('tokart'))
  await page.getByTestId('open-editor').click()
  await page.getByRole('button', { name: 'Import' }).click()
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill(DECK)
  await imp.getByRole('button', { name: 'Read it' }).click()
  await imp.getByRole('button', { name: 'Replace deck' }).click()

  // the Tokens panel lists what the cards make
  const tokens = page.getByTestId('deck-tokens')
  await expect(tokens.locator('[data-token="Goblin"]')).toBeVisible()
  await tokens.getByRole('button', { name: 'Pick the art of the Goblin token' }).click()
  const picker = page.getByTestId('token-picker')
  const print = picker.locator('.print').nth(6)
  const chosen = (await print.getAttribute('data-print'))!
  await print.click()
  await expect(picker).toBeHidden()
  await page.getByRole('button', { name: 'Use this deck' }).click()
  const text = await page.locator('textarea').first().inputValue()
  expect(text).toContain(`TOKEN: [${chosen}] Goblin`)

  await newDuel(page)
  await page.getByRole('button', { name: 'Create table' }).click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  // the engine names it "Goblin Token", its token list "Goblin"
  const mine = page.locator('.seat.mine .battlefield .card-tile[data-name^="Goblin Token"], .seat.mine .battlefield .card-tile[data-name="Goblin"]')
  const deadline = Date.now() + 420_000
  while (Date.now() < deadline && !(await mine.count())) {
    try {
      // cast creatures in my own main phase, playStep only plays lands
      const creature = page.locator('.hand .card-tile.hl-playable[data-types~="Creature"]').first()
      const select = await page.locator('.prompt[data-prompt=GAME_SELECT]').isVisible()
      if (select && !(await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').count()) && (await creature.count())) await creature.click()
      else await playStep(page)
    } catch {
      // the board changed under the click
    }
    await page.waitForTimeout(150)
  }
  await expect(mine.first()).toBeVisible()
  // my Goblin tokens carry the chosen printing (the computer's are still picked by the engine)
  const goblins = tokensIn(frames).filter((t) => /^Goblin( Token)?\|/.test(t)).map((t) => t.split('|')[1])
  expect(goblins).toContain(chosen)
  await page.getByTestId('concede').click()
})
