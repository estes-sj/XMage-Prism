import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { takeCard, endList, orderAll } from './helpers'
import { cheatsEnabled, count, myCard, names, passUntil, payAndResolve, permanent, prompt, seed, snapshot, storeCall, theirCard } from './cheats'

// Real cards with special rules, one prompt shape each, seeded from the groups in docker/dev/init.txt and played
// through the UI. The engine's rules are tested upstream; these check that the browser shows each prompt and sends
// the right answer.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
// a click that cannot happen fails the scenario instead of waiting for the whole test timeout
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

test('X spell: Fireball asks for X, then a target, and deals X damage', async ({ page }) => {
  await seed(page, 'x-spell')
  const fx = () => page.evaluate(() => (window as unknown as { __fx: () => { count: number } }).__fx().count)
  const fxBefore = await fx()
  await myCard(page, 'hand', 'Fireball').click()
  // the engine may ask for the target first or for X first
  for (let i = 0; i < 4; i++) {
    const s = await snapshot(page)
    if (s.type === 'GAME_PLAY_XMANA' || s.type === 'GAME_GET_AMOUNT') {
      const dialog = page.getByTestId('amount-dialog')
      await dialog.locator('input[type=number]').fill('2')
      await dialog.getByTestId('ask-go').click()
    } else if (s.type === 'GAME_TARGET') {
      await theirCard(page, 'Grizzly Bears').click()
    } else if (s.type === 'GAME_PLAY_MANA') break
    await page.waitForTimeout(500)
  }
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 1)
  expect(await count(page, true, 'graveyard', 'Fireball')).toBe(1)
  // the cast and the bears leaving the battlefield were seen as table events for the animations
  expect(await fx()).toBeGreaterThan(fxBefore + 1)
})

test("modal spell: Kolaghan's Command lets me choose two modes", async ({ page }) => {
  await seed(page, 'modal')
  await myCard(page, 'hand', "Kolaghan's Command").click()
  const dialog = page.getByTestId('ability-dialog')
  await expect(dialog).toBeVisible({ timeout: 15_000 })
  await expect(page.getByTestId('ask-go')).toBeDisabled()
  await dialog.locator('.ask-rows button', { hasText: /Return target creature card/ }).click()
  await expect(page.getByTestId('ask-go')).toHaveText('Choose one more')
  await dialog.locator('.ask-rows button', { hasText: /2 damage/ }).click()
  await page.getByTestId('ask-go').click()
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
    await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click()
  }
  for (let i = 0; i < 4 && (await snapshot(page)).type === 'GAME_TARGET'; i++) {
    await theirCard(page, 'Grizzly Bears').click()
    await page.waitForTimeout(400)
    if ((await snapshot(page)).type === 'GAME_TARGET') await page.getByTestId('done').click().catch(() => undefined)
    await page.waitForTimeout(400)
  }
  if ((await snapshot(page)).type === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click()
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
    else if (t === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click()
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
  const total = await piles.locator('.ask-ctl .card-tile').count()
  expect(total).toBe(5)
  const hand = (await names(page, true, 'hand')).length
  const first = await piles.locator('.ask-piles > button').first().locator('.card-tile').count()
  await piles.locator('.ask-piles > button').first().click()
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
    await expect(list.locator('.ask-ctl .card-tile')).toHaveCount(1)
    await endList(page)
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
      const card = list.locator('.ask-ctl .card-tile').first()
      if (await card.count()) await card.click()
      else await page.getByTestId('done').click()
    }
    await page.waitForTimeout(500)
  }
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Cultivate')) === 1)
})

