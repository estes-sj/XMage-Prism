import { sleeveUrl } from '../../lib/seatArt'
import { lookOfId } from '../../lib/seatLook'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Card, Game } from '../../protocol/messages'
import { calmOn, useFx, motionOn, type Fx } from '../../lib/fx/useFx'
import { useNudge } from '../../lib/fx/nudge'
import type { FxEvent } from '../../lib/fx/diff'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { CardImage, imageReady } from '../CardImage'
import { panAt, playKey, warmEffects } from '../../lib/sounds'
import { GAME_SOUNDS } from '../../lib/fx/effectSounds'
import { fellLow, isHeavy, isTreasure } from '../../lib/fx/fxSounds'
import { isEntrance } from '../../lib/fx/entrance'
import { identity } from '../../lib/record'
import { BeatCanvas } from './fx/Beats'
import { GlowCanvas } from './fx/GlowCanvas'
import { lightAt } from './fx/glow'
import { addBeat, clearBeats, played, running } from './fx/runner'
import { full } from './fx/full'
import { imageCandidates } from '../../images/resolver'
import { loadedPictures } from '../../lib/fx/pictures'
import { shakeFor } from '../../lib/fx/shake'
import { conjureBeat, wipeAsBeat, wipeBeat } from './fx/table'
import { CLASHES, cascadeBeat, crewBeat, endingBeat, fightBeat, playerCounterBeat, sigilBeat, styleBeat, wheelBeat, type Ending } from './fx/deeds'
import { characterBeat, characterOf, chargeBeat } from './fx/arrivals'
import { cardAt, handAt, playerAt, spotOf, stackAt, zoneAt, type Spot, openingShows } from './fx/where'
import { fizzleBeat, resolveBeat, shatterBeat } from './fx/spell'
import { bounceBeat, commandBeat, discardBeat, graveBeat, exileBeat, millBeat, shuffleBeat, tagBeat } from './fx/zones'
import { attackBeat, blockBeat } from './fx/combat'
import { transformBeat } from './fx/transform'
import { playEntrance } from './fx/entrance'
import { entranceBeat, finalBlowBeat, pointBeat } from './fx/moments'
import { FOUND_S, STEAL_FROM, STEAL_S, asleepBeat, lowLifeBeat, proliferateBeat, riffleAt, riffleBeat, ringBeat, scryBeat, stationBeat, stealBeat, stormBeat, ultimateBeat } from './fx/signs'
import { cmdDamageBeat, crownBeat, dayNightBeat, outBeat } from './fx/players'
import { dealBeat, keepBeat, mulliganBeat, untapBeat } from './fx/opening'
import { introDealt, introDeals } from './GameIntro'
import { manaPips } from './fx/mana'
import { SLAM_S, colourBeat, copyBeat, crackBeat, cracks, emberBeat, extraTurnBeat, gleamBeat, holdBeat, keywordBeat, loyaltyBeat, risenBeat, sagaBeat, shieldBeat, sizeBeat, slamBeat, wakeBeat } from './fx/cards'
import { hash } from './fx/paint'
import { glintBeat, graveCastBeat, levelBeat, radBeat, roomBeat, signBeat, stunBeat, tuckBeat } from './fx/omens'
import { emblemBeat, moveBeat, portalBeat } from './fx/moves'
import { castBeat, castLight, claspBeat, counterWords, deathBeat, drainBeat, force, hitBeat, letters, lifeBeat, settleBeat } from './fx/weight'
import { elementOf, manaOffered } from '../../lib/fx/diff'
import { cardsMove } from './ArrowsOverlay'
import { seatColors } from '../../lib/seats'
import { isForty, shieldLevel } from '../../lib/shield'

/** where a card is on the screen: its centre, its untransformed size and whether it is turned sideways */
interface Box {
  cx: number
  cy: number
  w: number
  h: number
  rot: number
}

interface Flight {
  key: number
  /** none: the card shows its back */
  card: Card | null
  /** the size the picture is drawn at; the keyframes scale it */
  w: number
  h: number
  frames: Keyframe[]
  ms: number
  delay: number
  easing: string
  /** the real card, made invisible (still clickable) until the flight lands */
  hide: HTMLElement | null
  ring?: boolean
  ghost?: boolean
  /** the sleeve on its back */
  sleeve?: string
  /** a zone that bumps when the flight reaches it */
  land?: HTMLElement
  /** not drawn before its delay is over */
  late?: boolean
  /**
   * where the card lands, read again on every frame: the board moves its cards for a while after an update (they glide,
   * a row reflows), and a flight aimed at the first reading would land beside the card and jump. Keyframes from `from`
   * on take the transform it gives.
   */
  track?: { from: number; at: () => string | null }
}

interface Float {
  key: number
  x: number
  y: number
  text: string
  tone: 'gain' | 'loss' | 'note'
  ms: number
  delay: number
}

interface Spark {
  key: number
  x: number
  y: number
  delay: number
}

// an event whose card is not drawn yet is tried again on the next frames, then dropped
const WAIT_MS = 500
// more than this many events waiting at once (a computer's turn): flights play quicker, and past the second number not at all
const BUSY = 6
const FLOOD = 18

// the beats over the page that play on the 3D table too
const ALSO_3D = new Set(['cast', 'draw', 'life', 'counter', 'strike', 'enter'])

// events that stand for many cards play even in a flood: they are one beat however big the board
const BIG = new Set(['wipe', 'tokens', 'out', 'crown', 'daynight', 'untap', 'extraTurn', 'wake', 'ultimate', 'storm'])

// a creature type arrives in character once a turn, then plainly; portals and auras always do
const arrived = new Map<string, Fx>()
let arrivedTurn = -1
function firstOf(how: ReturnType<typeof characterOf>, turn: number, fx: Fx) {
  if (!how || how === 'portal' || how.startsWith('aura')) return how
  if (turn !== arrivedTurn) (arrived.clear(), (arrivedTurn = turn))
  // an event that waits for its card asks again
  if (!arrived.has(how)) arrived.set(how, fx)
  return arrived.get(how) === fx ? how : null
}

// what is on screen or waiting to play, for fxIdle
let shown = 0
let waitingFx = 0
/** No table animation plays or waits: the end of the game waits for this, so the last hit lands first. */
export const fxIdle = () => !shown && !waitingFx && !running.live.length && !useFx.getState().queue.length

/**
 * Plays the queue of table events as animations over the board: a cast lifts to the middle and flies to the stack, a
 * permanent lifts and drops onto its place, counters and life float up, attackers lunge at what they hit. It only
 * draws: the real cards stay where they are and can be clicked all the time, so no prompt ever waits on it. Over the
 * 3D table, which moves its own cards, only the beats on the canvas play (a wipe, tokens, ...).
 */
