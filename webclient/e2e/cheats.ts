import { expect, type Page } from '@playwright/test'
import { test } from './test'
import { login, newDuel, uniqueName, endList, orderAll, takeCard } from './helpers'

// Scenarios that seed a board with the engine's cheats. They need the test-mode dev stack, see docker/compose.dev.yml:
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-

export const cheatsEnabled = !!process.env.CHEATS

export interface Snapshot {
  type: string | null
  step: string | null
  mine: boolean
  message: string
  myId: string | null
}

/** The game and its prompt as the store holds them. */
export function snapshot(page: Page): Promise<Snapshot> {
  // a page whose script is stuck never answers an evaluate, so give up on it instead of waiting forever
  const frozen = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('the page stopped responding')), 10_000))
  return Promise.race([frozen, read(page)])
}

function read(page: Page): Promise<Snapshot> {
  return page.evaluate(() => {
    const store = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore
    const g = store.getState().game
    const state = g?.state
    return {
      type: g?.prompt?.type ?? null,
      step: state?.step ?? null,
      mine: !!state && state.activePlayerId === state.myPlayerId,
      message: String(g?.prompt?.event?.message ?? '').replace(/<[^>]*>/g, ''),
      myId: state?.myPlayerId ?? null,
    }
  })
}

/** Calls one of the store's actions in the page, e.g. answerBoolean. */
export function storeCall(page: Page, action: string, ...args: unknown[]): Promise<unknown> {
  return page.evaluate(
    ([action, args]) => {
      const store = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore
      return store.getState()[action as string](...(args as unknown[]))
    },
    [action, args] as const,
  )
}

/** Signs in, starts a duel against the computer and passes until this player has priority in their first main phase. */
export async function startCheatGame(page: Page, deck = 'Mono red', commander = false): Promise<void> {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('cheat'))
  await newCheatGame(page, deck, commander)
}

/** Concedes the game on screen, if any, and starts a new duel from the lobby. */
export async function newCheatGame(page: Page, deck = 'Mono red', commander = false): Promise<void> {
  if (await page.getByTestId('board').isVisible()) {
    // through the store: a prompt's dialog may cover the Concede button
    await storeCall(page, 'playerAction', 'CONCEDE')
    await page.getByTestId('back-to-lobby').click({ timeout: 30_000 })
  }
  await page.getByRole('button', { name: new RegExp(`Load: ${deck}`) }).click()
  if (commander) {
    await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
    await page.getByLabel('The computer plays').selectOption('same')
  } else await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await toMyMain(page)
}

/** Passes priority until this player is asked to act in their precombat main phase. */
export async function toMyMain(page: Page, timeoutMs = 120_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  let lastPass = 0
  while (Date.now() < deadline) {
    const s = await snapshot(page)
    if (s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN') return
    if (s.type && Date.now() - lastPass > 400) {
      lastPass = Date.now()
      if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false) // keep the opening hand
      else if (s.type === 'GAME_TARGET' && /starting player/i.test(s.message)) await storeCall(page, 'answerUuid', s.myId)
      else if (s.type === 'GAME_TARGET') await storeCall(page, 'answerUuid', null)
      else await storeCall(page, 'answerBoolean', s.type === 'GAME_SELECT')
    }
    await page.waitForTimeout(150)
  }
  throw new Error('never reached my main phase')
}

