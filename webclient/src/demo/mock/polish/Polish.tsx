import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CardImage } from '../../../components/CardImage'
import { ShieldIcon, StarIcon, SwordIcon, EnergyIcon, LifeIcon, LandIcon } from '../../../components/icons'
import { avatarFor, avatarUrl } from '../../../lib/looks'
import { useSettings } from '../../../lib/useSettings'
import type { Card, Player } from '../../../protocol/messages'
import { useStore } from '../../../state/store'
import { seatOrder } from '../../../components/game/table3d/seats'
import { printCard } from '../cards'
import './polish.css'

/**
 * Table polish mockups (`#/demo/<fixture>?mock=p-<name>`): the proposed indicators and layout drawn over the real board.
 * Names: board, wait, declare, combat, stack, tap, turn, death (the last three take `&f=0..4`, frames of the motion), 3d.
 * Pictures to agree on before the real features are built; nothing in them works.
 */
export function Polish({ name }: { name: string }) {
  let players = useStore((s) => s.game?.state?.players ?? NONE)
  const setUi = useSettings((s) => s.setUi)
  useEffect(() => {
    document.documentElement.classList.add('mk2', `mk2--${name}`)
    setUi({ autoTiles: true, arrows: !['declare', 'combat', 'stack'].includes(name), view: name === '3d' ? '3d' : '2d' })
    return () => document.documentElement.classList.remove('mk2', `mk2--${name}`)
  }, [name, setUi])
  if (!players.length) return null
  const waitFor = name === 'wait' ? players.find((p) => p.active && !p.you) : undefined
  if (waitFor) players = players.map((p) => ({ ...p, hasPriority: p === waitFor }))
  const seats = seatOrder(players)
  const color = (p: Player | undefined) => SEAT_COLORS[Math.max(0, seats.indexOf(p as Player)) % SEAT_COLORS.length]
  const frame = Number(new URLSearchParams(location.hash.split('?')[1] ?? '').get('f') ?? 4)
  return (
    <>
      <TurnStrip seats={seats} color={color} turnFrame={name === 'turn' ? frame : null} />
      <SeatPaint players={players} color={color} />
      <RailClock players={players} color={color} />
      <SkipMenu />
      {name !== 'stack' && name !== 'wide' && <Feed players={players} color={color} />}
      {name === 'wait' && <WaitBar players={players} color={color} />}
      {name === 'stack' && <StackV2 players={players} color={color} />}
      {name === 'wide' && <Wide players={players} color={color} />}
      {name === 'declare' && <Declare players={players} color={color} />}
      {(name === 'combat' || name === '3d') && <Combat players={players} color={color} />}
      {name === 'tap' && <Tap frame={frame} players={players} />}
      {name === 'turn' && <TurnPass frame={frame} players={players} />}
      {name === 'death' && <Death frame={frame} players={players} />}
    </>
  )
}

const NONE: Player[] = []

/** One hue per seat in turn order, you first. Muted so they sit beside the gold frame without shouting. */
const SEAT_COLORS = ['#e3b866', '#7fa9d6', '#d4838b', '#88bb93', '#b49ad9', '#d99a6c']

type ColorOf = (p: Player | undefined) => string

function useNode(selector: string): Element | null {
  const [node, setNode] = useState<Element | null>(null)
  useEffect(() => {
    const find = () => setNode(document.querySelector(selector))
    find()
    const timer = setInterval(find, 250)
    return () => clearInterval(timer)
  }, [selector])
  return node
}

/** Rectangles of elements, re-read while the board settles. */
function useRects(selectors: string[]): (DOMRect | null)[] {
  const key = selectors.join('|')
  const [rects, setRects] = useState<(DOMRect | null)[]>([])
  useEffect(() => {
    const read = () => setRects(key.split('|').map((s) => document.querySelector(s)?.getBoundingClientRect() ?? null))
    read()
    const timer = setInterval(read, 300)
    return () => clearInterval(timer)
  }, [key])
  return rects
}

const cardSel = (id: string | undefined) => `[data-card-id="${id ?? 'none'}"]`
const panelSel = (p: Player | undefined) => `.player-panel[data-player-id="${p?.id ?? 'none'}"]`
const avatarSel = (p: Player | undefined) => `${panelSel(p)} .pp-avatar`
const face = (p: Player) => avatarUrl(avatarFor(p.name, null))

