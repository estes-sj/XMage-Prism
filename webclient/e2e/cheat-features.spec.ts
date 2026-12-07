import { type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { expect, test } from './test'
import { cheatsEnabled, count, myCard, newCheatGame, payAndResolve, prompt, seed, snapshot, startCheatGame, storeCall, theirCard } from './cheats'
import { login, newDuel, uniqueName } from './helpers'

// Features the roadmap listed as not verified, each on a seeded board (the groups in docker/dev/init.txt):
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-features
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

interface Info {
  stack: number
  dayNight: string | null
  hand: number
  turn: number
  mine: { monarch: boolean; designations: string[]; battlefield: { name: string; copy: boolean; transformed: boolean }[] }
  theirs: { monarch: boolean }
}

/** What these scenarios look at, read from the store in one round trip. */
function info(page: Page): Promise<Info> {
  return page.evaluate(() => {
    const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    const me = s.players.find((p: { you: boolean }) => p.you)
    const them = s.players.find((p: { you: boolean }) => !p.you)
    return {
      stack: s.stack.length,
      dayNight: s.dayNight ?? null,
      hand: s.hand.length,
      turn: s.turn,
      mine: {
        monarch: me.monarch,
        designations: me.designations,
        battlefield: me.battlefield.map((c: { name: string; permanent: { copy: boolean; transformed: boolean } }) => ({ name: c.name, copy: !!c.permanent?.copy, transformed: !!c.permanent?.transformed })),
      },
      theirs: { monarch: them.monarch },
    }
  })
}

/** Answers the prompts a scenario meets on the way: the "may" question with yes, an ability choice with the first, a pick with the first card offered. */
async function answerOthers(page: Page): Promise<void> {
  const s = await snapshot(page)
  // a hand card under the pointer rises whole over the prompt's buttons: leave the hand first, as a person does
  if (s.type) await page.mouse.move(1, 1)
  if (s.type === 'GAME_ASK') await page.getByTestId('ask-left').click().catch(() => undefined)
  else if (s.type === 'GAME_CHOOSE_ABILITY') await page.getByTestId('ability-dialog').locator('.choice-list button').first().click().catch(() => undefined)
  else if (s.type === 'GAME_TARGET') {
    const where = /discard/i.test(s.message) ? '.hand .card-tile.hl-target' : '.seat.theirs .battlefield .card-tile.hl-target, .seat.mine .battlefield .card-tile.hl-target, .hand .card-tile.hl-target'
    const card = page.locator(where).first()
    // cards in a hand overlap, a click at the card's place may land on its neighbour: send the click to this card
    if (await card.count()) await card.dispatchEvent('click').catch(() => undefined)
  }
}

/** Passes priority (the way Done does) until the condition holds, answering nothing else. */
const passUntil = (page: Page, until: () => Promise<boolean>, timeoutMs = 90_000) => payAndResolve(page, until, timeoutMs)
/** The same, answering the other prompts too. */
const playUntil = (page: Page, until: () => Promise<boolean>, timeoutMs = 60_000) =>
  payAndResolve(
    page,
    async () => {
      if (await until()) return true
      await answerOthers(page)
      return false
    },
    timeoutMs,
  )

test('responding: a spell cast while another waits on the stack resolves first', async ({ page }) => {
  await seed(page, 'stack-response')
  // casting normally passes priority at once, holding it leaves the player the chance to respond
  await storeCall(page, 'playerAction', 'HOLD_PRIORITY', null, true)
  await prompt(page, 'GAME_SELECT')
  const waiting = async (n: number) => (await info(page)).stack === n && (await snapshot(page)).type === 'GAME_SELECT'
  // the engine may ask for the target before the mana or after it
  await myCard(page, 'hand', 'Shock').click()
  await playUntil(page, () => waiting(1), 30_000)
  // Shock waits on the stack and it is my priority again: this is the chance to respond
  await expect(page.getByTestId('stack-chip')).toContainText('1')
  await myCard(page, 'hand', 'Giant Growth').click()
  await playUntil(page, async () => (await waiting(2)) || ((await info(page)).stack === 0 && (await count(page, true, 'graveyard', 'Giant Growth')) === 1), 30_000)
  // the pump resolves first, so the 2/2 survives the 2 damage. The other way round it would be dead before the pump
  await passUntil(page, async () => (await info(page)).stack === 0)
  expect(await count(page, false, 'battlefield', 'Grizzly Bears')).toBe(1)
  expect(await count(page, true, 'graveyard', 'Shock')).toBe(1)
  expect(await count(page, true, 'graveyard', 'Giant Growth')).toBe(1)
})

test('the monarch: the crown shows, a card comes at the end step, and combat damage passes it on', async ({ page }) => {
  await seed(page, 'monarch')
  await myCard(page, 'hand', 'Thorn of the Black Rose').click()
  await payAndResolve(page, async () => (await info(page)).mine.monarch)
  await expect(page.locator('.seat.mine .player-panel', { hasText: 'monarch' })).toBeVisible()
  await expect(page.locator('.seat.theirs .player-panel', { hasText: 'monarch' })).toHaveCount(0)
  // the monarch draws at the beginning of their end step
  const before = (await info(page)).hand
  await passOn(page, async () => (await info(page)).hand === before + 1)
  // an unblocked creature of the computer's takes the crown: no blocks, just pass until they have it
  await passOn(page, async () => (await info(page)).theirs.monarch)
  await expect(page.locator('.seat.theirs .player-panel', { hasText: 'monarch' })).toBeVisible()
  await expect(page.locator('.seat.mine .player-panel', { hasText: 'monarch' })).toHaveCount(0)
})

test('Clone asks which creature to copy, and the copy shows that card and is marked as a copy', async ({ page }) => {
  await seed(page, 'clone-two')
  await myCard(page, 'hand', 'Clone').click()
  // pay, answer yes to the copy question, then pick my own bears out of the two creatures on the table
  let asked = false
  const deadline = Date.now() + 40_000
  while (Date.now() < deadline && !(await info(page)).mine.battlefield.some((c) => c.copy)) {
    const s = await snapshot(page)
    if (s.type === 'GAME_PLAY_MANA') await page.locator('.seat.mine .battlefield .card-tile.hl-pay').first().dispatchEvent('click').catch(() => undefined)
    else if (s.type === 'GAME_ASK') await page.getByTestId('ask-left').click().catch(() => undefined)
    else if (s.type === 'GAME_TARGET') {
      asked = true
      await expect(page.getByTestId('prompt')).toContainText('Select a creature')
      await myCard(page, 'battlefield', 'Grizzly Bears').dispatchEvent('click')
    } else if (s.type === 'GAME_SELECT' && (await info(page)).stack > 0) await page.getByTestId('done').click().catch(() => undefined)
    await page.waitForTimeout(300)
  }
  expect(asked, 'the engine asked which creature to copy').toBe(true)
  const copy = (await info(page)).mine.battlefield.find((c) => c.copy)!
  expect(copy.name).toBe('Grizzly Bears')
  expect(await count(page, true, 'battlefield', 'Grizzly Bears')).toBe(2)
  expect(await count(page, true, 'battlefield', 'Clone')).toBe(0)
})

test('transform: Jace, Vryn\'s Prodigy turns into his planeswalker side', async ({ page }) => {
  await seed(page, 'transform')
  await myCard(page, 'battlefield', "Jace, Vryn's Prodigy").click()
  // loot: draw, then discard a card, which makes five cards in the graveyard and flips him
  await playUntil(page, async () => (await info(page)).mine.battlefield.some((c) => c.transformed))
  const back = (await info(page)).mine.battlefield.find((c) => c.transformed)!
  expect(back.name).toBe('Jace, Telepath Unbound')
  await expect(page.locator('.seat.mine .battlefield .card-tile[data-name="Jace, Telepath Unbound"]')).toHaveCount(1)
  await expect(page.locator('.seat.mine .card-tile[data-name="Jace, Telepath Unbound"] img').first()).toHaveAttribute('src', /face%3Dback/)
})

test('day and night: casting a daybound card makes it day, and the panel says so', async ({ page }) => {
  await seed(page, 'day-night')
  await myCard(page, 'hand', 'Bird Admirer').click()
  await payAndResolve(page, async () => (await info(page)).dayNight !== null)
  expect((await info(page)).dayNight).toBe('day')
  await expect(page.getByTestId('day-night')).toHaveText('Day')
})

test('partner commanders: both sit in the command zone and each is a commander', async ({ page }) => {
  await seed(page, 'partner', true)
  const zone = page.locator('.seat.mine .command-zone')
  await expect(zone.locator('.card-tile[data-name="Thrasios, Triton Hero"]')).toBeVisible()
  await expect(zone.locator('.card-tile[data-name="Tymna the Weaver"]')).toBeVisible()
  await myCard(page, 'battlefield', 'Island').count()
})

test('partner commanders: the deck check accepts a partner pair and refuses a commander without partner', async ({ page }) => {
  await startCheatGame(page)
  const basics = ['25 Plains', '25 Island', '24 Swamp', '24 Forest'].join('\n')
  const verdict = async (commanders: string[]) => {
    const { deck } = (await storeCall(page, 'rpc', 'deckPreview', { text: `${basics}\n${commanders.map((c) => `SB: 1 ${c}`).join('\n')}`, deckType: 'Variant Magic - Commander' })) as {
      deck: { valid: boolean; errors: string[]; validationErrors: string[] }
    }
    return deck
  }
  const pair = await verdict(['Thrasios, Triton Hero', 'Tymna the Weaver'])
  expect([...pair.errors, ...pair.validationErrors]).toEqual([])
  expect(pair.valid).toBe(true)
  const lone = await verdict(['Thrasios, Triton Hero', 'Krenko, Mob Boss'])
  expect(lone.valid).toBe(false)
})

test('mulligan: after taking one, a card goes to the bottom of the library and the hand is one smaller', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('mull'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  const seen: string[] = []
  let mulligans = 0
  let last = 0
  const deadline = Date.now() + 90_000
  while (Date.now() < deadline) {
    const s = await snapshot(page)
    if (s.type === 'GAME_SELECT' && s.step === 'PRECOMBAT_MAIN') break
    if (s.type && Date.now() - last > 500) {
      last = Date.now()
      seen.push(`${s.type}: ${s.message}`)
      if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', mulligans++ === 0)
      else if (s.type === 'GAME_TARGET' && /starting player/i.test(s.message)) await storeCall(page, 'answerUuid', s.myId)
      else if (s.type === 'GAME_TARGET' && /bottom/i.test(s.message)) {
        const card = page.locator('.hand .card-tile.hl-target, [data-testid=card-list-dialog] .card-tile').first()
        await card.click()
        await page.getByTestId('card-list-dialog').getByRole('button', { name: 'Done', exact: true }).click({ timeout: 1000 }).catch(() => undefined)
      } else if (s.type === 'GAME_TARGET') await storeCall(page, 'answerUuid', null)
      else await storeCall(page, 'answerBoolean', s.type === 'GAME_SELECT')
    }
    await page.waitForTimeout(150)
  }
  console.log(seen.join('\n'))
  expect(seen.filter((m) => /bottom/i.test(m)).length, seen.join(' | ')).toBeGreaterThan(0)
  const me = await page.evaluate(() => {
    const s = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return { hand: s.hand.length, library: s.players.find((p: { you: boolean }) => p.you).libraryCount }
  })
  // 60 cards: a hand of 6 after the mulligan, plus the draw if the computer went first
  expect(me.hand + me.library).toBe(60)
  expect(me.hand).toBeLessThanOrEqual(7)
  expect(me.hand).toBeGreaterThanOrEqual(6)
})

/** Passes priority, the way Done does, until the condition holds. Questions are answered with no and picks with nothing. */
async function passOn(page: Page, until: () => Promise<boolean>, timeoutMs = 180_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  let last = 0
  while (Date.now() < deadline) {
    if (await until()) return
    expect(await page.getByTestId('game-over').count(), 'the game ended while passing').toBe(0)
    const s = await snapshot(page)
    if (s.type && Date.now() - last > 400) {
      last = Date.now()
      if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
      else if (s.type === 'GAME_TARGET' && /discard/i.test(s.message)) await page.locator('.hand .card-tile.hl-target').first().click()
      else if (s.type === 'GAME_TARGET') await storeCall(page, 'answerUuid', null)
      else await storeCall(page, 'answerBoolean', s.type === 'GAME_SELECT')
    }
    await page.waitForTimeout(150)
  }
  throw new Error(`never got there, the prompt is ${JSON.stringify(await snapshot(page))}`)
}

/** Passes priority until my first main phase of a turn after the given one. */
const toMyMainAfter = (page: Page, turn: number) =>
  passOn(page, async () => {
    const s = await snapshot(page)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN' && (await info(page)).turn > turn
  })

/** Everything the saved-board scenario compares before and after a load. */
const board = async (page: Page) => {
  const i = await info(page)
  return JSON.stringify({ monarch: i.mine.monarch, theirsMonarch: i.theirs.monarch, dayNight: i.dayNight, battlefield: i.mine.battlefield.map((c) => `${c.name}${c.copy ? ' copy' : ''}${c.transformed ? ' transformed' : ''}`).sort() })
}

test('saved board: the monarch, day, a copy and a transformed card come back after a load, and a rollback reaches the loaded board', async ({ page }) => {
  test.setTimeout(600_000)
  await seed(page, 'saved-state')
  await myCard(page, 'battlefield', "Jace, Vryn's Prodigy").click()
  await playUntil(page, async () => (await info(page)).mine.battlefield.some((c) => c.transformed))
  for (const [card, done] of [
    ['Clone', async () => (await info(page)).mine.battlefield.some((c) => c.copy)],
    ['Thorn of the Black Rose', async () => (await info(page)).mine.monarch],
    ['Bird Admirer', async () => (await info(page)).dayNight !== null],
  ] as const) {
    await myCard(page, 'hand', card).click()
    await playUntil(page, done)
  }
  // on to my next turn's first main phase: the server saves the board there
  const first = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId as string)
  const turn = (await info(page)).turn
  await toMyMainAfter(page, turn)
  const saved = await board(page)
  const savedTurn = (await info(page)).turn
  const { games } = (await storeCall(page, 'rpc', 'boardSnapshots', { gameId: first })) as { games: { gameId: string; turns: number[] }[] }
  expect(games.find((g) => g.gameId === first)?.turns).toContain(savedTurn)

  // a new game, the saved turn loaded into it (the computer needs nobody's agreement)
  await newCheatGame(page)
  const second = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId as string)
  expect(await board(page)).not.toBe(saved)
  await storeCall(page, 'rpc', 'boardRestore', { gameId: second, fromGameId: first, turn: savedTurn })
  // the game holds my first main phase prompt open, which is when the server loads it
  await expect.poll(() => board(page), { timeout: 60_000 }).toBe(saved)

  // play on to my next turn, then roll back to the start of the turn before: the loaded permanents come back
  // (day may have turned to night by then, and the computer may have killed the bears, so those are not compared)
  // the loaded board brings its turn number with it
  await expect.poll(async () => (await info(page)).turn).toBe(savedTurn)
  await toMyMainAfter(page, savedTurn)
  const before = (await info(page)).turn
  await storeCall(page, 'playerAction', 'ROLLBACK_TURNS', 1)
  await expect.poll(async () => (await info(page)).turn, { timeout: 60_000 }).toBeLessThan(before)
  const kept = (await info(page)).mine
  expect(kept.monarch).toBe(true)
  for (const name of ['Thorn of the Black Rose', 'Jace, Telepath Unbound']) expect(kept.battlefield.map((c) => c.name)).toContain(name)
})

