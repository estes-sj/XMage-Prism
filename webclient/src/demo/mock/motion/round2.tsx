import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import type { Card, Game, Player } from '../../../protocol/messages'
import { useStore } from '../../../state/store'
import { cardAt, handAt, playerAt, zoneAt } from '../../../components/game/fx/where'
import { params } from './kit'
import { LobbyStage, Stage } from './screens'
import { DeckEditor } from '../../../screens/DeckEditor'
import type { CardResult, DeckEntry } from '../../../protocol/dto'
import './round2.css'

/**
 * Motion round 2 proposals, on the demo board: `#/demo/<fixture>?mock=m-<plate>`. Each plate runs the same loop of real
 * board changes (demoChange) with and without the proposal; `&before` leaves today's look. The proposals are emulated
 * here on the page (a class on the root for the CSS ones, small watchers for the rest), nothing in the client changes.
 */

const after = () => !params().has('before')
const change = (f: (g: Game) => void, log: string[] = []) => useStore.getState().demoChange(f, log)
const me = (g: Game) => g.players.find((p) => p.you)!
const opp = (g: Game) => g.players.find((p) => !p.you)!
const named = (p: Player, name: string) => p.battlefield.find((c) => c.name === name)
const motionOk = () => document.documentElement.dataset.motion === 'on'

/** Adds `r2-<id>` to the root while the plate shows, for its proposed CSS (round2.css); not in `&before`. */
function useAfterClass(id: string) {
  useEffect(() => {
    if (!after()) return
    const root = document.documentElement
    root.classList.add('r2', `r2-${id}`)
    return () => root.classList.remove('r2', `r2-${id}`)
  }, [id])
}

