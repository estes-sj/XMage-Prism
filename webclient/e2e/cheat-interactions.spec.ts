import { type Page } from '@playwright/test'
import { expect, test } from './test'
import {
  atMyAttack,
  cheat,
  cheatsEnabled,
  count,
  counters,
  gameState,
  myCard,
  passUntil,
  payAndResolve,
  permanent,
  player,
  prompt,
  seed,
  snapshot,
  storeCall,
  theirCard,
} from './cheats'
import { login, uniqueName, takeCard, endList } from './helpers'

// Cards meeting other cards (test plan 3): combat keywords, the stack, planeswalkers, attachments, counters, other
// zones, control, costs and replacement effects, each on a seeded board from docker/dev/init.txt. Every scenario checks
// the game state the browser holds afterwards, not only that a question was asked.
//   CHEATS=1 BASE_URL=http://localhost:18081 npm run e2e -- cheat-interactions
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })
test.beforeEach(({ page }) => page.setDefaultTimeout(20_000))

const life = async (page: Page, mine: boolean) => (await player(page, mine)).life as number
const pt = (c: { power: string; toughness: string } | undefined) => (c ? `${c.power}/${c.toughness}` : 'gone')
const stackSize = async (page: Page) => ((await gameState(page))?.stack.length ?? 0) as number

/** Clicks a card of mine, the first of that name that is not attacking yet. */
async function clickMine(page: Page, name: string, extra = '') {
  await page.locator(`.seat.mine .battlefield .card-tile[data-name="${name}"]${extra}`).first().dispatchEvent('click')
}

/** Declares the named creatures as attackers, then passes priority until `until` holds. */
async function attackWith(page: Page, attackers: string[], until: () => Promise<boolean>, defender?: () => Promise<void>) {
  await passUntil(page, () => atMyAttack(page))
  for (const name of attackers) {
    await clickMine(page, name, ':not(.attacking)')
    await page.waitForTimeout(400)
    if ((await snapshot(page)).type === 'GAME_TARGET' && defender) await defender()
    await page.waitForTimeout(400)
  }
  await expect(page.locator('.seat.mine .card-tile.attacking')).toHaveCount(attackers.length)
  await page.getByTestId('done').click()
  await passUntil(page, until, 90_000)
}

/** Casts a card from my hand and keeps going until `until` holds, `on` answering what the scenario must choose. */
async function cast(page: Page, name: string, until: () => Promise<boolean>, on?: (s: Awaited<ReturnType<typeof snapshot>>) => Promise<boolean>) {
  await myCard(page, 'hand', name).dispatchEvent('click')
  await payAndResolve(page, until, 45_000, on)
}

const ability = (page: Page, text: RegExp) => page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: text }).first()

test('combat keywords: double strike, lifelink, trample, menace and vigilance deal and gain the right amounts', async ({ page }) => {
  await seed(page, 'keywords')
  const before = { me: await life(page, true), them: await life(page, false) }
  // the opponent has no creature: 2 lifelink + 1 double strike twice + 4 + 3 + 6 trample = 17
  await attackWith(page, ['Vampire Nighthawk', 'Boros Swiftblade', 'Serra Angel', 'Boggart Brute', 'Colossal Dreadmaw'], async () => (await life(page, false)) < before.them && (await snapshot(page)).step !== 'COMBAT_DAMAGE' && (await snapshot(page)).step !== 'FIRST_COMBAT_DAMAGE')
  await expect.poll(() => life(page, false)).toBe(before.them - 17)
  expect(await life(page, true)).toBe(before.me + 2)
  expect((await permanent(page, true, 'Serra Angel')).permanent.tapped).toBe(false)
  expect((await permanent(page, true, 'Colossal Dreadmaw')).permanent.tapped).toBe(true)
})

