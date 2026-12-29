import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { uniqueName } from './helpers'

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
  // the test setup opens the game settings, which lie over the players
  const drawer = page.getByRole('button', { name: 'Hide the game settings' })
  if (await drawer.isVisible()) await drawer.click()
  await page.getByRole('tab', { name: /Players/ }).click()
}

test('two registered players become friends, one invites the other to a table, and either can end it', async ({ page, browser }) => {
  const [ann, bob] = [uniqueName('an'), uniqueName('bo')]
  const other = await (await browser.newContext()).newPage()
  await register(page, ann)
  await register(other, bob)
  await page.getByLabel('Add a friend by name').fill(bob)
  await page.getByTestId('friends').getByRole('button', { name: 'Ask' }).click()
  await other.getByTestId('friend-ask').getByRole('button', { name: 'Accept' }).click()
  await expect(page.getByTestId('friend').filter({ hasText: bob })).toContainText('in the lobby', { timeout: 15_000 })

  await page.getByRole('button', { name: 'Load: Krenko goblins (Commander)' }).click()
  await page.getByRole('button', { name: 'or open the table to other players' }).click()
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('waiting-card')).toBeVisible()
  await page.getByTestId('friend').getByRole('button', { name: 'Invite' }).click()
  const invite = other.getByTestId('friend-invite')
  await expect(invite).toContainText(`${ann} asks you to their table`)
  await invite.getByRole('button', { name: 'Show the table' }).click()
  await expect(other.locator('[data-testid=table-row].invited')).toBeVisible()

  await other.getByRole('button', { name: `End the friendship with ${ann}` }).click()
  await other.getByRole('button', { name: 'End it' }).click()
  await expect(other.getByTestId('friend')).toHaveCount(0)
  await expect(page.getByTestId('friend')).toHaveCount(0)
})

test('a player who deletes the account is gone from the friends of others', async ({ page, browser }) => {
  const [ann, bob] = [uniqueName('an'), uniqueName('bo')]
  const other = await (await browser.newContext()).newPage()
  await register(page, ann)
  await register(other, bob)
  await page.getByLabel('Add a friend by name').fill(bob)
  await page.getByTestId('friends').getByRole('button', { name: 'Ask' }).click()
  await other.getByTestId('friend-ask').getByRole('button', { name: 'Accept' }).click()
  await expect(other.getByTestId('friend').filter({ hasText: ann })).toBeVisible()
  await page.getByTestId('settings-button').click()
  await page.getByTestId('settings').getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('button', { name: 'Delete my account' }).click()
  await page.getByTestId('delete-account').getByLabel('Password').fill('first-password')
  await page.getByTestId('delete-account').getByRole('button', { name: 'Delete my account' }).click()
  await expect(page.getByTestId('notice')).toContainText('deleted')
  await expect(other.getByTestId('friend')).toHaveCount(0)
})
