import { type Page } from '@playwright/test'
import { expect, test } from './test'

// The table animations: a cast flies to the stack, and nothing waits on it. The other specs turn animations off.

const fxCount = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { count: number } }).__fx().count)

async function open(page: Page) {
  await page.goto('/#/demo/board?noprompt')
  await page.reload()
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

async function castBolt(page: Page) {
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
}

test('with animations off, events are still worked out but nothing flies', async ({ page }) => {
  await open(page)
  const before = await fxCount(page)
  await castBolt(page)
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
  await expect.poll(() => fxCount(page)).toBeGreaterThan(before)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0)
})

test('a cast flies to the stack, and the prompt can be answered while it flies', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await page.getByTestId('animations').check()
  await page.getByRole('button', { name: 'Slow' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('settings')).toHaveCount(0)

  await castBolt(page)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(1)
  // the real stack item is there and clickable under the flight
  await page.getByTestId('done').click()
  await expect(page.getByTestId('stack-item')).toHaveCount(0)
  await expect(page.locator('.seat.theirs [data-testid=life]')).toHaveText('17')
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
})

test('Settings, Sound: the modern sounds by default, the classic recordings as a choice, and a your-move setting', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await expect(page.getByTestId('sound-pack-modern')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Try it' }).click()
  await page.getByTestId('sound-pack-classic').click()
  await expect(page.getByTestId('sound-pack-classic')).toHaveAttribute('aria-pressed', 'true')
  await page.getByTestId('priority-cue').selectOption('priority')
  await expect(page.getByTestId('priority-cue')).toHaveValue('priority')
})

test('the turn ribbon leaves even when the turn passes again before it is gone', async ({ page }) => {
  await open(page)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await page.getByTestId('animations').check()
  await page.keyboard.press('Escape')
  const pass = () =>
    page.evaluate(() => {
      const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (s: unknown) => void } }).__xmageStore
      const { game } = store.getState()
      const next = game.state.players.find((p: { id: string }) => p.id !== game.state.activePlayerId)
      store.setState({ game: { ...game, state: { ...game.state, turn: game.state.turn + 1, activePlayerId: next.id } } })
    })
  await pass()
  await expect(page.getByTestId('turn-banner')).toBeVisible()
  // the second pass shows no ribbon of its own, as when the table is behind
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await pass()
  await expect(page.getByTestId('turn-banner')).toHaveCount(0)
})

async function motion(page: Page, on: boolean) {
  await page.addInitScript((on) => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: on, animSpeed: 1 } }))
  }, on)
}

test('a bolt floats −3 over the player', async ({ page }) => {
  await motion(page, true)
  await open(page)
  await castBolt(page)
  await page.getByTestId('done').click()
  await expect(page.locator('.fx-layer .fx-float').filter({ hasText: /3/ }).first()).toBeVisible()
  await expect(page.locator('.seat.theirs [data-testid=life]')).toHaveText('17')
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 5_000 })
})

test('when the system asks for reduced motion nothing flies, even with the animations on', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await motion(page, true)
  await open(page)
  await castBolt(page)
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
  await page.waitForTimeout(300)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0)
})

/** what the canvas effects played, with " 3d" on the 3D table */
const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)

/** shows the demo table changed by `change`, as a server update would */
const change = (page: Page, body: string) => page.evaluate((body) => (window as unknown as { __xmageStore: { getState: () => { demoChange: (f: (g: unknown) => void) => void } } }).__xmageStore.getState().demoChange(new Function('g', body) as (g: unknown) => void), body)

const WIPE = 'for (const p of g.players) { const dead = p.battlefield.filter((c) => c.types.includes("Creature")); p.battlefield = p.battlefield.filter((c) => !c.types.includes("Creature")); p.graveyard.push(...dead.filter((c) => !c.token)) }'
// after the wipe no creature is left to copy: the tokens are made from a land
const TOKENS = 'const me = g.players.find((p) => p.you); const model = me.battlefield[0]; for (let i = 0; i < 5; i++) me.battlefield.push({ ...structuredClone(model), id: "token-" + i, name: "Soldier", types: ["Creature"], subtypes: ["Soldier"], power: "1", toughness: "1", token: true })'

for (const view of ['2d', '3d'] as const) {
  test(`a board wipe plays as one wave, and a swarm of tokens rises from runes (${view})`, async ({ page }) => {
    await motion(page, true)
    if (view === '3d') {
      await page.addInitScript(() => {
        localStorage.setItem('xmage.force3d', '1')
        const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
        localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, view: '3d' } }))
      })
    }
    if (view === '2d') await open(page)
    else {
      await page.goto('/#/demo/board?noprompt')
      await page.reload()
      await expect(page.getByTestId('table3d').locator('canvas')).toBeVisible({ timeout: 30_000 })
      // the table's cards are drawn and can be found on screen
      await expect.poll(() => page.evaluate(() => !!(window as unknown as { __table3d?: { screenOf: (n: string) => unknown } }).__table3d?.screenOf('table:middle'))).toBe(true)
    }
    const tag = view === '3d' ? ' 3d' : ''
    await change(page, WIPE)
    await expect.poll(() => played(page)).toContainEqual(expect.stringMatching(new RegExp(`^wipe \\d+${tag}$`)))
    // one wave, not a card at a time
    expect((await played(page)).filter((p) => p.startsWith('leave'))).toEqual([])
    await change(page, TOKENS)
    await expect.poll(() => played(page)).toContain(`tokens 5${tag}`)
  })
}
