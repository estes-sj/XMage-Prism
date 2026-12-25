import type { Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, count, gameState, myCard, payAndResolve, permanent, prompt, seed, snapshot, storeCall } from './cheats'

// the moments of lib/fx/signs.ts, read from a real game's board and log on the test-mode dev stack
test.describe.configure({ mode: 'parallel', timeout: 120_000 })
test.beforeEach(async ({ page }) => {
  test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
  page.setDefaultTimeout(20_000)
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true } }))
  })
  await seed(page, test.info().titlePath.includes('moves') ? 'moves' : 'omens')
})

const played = (page: Page) => page.evaluate(() => (window as unknown as { __fx: () => { played: string[] } }).__fx().played)
const plays = (page: Page, beat: string) => async () => (await played(page)).includes(beat)
const choose = (page: Page, text: RegExp) => page.getByTestId('ability-dialog').locator('.choice-list button', { hasText: text }).first().click()

/** clicks a hand card until the game asks something about it */
const cast = (page: Page, name: string) =>
  expect(async () => {
    // a slow server asks after the wait below: then it is cast already
    if ((await snapshot(page)).type !== 'GAME_SELECT') return
    await myCard(page, 'hand', name).click({ timeout: 2000 })
    await expect.poll(async () => (await snapshot(page)).type, { timeout: 2000 }).not.toBe('GAME_SELECT')
  }).toPass({ timeout: 20_000 })

