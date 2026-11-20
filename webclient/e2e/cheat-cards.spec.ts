import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheat, cheatsEnabled, snapshot, startCheatGame } from './cheats'

// Real cards with special rules, one prompt shape each, seeded from the groups in docker/dev/init.txt and played
// through the UI. The engine's rules are tested upstream; these check that the browser shows each prompt and sends
// the right answer.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
// a click that cannot happen fails the scenario instead of waiting for the whole test timeout
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const BASIC: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' }

type Zone = 'battlefield' | 'graveyard' | 'exile' | 'command' | 'hand'

/** Names of the cards in one of my zones, or the opponent's. */
function names(page: Page, mine: boolean, zone: Zone): Promise<string[]> {
  return page.evaluate(
    ([mine, zone]) => {
      const state = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.state
      if (!state) return []
      if (zone === 'hand') return mine ? state.hand.map((c: { name: string }) => c.name) : []
      const p = state.players.find((x: { you: boolean }) => x.you === mine)
      return (p?.[zone] ?? []).map((c: { name: string }) => c.name)
    },
    [mine, zone] as const,
  )
}

const count = async (page: Page, mine: boolean, zone: Zone, name: string) => (await names(page, mine, zone)).filter((n) => n === name).length

/** A card of mine on the battlefield or in hand, by name. */
const myCard = (page: Page, where: 'hand' | 'battlefield', name: string) =>
  (where === 'hand' ? page.locator('.hand') : page.locator('.seat.mine .battlefield')).locator(`.card-tile[data-name="${name}"]`).first()
const theirCard = (page: Page, name: string) => page.locator(`.seat.theirs .battlefield .card-tile[data-name="${name}"]`).first()

/** Pays every mana prompt by clicking my highlighted lands, and passes priority while the stack resolves. */
async function payAndResolve(page: Page, until: () => Promise<boolean>, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs
  const tried = new Set<string>()
  while (Date.now() < deadline) {
    if (await until()) return
    const s = await snapshot(page)
    if (s.type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible())) {
      // a card from a list (a library search): the next one that can be picked, then Done
      const list = page.getByTestId('card-list-dialog')
      const next = list.locator('.card-tile.hl-target').first()
      if (await next.count()) await next.click().catch(() => undefined)
      else await list.getByRole('button', { name: 'Done', exact: true }).click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && /selected [1-9]/.test(s.message)) {
      // "any number of targets" waits for Done once the wanted ones are picked
      await page.getByTestId('done').click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && (await page.getByTestId('zone-viewer').locator('.card-tile.hl-target').count())) {
      // a target in a graveyard or exile: the zone opens by itself
      await page.getByTestId('zone-viewer').locator('.card-tile.hl-target').first().click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && (await page.locator('.seat.theirs .battlefield .card-tile.hl-target').count())) {
      // a target the scenario did not name: the opponent's first creature
      await page.locator('.seat.theirs .battlefield .card-tile.hl-target').first().click().catch(() => undefined)
    } else if (s.type === 'GAME_PLAY_MANA') {
      // the engine offers every untapped land, also those of the wrong colour: take a basic of a colour still owed first
      const lands = await page
        .locator('.seat.mine .battlefield .card-tile.hl-pay')
        .evaluateAll((els) => els.map((e) => ({ id: (e as HTMLElement).dataset.cardId ?? '', name: (e as HTMLElement).dataset.name ?? '' })))
      const owed = [...(s.message.match(/^Pay\s*((?:\{[^}]+\})+)/)?.[1] ?? '').matchAll(/\{([WUBRG])\}/g)].map((m) => BASIC[m[1]])
      const ids = lands.map((l) => l.id)
      const next = lands.find((l) => owed.includes(l.name) && !tried.has(l.id))?.id ?? (owed.length ? undefined : ids.find((id) => !tried.has(id))) ?? ids.find((id) => !tried.has(id)) ?? ids[0]
      if (next) {
        if (tried.size >= ids.length) tried.clear()
        tried.add(next)
        // lands in a pile overlap, a click at the card's place would hit the one on top: send the click to this card
        await page.locator(`.seat.mine .battlefield [data-card-id="${next}"]`).dispatchEvent('click').catch(() => undefined)
      }
    } else if (s.type === 'GAME_SELECT' && s.mine) {
      const stack = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.state?.stack.length ?? 0)
      if (stack > 0) await page.getByTestId('done').click().catch(() => undefined)
    }
    await page.waitForTimeout(300)
  }
  const s = await snapshot(page)
  await page.screenshot({ path: test.info().outputPath('stalled.png') })
  throw new Error(`the spell never finished, the prompt is ${s.type}: ${s.message}`)
}

