import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { playStep } from './helpers'

// Another XMage server, played through the gateway. It needs a test server that lists itself as one, never a public server:
//   docker run -e REMOTE_SERVERS="Self=localhost:17171" -p 18090:8080 xmage-tabletop/server:test, then REMOTE_SELF=1
test.skip(!process.env.REMOTE_SELF, 'needs a test server with REMOTE_SERVERS="Self=localhost:17171", set REMOTE_SELF=1')
test.describe.configure({ timeout: 300_000 })

async function selfLogin(p: Page, name: string) {
  await p.goto('/')
  await p.getByTestId('server-choice').selectOption({ label: 'Self (localhost)' })
  await p.getByPlaceholder(/letters, digits/).fill(name)
  await p.getByRole('button', { name: 'Connect' }).click()
  await expect(p.getByText(`Signed in as ${name} on localhost`)).toBeAttached({ timeout: 40_000 })
}

test('a remote game survives a reload', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  const name = 'Self' + Math.floor(Math.random() * 9000 + 1000)
  await selfLogin(page, name)
  await page.getByRole('button', { name: /Load: Mono red burn/ }).click()
  await page.getByRole('button', { name: 'Duel', exact: true }).click()
  await page.getByLabel('The computer plays').selectOption('same')
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 90_000 })
  for (let i = 0; i < 4; i++) await playStep(page)
  await page.waitForFunction(() => ((globalThis as any).__xmageStore.getState().game?.state?.turn ?? 0) >= 1)
  await page.waitForTimeout(1500)
  await page.reload()
  await selfLogin(page, name)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
})
