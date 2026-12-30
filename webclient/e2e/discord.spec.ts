import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// The links to the server's Discord server, there only with a DISCORD_INVITE_LINK on the server.

const LINK = 'https://discord.gg/a-test'
const config = (page: import('@playwright/test').Page, discordUrl: string) => page.route('**/config.json', (r) => r.fulfill({ json: { discordUrl } }))

test('the Discord link is on the sign-in page, in the menu, the feedback window, About and the Terms', async ({ page }) => {
  await config(page, LINK)
  await page.goto('/#/terms')
  await expect(page.getByRole('link', { name: 'Discord server' })).toHaveAttribute('href', LINK)
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Discord' })).toHaveAttribute('href', LINK)
  await login(page, uniqueName('dc'))
  await page.getByTestId('user-menu').click()
  await expect(page.getByTestId('discord-button')).toBeVisible()
  await page.getByRole('menuitem', { name: 'Send feedback' }).click()
  await expect(page.getByTestId('feedback-discord')).toHaveAttribute('href', LINK)
  await page.keyboard.press('Escape')
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'About' }).click()
  await expect(page.getByRole('link', { name: 'Discord' })).toHaveAttribute('href', LINK)
})

test('without the setting there is no Discord link', async ({ page }) => {
  await config(page, '')
  await login(page, uniqueName('dc'))
  await page.getByTestId('user-menu').click()
  const feedback = page.getByRole('menuitem', { name: 'Send feedback' })
  await expect(feedback).toBeVisible()
  await expect(page.getByTestId('discord-button')).toHaveCount(0)
  await feedback.click()
  await expect(page.getByTestId('feedback')).toBeVisible()
  await expect(page.getByTestId('feedback-discord')).toHaveCount(0)
})

test('Patreon and Buy me a coffee are on the sign-in page and in About, Patreon also in the menu', async ({ page }) => {
  const both = async () => {
    await expect(page.getByRole('link', { name: 'Patreon' })).toHaveAttribute('href', 'https://www.patreon.com/xmageprism')
    await expect(page.getByRole('link', { name: 'Buy me a coffee' })).toBeVisible()
  }
  await page.goto('/')
  await both()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-login.png` })
  await login(page, uniqueName('pt'))
  await page.getByTestId('user-menu').click()
  await expect(page.getByTestId('patreon-button')).toBeVisible()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-menu.png` })
  await page.getByRole('menuitem', { name: 'About' }).click()
  await both()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-about.png` })
})
