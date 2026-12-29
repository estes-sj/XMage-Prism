import { expect, test } from './test'
import { login, uniqueName } from './helpers'

test('who was here before hears once that the Privacy page changed, a new player does not', async ({ page, browser }) => {
  // a browser from 0.9.6: it knows a name, and nothing of the change
  await page.goto('/')
  await page.evaluate(() => (localStorage.removeItem('xmage.legalSeen'), localStorage.setItem('xmage.username', 'ann'), localStorage.setItem('xmage.setupDone', '1')))
  await page.reload()
  await login(page, uniqueName('old'))
  const notice = page.getByTestId('legal-notice')
  await expect(notice).toContainText('Our Privacy page changed on')
  // also on another page of the lobby
  await page.getByTestId('nav-tables').click()
  await expect(notice).toBeVisible()
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-bar.png` })
  await notice.getByRole('button', { name: 'What changed' }).click()
  await expect(page.getByTestId('legal-changes').getByRole('listitem')).not.toHaveCount(0)
  if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-list.png` })
  await page.getByTestId('legal-changes').getByRole('button', { name: 'OK' }).click()
  await expect(notice).toHaveCount(0)
  await page.reload()
  await login(page, uniqueName('old'))
  await expect(notice).toHaveCount(0)

  const fresh = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage()
  await login(fresh, uniqueName('new'))
  await fresh.reload()
  await login(fresh, uniqueName('new'))
  await expect(fresh.getByTestId('legal-notice')).toHaveCount(0)
})
