import { expect, test } from './test'
import { atMyAttack, cheatsEnabled, count, myCard, passUntil, payAndResolve, prompt, seed, snapshot } from './cheats'

// 0.8 features in real games on the test-mode dev stack: the find box of a long list, the exiled-with chip, the combat
// summary, who the game waits for, Z on a double-faced card and the Commander tab.
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
})

test('a library search has a find box for name, type and rules text', async ({ page }) => {
  await seed(page, 'library')
  await myCard(page, 'hand', 'Demonic Tutor').click()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible()))
  const list = page.getByTestId('card-list-dialog')
  const all = await list.locator('.ask-ctl .card-tile').count()
  expect(all).toBeGreaterThan(8)
  const find = list.getByTestId('card-list-find')
  await find.fill('Mountain')
  await expect.poll(() => list.locator('.ask-ctl .card-tile').count()).toBeLessThan(all)
  const names = await list.locator('.ask-ctl .card-tile').evaluateAll((els) => els.map((e) => e.getAttribute('data-name')))
  expect(names.every((n) => n === 'Mountain')).toBe(true)
  // a type and a rules word find cards too
  await find.fill('instant')
  await expect.poll(() => list.locator('.ask-ctl .card-tile').count()).toBeGreaterThan(0)
  await find.fill('damage')
  await expect.poll(() => list.locator('.ask-ctl .card-tile').count()).toBeGreaterThan(0)
  await find.fill('')
  await expect(list.locator('.ask-ctl .card-tile')).toHaveCount(all)
})

test('a permanent with a card exiled with it shows a chip, and a click shows the card', async ({ page }) => {
  await seed(page, 'exiled-with')
  await myCard(page, 'battlefield', 'Ghost Vacuum').click()
  const abilities = page.getByTestId('ability-dialog')
  await expect(abilities).toBeVisible()
  await abilities.locator('.choice-list button', { hasText: /Exile target card/ }).first().click()
  await prompt(page, 'GAME_TARGET')
  // a graveyard target opens that graveyard with the cards that can be picked lit
  await page.getByTestId('zone-viewer').locator('.card-tile.hl-target[data-name="Grizzly Bears"]').first().click()
  await payAndResolve(page, async () => (await count(page, false, 'exile', 'Grizzly Bears')) === 1)
  const chip = myCard(page, 'battlefield', 'Ghost Vacuum').locator('.exiled-chip')
  await expect(chip).toContainText('1')
  await chip.click()
  await expect(page.getByTestId('zone-viewer').locator('.card-tile[data-name="Grizzly Bears"]')).toBeVisible()
})

test('the cards Valgavoth exiled open from the permanent', async ({ page }) => {
  await seed(page, 'exiled-valgavoth')
  await myCard(page, 'hand', 'Lightning Bolt').dispatchEvent('click')
  await prompt(page, 'GAME_TARGET')
  await page.locator('.seat.theirs .battlefield .card-tile[data-name="Grizzly Bears"]').first().dispatchEvent('click')
  await payAndResolve(page, async () => (await count(page, false, 'exile', 'Grizzly Bears')) === 1)
  // the window that opened by itself is closed; the card still leads to them
  await page.getByTestId('info-window').getByRole('button', { name: 'Close' }).click()
  await myCard(page, 'battlefield', 'Valgavoth, Terror Eater').locator('.exiled-chip').click()
  await expect(page.getByTestId('zone-viewer').locator('.card-tile[data-name="Grizzly Bears"]')).toBeVisible()
})

test('after combat damage a summary says who hit whom', async ({ page }) => {
  await seed(page, 'combat')
  let summary = ''
  await passUntil(page, async () => {
    if (await page.getByTestId('combat-summary').isVisible()) summary = (await page.getByTestId('combat-summary').textContent()) ?? ''
    return !!summary
  }, 240_000)
  expect(summary).toMatch(/Grizzly Bears|Lightning Elemental/)
})

test('Z on a double-faced card shows both faces', async ({ page }) => {
  await seed(page, 'transform')
  const jace = myCard(page, 'battlefield', "Jace, Vryn's Prodigy")
  await jace.hover()
  await page.keyboard.down('z')
  await expect(page.getByTestId('zoom')).toBeVisible()
  await expect(page.getByTestId('zoom-other-face')).toBeVisible()
  await page.keyboard.up('z')
})

test('a Commander game has a Commander tab with each commander', async ({ page }) => {
  await seed(page, 'commander-tax', true)
  await page.getByRole('tab', { name: 'Damage' }).click()
  await expect(page.getByTestId('commander-damage')).toBeVisible()
})

test('with movement on, a board wipe sends the creatures burning to the graveyard and the game goes on', async ({ page }) => {
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, animSpeed: 1 } }))
  })
  await seed(page, 'wrath')
  await myCard(page, 'hand', 'Wrath of God').click()
  // three dying fly to the graveyard one by one; four or more (a creature the computer played first) burn in one wave on the canvas
  const burnt = async () => (await page.locator('.fx-layer .fx-card').count()) > 0 || (await page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played.some((b) => b.startsWith('wipe '))))
  let embers = false
  await payAndResolve(page, async () => {
    if (!embers && (await burnt())) embers = true
    return (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0
  }, 60_000)
  await expect.poll(async () => embers || (await burnt()), { timeout: 5_000 }).toBe(true)
  await expect(page.locator('.fx-layer .fx-card')).toHaveCount(0, { timeout: 10_000 })
  expect(await count(page, false, 'graveyard', 'Grizzly Bears')).toBe(2)
})

test('an attacker dragged onto the opponent attacks them', async ({ page }) => {
  await seed(page, 'combat')
  await passUntil(page, () => atMyAttack(page), 120_000)
  await myCard(page, 'battlefield', 'Lightning Elemental').dragTo(page.locator('.seat.theirs [data-testid=player-panel]'))
  await expect.poll(() => page.evaluate(() => {
    const st = (globalThis as any).__xmageStore.getState().game.state
    const id = st.players.find((p: any) => p.you).battlefield.find((c: any) => c.name === 'Lightning Elemental')?.id
    return (st.combat ?? []).some((g: any) => (g.attackers ?? []).includes(id))
  }), { timeout: 10_000 }).toBe(true)
})

test('a computer with two creatures that untap each other ends its turn', async ({ page }) => {
  await seed(page, 'untap-loop')
  const turn = () => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.turn as number)
  const start = await turn()
  // before the fix the computer kept untapping one Seeker of Skybreak with the other and its turn never ended
  await passUntil(page, async () => (await turn()) >= start + 2, 180_000)
})