/** Runs steps in a loop, each after its delay; the board goes back to how it was before every round. */
function useLoop(steps: Array<[number, () => void]>, rest = 1600) {
  useEffect(() => {
    let alive = true
    let timer = 0
    const first = useStore.getState().game
    const round = (i: number) => {
      if (!alive) return
      if (i >= steps.length) {
        timer = window.setTimeout(() => {
          if (first) useStore.setState({ game: first })
          round(0)
        }, rest)
        return
      }
      timer = window.setTimeout(() => {
        if (!alive) return
        steps[i][1]()
        round(i + 1)
      }, steps[i][0])
    }
    round(0)
    return () => {
      alive = false
      clearTimeout(timer)
      if (first) useStore.setState({ game: first })
    }
    // the steps are fixed for a plate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** Calls `fn` for every element matching `sel` whose text changes, with the old and new text. */
function useTextWatch(sel: string, fn: (el: HTMLElement, was: string, now: string) => void, on = after()) {
  useEffect(() => {
    if (!on) return
    const seen = new WeakMap<HTMLElement, string>()
    const scan = () => {
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        const now = ownText(el)
        const was = seen.get(el)
        seen.set(el, now)
        if (was !== undefined && was !== now) fn(el, was, now)
      }
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { subtree: true, childList: true, characterData: true })
    return () => mo.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, on])
}
const ownText = (el: HTMLElement) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() || el.textContent || ''
const num = (s: string) => Number((s.match(/-?\d+/) ?? ['0'])[0])

/** Plays `frames` on every new element matching `sel`. */
function useEnter(sel: string, frames: Keyframe[], opts: KeyframeAnimationOptions, on = after()) {
  useEffect(() => {
    if (!on) return
    const mo = new MutationObserver((list) => {
      for (const m of list)
        for (const n of m.addedNodes) {
          if (!(n instanceof HTMLElement) || n.closest('[data-r2-ghost]')) continue
          const hits = n.matches(sel) ? [n] : [...n.querySelectorAll<HTMLElement>(sel)]
          for (const el of hits) if (motionOk()) el.animate(frames, opts)
        }
    })
    mo.observe(document.body, { subtree: true, childList: true })
    return () => mo.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, on])
}

/** A leaving element matching `sel` stays for a moment as a copy that plays `frames`. */
function useExit(sel: string, frames: Keyframe[], ms: number, on = after()) {
  useEffect(() => {
    if (!on) return
    const last = new Map<HTMLElement, DOMRect>()
    let raf = 0
    const track = () => {
      last.clear()
      for (const el of document.querySelectorAll<HTMLElement>(sel)) if (!el.closest('[data-r2-ghost]')) last.set(el, el.getBoundingClientRect())
      raf = requestAnimationFrame(track)
    }
    track()
    const mo = new MutationObserver((list) => {
      for (const m of list)
        for (const n of m.removedNodes) {
          if (!(n instanceof HTMLElement)) continue
          const hits = n.matches(sel) ? [n] : [...n.querySelectorAll<HTMLElement>(sel)]
          for (const el of hits) {
            const r = last.get(el)
            if (!r || !motionOk()) continue
            const ghost = el.cloneNode(true) as HTMLElement
            ghost.dataset.r2Ghost = ''
            Object.assign(ghost.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0', pointerEvents: 'none', zIndex: '9000', transform: 'none', translate: 'none' })
            document.body.appendChild(ghost)
            ghost.animate(frames, { duration: ms, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }).onfinish = () => ghost.remove()
          }
        }
    })
    mo.observe(document.body, { subtree: true, childList: true })
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, on])
}

/** FLIP for the children of `list`: they slide from where they were, and grow or shrink to their new height. */
function useFlipWatch(list: string, child: string, key: (el: HTMLElement) => string, on = after()) {
  useEffect(() => {
    if (!on) return
    let last = new Map<string, DOMRect>()
    let raf = 0
    const read = () => {
      const now = new Map<string, DOMRect>()
      for (const el of document.querySelectorAll<HTMLElement>(`${list} ${child}`)) now.set(key(el), el.getBoundingClientRect())
      return now
    }
    const track = () => {
      last = read()
      raf = requestAnimationFrame(track)
    }
    track()
    const mo = new MutationObserver(() => {
      if (!motionOk()) return
      for (const el of document.querySelectorAll<HTMLElement>(`${list} ${child}`)) {
        const was = last.get(key(el))
        const r = el.getBoundingClientRect()
        if (!was) {
          el.animate([{ opacity: 0, translate: '0 -10px', scale: '0.96' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
          continue
        }
        const dx = was.left - r.left
        const dy = was.top - r.top
        const frames: Keyframe[] = [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }]
        if (Math.abs(was.height - r.height) > 2) {
          frames[0].height = `${was.height}px`
          frames[1].height = `${r.height}px`
          frames[0].overflow = frames[1].overflow = 'hidden'
        }
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || frames[0].height) el.animate(frames, { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      }
      last = read()
    })
    mo.observe(document.body, { subtree: true, childList: true })
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, child, on])
}

/** A small bump, green for up and red for down, as the proposal's number feedback. */
function bump(el: HTMLElement, up: boolean | null, big = 1) {
  if (!motionOk()) return
  const color = up === null ? '#ffe7a6' : up ? '#8ff0b0' : '#ff9a8a'
  el.animate(
    [
      { scale: '1', filter: 'none' },
      { scale: `${1 + 0.28 * big}`, filter: `drop-shadow(0 0 6px ${color}) brightness(1.5)`, color, offset: 0.3 },
      { scale: '1', filter: 'none' },
    ],
    { duration: 520, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' },
  )
}

/** Counts a number from its old value to its new one, writing the digits as it goes. */
function countTo(el: HTMLElement, from: number, to: number, ms = 450) {
  if (!motionOk() || from === to) return
  const start = performance.now()
  const node = [...el.childNodes].find((n) => n.nodeType === 3)
  if (!node) return
  const step = (now: number) => {
    const k = Math.min(1, (now - start) / ms)
    const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))
    node.textContent = String(v)
    if (k < 1) requestAnimationFrame(step)
    else node.textContent = String(to)
  }
  requestAnimationFrame(step)
}

const setPrompt = (f: (p: NonNullable<ReturnType<typeof useStore.getState>['game']>['prompt']) => unknown) =>
  useStore.setState((s) => (s.game ? { game: { ...s.game, ...(f(s.game.prompt) as object) } } : {}))

/* ---------- F3 · hand lift ---------- */

function F3() {
  useAfterClass('f3')
  return null
}

/* ---------- F4 · rings stay while the answer is on its way ---------- */

function F4() {
  useAfterClass('f4')
  useEffect(() => {
    let alive = true
    let hold = 0
    const keep = new Map<string, string[]>()
    const g0 = useStore.getState().game
    const loop = async () => {
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
      while (alive) {
        await wait(1600)
        // an answer: today the prompt goes, and every ring with it, until the next one arrives
        keep.clear()
        for (const el of document.querySelectorAll<HTMLElement>('[data-card-id][class*="hl-"]')) keep.set(el.dataset.cardId!, [...el.classList].filter((c) => c.startsWith('hl-')))
        setPrompt((p) => ({ prompt: null, answered: p }))
        if (after()) {
          // the proposal: the rings of the answered question stay, dimmed, until the next question
          const put = () => {
            for (const [id, cls] of keep) document.querySelector(`[data-card-id="${CSS.escape(id)}"]`)?.classList.add(...cls, 'hl-held')
            hold = requestAnimationFrame(put)
          }
          put()
        }
        await wait(650)
        cancelAnimationFrame(hold)
        for (const el of document.querySelectorAll('.hl-held')) el.classList.remove('hl-held')
        if (g0) useStore.setState((s) => ({ game: s.game ? { ...s.game, prompt: g0.prompt, answered: null } : s.game }))
      }
    }
    void loop()
    return () => {
      alive = false
      cancelAnimationFrame(hold)
      if (g0) useStore.setState({ game: g0 })
    }
  }, [])
  return null
}

/* ---------- A1 · prompt bar and priority handoff ---------- */

function A1() {
  useAfterClass('a1')
  useTextWatch('.prompt-text', (el) => el.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }))
  useEnter('.prompt', [{ opacity: 0.2 }, { opacity: 1 }], { duration: 240 })
  useEnter('.prio-mark', [{ scale: '0', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(0.34, 1.6, 0.64, 1)' })
  const prio = (mine: boolean) => (g: Game) => {
    for (const p of g.players) p.hasPriority = p.you === mine
    g.priorityPlayerName = (mine ? me(g) : opp(g)).name
  }
  useLoop([
    [1400, () => { change(prio(false)); setPrompt((p) => ({ prompt: null, answered: p })) }],
    [1800, () => {
      const g0 = useStore.getState().game!
      change(prio(true))
      setPrompt(() => ({ prompt: { ...g0.answered!, event: { ...g0.answered!.event, message: 'Marlo cast Counterspell. Respond, or Done to let it resolve' } }, answered: null }))
    }],
    [2200, () => setPrompt((p) => ({ prompt: p && { ...p, event: { ...p.event, message: 'Play spells and abilities' } } }))],
  ])
  return null
}

/* ---------- A3 · stack rows move instead of jumping ---------- */

function A3() {
  useAfterClass('a3')
  useFlipWatch('.stack-list', ':scope > li', (el) => el.dataset.stackId ?? '')
  useExit('.stack-item', [{ opacity: 0.9, translate: '0 0' }, { opacity: 0, translate: '0 -18px' }], 220)
  useLoop([
    [1300, () => change((g) => {
      const top = g.stack[0]
      const c = g.hand.find((h) => h.name === 'Counterspell') ?? top
      g.stack.unshift({ ...c, id: 'aaaaaaaa-0000-4000-8000-000000000001', zone: 'STACK', targets: top ? [top.id] : [], playable: false })
    }, ['Marlo casts Counterspell targeting Lightning Bolt'])],
    [1500, () => change((g) => {
      const c = g.hand.find((h) => h.name === 'Lightning Bolt')!
      g.stack.unshift({ ...c, id: 'aaaaaaaa-0000-4000-8000-000000000002', zone: 'STACK', targets: ['aaaaaaaa-0000-4000-8000-000000000001'], playable: false })
    }, ['Avery casts Lightning Bolt'])],
    [1800, () => change((g) => void g.stack.shift())],
    [1500, () => change((g) => void g.stack.shift())],
  ])
  return null
}

/* ---------- A4 · targets breathe, cards answer the pointer ---------- */

function A4() {
  useAfterClass('a4')
  useEffect(() => {
    const g0 = useStore.getState().game
    if (!g0?.prompt) return
    const st = g0.state!
    const targets = [...opp(st).battlefield.filter((c) => c.types.includes('Creature') || c.types.includes('Planeswalker')).map((c) => c.id), ...st.players.map((p) => p.id)]
    useStore.setState({ game: { ...g0, prompt: { ...g0.prompt, type: 'GAME_TARGET', event: { ...g0.prompt.event, message: 'Choose any target for Lightning Bolt', targets } } } })
    return () => useStore.setState({ game: g0 })
  }, [])
  return null
}

/* ---------- A5 · power, toughness, damage, loyalty and counters ---------- */

function A5() {
  useAfterClass('a5')
  useTextWatch('.pt-box', (el, was, now) => bump(el, num(now) > num(was)))
  useTextWatch('.pt-box .dmg', (el) => bump(el, false, 1.4))
  useTextWatch('.counter-chip', (el, was, now) => bump(el, num(now) > num(was)))
  useEnter('.counter-chip', [{ scale: '0', opacity: 0 }, { scale: '1.25', opacity: 1, offset: 0.6 }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' })
  useEnter('.pt-box .dmg', [{ scale: '1.8', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' })
  useExit('.counter-chip', [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '0.5' }], 260)
  const on = (pick: (g: Game) => Card | undefined, f: (c: Card) => void) => (g: Game) => {
    const c = pick(g)
    if (c) f(c)
  }
  useLoop([
    [1300, () => change(on((g) => named(me(g), 'Baneslayer Angel'), (c) => { c.power = '7'; c.toughness = '7' }), ['Avery casts Giant Growth targeting Baneslayer Angel'])],
    [1300, () => change(on((g) => named(opp(g), 'Serra Angel'), (c) => { c.permanent.damage = 3 }), ['Lightning Bolt deals 3 damage to Serra Angel'])],
    [1300, () => change(on((g) => named(me(g), 'Llanowar Elves'), (c) => { c.counters = [{ name: 'P1P1', count: 1 }]; c.power = '2'; c.toughness = '2' }))],
    [1100, () => change(on((g) => named(me(g), 'Llanowar Elves'), (c) => { c.counters = [{ name: 'P1P1', count: 2 }]; c.power = '3'; c.toughness = '3' }))],
    [1300, () => change(on((g) => opp(g).battlefield.find((b) => b.types.includes('Planeswalker')), (c) => { c.loyalty = '5'; c.counters = c.counters.map((k) => (k.name === 'loyalty' ? { ...k, count: 5 } : k)) }))],
    [1500, () => change((g) => {
      on((x) => named(me(x), 'Baneslayer Angel'), (c) => { c.power = '5'; c.toughness = '5' })(g)
      on((x) => named(me(x), 'Llanowar Elves'), (c) => { c.counters = []; c.power = '1'; c.toughness = '1' })(g)
    })],
  ])
  return null
}

/* ---------- A6 · life totals count ---------- */

function A6() {
  useAfterClass('a6')
  useTextWatch('.pp-life .life', (el, was, now) => {
    countTo(el, num(was), num(now))
    bump(el, num(now) > num(was), 0.6)
  })
  useTextWatch('.turn-strip .lf', (el, was, now) => bump(el, num(now) > num(was), 0.7))
  useLoop([
    [1400, () => change((g) => void (opp(g).life -= 5), ['Baneslayer Angel deals 5 damage to Marlo'])],
    [1700, () => change((g) => void (me(g).life += 5), ['Avery gains 5 life'])],
    [1700, () => change((g) => void (me(g).life -= 3), ['Lightning Bolt deals 3 damage to Avery'])],
  ])
  return null
}

/* ---------- A7 · mana pool and player counters ---------- */

function A7() {
  useAfterClass('a7')
  useEnter('.pp-pool', [{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  useExit('.pp-pool', [{ opacity: 1 }, { opacity: 0, translate: '0 -4px' }], 240)
  useTextWatch('.pool-btn b', (el, was, now) => bump(el.closest('.pool-btn') as HTMLElement, num(now) > num(was), 0.5))
  useTextWatch('.pp-counters .chip', (el, was, now) => bump(el, null, num(now) > num(was) ? 0.8 : 0.4))
  useEnter('.pp-counters .chip', [{ scale: '0', opacity: 0 }, { scale: '1.3', opacity: 1, offset: 0.6 }, { scale: '1' }], { duration: 420, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)' })
  useLoop([
    [1300, () => change((g) => Object.assign(me(g).mana, { red: 2, green: 1 }), ['Avery taps Mountain, Mountain, Forest'])],
    [1300, () => change((g) => void (me(g).mana.red = 1))],
    [1100, () => change((g) => Object.assign(me(g).mana, { red: 0, green: 0 }), ['Avery casts Lightning Bolt'])],
    [1300, () => change((g) => void (opp(g).counters = [{ name: 'poison', count: 1 }]), ['Marlo gets a poison counter'])],
    [1300, () => change((g) => void (opp(g).counters = [{ name: 'poison', count: 3 }]), ['Marlo gets 2 poison counters'])],
  ])
  return null
}

/* ---------- A8 · tapping and the board making room ---------- */

function A8() {
  useAfterClass('a8')
  const add = (g: Game) => {
    const elf = named(me(g), 'Llanowar Elves')
    if (elf) me(g).battlefield.unshift({ ...elf, id: 'aaaaaaaa-0000-4000-8000-000000000010', name: 'Llanowar Elves', permanent: { ...elf.permanent, tapped: false, summoningSick: true } })
  }
  const tap = (on: boolean) => (g: Game) => {
    for (const n of ['Llanowar Elves', 'Baneslayer Angel']) {
      const c = named(me(g), n)
      if (c) c.permanent.tapped = on
    }
  }
  useLoop([
    [1300, () => change(tap(true), ['Avery taps Llanowar Elves'])],
    [1400, () => change(add, ['Avery casts Llanowar Elves'])],
    [1400, () => change(tap(false))],
    [1300, () => change((g) => void (me(g).battlefield = me(g).battlefield.filter((c) => c.id !== 'aaaaaaaa-0000-4000-8000-000000000010')))],
  ])
  return null
}

/* ---------- A9 · arrows follow cards that glide ---------- */

function A9() {
  useAfterClass('a9')
  useEffect(() => {
    // pick a creature of theirs as the bolt's target, so its arrow ends on a card that moves
    const g0 = useStore.getState().game
    const st = g0?.state
    const target = st && opp(st).battlefield.find((c) => c.name === 'Serra Angel')
    if (!g0 || !st || !target) return
    const state = structuredClone(st)
    state.stack[0].targets = [target.id]
    useStore.setState({ game: { ...g0, state } })
    let stop = 0
    const off = after()
      ? useStore.subscribe((s, p) => {
          if (s.game?.state === p.game?.state) return
          // the proposal: measure the arrows every frame while the cards glide, not once at the end
          const until = performance.now() + 450
          cancelAnimationFrame(stop)
          const tick = () => {
            dispatchEvent(new Event('resize'))
            if (performance.now() < until) stop = requestAnimationFrame(tick)
          }
          tick()
        })
      : () => {}
    return () => {
      off()
      cancelAnimationFrame(stop)
      useStore.setState({ game: g0 })
    }
  }, [])
  const extra = 'aaaaaaaa-0000-4000-8000-000000000020'
  useLoop([
    [1500, () => change((g) => {
      const c = opp(g).battlefield.find((b) => b.name === 'Grizzly Bears')
      if (c) opp(g).battlefield.unshift({ ...c, id: extra, permanent: { ...c.permanent, summoningSick: true } })
    }, ['Marlo casts Grizzly Bears'])],
    [1700, () => change((g) => void (opp(g).battlefield = opp(g).battlefield.filter((c) => c.id !== extra)))],
  ], 1200)
  return null
}

/* ---------- A13 · any permanent flies to the graveyard ---------- */

function A13() {
  useAfterClass('a13')
  useLoop([
    [1500, () => {
      const g = useStore.getState().game!.state!
      const ring = named(me(g), 'Sol Ring')
      if (!ring) return
      const el = document.querySelector<HTMLElement>(`.bf-canvas [data-card-id="${ring.id}"]`)
      const pile = document.querySelector<HTMLElement>(`.zone-piles [data-zone="graveyard"], [data-testid="pile-graveyard"]`)
      if (after() && el && pile && motionOk()) fly(el, pile)
      change((x) => {
        const p = me(x)
        const c = named(p, 'Sol Ring')!
        p.battlefield = p.battlefield.filter((b) => b !== c)
        p.graveyard = [...p.graveyard, { ...c, zone: 'GRAVEYARD' }]
      }, ['Sol Ring is destroyed'])
    }],
  ], 2600)
  return null
}

/** a copy of the card that arcs into the pile, which then pulses */
function fly(el: HTMLElement, pile: HTMLElement) {
  const a = el.getBoundingClientRect()
  const b = pile.getBoundingClientRect()
  const ghost = el.cloneNode(true) as HTMLElement
  ghost.dataset.r2Ghost = ''
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, transform: 'none', translate: 'none', zIndex: '9000', pointerEvents: 'none', margin: '0' })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const s = Math.min(b.width / a.width, b.height / a.height)
  ghost.animate(
    [
      { translate: '0 0', scale: '1', rotate: '0deg', filter: 'none' },
      { translate: `${dx * 0.45}px ${dy * 0.45 - 70}px`, scale: '0.9', rotate: '-8deg', filter: 'grayscale(.4)', offset: 0.45 },
      { translate: `${dx}px ${dy}px`, scale: `${s}`, rotate: '0deg', filter: 'grayscale(.8) brightness(.8)' },
    ],
    { duration: 620, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' },
  ).onfinish = () => {
    ghost.remove()
    pile.animate([{ scale: '1', filter: 'none' }, { scale: '1.08', filter: 'brightness(1.6) drop-shadow(0 0 8px #e9c46a)', offset: 0.35 }, { scale: '1', filter: 'none' }], { duration: 480 })
  }
}

/* ---------- polish · menus, windows, log lines ---------- */

function Polish() {
  useAfterClass('polish')
  const pop: Keyframe[] = [{ opacity: 0, translate: '0 -6px', scale: '0.97' }, { opacity: 1, translate: '0 0', scale: '1' }]
  useEnter('.menu, .skip-menu, .float-win, .combat-summary, .hand-sort-menu', pop, { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  useExit('.menu, .skip-menu, .float-win', [{ opacity: 1 }, { opacity: 0, translate: '0 -4px', scale: '0.98' }], 160)
  useEnter('.log-line', [{ opacity: 0, translate: '-8px 0' }, { opacity: 1, translate: '0 0' }], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  useLoop([
    [3200, () => change(() => {}, ['Marlo casts Grizzly Bears'])],
    [500, () => change(() => {}, ['Grizzly Bears enters the battlefield'])],
    [500, () => change(() => {}, ['Avery casts Lightning Bolt targeting Grizzly Bears'])],
  ], 3000)
  return null
}

/* ---------- group B helpers: page-level effects that work over the 3D table too ---------- */

type Spot = { x: number; y: number; w: number; h: number }
const ease = 'cubic-bezier(0.45, 0, 0.3, 1)'

/** a word that rises and fades from a place */
function floatText(at: Spot | null, text: string, color: string, size = 30) {
  if (!at || !motionOk()) return
  const el = document.createElement('div')
  el.dataset.r2Ghost = ''
  el.textContent = text
  Object.assign(el.style, { position: 'fixed', left: `${at.x}px`, top: `${at.y - at.h / 2}px`, translate: '-50% -50%', zIndex: '9000', pointerEvents: 'none', font: `700 ${size}px "Cormorant SC", serif`, color, textShadow: `0 0 12px ${color}, 0 2px 2px #000` })
  document.body.appendChild(el)
  el.animate([{ opacity: 0, transform: 'translateY(10px) scale(.6)' }, { opacity: 1, transform: 'translateY(-8px) scale(1.15)', offset: 0.2 }, { opacity: 1, transform: 'translateY(-30px) scale(1)', offset: 0.7 }, { opacity: 0, transform: 'translateY(-50px)' }], { duration: 1300, easing: 'ease-out' }).onfinish = () => el.remove()
}

/** a card (its picture, or a back) flying from one place to another along an arc */
function flyCard(from: Spot | null, to: Spot | null, src: string | null, ms = 620, w = 70) {
  if (!from || !to || !motionOk()) return
  const h = w * 1.4
  const el = document.createElement('div')
  el.dataset.r2Ghost = ''
  Object.assign(el.style, { position: 'fixed', left: `${from.x - w / 2}px`, top: `${from.y - h / 2}px`, width: `${w}px`, height: `${h}px`, zIndex: '9000', pointerEvents: 'none', borderRadius: '5px', boxShadow: '0 10px 24px #000a', background: src ? `center / cover url("${src}")` : 'linear-gradient(135deg,#5a3b1c,#2a1a0c)', border: src ? '0' : '2px solid #c9a35a' })
  document.body.appendChild(el)
  const dx = to.x - from.x
  const dy = to.y - from.y
  el.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 0.2 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(1.15) rotate(-6deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${Math.min(1.2, to.h / h || 1)}) rotate(0)`, opacity: 0.9 },
  ], { duration: ms, easing: ease, fill: 'forwards' }).onfinish = () => {
    el.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => el.remove()
  }
}

/** a ring that widens and fades, where a card lands or a hit lands */
function ringAt(at: Spot | null, color: string, size = 1) {
  if (!at || !motionOk()) return
  const el = document.createElement('div')
  el.dataset.r2Ghost = ''
  const r = Math.max(at.w, at.h) * 0.7 * size
  Object.assign(el.style, { position: 'fixed', left: `${at.x - r}px`, top: `${at.y - r * 0.55}px`, width: `${r * 2}px`, height: `${r * 1.1}px`, borderRadius: '50%', border: `3px solid ${color}`, boxShadow: `0 0 18px ${color}, inset 0 0 12px ${color}`, zIndex: '8999', pointerEvents: 'none' })
  document.body.appendChild(el)
  el.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(.8)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 700, easing: 'ease-out' }).onfinish = () => el.remove()
}

const pic = (id: string) => document.querySelector<HTMLImageElement>(`[data-card-id="${CSS.escape(id)}"] img.card-img.loaded`)?.src ?? null
const rect = (el: Element | null): Spot | null => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }
}
const game = () => useStore.getState().game!.state!

/* ---------- B1 · the page effects play on the 3D table too ---------- */

function B1() {
  const ok = after()
  const bolt = 'aaaaaaaa-0000-4000-8000-000000000030'
  const drawn = 'aaaaaaaa-0000-4000-8000-000000000031'
  useLoop([
    // cast: the card flies from the hand bar to the stack
    [1300, () => {
      const g = game()
      const c = g.hand.find((h) => h.name === 'Lightning Bolt')!
      const from = rect(document.querySelector(`.hand [data-card-id="${CSS.escape(c.id)}"]`))
      const src = pic(c.id)
      change((x) => {
        x.hand = x.hand.filter((h) => h.id !== c.id)
        x.stack.unshift({ ...c, id: bolt, zone: 'STACK', targets: [opp(x).id] })
      }, ['Avery casts Lightning Bolt targeting Marlo'])
      if (ok) setTimeout(() => flyCard(from, rect(document.querySelector('.stack-list li')), src, 560, 80), 30)
    }],
    // the bolt resolves: the life plate takes a hit
    [1500, () => {
      change((x) => {
        x.stack = x.stack.filter((c) => c.id !== bolt)
        opp(x).life -= 3
      }, ['Lightning Bolt deals 3 damage to Marlo'])
      if (ok) {
        const at = playerAt(opp(game()).id)
        ringAt(at, '#ff8a5a', 0.8)
        floatText(at, '−3', '#ff8a7a')
      }
    }],
    // a counter on a permanent
    [1500, () => {
      const elf = named(me(game()), 'Llanowar Elves')!
      change((x) => {
        const c = named(me(x), 'Llanowar Elves')!
        c.counters = [{ name: 'P1P1', count: 1 }]
        c.power = '2'
        c.toughness = '2'
      }, ['Avery puts a +1/+1 counter on Llanowar Elves'])
      if (ok) floatText(cardAt(elf.id), '+1/+1', '#8ff0b0', 24)
    }],
    // a draw: a back flies from the library to the hand
    [1500, () => {
      const g = game()
      const c = g.hand.find((h) => h.name === 'Counterspell') ?? g.hand[0]
      change((x) => {
        me(x).libraryCount -= 1
        x.hand.push({ ...c, id: drawn })
      }, ['Avery draws a card'])
      if (ok) flyCard(zoneAt(me(g).id, 'library'), handAt() && { ...handAt()!, x: handAt()!.x + handAt()!.w * 0.4 }, null, 600)
    }],
    // you gain life
    [1500, () => {
      change((x) => void (me(x).life += 4), ['Avery gains 4 life'])
      if (ok) {
        const at = playerAt(me(game()).id)
        ringAt(at, '#8ff0b0', 0.8)
        floatText(at, '+4', '#8ff0b0')
      }
    }],
  ], 1800)
  return null
}

/* ---------- B2 · the 3D table moving its own cards: today, plus the landing ring ---------- */

function B2() {
  const ok = after()
  const fresh = 'aaaaaaaa-0000-4000-8000-000000000040'
  useLoop([
    [1300, () => change((g) => {
      for (const n of ['Llanowar Elves', 'Baneslayer Angel']) {
        const c = named(me(g), n)
        if (c) c.permanent.tapped = true
      }
    }, ['Avery taps Llanowar Elves'])],
    [1500, () => {
      const g = game()
      const c = g.hand.find((h) => h.name === 'Wrath of God') ?? g.hand[g.hand.length - 1]
      const elf = named(me(g), 'Llanowar Elves')!
      change((x) => {
        x.hand = x.hand.filter((h) => h.id !== c.id)
        me(x).battlefield.push({ ...elf, id: fresh, permanent: { ...elf.permanent, tapped: false, summoningSick: true } })
      }, ['Avery casts Llanowar Elves'])
      if (ok) setTimeout(() => ringAt(cardAt(fresh), '#ffe2a0', 0.9), 420)
    }],
    [1600, () => change((g) => {
      for (const c of me(g).battlefield) c.permanent.tapped = false
    })],
    [1400, () => change((g) => {
      const p = opp(g)
      const c = p.battlefield.find((b) => b.name === 'Grizzly Bears')
      if (c) {
        p.battlefield = p.battlefield.filter((b) => b !== c)
        p.handCount += 1
      }
    }, ['Grizzly Bears returns to its owner\'s hand'])],
  ], 1800)
  return null
}

/* ---------- group C: the deck editor on made-up answers ---------- */

const asResult = (c: Card): CardResult => ({
  name: c.name, setCode: c.setCode, number: c.number, manaCost: c.manaCost, manaValue: c.manaValue, types: c.types, subtypes: c.subtypes,
  supertypes: c.supertypes, colors: c.colors.join(''), rarity: 'rare', power: c.power, toughness: c.toughness, rules: c.rules,
} as unknown as CardResult)

function useFakeEditor() {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const g = useStore.getState().game?.state
    const seen = new Map<string, Card>()
    for (const p of g?.players ?? []) for (const c of p.battlefield) if (!c.token) seen.set(c.name, c)
    for (const c of g?.hand ?? []) seen.set(c.name, c)
    const cards = [...seen.values()]
    const main: DeckEntry[] = cards.map((c) => ({ name: c.name, setCode: c.setCode, number: c.number, count: c.types.includes('Land') ? 8 : 2, card: asResult(c) }))
    const rpc = <T,>(type: string): Promise<T> => {
      if (type === 'deckPreview') return Promise.resolve({ deck: { main, sideboard: [], errors: [], validationErrors: [], valid: true } } as T)
      if (type === 'cardSearch') return Promise.resolve({ result: { cards: cards.map(asResult), more: false } } as T)
      if (type === 'deckLegality') return Promise.resolve({ legality: [{ deckType: 'Constructed - Vintage', valid: true, errors: [] }] } as T)
      return Promise.resolve(new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : []) }) as T)
    }
    useStore.setState({ username: 'Avery', rpc, deckText: main.map((e) => `${e.count} ${e.name}`).join('\n') } as never)
    setReady(true)
  }, [])
  return ready
}

/** C1 to C3: curve and counts, adding a card, dragging between piles */
function Editor() {
  useAfterClass('ed')
  const ready = useFakeEditor()
  useTextWatch('.qty, .ed-count, .dv-head .count, .ed-total', (el, was, now) => bump(el, num(now) > num(was), 0.5))
  useEffect(() => {
    if (!after()) return
    // "+1" rises off the card you added from
    const click = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest('button')
      if (!b || !/\+|deck/i.test(b.textContent ?? '')) return
      floatText(rect(b), '+1', '#8ff0b0', 22)
    }
    addEventListener('click', click, true)
    return () => removeEventListener('click', click, true)
  }, [])
  return <Stage>{ready && <DeckEditor onClose={() => {}} />}</Stage>
}

/** F2, C4, C7 and the lobby polish: the real lobby with saved decks and chat */
function Lobby2() {
  useAfterClass('lob')
  useFlipWatch('.chat-log', '.chat-line', (el) => el.textContent ?? '')
  useEnter('.mini-menu, .avatar-menu, [role="menu"]', [{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  useEffect(() => {
    const lines = ['Marlo: anyone up for commander?', 'Ines: in five', 'Tobin: same deck as last night?', 'Wren: brought a new one']
    let i = 0
    const timer = setInterval(() => {
      const chat = useStore.getState().roomChat ?? []
      const [user, message] = lines[i++ % lines.length].split(': ')
      useStore.setState({ roomChat: [...chat.slice(-6), { username: user, message, time: Date.now(), color: '', messageType: 'TALK', turnInfo: '' }] } as never)
    }, 1500)
    return () => clearInterval(timer)
  }, [])
  return <LobbyStage tables={[]} answer="data" />
}

export const ROUND2: Record<string, () => ReactNode> = {
  f3: F3,
  f4: F4,
  a1: A1,
  a3: A3,
  a4: A4,
  a5: A5,
  a6: A6,
  a7: A7,
  a8: A8,
  a9: A9,
  a13: A13,
  polish: Polish,
  b1: B1,
  b2: B2,
  ed: Editor,
  lob: Lobby2,
}

