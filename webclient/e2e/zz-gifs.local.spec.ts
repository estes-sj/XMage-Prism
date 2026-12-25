import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { type Browser, type Page } from '@playwright/test'
import { expect, test } from './test'
import { editorMenu, login } from './helpers'
import { atMyAttack, cheat, gameState, player, snapshot, storeCall, toMyMain, type Snapshot } from './cheats'

// Records the README's GIFs from seeded boards ([gif-*] in docker/dev/init.txt), cards from three Commander decks.
//   GIFS=/path/to/decks CHEATS=1 BASE_URL=http://localhost:5199 npx playwright test zz-gifs --trace off
// then docs/media/make-gifs.sh turns the frames in each webclient/gifs.local/<name>/ into docs/media/<name>.gif
test.skip(!process.env.GIFS || !process.env.CHEATS, 'set GIFS to the folder with the decks, and CHEATS=1')
test.describe.configure({ timeout: 600_000 })
test.use({ allowErrors: /HTTP 404: https:\/\/api\.scryfall\.com\// })

// not under test-results, which each run empties (*.local is ignored by git)
const OUT = 'gifs.local'
const DECKS = { tokens: 'Trostani_Selesnya_tokens_.dck', crime: 'Crime.dck', dragons: 'Dragin_.dck' }

interface Scene {
  deck: keyof typeof DECKS
  opponents: number
  arena: string
  theme?: string
  view: '2d' | '3d'
  group: string
  /** a Commander duel, the deck's commander waiting in the command zone */
  commander?: boolean
  /** engine settings to change, e.g. no auto-targeting */
  engine?: Record<string, unknown>
}

/** A table seeded with a cheat group at 1280x720. `record` starts the screencast, `save` writes its frames. */
async function scene(browser: Browser, name: string, s: Scene) {
  const dir = `${OUT}/${name}`
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
  await ctx.addInitScript((s) => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.force3d', '1')
    const old = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    const ui = { ...old.ui, animations: true, sound: false, autoTapLands: true, arena: s.arena, theme: s.theme ?? 'gold', view: s.view }
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...old, ui, engine: { ...old.engine, ...s.engine } }))
  }, s)
  const page = await ctx.newPage()
  page.on('dialog', (d) => void d.accept())
  page.setDefaultTimeout(20_000)
  await login(page, ['Avery', 'Rowan', 'Jules', 'Sky'][Math.floor(Math.random() * 4)] + Math.floor(Math.random() * 90 + 10))
  await page.getByLabel('Deck list to play').fill(readFileSync(`${process.env.GIFS}/${DECKS[s.deck]}`, 'utf8'))
  const types = await page.getByLabel('Game type').locator('option').allTextContents()
  const type = s.opponents > 1 ? /free for all/i : /two player duel/i
  await page.getByLabel('Game type').selectOption(types.find((t) => type.test(t) && /commander/i.test(t) === !!s.commander)!)
  if (s.commander) await page.getByLabel('The computer plays').selectOption('same')
  else await page.getByLabel('Deck rules').selectOption('Constructed - Freeform')
  await page.getByTestId('seats').getByLabel('Computer opponents').fill(String(s.opponents))
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 60_000 })
  await toMyMain(page, 240_000)
  await cheat(page, s.group)
  await expect
    .poll(async () => {
      const t = (await snapshot(page)).type
      if (t === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
      return t
    }, { timeout: 30_000 })
    .toBe('GAME_SELECT')
  // triggers the seeded cards set off (Cathars' Crusade on new tokens) resolve first
  await drive(page, () => settled(page))
  // out of the way of every card, so no hover preview opens
  await page.mouse.move(1, 1)
  // the seeded cards' pictures load and the board settles
  await page.waitForTimeout(4000)
  return { page, ...(await recorder(page, dir)) }
}

/** set while the computers think: those frames play four times as fast */
let waiting = false