/* ---------- seat identity: colour stripe, turn frame with a tab, priority ring ---------- */

function SeatPaint({ players, color }: { players: Player[]; color: ColorOf }) {
  useEffect(() => {
    const paint = () => {
      for (const panel of document.querySelectorAll<HTMLElement>('.player-panel')) {
        const p = players.find((x) => x.id === panel.dataset.playerId)
        if (!p) continue
        const seat = panel.closest<HTMLElement>('.seat') ?? panel
        seat.style.setProperty('--seat', color(p))
        panel.style.setProperty('--seat', color(p))
        if (p.active) seat.dataset.mkTurn = p.you ? 'Your turn' : `${p.name}’s turn`
        else delete seat.dataset.mkTurn
        seat.classList.toggle('mk-out', p.left)
      }
    }
    paint()
    const timer = setInterval(paint, 300)
    return () => clearInterval(timer)
  }, [players, color])
  return null
}

/* ---------- turn order strip in the top bar ---------- */

function TurnStrip({ seats, color, turnFrame }: { seats: Player[]; color: ColorOf; turnFrame: number | null }) {
  const bar = useNode('.topbar')
  if (!bar) return null
  // during the turn pass frames the highlight moves from you to the next seat
  const passing = turnFrame !== null
  const onIndex = (p: Player, i: number) => (passing ? (turnFrame >= 2 ? i === 1 : i === 0) : p.active)
  return createPortal(
    <ol className="mk2-strip" aria-label="Turn order">
      {seats.map((p, i) => (
        <li
          key={p.id}
          className={`mk2-plaque ${onIndex(p, i) ? 'on' : ''} ${p.hasPriority && !passing ? 'prio' : ''} ${p.left ? 'out' : ''} ${passing && turnFrame === 2 && i === 1 ? 'arriving' : ''}`}
          style={{ '--seat': color(p) } as CSSProperties}
        >
          <img src={face(p)} alt="" />
          <span className="nm">{p.you ? 'You' : p.name}</span>
          <span className="lf">{p.left ? '—' : p.life}</span>
          {p.hasPriority && !passing && <span className="prio-mark" title="Has priority" />}
        </li>
      ))}
    </ol>,
    bar,
  )
}

/* ---------- the slim phase rail gets the clock of whoever has to act ---------- */

function RailClock({ players, color }: { players: Player[]; color: ColorOf }) {
  const rail = useNode('.table-wrap')
  const who = players.find((p) => p.hasPriority) ?? players.find((p) => p.active)
  if (!rail || !who) return null
  return createPortal(
    <div className="mk2-railclock" style={{ '--seat': color(who) } as CSSProperties} title={`${who.you ? 'You have' : `${who.name} has`} priority`}>
      <svg viewBox="0 0 36 36" className="ring" aria-hidden="true">
        <circle cx="18" cy="18" r="16" />
        <circle cx="18" cy="18" r="16" className="run" pathLength="100" strokeDasharray="38 100" />
      </svg>
      <img src={face(who)} alt="" />
      <span className="t">{who.you ? '0:41' : '0:13'}</span>
      <span className="left">33:24</span>
    </div>,
    rail,
  )
}

/* ---------- waiting line instead of an empty prompt ---------- */

function WaitBar({ players, color }: { players: Player[]; color: ColorOf }) {
  const row = useNode('.dock-row')
  const who = players.find((p) => p.hasPriority)
  if (!row || !who) return null
  return createPortal(
    <div className="mk2-waitbar" style={{ '--seat': color(who) } as CSSProperties}>
      <img src={face(who)} alt="" />
      <div className="txt">
        <b>Waiting for {who.name}</b>
        <span>Their turn · Precombat main · thinking <em>0:13</em> · 33:24 left in the match</span>
      </div>
      <div className="dots" aria-hidden="true"><i /><i /><i /></div>
      <label className="mk2-auto"><input type="checkbox" readOnly /> Pass on their turn</label>
    </div>,
    row,
  )
}

/* ---------- skip buttons folded to one control ---------- */

function SkipMenu() {
  const row = useNode('.dock-row')
  if (!row) return null
  return createPortal(
    <div className="mk2-skip">
      <button className="go">To next turn <kbd>F4</kbd></button>
      <button className="more" aria-label="More ways to pass">
        More stops <span className="caret">▾</span>
      </button>
    </div>,
    row,
  )
}

