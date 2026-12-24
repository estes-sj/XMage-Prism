import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { playStep } from './helpers'

// Another XMage server, played through the gateway. It needs a test server that lists itself as one, never a public server:
//   docker run -e REMOTE_SERVERS="Self=localhost:17171" -p 18090:8080 xmage-prism/server:test, then REMOTE_SELF=1
test.skip(!process.env.REMOTE_SELF, 'needs a test server with REMOTE_SERVERS="Self=localhost:17171", set REMOTE_SELF=1')
test.describe.configure({ timeout: 300_000 })

async function selfLogin(p: Page, name: string) {
  await p.goto('/')
  const self = p.getByTestId('server-choice').getByRole('radio', { name: /Self/ })
  // open by itself after a reload, when another server was the last choice
  await expect(p.getByTestId('server-fold')).toBeVisible()
  if (!(await self.isVisible())) await p.getByTestId('server-fold').locator('summary').click()
  await self.check()
  await p.getByPlaceholder('Pick any name').fill(name)
  await p.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(p.getByText(`Signed in as ${name} on localhost`)).toBeAttached({ timeout: 40_000 })
}

test('a remote game survives a reload', async ({ browser }) => {
  // computers are greyed out on another server (the XMage beta has none), so two people play
  const [page, other] = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()))
  for (const p of [page, other]) p.on('dialog', (d) => void d.accept())
  const name = 'Self' + Math.floor(Math.random() * 9000 + 1000)
  const name2 = 'Selg' + Math.floor(Math.random() * 9000 + 1000)
  await selfLogin(page, name)
  await selfLogin(other, name2)
  for (const p of [page, other]) await p.getByRole('button', { name: /Load: Mono red burn/ }).click()
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByTestId('create-table').click()
  await other.getByTestId('table-row').filter({ hasText: name }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await page.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  await expect(other.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  for (let i = 0; i < 4; i++) await Promise.all([playStep(page), playStep(other)])
  await page.waitForFunction(() => ((globalThis as any).__xmageStore.getState().game?.state?.turn ?? 0) >= 1)
  await page.waitForTimeout(1500)
  await page.reload()
  await selfLogin(page, name)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
})

test('with HOSTED_URL set, the sign-in page can send you to that XMage Prism', async ({ page }) => {
  await page.route('https://tabletop.example.org/**', (r) => r.fulfill({ body: '<title>other tabletop</title>', contentType: 'text/html' }))
  await page.goto('/')
  const choice = page.getByTestId('server-choice')
  const hosted = choice.locator('input[value=hosted]')
  await expect(choice.locator('input').last()).toBeAttached()
  await page.waitForTimeout(500) // the server's list arrives with config.json
  test.skip(!(await hosted.count()), 'needs a test server with HOSTED_URL=https://tabletop.example.org')
  await page.getByTestId('server-fold').locator('summary').click()
  await hosted.check()
  await page.getByRole('button', { name: /Go there|Enter the lobby/ }).first().click()
  await expect(page).toHaveURL(/tabletop\.example\.org/)
})