test('saved board: a board saved at night is still night after a load', async ({ page }) => {
  test.setTimeout(600_000)
  await seed(page, 'night')
  await myCard(page, 'hand', 'Into the Night').click()
  // discard nothing, draw one
  await playUntil(page, async () => (await info(page)).dayNight === 'night' && (await info(page)).stack === 0)
  const first = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId as string)
  // the server saves the board at my first main phase; night turns back to day when a player casts two spells in one
  // turn, which the computer sometimes does, so take the first of my turns that starts at night
  let savedTurn = 0
  for (let i = 0; i < 4 && !savedTurn; i++) {
    await toMyMainAfter(page, (await info(page)).turn)
    if ((await info(page)).dayNight === 'night') savedTurn = (await info(page)).turn
  }
  expect(savedTurn, 'one of my turns started at night').toBeGreaterThan(0)

  await newCheatGame(page)
  const second = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId as string)
  expect((await info(page)).dayNight).toBeNull()
  await storeCall(page, 'rpc', 'boardRestore', { gameId: second, fromGameId: first, turn: savedTurn })
  await expect.poll(async () => (await info(page)).dayNight, { timeout: 60_000 }).toBe('night')
  await expect(page.getByTestId('day-night')).toHaveText('Night')
})

/** Breaks a saved board on the dev stack's disk: its first life total is no number, so a load stops part way. */
function corruptSnapshot(gameId: string, turn: number) {
  const container = process.env.DEV_CONTAINER ?? 'xmagedev-server-1'
  const file = `/opt/xmage/saved/snapshots/${gameId}/turn-${String(turn).padStart(3, '0')}.snap`
  const docker = (args: string[], input?: Buffer) => execFileSync('docker', ['exec', ...(input ? ['-i'] : []), container, ...args], { input })
  const secret = docker(['printenv', 'SNAPSHOT_KEY']).toString().trim()
  const data = docker(['cat', file])
  // the dev stack has no key, so its saved boards are plain text
  if (!secret) {
    docker(['sh', '-c', `cat > ${file}`], Buffer.from(data.toString().replace(/^life\t\d+/m, 'life\tnot a number')))
    return
  }
  const key = createHash('sha256').update(secret).digest()
  const magic = Buffer.from('XMSNAP1\n')
  const iv = data.subarray(magic.length, magic.length + 12)
  const body = data.subarray(magic.length + 12)
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(body.subarray(body.length - 16))
  const text = Buffer.concat([decipher.update(body.subarray(0, body.length - 16)), decipher.final()]).toString().replace(/^life\t\d+/m, 'life\tnot a number')
  const newIv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, newIv)
  const sealed = Buffer.concat([cipher.update(text), cipher.final()])
  docker(['sh', '-c', `cat > ${file}`], Buffer.concat([magic, newIv, sealed, cipher.getAuthTag()]))
}