test('blocks: deathtouch kills a big blocker, trample carries over, first strike wins, and reach stops a flyer', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  for (const page of [a, b]) {
    page.on('dialog', (d) => void d.accept())
    page.setDefaultTimeout(20_000)
  }
  // a slow connection: what the server says reaches A this much later
  let late = 0
  await a.routeWebSocket(/\/ws/, (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((m) => server.send(m))
    server.onMessage((m) => (late ? void setTimeout(() => ws.send(m), late) : ws.send(m)))
  })
  const na = uniqueName('kwA')
  await login(a, na)
  await login(b, uniqueName('kwB'))
  for (const page of [a, b]) await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByTestId('table-row').filter({ hasText: na }).getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // both want A to start
  const aId = async () => (await player(a, true))?.id ?? null
  const aMain = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN'
  }
  await Promise.all([passUntil(a, aMain), passUntil(b, aMain, 120_000, aId)])
  await cheat(a, 'blocks')
  await expect(b.locator('.seat.mine .battlefield .card-tile[data-name="Giant Spider"]')).toHaveCount(1, { timeout: 30_000 })
  const bLife = await life(b, true)

  await Promise.all([passUntil(a, () => atMyAttack(a)), passUntil(b, () => atMyAttack(a))])
  // clicked faster than the server answers: they join one after another all the same
  late = 400
  for (const name of ['Typhoid Rats', 'Colossal Dreadmaw', 'Serra Angel', 'White Knight']) await clickMine(a, name, ':not(.attacking)')
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(4)
  await a.waitForTimeout(late)
  late = 0
  await a.getByTestId('done').click()

  // B blocks: each blocker, then the attacker it blocks
  const bBlocks = async () => {
    const s = await snapshot(b)
    return s.type === 'GAME_SELECT' && s.step === 'DECLARE_BLOCKERS' && !s.mine
  }
  await Promise.all([passUntil(a, bBlocks), passUntil(b, bBlocks)])
  const blocks: [string, string][] = [
    ['Craw Wurm', 'Typhoid Rats'],
    ['Grizzly Bears', 'Colossal Dreadmaw'],
    ['Grizzly Bears', 'White Knight'],
    ['Giant Spider', 'Serra Angel'],
  ]
  for (const [i, [blocker, attacker]] of blocks.entries()) {
    await clickMine(b, blocker, ':not(.blocking)')
    await expect.poll(async () => (await snapshot(b)).type, { timeout: 10_000 }).toBe('GAME_TARGET')
    await b.locator(`.seat.theirs .card-tile.hl-target[data-name="${attacker}"]`).first().dispatchEvent('click')
    await expect(b.locator('.seat.mine .card-tile.blocking')).toHaveCount(i + 1)
    await expect.poll(async () => (await snapshot(b)).type).toBe('GAME_SELECT')
  }
  await b.getByTestId('done').click()

  // damage: A splits the trample damage with the engine's suggestion, both pass until combat is over
  const over = async () => (await snapshot(a)).step === 'POSTCOMBAT_MAIN' || (await snapshot(a)).step === 'END_TURN'
  const prompts: string[] = []
  const deadline = Date.now() + 90_000
  while (!(await over()) && Date.now() < deadline) {
    const s = await snapshot(a)
    if (s.type === 'GAME_GET_MULTI_AMOUNT' || s.type === 'GAME_GET_AMOUNT' || s.type === 'GAME_TARGET') prompts.push(`${s.type} ${s.message}`)
    for (const page of [a, b]) {
      const t = await snapshot(page)
      if (t.type === 'GAME_SELECT') await storeCall(page, 'answerBoolean', true)
      else if (t.type === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click().catch(() => undefined)
      else if (t.type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible())) await takeCard(page.getByTestId('card-list-dialog').locator('.ask-ctl .card-tile.hl-target').first()).catch(() => undefined)
    }
    await a.waitForTimeout(400)
  }
  console.log('damage prompts:', prompts)
  // Rats and Wurm trade (deathtouch), the Bears die to Dreadmaw and to the first striker, the Spider dies to the Angel
  await expect.poll(async () => (await player(b, true)).battlefield.filter((c: { types: string[] }) => c.types.includes('Creature')).length, { timeout: 20_000 }).toBe(0)
  expect(await count(a, true, 'graveyard', 'Typhoid Rats')).toBe(1)
  for (const name of ['Colossal Dreadmaw', 'Serra Angel', 'White Knight']) expect(await count(a, true, 'battlefield', name), name).toBe(1)
  // 6 trample damage, 2 of it to the Bears
  expect(await life(b, true)).toBe(bLife - 4)
})

