import { type Page } from '@playwright/test'
import { expect, test } from './test'

type Probe = { things: () => { kind: string; x: number; y: number }[]; poked: () => string | null; screenOf: (n: string) => { x: number; y: number } | null }
const probe = <T>(page: Page, f: (p: Probe) => T) => page.evaluate(`(${f.toString()})(window.__table3d)`) as Promise<T>

test('a thing of the 3D room answers a click, a card does not pass it on', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 860 })
  await page.addInitScript(() => {
    localStorage.setItem('xmage.force3d', '1')
    localStorage.setItem('xmage.setupDone', '1')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { highDetail: true, arena: 'tavern', view: '3d', roomLogFolded: true, animations: true } }))
  })
  await page.goto('/#/demo/board?noprompt')
  await expect(page.getByTestId('table3d').locator('canvas').first()).toBeVisible({ timeout: 30_000 })
  const fire = () => page.evaluate(() => ((window as unknown as { __table3d?: Probe }).__table3d?.things() ?? []).find((t) => t.kind === 'fire') ?? null)
  // the room has come and the camera rests, to the pixel: a machine without a graphics card draws two frames a second
  let last = ''
  await expect.poll(async () => { const f = await fire(); const at = f ? `${Math.round(f.x)},${Math.round(f.y)}` : 'null'; const still = at !== 'null' && at === last; last = at; return still }, { timeout: 40_000, intervals: [700] }).toBe(true)

  const land = await probe(page, (p) => p.screenOf('table:middle'))
  await page.mouse.click(land!.x, land!.y)
  expect(await probe(page, (p) => p.poked())).toBeNull()

  const at = (await fire())!
  await page.mouse.click(at.x, at.y)
  await expect.poll(() => probe(page, (p) => p.poked())).toBe('fire')
})
