import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Needs a server whose FEEDBACK_NAMES holds this name, still free: it is registered here
const BOSS = process.env.FEEDBACK_NAME ?? ''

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
  test.skip(!BOSS, 'set FEEDBACK_NAME to a free name from the server\'s FEEDBACK_NAMES')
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
  await expect(boss.getByTestId('analytics')).toContainText('Registered players')
  await expect(boss.getByRole('img', { name: /^Unique visitors by day.*Registered: \d+, Guests: [1-9]/ })).toBeVisible()
})

test('a guest finds the answer in the same browser under any name, and an account made there keeps it', async ({ page, browser }) => {
  const box = process.env.DEV_CONTAINER ?? ''
  test.skip(!box, 'set DEV_CONTAINER to the server\'s container')
  const ann = uniqueName('gu')
  await login(page, ann)
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Send feedback' }).click()
  const form = page.getByTestId('feedback')
  await expect(form).toContainText('in this browser, for 30 days')
  await form.getByLabel('Title').fill('My hand')
  await form.getByLabel(/Message|What happened/).fill('I cannot click it')
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-guest.png` })
  // the server takes one message every 30 seconds from one address, and the test before this one sent some
  await expect(async () => {
    if (await page.getByTestId('feedback-send').isVisible()) await page.getByTestId('feedback-send').click()
    await expect(page.getByTestId('feedback-done')).toBeVisible({ timeout: 2000 })
  }).toPass({ intervals: [3000], timeout: 45_000 })
  const key = await page.evaluate(() => localStorage.getItem('xmage.guestInbox')!)
  const number = `guest-${createHash('sha256').update(key).digest('hex').slice(0, 16)}`
  execFileSync('node', ['../Mage.Server.WebGateway/tools/answer.mjs', box, number, 'My hand', 'Fixed in 0.10.0'])

  // the next one to take the name reads nothing
  await page.evaluate(() => (globalThis as any).__xmageStore.getState().disconnect())
  const other = await (await browser.newContext()).newPage()
  await login(other, ann)
  await other.waitForTimeout(1000)
  await expect(other.getByTestId('inbox-bar')).toHaveCount(0)

  // the same browser does, also under another name, and the account made there takes it along
  await login(page, uniqueName('gv'))
  await expect(page.getByTestId('inbox-bar')).toBeVisible()
  await page.evaluate(() => (globalThis as any).__xmageStore.getState().disconnect())
  await register(page, uniqueName('ac'))
  await page.getByTestId('inbox-bar').getByRole('button', { name: 'Read' }).click()
  await expect(page.getByTestId('inbox-message')).toContainText('Fixed in 0.10.0')
  await expect(page.getByTestId('inbox')).toContainText('Only you see this')
  await expect.poll(() => rpc(page, 'inbox', {})).toBe('ok')
})
