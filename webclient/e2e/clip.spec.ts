import { copyFileSync, readFileSync } from 'node:fs'
import { expect, test } from './test'

// the browser's question for the tab is answered by the flag, which the small headless shell has not. No server is needed
// (another engine would not even start with these, before the test can skip itself)
if ((process.env.BROWSERS ?? 'chromium') === 'chromium') test.use({ channel: 'chromium', launchOptions: { args: ['--auto-accept-this-tab-capture'] } })

test('a clip is ten seconds of the replay around the place it is at, saved as a video', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the flag is Chrome\'s')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.evaluate(() => {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const w = globalThis as any
    w.steps = []
    const steps = Array.from({ length: 31 }, (_, index) => ({ index, turn: 1 + Math.floor(index / 10), player: 'Ann', step: 'PRECOMBAT_MAIN' }))
    const go = (at: number) => (w.steps.push(at), w.__xmageStore.setState((s: any) => ({ game: { ...s.game, replayAt: at } })))
    w.__xmageStore.setState((s: any) => ({
      replaySeek: async (at: number) => go(at),
      replayStep: async () => go(w.__xmageStore.getState().game.replayAt + 1),
      game: { ...s.game, replay: true, replayAt: 20, timeline: { size: 31, steps, moments: [] } },
    }))
  })
  const saved = page.waitForEvent('download', { timeout: 30_000 })
  await page.getByTestId('replay-clip').click()
  await expect(page.getByTestId('replay-bar')).toBeHidden()
  const file = await saved
  expect(file.suggestedFilename()).toMatch(/^xmage-clip-turn-\d+-.*\.(mp4|webm)$/)
  expect(readFileSync(await file.path()).length).toBeGreaterThan(20_000)
  if (process.env.CLIP) copyFileSync(await file.path(), process.env.CLIP)
  const steps = await page.evaluate(() => (globalThis as any).steps as number[])
  expect(steps[0]).toBe(15)
  expect(steps.at(-1)).toBeGreaterThanOrEqual(23)
  await expect(page.getByTestId('replay-bar')).toBeVisible()
})