async function prompt(page: Page, type: string, timeout = 15_000) {
  await expect.poll(async () => (await snapshot(page)).type, { timeout }).toBe(type)
  return snapshot(page)
}

async function seed(page: Page, group: string, commander = false) {
  await startCheatGame(page, commander ? 'Krenko goblins' : 'Mono red', commander)
  await cheat(page, group)
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 30_000 }).toBe('GAME_SELECT')
}

test('X spell: Fireball asks for X, then a target, and deals X damage', async ({ page }) => {
  await seed(page, 'x-spell')
  await myCard(page, 'hand', 'Fireball').click()
  // the engine may ask for the target first or for X first
  for (let i = 0; i < 4; i++) {
    const s = await snapshot(page)
    if (s.type === 'GAME_PLAY_XMANA' || s.type === 'GAME_GET_AMOUNT') {
      const dialog = page.getByTestId('amount-dialog')
      await dialog.locator('input').fill('2')
      await dialog.getByRole('button', { name: 'OK' }).click()
    } else if (s.type === 'GAME_TARGET') {
      await theirCard(page, 'Grizzly Bears').click()
    } else if (s.type === 'GAME_PLAY_MANA') break
    await page.waitForTimeout(500)
  }
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 1)
  expect(await count(page, true, 'graveyard', 'Fireball')).toBe(1)
})

test("modal spell: Kolaghan's Command lets me choose two modes", async ({ page }) => {
  await seed(page, 'modal')
  await myCard(page, 'hand', "Kolaghan's Command").click()
  const chosen: string[] = []
  for (let i = 0; i < 8 && chosen.length < 2; i++) {
    const s = await snapshot(page)
    if (s.type === 'GAME_CHOOSE_MODE' || s.type === 'GAME_CHOOSE_CHOICE' || s.type === 'GAME_CHOOSE_ABILITY') {
      const dialog = page.getByTestId(s.type === 'GAME_CHOOSE_ABILITY' ? 'ability-dialog' : 'choice-dialog')
      const mode = s.type === 'GAME_CHOOSE_ABILITY' ? /Return target creature card/ : /Return target creature card|deals 2 damage/
      const pick = dialog.locator('.choice-list button', { hasText: chosen.length === 0 ? /Return target creature card/ : /2 damage/ }).first()
      await expect(pick.or(dialog.locator('.choice-list button').filter({ hasText: mode }).first())).toBeVisible()
      await pick.click()
      chosen.push(s.type)
    }
    await page.waitForTimeout(500)
  }
  expect(chosen.length).toBe(2)
  // targets: the bears in my graveyard, which opens by itself, then the opponent's bears
  await expect(page.getByTestId('zone-viewer').locator('.card-tile.hl-target')).toHaveCount(1, { timeout: 15_000 })
  await expect(page.locator('.seat.mine [data-testid=graveyard-chip]')).toHaveClass(/pick/)
  await page.getByTestId('zone-viewer').locator('.card-tile.hl-target').click()
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').click()
  await payAndResolve(page, async () => (await count(page, true, 'hand', 'Grizzly Bears')) === 1 && (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0)
})

test('split card and adventure: each half can be chosen', async ({ page }) => {
  await seed(page, 'split-adventure')
  // Fire // Ice: choose Fire, two damage to one bear
  await myCard(page, 'hand', 'Fire // Ice').click()
  const abilities = page.getByTestId('ability-dialog')
  await expect(abilities).toBeVisible()
  await expect(abilities).toContainText('Ice')
  await abilities.locator('.choice-list button', { hasText: /Fire/ }).first().click()
  const s = await snapshot(page)
  if (s.type === 'GAME_GET_MULTI_AMOUNT') {
    await page.getByTestId('multi-amount-dialog').getByRole('button', { name: 'OK' }).click()
  }
  for (let i = 0; i < 4 && (await snapshot(page)).type === 'GAME_TARGET'; i++) {
    await theirCard(page, 'Grizzly Bears').click()
    await page.waitForTimeout(400)
    if ((await snapshot(page)).type === 'GAME_TARGET') await page.getByTestId('done').click().catch(() => undefined)
    await page.waitForTimeout(400)
  }
  if ((await snapshot(page)).type === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByRole('button', { name: 'OK' }).click()
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) <= 1)

  // Bonecrusher Giant: cast the adventure, Stomp, at the other bear
  await myCard(page, 'hand', 'Bonecrusher Giant').click()
  await expect(abilities).toBeVisible()
  await abilities.locator('.choice-list button', { hasText: /Stomp/ }).first().click()
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').click()
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0)
  // the giant waits in exile, on an adventure
  expect(await count(page, true, 'exile', 'Bonecrusher Giant')).toBe(1)
})

