import type { Browser } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// With High detail a game is played in the room of its table, the same for everyone, whatever each player chose alone.
async function duel(browser: Browser, room?: string) {
  const [a, b] = await Promise.all(
    ['manor', 'library'].map(async (arena) => {
      const page = await (await browser.newContext()).newPage()
      await page.addInitScript((arena) => {
        localStorage.setItem('xmage.setupDone', '1')
        localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena, view: '2d' }, engine: {} }))
        // the still picture is enough here
        const real = HTMLCanvasElement.prototype.getContext as (kind: string, options?: unknown) => RenderingContext | null
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: unknown) {
          return kind.startsWith('webgl') ? null : real.call(this, kind, options)
        } as typeof HTMLCanvasElement.prototype.getContext
      }, arena)
      return page
    }),
  )
  const name = uniqueName('roomA')
  await Promise.all([login(a, name), login(b, uniqueName('roomB'))])
  for (const page of [a, b]) {
    await page.getByRole('button', { name: 'Commander Duel', exact: true }).click()
    await page.getByRole('button', { name: /Load: Krenko goblins/ }).click()
  }
  await a.getByTestId('table-options').locator('summary').click()
  await expect(a.getByTestId('table-arena')).toHaveValue('random')
  if (room) await a.getByTestId('table-arena').selectOption(room)
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: name }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  const seen = (page: typeof a) => page.getByTestId('live-arena').evaluate((e) => /arenas\/(\w+)\.webp/.exec((e as HTMLElement).style.backgroundImage)?.[1])
  for (const page of [a, b]) await expect(page.getByTestId('live-arena')).toBeAttached({ timeout: 60_000 })
  return { a, b, seen }
}

test('both players see the room the table was made with', async ({ browser }) => {
  const { a, b, seen } = await duel(browser, 'tavern')
  for (const page of [a, b]) await expect.poll(() => seen(page)).toBe('tavern')
})

test('a random room is the same for both players', async ({ browser }) => {
  const { a, b, seen } = await duel(browser)
  await expect.poll(async () => (await seen(a)) === (await seen(b))).toBe(true)
})

test('with each player’s own, both keep the room they chose', async ({ browser }) => {
  const { a, b, seen } = await duel(browser, 'own')
  await expect.poll(() => seen(a)).toBe('manor')
  await expect.poll(() => seen(b)).toBe('library')
})