test('a library search sorts by card type, with the cards that may be picked on top', async ({ page }) => {
  await seed(page, 'library')
  const list = page.getByTestId('card-list-dialog')
  const types = () => list.locator('.ask-ctl .card-tile').evaluateAll((all) => all.map((t) => (t as HTMLElement).dataset.types ?? ''))
  await myCard(page, 'hand', 'Demonic Tutor').click()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET' && (await list.isVisible()))
  await page.getByTestId('card-list-sort').selectOption('type')
  const rank = (t: string) => (/Land/.test(t) ? 2 : /Creature/.test(t) ? 0 : 1)
  const sorted = (await types()).map(rank)
  expect(new Set(sorted).size, 'creatures, spells and lands').toBe(3)
  expect(sorted).toEqual([...sorted].sort((a, b) => a - b))
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/pick.png` })
  await takeCard(list.locator('.ask-ctl .card-tile').first())
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Demonic Tutor')) === 1)
  // Cultivate takes basic lands: on top, though lands come last by type; the order chosen before is kept
  await myCard(page, 'hand', 'Cultivate').click()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET' && (await list.isVisible()))
  await expect(page.getByTestId('card-list-sort')).toHaveValue('type')
  expect((await types()).every((t) => t.includes('Land')), 'only what may be taken').toBe(true)
  await page.getByTestId('ask-rest').click()
  const next = await types()
  expect(next[0]).toContain('Land')
  expect(next.at(-1)).not.toContain('Land')
})

test('two triggers at once ask for their order when automatic ordering is off', async ({ page }) => {
  await seed(page, 'triggers')
  // the engine orders triggers with the same text itself by default: switch that off in the settings
  await page.getByTestId('settings-button').click()
  await page.getByTestId('settings').getByRole('button', { name: 'Game', exact: true }).click()
  await page.getByLabel(/Order simultaneous triggers automatically/).uncheck()
  await page.keyboard.press('Escape')
  const life = async () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: { you: boolean }) => p.you).life)
  await myCard(page, 'hand', 'Grizzly Bears').click()
  const before = await life()
  await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible()))
  const list = page.getByTestId('card-list-dialog')
  await expect(list.getByTestId('order-first').getByRole('button')).toHaveCount(2)
  await orderAll(page)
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
  await expect(page.locator('.seat.mine .cmdr-tax'), 'nothing to say before the first cast').toHaveCount(0)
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
  expect((await page.locator('.seat.mine .cmdr-tax').boundingBox())!.height, 'one line').toBeLessThan(22)
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tax.png` })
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

test('two triggers with long rules show their whole text when choosing which goes first', async ({ page }) => {
  await seed(page, 'long-triggers')
  await myCard(page, 'hand', 'Opt').click()
  const dialog = page.getByTestId('card-list-dialog')
  await payAndResolve(page, async () => (await dialog.isVisible()) && /happens first/i.test((await dialog.textContent()) ?? ''))
  await expect(dialog).toContainText('Hraesvelgr of the First Brood')
  await expect(dialog).toContainText('Eris, Roar of the Storm')
  await page.getByTestId('order-steps').click()
  await page.waitForTimeout(500)
  const cut = await dialog.locator('.ability-text').evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).length)
  expect(cut).toBe(0)
  await dialog.screenshot({ path: test.info().outputPath('long-triggers.png') })
})