test('kicker asks a yes or no question, and divided damage asks how to split it', async ({ page }) => {
  await seed(page, 'kicker-divided')
  await myCard(page, 'hand', 'Burst Lightning').click()
  await prompt(page, 'GAME_ASK')
  await expect(page.locator('.prompt[data-prompt]')).toContainText(/kick/i)
  await page.getByTestId('ask-right').click() // not kicked
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').click()
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 1)

  // Forked Bolt with one target left: all two damage go to it
  await myCard(page, 'hand', 'Forked Bolt').click()
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').click()
  for (let i = 0; i < 4; i++) {
    const t = (await snapshot(page)).type
    if (t === 'GAME_TARGET') await page.getByTestId('done').click().catch(() => undefined)
    else if (t === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByRole('button', { name: 'OK' }).click()
    else break
    await page.waitForTimeout(400)
  }
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0)
})

test('piles: Fact or Fiction shows both piles to the player who chooses', async ({ page }) => {
  await seed(page, 'pile')
  await myCard(page, 'hand', 'Fact or Fiction').click()
  // the computer splits the cards, then I pick
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_CHOOSE_PILE', 60_000)
  const piles = page.getByTestId('pile-dialog')
  await expect(piles).toBeVisible()
  const total = await piles.locator('.card-tile').count()
  expect(total).toBe(5)
  const hand = (await names(page, true, 'hand')).length
  const first = await piles.locator('section').first().locator('.card-tile').count()
  await piles.getByRole('button', { name: 'Take pile 1' }).click()
  await expect.poll(async () => (await names(page, true, 'hand')).length).toBe(hand + first)
})

test('library: scry, and searching for basic lands', async ({ page }) => {
  await seed(page, 'library')
  await myCard(page, 'hand', 'Opt').click()
  await payAndResolve(page, async () => {
    const t = (await snapshot(page)).type
    return t === 'GAME_TARGET' || t === 'GAME_CHOOSE_CHOICE' || t === 'GAME_ASK'
  })
  // scry 1: put it on the bottom or keep it
  const s = await snapshot(page)
  if (s.type === 'GAME_TARGET') {
    const list = page.getByTestId('card-list-dialog')
    await expect(list.locator('.card-tile')).toHaveCount(1)
    await list.getByRole('button', { name: /Done|OK/ }).first().click().catch(async () => page.getByTestId('done').click())
  } else if (s.type === 'GAME_ASK') {
    await page.getByTestId('ask-right').click()
  }
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Opt')) === 1)

  await myCard(page, 'hand', 'Cultivate').click()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET')
  const list = page.getByTestId('card-list-dialog')
  await expect(list).toBeVisible()
  for (let i = 0; i < 6; i++) {
    const t = await snapshot(page)
    if (t.type !== 'GAME_TARGET') break
    if (await list.isVisible()) {
      const card = list.locator('.card-tile').first()
      if (await card.count()) await card.click()
      else await page.getByTestId('done').click()
    }
    await page.waitForTimeout(500)
  }
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Cultivate')) === 1)
})

