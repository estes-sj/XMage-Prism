import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CardImage } from '../../components/CardImage'
import { imageCandidates } from '../../images/resolver'
import { ARENAS, THEMES, arenaUrl, avatarFor, avatarUrl, nameColor } from '../../lib/looks'
import type { Card, Player } from '../../protocol/messages'
import { useHover } from '../../lib/hover'
import { useStore } from '../../state/store'
import { printCard } from './cards'
import './mock.css'

/**
 * Proposed screens for the game feel work, drawn over the demo board: `#/demo/<fixture>?mock=<name>`. They are pictures
 * to agree on before the real features are built, nothing in them works. Names: board, log, preview, compact, layouts,
 * wizard, cast, enter, combat.
 */
export function Mock({ name }: { name: string }) {
  useEffect(() => {
    document.documentElement.classList.add('mock', `mock-${name}`)
    return () => document.documentElement.classList.remove('mock', `mock-${name}`)
  }, [name])
  const players = useStore((s) => s.game?.state?.players ?? [])
  // the card viewer shows a card, as it would mid-game
  const shown = find(players, name === 'preview' ? 'Ratadrabik' : 'Atraxa')?.id
  useEffect(() => {
    if (shown) useHover.setState({ lastId: shown })
  }, [shown])
  if (!players.length) return null
  return (
    <>
      <TurnOrder players={players} />
      {name !== 'layouts' && name !== 'wizard' && <SideRail log hover={name === 'log'} />}
      {name === 'board' && <Focus players={players} />}
      {name === 'preview' && <Preview players={players} />}
      {name === 'compact' && <Compact players={players} />}
      {name === 'layouts' && <Layouts />}
      {name === 'wizard' && <Wizard />}
      {name === 'cast' && <Cast />}
      {name === 'enter' && <Enter players={players} />}
      {name === 'combat' && <Combat players={players} />}
    </>
  )
}

/** The element for a selector, once the board has drawn it. */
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

function rectOf(selector: string): DOMRect | null {
  return document.querySelector(selector)?.getBoundingClientRect() ?? null
}

/** Re-measures after the board settles, for overlays placed on a card. */
function useRect(selector: string): DOMRect | null {
  const [rect, setRect] = useState<DOMRect | null>(null)
  useEffect(() => {
    const timer = setInterval(() => setRect(rectOf(selector)), 300)
    return () => clearInterval(timer)
  }, [selector])
  return rect
}

const cardSel = (card: Card | undefined) => `[data-card-id="${card?.id ?? 'none'}"]`
const find = (players: Player[], name: string) => players.flatMap((p) => p.battlefield).find((c) => c.name.startsWith(name))

/* ---------- turn order in the top bar ---------- */

function TurnOrder({ players }: { players: Player[] }) {
  const bar = useNode('.topbar .turn')
  if (!bar?.parentElement) return null
  return createPortal(
    <div className="mk-order" aria-label="Turn order">
      {players.map((p, i) => (
        <span key={p.id} className={`mk-seat ${p.active ? 'on' : ''}`}>
          {i > 0 && <span className="mk-arrow">›</span>}
          <img src={avatarUrl(avatarFor(p.name, null))} alt="" />
          <span style={{ color: p.active ? undefined : nameColor(p.name) }}>{p.name}</span>
        </span>
      ))}
    </div>,
    bar.parentElement,
  )
}

/* ---------- side rail and the visual log ---------- */

type Kind = 'turn' | 'cast' | 'enter' | 'attack' | 'damage' | 'gain' | 'draw' | 'trigger' | 'counter'
interface Entry {
  kind: Kind
  who?: string
  text: ReactNode
  card?: string
  chip?: string
  at: string
}

const ICONS: Record<Kind, ReactNode> = {
  turn: <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />,
  cast: <path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z" />,
  enter: <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />,
  attack: <path d="M14 4l6 0 0 6M20 4L9 15M5 13l6 6M4 20l3-3" />,
  damage: <path d="M13 2L5 14h6l-1 8 8-12h-6z" />,
  gain: <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" />,
  draw: <path d="M7 3h10v18H7zM10 7h4" />,
  trigger: <path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3" />,
  counter: <path d="M12 5v14M5 12h14" />,
}

