import { expect, test } from './test'
import { toMyMain } from './cheats'
import { login, newDuel, playUntil, uniqueName, concede } from './helpers'

test('lobby chat, watching, hand requests and rollback between two players', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  const c = await (await browser.newContext()).newPage()
  for (const p of [a, b, c]) p.on('dialog', (d) => void d.accept())
  const [na, nb, nc] = [uniqueName('lobA'), uniqueName('lobB'), uniqueName('lobC')]
  await login(a, na)
  await login(b, nb)
  await login(c, nc)

  // the room chat and the player list reach everyone
  await a.getByLabel('Lobby message').fill('hello lobby')
  await a.getByLabel('Lobby message').press('Enter')
  await expect(c.getByTestId('room-chat')).toContainText('hello lobby', { timeout: 15_000 })
  await expect(c.getByTestId('room-users')).toContainText(na, { timeout: 15_000 })

  // A opens a passworded table for a human
  for (const p of [a, b]) await p.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('table-options').locator('summary').click()
  await a.getByTestId('table-options').getByLabel('Password').fill('sesame')
  await a.getByTestId('create-table').click()
  await expect(b.getByTestId('table-row').filter({ hasText: na })).toContainText('Password required', { timeout: 15_000 })
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click()
  await b.getByTestId('confirm-input').fill('sesame')
  await b.getByTestId('confirm-yes').click()
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await expect(b.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // C watches the running game
  await c.getByTestId('table-row').filter({ hasText: na }).getByTestId('watch').click({ timeout: 30_000 })
  await c.getByTestId('confirm-input').fill('sesame')
  await c.getByTestId('confirm-yes').click()
  await expect(c.getByTestId('watching-bar')).toBeVisible({ timeout: 30_000 })
  await expect(c.locator('.seat')).toHaveCount(2)

  // A asks to see B's hand, B accepts
  await a.getByTestId('game-menu-button').click()
  await a.getByRole('button', { name: new RegExp(`Ask to see ${nb}`) }).click()
  await expect(b.getByTestId('user-request')).toBeVisible({ timeout: 15_000 })
  await b.getByTestId('user-request').getByRole('button', { name: 'Allow' }).click()

  // A asks to roll back the current turn when A has priority, B is asked and denies it
  const turnOf = async () => Number(((await a.getByTestId('turn').textContent()) ?? '').match(/Turn (\d+)/)?.[1] ?? 0)
  await playUntil([a, b], async () => (await turnOf()) >= 2 && (await a.locator('.prompt[data-prompt=GAME_SELECT]').count()) > 0, 280_000)
  await a.getByTestId('game-menu-button').click()
  await a.getByLabel('How far back').selectOption('1')
  await a.getByTestId('rollback').click()
  await expect(b.getByTestId('user-request')).toContainText(/rollback/i, { timeout: 15_000 })
  await b.getByTestId('user-request').getByRole('button', { name: 'Deny' }).click()

  // C stops watching, A concedes the whole match from the menu
  await c.getByTestId('stop-watching').click()
  await expect(c.getByTestId('board')).toHaveCount(0)
  await concede(a, true)
  await expect(b.getByTestId('game-over')).toContainText('You won', { timeout: 30_000 })
})

test('the Free For All fill seats three computers', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('quad'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByRole('button', { name: 'Free For All', exact: true }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('.seat.theirs')).toHaveCount(3)
  await concede(page)
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 30_000 })
})

test('a best-of-three match asks for the deck between games', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await login(page, uniqueName('bo3'))
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await page.getByTestId('table-options').locator('summary').click()
  await page.getByTestId('table-options').getByLabel('Games to win').fill('2')
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  await concede(page)
  await page.getByRole('button', { name: 'Back to the lobby' }).or(page.getByTestId('sideboarding')).first().waitFor({ timeout: 30_000 })
  const sideboarding = page.getByTestId('sideboarding')
  await expect(sideboarding).toBeVisible({ timeout: 30_000 })
  await sideboarding.getByTestId('submit-deck').click()
  await expect(sideboarding).toHaveCount(0)
  // the second game starts with a fresh board
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('.prompt[data-prompt]')).toBeVisible({ timeout: 30_000 })
})

test('a finished game can be replayed from the finished matches list', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const me = uniqueName('rply')
  await login(page, me)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  // the engine saves the game while it runs: answer who starts and the mulligan first, an instant concede leaves nothing to replay
  await toMyMain(page)
  // a land drop: the replay keeps no state for a plain pass, so it needs an action to step through
  await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().dispatchEvent('click')
  await expect(page.getByTestId('log')).toContainText(`${me} plays`)
  await concede(page)
  await expect(page.getByTestId('game-over')).toBeVisible({ timeout: 30_000 })
  await page.getByTestId('back-to-lobby').click()

  // the list holds every finished match on the server, take this player's
  await page.getByTestId('nav-replays').click()
  await expect(page.getByTestId('replay-help')).toHaveText(/step back or forward, jump ten steps ahead, or Play to step once a second/)
  await expect(page.getByTestId('replay-help')).not.toContainText(/timeline|speed|turn/)
  const replay = page.getByTestId('finished-matches').locator('.replay-row', { has: page.locator('.rr-yours') }).getByTestId('replay').first()
  await expect(replay).toBeVisible({ timeout: 40_000 })
  await replay.click()
  await expect(page.getByTestId('replay-bar')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('.seat')).toHaveCount(2)
  await page.getByTestId('replay-next').click()
  // the controls the Replays page describes (G3): previous, next, ten ahead, play and pause, stop
  await page.getByTestId('replay-previous').click()
  await page.getByTestId('replay-play').click()
  await expect(page.getByTestId('replay-play')).toHaveText('Pause')
  await page.getByTestId('replay-play').click()
  await expect(page.getByTestId('replay-play')).toHaveText('Play')
  // last: in a short game it reaches the end, where Play and Next are off
  await page.getByRole('button', { name: 'Ten ahead' }).click()
  await page.getByTestId('replay-stop').click()
  await expect(page.getByTestId('board')).toHaveCount(0)
})

test('the lobby chat is an edge while nobody spoke, and stays open once opened', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.getItem('test.kept') || (sessionStorage.setItem('test.kept', '1'), localStorage.removeItem('xmage.chatOpen')))
  await login(page, uniqueName('edge'))
  await expect(page.getByTestId('room-chat')).toHaveCount(0)
  // the open game settings leave Play in reach
  await page.getByRole('button', { name: /^Commander Free For All/ }).click({ trial: true })
  await page.getByRole('button', { name: /^Tables/ }).click()
  await page.getByTestId('social-open').click()
  await expect(page.getByTestId('room-chat')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('xmage.chatOpen'))).toBe('1')
  await page.getByTestId('social-fold').click()
  await expect(page.getByTestId('room-chat')).toHaveCount(0)
})

test('the lobby chat shows accented letters as typed', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage()
  const [me, you] = [uniqueName('acca'), uniqueName('accb')]
  await login(page, me)
  await login(other, you)
  for (const p of [page, other]) await p.getByTestId('all-options').getByRole('button', { name: 'Done' }).click()
  await page.getByPlaceholder('Say something to the lobby').fill('café für Jötun & <b>')
  await page.keyboard.press('Enter')
  await expect(other.locator('.chat-line', { hasText: me }).filter({ hasText: 'für' })).toContainText('café für Jötun & <b>')
})
