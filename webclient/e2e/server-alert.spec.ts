import { login, uniqueName } from './helpers'
import { expect, test } from './test'

test('a server message that starts with ! is a banner on every lobby page, and comes and goes while the lobby is open', async ({ page }) => {
  let messages = ['Welcome']
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer()
    const asked = new Set<string>()
    ws.onMessage((m) => {
      const { id, type } = JSON.parse(String(m))
      if (type === 'serverMessages') asked.add(id)
      server.send(m)
    })
    server.onMessage((m) => {
      const reply = JSON.parse(String(m))
      if (asked.delete(reply.id)) reply.payload.messages = messages
      ws.send(JSON.stringify(reply))
    })
  })
  // only the minute between two asks is shortened
  await page.addInitScript(() => {
    const every = window.setInterval
    window.setInterval = ((f: TimerHandler, ms?: number, ...a: unknown[]) => every(f, ms === 60_000 ? 500 : ms, ...a)) as typeof window.setInterval
  })
  await login(page, uniqueName('alert'))
  const alert = page.getByTestId('server-alert')
  await expect(page.getByTestId('motd')).toContainText('Welcome')
  await expect(alert).toHaveCount(0)

  messages = ['!Restart about <b>22:00 UTC</b>', 'Welcome']
  await expect(alert).toHaveText('Restart about 22:00 UTC')
  await expect(page.getByTestId('motd')).toContainText('Welcome')
  await page.getByTestId('nav-tables').click()
  await expect(alert).toBeVisible()
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })

  messages = ['Welcome']
  await expect(alert).toHaveCount(0)
})