function entries(players: Player[]): Entry[] {
  const [me, a, b] = [players.find((p) => p.you) ?? players[0], ...players.filter((p) => !p.you)]
  const them = a?.name ?? 'Computer'
  return [
    { kind: 'turn', text: <>Turn 2 · {me.name}</>, at: '10:41' },
    { kind: 'draw', who: me.name, text: <>draws a card</>, at: '10:41' },
    { kind: 'enter', who: me.name, text: <>plays <Ref>Mountain</Ref></>, card: 'Mountain', at: '10:42' },
    { kind: 'cast', who: me.name, text: <>casts <Ref>Atraxa, Praetors' Voice</Ref></>, card: 'atraxa', at: '10:42' },
    { kind: 'enter', who: me.name, text: <><Ref>Atraxa, Praetors' Voice</Ref> enters the battlefield</>, card: 'atraxa', at: '10:42' },
    { kind: 'trigger', who: b?.name ?? them, text: <><Ref>Rhystic Study</Ref> triggers</>, card: 'study', at: '10:43' },
    { kind: 'counter', who: them, text: <><Ref>Ratadrabik of Urborg</Ref> gets two +1/+1 counters</>, card: 'ratadrabik', chip: '+2', at: '10:43' },
    { kind: 'attack', who: me.name, text: <>attacks {them} with <Ref>Baneslayer Angel</Ref></>, card: 'baneslayer', at: '10:44' },
    { kind: 'damage', who: me.name, text: <><Ref>Baneslayer Angel</Ref> deals 5 damage to {them}</>, card: 'baneslayer', chip: '−5', at: '10:44' },
    { kind: 'gain', who: me.name, text: <>gains 5 life</>, chip: '+5', at: '10:44' },
    { kind: 'cast', who: me.name, text: <>casts <Ref>Lightning Bolt</Ref> targeting {them}</>, card: 'bolt', at: '10:45' },
  ]
}

const Ref = ({ children }: { children: ReactNode }) => <span className="mk-ref">{children}</span>

function SideRail({ log, hover }: { log: boolean; hover: boolean }) {
  const side = useNode('.sidebar')
  const players = useStore((s) => s.game?.state?.players ?? [])
  const stack = useStore((s) => s.game?.state?.stack.length ?? 0)
  const [visual, setVisual] = useState(true)
  if (!side) return null
  const list = entries(players)
  const tabs: [string, string, ReactNode][] = [
    ['log', 'Log', <path key="l" d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />],
    ['chat', 'Chat', <path key="c" d="M4 5h16v11H9l-5 4z" />],
    ['stack', 'Stack', <path key="s" d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />],
    ['cmdr', 'Commander damage', <path key="d" d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z" />],
    ['rules', 'Mechanics', <path key="r" d="M5 4h9l5 5v11H5zM14 4v5h5" />],
  ]
  return createPortal(
    <div className="mk-side">
      <nav className="mk-rail" aria-label="Side panels">
        {tabs.map(([id, label, icon]) => (
          <button key={id} className={id === (log ? 'log' : 'stack') ? 'on' : ''} title={label} aria-label={label}>
            <svg viewBox="0 0 24 24" width="18" height="18">{icon}</svg>
            {id === 'stack' && stack > 0 && <span className="mk-badge">{stack}</span>}
            {id === 'chat' && <span className="mk-dot" />}
          </button>
        ))}
      </nav>
      <section className="mk-panel">
        <header>
          <b>{log ? 'Log' : 'Stack'}</b>
          {log && (
            <span className="mk-toggle">
              <button className={visual ? 'on' : ''} onClick={() => setVisual(true)}>Visual</button>
              <button className={visual ? '' : 'on'} onClick={() => setVisual(false)}>Text</button>
            </span>
          )}
        </header>
        <ol className={`mk-log ${visual ? '' : 'text'}`}>
          {list.map((e, i) => (
            <li key={i} className={`mk-entry ${e.kind} ${hover && e.card === 'ratadrabik' ? 'hover' : ''}`}>
              <span className="mk-icon"><svg viewBox="0 0 24 24" width="14" height="14">{ICONS[e.kind]}</svg></span>
              <span className="mk-text">
                {e.who && <b style={{ color: nameColor(e.who) }}>{e.who} </b>}
                {e.text}
              </span>
              {e.chip && <span className={`mk-chip ${e.chip.startsWith('+') ? 'up' : 'down'}`}>{e.chip}</span>}
              <time>{e.at}</time>
            </li>
          ))}
        </ol>
      </section>
      {hover && (
        <div className="mk-log-peek">
          <div className="mk-peek-card"><CardImage card={printCard('ratadrabik')} size="normal" large /></div>
        </div>
      )}
    </div>,
    side,
  )
}

/* ---------- focus one opponent's board ---------- */

function Focus({ players }: { players: Player[] }) {
  const seats = useNodes('.seat.theirs')
  const opponents = players.filter((p) => !p.you)
  return (
    <>
      {seats.map((seat, i) => {
        const panel = seat.querySelector('.player-panel')
        const focused = i === seats.length - 1
        seat.classList.toggle('mk-focused', focused)
        seat.classList.toggle('mk-mini', !focused)
        if (!panel) return null
        return createPortal(
          <span className="mk-focus-tools">
            {focused && <span className="mk-all">All boards</span>}
            <button className={`mk-focus ${focused ? 'on' : ''}`} title={focused ? 'Show every board' : `Focus ${opponents[i]?.name}`} aria-label="Focus this board">
              <svg viewBox="0 0 24 24" width="15" height="15"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
            </button>
            {!focused && <span className="mk-mini-sum">{opponents[i]?.battlefield.filter((c) => c.types.includes('Creature')).length} creatures · {opponents[i]?.battlefield.length} permanents</span>}
          </span>,
          panel,
          `f${i}`,
        )
      })}
    </>
  )
}

function useNodes(selector: string): Element[] {
  const [nodes, setNodes] = useState<Element[]>([])
  useEffect(() => {
    const timer = setInterval(() => {
      const found = [...document.querySelectorAll(selector)]
      setNodes((old) => (old.length === found.length && old.every((n, i) => n === found[i]) ? old : found))
    }, 250)
    return () => clearInterval(timer)
  }, [selector])
  return nodes
}

/* ---------- the hover preview: tilts toward the pointer, keywords beside it ---------- */

const KEYWORDS: Record<string, [string, string, string]> = {
  vigilance: ['Vigilance', 'Attacking does not tap this creature.', 'M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z'],
  ward: ['Ward {2}', 'Whenever this becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.', 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4'],
  menace: ['Menace', 'Cannot be blocked except by two or more creatures.', 'M7 7l10 10M17 7L7 17M12 2v4M12 18v4'],
}

function Preview({ players }: { players: Player[] }) {
  const target = find(players, 'Ratadrabik')
  const rect = useRect(cardSel(target))
  if (!target || !rect) return null
  const width = 300
  const left = Math.min(rect.right + 24, window.innerWidth - width - 420)
  const top = Math.max(60, Math.min(rect.top - 40, window.innerHeight - 460))
  return (
    <div className="mk-preview" style={{ left, top } as CSSProperties}>
      <div className="mk-tilt">
        <CardImage card={target} size="normal" large />
        <span className="mk-glare" />
        <span className="mk-counter-badge">+2</span>
      </div>
      <aside className="mk-keywords">
        {(['vigilance', 'ward', 'menace'] as const).map((k) => (
          <div key={k} className="mk-kw">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d={KEYWORDS[k][2]} /></svg>
            <div>
              <b>{KEYWORDS[k][0]}</b>
              <p>{KEYWORDS[k][1]}</p>
            </div>
          </div>
        ))}
      </aside>
    </div>
  )
}

/* ---------- compact cards: art crops in landscape tiles ---------- */

function Compact({ players }: { players: Player[] }) {
  const seats = useNodes('.seat .battlefield')
  const order = [...players.filter((p) => !p.you), players.find((p) => p.you)!]
  return (
    <>
      {seats.map((bf, i) => {
        const p = order[i]
        if (!p) return null
        bf.classList.add('mk-compact-host')
        const lands = p.battlefield.filter((c) => c.types.includes('Land'))
        const rest = p.battlefield.filter((c) => !c.types.includes('Land'))
        const groups = [...new Set(lands.map((c) => c.name))].map((n) => lands.filter((c) => c.name === n))
        return createPortal(
          <div className={`mk-compact ${p.you ? 'mine' : 'theirs'}`} key={p.id}>
            <div className="mk-row">{rest.map((c) => <Tile key={c.id} card={c} />)}</div>
            <div className="mk-row lands">{groups.map((g) => <Tile key={g[0].id} card={g[0]} count={g.length} />)}</div>
          </div>,
          bf,
          p.id,
        )
      })}
    </>
  )
}

function Tile({ card, count = 1 }: { card: Card; count?: number }) {
  const src = imageCandidates(card, 'art_crop')[0]
  const plus = card.counters.find((c) => c.name === '+1/+1')?.count ?? 0
  const creature = card.types.includes('Creature')
  return (
    <div className={`mk-tile ${card.supertypes.includes('Legendary') ? 'legend' : ''} ${card.permanent?.tapped ? 'tapped' : ''}`}>
      {src && <img src={src} alt={card.name} referrerPolicy="no-referrer" />}
      <span className="mk-tile-name">{card.name}</span>
      {count > 1 && <span className="mk-tile-count">×{count}</span>}
      {plus > 0 && <span className="mk-tile-counter">+{plus}</span>}
      {card.loyalty && <span className="mk-tile-pt loyal">{card.loyalty}</span>}
      {creature && (
        <span className="mk-tile-pt">
          {Number(card.power) + plus}/{Number(card.toughness) + plus}
        </span>
      )}
    </div>
  )
}

/* ---------- the layout picker ---------- */

const LAYOUTS = [
  { id: 'focus', name: 'Focus', hint: 'One opponent large, the others as small panels you can switch to' },
  { id: 'grid', name: 'Pod grid', hint: 'Every board at once in a 2×2 grid, for four-player Commander' },
  { id: 'arena', name: 'Arena', hint: 'Your board wide across the bottom, opponents in a strip above' },
  { id: 'table', name: 'Round table', hint: 'Seats around a table with a turn dial in the middle' },
] as const

function Schematic({ id }: { id: (typeof LAYOUTS)[number]['id'] }) {
  return (
    <div className={`mk-schem ${id}`}>
      {id === 'focus' && (<><i className="mini" /><i className="mini" /><i className="big" /><i className="me" /></>)}
      {id === 'grid' && (<><i /><i /><i /><i className="me" /></>)}
      {id === 'arena' && (<><i className="strip" /><i className="strip" /><i className="strip" /><i className="me" /></>)}
      {id === 'table' && (<><i className="seat-n" /><i className="seat-w" /><i className="seat-e" /><i className="dial" /><i className="me" /></>)}
    </div>
  )
}

function LayoutTiles({ chosen = 'focus' }: { chosen?: string }) {
  return (
    <div className="mk-layouts">
      {LAYOUTS.map((l) => (
        <button key={l.id} className={`mk-layout ${l.id === chosen ? 'on' : ''}`}>
          <Schematic id={l.id} />
          <b>{l.name}</b>
          <small>{l.hint}</small>
        </button>
      ))}
    </div>
  )
}

function CardStyles({ chosen = 'full' }: { chosen?: string }) {
  const atraxa = printCard('atraxa')
  return (
    <div className="mk-styles">
      <button className={`mk-style ${chosen === 'full' ? 'on' : ''}`}>
        <div className="mk-style-pic full"><div><CardImage card={atraxa} size="normal" /></div></div>
        <b>Full cards</b>
        <small>The whole card, as printed</small>
      </button>
      <button className={`mk-style ${chosen === 'compact' ? 'on' : ''}`}>
        <div className="mk-style-pic"><Tile card={{ ...atraxa, counters: [{ name: '+1/+1', count: 2 }] as Card['counters'] }} /></div>
        <b>Compact</b>
        <small>Art crops, more cards fit on a crowded board</small>
      </button>
    </div>
  )
}

function Layouts() {
  return (
    <div className="mk-dim">
      <div className="mk-sheet" role="dialog" aria-label="Board">
        <header><h2>Board</h2><span className="muted">How the table is laid out. Switch any time from the top bar.</span></header>
        <h3>Layout</h3>
        <LayoutTiles />
        <h3>Cards</h3>
        <CardStyles />
      </div>
    </div>
  )
}

/* ---------- first-time setup ---------- */

const STEPS = ['Welcome', 'You', 'Look', 'Sound & motion', 'Helpers', 'Ready']

function Wizard() {
  const step = 2
  return (
    <div className="mk-dim solid">
      <div className="mk-wizard" role="dialog" aria-label="First-time setup">
        <nav className="mk-steps" aria-label="Setup steps">
          <div className="mk-brand">Set up your table</div>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? 'done' : i === step ? 'on' : ''}>
                <span className="mk-step-dot">{i < step ? '✓' : i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <button className="mk-skip">Skip, use the defaults</button>
        </nav>
        <section className="mk-step">
          <h2>How should the table look?</h2>
          <p className="muted">Everything here is in Settings later, nothing is final.</p>
          <h3>Theme</h3>
          <div className="mk-themes">
            {THEMES.map((t, i) => (
              <button key={t.id} className={`mk-theme ${t.id} ${i === 0 ? 'on' : ''}`}>
                <span className="mk-swatch" />
                {t.name}
              </button>
            ))}
          </div>
          <h3>Battlefield</h3>
          <div className="mk-arenas">
            {ARENAS.slice(0, 6).map((a, i) => (
              <button key={a.id} className={`mk-arena ${i === 5 ? 'on' : ''}`} style={{ backgroundImage: a.id === 'felt' ? undefined : `url(${arenaUrl(a.id)})` }}>
                <span>{a.name}</span>
              </button>
            ))}
          </div>
          <h3>Layout</h3>
          <LayoutTiles />
          <footer className="mk-wiz-foot">
            <button className="mk-link">Save and finish later</button>
            <span className="spacer" />
            <button>Back</button>
            <button className="primary">Next: Sound & motion</button>
          </footer>
        </section>
      </div>
    </div>
  )
}

/* ---------- motion stills ---------- */

function Cast() {
  const bolt = printCard('bolt')
  return (
    <div className="mk-motion">
      <svg className="mk-trail" viewBox="0 0 1600 900" preserveAspectRatio="none">
        <path d="M 795 820 L 790 580" />
        <path className="next" d="M 945 330 Q 1300 200 1572 538" />
      </svg>
      <div className="mk-ghost g1"><CardImage card={bolt} size="normal" /></div>
      <div className="mk-ghost g2"><CardImage card={bolt} size="normal" /></div>
      <div className="mk-ghost g3"><CardImage card={bolt} size="normal" /></div>
      <div className="mk-lifted"><CardImage card={bolt} size="normal" large /></div>
      <Beats items={['Lifts out of your hand', 'Holds in the centre, about half a second', 'Flies to the stack']} />
    </div>
  )
}

function Enter({ players }: { players: Player[] }) {
  const atraxa = find(players, 'Atraxa')
  const ratadrabik = find(players, 'Ratadrabik')
  const greaves = find(players, 'Lightning Greaves')
  const sheoldred = find(players, 'Sheoldred')
  const a = useRect(cardSel(atraxa))
  const r = useRect(cardSel(ratadrabik))
  const g = useRect(cardSel(greaves))
  const s = useRect(cardSel(sheoldred))
  return (
    <div className="mk-motion light">
      {a && (
        <div className="mk-landing" style={{ left: a.left, top: a.top, width: a.width, height: a.height }}>
          <span className="mk-ring" />
          <span className="mk-ring late" />
          <span className="mk-sheen" />
        </div>
      )}
      {r && (
        <div className="mk-tick" style={{ left: r.right - 30, top: r.top - 8 }}>
          <span className="mk-tick-badge">+2</span>
          <span className="mk-float">+1</span>
        </div>
      )}
      {g && s && greaves && (
        <>
          <svg className="mk-trail equip" viewBox={`0 0 ${window.innerWidth} ${window.innerHeight}`}>
            <path d={`M ${g.left + g.width / 2} ${g.top + g.height / 2} Q ${(g.left + s.left) / 2} ${Math.min(g.top, s.top) - 80} ${s.left + s.width / 2} ${s.top + s.height / 2}`} />
          </svg>
          <div className="mk-ghost equip" style={{ left: (g.left + s.left) / 2 - g.width / 2, top: Math.min(g.top, s.top) - 50, width: g.width }}>
            <CardImage card={greaves} size="normal" />
          </div>
        </>
      )}
      <Beats items={['Legendary or mythic lands with a ring', 'Counters pulse and count up', 'Equipment flies to its new creature']} />
    </div>
  )
}

function Combat({ players }: { players: Player[] }) {
  const me = players.find((p) => p.you)
  const attacker = me?.battlefield.find((c) => c.name.startsWith('Baneslayer')) ?? me?.battlefield.find((c) => c.types.includes('Creature'))
  const a = useRect(cardSel(attacker))
  const life = useRect('.seat.theirs [data-testid="life"]')
  useEffect(() => {
    const el = document.querySelector(cardSel(attacker)) as HTMLElement | null
    el?.classList.add('mk-lunge')
  }, [a, attacker])
  return (
    <div className="mk-motion light">
      {a && <span className="mk-spark" style={{ left: a.left + a.width / 2, top: a.top - 30 }} />}
      {life && <span className="mk-life-drop" style={{ left: life.right + 6, top: life.top - 4 }}>−5</span>}
      <Beats items={['Attackers lunge one at a time', 'Life drops as each hit lands', 'Arrows flow toward what they point at']} />
    </div>
  )
}

function Beats({ items }: { items: string[] }) {
  return (
    <ol className="mk-beats">
      {items.map((t, i) => (
        <li key={t}><span>{i + 1}</span>{t}</li>
      ))}
    </ol>
  )
}
