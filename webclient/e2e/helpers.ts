import { expect, type Locator, type Page } from '@playwright/test'

let named = Math.floor(Math.random() * 36)
export function uniqueName(prefix: string): string {
  // the time in it keeps two tests apart: a name reused while its earlier game still runs joins that game.
  // the count keeps two names of one moment apart: a random letter gave both players of a test the same name now and then
  return `${prefix}${(Date.now() % 1679616).toString(36)}${(named++ % 36).toString(36)}`
}

export async function login(page: Page, name: string) {
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  // the lobby hides this line in a narrow window; the first-time setup stands in the lobby's place
  await expect(page.getByText(`Signed in as ${name}`).or(page.getByTestId('first-setup'))).toBeAttached()
  // the server's game and deck type lists are loaded right after login, and the room chat is joined
  await page.waitForFunction(() => {
    const s = (globalThis as unknown as { __xmageStore?: { getState: () => { serverState: { gameTypes: unknown[] } | null; roomChatId: string | null } } }).__xmageStore?.getState()
    return !!s?.serverState?.gameTypes.length && !!s.roomChatId
  })
}

export interface PlayOptions {
  /** declare an attack with a creature as soon as the attackers step allows it */
  attack?: boolean
}

/** the turns in which a page already clicked an attacker (clicking again would take it out of the attack) */
const attacked = new WeakMap<Page, Set<string>>()

interface View {
  kind: string | null
  selfTarget: boolean
  /** a highlighted card to pick, in the hand, on a battlefield, or in the prompt's own list */
  cardTarget: boolean
  /** a dialog with cards to pick from, such as triggered abilities to order */
  listCard: boolean
  commander: boolean
  land: boolean
  payLand: boolean
  /** the label of the highlighted phase, e.g. "Attackers" */
  step: string | null
  turn: string | null
  /** one of my highlighted permanents that is clickable right now */
  attacker: boolean
}

/** Reads everything playStep needs in one round trip, the page is busy changing under us. */
function readView(page: Page): Promise<View> {
  return page.evaluate(() => {
    const has = (selector: string) => document.querySelector(selector) !== null
    return {
      kind: document.querySelector('.prompt[data-prompt]')?.getAttribute('data-prompt') ?? null,
      selfTarget: has('.seat.mine .player-panel.hl-target'),
      cardTarget: has('.card-tile.hl-target'),
      order: has('[data-testid=order-first]'),
      listCard: has('[data-testid=card-list-dialog] .ask-ctl .card-tile'),
      commander: has('.seat.mine .command-zone .card-tile.hl-playable'),
      land: has('.hand .card-tile.hl-playable[data-types~="Land"]'),
      payLand: has('.seat.mine .battlefield .card-tile.hl-pay[data-types~="Land"]'),
      step: document.querySelector('.phases li.on .phase-name')?.textContent ?? null,
      turn: document.querySelector('[data-testid=turn]')?.textContent?.match(/Turn (\d+)/)?.[1] ?? null,
      attacker: has('.seat.mine .battlefield .card-tile.hl-playable[data-types~="Creature"]'),
    }
  })
}

/** the game may end between looking and clicking, and then the button never comes: give up and look again */
const CLICK = { timeout: 5_000 }

/**
 * Plays one step for this player if the engine is waiting for them: keeps the opening hand, picks themselves to
 * go first (or any highlighted target, such as a card to discard), plays lands, casts the commander from the command zone, pays with untapped lands, and otherwise passes.
 */
export async function playStep(page: Page, options: PlayOptions = {}): Promise<void> {
  const view = await readView(page)
  if (!view.kind) return
  const prompt = page.locator('.prompt[data-prompt]')
  const mine = page.locator('.seat.mine')
  switch (view.kind) {
    case 'GAME_ASK':
      // the right-hand button answers no: "Keep" for the mulligan question
      await page.getByTestId('ask-right').click(CLICK)
      return
    case 'GAME_TARGET':
      if (view.selfTarget) await mine.locator('.player-panel.hl-target .pp-head').click(CLICK)
      else if (view.order) await orderAll(page)
      else if (view.listCard) await takeCard(page.locator('[data-testid=card-list-dialog] .ask-ctl .card-tile').first()) // e.g. which trigger goes first
      else if (view.cardTarget) await page.locator('.card-tile.hl-target').first().click(CLICK) // e.g. discard down to seven
      else await page.getByTestId('done').click(CLICK)
      return
    case 'GAME_SELECT':
      if (options.attack && view.step === 'ATK' && view.attacker) {
        const done = attacked.get(page) ?? new Set<string>()
        attacked.set(page, done)
        if (!done.has(view.turn ?? '')) {
          done.add(view.turn ?? '')
          await mine.locator('.battlefield .card-tile.hl-playable[data-types~="Creature"]').first().click(CLICK)
          return
        }
      }
      if (view.commander) await mine.locator('.command-zone .card-tile.hl-playable').first().click(CLICK)
      else if (view.land) await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().dispatchEvent('click')
      // the quick pass would also skip the attackers step, so a page that wants to attack passes one step at a time
      else if (options.attack) await page.getByTestId('done').click(CLICK)
      else await skip(page, /To your turn/)
      return
    case 'GAME_PLAY_MANA':
      // the sample deck is red with one Command Tower, which cannot pay for red mana, so look for a Mountain first
      if (view.payLand) {
        // piles of lands overlap, so click the one on top; the app raises clickable cards above the rest of their pile
        const id = await page.evaluate(() => {
          const lands = [...document.querySelectorAll<HTMLElement>('.seat.mine .battlefield .card-tile.hl-pay[data-types~="Land"]')]
          const best = (list: HTMLElement[]) => list.sort((a, b) => Number(getComputedStyle(b).zIndex) - Number(getComputedStyle(a).zIndex))[0]
          return (best(lands.filter((l) => l.dataset.name === 'Mountain')) ?? best(lands))?.dataset.cardId
        })
        if (id) await page.locator(`[data-card-id="${id}"]`).first().click(CLICK)
      }
      else await prompt.getByRole('button', { name: 'Cancel' }).click(CLICK)
      return
    case 'GAME_CHOOSE_ABILITY':
      // one of several modes is ticked first, then sent with the button below
      await page.locator('[data-testid=ability-dialog] .choice-list button:not([aria-checked=true])').first().click(CLICK)
      await page.locator('[data-testid=ability-dialog] .ask-go:not(:disabled)').click({ timeout: 300 }).catch(() => undefined)
      return
    default:
      await prompt.getByRole('button', { name: 'Cancel' }).click({ timeout: 1000 })
  }
}

