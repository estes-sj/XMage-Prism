import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Needs a server whose FEEDBACK_NAMES holds this name, still free: it is registered here
const BOSS = process.env.FEEDBACK_NAME ?? ''
test.skip(!BOSS, 'set FEEDBACK_NAME to a free name from the server\'s FEEDBACK_NAMES')

async function register(page: Page, name: string) {
  await page.addInitScript(() => localStorage.setItem('xmage.setupDone', '1'))
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill('first-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await page.getByRole('button', { name: 'Keep these' }).click()
}
const rpc = (page: Page, what: string, payload: object) =>
  page.evaluate(([w, p]) => (globalThis as any).__xmageStore.getState().rpc(w, p).then(() => 'ok', (e: Error) => e.message), [what, payload] as const)

test('an answer to feedback reaches the inbox of its player only', async ({ page, browser }) => {
  const [ann, bob, guest] = [uniqueName('an'), uniqueName('bo'), uniqueName('gu')]
  const [other, visitor, boss] = await Promise.all([1, 2, 3].map(async () => (await browser.newContext()).newPage()))
  await register(page, ann)
  await register(other, bob)
  await register(boss, BOSS)
  await login(visitor, guest)
  // the server takes one message every five seconds
  await expect.poll(() => rpc(page, 'feedback', { type: 'Question', title: `Hand of ${ann}`, message: 'I cannot click my hand' }), { timeout: 30_000, intervals: [3000] }).toBe('ok')

  // nobody else may read or answer, or see the analytics
  expect(await rpc(other, 'analytics', { days: 7 })).toContain('Only the people who run this server')
  for (const p of [page, visitor]) expect(await rpc(p, 'feedbackList', {})).not.toBe('ok')
  expect(await rpc(other, 'feedbackAnswer', { id: 'x', text: 'y' })).toContain('Only the people who run this server')
  await other.getByTestId('user-menu').click()
  await expect(other.getByTestId('inbox-button')).toBeVisible()
  await expect(other.getByTestId('answers-button')).toHaveCount(0)

  // the engine stores it a moment after it said yes
  await expect.poll(() => boss.evaluate(() => (globalThis as any).__xmageStore.getState().rpc('feedbackList', {}).then((r: unknown) => JSON.stringify(r)))).toContain(ann)
  await boss.getByTestId('user-menu').click()
  await boss.getByTestId('answers-button').click()
  const item = boss.getByTestId('answer-item').filter({ hasText: ann })
  await item.getByRole('button', { name: 'Answer' }).click()
  await item.getByLabel(`Your answer to ${ann}`).fill('Tap it a little longer.\nFixed in 0.10.0.')
  if (process.env.PICTURE) await boss.screenshot({ path: `${process.env.PICTURE}-boss.png` })
  await item.getByRole('button', { name: 'Send' }).click()
  await expect(item).toContainText('answered')

  // it comes without a reload, stays new until read, and is still there after one
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-bar.png` })
  await page.getByTestId('inbox-bar').getByRole('button', { name: 'Read' }).click()
  await expect(page.getByTestId('inbox-message')).toContainText('Fixed in 0.10.0.')
  await expect(page.getByTestId('inbox-message')).toContainText('new')
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-inbox.png` })
  await page.getByTestId('inbox').getByRole('button', { name: 'Close', exact: true }).last().click()
  await expect(page.getByTestId('inbox-bar')).toHaveCount(0)
  await expect(other.getByTestId('inbox-bar')).toHaveCount(0)
  expect(await other.evaluate(() => (globalThis as any).__xmageStore.getState().inbox.messages)).toEqual([])

  await boss.goto('/#/analytics')
  await expect(boss.getByTestId('analytics')).toContainText('Online at the peak')
})