export function FxOverlay({ flat }: { flat: boolean }) {
  useEffect(() => warmEffects(GAME_SOUNDS), [])
  const pointed = useStore((s) => s.game?.pointed)
  useEffect(() => {
    if (!pointed) return
    const { game } = useStore.getState()
    const by = game?.state?.players.find((p) => p.name === pointed.name)?.id
    addBeat(pointBeat(pointed.id, (game?.state && by && seatColors(game.state.players, true)[by]) || '#f0c76a'))
  }, [pointed])
  const flatRef = useRef(flat)
  useEffect(() => {
    flatRef.current = flat
  }, [flat])
  const [flights, setFlights] = useState<Flight[]>([])
  const [floats, setFloats] = useState<Float[]>([])
  const [sparks, setSparks] = useState<Spark[]>([])
  const [dim, setDim] = useState<{ key: number; ms: number } | null>(null)
  const keyRef = useRef(0)

  useEffect(() => {
    let pending: { fx: Fx; at: number }[] = []
    let frame = 0
    const key = () => ++keyRef.current
    const tick = () => {
      frame = 0
      const now = performance.now()
      for (const fx of useFx.getState().take()) pending.push({ fx, at: now })
      if (!pending.length) return
      if (!motionOn()) {
        pending = []
        waitingFx = 0
        useFx.getState().release()
        return
      }
      const speed = useSettings.getState().ui.animSpeed || 1
      const busy = pending.length > BUSY
      const flood = pending.length > FLOOD
      for (const p of pending) if (p.at === now) announce(p.fx.event, busy, (busy ? 0.5 : 1) / (useSettings.getState().ui.animSpeed || 1))
      // k scales every duration: a backlog plays at twice the speed
      let k = (busy ? 0.5 : 1) / speed
      const game = useStore.getState().game?.state ?? null
      // cards that die to combat damage stay until the strikes are over
      const strike = pending.find((p) => p.fx.event.kind === 'strike')?.fx.event
      const play: Played = { flat: flatRef.current, busy, flights: [], floats: [], sparks: [], dim: 0, strikeMs: strike?.kind === 'strike' ? strikeLength(strike.hits.length, k) : 0, lunged: {}, pulsed: new Set(), wiped: pending.some((p) => p.fx.event.kind === 'wipe'), spread: pending.some((p) => p.fx.event.kind === 'proliferate'), wheel: !busy && pending.some((p) => p.fx.event.kind === 'resolve' && p.fx.event.look === 'wheel') }
      // the hit that ends the game takes its time: the table leans in, and the shield bursts as it lands
      const last = game && !finished.has(game) && game.players.filter((p) => !p.left && p.life > 0).length <= 1 ? pending.find((p) => p.fx.event.kind === 'life' && p.fx.event.life <= 0)?.fx.event : undefined
      if (last?.kind === 'life' && !busy) {
        finished.add(game!)
        k *= 1.9
        const hits = strike?.kind === 'strike' ? strike.hits.length : 0
        play.strikeMs = hits ? strikeLength(hits, k) : 0
        // a commander's or a burn spell's last blow has its own picture
        const by = (kind: 'commander' | 'burn') => pending.some(({ fx: { event: e } }) => (kind === 'commander' ? e.kind === 'cmdDamage' && e.to === last.playerId && e.total >= 21 : !last.combat && e.kind === 'resolve' && e.look === 'damage'))
        const how: Ending | null = by('commander') ? 'commander' : by('burn') ? 'burn' : null
        if (how) ended.add(last.playerId)
        addBeat({ ...(how ? endingBeat(how, () => lifeAt(last.playerId)) : finalBlowBeat(last.playerId, () => lifeAt(last.playerId))), delay: play.strikeMs + (how === 'burn' ? SPELL_LANDS_S * 1000 / speed : 0) }, 1 / speed)
        if (!how) playKey('final_blow', play.strikeMs)
        leanIn(last.playerId, play.strikeMs + 900 / speed)
      }
      // life that one player loses while another gains it, outside combat, goes across
      const lives = busy ? [] : pending.flatMap((p) => (p.fx.event.kind === 'life' && !p.fx.event.combat ? [p.fx.event] : []))
      const gains = lives.filter((e) => e.delta > 0)
      if (gains.length === 1) {
        const to = gains[0].playerId
        for (const e of lives) if (e.delta < 0) (addBeat(drainBeat(() => lifeAt(e.playerId), () => lifeAt(to), -e.delta), k), (play.drained = to))
      }
      const waiting: typeof pending = []
      // the strike first, so the cards dying to it know when it is over
      pending.sort((a, b) => Number(b.fx.event.kind === 'strike') - Number(a.fx.event.kind === 'strike'))
      for (const item of pending) {
        if (flood && !BIG.has(item.fx.event.kind)) continue
        const done = playOne(item.fx, k, game, play, key, now - item.at)
        if (!done && now - item.at < WAIT_MS) waiting.push(item)
      }
      if (flood) useFx.getState().release()
      pending = waiting
      waitingFx = pending.length
      if (play.flights.length) setFlights((f) => [...f, ...play.flights])
      if (play.floats.length) setFloats((f) => [...f, ...play.floats])
      if (play.sparks.length) setSparks((f) => [...f, ...play.sparks])
      if (play.dim && !calmOn()) setDim({ key: key(), ms: play.dim })
      if (pending.length) frame = requestAnimationFrame(tick)
    }
    const unsubscribe = useFx.subscribe((s, before) => {
      if (s.queue.length && s.queue !== before.queue && !frame) frame = requestAnimationFrame(tick)
    })
    // a question that is not a plain priority pass shows the true life totals at once
    const unprompt = useStore.subscribe((s, before) => {
      const p = s.game?.prompt
      if (p && p !== before.game?.prompt && p.type !== 'GAME_SELECT') useFx.getState().release()
    })
    // priority comes to you from someone else: an ember goes from them to the bar you answer in
    let other: string | null = null
    let last = 0
    const passed = useStore.subscribe((s, before) => {
      const g = s.game
      if (!g?.state || g === before.game || g.watching || g.replay || g.over) return
      const holder = g.state.players.find((p) => p.hasPriority)
      if (holder && !holder.you) other = holder.id
      if (!g.prompt || g.prompt === before.game?.prompt || !other) return
      const from = other
      other = null
      const now = performance.now()
      if (!motionOn() || document.hidden || now - last < 1500) return
      last = now
      const bar = () => {
        const r = document.querySelector('[data-prompt]')?.getBoundingClientRect()
        return r?.width ? spotOf(r) : null
      }
      addBeat(emberBeat(() => playerAt(from), bar), 1 / (useSettings.getState().ui.animSpeed || 1))
    })
    // a hidden tab draws no frames: drop what waits rather than play it all on return
    const hidden = () => {
      if (!document.hidden) return
      pending = []
      waitingFx = 0
      clearBeats()
      useFx.getState().take()
      useFx.getState().release()
    }
    document.addEventListener('visibilitychange', hidden)
    tick()
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      unsubscribe()
      unprompt()
      passed()
      if (frame) cancelAnimationFrame(frame)
      useFx.getState().release()
      shown = waitingFx = 0
    }
  }, [])
  useEffect(() => {
    shown = flights.length + floats.length + sparks.length + (dim ? 1 : 0)
  }, [flights, floats, sparks, dim])

  const drop = <T extends { key: number }>(set: (f: (list: T[]) => T[]) => void, key: number) => set((list) => list.filter((x) => x.key !== key))

  return (
    <div className="fx-layer" aria-hidden data-testid="fx-layer">
      <BeatCanvas />
      <GlowCanvas />
      {dim && <Dim key={dim.key} ms={dim.ms} onDone={() => setDim(null)} />}
      {flights.map((f) => (
        <FlightView key={f.key} flight={f} onDone={() => drop(setFlights, f.key)} />
      ))}
      {sparks.map((s) => (
        <SparkView key={s.key} spark={s} onDone={() => drop(setSparks, s.key)} />
      ))}
      {floats.map((f) => (
        <FloatView key={f.key} float={f} onDone={() => drop(setFloats, f.key)} />
      ))}
    </div>
  )
}

interface Played {
  /** the flat board, where the cards themselves fly; else the 3D table, where only the canvas beats play */
  flat: boolean
  /** a backlog: quicker flights, no dimming and no fading ghosts */
  busy: boolean
  flights: Flight[]
  floats: Float[]
  sparks: Spark[]
  dim: number
  strikeMs: number
  /** who gains the life others lose in this batch: their gain shows as it arrives */
  drained?: string
  /** an attacker that died: when its lunge is back, for its ghost to take over */
  lunged: Record<string, number>
  /** graveyards already pulsed in this busy batch */
  pulsed: Set<string>
  /** a wipe plays in this batch: it is the spell's effect, so no ring for it */
  wiped: boolean
  /** a proliferate plays: it shows the counters players get */
  spread: boolean
  /** a wheel plays: it carries the discarded and the drawn cards */
  wheel: boolean
}

const shaken = new WeakSet<Fx>()

/** shakes the whole board (the flat board or the 3D table, with the hand and the prompt), dying away */
function shake(how: 'big' | 'small' | null, delay: number, k: number, busy: boolean) {
  if (!how || busy || !motionOn() || calmOn() || !useSettings.getState().ui.screenShake) return
  const a = how === 'big' ? 8 : 4
  const frames = [0, -1, 0.9, -0.7, 0.5, -0.3, 0.15, 0].map((f, i) => ({ translate: `${(f * a).toFixed(1)}px ${((i % 2 ? 0.5 : -0.4) * f * a).toFixed(1)}px` }))
  document.querySelector('[data-testid=board]')?.animate(frames, { duration: (how === 'big' ? 520 : 320) * k, delay, easing: 'ease-out' })
  played.push(`shake ${how}`)
  if (played.length > 30) played.shift()
}

/**
 * How long an effect plays for its kind: in full the first time in a turn, then in half the time, so a long combo or a
 * row of the same triggers stays quick. An event tried again on later frames keeps what it was given.
 */
const paced = new WeakMap<Fx, number>()
let pacedTurn = -1
const seenNow = new Set<string>()
function pace(fx: Fx, turn: number): number {
  const kept = paced.get(fx)
  if (kept) return kept
  if (turn !== pacedTurn) (seenNow.clear(), (pacedTurn = turn))
  const e = fx.event
  const same = e.kind === 'resolve' || e.kind === 'cast' || e.kind === 'enter' ? `${e.kind} ${e.card.name}` : e.kind === 'tokens' ? `tokens ${e.cards[0]?.card.name}` : e.kind === 'counter' ? `counter ${e.name}` : e.kind === 'size' || e.kind === 'hold' ? e.kind : null
  const f = same && seenNow.has(same) ? 0.5 : 1
  if (same) seenNow.add(same)
  paced.set(fx, f)
  return f
}

/** players whose way out has been shown */
const ended = new Set<string>()
function ending(how: Ending, playerId: string, delay: number, k: number) {
  if (ended.has(playerId)) return
  ended.add(playerId)
  addBeat({ ...endingBeat(how, () => lifeAt(playerId)), delay }, k)
}

/** games whose last hit has been shown */
const finished = new WeakSet<Game>()

/** the whole table comes a little closer to where the last hit lands, and goes back */
function leanIn(playerId: string, ms: number) {
  const board = document.querySelector<HTMLElement>('[data-testid=board]')
  const at = playerAt(playerId)
  if (!board || !at || calmOn()) return
  const transformOrigin = `${at.x}px ${at.y}px`
  board.animate([{ scale: 1, transformOrigin }, { scale: 1.07, transformOrigin, offset: 0.55, easing: 'ease-out' }, { scale: 1.07, transformOrigin, offset: 0.75 }, { scale: 1, transformOrigin }], { duration: ms, easing: 'ease-in' })
}

/** how long an ability's sign takes to the stack, in seconds */
const SIGIL_S = 0.5

/** the picture the 3D table shows a card with */
function tablePicture(id: string): HTMLImageElement | null {
  const card = useStore.getState().game?.state?.players.flatMap((p) => [...p.battlefield, ...p.graveyard, ...p.exile]).find((c) => c.id === id)
  return card ? (imageCandidates(card).map((u) => loadedPictures.get(u)).find((img) => img) ?? null) : null
}

const strikeLength = (hits: number, k: number) => (hits - 1) * 240 * k + 420 * k * 0.55

/** Plans one event. False when what it needs is not on the screen yet, to try again on a later frame. */
/**
 * A commander's name, or its whole entrance at the first cast, as its card leaves the middle for the stack. Asked once
 * as the cast comes in: a spell nobody answers can be off the stack before its row is drawn, and it still has its entrance.
 */