test('indestructible: Darksteel Myr survives Wrath of God, every other creature dies', async ({ page }) => {
  await seed(page, 'indestructible')
  await cast(page, 'Wrath of God', async () => (await count(page, true, 'battlefield', 'Grizzly Bears')) === 0 && (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0)
  expect(await count(page, true, 'battlefield', 'Darksteel Myr')).toBe(1)
  expect(await count(page, true, 'graveyard', 'Grizzly Bears')).toBe(1)
  expect(await count(page, true, 'graveyard', 'Wrath of God')).toBe(1)
})

test('the stack: Counterspell counters my own Lightning Bolt, and Fork copies a Bolt onto a second creature', async ({ page }) => {
  await seed(page, 'counter-copy')
  // casting passes priority by default: hold it from the game menu, as a player would to respond to their own spell
  await page.getByTestId('game-menu-button').click()
  await page.getByTestId('game-menu').getByText('Hold priority').click()
  await page.keyboard.press('Escape')
  // Bolt the first Bears and keep priority: stop as soon as the Bolt waits on the stack
  const boltWaits = async () => (await stackSize(page)) === 1 && (await snapshot(page)).type === 'GAME_SELECT'
  await myCard(page, 'hand', 'Lightning Bolt').dispatchEvent('click')
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
  await payAndResolve(page, boltWaits)
  // Counterspell aims at the Bolt on the stack
  // with one spell on the stack the engine may take it as the target without asking
  const onStack = async (s: Awaited<ReturnType<typeof snapshot>>) => {
    if (s.type !== 'GAME_TARGET') return false
    await page.locator('[data-testid=stack-item] .card-tile').first().dispatchEvent('click')
    return true
  }
  await myCard(page, 'hand', 'Counterspell').dispatchEvent('click')
  await payAndResolve(page, async () => (await stackSize(page)) === 0 && (await count(page, true, 'graveyard', 'Counterspell')) === 1, 45_000, onStack)
  expect(await count(page, true, 'graveyard', 'Lightning Bolt')).toBe(1)
  expect(await count(page, false, 'battlefield', 'Grizzly Bears')).toBe(2)

  // the second Bolt, then Fork on it with a new target: the other Bears. Cast a moment after the stack empties, as a
  // person would: a click within milliseconds can land before the engine's next priority round, which forgets the hold
  await page.waitForTimeout(1000)
  await myCard(page, 'hand', 'Lightning Bolt').dispatchEvent('click')
  await prompt(page, 'GAME_TARGET')
  await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
  await payAndResolve(page, boltWaits)
  const firstTarget = (await gameState(page)).stack[0].targets[0]
  await myCard(page, 'hand', 'Fork').dispatchEvent('click')
  await payAndResolve(page, async () => (await stackSize(page)) === 2, 30_000, onStack)
  const asked: string[] = []
  await payAndResolve(
    page,
    async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0,
    45_000,
    async (s) => {
      if (s.type === 'GAME_ASK') {
        asked.push(s.message)
        await page.getByTestId('ask-left').click({ timeout: 3000 }).catch(() => undefined) // yes, choose new targets
        return true
      }
      if (s.type === 'GAME_TARGET' && !/Lightning Bolt|spell/i.test(s.message)) {
        asked.push(s.message)
        await page.locator(`.seat.theirs .battlefield .card-tile.hl-target[data-name="Grizzly Bears"]:not([data-card-id="${firstTarget}"])`).first().dispatchEvent('click')
        return true
      }
      return false
    },
  )
  console.log('fork prompts:', asked)
  expect(await count(page, true, 'graveyard', 'Fork')).toBe(1)
})

test('planeswalkers: a loyalty ability costs loyalty, and a creature attacking a planeswalker takes loyalty off it', async ({ page }) => {
  await seed(page, 'planeswalker')
  const garruk = await permanent(page, true, 'Garruk Wildspeaker')
  const loyalty = counters(garruk, 'loyalty')
  expect(loyalty).toBeGreaterThan(0)
  await clickMine(page, 'Garruk Wildspeaker')
  await expect(page.getByTestId('ability-dialog')).toBeVisible()
  await ability(page, /3\/3/).click()
  await payAndResolve(page, async () => (await player(page, true)).battlefield.some((c: { name: string; token: boolean }) => c.token && /Beast/.test(c.name)))
  expect(counters(await permanent(page, true, 'Garruk Wildspeaker'), 'loyalty')).toBe(loyalty - 1)

  const ajani = counters(await permanent(page, false, 'Ajani Goldmane'), 'loyalty')
  expect(ajani).toBeGreaterThan(2)
  const defenders: string[] = []
  await attackWith(
    page,
    ['Grizzly Bears'],
    async () => counters(await permanent(page, false, 'Ajani Goldmane'), 'loyalty') === ajani - 2,
    async () => {
      defenders.push((await snapshot(page)).message)
      await page.locator('.seat.theirs .battlefield .card-tile.hl-target[data-name="Ajani Goldmane"]').dispatchEvent('click')
    },
  )
  console.log('defender prompt:', defenders)
})

test('attachments: an aura and an equipment change power, and when the creature dies the aura goes and the equipment stays', async ({ page }) => {
  await seed(page, 'attachments')
  const bears = () => permanent(page, true, 'Grizzly Bears')
  await cast(page, 'Holy Strength', async () => pt(await bears()) === '3/4', async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await clickMine(page, 'Grizzly Bears', '.hl-target')
    return true
  })
  await cast(page, 'Bonesplitter', async () => (await count(page, true, 'battlefield', 'Bonesplitter')) === 1)
  await clickMine(page, 'Bonesplitter')
  await payAndResolve(page, async () => pt(await bears()) === '5/4', 45_000, async (s) => {
    if (s.type === 'GAME_CHOOSE_ABILITY') {
      await ability(page, /Equip/).click()
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    await clickMine(page, 'Grizzly Bears', '.hl-target')
    return true
  })
  expect((await bears()).permanent.attachments).toHaveLength(2)
  await cast(page, 'Murder', async () => (await count(page, true, 'graveyard', 'Grizzly Bears')) === 1, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await clickMine(page, 'Grizzly Bears', '.hl-target')
    return true
  })
  expect(await count(page, true, 'graveyard', 'Holy Strength')).toBe(1)
  const splitter = await permanent(page, true, 'Bonesplitter')
  expect(splitter).toBeTruthy()
  expect(splitter.permanent.attachedTo ?? null).toBeNull()
})

