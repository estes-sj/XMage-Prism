import { type Page } from '@playwright/test'
import { forecast, forecastLine } from '../src/lib/combatForecast'
import { cheat, cheatsEnabled, snapshot, storeCall } from './cheats'
import { login, uniqueName } from './helpers'
import { expect, test } from './test'

// The forecast line against the engine (test plan 8, B4.5): two people, 18 blocks and 2 free attackers in one combat, from
// the [t8b-fights] group of docker/dev/init.txt. Who the line says dies must die, and nobody else.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })

/** attacker, blocker */
const FIGHTS: [string, string][] = [
  ['Elvish Archers', 'Hill Giant'], // first strike that does not kill
  ['Fencing Ace', 'Grizzly Bears'], // double strike
  ['Boros Swiftblade', 'Elvish Archers'], // double strike against first strike
  ['Colossal Dreadmaw', 'Grizzly Bears'], // trample
  ['Typhoid Rats', 'Hill Giant'], // deathtouch, attacking
  ['Grizzly Bears', 'Typhoid Rats'], // and blocking
  ['Grizzly Bears', 'Grizzly Bears'],
  ['Child of Night', 'Grizzly Bears'], // lifelink
  ['Darksteel Myr', 'Hill Giant'], // indestructible
  ['Hill Giant', 'Darksteel Myr'],
  ['Hill Giant', 'Fog Bank'], // prevention
  ['Hill Giant', 'Silver Knight'], // protection from red
  ['Hill Giant', 'Child of Night'],
  ['Crash of Rhinos', 'Hill Giant'],
  ['Glistener Elf', 'Hill Giant'], // infect
  ['White Knight', 'Grizzly Bears'], // first strike that kills
  ['Ambush Viper', 'Darksteel Myr'], // deathtouch against indestructible
  ['Lightning Elemental', 'Silver Knight'],
]

const state = (page: Page) => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state)
type Seen = { id: string; name: string }

test('eighteen blocks: whoever the forecast says dies, dies, and the damage is what it says', async ({ browser }) => {
  const [a, b] = [await (await browser.newContext()).newPage(), await (await browser.newContext()).newPage()]
  for (const page of [a, b]) page.setDefaultTimeout(20_000)
  const na = uniqueName('fgtA')
  await login(a, na)
  await login(b, uniqueName('fgtB'))
  for (const page of [a, b]) await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  /** Both answer what comes, A starts the game, until `stop`. */
  const play = async (stop: () => Promise<boolean>) => {
    for (const end = Date.now() + 90_000; Date.now() < end; await a.waitForTimeout(400)) {
      if (await stop()) return
      for (const page of [a, b]) {
        const s = await snapshot(page)
        if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
        else if (s.type === 'GAME_SELECT') await storeCall(page, 'answerBoolean', true)
        else if (s.type === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click()
        else if (s.type === 'GAME_GET_AMOUNT') await page.getByTestId('amount-dialog').getByTestId('ask-go').click()
        else if (s.type === 'GAME_TARGET') {
          const starts = page === a ? s.myId : (await state(b)).players.find((p: { you: boolean }) => !p.you).id
          const any = await page.evaluate(() => { const e = (globalThis as any).__xmageStore.getState().game.prompt?.event; return e?.targets?.[0] ?? e?.cards?.[0]?.id ?? null })
          await storeCall(page, 'answerUuid', /starting player/i.test(s.message) ? starts : any)
        }
      }
    }
    throw new Error(`stuck, A ${JSON.stringify(await snapshot(a))} B ${JSON.stringify(await snapshot(b))}`)
  }
  const asked = async (page: Page, step: string, text = /./) => { const s = await snapshot(page); return s.type === 'GAME_SELECT' && s.step === step && text.test(s.message) }

  await play(async () => (await snapshot(a)).mine && (await asked(a, 'PRECOMBAT_MAIN')))
  await cheat(a, 't8b-fights')
  await expect.poll(async () => (await state(b)).players.find((p: { you: boolean }) => p.you).battlefield.length, { timeout: 30_000 }).toBeGreaterThanOrEqual(18)
  await play(async () => (await snapshot(a)).mine && (await asked(a, 'DECLARE_ATTACKERS', /attack/i)))
  await a.getByTestId('special').click() // All attack
  await expect.poll(async () => (await state(a)).combat.flatMap((g: { attackers: string[] }) => g.attackers).length, { timeout: 20_000 }).toBe(20)
  await play(async () => asked(b, 'DECLARE_BLOCKERS', /block/i))

  const before = await state(b)
  const mine: Seen[] = [...before.players.find((p: { you: boolean }) => p.you).battlefield]
  const theirs: Seen[] = before.players.find((p: { you: boolean }) => !p.you).battlefield.filter((c: Seen) => before.combat.some((g: { attackers: string[] }) => g.attackers.includes(c.id)))
  const take = (from: Seen[], name: string) => from.splice(from.findIndex((c) => c.name === name), 1)[0]
  for (const [attacker, blocker] of FIGHTS) {
    const [from, to] = [take(mine, blocker), take(theirs, attacker)]
    expect(from?.name, `a ${blocker} to block with`).toBe(blocker)
    expect(to?.name, `a ${attacker} to block`).toBe(attacker)
    const blocks = async () => (await state(b)).combat.some((g: { attackers: string[]; blockers: string[] }) => g.attackers.includes(to.id) && g.blockers.includes(from.id))
    await storeCall(b, 'answerUuid', from.id)
    // Fear, protection or a single choice left can make the engine assign it at once
    await expect.poll(async () => (await blocks()) || (await snapshot(b)).type === 'GAME_TARGET', { timeout: 15_000, message: `${blocker} asks whom to block` }).toBe(true)
    if (!(await blocks())) await storeCall(b, 'answerUuid', to.id)
    await expect.poll(blocks, { timeout: 15_000, message: `${blocker} blocks ${attacker}` }).toBe(true)
  }

  const set = await state(b)
  const said = forecast(set)!
  await expect(b.getByTestId('forecast')).toHaveText(forecastLine(set, said))
  await b.getByTestId('done').click()
  await play(async () => { const s = await state(a); return s.step === 'POSTCOMBAT_MAIN' || s.step === 'END_COMBAT' || !s.combat.length })

  const after = await state(b)
  const alive = new Set(after.players.flatMap((p: { battlefield: Seen[] }) => p.battlefield.map((c) => c.id)))
  const names = new Map<string, string>(set.players.flatMap((p: { battlefield: Seen[] }) => p.battlefield.map((c) => [c.id, c.name])))
  const wrong = Object.entries(said.fate).filter(([id, how]) => (how === 'survives') !== alive.has(id)).map(([id, how]) => `${names.get(id)} ${how} by the forecast`)
  expect(wrong).toEqual([])
  const life = (s: any, you: boolean) => s.players.find((p: { you: boolean }) => p.you === you)
  const me = life(set, true)
  // my Child of Night gains 2 as it blocks, theirs 2 as it attacks
  expect(life(after, true).life).toBe(me.life - (said.damage[me.id] ?? 0) + 2)
  expect(life(after, false).life).toBe(life(set, false).life + 2)
  expect(said.poison[me.id]).toBe(1)
  expect(life(after, true).counters.find((c: { name: string }) => /poison/i.test(c.name))?.count).toBe(1)
})