function announce(e: FxEvent, busy: boolean, k: number) {
  if (e.kind !== 'cast' || e.ability || e.copyOf || !e.card.commander) return
  const first = isEntrance(e)
  if (busy && !first) return
  const wait = 594 * k
  const beat = { ...entranceBeat(e.card.name, identity(e.card), !first), delay: wait }
  addBeat(first && playEntrance(e.card, identity(e.card), wait, 3800 * k) ? { ...beat, draw: () => {} } : beat, k)
}

function playOne(fx: Fx, speed: number, game: Game | null, out: Played, key: () => number, age = 0): boolean {
  const e = fx.event
  const k = speed * pace(fx, game?.turn ?? 0)
  // only on the first try: an event waiting for its cards comes back here on later frames
  if (!shaken.has(fx) && shaken.add(fx)) shake(shakeFor(e), e.kind === 'wipe' ? 550 * k : e.kind === 'life' && e.combat ? out.strikeMs : 0, k, out.busy)
  // the beats both views share
  switch (e.kind) {
    case 'resolve': {
      const caster = useFx.getState().owners[e.id] ?? e.owner
      const resolves = resolveBeat({ id: e.id, card: e.card, look: e.look, mass: e.mass && !out.wiped, from: fx.from ? spotOf(fx.from) : null, img: fx.img ?? null, targets: fx.targets ?? {}, caster, to: e.to, owner: e.owner })
      // one creature struck by lightning; a player or several targets get the usual bolts
      const struck = Object.entries(fx.targets ?? {})
      const alone = e.look === 'damage' && !out.busy && struck.length === 1 && elementOf(e.card) === 'bolt' && !game?.players.some((p) => p.id === struck[0][0]) ? struck[0] : null
      addBeat(alone ? full(resolves, { id: 'bolt', cards: [{ id: alone[0], spot: alone[1] }], img: tablePicture(alone[0]), dies: !cardAt(alone[0]) }, k) : resolves, k)
      if (out.wheel && e.look === 'wheel' && game) {
        const at = (id: string, you: boolean) => () => (you ? handAt() : null) ?? zoneAt(id, 'hand') ?? playerAt(id)
        const on = game.players.filter((p) => !p.left)
        addBeat(wheelBeat(on.map((p) => at(p.id, !!p.you)), on.map((p) => p.id)), k)
      }
      if (e.look === 'fight' && !out.busy) {
        const [a, b] = [...e.targets, ...(e.targets.length < 2 && e.card.source?.id ? [e.card.source.id] : [])]
        if (a && b) (addBeat(fightBeat(a, b, fx.targets ?? {}), k), clash(a, b, fx.targets ?? {}, k, out.flat))
      }
      return true
    }
    case 'attack':
      // wait for the attackers to be drawn where they now stand
      if (!e.attackers.some((a) => cardAt(a.id)) && age < WAIT_MS) return false
      addBeat(attackBeat(e.attackers, e.total, k), k)
      return true
    case 'block':
      if (!e.blockers.some((b) => cardAt(b.id)) && age < WAIT_MS) return false
      addBeat(blockBeat(e.blockers), k)
      if (!out.busy) e.blockers.slice(0, 8).forEach((b, i) => squareUp(b.id, b.attacker, i * 120 * k, k, !!game?.players.find((p) => p.you)?.battlefield.some((c) => c.id === b.id)))
      return true
    case 'hold':
      for (const id of e.ids.slice(0, 6)) addBeat({ ...holdBeat(id), delay: out.strikeMs }, k)
      return true
    case 'wake':
      addBeat(wakeBeat(e.ids), k)
      if (out.flat) for (const id of e.ids.slice(0, 16)) boardEl(id)?.animate([{ translate: '0 0', filter: 'brightness(1)' }, { translate: '0 -8px', filter: 'brightness(1.25)', offset: 0.35 }, { translate: '0 0', filter: 'brightness(1)' }], { duration: 560 * k, easing: 'ease-out' })
      else for (const id of e.ids.slice(0, 16)) useNudge.getState().nudge(id, 'hop', 0, 420 * k)
      return true
    case 'size':
      if (out.busy) return true
      addBeat(sizeBeat(e.changes), k)
      for (const { id, delta } of e.changes.slice(0, 16)) {
        if (!out.flat) useNudge.getState().nudge(id, delta > 0 ? 'swell' : 'sag', 0, 640 * k)
        else boardEl(id)?.animate(delta > 0 ? [{ scale: 1 }, { scale: 1.22, filter: 'brightness(1.3)', offset: 0.35 }, { scale: 0.97, offset: 0.75 }, { scale: 1 }] : [{ scale: 1 }, { scale: 0.86, filter: 'saturate(.4) brightness(.75)', offset: 0.4 }, { scale: 1 }], { duration: 640 * k, easing: 'ease-out' })
      }
      return true
    case 'frost':
      if (!out.busy) addBeat(asleepBeat(e.ids), k)
      return true
    case 'extraTurn': {
      const p = game?.players.find((o) => o.id === e.playerId)
      addBeat(extraTurnBeat(p?.you ? 'You take an extra turn' : `${p?.name ?? 'They'} takes an extra turn`), k)
      return true
    }
    case 'leave': {
      if (e.sacrificed && !out.busy) addBeat(tagBeat('sacrifice', () => zoneAt(e.playerId, 'graveyard'), 'Sacrificed', 500 * k), k)
      if (e.card.token && cracks(e.card.name) && fx.spot && !out.busy) {
        const goal = cracks(e.card.name)!.to
        addBeat(crackBeat(e.id, e.card.name, fx.spot, () => (goal === 'mana' ? manaAt(e.playerId) : goal === 'library' ? zoneAt(e.playerId, 'library') : lifeAt(e.playerId))), k)
        return true
      }
      const cause = e.sacrificed ? 'sacrifice' : e.cause
      // without its picture a card on the flat board dies as before, with its text face
      if (e.to === 'graveyard' && cause && fx.spot && (fx.img || !out.flat) && !out.busy) {
        // it dies to the hit it takes: a blocker as the strikes land, an attacker once its lunge is over, else as the spell reaches it
        const wait = out.lunged[e.id] ?? (out.strikeMs || (e.cause ? SPELL_LANDS_S * 1000 * k : 0))
        addBeat(deathBeat(e.id, cause, fx.spot, fx.img ?? null, wait / 1000 / k, out.lunged[e.id] === undefined), k)
        addBeat(graveBeat(e.id, e.playerId, wait + 700 * k), k)
        return true
      }
      if (e.to !== 'exile' && e.to !== 'hand' && e.to !== 'command' && e.to !== 'library') break
      if (!fx.spot || out.busy) return true
      const you = useStore.getState().game?.state?.players.find((p) => p.you)?.id
      if (e.to === 'library') addBeat(tuckBeat(fx.spot, fx.img ?? null, e.playerId), k)
      else if (e.to === 'exile') addBeat(full(exileBeat(e.id, fx.spot, fx.img ?? null, e.playerId), { id: 'exile', cards: [{ id: e.id, spot: fx.spot }], img: fx.img }, k), k)
      else if (e.to === 'command') addBeat(commandBeat(fx.spot, fx.img ?? null, e.playerId), k)
      else {
        const yours = e.playerId === you
        const landing = yours ? [...document.querySelectorAll<HTMLElement>(`.hand .card-tile[data-name="${CSS.escape(e.card.name)}"]`)].at(-1) ?? null : null
        addBeat(bounceBeat(fx.spot, fx.img ?? null, e.playerId, yours, landing, k), k)
      }
      return true
    }
    case 'countered': {
      if (!fx.from) return true
      const owner = useFx.getState().owners[e.id] ?? null
      const from = { ...spotOf(fx.from), rot: false }
      addBeat(e.how === 'fizzled' ? fizzleBeat(e.id, from, fx.img ?? null, owner) : full(shatterBeat(e.id, from, fx.img ?? null, fx.by ? spotOf(fx.by) : null, owner), { id: 'counter', cards: [], img: fx.img }, k), k)
      return true
    }
    case 'transform': {
      if (!fx.spot || out.busy) return true
      if (!cardAt(e.id) && age < WAIT_MS) return false
      addBeat(transformBeat(e.id, fx.spot, fx.img ?? null, e.card.name, k), k)
      return true
    }
    case 'out':
      addBeat(outBeat(e.playerId, e.name, e.place, e.of, e.turn), k)
      return true
    case 'crown': {
      const p = game?.players.find((o) => o.id === e.to)
      const label = e.what === 'monarch' ? (p?.you ? 'You are the monarch' : `${p?.name ?? 'They'} is the monarch`) : p?.you ? 'You take the initiative' : `${p?.name ?? 'They'} takes the initiative`
      addBeat(crownBeat(e.what, e.from, e.to, label), k)
      return true
    }
    case 'daynight':
      addBeat(full(dayNightBeat(e.to), { id: 'dawn', cards: [], night: e.to === 'night', words: e.to === 'night' ? 'Night falls' : 'Day breaks' }, k), k)
      return true
    case 'shuffle':
      if (!out.busy) addBeat(shuffleBeat(e.playerId), k)
      return true
    case 'mulligan':
      if (!out.busy && fx.cards?.length) addBeat(mulliganBeat(e.playerId, fx.cards), k)
      return true
    case 'untap':
      // one band of light however many untap, so it plays after a backlog too (the taps of the turn before often are one)
      addBeat(untapBeat(e.ids), k)
      return true
    case 'draw': {
      if (!e.opening || !e.ids.length) break
      if (e.opening === 'keep') {
        if (!out.busy) addBeat(keepBeat(e.ids, k), k)
        return true
      }
      // the opening circle deals the hand when it ends: not under it as well
      if (e.opening === 'deal' && !introDeals.has(e) && (document.querySelector('.game-intro:not([data-done])') || e.ids.every((id) => introDealt.has(id)))) return true
      // the opening hand is dealt on both views, instead of drawn: into the window that asks about it, which opens a
      // moment later, or into the hand when nothing is asked (sooner than WAIT_MS, when the event is let go)
      if (!openingShows(e.ids) && age < 0.8 * WAIT_MS) return false
      if (!out.busy) addBeat(dealBeat(e.playerId, e.ids, e.opening === 'redeal' ? Math.max(0, 0.8 - age / 1000) : 0, k), k)
      return true
    }
    case 'mill':
      if (!out.busy) addBeat(millBeat(e.playerId, e.cards, e.surveil), k)
      return true
    case 'scry':
      if (!out.busy) addBeat(scryBeat(e.playerId, () => zoneAt(e.playerId, 'library'), e.count, e.dig ? 'Top cards' : `${e.surveil ? 'Surveil' : 'Scry'} ${e.count}`), k)
      return true
    case 'command': {
      if (e.what === 'ring' && !out.busy) {
        const p = game?.players.find((o) => o.id === e.playerId)
        addBeat(ringBeat(() => zoneAt(e.playerId, 'command') ?? playerAt(e.playerId), `The Ring tempts ${p && !p.you ? p.name : 'you'}`), k)
        return true
      }
      if (e.what === 'dungeon' && e.room && !out.busy) {
        addBeat(roomBeat(e.room, e.fresh), k)
        return true
      }
      if (e.what === 'emblem' && !out.busy) {
        addBeat(emblemBeat(() => zoneAt(e.playerId, 'command') ?? playerAt(e.playerId), e.card.name.startsWith('Emblem') ? e.card.name : 'Emblem'), k)
        return true
      }
      const label = e.what === 'ring' ? 'The Ring tempts' : e.what === 'dungeon' ? (e.room ?? e.card.name) : e.card.name
      addBeat(tagBeat(e.what, () => zoneAt(e.playerId, 'command') ?? playerAt(e.playerId), label), k)
      return true
    }
    case 'control': {
      // wait for the card on its new side of the table
      if (!cardAt(e.id) && age < WAIT_MS) return false
      const p = game?.players.find((o) => o.id === e.to)
      const words = p?.you ? 'You take control' : `${p?.name ?? 'They'} takes control`
      const steal = stealBeat(e.id, out.flat && fx.from && !out.busy ? spotOf(fx.from) : null, () => lifeAt(e.to), words)
      const now = cardAt(e.id)
      addBeat(fx.spot && now && !out.busy ? full(steal, { id: 'steal', cards: [{ spot: fx.spot }, { id: e.id, spot: now }], img: fx.img, from: lifeAt(e.to), words }, k) : steal, k)
      // the 3D table glides its own card across; the flat board draws it on the other board at once, so fly it there
      const el = out.flat && fx.from && !out.busy ? boardEl(e.id) : null
      if (!el || !fx.from) return true
      const from = rectBox(fx.from)
      const to = boxOf(el)
      out.flights.push({ ...flight(key(), e.card, to.w, to.h, [at(from, to.w), { ...at({ ...from, rot: from.rot + 3 }, to.w), offset: STEAL_FROM * 0.35 }, { ...at({ ...from, rot: from.rot - 3 }, to.w), offset: STEAL_FROM * 0.7 }, { ...at(from, to.w), offset: STEAL_FROM, easing: 'cubic-bezier(.65,0,.35,1)' }, at(to, to.w)], STEAL_S * 1000 * k, 'ease-in-out', el), track: { from: 4, at: () => (el.isConnected ? transformOf(at(boxOf(el), to.w)) : null) } })
      return true
    }
    case 'discard':
      if (!out.busy && !out.wheel) addBeat(discardBeat(e.playerId, e.cards.map((c) => c.card), fx.cards ?? []), k)
      return true
    case 'crew':
      if (!out.busy) addBeat(crewBeat(e.id, e.by), k)
      return true
    case 'cascade':
      if (!out.busy) addBeat(cascadeBeat(() => zoneAt(e.playerId, 'library'), e.cards, e.playerId), k)
      return true
    case 'sign': {
      // in a flood only what the whole table should know
      if (out.busy && !['combat', 'skip', 'rewind', 'blessing', 'speed', 'vote', 'away', 'solved'].includes(e.what)) return true
      const p = game?.players.find((o) => o.id === e.playerId)
      const life = () => (e.playerId ? lifeAt(e.playerId) : null)
      // a permanent that has just come is not drawn yet
      if (e.ids.length && !e.ids.some((id) => cardAt(id)) && age < WAIT_MS) return false
      const sign = signBeat(e, fx.img ?? null, life, p?.name ?? 'The', !!p?.you) ?? moveBeat(e, fx.img ?? null, life, !!p?.you)
      if (sign) addBeat(sign, k)
      return true
    }
    case 'ultimate':
      addBeat(full(ultimateBeat(e.id, fx.spot ?? null, fx.img ?? null, 'Ultimate'), { id: 'ultimate', cards: fx.spot ? [{ id: e.id, spot: fx.spot }] : [], img: fx.img, words: 'Ultimate' }, k), k)
      return true
    case 'proliferate':
      if (!out.busy) addBeat(proliferateBeat(e.ids, (id) => cardAt(id) ?? lifeAt(id)), k)
      return true
    case 'storm':
      addBeat(full(stormBeat(e.copies, fx.img ?? null), { id: 'storm', cards: [], img: fx.img, copies: e.copies, words: `Storm ${e.copies}` }, k), k)
      return true
    case 'station':
      if (!out.busy) addBeat(stationBeat(e.id, e.by, e.from, e.to, e.goal, e.ready), k)
      return true
    case 'life':
      // before the return for a loss a strike still holds back: its glow comes with the hit
      if (fellLow(e) && e.life > 0) addBeat({ ...lowLifeBeat(() => lifeAt(e.playerId)), delay: e.combat ? out.strikeMs : 0 }, k)
      break
    case 'lost':
      ending(e.how, e.playerId, 0, k)
      return true
    case 'cmdDamage':
      if (out.busy) return true
      if (e.total >= 21) ending('commander', e.to, out.strikeMs, k)
      addBeat(cmdDamageBeat(e.id, e.name, e.to, e.delta, e.total, k), k)
      // five from the end, like a life total of five
      if (e.total >= 16 && e.total < 21 && e.total - e.delta < 16) addBeat(lowLifeBeat(() => lifeAt(e.to)), k)
      return true
    case 'wipe':
      if (fx.wipe) {
        const wipe = e.as ? wipeAsBeat(e.cards, fx.wipe, e.as) : wipeBeat(e.cards, fx.wipe)
        const id = e.as === 'light' ? 'judge' : e.as === 'void' ? 'void' : e.as === 'fire' ? 'fire' : null
        addBeat(id ? full(wipe, { id, cards: fx.wipe.victims.slice(0, 12) }, k) : wipe, k)
      }
      return true
    case 'tokens':
    case 'enter': {
      const cards = e.kind === 'tokens' ? e.cards : e.card.token ? [e] : null
      if (!cards) break
      // wait for the new cards to be drawn, on the board or the table
      if (!cards.every((c) => cardAt(c.id)) && age < WAIT_MS) return false
      const [coins, others] = [cards.filter((c) => isTreasure(c.card)), cards.filter((c) => !isTreasure(c.card))]
      if (coins.length) addBeat(glintBeat(coins.map((c) => c.id)), k)
      if (others.length) addBeat(conjureBeat(others, k), k)
      return true
    }
  }
  if (!out.flat && e.kind === 'attach') {
    // an attached card hops onto its host while the table glides it there
    useNudge.getState().nudge(e.id, 'hop', 0, 480 * k)
    if (!out.busy) addBeat(claspBeat(e.to, 420 * k), k)
    return true
  }
  if (!out.flat && e.kind === 'leave') {
    if (e.to === 'graveyard') addBeat(graveBeat(e.id, e.playerId, out.strikeMs), k)
    return true
  }
  // the 3D table moves its own cards, but a cast flight, a draw, a float and a hit are drawn over it from the same events
  if (!out.flat && !ALSO_3D.has(e.kind)) return true
  switch (e.kind) {
    case 'cast': {
      const row = stackEl(e.id)
      if (!row) return false
      if (e.copyOf && !out.busy) {
        addBeat(copyBeat(() => stackAt(e.copyOf!), () => stackAt(e.id)), k)
        return true
      }
      const to = cardBox(row)
      const el = row.querySelector<HTMLElement>('.card-tile') ?? row
      if (e.ability) {
        const source = e.card.source?.id
        const start = source ? cardAt(source) : null
        if (!source || !start) return true
        // the ability leaves its card as a sign, and its row lights up as the sign settles there
        addBeat(sigilBeat(e.id, e.card.source?.colors?.[0], () => cardAt(source) ?? start, () => stackAt(e.id), SIGIL_S), k)
        el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: SIGIL_S * 1000 * k })
        return true
      }
      // a card nobody has seen yet (an opponent's) waits a moment for its picture, then lifts with its text face if need be
      if (!imageReady(e.card) && age < 350) return false
      const grave = e.grave ? zoneAt(e.grave, 'graveyard') : e.exile ? zoneAt(e.exile, 'exile') : null
      const from = fx.from ? rectBox(fx.from) : grave ? { cx: grave.x, cy: grave.y, w: grave.w, h: grave.h, rot: 0 } : e.by ? panelBox(e.by) : null
      const big = centre()
      if (e.exile && !out.busy) addBeat(portalBeat(() => zoneAt(e.exile!, 'exile')), k)
      if (e.grave && !out.busy) addBeat(graveCastBeat(() => zoneAt(e.grave!, 'graveyard'), { x: big.cx, y: big.cy, w: big.w, h: big.h }), k)
      const w = big.w
      const start = from ? at(from, w, 0.6) : { ...at(big, w, 0), transform: `${at(big, w).transform} scale(0.8)` }
      // a spell of six mana or more is held longer, while it charges
      const mighty = !out.busy && !e.card.types.includes('Land') && e.card.manaValue >= 6
      const ms = (mighty ? 1500 : 900) * k
      const light = castLight(e.card)
      out.flights.push({
        ...flight(key(), e.card, w, big.h, [{ ...start, boxShadow: `0 0 0 0 ${light}00` }, { ...at(big, w), boxShadow: `0 0 34px 4px ${light}`, offset: 0.3 }, { ...at(big, w), boxShadow: `0 0 40px 6px ${light}`, offset: 0.66 }, { ...at(to, w), boxShadow: `0 0 20px 2px ${light}`, opacity: 0.9 }, { ...at(to, w, 0), boxShadow: `0 0 0 0 ${light}00` }], ms, 'cubic-bezier(.3,.7,.3,1)', el),
        track: { from: 3, at: () => (row.isConnected ? transformOf(at(cardBox(row), w)) : null) },
      })
      if (!out.busy) out.dim = Math.max(out.dim, ms)
      const wears = out.busy ? null : castBeat(e.card, { x: big.cx, y: big.cy, w: big.w, h: big.h }, ms / k)
      if (mighty) addBeat(chargeBeat(e.card.id, letters(e.card), e.card.manaValue, { x: big.cx, y: big.cy, w: big.w, h: big.h }, ms / k), k)
      else if (wears) addBeat(wears, k)
      return true
    }
    case 'enter': {
      const heavy = isHeavy(e.card)
      const twin = e.copyOf
      const character = out.busy || e.card.token || e.card.faceDown ? null : firstOf(characterOf(e.card), game?.turn ?? 0, fx)
      const accent = (lands: number) => {
        if (heavy) playKey(out.busy ? 'card_land' : 'heavy', out.busy ? 0 : SLAM_S * 1000 * k, panAt(cardAt(e.id)?.x ?? innerWidth / 2))
        if (out.busy) return
        if (heavy) (addBeat(slamBeat(e.id), k), slammed(e.id, e.playerId, SLAM_S * 1000 * k, k, out.flat))
        if (e.grave) addBeat(risenBeat(e.id, e.grave), k)
        if (twin) addBeat(copyBeat(() => cardAt(twin), () => cardAt(e.id)), k)
        if (e.card.commander) addBeat(gleamBeat(e.id, lands), k)
        if (e.card.types.includes('Land') && !e.card.token) addBeat(settleBeat(e.id, manaOffered(e.card) ?? BASICS[e.card.subtypes[0]] ?? null, lands * 0.72), k)
        if (character === 'beast' || character === 'goblin') shake('small', lands, k, false)
        if (character) {
          const comes = characterBeat(e.id, character, lands / k, character.startsWith('aura') ? e.card.permanent?.attachedTo : null)
          const spot = cardAt(e.id)
          addBeat(spot && (character === 'dragon' || character === 'angel') ? full(comes, { id: character, cards: [{ id: e.id, spot }], img: tablePicture(e.id) }, k) : comes, k)
        }
        const c = character || e.card.types.includes('Land') || e.card.token ? null : colourBeat(e.id, e.card.colors[0] ?? '', lands)
        if (c) addBeat(c, k)
      }
      if (!out.flat) {
        // on the table the card drops by itself: a ring of light where it lands
        const at3 = cardAt(e.id)
        if (!at3) return age >= WAIT_MS
        accent(heavy ? SLAM_S * 1000 * k : 380 * k)
        if (e.grave) useNudge.getState().nudge(e.id, 'rise', 0, 1300 * k)
        else if (heavy && !out.busy) useNudge.getState().nudge(e.id, 'slam', 0, SLAM_S * 1000 * k)
        out.sparks.push({ key: key(), x: at3.x, y: at3.y, delay: 380 * k })
        return true
      }
      const el = boardEl(e.id)
      if (!el) return false
      const to = boxOf(el)
      const land = e.card.types.includes('Land')
      const w = to.w
      const lifted: Box = { ...to, cy: to.cy - to.h * 0.25, rot: 0 }
      const pile = e.grave && !out.busy ? zoneAt(e.grave, 'graveyard') : null
      const from = fx.from ? rectBox(fx.from) : null
      const start = from ? at(from, w) : { ...at(lifted, w, 0), transform: `${at(lifted, w).transform} scale(1.35)` }
      const hold = e.legendary ? 0.55 : 0.45
      const frames: Keyframe[] = land
        ? [start, { ...at(to, w), transform: `${at({ ...to, cy: to.cy - to.h * 0.05 }, w).transform} scale(1.14)`, offset: 0.62 }, { ...at(to, w), transform: `${at(to, w).transform} scale(0.965)`, offset: 0.8 }, at(to, w)]
        : [start, { ...at(lifted, w), transform: `${at(lifted, w).transform} scale(1.3)`, offset: 0.35 }, { ...at(lifted, w), transform: `${at(lifted, w).transform} scale(1.3)`, offset: hold }, at(to, w)]
      if (heavy && !out.busy) {
        // lifted high, held a moment, then down hard
        const high: Box = { ...to, cy: to.cy - to.h * 0.7, rot: 0 }
        const over = { ...at(high, w), transform: `${at(high, w).transform} scale(1.55)` }
        frames.splice(0, frames.length, start, { ...over, offset: 0.45 }, { ...over, offset: 0.62, easing: 'cubic-bezier(.7,0,1,.6)' }, at(to, w))
      }
      if (pile) {
        // up out of the pile without colour, which comes back as it lands
        const out0 = at({ cx: pile.x, cy: pile.y, w: Math.min(pile.w, w * 0.5), h: 0, rot: 0 }, w)
        const up = at({ cx: pile.x, cy: pile.y - 40, w: Math.min(pile.w, w * 0.5) * 1.2, h: 0, rot: 0 }, w)
        const grey = 'grayscale(1) brightness(.6)'
        frames.splice(0, frames.length, { ...out0, opacity: 0, filter: 'grayscale(1) brightness(.35)' }, { ...up, filter: grey, offset: 0.28 }, { ...at(lifted, w), transform: `${at(lifted, w).transform} scale(1.12)`, filter: 'grayscale(.9) brightness(.8)', offset: 0.75 }, { ...at(to, w), filter: 'grayscale(0) brightness(1)' })
      }
      // a short arrival; a legendary keeps a brief accent, a land its quick drop
      const ms = (pile ? 1250 : heavy && !out.busy ? SLAM_S * 1000 : land ? 480 : character && !character.startsWith('aura') ? 900 : e.legendary ? 650 : 420) * k
      accent(ms)
      out.flights.push({ ...flight(key(), e.card, w, (w * 7) / 5, frames, ms, 'cubic-bezier(.4,0,.2,1)', el), ring: e.legendary, track: { from: frames.length - 1, at: () => (el.isConnected ? transformOf(at(boxOf(el), w)) : null) } })
      return true
    }
    case 'leave': {
      // a batch: the graveyard's count pulses once per player instead of a flight per card
      if (out.busy && e.to === 'graveyard' && !out.pulsed.has(e.playerId) && out.pulsed.add(e.playerId))
        zoneEl(e.playerId, 'graveyard')?.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], { duration: 320 * k, easing: 'ease-out' })
      if (!fx.from || out.busy) return true
      const from = rectBox(fx.from)
      const w = from.w
      const grave = e.to === 'graveyard' ? zoneEl(e.playerId, 'graveyard') : null
      if (grave) {
        // a blocker that dies stands still until the strikes are over; an attacker that dies waits for its lunge
        const wait = out.lunged[e.id] ?? out.strikeMs
        out.flights.push({ ...dying(key(), e.card, from, rectBox(grave.getBoundingClientRect()), k, wait), land: grave })
        return true
      }
      const sunk = { ...from, cy: from.cy + 20 }
      const fade = 420 * k
      const lunged = out.lunged[e.id]
      // a blocker that dies stands still until the strikes are over; an attacker that dies fades after its lunge
      const wait = lunged === undefined ? out.strikeMs : 0
      const ms = fade + wait
      const still = wait / ms
      const frames: Keyframe[] = [at(from, w, 1), ...(still ? [{ ...at(from, w, 1), offset: still }] : []), { ...at(sunk, w, 0), transform: `${at(sunk, w).transform} scale(0.85)` }]
      out.flights.push({ ...flight(key(), e.card, w, from.h, frames, ms, 'ease-in', null), delay: lunged ?? 0, late: lunged !== undefined, ghost: !out.strikeMs })
      return true
    }
    case 'attach': {
      const el = boardEl(e.id)
      if (!el || !fx.from) return true
      const from = rectBox(fx.from)
      const to = boxOf(el)
      if (!out.busy) addBeat(claspBeat(e.to, 440 * k), k)
      if (Math.hypot(from.cx - to.cx, from.cy - to.cy) < 8) return true
      out.flights.push({ ...flight(key(), e.card, to.w, to.h, [at(from, to.w), at(to, to.w)], 480 * k, 'cubic-bezier(.4,0,.2,1)', el), track: { from: 1, at: () => (el.isConnected ? transformOf(at(boxOf(el), to.w)) : null) } })
      return true
    }
    case 'counter': {
      const el = boardEl(e.target) ?? document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(e.target)}"] [data-testid=life]`)
      // a permanent on the 3D table is not in the page: float from where the table puts it
      const spot = el ? null : cardAt(e.target)
      if (!el && !spot) return true
      const r = el ? el.getBoundingClientRect() : new DOMRect(spot!.x - spot!.w / 2, spot!.y - spot!.h / 2, spot!.w, spot!.h)
      const kind = e.name.toLowerCase()
      if (!out.busy && !out.spread && e.delta > 0 && (kind === 'poison' || kind === 'energy') && game?.players.some((p) => p.id === e.target)) {
        addBeat(playerCounterBeat(kind, () => lifeAt(e.target), e.delta, e.count), k)
        return true
      }
      if (!out.busy && !out.spread && e.delta > 0 && kind === 'rad' && game?.players.some((p) => p.id === e.target)) addBeat(radBeat(() => lifeAt(e.target), e.count), k)
      if (!out.spread && kind === 'poison' && e.count >= 8 && e.count < 10 && e.count - e.delta < 8 && game?.players.some((p) => p.id === e.target)) addBeat(lowLifeBeat(() => lifeAt(e.target)), k)
      if (!out.busy && e.delta > 0 && kind === 'stun') addBeat(stunBeat(e.target), k)
      if (!out.busy && e.delta > 0 && kind === 'level') addBeat(levelBeat(e.target, e.count), k)
      const words = counterWords(e.name, e.delta)
      if (!out.busy && kind === 'lore' && e.delta > 0) addBeat(sagaBeat(e.target, e.count), k)
      // loyalty lost in a main phase was spent, elsewhere it was damage
      if (!out.busy && kind === 'loyalty' && (e.delta > 0 || /MAIN/.test(game?.step ?? ''))) {
        addBeat(loyaltyBeat(e.target, e.delta), k)
      }
      out.floats.push({ key: key(), x: r.left + r.width / 2, y: r.top + 6, text: words, tone: words.startsWith('+') ? 'gain' : 'loss', ms: 1300 * k, delay: 0 })
      if (!out.busy) lightAt(r.left + r.width / 2, r.top + r.height / 2, words.startsWith('+') ? [0.4, 1, 0.35] : [1, 0.15, 0.4])
      return true
    }
    case 'life': {
      // a combat loss floats from the strike instead, at its impact
      if (useFx.getState().held[e.playerId] !== undefined) return true
      const el = lifeEl(e.playerId)
      const forty = game ? isForty(game) : false
      if (!out.busy && shieldLevel(e.life, forty) > shieldLevel(e.life - e.delta, forty)) addBeat({ ...shieldBeat(() => lifeAt(e.playerId), hash(e.playerId) + e.life + 100), delay: useFx.getState().held[e.playerId] !== undefined ? out.strikeMs : 0 }, k)
      // life drained from others shows as it arrives
      const late = out.drained === e.playerId ? 560 * k : 0
      if (!out.busy) addBeat(lifeBeat(() => lifeAt(e.playerId), e.delta, hash(e.playerId) + e.life, late), k)
      if (!el) return true
      if (!out.busy) jolt(el, e.delta, late, k)
      const r = el.getBoundingClientRect()
      out.floats.push({ key: key(), x: r.left + r.width / 2, y: r.top, text: `${e.delta > 0 ? '+' : '−'}${Math.abs(e.delta)}`, tone: e.delta > 0 ? 'gain' : 'loss', ms: 1200 * k, delay: late })
      return true
    }
    case 'mana': {
      const you = game?.players.find((p) => p.you)?.id === e.playerId
      if (out.busy && !you) return true
      return manaPips(e, you, k, age >= WAIT_MS)
    }
    case 'tap':
    case 'damage':
    case 'tokens':
      return true
    case 'draw': {
      // yours fly from the library to their place in the hand, an opponent's only flick from library to hand count
      const library = zoneEl(e.playerId, 'library')
      if (!library) return true
      if (out.wheel) {
        // the wheel brings them: they show as it stops
        for (const id of e.ids) document.querySelector(`.hand [data-card-id="${CSS.escape(id)}"]`)?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 2000 * k })
        return true
      }
      // on the 3D table the cards leave the pile on the table
      const pile = out.flat ? null : zoneAt(e.playerId, 'library')
      // a searched card: the word once, on a path that does not wait for the hand
      const searched = () => e.tutor && addBeat(riffleBeat(e.playerId, () => zoneAt(e.playerId, 'library')), k)
      const found = e.tutor ? FOUND_S * 1000 * k : 0
      const cards = e.ids.slice(0, 7).map((id) => ({ id, el: document.querySelector<HTMLElement>(`.hand [data-card-id="${CSS.escape(id)}"]`), card: useStore.getState().game?.state?.hand.find((c) => c.id === id) }))
      const missing = cards.some((c) => !c.el)
      // several cards that the hand does not show (a raised or folded hand) are not waited for to the end
      if (missing && !out.busy && (cards.length === 1 || age < 250)) return false
      // hidden, or a busy moment: card backs and the count, so the draw is never lost
      if (!e.ids.length || missing || out.busy) {
        searched()
        const hand = zoneEl(e.playerId, 'hand')
        if (hand) {
          const from = rectBox(library.getBoundingClientRect())
          const to = rectBox(hand.getBoundingClientRect())
          out.floats.push(...floatOn(key(), hand, `+${e.ids.length || e.count}`, k).map((f) => ({ ...f, delay: found })))
          // a back for each card, up to five
          const backs = out.busy ? 1 : Math.min(5, e.ids.length || e.count)
          for (let i = 0; i < backs; i++)
            out.flights.push({ ...flight(key(), null, 30, 42, [at({ ...from, w: 30, rot: 0 }, 30), { ...at({ ...from, cy: from.cy - 26, w: 34, rot: -6 }, 30), offset: 0.4 }, at({ ...to, w: 18, rot: 12 }, 30, 0.4)], 440 * k, 'ease-in-out', null), delay: found + i * 130 * k, late: found + i > 0, land: hand, sleeve: sleeveUrl(lookOfId(e.playerId).sleeve) })
        }
        return true
      }
      searched()
      const from = pile ? ({ cx: pile.x, cy: pile.y, w: pile.w, h: pile.h, rot: 0 } as Box) : rectBox(library.getBoundingClientRect())
      if (e.tutor) {
        // it comes out of the pile where that is held, and shows its face a moment
        const held = riffleAt(pile ?? spotOf(library.getBoundingClientRect()))
        Object.assign(from, { cx: held.x, cy: held.y, w: held.w, h: held.h })
        // not in the hand before it is found (it can be clicked all the same)
        for (const { el } of cards) el?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: found })
      }
      cards.forEach(({ el, card }, i) => {
        if (!el || !card) return
        const to = boxOf(el)
        lightAt(to.cx, to.cy, [0.55, 0.75, 1], (420 + i * 90) * k)
        out.flights.push({ ...flight(key(), card, to.w, to.h, [at({ ...from, rot: 0 }, to.w, 0.6), { ...at({ ...from, cy: from.cy - Math.max(24, to.h * 0.3), w: to.w * 0.9, rot: -5 }, to.w), offset: 0.4 }, at(to, to.w)], (e.tutor ? 730 : 480) * k, 'cubic-bezier(.4,0,.2,1)', el), delay: found + i * 130 * k, late: true, track: { from: 2, at: () => (el.isConnected ? transformOf(at(boxOf(el), to.w)) : null) } })
      })
      return true
    }
    case 'strike': {
      const gap = 240 * k
      const lunge = 420 * k
      const words = out.busy ? null : keywordBeat(e, (id) => cardAt(id) ?? lifeAt(id) ?? (fx.rects?.[id] ? spotOf(fx.rects[id]) : null), 0.24, 0.42 * 0.45)
      if (words) addBeat(words, k)
      if (words)
        e.hits.forEach((hit, i) => {
          const how = e.how?.[hit.attacker]
          const key = how?.trample ? 'trample' : how?.deathtouch ? 'deathtouch' : how?.first ? 'first_strike' : how?.lifelink ? 'lifelink' : null
          if (key) playKey(key, (i * 240 + 420 * 0.45) * k, panAt((cardAt(hit.target) ?? lifeAt(hit.target))?.x ?? innerWidth / 2))
        })
      if (!out.busy)
        e.hits.slice(0, 8).forEach((hit, i) => {
          const spot = (id: string) => cardAt(id) ?? (out.flat ? lifeAt(id) : playerAt(id)) ?? (fx.rects?.[id] ? spotOf(fx.rects[id]) : null)
          const [style, from, to] = [e.styles?.[hit.attacker], spot(hit.attacker), spot(hit.target)]
          if (style && from && to) addBeat(styleBeat(hit.attacker, style, from, to, 0.42 * 0.45, i * gap), k)
        })
      if (!out.flat) return strike3d(e, k, out, key, game)
      e.hits.forEach((hit, i) => {
        const el = boardEl(hit.attacker)
        const card = findCard(game, hit.attacker) ?? e.cards[hit.attacker]
        const fromRect = el ? null : fx.rects?.[hit.attacker]
        const target = boardEl(hit.target) ?? panelEl(hit.target)
        const targetRect = target?.getBoundingClientRect() ?? fx.rects?.[hit.target]
        if (!card || (!el && !fromRect) || !targetRect) return
        const from = el ? boxOf(el) : rectBox(fromRect!)
        const t = rectBox(targetRect)
        // most of the way there, then back
        const hitBox: Box = { ...from, cx: from.cx + (t.cx - from.cx) * 0.7, cy: from.cy + (t.cy - from.cy) * 0.7 }
        const w = from.w
        const f = force(card.power)
        const len = Math.hypot(t.cx - from.cx, t.cy - from.cy) || 1
        const way = { x: (t.cx - from.cx) / len, y: (t.cy - from.cy) / len }
        // it draws back first, further when it is heavy
        const back: Box = { ...from, cx: from.cx - way.x * (8 + 34 * f), cy: from.cy - way.y * (8 + 34 * f) }
        const lift = `${at(hitBox, w).transform} scale(1.12)`
        // a flyer swoops up and over, one that cannot be blocked goes unseen
        const mid = { cx: (back.cx + hitBox.cx) / 2, cy: (back.cy + hitBox.cy) / 2 }
        const style = out.busy ? undefined : e.styles?.[hit.attacker]
        const way2: Keyframe[] = style === 'flying' ? [{ ...at({ ...from, ...mid, cy: mid.cy - from.h * 0.45, rot: from.rot + 8 }, w), transform: `${at({ ...from, ...mid, cy: mid.cy - from.h * 0.45, rot: from.rot + 8 }, w).transform} scale(1.25)`, offset: 0.33 }] : style === 'sneak' ? [{ ...at({ ...from, ...mid }, w, 0.12), offset: 0.33 }] : []
        out.flights.push({
          ...flight(key(), card, w, from.h, [at(from, w), { ...at({ ...back, rot: from.rot - 5 * f }, w), offset: 0.2 }, ...way2, { ...at(hitBox, w), transform: lift, offset: 0.45 }, { ...at(hitBox, w), transform: lift, offset: 0.55 + 0.08 * f }, at(from, w)], lunge, 'cubic-bezier(.5,0,.5,1)', el),
          delay: i * gap,
        })
        if (!el) out.lunged[hit.attacker] = i * gap + lunge
        const impact = i * gap + lunge * 0.45
        playKey('combat_hit', impact, panAt(t.cx))
        addBeat(hitBeat({ x: hitBox.cx + (t.cx - hitBox.cx) * 0.5, y: hitBox.cy + (t.cy - hitBox.cy) * 0.5 }, f, Math.atan2(way.y, way.x), impact), k)
        // the target is pushed back and strikes in return, a player's shield is knocked
        const pushed = boardEl(hit.target) ?? lifeEl(hit.target)
        const far = boardEl(hit.target) ? 5 + 32 * f : 3 + 8 * f
        pushed?.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${way.x * far}px ${way.y * far}px`, rotate: `${(way.x < 0 ? -1 : 1) * 9 * f}deg`, filter: 'brightness(1.6)', offset: 0.22 }, ...(boardEl(hit.target) ? [{ translate: `${way.x * -14}px ${way.y * -14}px`, rotate: '0deg', offset: 0.62 }] : []), { translate: '0 0', rotate: '0deg', filter: 'brightness(1)' }], { duration: (260 + 260 * f) * k, delay: impact, easing: 'ease-out' })
        const held = useFx.getState().held[hit.target]
        if (held !== undefined) {
          const life = findLife(game, hit.target)
          const lifeBox = lifeEl(hit.target)?.getBoundingClientRect()
          // the last attacker on a player shows the whole loss
          const last = e.hits.findLastIndex((h) => h.target === hit.target) === i
          if (last) {
            setTimeout(() => useFx.getState().release(hit.target), impact)
            if (lifeBox && life !== null && life !== held)
              out.floats.push({ key: key(), x: lifeBox.left + lifeBox.width / 2, y: lifeBox.top, text: `${life > held ? '+' : '−'}${Math.abs(life - held)}`, tone: life > held ? 'gain' : 'loss', ms: 1200 * k, delay: impact })
          }
        }
      })
      // anything still held (an attacker that is not drawn) shows when the strikes are over
      setTimeout(() => useFx.getState().release(), e.hits.length * gap + lunge)
      return true
    }
  }
}

/** the two of a fight run at each other three times; one that died is drawn by its own effect */
function clash(a: string, b: string, spots: Record<string, Spot>, k: number, flat: boolean) {
  const end = (CLASHES[2] + 0.3) * 1000 * k
  for (const [id, other] of [[a, b], [b, a]]) {
    if (!flat) {
      CLASHES.forEach((at) => setTimeout(() => useNudge.getState().nudge(id, 'lunge', 0, 260 * k, 0.4), Math.max(0, at - 0.13) * 1000 * k))
      continue
    }
    const p = cardAt(id)
    const q = cardAt(other) ?? spots[other]
    if (!p || !q) continue
    const far = Math.hypot(q.x - p.x, q.y - p.y) || 1
    const go = Math.max(0, far - Math.min(p.w, p.h) * 0.9) / 2 / far
    const there = `${(q.x - p.x) * go}px ${(q.y - p.y) * go}px`
    const near = `${(q.x - p.x) * go * 0.45}px ${(q.y - p.y) * go * 0.45}px`
    const at = (s: number) => (s * 1000 * k) / end
    boardEl(id)?.animate([{ translate: '0 0' }, { translate: there, offset: at(CLASHES[0]) }, { translate: near, offset: at(0.42) }, { translate: there, offset: at(CLASHES[1]) }, { translate: near, offset: at(0.62) }, { translate: there, offset: at(CLASHES[2]) }, { translate: '0 0' }], { duration: end, easing: 'ease-in-out' })
  }
}

/** A strike on the 3D table: the attackers stay on the table, the hit is a flash at each impact and the loss floats from the target. */
function strike3d(e: Extract<FxEvent, { kind: 'strike' }>, k: number, out: Played, key: () => number, game: Game | null) {
  const gap = 240 * k
  const lunge = 420 * k
  e.hits.forEach((hit, i) => {
    const from = cardAt(hit.attacker)
    const target = cardAt(hit.target) ?? playerAt(hit.target)
    if (!target) return
    const impact = i * gap + lunge * 0.45
    const f = force((findCard(game, hit.attacker) ?? e.cards[hit.attacker])?.power)
    useNudge.getState().nudge(hit.attacker, 'lunge', i * gap, lunge, f)
    if (findCard(game, hit.target)) useNudge.getState().nudge(hit.target, 'shove', impact, (260 + 260 * f) * k, f)
    playKey('combat_hit', impact, panAt(target.x))
    // the attacker's place if it is still on the table, else the target alone
    addBeat(hitBeat(from ? { x: from.x + (target.x - from.x) * 0.9, y: from.y + (target.y - from.y) * 0.9 } : target, f, from ? Math.atan2(target.y - from.y, target.x - from.x) : 0, impact), k)
    const held = useFx.getState().held[hit.target]
    if (held === undefined) return
    // the last attacker on a player shows the whole loss
    if (e.hits.findLastIndex((h) => h.target === hit.target) !== i) return
    setTimeout(() => useFx.getState().release(hit.target), impact)
    const life = findLife(game, hit.target)
    const lifeBox = lifeEl(hit.target)?.getBoundingClientRect()
    if (lifeBox && life !== null && life !== held)
      out.floats.push({ key: key(), x: lifeBox.left + lifeBox.width / 2, y: lifeBox.top, text: `${life > held ? '+' : '−'}${Math.abs(life - held)}`, tone: life > held ? 'gain' : 'loss', ms: 1200 * k, delay: impact })
  })
  setTimeout(() => useFx.getState().release(), e.hits.length * gap + lunge)
  return true
}

/** A creature dying: it holds still through the impact, then a fading copy with one red edge goes to the graveyard in 360 ms. */
function dying(key: number, card: Card, from: Box, to: Box, k: number, wait: number): Flight {
  const w = from.w
  const here = at(from, w)
  const gone: Box = { ...to, rot: 0, w: Math.min(to.w, w * 0.3) }
  const travel = 360 * k
  const ms = travel + wait
  const none = '0 0 0 0 transparent'
  const frames: Keyframe[] = [
    { ...here, boxShadow: none },
    ...(wait ? [{ ...here, boxShadow: none, offset: wait / ms }] : []),
    { ...here, boxShadow: '0 0 0 3px #ff9587, 0 0 14px #ff958799', offset: (wait + travel * 0.2) / ms },
    { ...at(gone, w, 0), boxShadow: none },
  ]
  return flight(key, card, w, (w * 7) / 5, frames, ms, 'cubic-bezier(.4,0,.2,1)', null)
}

const floatOn = (key: number, el: Element, text: string, k: number): Float[] => {
  const r = el.getBoundingClientRect()
  return [{ key, x: r.left + r.width / 2, y: r.top, text, tone: 'note', ms: 900 * k, delay: 0 }]
}

/** a player's zone: your pile at the bottom of the table when it is there, else the chip on their panel */
const zoneEl = (playerId: string, zone: 'library' | 'graveyard' | 'hand') =>
  document.querySelector<HTMLElement>(`.zone-piles[data-player="${CSS.escape(playerId)}"] [data-zone="${zone}"]`) ?? document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(playerId)}"] [data-zone="${zone}"]`)

/** the easing is per step, so a hold in the middle keeps its share of the time */
function flight(key: number, card: Card | null, w: number, h: number, frames: Keyframe[], ms: number, easing: string, hide: HTMLElement | null): Flight {
  return { key, card, w, h, frames: frames.map((f) => ({ easing, ...f })), ms, delay: 0, easing: 'linear', hide }
}

const transformOf = (f: Keyframe) => String(f.transform)

/** a keyframe that puts a picture `w` wide on this box */
function at(b: Box, w: number, opacity = 1): Keyframe {
  const s = b.w / w
  return { transform: `translate(${b.cx}px, ${b.cy}px) rotate(${b.rot}deg) scale(${s})`, opacity }
}

function boxOf(el: Element): Box {
  const r = el.getBoundingClientRect()
  const html = el as HTMLElement
  const w = html.offsetWidth || r.width
  const h = html.offsetHeight || r.height
  // a tapped card is turned: its bounding box is wider than it is tall, unlike its own size
  const rot = w < h && r.width > r.height * 1.05 ? 90 : 0
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w, h, rot }
}

function rectBox(r: DOMRect): Box {
  const rot = r.width > r.height * 1.05 ? 90 : 0
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: rot ? r.height : r.width, h: rot ? r.width : r.height, rot }
}