test('counters and tokens: +1/+1 and -1/-1 counters cancel out, a Treasure pays, and a dead token is gone', async ({ page }) => {
  await seed(page, 'counters-tokens')
  const bears = () => permanent(page, true, 'Grizzly Bears')
  const onBears = async (s: Awaited<ReturnType<typeof snapshot>>) => {
    if (s.type !== 'GAME_TARGET') return false
    if (/proliferate|any number/i.test(s.message)) await page.getByTestId('done').click().catch(() => undefined)
    else await clickMine(page, 'Grizzly Bears', '.hl-target')
    return true
  }
  await cast(page, 'Battlegrowth', async () => counters(await bears(), '+1/+1') === 1, onBears)
  expect(pt(await bears())).toBe('3/3')
  await cast(page, 'Grim Affliction', async () => (await count(page, true, 'graveyard', 'Grim Affliction')) === 1 && (await stackSize(page)) === 0, onBears)
  // the two kinds of counters annihilate as a state-based action
  await expect.poll(async () => (await bears())?.counters?.length ?? 0).toBe(0)
  expect(pt(await bears())).toBe('2/2')

  const soldier = async () => (await player(page, true)).battlefield.filter((c: { name: string; token: boolean }) => c.token && /Soldier/.test(c.name)).length
  expect(await soldier()).toBe(1)
  await cast(page, 'Shock', async () => (await soldier()) === 0, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await page.locator('.seat.mine .battlefield .card-tile.hl-target[data-name*="Soldier"]').first().dispatchEvent('click')
    return true
  })
  const me = await player(page, true)
  expect(me.graveyard.some((c: { name: string }) => /Soldier/.test(c.name))).toBe(false)
  expect(me.battlefield.some((c: { name: string }) => /Treasure/.test(c.name))).toBe(false)
})

