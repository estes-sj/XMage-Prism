import { expect, test } from './test'
import { login, newDuel, uniqueName } from './helpers'

test.describe.configure({ timeout: 90_000 })

const inGame = (page: import('@playwright/test').Page) => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => { game: { gameId: string; state: unknown } | null } } }).__xmageStore.getState().game)
const toLobby = (page: import('@playwright/test').Page) => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => { leaveGame: () => void } } }).__xmageStore.getState().leaveGame())

test('a second game with computers asks: back to the old one, or concede it', async ({ page }) => {
  await login(page, uniqueName('one'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  const play = page.getByTestId('create-table')
  await play.click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  const first = (await inGame(page))!.gameId

  // as after the browser's way back: the game goes on without this page
  await toLobby(page)
  await play.click()
  await page.getByRole('button', { name: 'Go back to your game' }).click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 })
  expect((await inGame(page))!.gameId).toBe(first)

  // the server refuses a page that does not ask
  const refused = await page.evaluate(async () => {
    const s = (globalThis as unknown as { __xmageStore: { getState: () => { deckText: string; rpc: (t: string, p: object) => Promise<unknown> } } }).__xmageStore.getState()
    return s.rpc('createTable', { gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: s.deckText, seats: ['COMPUTER_MAD'] }).then(() => 'made', (e: Error) => e.message)
  })
  expect(refused).toContain('You already have a game')

  await toLobby(page)
  await play.click()
  await page.getByRole('button', { name: 'Concede it and start the new one' }).click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  expect((await inGame(page))!.gameId).not.toBe(first)

  // giving up a game is losing it, not quitting: the player list would show that as a percentage
  const me = () => page.evaluate(async () => {
    const s = (globalThis as unknown as { __xmageStore: { getState: () => { username: string; rpc: (t: string) => Promise<{ users: { name: string; matchHistory: string }[] }> } } }).__xmageStore.getState()
    return (await s.rpc('roomUsers')).users.find((u) => u.name === s.username)?.matchHistory
  })
  await expect.poll(me, { timeout: 30_000 }).toBe('1')
})
