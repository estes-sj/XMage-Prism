import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Text another player or a deck file controls must show as text, never run as a page. Each markup string here would set
// window.__pwn or draw an element with a known id if the page took it for HTML.
const MARKUP = '<img id="xss-img" src="x" onerror="window.__pwn=1"><script>window.__pwn=2</script>'

test('markup in the lobby chat and in a decklist shows as text and runs nothing', async ({ page }) => {
  await login(page, uniqueName('xss'))

  // a second client writes the chat line, as another player would
  const url = new URL('/ws', page.url()).href.replace(/^http/, 'ws')
  const other = new WebSocket(url)
  const calls = new Map<string, (m: { payload: Record<string, unknown> }) => void>()
  other.onmessage = (e) => {
    const m = JSON.parse(String(e.data))
    if (m.id) calls.get(m.id)?.(m)
  }
  await new Promise((r) => (other.onopen = r))
  let n = 0
  const call = (type: string, payload: object) =>
    new Promise<Record<string, unknown>>((resolve) => {
      const id = `x${n++}`
      calls.set(id, (m) => resolve(m.payload))
      other.send(JSON.stringify({ id, type, payload }))
    })
  await call('connect', { username: uniqueName('xsq') })
  const { chatId } = (await call('chatFindByRoom', {})) as { chatId: string }
  await call('chatJoin', { chatId })
  await call('chatSend', { chatId, message: MARKUP })

  await expect(page.getByTestId('room-chat')).toContainText('<img id="xss-img"', { timeout: 15_000 })
  other.close()

  await page.getByTestId('open-editor').click()
  await page.getByRole('button', { name: 'Import' }).click()
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill(`4 ${MARKUP}`)
  await imp.getByRole('button', { name: 'Read it' }).click()
  await expect(imp).toContainText('<img id="xss-img"')

  expect(await page.locator('#xss-img').count()).toBe(0)
  expect(await page.evaluate(() => (globalThis as unknown as { __pwn?: number }).__pwn)).toBeUndefined()
})
