import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { login, uniqueName } from './helpers'

/** A browser with settings from before High detail, on a device that draws the test picture at once, or not at all well. */
async function oldPlayer(page: Page, fast = true, calm = false) {
  await page.addInitScript(([fast, calm]) => {
    const gl = WebGL2RenderingContext.prototype
    const real = gl.getParameter
    gl.getParameter = function (n: number) { return n === 0x9246 || n === this.RENDERER ? (fast ? 'Test card' : 'SwiftShader') : real.call(this, n) }
    gl.readPixels = () => undefined
    if (sessionStorage.getItem('old')) return
    sessionStorage.setItem('old', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { theme: 'island', handScale: 1.2, animations: true, calm, tips: false } }))
  }, [fast, calm])
  await login(page, uniqueName('old'))
}
const offer = (page: Page) => page.getByTestId('detail-offer')
const ui = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('xmage.settings.v1')!) as { ui: Record<string, unknown> }).ui)

for (const [answer, highDetail] of [['No', false], ['Yes', true]] as const)
  test(`an old player answers ${answer} to High detail, and is not asked again`, async ({ page }) => {
    const told: string[] = []
    page.on('websocket', (ws) => ws.on('framesent', (f) => void (String(f.payload).includes('promptAnswered') && told.push(String(f.payload)))))
    await oldPlayer(page)
    await offer(page).getByRole('button', { name: answer, exact: true }).click()
    await expect.poll(() => told.length).toBe(1)
    expect(JSON.parse(told[0]).payload).toEqual({ prompt: 'highDetail', answer: answer.toLowerCase() })
    await expect(offer(page)).toHaveCount(0)
    expect(await ui(page)).toMatchObject({ highDetail, theme: 'island', handScale: 1.2 })
    await login(page, uniqueName('old')) // loads the page again
    await page.waitForTimeout(3000)
    await expect(offer(page)).toHaveCount(0)
  })

test('an example is the setup at its Graphics step, with the player’s own settings and High detail on', async ({ page }) => {
  await oldPlayer(page)
  await offer(page).getByRole('button', { name: 'See an example' }).click()
  await expect(page.getByTestId('detail-high')).toHaveAttribute('aria-pressed', 'true', { timeout: 20_000 })
  expect(await ui(page)).toMatchObject({ highDetail: true, theme: 'island', handScale: 1.2 })
  await page.getByTestId('detail-regular').click()
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('first-setup')).toHaveCount(0)
  await page.waitForTimeout(3000)
  await expect(offer(page)).toHaveCount(0)
  expect(await ui(page)).toMatchObject({ highDetail: false, theme: 'island' })
})

test('who asked for calm, or has a slow device, is not asked', async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage()
  await Promise.all([oldPlayer(page, true, true), oldPlayer(other, false)])
  await page.waitForTimeout(4000)
  await expect(offer(page)).toHaveCount(0)
  await expect(offer(other)).toHaveCount(0)
})