test('two triggers at once ask for their order when automatic ordering is off', async ({ page }) => {
  await seed(page, 'triggers')
  // the engine orders triggers with the same text itself by default: switch that off in the settings
  await page.getByTestId('settings-button').click() // opens on the game tab
  await page.getByLabel(/Order simultaneous triggers automatically/).uncheck()
  await page.keyboard.press('Escape')
  const life = async () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: { you: boolean }) => p.you).life)
  await myCard(page, 'hand', 'Grizzly Bears').click()
  const before = await life()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible()))
  const list = page.getByTestId('card-list-dialog')
  await expect(list.locator('.card-tile')).toHaveCount(2)
  await list.locator('.card-tile').first().click()
  await payAndResolve(page, async () => (await life()) === before + 2)
})

test('abilities: a tapped ability aims at a creature, hexproof is never offered, and an enters trigger returns a permanent', async ({ page }) => {
  await seed(page, 'abilities')
  await myCard(page, 'battlefield', 'Prodigal Sorcerer').click()
  // the engine may first ask which of the card's abilities to use
  await expect.poll(async () => (await snapshot(page)).type).toMatch(/GAME_TARGET|GAME_CHOOSE_ABILITY/)
  if ((await snapshot(page)).type === 'GAME_CHOOSE_ABILITY') {
    await page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: /damage/ }).first().click()
  }
  await prompt(page, 'GAME_TARGET')
  await expect(theirCard(page, 'Grizzly Bears')).toHaveClass(/hl-target/)
  await expect(theirCard(page, 'Troll Ascetic')).not.toHaveClass(/hl-target/)
  await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
  await payAndResolve(page, async () => (await page.locator('.seat.theirs .player-panel').textContent())?.includes('19') ?? false)

  await myCard(page, 'hand', 'Shock').click()
  await prompt(page, 'GAME_TARGET')
  await expect(theirCard(page, 'Troll Ascetic')).not.toHaveClass(/hl-target/)
  await theirCard(page, 'Grizzly Bears').click()
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0)

  await myCard(page, 'hand', 'Kor Skyfisher').click()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET')
  // lands lie in a pile, so send the click to the card itself
  await page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name="Plains"]').first().dispatchEvent('click')
  await payAndResolve(page, async () => (await count(page, true, 'hand', 'Plains')) === 1)
})

test('commander tax: a commander that went back to the command zone costs two more', async ({ page }) => {
  await seed(page, 'commander-tax', true)
  const lion = page.locator('.seat.mine .command-zone .card-tile[data-name="Silvercoat Lion"]')
  await expect(lion).toBeVisible()
  await lion.click()
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Silvercoat Lion')) === 1)
  // Shock it; the engine asks whether it goes to the command zone
  await myCard(page, 'hand', 'Shock').click()
  await prompt(page, 'GAME_TARGET')
  await myCard(page, 'battlefield', 'Silvercoat Lion').click()
  await payAndResolve(page, async () => {
    const t = await snapshot(page)
    if (t.type === 'GAME_ASK') await page.getByTestId('ask-left').click()
    return (await count(page, true, 'command', 'Silvercoat Lion')) === 1
  })
  await expect(page.locator('.seat.mine .cmdr-tax', { hasText: 'tax 2' })).toBeVisible()
  // the second cast needs four mana: two for the lion and two of tax
  const untapped = await page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]:not(.tapped)').count()
  await lion.click()
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Silvercoat Lion')) === 1)
  const left = await page.locator('.seat.mine .battlefield .card-tile[data-types~="Land"]:not(.tapped)').count()
  expect(untapped - left).toBe(4)
})

test('morph: a creature can be cast face down and shows as a face-down card', async ({ page }) => {
  await seed(page, 'morph')
  await myCard(page, 'hand', 'Ainok Tracker').click()
  const abilities = page.getByTestId('ability-dialog')
  await expect(abilities).toBeVisible()
  await abilities.locator('.choice-list button', { hasText: /face down|morph/i }).first().click()
  const faceDown = () =>
    page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: { you: boolean }) => p.you).battlefield.filter((c: { faceDown: boolean }) => c.faceDown).length)
  await payAndResolve(page, async () => (await faceDown()) === 1)
  // a face-down card has no name to show, the tile says what it is instead
  await expect(page.locator('.seat.mine .battlefield .card-tile:not([data-name])')).toHaveCount(1)
})