/** a stack item is a row: its picture is the card shape that fits its height */
function cardBox(el: Element): Box {
  const pic = el.querySelector('.card-tile, .card-image, img') ?? el
  const r = pic.getBoundingClientRect()
  const w = Math.min(r.width, (r.height * 5) / 7)
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w, h: (w * 7) / 5, rot: 0 }
}

function centre(): Box {
  const w = Math.min(250, window.innerWidth * 0.28, ((window.innerHeight * 0.5) * 5) / 7)
  return { cx: window.innerWidth / 2, cy: window.innerHeight * 0.42, w, h: (w * 7) / 5, rot: 0 }
}

function panelBox(playerId: string): Box | null {
  const el = panelEl(playerId)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: 60, h: 84, rot: 0 }
}

/** a player's life total, or their plate on the 3D table */
const lifeAt = (id: string): Spot | null => {
  const r = lifeEl(id)?.getBoundingClientRect()
  return r?.width ? spotOf(r) : playerAt(id)
}

/** a player's mana pool while it shows mana, else the player */
const manaAt = (id: string): Spot | null => {
  const r = document.querySelector(`[data-player-id="${CSS.escape(id)}"] .pool-btn`)?.getBoundingClientRect()
  return r?.width ? spotOf(r) : playerAt(id)
}