/* ---------- last actions instead of the full log ---------- */

type Kind = 'cast' | 'enter' | 'attack' | 'damage' | 'gain' | 'trigger' | 'block'
const GLYPH: Record<Kind, ReactNode> = {
  cast: <StarIcon size={12} />,
  enter: <LandIcon size={12} />,
  attack: <SwordIcon size={12} />,
  damage: <SwordIcon size={12} />,
  gain: <LifeIcon size={12} />,
  trigger: <EnergyIcon size={12} />,
  block: <ShieldIcon size={12} />,
}

function Feed({ players, color }: { players: Player[]; color: ColorOf }) {
  const side = useNode('.sidebar')
  if (!side) return null
  const me = players.find((p) => p.you)
  const [a, b] = players.filter((p) => !p.you)
  const line = (k: Kind, who: Player | undefined, text: ReactNode, chip?: string, at = '10:44') => ({ k, who, text, chip, at })
  const lines = [
    line('damage', undefined, <><R>Baneslayer Angel</R> deals 5 to {a?.name}</>, '−5'),
    line('gain', me, <>gains 5 life</>, '+5'),
    line('block', b ?? a, <>blocks with <R>Grizzly Bears</R></>),
    line('attack', me, <>attacks {a?.name} with <R>Baneslayer Angel</R></>),
    line('trigger', b ?? a, <><R>Rhystic Study</R> triggers</>, undefined, '10:43'),
    line('cast', me, <>casts <R>Atraxa, Praetors’ Voice</R></>, undefined, '10:42'),
    line('enter', me, <>plays <R>Plains</R></>, undefined, '10:42'),
  ]
  return createPortal(
    <section className="mk2-feed" aria-label="Last actions">
      <header>
        <span className="tab on">Last actions</span>
        <span className="tab">Chat</span>
        <span className="tab">Rules</span>
        <span className="grow" />
        <button className="open">Full log</button>
      </header>
      <ul>
        {lines.map((l, i) => (
          <li key={i} className={`k-${l.k}`} style={{ '--seat': color(l.who) } as CSSProperties}>
            <span className="g">{GLYPH[l.k]}</span>
            <span className="tx">{l.who && <b>{l.who.name} </b>}{l.text}</span>
            {l.chip && <span className={`chip ${l.chip.startsWith('+') ? 'up' : 'down'}`}>{l.chip}</span>}
            <span className="at">{l.at}</span>
          </li>
        ))}
      </ul>
    </section>,
    side,
  )
}
const R = ({ children }: { children: ReactNode }) => <span className="ref">{children}</span>

/* ---------- arrows: seat coloured, to the avatar, dashed while only proposed ---------- */

interface Arrow { from: DOMRect | null; to: DOMRect | null; color: string; kind: 'attack' | 'proposed' | 'block' | 'target'; lift?: number }

function Arrows({ arrows }: { arrows: Arrow[] }) {
  const ready = arrows.filter((a) => a.from && a.to)
  return (
    <svg className="mk2-arrows" aria-hidden="true">
      <defs>
        {ready.map((a, i) => (
          <marker key={i} id={`mk2h${i}`} viewBox="0 0 12 12" refX="9" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
            {a.kind === 'block' ? <rect x="5" y="0" width="3" height="12" rx="1" fill={a.color} /> : <path d="M1 1 L11 6 L1 11 L4 6 Z" fill={a.color} />}
          </marker>
        ))}
      </defs>
      {ready.map((a, i) => {
        const f = a.from as DOMRect
        const t = a.to as DOMRect
        const x1 = f.left + f.width / 2
        const y1 = a.kind === 'target' ? f.top + f.height / 2 : f.top + 6
        const x2 = t.left + t.width / 2
        const y2 = a.kind === 'block' ? t.bottom - 6 : t.top + t.height / 2
        const len = Math.hypot(x2 - x1, y2 - y1)
        const mx = (x1 + x2) / 2 + (a.lift ?? 0)
        const my = (y1 + y2) / 2 - Math.min(110, len / 4)
        const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`
        return (
          <g key={i} className={`mk2-arrow ${a.kind}`} style={{ '--c': a.color } as CSSProperties}>
            <path className="glow" d={d} />
            <path className="line" d={d} markerEnd={`url(#mk2h${i})`} />
            <circle className="tail" cx={x1} cy={y1} r={4} />
          </g>
        )
      })}
    </svg>
  )
}