/** A screencast of the page: `record` starts it, `save` writes its frames and ffmpeg's list of them, then closes the page. */
async function recorder(page: Page, dir: string) {
  const cdp = await page.context().newCDPSession(page)
  const frames: { file: string; at: number; fast: boolean }[] = []
  cdp.on('Page.screencastFrame', (f) => {
    const file = `${String(frames.length).padStart(5, '0')}.png`
    writeFileSync(`${dir}/${file}`, Buffer.from(f.data, 'base64'))
    frames.push({ file, at: f.metadata.timestamp ?? Date.now() / 1000, fast: waiting })
    void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined)
  })
  return {
    /** starts recording, a second before the scene's action */
    async record() {
      await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 1280, maxHeight: 720 })
      await page.waitForTimeout(1000)
    },
    async save(tail = 2000) {
      await page.waitForTimeout(tail)
      await cdp.send('Page.stopScreencast')
      const end = Date.now() / 1000
      // ffmpeg's concat list: each frame shows until the next one came (frames can come out of order, and ffmpeg refuses a negative duration)
      const list = frames.map((f, i) => `file '${f.file}'\nduration ${(Math.max(0.001, (frames[i + 1]?.at ?? end) - f.at) / (f.fast ? 4 : 1)).toFixed(3)}`)
      writeFileSync(`${dir}/frames.txt`, `ffconcat version 1.0\n${list.join('\n')}\nfile '${frames.at(-1)!.file}'\n`)
      await page.context().close()
    },
  }
}

const BASIC: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' }

/** The player whose battlefield holds a card of that name. */
async function holder(page: Page, card: string): Promise<string> {
  const st = await gameState(page)
  return st.players.find((p: any) => p.battlefield.some((c: any) => c.name === card)).id
}

/** Casts a card from my hand by name. */
async function cast(page: Page, card: string) {
  const id = (await gameState(page)).hand.find((c: any) => c.name === card).id
  await page.locator(`.hand [data-card-id="${id}"]`).first().dispatchEvent('click')
}

type Pick = (s: Snapshot, event: any, state: any) => Promise<boolean>

/**
 * Answers every prompt through the store, the same on the flat board and the 3D table, until `until` holds: pays mana
 * from my lands when the client's own land tapping has not, aims at the opponent lowest on life, and passes priority while the stack resolves. `pick` answers first.
 */
async function drive(page: Page, until: () => Promise<boolean>, pick?: Pick, ms = 90_000) {
  const deadline = Date.now() + ms
  const tried = new Set<string>()
  let owedSince = 0
  while (Date.now() < deadline) {
    if (await until()) {
      waiting = false
      return
    }
    const s = await snapshot(page)
    waiting = !s.type
    const { event, state } = await page.evaluate(() => {
      const g = (globalThis as any).__xmageStore.getState().game
      return { event: g?.prompt?.event ?? {}, state: g?.state }
    })
    if (!s.type?.startsWith('GAME_PLAY_')) owedSince = 0
    else owedSince ||= Date.now()
    if (!s.type || (owedSince && Date.now() - owedSince < 4000)) {
      // nothing asked, or the client taps the lands itself: wait
    } else if (pick && (await pick(s, event, state))) {
      // answered by the scene
    } else if (s.type === 'GAME_PLAY_MANA' || s.type === 'GAME_PLAY_XMANA') {
      const me = state.players.find((p: any) => p.you)
      const owed = [...(s.message.match(/^Pay\s*((?:\{[^}]+\})+)/)?.[1] ?? '').matchAll(/\{([WUBRG])\}/g)].map((m) => BASIC[m[1]])
      const lands = me.battlefield.filter((c: any) => c.types.includes('Land') && !c.permanent?.tapped && !tried.has(c.id))
      const land = lands.find((c: any) => owed.includes(c.name)) ?? lands.find((c: any) => !Object.values(BASIC).includes(c.name) || !owed.length) ?? lands[0]
      if (land) {
        tried.add(land.id)
        await storeCall(page, 'answerUuid', land.id)
      } else tried.clear()
    } else if (s.type === 'GAME_TARGET') {
      const ok = new Set<string>(event.targets ?? [])
      const them = state.players.filter((p: any) => !p.you && !p.left && ok.has(p.id)).sort((a: any, b: any) => a.life - b.life)
      const theirs = state.players.filter((p: any) => !p.you).flatMap((p: any) => p.battlefield).find((c: any) => ok.has(c.id))
      const card = event.cards?.[0]?.id
      await storeCall(page, 'answerUuid', them[0]?.id ?? theirs?.id ?? [...ok][0] ?? card ?? null)
    } else if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', true)
    else if (s.type === 'GAME_GET_AMOUNT') await storeCall(page, 'answerInteger', event.min ?? 0)
    else if (s.type === 'GAME_CHOOSE_ABILITY') await storeCall(page, 'answerUuid', event.abilities?.[0]?.id ?? null)
    else if (s.type === 'GAME_GET_MULTI_AMOUNT') await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click().catch(() => undefined)
    else if (s.type === 'GAME_CHOOSE_CHOICE') await storeCall(page, 'answerString', Object.keys(event.choice?.options ?? {})[0] ?? '')
    // in a main phase or declaring attackers with an empty stack the scene acts next; anywhere else, pass
    else if (s.type === 'GAME_SELECT' && s.mine && (state.stack.length || !/MAIN|DECLARE_ATTACKERS/.test(s.step ?? ''))) await storeCall(page, 'answerBoolean', true)
    else if (s.type === 'GAME_SELECT' && !s.mine) await storeCall(page, 'answerBoolean', true)
    await page.waitForTimeout(250)
  }
  await page.screenshot({ path: test.info().outputPath('stalled.png') })
  const s = await snapshot(page)
  const st = await gameState(page)
  const seen = st.players.map((p: any) => `${p.name} ${p.life}: ${p.battlefield.map((c: any) => c.name).join(', ')}`).join(' | ')
  throw new Error(`stalled at ${s.type} ${s.step}: ${s.message}; hand ${st.hand.map((c: any) => c.name).join(', ')}; ${seen}`)
}