test('other zones: cascade casts the card it finds, flashback casts from the graveyard, and a modal double-faced card is played as a land', async ({ page }) => {
  await seed(page, 'other-zones')
  const asked: string[] = []
  await cast(page, 'Bloodbraid Elf', async () => (await count(page, true, 'battlefield', 'Grizzly Bears')) === 1 && (await stackSize(page)) === 0, async (s) => {
    if (s.type !== 'GAME_ASK') return false
    asked.push(s.message)
    await page.getByTestId('ask-left').click({ timeout: 3000 }).catch(() => undefined)
    return true
  })
  expect(asked.join(' ')).toMatch(/Grizzly Bears|cast/i)

  await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
  await page.getByTestId('zone-viewer').locator('.card-tile[data-name="Firebolt"]').dispatchEvent('click')
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0 && (await stackSize(page)) === 0, 45_000, async (s) => {
    if (s.type === 'GAME_TARGET') {
      // the Bears, not a creature the computer has cast meanwhile
      await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
      return true
    }
    if (s.type !== 'GAME_CHOOSE_ABILITY') return false
    await ability(page, /Flashback/i).click()
    return true
  })
  expect(await count(page, true, 'exile', 'Firebolt')).toBe(1)

  await myCard(page, 'hand', 'Shatterskull Smashing').dispatchEvent('click')
  await payAndResolve(page, async () => (await count(page, true, 'battlefield', 'Shatterskull, the Hammer Pass')) === 1, 30_000, async (s) => {
    if (s.type === 'GAME_CHOOSE_ABILITY') await ability(page, /Hammer Pass|land/i).click()
    else if (s.type === 'GAME_ASK') await page.getByTestId('ask-right').click({ timeout: 3000 }).catch(() => undefined) // no life paid, it enters tapped
    else return false
    return true
  })
  // the land side keeps the front's set and number, but its picture is the back of the card
  await expect(page.locator('.seat.mine .card-tile[data-name="Shatterskull, the Hammer Pass"] img').first()).toHaveAttribute('src', /face%3Dback/)
})

test('control and timing: Act of Treason borrows a creature until end of turn, phasing hides one, and Time Warp gives an extra turn', async ({ page }) => {
  await seed(page, 'control')
  const onTheirBears = async (s: Awaited<ReturnType<typeof snapshot>>) => {
    if (s.type !== 'GAME_TARGET') return false
    await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
    return true
  }
  await cast(page, 'Act of Treason', async () => (await count(page, true, 'battlefield', 'Grizzly Bears')) === 1, onTheirBears)
  const them = await life(page, false)
  await attackWith(page, ['Grizzly Bears'], async () => (await snapshot(page)).step === 'POSTCOMBAT_MAIN' && (await snapshot(page)).type === 'GAME_SELECT')
  expect(await life(page, false)).toBe(them - 2)

  await cast(page, 'Slip Out the Back', async () => (await permanent(page, true, 'Llanowar Elves'))?.permanent.phasedIn === false, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await clickMine(page, 'Llanowar Elves', '.hl-target')
    return true
  })
  const turn = (await gameState(page)).turn as number
  await cast(page, 'Time Warp', async () => (await count(page, true, 'graveyard', 'Time Warp')) === 1, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await page.locator('.seat.mine .player-panel.hl-target .pp-head').click()
    return true
  })
  // the next turn is mine again: the Bears went home at the end of the last one, the Elves came back with a counter
  await passUntil(page, async () => {
    const s = await gameState(page)
    const p = await snapshot(page)
    return s.turn === turn + 1 && p.mine && p.step === 'PRECOMBAT_MAIN' && p.type === 'GAME_SELECT'
  })
  expect(await count(page, false, 'battlefield', 'Grizzly Bears')).toBe(1)
  const elves = await permanent(page, true, 'Llanowar Elves')
  expect(elves.permanent.phasedIn).toBe(true)
  expect(counters(elves, '+1/+1')).toBe(1)
})