test('a creature made unblockable by another card says so on its tile and in its details', async ({ page }) => {
  await seed(page, 'long-triggers')
  await myCard(page, 'hand', 'Opt').click()
  const restricted = async () => ((await permanent(page, true, 'Eris, Roar of the Storm'))?.permanent?.restrictions ?? []) as string[]
  // Shiva's Aid targets Eris; the order prompt is answered by payAndResolve
  await payAndResolve(page, async () => (await restricted()).length > 0, 60_000, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    if (/triggered ability/i.test(s.message)) {
      // Eris first, so both have happened once she is unblockable
      await page.getByTestId('order-first').getByRole('button', { name: /^Eris/ }).click()
      await page.getByTestId('card-list-dialog').getByTestId('ask-go').click()
      return true
    }
    const eris = page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name="Eris, Roar of the Storm"]')
    if (!(await eris.count())) return false
    await eris.first().dispatchEvent('click')
    return true
  })
  expect(await restricted()).toEqual(["Can't be blocked this turn (Hraesvelgr of the First Brood)"])
  // both triggers resolved: Shiva's Aid +1/+0 and prowess +1/+1, each named with its card
  const eris = async () => (await permanent(page, true, 'Eris, Roar of the Storm'))?.permanent
  await expect.poll(async () => ((await eris())?.ptChanges ?? []).length, { timeout: 30_000 }).toBe(2)
  const changes = (await eris()).ptChanges.map((c: { source: string; power: number; toughness: number; thisTurn: boolean }) => `${c.source} ${c.power}/${c.toughness} ${c.thisTurn}`)
  expect(changes.sort()).toEqual(['Eris, Roar of the Storm 1/1 true', 'Hraesvelgr of the First Brood 1/0 true'])
  expect(`${(await eris()).printedPower}/${(await eris()).printedToughness}`).toBe('4/4')
  // Hraesvelgr's own printed abilities are not repeated as restrictions
  expect((await permanent(page, true, 'Hraesvelgr of the First Brood'))?.permanent?.restrictions ?? []).toEqual([])
  const tile = myCard(page, 'battlefield', 'Eris, Roar of the Storm')
  await expect(tile.locator('.badge-icon.restricted')).toBeVisible()
  await tile.hover()
  const row = page.getByTestId('inspector').locator('.inspector-now .rule-restricted').first()
  await expect(row).toContainText("Can't be blocked")
  await expect(row).toHaveAttribute('title', 'From Hraesvelgr of the First Brood')
  await expect(row.locator('.now-until')).toBeVisible()
  await expect(row.locator('.now-pt')).toHaveText('+1/+0')
  await expect(page.getByTestId('inspector').locator('.inspector-now .rule-restricted').nth(1)).toContainText('+1/+1')
  await expect(page.getByTestId('inspector').locator('.pt-printed')).toHaveText('4/4')
  await page.screenshot({ path: test.info().outputPath('restricted.png') })
})

test('hideaway: Cemetery Tampering shows the hidden card face up to its owner and casts it from exile', async ({ page }) => {
  await seed(page, 'hideaway')
  await myCard(page, 'hand', 'Cemetery Tampering').click()
  // the hideaway choice: the first of the top five
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Cemetery Tampering')) === 1 && (await snapshot(page)).type === 'GAME_SELECT', 60_000, async (s) => {
    if (s.type !== 'GAME_TARGET' || !/exile face down/i.test(s.message)) return false
    await takeCard(page.getByTestId('card-list-dialog').locator('.ask-ctl .card-tile').first())
    return true
  })
  const turn = () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.turn as number)
  const start = await turn()
  await passUntil(page, async () => (await turn()) >= start + 2 && (await snapshot(page)).type === 'GAME_ASK', 200_000)
  await prompt(page, 'GAME_ASK')
  expect((await snapshot(page)).message).toMatch(/mill three/i)
  await storeCall(page, 'answerBoolean', true)
  await prompt(page, 'GAME_TARGET')
  // the hidden card shows its picture, marked face down, so its owner knows what they may play
  const list = page.getByTestId('card-list-dialog')
  await expect(list.locator('.face-down-tag')).toBeVisible()
  await expect(list.locator('.ask-ctl img.card-img')).toHaveAttribute('alt', 'Face Down: Lightning Bolt')
  await takeCard(list.locator('.ask-ctl .card-tile').first())
  await endList(page).catch(() => undefined)
  // the Bolt goes at the opponent
  await payAndResolve(page, async () => (await gameLog(page)).some((l) => /casts .*Lightning Bolt.* from exile/.test(l)), 30_000, async (s) => {
    if (s.type !== 'GAME_TARGET' || !/any target/i.test(s.message)) return false
    await page.locator('.seat.theirs .pp-head').first().click()
    return true
  })
})

const gameLog = (page: Page) => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.log as string[])

test('always no to a question any card asks: the next kicker is not asked about', async ({ page }) => {
  await seed(page, 'always')
  await myCard(page, 'hand', 'Burst Lightning').first().click()
  await prompt(page, 'GAME_ASK')
  await page.getByTestId('ask-always').click()
  await page.getByTestId('always-no-any').click()
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').first().click()
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 2)
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  await myCard(page, 'hand', 'Burst Lightning').first().click()
  // straight to the target
  await expect.poll(async () => (await snapshot(page)).type).not.toBe('GAME_SELECT')
  expect((await snapshot(page)).type).toBe('GAME_TARGET')
})