test('a Treasure glints, and its spell cast again rises from the graveyard', async ({ page }) => {
  await cast(page, 'Strike It Rich')
  await payAndResolve(page, async () => (await plays(page, 'glint')()) && (await count(page, true, 'graveyard', 'Strike It Rich')) === 1, 40_000)
  expect(await played(page)).not.toContain('grave cast')
  const id = await page.evaluate(() => {
    const g = (window as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return g.players.find((p: any) => p.you).graveyard.find((c: any) => c.name === 'Strike It Rich').id
  })
  await storeCall(page, 'answerUuid', id)
  await payAndResolve(page, plays(page, 'grave cast'), 40_000)
})

test('a card is cycled, one is suspended, and one comes back from the graveyard', async ({ page }) => {
  await cast(page, 'Lonely Sandbar')
  await choose(page, /cycling/i)
  await payAndResolve(page, plays(page, 'cycle'), 40_000)
  await cast(page, 'Rift Bolt')
  await choose(page, /suspend/i)
  await payAndResolve(page, plays(page, 'suspend'), 40_000)
  await cast(page, 'Raise Dead')
  await payAndResolve(page, plays(page, 'regrow'), 40_000)
})

test('creatures are goaded, one phases out, and one goes into its library', async ({ page }) => {
  await cast(page, 'Disrupt Decorum')
  await payAndResolve(page, plays(page, 'goad'), 40_000)
  await cast(page, 'Slip Out the Back')
  await payAndResolve(page, plays(page, 'phase out'), 40_000)
  await cast(page, 'Time Ebb')
  await payAndResolve(page, plays(page, 'tuck'), 40_000)
})

test('creatures tapped for a spell feed it', async ({ page }) => {
  const giants = await page.evaluate(() => {
    const g = (window as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
    return g.players.find((p: any) => p.you).battlefield.filter((c: any) => c.name === 'Hill Giant').map((c: any) => c.id)
  })
  await cast(page, 'Stoke the Flames')
  let asked = false
  await payAndResolve(page, plays(page, 'convoke'), 40_000, async (s) => {
    // convoke is offered behind a button of its own, then asks which creatures
    if (s.type === 'GAME_PLAY_MANA' && !asked) {
      asked = true
      await storeCall(page, 'answerString', 'special')
      return true
    }
    if (s.type === 'GAME_CHOOSE_ABILITY') return choose(page, /convoke|tap/i).then(() => true)
    if (s.type !== 'GAME_TARGET' || !asked) return false
    const id = giants.shift()
    await (id ? storeCall(page, 'answerUuid', id) : storeCall(page, 'answerBoolean', false))
    return true
  })
})

test.describe('moves', () => {
  /** uses an ability of one of my permanents, picked from its list by text */
  const use = async (page: Page, name: string, text: RegExp) => {
    await expect(async () => {
      if ((await snapshot(page)).type !== 'GAME_SELECT') return
      await myCard(page, 'battlefield', name).dispatchEvent('click')
      await expect.poll(async () => (await snapshot(page)).type, { timeout: 2000 }).not.toBe('GAME_SELECT')
    }).toPass({ timeout: 20_000 })
    if ((await snapshot(page)).type === 'GAME_CHOOSE_ABILITY') await choose(page, text)
  }
  const mine = (page: Page, zone: string, name: string) =>
    page.evaluate(
      ([zone, name]) => {
        const g = (window as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state
        return g.players.find((p: any) => p.you)[zone].find((c: any) => c.name === name)?.id
      },
      [zone, name] as const,
    )
  /** answers a question for a target with this card of mine */
  const at = (page: Page, zone: string, name: string) => {
    let done = false
    return async (s: { type: string | null }) => {
      if (s.type !== 'GAME_TARGET' || done) return false
      done = true
      await storeCall(page, 'answerUuid', await mine(page, zone, name))
      return true
    }
  }

  test('a card exiled off the library may be played, and comes through a tear', async ({ page }) => {
    await cast(page, 'Reckless Impulse')
    await payAndResolve(page, plays(page, 'impulse'), 40_000)
    await expect.poll(() => count(page, true, 'exile', 'Lightning Bolt')).toBeGreaterThan(0)
    await prompt(page, 'GAME_SELECT')
    await storeCall(page, 'answerUuid', await mine(page, 'exile', 'Lightning Bolt'))
    await payAndResolve(page, plays(page, 'portal'), 40_000)
  })

  test('cards go from the hand and the graveyard into the library, and one blinks', async ({ page }) => {
    await cast(page, 'Brainstorm')
    const back = ['Pyroclasm', 'Goblin Ringleader']
    await payAndResolve(page, async () => !back.length && (await snapshot(page)).type === 'GAME_SELECT' && (await plays(page, 'hand to library')()), 40_000, async (s) => {
      if (s.type !== 'GAME_TARGET') return false
      const name = back.shift()
      if (name) await storeCall(page, 'answerUuid', (await gameState(page)).hand.find((c: { name: string }) => c.name === name).id)
      return !!name
    })
    await cast(page, 'Reclaim')
    await payAndResolve(page, plays(page, 'grave to library'), 40_000)
    await cast(page, 'Cloudshift')
    await payAndResolve(page, plays(page, 'blink'), 40_000, at(page, 'battlefield', 'Grizzly Bears'))
  })

  test('a land comes alive, another becomes a copy, and a card arrives face down', async ({ page }) => {
    await use(page, "Mishra's Factory", /creature/i)
    await payAndResolve(page, plays(page, 'animate'), 40_000)
    await use(page, "Thespian's Stage", /copy/i)
    await payAndResolve(page, plays(page, 'become'), 40_000, at(page, 'battlefield', 'Island'))
    await cast(page, 'Battering Craghorn')
    await choose(page, /morph|face/i)
    await payAndResolve(page, plays(page, 'cloak'), 40_000)
  })

  test('one creature is suspected, one regenerates, and one drops its equipment', async ({ page }) => {
    await use(page, 'Repeat Offender', /suspect/i)
    await payAndResolve(page, plays(page, 'mark'), 40_000)
    await use(page, 'Bonesplitter', /equip/i)
    const attached = async () => !!(await permanent(page, true, 'Bonesplitter'))?.permanent.attachedTo
    await payAndResolve(page, attached, 40_000, at(page, 'battlefield', 'Grizzly Bears'))
    await use(page, 'Drudge Skeletons', /regenerate/i)
    await payAndResolve(page, async () => (await snapshot(page)).type === 'GAME_SELECT' && !(await gameState(page)).stack.length, 40_000)
    await cast(page, 'Pyroclasm')
    // seen, not played: with this much at once the table leaves the small effects out
    const seen = (what: string) => page.evaluate((w) => (window as unknown as { __fx: () => { recent: string[] } }).__fx().recent.includes(w), `sign ${what}`)
    await payAndResolve(page, async () => (await seen('regen')) && (await seen('falloff')), 40_000)
    expect(await count(page, true, 'battlefield', 'Drudge Skeletons')).toBe(1)
  })

  test('a card exiled from the hand leaves it, and cards are revealed', async ({ page }) => {
    await cast(page, 'Simian Spirit Guide')
    if ((await snapshot(page)).type === 'GAME_CHOOSE_ABILITY') await choose(page, /exile/i)
    await expect.poll(plays(page, 'hand to exile'), { timeout: 20_000 }).toBe(true)
    await cast(page, 'Goblin Ringleader')
    await payAndResolve(page, plays(page, 'reveal'), 40_000)
  })
})