function Declare({ players, color }: { players: Player[]; color: ColorOf }) {
  const combat = useStore((s) => s.game?.state?.combat ?? [])
  const me = players.find((p) => p.you)
  const [a, b] = players.filter((p) => !p.you)
  const declared = combat[0]?.attackers[0]
  const spare = me?.battlefield.find((c) => c.types.includes('Creature') && c.id !== declared && !c.permanent?.tapped)
  const [f1, t1, f2, t2] = useRects([cardSel(declared), avatarSel(a), cardSel(spare?.id), avatarSel(b ?? a)])
  useLean([declared, spare?.id])
  return (
    <>
      <Arrows arrows={[{ from: f1, to: t1, color: color(me), kind: 'attack' }, { from: f2, to: t2, color: color(me), kind: 'proposed', lift: 60 }]} />
      {f2 && (
        <div className="mk2-pick" style={{ left: f2.left + f2.width / 2, top: f2.top - 34 }}>
          Attack {b?.name ?? a?.name}? <span>click the player, or drag</span>
        </div>
      )}
    </>
  )
}

/** Attackers lean towards the opponents. */
function useLean(ids: (string | undefined)[]) {
  const key = ids.join(',')
  useEffect(() => {
    const timer = setInterval(() => {
      for (const id of key.split(',')) document.querySelector(cardSel(id))?.classList.add('mk2-lean')
    }, 300)
    return () => clearInterval(timer)
  }, [key])
}

function Combat({ players, color }: { players: Player[]; color: ColorOf }) {
  const combat = useStore((s) => s.game?.state?.combat ?? [])
  const me = players.find((p) => p.you)
  const [a] = players.filter((p) => !p.you)
  const attacker = combat[0]?.attackers[0]
  const second = me?.battlefield.find((c) => c.types.includes('Creature') && c.id !== attacker && c.name.startsWith('Baneslayer'))
  const blocker = a?.battlefield.find((c) => c.types.includes('Creature'))
  const [fa, ta, fs, fb] = useRects([cardSel(attacker), avatarSel(a), cardSel(second?.id), cardSel(blocker?.id)])
  useLean([attacker, second?.id])
  const atk = me?.battlefield.find((c) => c.id === attacker)
  return (
    <>
      <Arrows arrows={[{ from: fa, to: ta, color: color(me), kind: 'attack' }, { from: fb, to: fs, color: color(a), kind: 'block' }]} />
      <Summary
        rows={[
          { from: atk?.name ?? 'Attacker', fromP: me, to: a?.name ?? '', toP: a, amount: 2, note: '' },
          { from: second?.name ?? 'Baneslayer Angel', fromP: me, to: blocker?.name ?? 'Blocker', toP: a, amount: 5, note: 'dies' },
          { from: blocker?.name ?? 'Blocker', fromP: a, to: second?.name ?? 'Baneslayer Angel', toP: me, amount: 2, note: '' },
        ]}
        color={color}
        total={a ? `${a.name} takes 2 · ${a.life} → ${a.life - 2}` : ''}
        gain="You gain 5 (lifelink)"
      />
    </>
  )
}

interface Row { from: string; fromP: Player | undefined; to: string; toP: Player | undefined; amount: number; note: string }

function Summary({ rows, color, total, gain }: { rows: Row[]; color: ColorOf; total: string; gain: string }) {
  const host = useNode('.sidebar')
  if (!host) return null
  return createPortal(
    <section className="mk2-summary" aria-label="Combat damage">
      <h3><SwordIcon size={13} /> Combat damage</h3>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            <span className="who"><i style={{ background: color(r.fromP) }} />{r.from}</span>
            <span className="to">→ <i style={{ background: color(r.toP) }} />{r.to}{r.note && <em>{r.note}</em>}</span>
            <span className="n">{r.amount}</span>
          </li>
        ))}
      </ul>
      <footer><span>{total}</span><span className="up">{gain}</span></footer>
      <div className="fade" aria-hidden="true" />
    </section>,
    host,
  )
}

/* ---------- the stack, top item large, the rest as rows ---------- */

