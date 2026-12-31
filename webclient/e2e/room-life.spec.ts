import { expect, test } from './test'

type Pet = { kind: string; at: [number, number, number]; away: boolean }
const open = async (page: import('@playwright/test').Page, roomLife: boolean) => {
  await page.addInitScript((roomLife) => {
    Object.assign(window, { __catTest: 1 })
    localStorage.setItem('xmage.setupDone', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, animations: true, arena: 'library', view: '2d', roomLogFolded: true, roomLife } }))
  }, roomLife)
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('live-arena')).toBeVisible({ timeout: 20_000 })
}

test('the library cat lives on the flat board too and answers a click', async ({ page }) => {
  test.setTimeout(150_000)
  await open(page, true)
  await expect(page.locator('.room-pets')).toBeVisible({ timeout: 20_000 })
  const cat = (name: string) => page.evaluate((name) => (window as unknown as { __cat: Record<string, () => unknown> }).__cat[name](), name)
  // on to its nap
  await expect(async () => { await cat('skip'); expect(await cat('doing')).toBe('sleep') }).toPass({ timeout: 60_000 })
  // a machine without a graphics card draws a few pictures a second, and the cat's time goes on by a tenth of a second in each
  await expect.poll(() => cat('eyes'), { timeout: 40_000 }).toBeLessThan(0.2)
  const [pet] = await page.evaluate(() => (window as unknown as { __petAt: () => Pet[] }).__petAt())
  expect(pet.kind).toBe('cat')
  await page.mouse.click(pet.at[0], pet.at[1])
  await expect.poll(() => cat('eyes'), { timeout: 40_000 }).toBeGreaterThan(0.5)
})

test('the rooms can be without animals', async ({ page }) => {
  await open(page, false)
  await page.waitForTimeout(5000)
  await expect(page.locator('.room-pets')).toHaveCount(0)
})