test('costs: a creature sacrificed as a cost, Phyrexian mana paid with life, and hybrid mana', async ({ page }) => {
  await seed(page, 'costs')
  await cast(page, 'Bone Splinters', async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0 && (await stackSize(page)) === 0, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    if (/sacrifice/i.test(s.message)) await clickMine(page, 'Llanowar Elves', '.hl-target')
    else await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
    return true
  })
  expect(await count(page, true, 'graveyard', 'Llanowar Elves')).toBe(1)
  expect(await count(page, true, 'battlefield', 'Grizzly Bears')).toBe(1)

  const before = await life(page, true)
  const asked: string[] = []
  await cast(page, 'Gitaxian Probe', async () => (await count(page, true, 'graveyard', 'Gitaxian Probe')) === 1 && (await stackSize(page)) === 0, async (s) => {
    if (s.type === 'GAME_ASK' || s.type === 'GAME_CHOOSE_CHOICE') {
      asked.push(s.message)
      if (s.type === 'GAME_ASK') await page.getByTestId('ask-left').click({ timeout: 3000 }).catch(() => undefined)
      else await page.getByTestId('choice-dialog').locator('.choice-list button', { hasText: /life/i }).first().click()
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()
    return true
  })
  console.log('phyrexian prompts:', asked)
  expect(await life(page, true)).toBe(before - 2)

  await cast(page, 'Kitchen Finks', async () => (await count(page, true, 'battlefield', 'Kitchen Finks')) === 1 && (await stackSize(page)) === 0)
  await expect.poll(() => life(page, true)).toBe(before)
})