function StackV2({ players, color, float = false }: { players: Player[]; color: ColorOf; float?: boolean }) {
  const side = useNode(float ? '.table-wrap' : '.sidebar')
  const me = players.find((p) => p.you)
  const [a, b] = players.filter((p) => !p.you)
  const items: { card: Card; who: Player | undefined; kind: string; target?: Player }[] = [
    { card: printCard('bolt', 'mk-bolt'), who: me, kind: 'Instant', target: a },
    { card: printCard('study', 'mk-study'), who: b ?? a, kind: 'Triggered ability' },
    { card: printCard('liliana', 'mk-lili'), who: a, kind: 'Loyalty ability' },
    { card: printCard('atraxa', 'mk-atraxa'), who: me, kind: 'Creature spell' },
  ]
  const [top, avatar] = useRects(['.mk2-stack .top .art', avatarSel(a)])
  if (!side) return null
  const [first, ...rest] = items
  return (
    <>
      {createPortal(
        <section className={`mk2-stack ${float ? 'float' : ''}`} aria-label="Stack">
          <header>Stack <span className="count">{items.length}</span><span className="grow" /><span className="hint">resolves top first</span></header>
          <article className="top" style={{ '--seat': color(first.who) } as CSSProperties}>
            <div className="art"><CardImage card={first.card} size="normal" /></div>
            <div className="body">
              <div className="owner"><img src={first.who ? face(first.who) : ''} alt="" />{first.who?.you ? 'You' : first.who?.name} <span className="kind">{first.kind}</span></div>
              <div className="nm">{first.card.name}</div>
              <p>{first.card.rules[0]}</p>
              {first.target && <div className="tgt" style={{ '--seat': color(first.target) } as CSSProperties}>Target <b>{first.target.name}</b></div>}
              <div className="next">Resolves next</div>
            </div>
          </article>
          <ol>
            {rest.map((it, i) => (
              <li key={it.card.id} style={{ '--seat': color(it.who) } as CSSProperties}>
                <span className="pos">{i + 2}</span>
                <span className="thumb"><CardImage card={it.card} size="small" /></span>
                <span className="nm">{it.card.name}</span>
                <span className="who">{it.who?.you ? 'You' : it.who?.name}</span>
                <span className="kind">{it.kind}</span>
              </li>
            ))}
          </ol>
        </section>,
        side,
      )}
      <Arrows arrows={[{ from: top, to: avatar, color: color(me), kind: 'target' }]} />
    </>
  )
}

/* ---------- the wide table: no side column, hand across the bottom, zones beside it, log behind buttons ---------- */

function Wide({ players, color }: { players: Player[]; color: ColorOf }) {
  const dock = useNode('.dock')
  const wrap = useNode('.table-wrap')
  const bar = useNode('.topbar')
  const me = players.find((p) => p.you)
  const [, b] = players.filter((p) => !p.you)
  const grave = me?.graveyard[me.graveyard.length - 1] ?? printCard('bolt', 'mk-grave')
  return (
    <>
      <StackV2 players={players} color={color} float />
      {wrap && createPortal(
        <div className="mk2-toast" style={{ '--seat': color(b ?? players[1]) } as CSSProperties}>
          <ShieldIcon size={13} /><b>{(b ?? players[1])?.name}</b> blocks with <span className="ref">Grizzly Bears</span><span className="at">10:44</span>
          <button className="open">Log</button>
        </div>,
        wrap,
      )}
      {bar && createPortal(
        <div className="mk2-panes" aria-label="Side panes">
          <button title="Log">Log</button>
          <button title="Chat">Chat <i>2</i></button>
          <button title="Rules">Rules</button>
        </div>,
        bar,
      )}
      {dock && me && createPortal(
        <div className="mk2-piles" aria-label="Your zones">
          <figure className="pile lib"><div className="stackd"><div className="card-back" /></div><figcaption>Library <b>{me.libraryCount}</b></figcaption></figure>
          <figure className="pile"><div className="stackd"><CardImage card={grave} size="small" /></div><figcaption>Graveyard <b>{me.graveyard.length || 1}</b></figcaption></figure>
          <figure className="pile ex"><div className="stackd empty" /><figcaption>Exile <b>{me.exile.length}</b></figcaption></figure>
        </div>,
        dock,
      )}
    </>
  )
}

/* ---------- motion frames ---------- */

