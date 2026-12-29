import { expect, test } from './test'
import { login, uniqueName } from './helpers'

const say = async (page: import('@playwright/test').Page, text: string) => {
  await page.getByLabel('Lobby message').fill(text)
  await page.getByLabel('Lobby message').press('Enter')
}

test('a player can be muted, unmuted and reported from the lobby chat', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  const [na, nb] = [uniqueName('muA'), uniqueName('muB')]
  // the report is caught on its way out: a server with a webhook must not post it
  const reports: Record<string, unknown>[] = []
  await a.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((m) => {
      const { id, type, payload } = JSON.parse(String(m))
      if (type !== 'feedback') return server.send(m)
      reports.push(payload)
      const refused = reports.length === 1
      ws.send(JSON.stringify({ id, type: refused ? 'error' : 'reply', payload: refused ? { message: 'Wait a few seconds' } : { sent: true } }))
    })
  })
  await login(a, na)
  // on Play the game settings lie over the chat
  await a.getByTestId('nav-tables').click()
  await login(b, nb)
  const chat = a.getByTestId('room-chat')
  await say(b, 'rude words')
  await expect(chat).toContainText('rude words')

  const menuOf = (name: string) => chat.getByRole('button', { name: `${name}: mute or report` }).first()
  await menuOf(nb).click()
  if (process.env.SHOT) await a.screenshot({ path: `${process.env.SHOT}-menu.png` })
  await a.getByRole('menuitem', { name: `Mute ${nb}` }).click()
  await expect(chat).not.toContainText('rude words')
  await say(b, 'more rude words')
  await say(b, 'and more')
  // own lines still come, so the chat is alive
  await say(a, 'peace')
  await expect(chat).toContainText('peace')
  await expect(chat).not.toContainText('more')
  if (process.env.SHOT) await a.screenshot({ path: `${process.env.SHOT}-muted.png` })

  await a.getByRole('button', { name: `Unmute ${nb}` }).click()
  await expect(chat).toContainText('more rude words')
  await say(a, `\\ignore ${nb}`)
  await expect(chat).toContainText(`Muted: ${nb}`)
  await say(a, `\\unignore ${nb}`)
  await expect(chat).toContainText('rude words')

  await menuOf(nb).click()
  await a.getByRole('menuitem', { name: `Report ${nb}` }).click()
  await a.getByTestId('confirm-input').fill('swears at me')
  if (process.env.SHOT) await a.screenshot({ path: `${process.env.SHOT}-report.png` })
  await a.getByTestId('confirm-yes').click()
  // refused once: the question comes back with the reason and the text
  await expect(a.getByTestId('confirm-dialog')).toContainText('Wait a few seconds')
  await expect(a.getByTestId('confirm-input')).toHaveValue('swears at me')
  await a.getByTestId('confirm-yes').click()
  await expect(a.getByTestId('notice')).toContainText(`Your report about ${nb} was sent`)
  expect(reports[1]).toEqual({ type: 'Player Report', title: nb, message: 'swears at me', key: expect.stringMatching(/^[0-9a-f]{32}$/) })
})

test('swear words show as asterisks until Settings lets them through', async ({ page }) => {
  await login(page, uniqueName('swe'))
  const chat = page.getByTestId('room-chat')
  await say(page, 'this shit again, [[Booby Trap]]')
  await expect(chat).toContainText('this **** again, [[Booby Trap]]')
  await page.getByTestId('settings-button').click()
  await page.getByRole('searchbox', { name: 'Find a setting' }).fill('swear')
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-swear.png` })
  await page.getByTestId('comfort-cleanChat').uncheck()
  await page.getByTestId('nav-tables').click()
  await expect(chat).toContainText('this shit again')
})

test('a flood of chat lines is stopped and the sender is told', async ({ page }) => {
  await login(page, uniqueName('flo'))
  for (let i = 0; i < 9; i++) await say(page, `line ${i}`)
  await expect(page.getByText('You are writing too fast')).toBeVisible()
  await expect(page.getByTestId('room-chat')).toContainText('line 7')
  await expect(page.getByTestId('room-chat')).not.toContainText('line 8')
})