test('convoke, delve and ward: creatures pay for a spell, the graveyard pays for another, and a ward cost is paid', async ({ page }) => {
  await seed(page, 'convoke-delve-ward')
  // ward: Lightning Bolt at Aegis Sculptor triggers ward {2}, paying it lets the Bolt resolve
  const asked: string[] = []
  await cast(page, 'Lightning Bolt', async () => (await count(page, false, 'battlefield', 'Aegis Sculptor')) === 0 && (await stackSize(page)) === 0, async (s) => {
    if (s.type === 'GAME_ASK') {
      asked.push(s.message)
      await page.getByTestId('ask-left').click({ timeout: 3000 }).catch(() => undefined)
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    await theirCard(page, 'Aegis Sculptor').dispatchEvent('click')
    return true
  })
  console.log('ward prompts:', asked)

  // delve: seven cards from the graveyard and one Island pay for Treasure Cruise
  const special = page.getByTestId('special')
  await myCard(page, 'hand', 'Treasure Cruise').dispatchEvent('click')
  await prompt(page, 'GAME_PLAY_MANA')
  await expect(special).toBeVisible()
  // the engine allows no land after a special action has paid, so the Island pays {U} first, then delve the rest
  const island = page.locator('.seat.mine .battlefield .card-tile.hl-pay[data-name="Island"]')
  let delved = false
  await payAndResolve(page, async () => (await count(page, true, 'graveyard', 'Treasure Cruise')) === 1 && (await stackSize(page)) === 0, 60_000, async (s) => {
    if (s.type === 'GAME_PLAY_MANA' && (await island.count())) {
      await island.first().dispatchEvent('click')
      return true
    }
    if (s.type === 'GAME_PLAY_MANA' && !delved && (await special.isVisible())) {
      delved = true
      await special.click()
      return true
    }
    if (s.type === 'GAME_CHOOSE_ABILITY' || s.type === 'GAME_CHOOSE_CHOICE') {
      // the engine's list of special actions
      const dialog = page.getByTestId(s.type === 'GAME_CHOOSE_ABILITY' ? 'ability-dialog' : 'choice-dialog')
      await dialog.locator('.choice-list button', { hasText: /Delve/i }).first().click()
      return true
    }
    if (s.type === 'GAME_TARGET' && /graveyard/i.test(s.message)) {
      // delve: the graveyard opens by itself, click its cards until all wanted are picked
      const [, picked, wanted] = s.message.match(/selected (\d+) of (\d+)/) ?? []
      if (picked !== undefined && picked === wanted) await page.getByTestId('done').click()
      else await page.locator('[data-testid=zone-viewer].raised .card-tile.hl-target').first().click()
      return true
    }
    if (s.type === 'GAME_TARGET' && (await page.getByTestId('card-list-dialog').isVisible())) {
      const list = page.getByTestId('card-list-dialog')
      const next = list.locator('.ask-ctl .card-tile.hl-target').first()
      if (await next.count()) await takeCard(next)
      else await endList(page)
      return true
    }
    return false
  })
  expect((await player(page, true)).exile.filter((c: { name: string }) => c.name === 'Grizzly Bears').length).toBe(7)

  // convoke: four red creatures tap for Stoke the Flames, no land is left
  await myCard(page, 'hand', 'Stoke the Flames').dispatchEvent('click')
  await payAndResolve(page, async () => (await count(page, false, 'battlefield', 'Craw Wurm')) === 0 && (await stackSize(page)) === 0, 60_000, async (s) => {
    if (s.type === 'GAME_TARGET' && !(await page.getByTestId('card-list-dialog').isVisible())) {
      if (await theirCard(page, 'Craw Wurm').evaluate((e) => e.classList.contains('hl-target')).catch(() => false)) {
        await theirCard(page, 'Craw Wurm').dispatchEvent('click')
        return true
      }
      await clickMine(page, 'Raging Goblin', '.hl-target')
      return true
    }
    if (s.type === 'GAME_PLAY_MANA' && (await special.isVisible())) {
      await special.click()
      return true
    }
    if (s.type === 'GAME_CHOOSE_ABILITY' || s.type === 'GAME_CHOOSE_CHOICE') {
      // the engine's list of special actions
      const dialog = page.getByTestId(s.type === 'GAME_CHOOSE_ABILITY' ? 'ability-dialog' : 'choice-dialog')
      await dialog.locator('.choice-list button', { hasText: /Convoke/i }).first().click()
      return true
    }
    return false
  })
  const goblins = (await player(page, true)).battlefield.filter((c: { name: string }) => c.name === 'Raging Goblin')
  expect(goblins.every((c: { permanent: { tapped: boolean } }) => c.permanent.tapped)).toBe(true)
})

test('replacement and cleanup: Rest in Peace exiles a dying creature, and a big hand is cut to seven at the end of the turn', async ({ page }) => {
  await seed(page, 'replacement')
  await cast(page, 'Shock', async () => (await count(page, false, 'battlefield', 'Grizzly Bears')) === 0 && (await stackSize(page)) === 0, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await theirCard(page, 'Grizzly Bears').dispatchEvent('click')
    return true
  })
  expect(await count(page, false, 'graveyard', 'Grizzly Bears')).toBe(0)
  expect(await count(page, false, 'exile', 'Grizzly Bears')).toBe(1)
  // Shock itself is exiled too instead of going to my graveyard
  expect(await count(page, true, 'graveyard', 'Shock')).toBe(0)

  expect((await gameState(page)).hand.length).toBeGreaterThan(7)
  const discards: string[] = []
  const turn = (await gameState(page)).turn
  await passUntil(page, async () => {
    const s = await snapshot(page)
    if (s.type === 'GAME_TARGET' && /discard/i.test(s.message)) discards.push(s.message)
    return (await gameState(page)).turn > turn
  })
  expect(discards.length).toBeGreaterThan(0)
  expect((await player(page, true)).handCount).toBeLessThanOrEqual(7)
})