const count = async (page: Page, mine: boolean, name: string) =>
  ((await gameState(page)).players.find((p: any) => p.you === mine)?.battlefield ?? []).filter((c: any) => c.name.includes(name)).length
const life = async (page: Page, id: string) => (await gameState(page)).players.find((p: any) => p.id === id).life
/** Clicks a permanent or a card in the command zone through the store, as a click on the board sends its id. */
async function use(page: Page, name: string, zone: 'battlefield' | 'command' = 'battlefield') {
  const me = await player(page, true)
  await storeCall(page, 'answerUuid', me[zone].find((c: any) => c.name === name).id)
}
const theirCreatures = async (page: Page) =>
  (await gameState(page)).players.filter((p: any) => !p.you).flatMap((p: any) => p.battlefield).filter((c: any) => c.types.includes('Creature')).length
const settled = async (page: Page) => (await gameState(page)).stack.length === 0 && (await snapshot(page)).type === 'GAME_SELECT'
const stackEmpty = async (page: Page) => (await gameState(page)).stack.length === 0

test('01 token burst', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '01-token-burst', { deck: 'tokens', opponents: 1, arena: 'nebula', view: '2d', group: 'gif-tokens' })
  await record()
  await cast(page, 'Avenger of Zendikar')
  await drive(page, async () => (await count(page, true, 'Plant')) >= 40 && (await stackEmpty(page)))
  await save(3500)
})

test('03 aristocrats', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '03-aristocrats', { deck: 'crime', opponents: 1, arena: 'carbon', theme: 'carbon', view: '2d', group: 'gif-aristocrats' })
  const them = await holder(page, 'Hypersonic Dragon')
  // a creature the computer cast itself would be sacrificed instead of a dragon: run with --retries
  expect(await theirCreatures(page)).toBe(2)
  await record()
  await cast(page, 'Village Rites')
  // sacrifice a Zombie token: Blood Artist drains the computer, Grave Pact makes it sacrifice a dragon, which drains again
  const sac: Pick = async (s, event, state) => {
    if (s.type !== 'GAME_TARGET' || !/sacrifice/i.test(s.message)) return false
    const z = state.players.find((p: any) => p.you).battlefield.find((c: any) => c.name.startsWith('Zombie') && event.targets?.includes(c.id))
    if (!z) return false
    await storeCall(page, 'answerUuid', z.id)
    return true
  }
  await drive(page, async () => (await life(page, them)) <= 18 && (await stackEmpty(page)), sac)
  await save()
})

