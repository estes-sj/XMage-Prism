import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { uniqueName } from './helpers'

// Checks for the release review findings, one test or more per ID.

async function registerUntilCode(page: Page) {
  await page.goto('/')
  await page.getByPlaceholder(/letters, digits/).fill(uniqueName('rc'))
  await page.getByPlaceholder('at least 8 characters').or(page.getByPlaceholder('only if the name is registered')).fill('password123')
  await page.getByLabel('Register this name with that password').check()
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByTestId('recovery-code')).toBeVisible()
}

test('A3: a refused copy of the recovery code says so, selects the code and leaves "I saved it" unchecked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copy')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
  const selected = await page.evaluate(() => window.getSelection()?.toString().trim())
  expect(selected).toBe((await page.getByTestId('recovery-code-value').textContent())!.trim())
})

test('A3: without a clipboard the copy fails the same way', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy-status')).toContainText('would not copy')
})

test('A3: a successful copy says Copied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } })
  })
  await registerUntilCode(page)
  await page.getByTestId('recovery-copy').click()
  await expect(page.getByTestId('recovery-copy')).toHaveText('Copied')
  await expect(page.getByTestId('recovery-copy-status')).toHaveText('')
  await expect(page.getByTestId('recovery-saved')).not.toBeChecked()
})