test('sagas: History of Benalia makes a knight on each of two turns, then pumps them and goes to the graveyard', async ({ page }) => {
  await seed(page, 'saga')
  const knights = async () => (await player(page, true)).battlefield.filter((c: { token: boolean; name: string }) => c.token && /Knight/.test(c.name)).length
  await cast(page, 'History of Benalia', async () => (await knights()) === 1 && (await stackSize(page)) === 0)
  expect(counters(await permanent(page, true, 'History of Benalia'), 'lore')).toBe(1)
  const myMain = async () => {
    const p = await snapshot(page)
    return p.mine && p.step === 'PRECOMBAT_MAIN' && p.type === 'GAME_SELECT' && (await stackSize(page)) === 0
  }
  const turn = (await gameState(page)).turn as number
  await passUntil(page, async () => (await gameState(page)).turn >= turn + 2 && (await myMain()) && (await knights()) >= 1, 180_000)
  // the computer may have killed a knight meanwhile, the lore counters it cannot touch; the board can show my main phase a moment before the chapter's ability is on the stack
  expect(counters(await permanent(page, true, 'History of Benalia'), 'lore')).toBe(2)
  await passUntil(page, async () => (await gameState(page)).turn >= turn + 4 && (await count(page, true, 'graveyard', 'History of Benalia')) === 1, 180_000)
})

test('a crowded board: 300 tokens arrive without an update loop, and a spell on one of them still resolves quickly', async ({ page }) => {
  await seed(page, 'big-board')
  const zombies = async () => (await player(page, false)).battlefield.filter((c: { name: string }) => /Zombie/.test(c.name)).length
  const before = await zombies()
  expect(before).toBeGreaterThan(100)
  const started = Date.now()
  await cast(page, 'Shock', async () => (await zombies()) === before - 1 && (await stackSize(page)) === 0, async (s) => {
    if (s.type !== 'GAME_TARGET') return false
    await page.locator('.seat.theirs .battlefield .card-tile.hl-target[data-name*="Zombie"]').first().dispatchEvent('click')
    return true
  })
  console.log(`Shock on a board of ${before} zombies took ${Date.now() - started} ms`)
  expect(Date.now() - started).toBeLessThan(30_000)
})

test('Slaughter the Strong: each player keeps creatures with total power 4 or less, the rest are sacrificed, in reasonable time', async ({ page }) => {
  await seed(page, 'slaughter')
  const creatures = async (mine: boolean) => (await player(page, mine)).battlefield.filter((c: { types: string[] }) => c.types.includes('Creature'))
  const started = Date.now()
  const asked: string[] = []
  const mine: string[] = []
  await cast(page, 'Slaughter the Strong', async () => (await count(page, true, 'graveyard', 'Slaughter the Strong')) === 1 && (await stackSize(page)) === 0, async (s) => {
    if (s.type === 'GAME_ASK') {
      // "Creature selection": confirm the creatures kept
      asked.push(s.message)
      await page.getByTestId('ask-left').click({ timeout: 3000 }).catch(() => undefined)
      return true
    }
    if (s.type !== 'GAME_TARGET') return false
    asked.push(s.message)
    // keep two Bears (power 4 in all), then Done: the prompt counts the power picked so far
    const picked = Number(s.message.match(/selected total power (\d+)/)?.[1] ?? 0)
    // Bears lie in a pile, so pick by id one that is not picked yet
    const next = (await player(page, true)).battlefield.find((c: { name: string; id: string }) => c.name === 'Grizzly Bears' && !mine.includes(c.id))?.id ?? null
    if (picked >= 4 || !next) await page.getByTestId('done').click()
    else {
      mine.push(next)
      await page.locator(`.seat.mine .battlefield [data-card-id="${next}"]`).dispatchEvent('click')
    }
    await page.waitForTimeout(500)
    return true
  }).catch(async (e) => {
    console.log('slaughter prompts:', asked.slice(-5))
    throw e
  })
  const took = Date.now() - started
  console.log(`Slaughter the Strong took ${took} ms, prompts: ${[...new Set(asked)].join(' | ')}`)
  const power = (list: { power: string }[]) => list.reduce((a, c) => a + Number(c.power), 0)
  expect(power(await creatures(true))).toBeLessThanOrEqual(4)
  expect(power(await creatures(false))).toBeLessThanOrEqual(4)
  expect(took).toBeLessThan(60_000)
})