/** a blocker steps across to face what it blocks, stands there a moment and goes back to its place */
function squareUp(id: string, attacker: string, delay: number, k: number, mine: boolean) {
  const a = cardAt(id)
  const b = cardAt(attacker)
  if (!a || !b) return
  const el = boardEl(id)
  if (el) {
    const dx = b.x - a.x
    const dy = Math.sign(b.y - a.y) * 10
    el.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy}px`, offset: 0.22 }, { translate: `${dx}px ${dy}px`, offset: 0.78 }, { translate: '0 0' }], { duration: 1700 * k, delay, easing: 'cubic-bezier(.3,0,.2,1)' })
    cardsMove(delay + 1700 * k + 50)
    return
  }
  // shortcut: sideways only for your own seat, which faces the camera; other seats step straight out, until they are given their angle
  useNudge.getState().nudge(id, 'step', delay, 1700 * k, mine ? (b.x - a.x) / Math.max(1, a.w) : 0)
}

/** a player's life shield is knocked by a loss and swells with a gain */
function jolt(el: HTMLElement, delta: number, delay: number, k: number) {
  const a = 3 + Math.min(7, Math.abs(delta) * 0.7)
  el.animate(
    delta > 0
      ? [{ scale: 1, filter: 'brightness(1)' }, { scale: 1.12, filter: 'brightness(1.5)', offset: 0.35 }, { scale: 1, filter: 'brightness(1)' }]
      : [{ translate: '0 0', filter: 'brightness(1)' }, { translate: `${-a}px 2px`, filter: 'brightness(.5) saturate(1.6)', offset: 0.15 }, { translate: `${a * 0.8}px -1px`, offset: 0.35 }, { translate: `${-a * 0.4}px 0`, offset: 0.6 }, { translate: '0 0', filter: 'brightness(1)' }],
    { duration: (delta > 0 ? 700 : 480) * k, delay, easing: 'ease-out' },
  )
}

/** when a resolving spell reaches its targets, see resolveBeat */
const SPELL_LANDS_S = 0.74

const BASICS: Record<string, string> = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' }

/** the neighbours of a creature that lands hard hop, and the table gives a little */
function slammed(id: string, playerId: string, delay: number, k: number, flat: boolean) {
  const b = cardAt(id)
  const cards = useStore.getState().game?.state?.players.find((p) => p.id === playerId)?.battlefield ?? []
  if (!b) return
  shake('small', delay, k, false)
  for (const c of cards) {
    const s = c.id === id ? null : cardAt(c.id)
    if (!s || Math.hypot(s.x - b.x, s.y - b.y) > b.w * 2.6) continue
    if (flat) boardEl(c.id)?.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 380 * k, delay, easing: 'ease-out' })
    else useNudge.getState().nudge(c.id, 'hop', delay, 380 * k)
  }
}

const stackEl = (id: string) => document.querySelector<HTMLElement>(`[data-stack-id="${CSS.escape(id)}"]`)
const boardEl = (id: string) => document.querySelector<HTMLElement>(`.bf-canvas [data-card-id="${CSS.escape(id)}"]`)
const panelEl = (id: string) => document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(id)}"]`)
const lifeEl = (id: string) => document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(id)}"] [data-testid=life]`)

