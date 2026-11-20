import { expect, type Page } from '@playwright/test'
import { login, newDuel, uniqueName } from './helpers'

// Scenarios that seed a board with the engine's cheats. They need the test-mode dev stack, see docker/compose.dev.yml:
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-

export const cheatsEnabled = !!process.env.CHEATS

interface Snapshot {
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
    await page.getByRole('button', { name: 'Commander duel', exact: true }).click()
    await page.getByLabel('The computer plays').selectOption('same')
  } else await newDuel(page)
  await page.getByRole('button', { name: 'Create table' }).click()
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