/** Plays every page concurrently until `done` returns true or the deadline passes. */
export async function playUntil(pages: Page[], done: () => Promise<boolean>, timeoutMs: number, attacker?: Page) {
  const start = Date.now()
  const deadline = start + timeoutMs
  let lastLog = start
  let rounds = 0
  while (Date.now() < deadline) {
    if (await done()) return
    rounds++
    if (process.env.E2E_VERBOSE && Date.now() - lastLog > 10_000) {
      lastLog = Date.now()
      const views = await Promise.all(pages.map((p) => readView(p).catch(() => null)))
      const turn = await pages[0].getByTestId('turn').textContent().catch(() => '?')
      console.log(`[${Math.round((Date.now() - start) / 1000)}s] rounds=${rounds} ${turn} ${JSON.stringify(views.map((v) => v?.kind))}`)
    }
    // the DOM changes under us as prompts resolve, a missed click is simply retried on the next round
    await Promise.all(pages.map((page) => playStep(page, { attack: page === attacker }).catch(() => undefined)))
    await pages[0].waitForTimeout(100)
  }
  throw new Error('timed out while playing')
}

/** The lobby starts on a Commander free for all against two random decks, these tests want the plain duel with the same deck on both sides. */
export async function newDuel(page: Page) {
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByLabel('The computer plays').selectOption('same')
}

/** The deck editor keeps its actions in two menus: opens the right one and picks the item. */
const EDITOR_MENU: Record<string, string> = { New: 'Deck', Import: 'Deck', Export: 'Deck', Delete: 'Deck', Generate: 'Tools', Lands: 'Tools', 'Randomize prints': 'Tools', Validate: 'Tools', 'Token art': 'Tools' }
export async function editorMenu(page: Page, item: string, tap = false) {
  const menu = page.locator('.deck-editor .topbar').getByRole('button', { name: EDITOR_MENU[item], exact: true })
  const entry = page.getByRole('menuitem', { name: item, exact: true })
  if (tap) {
    await menu.tap()
    await entry.tap()
  } else {
    await menu.click()
    await entry.click()
  }
}

/** Loads a saved or sample deck from the editor's Deck menu. */
export async function editorLoad(page: Page, option: { label: string }) {
  await page.locator('.deck-editor .topbar').getByRole('button', { name: 'Deck', exact: true }).click()
  await page.getByLabel('Load a deck').selectOption(option)
}

/** Passes ahead with one of the skip controls: the next turn button, or one of the others behind More stops. */
export async function skip(page: Page, name: RegExp, timeout?: number) {
  const button = page.getByTestId('skip-bar').getByRole('button', { name })
  if (!(await button.count())) await page.getByTestId('more-stops').click({ timeout })
  await button.click({ timeout })
}

/** Concedes the game (or with `match`, the match) from the Game menu, and says yes to the confirm. */
export async function concede(page: Page, match = false) {
  await page.getByTestId('game-menu-button').click()
  await page.getByTestId(match ? 'concede-match' : 'concede').click()
  await page.getByTestId('confirm-yes').click()
}

/** Picks a card in a question's list, and presses "Take …" or "Choose …" when one card is all it wants. */
export async function takeCard(card: Locator): Promise<void> {
  const page = card.page()
  await card.click(CLICK)
  const take = page.getByTestId('card-list-dialog').getByRole('button', { name: /^(Take|Choose) (?!none)/ })
  if (await take.count()) await take.click(CLICK)
}

/** Puts triggers that ask for their order on the stack, as they are listed. */
export async function orderAll(page: Page): Promise<void> {
  const rows = page.getByTestId('order-first').locator('button[aria-pressed=false]')
  while (await rows.count()) await rows.first().click(CLICK)
  await page.getByTestId('card-list-dialog').getByTestId('ask-go').click(CLICK)
}

/** Ends a question's list without another pick: Done, Choose none or Take none. */
export const endList = (page: Page) => page.getByTestId('card-list-dialog').locator('.ask-acts button:enabled').first().click(CLICK)