function findCard(game: Game | null, id: string): Card | null {
  for (const p of game?.players ?? []) for (const c of p.battlefield) if (c.id === id) return c
  return null
}

function findLife(game: Game | null, id: string): number | null {
  return game?.players.find((p) => p.id === id)?.life ?? null
}

function FlightView({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // before the first paint: the flight starts and the real card hides in the same frame, so neither shows twice
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const hide = flight.hide
    // hidden from when the flight starts, not from when it is planned
    if (hide && !flight.delay) hide.style.opacity = '0'
    const show = flight.delay ? setTimeout(() => hide && (hide.style.opacity = '0'), flight.delay) : 0
    const anim = el.animate(flight.frames, { duration: flight.ms, delay: flight.delay, easing: flight.easing, fill: flight.late ? 'forwards' : 'both' })
    let follow = 0
    let aimed = ''
    const track = flight.track
    const chase = () => {
      const t = track?.at()
      if (track && t && t !== aimed) {
        aimed = t
        ;(anim.effect as KeyframeEffect | null)?.setKeyframes(flight.frames.map((f, i) => (i >= track.from ? { ...f, transform: t } : f)))
      }
      follow = requestAnimationFrame(chase)
    }
    if (track) follow = requestAnimationFrame(chase)
    const finish = () => {
      cancelAnimationFrame(follow)
      clearTimeout(show)
      if (hide) hide.style.opacity = ''
      flight.land?.animate([{ scale: 1 }, { scale: 1.35, boxShadow: '0 0 12px var(--acc-hi)' }, { scale: 1 }], { duration: 340, easing: 'ease-out' })
      onDone()
    }
    anim.onfinish = finish
    anim.oncancel = finish
    return () => {
      cancelAnimationFrame(follow)
      clearTimeout(show)
      anim.onfinish = null
      anim.oncancel = null
      anim.cancel()
      if (hide) hide.style.opacity = ''
    }
    // a flight is planned once and never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div ref={ref} className={`fx-card ${flight.ghost ? 'ghost' : ''}`} style={{ opacity: flight.late ? 0 : undefined,  width: flight.w, height: flight.h, marginLeft: -flight.w / 2, marginTop: -flight.h / 2 }}>
      {flight.card ? <CardImage card={flight.card} large={flight.w > 160} /> : <div className="card-back" style={flight.sleeve ? ({ '--sleeve': `url("${flight.sleeve}")` } as React.CSSProperties) : undefined} />}
      {flight.ring && <Ring delay={flight.delay + flight.ms * 0.8} />}
    </div>
  )
}

