import { expect, test } from './test'

test('the line between the boards is dragged to resize both sides, is remembered, and a double click undoes it', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/#/demo/target')
  const bar = page.getByTestId('split-bar')
  await expect(bar).toBeVisible()
  const mine = page.getByTestId('seat-mine')
  const heights = async () => [(await page.getByTestId('seat-theirs').first().boundingBox())!.height, (await mine.boundingBox())!.height]
  const cards = (seat: 'mine' | 'theirs') => page.evaluate((s) => (document.querySelector(`[data-testid=seat-${s}] .bf-canvas [data-card-id]`) as HTMLElement).offsetWidth, seat)
  const before = await heights()
  const table = (await page.locator('main.table').boundingBox())!
  const dragTo = async (share: number) => {
    const b = (await bar.boundingBox())!
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2, table.y + table.height * (1 - share), { steps: 6 })
    await page.mouse.up()
  }
  const shots = async (name: string) => { if (process.env.SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${process.env.SHOTS}/split-${name}.png` }) } }
  await shots('auto')

  await dragTo(0.7)
  await expect.poll(async () => (await mine.boundingBox())!.height / table.height).toBeCloseTo(0.7, 1)
  await shots('mine')
  const large = [await cards('theirs'), await cards('mine')]
  await dragTo(0.3)
  await expect.poll(async () => (await mine.boundingBox())!.height / table.height).toBeCloseTo(0.3, 1)
  await shots('theirs')
  await expect.poll(() => cards('mine')).toBeLessThan(large[1])
  await expect.poll(() => cards('theirs')).toBeGreaterThan(large[0])

  // past the end it stops at a quarter
  await dragTo(0.02)
  await expect.poll(async () => (await mine.boundingBox())!.height / table.height).toBeCloseTo(0.25, 1)
  await bar.focus()
  await page.keyboard.press('ArrowUp')
  await expect(bar).toHaveAttribute('aria-valuenow', '30')
  await page.reload()
  await expect(bar).toHaveAttribute('aria-valuenow', '30')

  await bar.dblclick()
  await expect(bar).toHaveAttribute('aria-valuetext', 'Automatic')
  await expect.poll(async () => Math.abs((await heights())[1] - before[1])).toBeLessThan(3)
})

test('the Compact layout has the line too, on a large window and on a phone', async ({ page }) => {
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, boardLayout: 'compact' } }))
  })
  for (const [width, height] of [[1880, 940], [390, 844], [844, 390]] as const) {
    await page.setViewportSize({ width, height })
    await page.goto(`/?${Date.now()}#/demo/target?noprompt`) // a new query, as a new address after the # alone loads nothing
    const bar = page.getByTestId('split-bar')
    await expect(page.locator('.ph-boards')).toBeVisible()
    await bar.dblclick()
    const boards = (await page.locator('.ph-boards').boundingBox())!
    const b = (await bar.boundingBox())!
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2, boards.y + boards.height * 0.35, { steps: 5 })
    await page.mouse.up()
    await expect.poll(async () => (await page.getByTestId('seat-mine').boundingBox())!.height / boards.height).toBeCloseTo(0.65, 1)
    if (process.env.SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${process.env.SHOTS}/compact-${width}.png` }) }
  }
})