test('07 dragon attack, four players', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '07-dragon-attack', { deck: 'dragons', opponents: 3, arena: 'felt', view: '3d', group: 'gif-dragons' })
  const them = await holder(page, 'Wood Elves')
  const before = await life(page, them)
  await storeCall(page, 'answerBoolean', true)
  await drive(page, () => atMyAttack(page))
  await record()
  await storeCall(page, 'answerString', 'special')
  await drive(page, async () => (await life(page, them)) < before && (await stackEmpty(page)), async (s, event) => {
    if (s.type === 'GAME_TARGET' && event.targets?.includes(them)) {
      await storeCall(page, 'answerUuid', them)
      return true
    }
    if (s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_ATTACKERS') {
      await page.waitForTimeout(1200)
      await storeCall(page, 'answerBoolean', true)
      return true
    }
    return false
  })
  await save()
})

test('02 counters on every token, four players', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '02-crusade-counters', { deck: 'tokens', opponents: 3, arena: 'felt', view: '3d', group: 'gif-crusade' })
  await record()
  await cast(page, 'Hornet Queen')
  await drive(page, async () => (await count(page, true, 'Insect')) >= 4 && (await settled(page)))
  await save()
})

test('04 board wipe, four players', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '04-board-wipe', { deck: 'crime', opponents: 3, arena: 'felt', view: '3d', group: 'gif-wipe' })
  await record()
  await cast(page, 'Damnation')
  await drive(page, async () => (await theirCreatures(page)) === 0 && (await settled(page)))
  await save(3000)
})

test('05 draw triggers ping', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '05-niv-mizzet-pings', { deck: 'dragons', opponents: 1, arena: 'abstract', view: '2d', group: 'gif-pings', engine: { autoTargetLevel: 0 } })
  await record()
  await cast(page, 'Brainstorm')
  // each card drawn pings a different one of the computer's creatures
  const aimed = new Set<string>()
  await drive(page, async () => (await theirCreatures(page)) === 0 && (await settled(page)), async (s, event, state) => {
    if (s.type !== 'GAME_TARGET' || !/damage|any target/i.test(s.message)) return false
    const c = state.players.filter((p: any) => !p.you).flatMap((p: any) => p.battlefield).find((c: any) => c.types.includes('Creature') && event.targets?.includes(c.id) && !aimed.has(c.id))
    if (!c) return false
    aimed.add(c.id)
    await page.waitForTimeout(400)
    await storeCall(page, 'answerUuid', c.id)
    return true
  })
  await save()
})

test('06 burn', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '06-burn', { deck: 'dragons', opponents: 1, arena: 'duel', view: '2d', group: 'gif-burn' })
  const mentor = (await player(page, false)).battlefield.find((c: any) => c.name === 'Mentor of the Meek').id
  await record()
  await cast(page, 'Lightning Bolt')
  await drive(page, async () => (await count(page, false, 'Mentor of the Meek')) === 0 && (await settled(page)), async (s, event) => {
    if (s.type !== 'GAME_TARGET' || !event.targets?.includes(mentor)) return false
    await storeCall(page, 'answerUuid', mentor)
    return true
  })
  await page.waitForTimeout(800)
  await cast(page, 'Breath Weapon')
  await drive(page, async () => (await theirCreatures(page)) === 0 && (await settled(page)))
  await save()
})

test('08 planeswalker', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '08-planeswalker', { deck: 'tokens', opponents: 1, arena: 'island', theme: 'island', view: '2d', group: 'gif-elspeth' })
  await record()
  await cast(page, "Elspeth, Sun's Champion")
  await drive(page, async () => (await count(page, true, 'Elspeth')) === 1 && (await settled(page)))
  await page.waitForTimeout(800)
  await use(page, "Elspeth, Sun's Champion")
  // her -3: destroy all creatures with power 4 or greater
  await drive(page, async () => (await theirCreatures(page)) === 0 && (await settled(page)), async (s, event) => {
    if (s.type !== 'GAME_CHOOSE_ABILITY') return false
    const key = (event.abilities ?? []).find((a: any) => /[-−]3/.test(a.text))?.id
    await page.waitForTimeout(700)
    await storeCall(page, 'answerUuid', key ?? null)
    return true
  })
  await save()
})