test('a saved board that fails part way is reported in a red notice that stays, and the game goes on', async ({ page }) => {
  test.setTimeout(600_000)
  await seed(page, 'clone')
  const gameId = () => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId as string)
  const first = await gameId()
  await toMyMainAfter(page, (await info(page)).turn)
  const savedTurn = (await info(page)).turn
  corruptSnapshot(first, savedTurn)

  await newCheatGame(page)
  await storeCall(page, 'rpc', 'boardRestore', { gameId: await gameId(), fromGameId: first, turn: savedTurn })
  const notice = page.getByTestId('notice')
  await expect
    .poll(async () => {
      return notice.count()
    }, { timeout: 60_000 })
    .toBe(1)
  await expect(notice).toContainText('failed part way')
  // a good notice goes away by itself after 12 seconds, a failure waits to be read
  await page.waitForTimeout(15_000)
  await expect(notice).toBeVisible()
  await expect(notice).not.toHaveClass(/\bok\b/)
  await notice.click()
  await expect(notice).toHaveCount(0)
  // the game is still there to carry on with
  await expect(page.getByTestId('board')).toBeVisible()
})

test('Strionic Resonator can pick a triggered ability on the stack', async ({ page }) => {
  await seed(page, 'strionic')
  await myCard(page, 'hand', 'Elvish Visionary').click()
  // pay for the elf, then with its draw trigger on the stack use the Resonator and click the trigger in the stack panel
  let picked = false
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline && !picked) {
    const s = await snapshot(page)
    const stack: string[] = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.stack.map((c: { rules: string[] }) => c.rules[0] ?? ''))
    if (s.type === 'GAME_PLAY_MANA') await page.locator('.seat.mine .battlefield .card-tile.hl-pay').first().dispatchEvent('click').catch(() => undefined)
    else if (s.type === 'GAME_TARGET') {
      const item = page.locator('.stack-item.pickable').first()
      await expect(item).toBeVisible()
      await item.click()
      await expect.poll(async () => (await snapshot(page)).type).not.toBe('GAME_TARGET')
      picked = true
    } else if (s.type === 'GAME_SELECT' && stack.some((r) => /draw a card/i.test(r))) await myCard(page, 'battlefield', 'Strionic Resonator').dispatchEvent('click').catch(() => undefined)
    else if (s.type === 'GAME_SELECT' && stack.length > 0) await page.getByTestId('done').click().catch(() => undefined)
    await page.waitForTimeout(300)
  }
  expect(picked, 'the trigger on the stack could be picked').toBe(true)
})