function Ring({ delay }: { delay: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const anim = ref.current?.animate(
      [
        { transform: 'scale(0.6)', opacity: 0 },
        { transform: 'scale(1)', opacity: 0.9, offset: 0.25 },
        { transform: 'scale(1.9)', opacity: 0 },
      ],
      { duration: 700, delay, easing: 'ease-out', fill: 'both' },
    )
    return () => anim?.cancel()
  }, [delay])
  return (
    <>
      <div ref={ref} className="fx-ring" />
      <div className="fx-sheen" style={{ animationDelay: `${delay}ms` }} />
    </>
  )
}

function FloatView({ float, onDone }: { float: Float; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const anim = ref.current?.animate(
      [
        { transform: 'translate(-50%, 0) scale(0.8)', opacity: 0 },
        { transform: 'translate(-50%, -14px) scale(1.15)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%, -40px) scale(1)', opacity: 0 },
      ],
      { duration: float.ms, delay: float.delay, easing: 'ease-out', fill: 'both' },
    )
    if (!anim) return
    anim.onfinish = onDone
    return () => anim.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div ref={ref} className={`fx-float ${float.tone}`} style={{ left: float.x, top: float.y }}>
      {float.text}
    </div>
  )
}

function SparkView({ spark, onDone }: { spark: Spark; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const anim = ref.current?.animate(
      [
        { transform: 'scale(0.2)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1, offset: 0.3 },
        { transform: 'scale(1.4)', opacity: 0 },
      ],
      { duration: 360, delay: spark.delay, easing: 'ease-out', fill: 'both' },
    )
    if (!anim) return
    anim.onfinish = onDone
    return () => anim.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div ref={ref} className="fx-spark" style={{ left: spark.x, top: spark.y }} />
}

function Dim({ ms, onDone }: { ms: number; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const anim = ref.current?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.66 }, { opacity: 0 }], { duration: ms, fill: 'both' })
    if (!anim) return
    anim.onfinish = onDone
    return () => anim.cancel()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div ref={ref} className="fx-dim" />
}