test('09 commander from the command zone', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '09-commander', { deck: 'tokens', opponents: 1, arena: 'coffee', theme: 'coffee', view: '3d', group: 'gif-commander', commander: true })
  await record()
  await use(page, "Trostani, Selesnya's Voice", 'command')
  await drive(page, async () => (await count(page, true, 'Trostani')) === 1 && (await settled(page)))
  await page.waitForTimeout(800)
  // a copy of every token: each new Soldier makes Trostani and Soul Warden gain life
  await cast(page, 'Second Harvest')
  await drive(page, async () => (await count(page, true, 'Soldier')) >= 6 && (await settled(page)))
  await save()
})

test('10 a player knocked out, four players', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '10-knockout', { deck: 'tokens', opponents: 3, arena: 'galaxy', view: '2d', group: 'gif-knockout' })
  const them = await holder(page, 'Wood Elves')
  await record()
  await cast(page, 'Craterhoof Behemoth')
  await drive(page, async () => (await count(page, true, 'Craterhoof')) === 1 && (await settled(page)))
  await storeCall(page, 'answerBoolean', true)
  await drive(page, () => atMyAttack(page))
  await storeCall(page, 'answerString', 'special')
  await drive(page, async () => (await gameState(page)).players.find((p: any) => p.id === them).life <= 0 && (await stackEmpty(page)), async (s, event) => {
    if (s.type === 'GAME_TARGET' && event.targets?.includes(them)) {
      await storeCall(page, 'answerUuid', them)
      return true
    }
    if (s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_ATTACKERS') {
      await page.waitForTimeout(1200)
      await storeCall(page, 'answerBoolean', true)
      return true
    }
    return false
  })
  await save(3000)
})

test('11 change the look mid-game, four players', async ({ browser }) => {
  const { page, record, save } = await scene(browser, '11-change-the-look', { deck: 'tokens', opponents: 3, arena: 'felt', view: '2d', group: 'gif-crusade' })
  await record()
  const layout = page.getByTestId('layout-select')
  for (const id of ['table', 'grid', 'arena']) {
    await layout.selectOption(id)
    await page.waitForTimeout(1600)
  }
  // each pick in Settings, Look, then the dialog closes so the board shows the new arena
  const look = async (pick: (page: Page) => Promise<void>) => {
    await page.getByTestId('settings-button').click()
    await page.getByRole('button', { name: 'Look', exact: true }).click()
    await page.waitForTimeout(600)
    await pick(page)
    await page.waitForTimeout(500)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(1600)
  }
  for (const name of ['Nebula', 'Galaxy']) await look((p) => p.getByRole('button', { name, exact: true }).last().click())
  // the Carbon fiber theme is the first button of that name, the arena of the same name the last
  await look(async (p) => {
    await p.getByRole('button', { name: 'Carbon fiber', exact: true }).last().click()
    await p.waitForTimeout(500)
    await p.getByRole('button', { name: 'Carbon fiber', exact: true }).first().click()
  })
  await page.getByTestId('view-toggle').click()
  await page.waitForTimeout(3500)
  await save(500)
})

test('12 import a deck', async ({ browser }) => {
  const dir = `${OUT}/12-import-a-deck`
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
  await login(page, `Avery${Math.floor(Math.random() * 90 + 10)}`)
  await page.getByTestId('open-editor').click()
  await expect(page.locator('[data-testid=card-browser] .result').first()).toBeVisible()
  await page.waitForTimeout(2000)
  const { record, save } = await recorder(page, dir)
  await record()
  await editorMenu(page, 'Import')
  const imp = page.getByTestId('import-dialog')
  await imp.getByLabel('Decklist').fill(readFileSync(`${process.env.GIFS}/${DECKS.dragons}`, 'utf8'))
  await page.waitForTimeout(800)
  await imp.getByRole('button', { name: 'Read it' }).click()
  await page.waitForTimeout(800)
  await imp.getByRole('button', { name: /^(Replace deck|Use this list)$/ }).click()
  await expect.poll(() => page.locator('[data-testid=deck-deck] .dpile-card').count(), { timeout: 30_000 }).toBeGreaterThan(20)
  await page.waitForTimeout(2500)
  await page.getByLabel('Search cards').pressSequentially('Shivan', { delay: 120 })
  const hit = page.locator('.result', { has: page.locator('[data-name="Shivan Dragon"]') }).first()
  await expect(hit).toBeVisible()
  await page.waitForTimeout(1200)
  await hit.hover()
  await page.waitForTimeout(1500)
  await save()
})
