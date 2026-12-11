import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// Registering is optional. A registered name gets a recovery code that resets a forgotten password.

async function register(page: Page, name: string, password: string) {
  await page.goto('/')
  await page.getByPlaceholder(/letters, digits/).fill(name)
  await page.getByPlaceholder('at least 8 characters').or(page.getByPlaceholder('only if the name is registered')).fill(password)
  await page.getByLabel('Register this name with that password').check()
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  const dialog = page.getByTestId('recovery-code')
  await expect(dialog).toBeVisible()
  const code = (await page.getByTestId('recovery-code-value').textContent())!
  expect(code).toMatch(/^([A-Z2-9]{4}-){4}[A-Z2-9]{4}$/)
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeDisabled()
  await page.getByTestId('recovery-saved').check()
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  return code
}

async function signOut(page: Page) {
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
}

async function forgot(page: Page, name: string, code: string, password: string) {
  await page.getByTestId('forgot-link').click()
  const dialog = page.getByTestId('forgot-password')
  await dialog.getByLabel('Username').fill(name)
  await dialog.getByLabel('Recovery code').fill(code)
  await dialog.getByLabel('New password').fill(password)
  await dialog.getByRole('button', { name: 'Set the new password' }).click()
  return dialog
}

test('a registered name resets its password with the recovery code, which works once', async ({ page }) => {
  const name = uniqueName('rec')
  const code = await register(page, name, 'first-password')
  await signOut(page)

  // a wrong code is refused, with one message
  const dialog = await forgot(page, name, 'AAAA-BBBB-CCCC-DDDD-EEEE', 'second-password')
  await expect(page.getByRole('alert')).toContainText('do not match')
  await dialog.getByLabel('Recovery code').fill(code.toLowerCase().replace(/-/g, ' '))
  await dialog.getByRole('button', { name: 'Set the new password' }).click()

  // the right one signs in with the new password and gives a fresh code
  const fresh = (await page.getByTestId('recovery-code-value').textContent())!
  expect(fresh).not.toBe(code)
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  await signOut(page)

  // the old password no longer works, the new one does
  await page.getByPlaceholder(/letters, digits/).fill(name)
  await page.getByPlaceholder('only if the name is registered').fill('first-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByRole('alert')).toContainText('Wrong password')
  await page.getByPlaceholder('only if the name is registered').fill('second-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  await signOut(page)

  // the old code is spent
  await forgot(page, name, code, 'third-password')
  await expect(page.getByRole('alert')).toContainText('do not match')
})

test('a signed in player changes the password and asks for a new code', async ({ page }) => {
  const name = uniqueName('chg')
  const code = await register(page, name, 'first-password')
  await page.getByTestId('user-menu').click()
  await page.getByTestId('account-button').click()
  const dialog = page.getByTestId('account')
  await dialog.getByLabel('Current password').fill('not-my-password')
  await dialog.getByLabel('New password').fill('second-password')
  await dialog.getByRole('button', { name: 'Change password' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Wrong password')
  await dialog.getByLabel('Current password').fill('first-password')
  await dialog.getByRole('button', { name: 'Change password' }).click()
  const changed = (await page.getByTestId('recovery-code-value').textContent())!
  expect(changed).not.toBe(code)
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()

  await page.getByTestId('user-menu').click()
  await page.getByTestId('account-button').click()
  await page.getByTestId('account').getByLabel('Current password').fill('second-password')
  await page.getByTestId('account').getByRole('button', { name: 'New recovery code' }).click()
  const renewed = (await page.getByTestId('recovery-code-value').textContent())!
  expect(renewed).not.toBe(changed)
})

test('after five wrong codes the name is locked for a while, even for the right code', async ({ page }) => {
  const name = uniqueName('lck')
  const code = await register(page, name, 'first-password')
  await signOut(page)
  const dialog = await forgot(page, name, 'AAAA-BBBB-CCCC-DDDD-EEEE', 'second-password')
  for (let i = 1; i < 5; i++) await dialog.getByRole('button', { name: 'Set the new password' }).click()
  await dialog.getByLabel('Recovery code').fill(code)
  await expect(async () => {
    await dialog.getByRole('button', { name: 'Set the new password' }).click()
    await expect(page.getByRole('alert')).toContainText('Too many wrong codes', { timeout: 1000 })
  }).toPass({ timeout: 10_000 })
})

test('after five wrong passwords the name is locked for a while, even for the right password', async ({ page }) => {
  const name = uniqueName('pwl')
  await register(page, name, 'first-password')
  await signOut(page)
  await page.getByPlaceholder(/letters, digits/).fill(name)
  for (let i = 0; i < 5; i++) {
    await page.getByPlaceholder('only if the name is registered').fill(`wrong-password-${i}`)
    await page.getByRole('button', { name: 'Enter the lobby' }).click()
    await expect(page.getByRole('alert')).toContainText('Wrong password')
    await page.getByRole('alert').click()
  }
  await page.getByPlaceholder('only if the name is registered').fill('first-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByRole('alert')).toContainText('Too many wrong passwords')
})

test('playing without registering still works, and shows no account button', async ({ page }) => {
  await login(page, uniqueName('anon'))
  await expect(page.getByTestId('account-button')).toHaveCount(0)
})