/** Runs the server's cheat menu and picks an entry: a group of docker/dev/init.txt by name, or a system command by a pattern. */
export async function cheat(page: Page, label: string | RegExp): Promise<void> {
  // the menu labels a group "board (14 commands)"
  if (typeof label === 'string') label = new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(\\d+ commands\\)$`)
  const s = await snapshot(page)
  const gameId = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.gameId)
  await storeCall(page, 'rpc', 'cheat', { gameId, playerId: s.myId })
  const dialog = page.getByTestId('choice-dialog')
  await dialog.getByRole('button', { name: label }).click()
}

const BASIC: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' }

export type Zone = 'battlefield' | 'graveyard' | 'exile' | 'command' | 'hand'

/** Names of the cards in one of my zones, or the opponent's. */
export function names(page: Page, mine: boolean, zone: Zone): Promise<string[]> {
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

export const count = async (page: Page, mine: boolean, zone: Zone, name: string) => (await names(page, mine, zone)).filter((n) => n === name).length

/** A card of mine on the battlefield or in hand, by name. */
export const myCard = (page: Page, where: 'hand' | 'battlefield', name: string) =>
  (where === 'hand' ? page.locator('.hand') : page.locator('.seat.mine .battlefield')).locator(`.card-tile[data-name="${name}"]`).first()
export const theirCard = (page: Page, name: string) => page.locator(`.seat.theirs .battlefield .card-tile[data-name="${name}"]`).first()

/**
 * Pays every mana prompt by clicking my highlighted lands, and passes priority while the stack resolves. `on` sees each
 * prompt first and returns true when it answered it itself.
 */
export async function payAndResolve(page: Page, until: () => Promise<boolean>, timeoutMs = 30_000, on?: (s: Snapshot) => Promise<boolean>) {
  const deadline = Date.now() + timeoutMs
  const tried = new Set<string>()
  while (Date.now() < deadline) {
    // the prompt first: one that comes up while until() looks is for the scenario, not for this loop
    const s = await snapshot(page)
    if (await until()) {
      // the hand stays spread around the card that was clicked until the pointer moves; a person moves it to the next
      // card, a test clicks straight at it and can hit the neighbour lying over it
      await page.mouse.move(1, 1)
      return
    }
    if (on && s.type && (await on(s))) {
      // answered by the scenario
    } else if (s.type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible())) {
      // a card from a list (a library search): the next one that can be picked, then Done
      const list = page.getByTestId('card-list-dialog')
      const next = list.locator('.ask-ctl .card-tile.hl-target').first()
      if (await page.getByTestId('order-first').isVisible()) await orderAll(page).catch(() => undefined)
      else if (await next.count()) await takeCard(next).catch(() => undefined)
      else await endList(page).catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && /selected [1-9]/.test(s.message)) {
      // "any number of targets" waits for Done once the wanted ones are picked
      await page.getByTestId('done').click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && (await page.getByTestId('zone-viewer').locator('.card-tile.hl-target').count())) {
      // a target in a graveyard or exile: the zone opens by itself
      await page.getByTestId('zone-viewer').locator('.card-tile.hl-target').first().click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && (await page.locator('.seat.theirs .battlefield .card-tile.hl-target').count())) {
      // a target the scenario did not name: its Grizzly Bears, else the opponent's first creature. The computer may have
      // cast a creature of its own, and a slow server can ask for the target after the spec's own click
      const bears = page.locator('.seat.theirs .battlefield .card-tile.hl-target[data-name="Grizzly Bears"]')
      await ((await bears.count()) ? bears : page.locator('.seat.theirs .battlefield .card-tile.hl-target')).first().click().catch(() => undefined)
    } else if (s.type === 'GAME_TARGET' && /up to/i.test(s.message) && !(await page.locator('.card-tile.hl-target').count())) {
      // "up to one" with nothing to pick (Bottomless Pool on an empty board): Done
      await page.getByTestId('done').click().catch(() => undefined)
    } else if (s.type === 'GAME_PLAY_MANA' && (await page.locator('.seat.mine .pool-btn.has').count())) {
      // mana already in the pool (two lands tapped before the engine took the first): spend it, as a person clicks it
      await page.locator('.seat.mine .pool-btn.has').first().click().catch(() => undefined)
    } else if (s.type === 'GAME_PLAY_MANA') {
      // the engine offers every untapped land, also those of the wrong colour: take a basic of a colour still owed first
      const lands = await page
        .locator('.seat.mine .battlefield .card-tile.hl-pay')
        .evaluateAll((els) => els.map((e) => ({ id: (e as HTMLElement).dataset.cardId ?? '', name: (e as HTMLElement).dataset.name ?? '' })))
      const owed = [...(s.message.match(/^Pay\s*((?:\{[^}]+\})+)/)?.[1] ?? '').matchAll(/\{([WUBRG])\}/g)].map((m) => BASIC[m[1]])
      const ids = lands.map((l) => l.id)
      // basics before anything else the engine offers (150 Soldier tokens can pay too)
      const basics = lands.filter((l) => Object.values(BASIC).includes(l.name) && !tried.has(l.id)).map((l) => l.id)
      const next = lands.find((l) => owed.includes(l.name) && !tried.has(l.id))?.id ?? basics[0] ?? ids.find((id) => !tried.has(id)) ?? ids[0]
      if (next) {
        if (tried.size >= ids.length) tried.clear()
        tried.add(next)
        // lands in a pile overlap, a click at the card's place would hit the one on top: send the click to this card
        await page.locator(`.seat.mine .battlefield [data-card-id="${next}"]`).dispatchEvent('click').catch(() => undefined)
      }
    } else if (s.type === 'GAME_SELECT' && s.mine) {
      const stack = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.state?.stack.length ?? 0)
      if (stack > 0) {
        // a hand card under the pointer rises whole over the action bar: leave the hand first, as a person does
        await page.mouse.move(1, 1)
        await page.getByTestId('done').click().catch(() => undefined)
      }
    }
    await page.waitForTimeout(300)
  }
  const s = await snapshot(page)
  await page.screenshot({ path: test.info().outputPath('stalled.png') })
  throw new Error(`the spell never finished, the prompt is ${s.type}: ${s.message}`)
}

/** The whole game state as the store holds it. */
export function gameState(page: Page): Promise<any> {
  return page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.state ?? null)
}

/** My player, or the first opponent, from the game state. */
export async function player(page: Page, mine: boolean): Promise<any> {
  return (await gameState(page))?.players.find((p: { you: boolean }) => p.you === mine)
}

/** One of my permanents, or the opponent's, by name. */
export async function permanent(page: Page, mine: boolean, name: string): Promise<any> {
  return (await player(page, mine))?.battlefield.find((c: { name: string }) => c.name === name)
}

/** The number of counters of one kind on a card, 0 when it has none. */
export const counters = (card: { counters?: { name: string; count: number }[] } | undefined, kind: string) =>
  card?.counters?.find((c) => c.name.toLowerCase() === kind.toLowerCase())?.count ?? 0

/**
 * Answers the opening prompts and passes priority until `stop` says so: keeps the hand, answers who starts with
 * `starter` (this player when not given), discards the first card offered, and clicks OK on a damage split.
 */
export async function passUntil(page: Page, stop: () => Promise<boolean>, timeoutMs = 120_000, starter?: () => Promise<string | null>) {
  const deadline = Date.now() + timeoutMs
  let last = 0
  while (Date.now() < deadline) {
    // the prompt first: one that comes up while stop() looks must not be passed
    const s = await snapshot(page)
    if (await stop()) return
    if (s.type && Date.now() - last > 400) {
      last = Date.now()
      if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
      else if (s.type === 'GAME_TARGET' && /starting player/i.test(s.message)) await storeCall(page, 'answerUuid', starter ? await starter() : s.myId)
      else if (s.type === 'GAME_TARGET') {
        // discarding down to seven at the end of a turn: any card
        const id = await page.evaluate(() => {
          const e = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.prompt.event
          return e.targets?.[0] ?? e.cards?.[0]?.id ?? null
        })
        await storeCall(page, 'answerUuid', id)
      } else if (s.type === 'GAME_GET_MULTI_AMOUNT' || s.type === 'GAME_GET_AMOUNT') {
        await page.getByTestId(s.type === 'GAME_GET_AMOUNT' ? 'amount-dialog' : 'multi-amount-dialog').getByTestId('ask-go').click().catch(() => undefined)
      } else if (s.type === 'GAME_SELECT') await storeCall(page, 'answerBoolean', true)
    }
    await page.waitForTimeout(150)
  }
  const s = await snapshot(page)
  await page.screenshot({ path: test.info().outputPath('passing.png') })
  throw new Error(`timed out passing, at ${s.type} ${s.step} "${s.message}" mine=${s.mine}`)
}

/** True when this player is asked to declare attackers. */
export const atMyAttack = async (page: Page) => {
  const s = await snapshot(page)
  return s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_ATTACKERS'
}

export async function prompt(page: Page, type: string, timeout = 15_000) {
  await expect.poll(async () => (await snapshot(page)).type, { timeout }).toBe(type)
  return snapshot(page)
}

export async function seed(page: Page, group: string, commander = false) {
  await startCheatGame(page, commander ? 'Krenko goblins' : 'Mono red', commander)
  await cheat(page, group)
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 30_000 }).toBe('GAME_SELECT')
  // cards the computer revealed on its turn (Goblin Guide) stay in a window until closed, over the battlefield
  for (let i = 0; i < 5 && (await page.getByTestId('info-window').count()) > 0; i++) {
    await page.getByTestId('info-window').first().click({ position: { x: 20, y: 10 } }).catch(() => undefined)
    await page.keyboard.press('Escape')
  }
}