function Beat({ frame, items }: { frame: number; items: string[] }) {
  const host = useNode('.table-wrap')
  if (!host) return null
  return createPortal(
    <ol className="mk2-beats">
      {items.map((t, i) => (
        <li key={t} className={i === Math.min(frame, items.length - 1) ? 'on' : ''}><span>{i + 1}</span>{t}</li>
      ))}
    </ol>,
    host,
  )
}

function Tap({ frame, players }: { frame: number; players: Player[] }) {
  const me = players.find((p) => p.you)
  const card = me?.battlefield.find((c) => c.name.startsWith('Atraxa')) ?? me?.battlefield.find((c) => c.types.includes('Creature'))
  const [r] = useRects([cardSel(card?.id)])
  useHide(card?.id)
  const angle = [0, 26, 64, 86, 90][frame] ?? 90
  // the cards to its right glide over to make room, as the layout does
  const room = r ? (r.height - r.width) * Math.sin((angle * Math.PI) / 180) : 0
  useEffect(() => {
    if (!r || !me) return
    for (const c of me.battlefield) {
      const el = document.querySelector<HTMLElement>(cardSel(c.id))
      const box = el?.getBoundingClientRect()
      if (el && box && c.id !== card?.id && Math.abs(box.top - r.top) < r.height / 2 && box.left > r.left) el.style.translate = `${room}px 0`
    }
  }, [r, me, card, room])
  return (
    <>
      {r && card && (
        <div className="mk2-tapcard" style={{ left: r.left + room / 2, top: r.top, width: r.width, height: r.height, transform: `rotate(${angle}deg)` }}>
          <CardImage card={card} size="normal" />
          {frame >= 3 && <span className="settle" />}
        </div>
      )}
      <Beat frame={frame} items={['Tapped by you', 'Turns with a slight ease-out', 'Overshoots a degree or two', 'Settles, a soft shadow lands', 'Tapped']} />
    </>
  )
}

function useHide(id: string | undefined) {
  useEffect(() => {
    const timer = setInterval(() => document.querySelector<HTMLElement>(cardSel(id))?.style.setProperty('visibility', 'hidden'), 200)
    return () => clearInterval(timer)
  }, [id])
}

function TurnPass({ frame, players }: { frame: number; players: Player[] }) {
  const next = players.find((p) => !p.you)
  const host = useNode('.table-wrap')
  const [seat] = useRects(['.seat.theirs'])
  if (!host || !next) return null
  const box = host.getBoundingClientRect()
  return createPortal(
    <>
      {frame >= 1 && frame <= 3 && (
        <div className={`mk2-banner f${frame}`}>
          <img src={face(next)} alt="" />
          <span><small>Turn 3</small>{next.name}’s turn</span>
        </div>
      )}
      {seat && frame >= 3 && (
        <div
          className={`mk2-sweep f${frame}`}
          style={{ left: seat.left - box.left, top: seat.top - box.top, width: seat.width, height: seat.height }}
          aria-hidden="true"
        />
      )}
      <Beat frame={frame} items={['You pass the turn', 'A ribbon with their name slides in', 'The strip moves to them', 'Their board’s frame draws round', 'Ribbon gone, frame stays']} />
    </>,
    host,
  )
}

function Death({ frame, players }: { frame: number; players: Player[] }) {
  const them = players.find((p) => !p.you)
  const card = them?.battlefield.find((c) => c.types.includes('Creature'))
  const [r, grave] = useRects([cardSel(card?.id), `${panelSel(them)} [data-testid="graveyard-chip"]`])
  useHide(card?.id)
  if (!r || !card) return null
  const g = grave ?? r
  const at = frame <= 2 ? { left: r.left, top: r.top, scale: 1 } : frame === 3 ? { left: (r.left + g.left) / 2, top: Math.min(r.top, g.top) - 30, scale: 0.55 } : { left: g.left, top: g.top, scale: 0.2 }
  return (
    <>
      <div className={`mk2-dying f${frame}`} style={{ left: at.left, top: at.top, width: r.width, height: r.height, transform: `scale(${at.scale})` }}>
        <CardImage card={card} size="normal" />
        <span className="cracks" />
        <span className="embers" />
      </div>
      {frame >= 4 && <span className="mk2-bump" style={{ left: g.left + g.width - 6, top: g.top - 12 }}>+1</span>}
      <Beat frame={frame} items={['Lethal damage marked', 'Colour drains out', 'It breaks into embers', 'What is left flies to the graveyard', 'The graveyard count bumps']} />
    </>
  )
}
