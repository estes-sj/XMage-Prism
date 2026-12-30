import { devices } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName } from './helpers'

// What a player looks at while pressing through priority stays where it is, on a phone held both ways.
for (const shape of ['iPhone 13', 'iPhone 13 landscape']) {
  test.describe(shape, () => {
    const { defaultBrowserType: _, ...phone } = devices[shape]
    test.use(phone)

    test('the life and the boards do not move between two questions', async ({ page }) => {
      test.setTimeout(90_000)
      await login(page, uniqueName('std'))
      await page.getByRole('button', { name: /Load: Mono red/ }).click()
      await newDuel(page)
      await page.getByTestId('create-table').click()
      await page.getByTestId('board').waitFor({ timeout: 30_000 })
      await page.evaluate(() => {
        const w = window as unknown as { places: Record<string, Set<number>>; questions: Set<string> }
        w.places = { mine: new Set(), theirs: new Set(), boards: new Set() }
        w.questions = new Set()
        const look = () => {
          const at = (q: string) => document.querySelector(q)?.getBoundingClientRect()
          const kind = document.querySelector<HTMLElement>('.prompt')?.dataset.prompt ?? 'waiting'
          const turn = document.querySelector('[data-testid=turn]')?.textContent ?? 'Opening'
          // the opening hands have their own screen, and the lines about a fight need the room
          if (/^(GAME_SELECT|waiting)$/.test(kind) && !turn.includes('Opening') && !(document.querySelector<HTMLElement>('.prompt-sub')?.offsetHeight)) {
            w.questions.add(kind)
            w.places.mine.add(Math.round(at('.ph-me .pp-life')!.x))
            w.places.theirs.add(Math.round(at('.ph-opp .pp-life')!.x))
            w.places.boards.add(Math.round(at('.ph-boards')!.height))
          }
          requestAnimationFrame(look)
        }
        look()
      })
      const until = Date.now() + 20_000
      while (Date.now() < until) {
        const first = page.getByRole('button', { name: 'I play first' })
        if (await first.isVisible()) await first.click()
        await playStep(page, { attack: true }).catch(() => undefined)
        await page.waitForTimeout(60)
      }
      const seen = await page.evaluate(() => {
        const w = window as unknown as { places: Record<string, Set<number>>; questions: Set<string> }
        return { questions: w.questions.size, ...Object.fromEntries(Object.entries(w.places).map(([k, v]) => [k, [...v]])) } as { questions: number; mine: number[]; theirs: number[]; boards: number[] }
      })
      expect(seen.questions).toBe(2)
      expect(seen.mine).toHaveLength(1)
      expect(seen.theirs).toHaveLength(1)
      expect(seen.boards).toHaveLength(1)
    })
  })
}
