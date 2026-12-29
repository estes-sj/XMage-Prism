import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { passUntil } from './cheats'
import { login, uniqueName } from './helpers'

// Every puzzle is played to its win on the real engine, so none can be published that has no answer.
test.describe.configure({ timeout: 120_000 })

/** Plays a puzzle by answering each question once: `plan` runs in the page and says what to do with it. */
async function solve(page: Page, id: string) {
  await expect(page.getByTestId('puzzle')).toHaveAttribute('data-at', 'playing', { timeout: 60_000 })
  // the cover comes off a board that is there, not off the opening hand
  expect(await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.hand.map((c: any) => c.name)), id).not.toContain('Plains') // eslint-disable-line @typescript-eslint/no-explicit-any
  await page.evaluate((id) => {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const store = (globalThis as any).__xmageStore
    let last: any = null
    let target: string | null = null
    const cast = new Set<string>()
    const timer = setInterval(() => {
      const s = store.getState()
      const g = s.game
      if (!g || g.over) return clearInterval(timer)
      const p = g.prompt
      if (!p || p === last) return
      last = p
      const st = g.state
      const me = st.players.find((x: any) => x.you)
      const foe = st.players.find((x: any) => !x.you)
      const mine = (name: string) => me.battlefield.filter((c: any) => c.name === name)
      const groups = st.combat.filter((c: any) => c.attackers.length)
      const free = groups.find((c: any) => !c.blockers.length)?.attackers[0]
      const caught = groups.find((c: any) => c.blockers.length)?.attackers[0]
      const quiet = !st.stack.length
      /** casts or activates once, at this target */
      const use = (from: any, at: string | null, key: string = from?.name) => {
        if (!from || cast.has(key)) return false
        cast.add(key)
        target = at
        void s.answerUuid(from.id)
        return true
      }
      const hand = (name: string) => st.hand.find((c: any) => c.name === name)
      const pass = () => void s.answerBoolean(true)
      switch (p.type) {
        case 'GAME_TARGET':
          if (/scry/i.test(p.event.message ?? '')) return void s.answerBoolean(false)
          // Blood Artist and Fling ask for the player first or as well
          return void s.answerUuid(/player|any target/i.test(p.event.message ?? '') ? foe.id : target)
        case 'GAME_PLAY_MANA': {
          const cost = String(p.event.message ?? '')
          const land = me.battlefield.filter((c: any) => c.types.includes('Land') && !c.permanent.tapped)
          // the coloured symbol first: Forest is for green, the rest pays the generic part
          const wants: [string, string][] = [['G', 'Forest'], ['R', 'Mountain'], ['B', 'Swamp']]
          const want = wants.find(([c]) => cost.includes(`{${c}}`))
          return void s.answerUuid((land.find((c: any) => c.name === want?.[1]) ?? land.find((c: any) => c.name !== 'Forest') ?? land[0]).id)
        }
        // a creature's sacrifice ability, or its attack
        case 'GAME_CHOOSE_ABILITY':
          return void s.answerUuid(p.event.abilities.find((x: any) => /sacrifice/i.test(x.text ?? x.rule ?? ''))?.id ?? p.event.abilities[0].id)
        case 'GAME_GET_MULTI_AMOUNT': {
          // just enough for the blocker, one with deathtouch, and the rest for the player
          const enough = id === 'collar' ? 1 : 2
          return void s.answerString(p.event.amountLabels.map((l: any) => (/life/i.test(typeof l === 'string' ? l : JSON.stringify(l)) ? p.event.max - enough : enough)).join(' '))
        }
        case 'GAME_SELECT': {
          const may = (p.event.options?.possibleAttackers?.match(/[0-9a-f]{8}-[0-9a-f-]{27}/g) ?? []) as string[]
          const next = may.find((a) => !groups.some((c: any) => c.attackers.includes(a)))
          if (st.step === 'DECLARE_ATTACKERS' && next) return void s.answerUuid(next)
          if (st.step === 'DECLARE_ATTACKERS' && may.length) return pass()
          if (st.step === 'PRECOMBAT_MAIN' && id === 'collar' && use(mine('Basilisk Collar')[0], mine('Colossal Dreadmaw')[0].id)) return
          if (id === 'last' && quiet) {
            const seer = mine('Viscera Seer')[0]
            const bears = mine('Grizzly Bears')
            if (bears.length && use(seer, bears[0].id, `bear${bears.length}`)) return
            if (!bears.length && seer && use(seer, seer.id, 'seer')) return
            if (!seer && use(hand('Village Rites'), mine('Blood Artist')[0]?.id)) return
          }
          if (st.step === 'DECLARE_BLOCKERS' && quiet) {
            if (id === 'wait' && (use(hand('Giant Growth'), free) || use(hand('Lightning Bolt'), foe.id))) return
            if (id === 'twice' && use(hand('Giant Growth'), free)) return
            if (id === 'order' && (use(hand('Giant Growth'), caught ?? free) || use(hand('Temur Battle Rage'), caught ?? free))) return
          }
          if (id === 'twice' && quiet && ['COMBAT_DAMAGE', 'END_COMBAT', 'POSTCOMBAT_MAIN'].includes(st.step) && use(hand('Fling'), mine('Grizzly Bears').find((c: any) => c.power === '5')?.id)) return
          return pass()
        }
        default:
          return void s.answerBoolean(false)
      }
    }, 60)
  }, id)
  await expect(page.getByTestId('puzzle')).toHaveAttribute('data-at', 'solved', { timeout: 40_000 })
}

for (const id of ['wait', 'collar', 'twice', 'order', 'last'])
  test(`the puzzle "${id}" can be won this turn`, async ({ page }) => {
    await login(page, uniqueName('pzl'))
    await page.getByTestId('puzzles-open').click()
    await page.getByTestId(`puzzle-${id}`).click()
    await solve(page, id)
    await expect(page.getByTestId('game-over')).toHaveCount(0)
    await expect(page.getByTestId('puzzle-next')).toBeVisible()
  })

test('a turn passed without the win fails the puzzle, another try sets the board anew, and leaving goes back to the list', async ({ page }) => {
  await login(page, uniqueName('pzl'))
  await page.getByTestId('puzzles-open').click()
  await page.getByTestId('puzzle-wait').click()
  const box = page.getByTestId('puzzle')
  await expect(box).toHaveAttribute('data-at', 'playing', { timeout: 60_000 })
  await box.getByRole('button', { name: 'Hint' }).click()
  await expect(box).toContainText('before blocks')
  await passUntil(page, async () => (await box.getAttribute('data-at')) === 'failed', 60_000)
  await expect(box).toHaveAttribute('data-at', 'failed', { timeout: 30_000 })
  await page.getByTestId('puzzle-again').click()
  await expect(box).toHaveAttribute('data-at', 'setting')
  await expect(box).toHaveAttribute('data-at', 'playing', { timeout: 60_000 })
  await expect(page.locator('.hand .card-tile')).toHaveCount(2)
  await box.getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByTestId('puzzles-page')).toBeVisible()
  await expect(page.getByTestId('puzzle')).toHaveCount(0)
})
