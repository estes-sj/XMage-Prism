import { type Page } from '@playwright/test'
import { login, newDuel, uniqueName } from './helpers'
import { expect, test } from './test'
import pkg from '../package.json' with { type: 'json' }

/** the server's messages as this test sets them, asked again every half second */
async function serverSays(page: Page, messages: () => string[], released = () => '') {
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
      if (asked.delete(reply.id)) Object.assign(reply.payload, { messages: messages(), released: released() })
      ws.send(JSON.stringify(reply))
    })
  })
  // only the minute between two asks is shortened
  await page.addInitScript(() => {
    const every = window.setInterval
    window.setInterval = ((f: TimerHandler, ms?: number, ...a: unknown[]) => every(f, ms === 60_000 ? 500 : ms, ...a)) as typeof window.setInterval
  })
}

test('a server message that starts with ! is a banner on every lobby page, and comes and goes while the lobby is open', async ({ page }) => {
  let messages = ['Welcome']
  await serverSays(page, () => messages)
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

test('a new version is a banner that leads to its changes, or loads them on a page from before it', async ({ page }) => {
  let released: string = pkg.version
  await serverSays(page, () => [], () => released)
  await login(page, uniqueName('news'))
  const banner = page.getByTestId('released')
  await expect(banner).toContainText(`Version ${pkg.version} has been released`)
  await banner.getByRole('button', { name: /see what’s changed/ }).click()
  await expect(page.getByTestId('whats-changed')).toBeVisible()
  await expect(banner).toHaveCount(0)
  await page.getByTestId('nav-tables').click()
  released = '99.0.0'
  await expect(banner.getByRole('button', { name: /load it/ })).toBeVisible()
  released = ''
  await expect(banner).toHaveCount(0)
})

test('an alert pops up in the lobby and in a game until it is closed, once in this browser', async ({ page }) => {
  let messages = ['!Coming soon: <b>more rooms</b>']
  await serverSays(page, () => messages)
  await login(page, uniqueName('update'))
  const update = page.getByTestId('server-update')
  await expect(update).toHaveText(/^!Coming soon: more rooms \(click to close\)$/)
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-lobby.png` })
  await update.getByRole('button', { name: 'Close' }).click()
  await expect(update).toHaveCount(0)
  await expect(page.getByTestId('server-alert')).toBeVisible()
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  messages = ['!Coming soon: <b>more rooms</b>', '!Server update: v9 comes at 4:00 AM EST']
  await expect(update).toHaveCount(1)
  await expect(update).toContainText('v9 comes at 4:00 AM EST')
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-game.png` })
  await update.getByRole('button', { name: 'Close' }).click()
  await page.waitForTimeout(1500)
  await expect(update).toHaveCount(0)
  // another time is news again
  messages = ['!Server update: v9 comes at 5:00 AM EST']
  await expect(update).toContainText('5:00 AM')
  await update.getByRole('button', { name: 'Close' }).click()
  // signed in again, the lobby has the banner and nothing pops up
  await login(page, uniqueName('again'))
  await expect(page.getByTestId('server-alert')).toContainText('5:00 AM')
  await page.waitForTimeout(1500)
  await expect(update).toHaveCount(0)
})

test('an alert stays above the panels while the lobby changes view', async ({ page }) => {
  await serverSays(page, () => ['!Restart at 22:00 UTC'])
  await login(page, uniqueName('above'))
  await expect(page.getByTestId('server-update')).toBeVisible()
  const layer = await page.evaluate(async () => {
    const change = document.startViewTransition(() => undefined)
    await change.ready
    return getComputedStyle(document.documentElement, '::view-transition-group(toasts)').zIndex
  })
  expect(layer).toBe('1')
})

test('long server messages stay on a small screen and can be closed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await serverSays(page, () => ['!' + 'The server has much to tell. '.repeat(25), '!Read https://example.org/' + 'a'.repeat(120)])
  await login(page, uniqueName('long'))
  const toasts = page.locator('.toast:not(.out)')
  await expect(toasts).toHaveCount(2)
  for (const box of await toasts.evaluateAll((all) => all.map((t) => t.getBoundingClientRect().toJSON()))) {
    expect(box.left).toBeGreaterThanOrEqual(0)
    expect(box.right).toBeLessThanOrEqual(320)
    expect(box.top).toBeGreaterThanOrEqual(0)
  }
  await toasts.last().getByRole('button', { name: 'Close' }).click()
  await toasts.last().getByRole('button', { name: 'Close' }).click()
  await expect(toasts).toHaveCount(0)
})
