import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CardImage } from '../../components/CardImage'
import { imageCandidates } from '../../images/resolver'
import { ARENAS, THEMES, arenaUrl, avatarFor, avatarUrl, nameColor } from '../../lib/looks'
import { EnergyIcon, LandIcon, LibraryIcon, LifeIcon, StarIcon, SwordIcon } from '../../components/icons'
import { Modal } from '../../components/game/Modal'
import type { Card, Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { printCard } from './cards'
import { Chains } from './chains/Chains'
import { Motion } from './motion/Motion'
import { Power } from './power/Power'
import './mock.css'

/**
 * Proposed screens for the game feel work, drawn over the demo board: `#/demo/<fixture>?mock=<name>`. They are pictures
 * to agree on before the real features are built, nothing in them works. Names: board, log, preview, compact, layouts,
 * wizard, cast, enter, combat, pod (four players, bigger cards), zones (on swarm: a zone window), stack (the log folded away, best on the swarm fixture), c-<scene> (trigger chains, see chains/Chains.tsx), pt (where a creature's power and toughness come from).
 */
export function Mock({ name }: { name: string }) {
  useEffect(() => {
    document.documentElement.classList.add('mock', `mock-${name}`)
    return () => document.documentElement.classList.remove('mock', `mock-${name}`)
  }, [name])
  const players = useStore((s) => s.game?.state?.players ?? [])
  if (name.startsWith('c-')) return <Chains name={name} />
  if (name.startsWith('m-')) return <Motion name={name} />
  if (name === 'pt') return <Power />
  if (name === 'p-none') return null
  if (!players.length) return null
  return (
    <>
      <TurnOrder players={players} />
      <SidePanel hover={name === 'log'} collapsed={name === 'stack'} />
      {name === 'board' && <Focus players={players} />}
      {name === 'preview' && <Preview players={players} />}
      {name === 'compact' && <Compact players={players} />}
      {name === 'pod' && <Compact players={players} full />}
      {(name === 'layouts' || name === 'settings') && <Layouts />}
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

/* ---------- the log under the stack, no docked card viewer ---------- */

type Kind = 'turn' | 'cast' | 'enter' | 'attack' | 'damage' | 'gain' | 'draw' | 'trigger' | 'counter'
interface Entry {
  kind: Kind
  who?: string
  text: ReactNode
  card?: string
  chip?: string
  at: string
}

/** the client's own icons, so the log reads like the player panels */
const GLYPHS: Record<Kind, ReactNode> = {
  turn: null,
  cast: <StarIcon size={13} />,
  enter: <LandIcon size={13} />,
  attack: <SwordIcon size={13} />,
  damage: <SwordIcon size={13} />,
  gain: <LifeIcon size={13} />,
  draw: <LibraryIcon size={13} />,
  trigger: <EnergyIcon size={13} />,
  counter: <StarIcon size={13} />,
}

function entries(players: Player[]): Entry[] {
  const [me, a, b] = [players.find((p) => p.you) ?? players[0], ...players.filter((p) => !p.you)]
  const them = a?.name ?? 'Computer'
  return [
    { kind: 'turn', text: <>Turn 2, {me.name}</>, at: '10:41' },
    { kind: 'draw', who: me.name, text: <>draws a card</>, at: '10:41' },
    { kind: 'enter', who: me.name, text: <>plays <Ref>Mountain</Ref></>, card: 'Mountain', at: '10:42' },
    { kind: 'cast', who: me.name, text: <>casts <Ref>Atraxa, Praetors’ Voice</Ref></>, card: 'atraxa', at: '10:42' },
    { kind: 'enter', text: <><Ref>Atraxa, Praetors’ Voice</Ref> enters the battlefield</>, card: 'atraxa', at: '10:42' },
    { kind: 'trigger', who: b?.name ?? them, text: <>triggers <Ref>Rhystic Study</Ref></>, card: 'study', at: '10:43' },
    { kind: 'counter', text: <><Ref>Ratadrabik of Urborg</Ref> gets two +1/+1 counters</>, card: 'ratadrabik', chip: '+2', at: '10:43' },
    { kind: 'attack', who: me.name, text: <>attacks {them} with <Ref>Baneslayer Angel</Ref></>, card: 'baneslayer', at: '10:44' },
    { kind: 'damage', text: <><Ref>Baneslayer Angel</Ref> deals 5 damage to {them}</>, card: 'baneslayer', chip: '−5', at: '10:44' },
    { kind: 'gain', who: me.name, text: <>gains 5 life</>, chip: '+5', at: '10:44' },
    { kind: 'cast', who: me.name, text: <>casts <Ref>Lightning Bolt</Ref> at {them}</>, card: 'bolt', at: '10:45' },
  ]
}

const Ref = ({ children }: { children: ReactNode }) => <span className="mk-ref">{children}</span>

function SidePanel({ hover, collapsed = false }: { hover: boolean; collapsed?: boolean }) {
  const panel = useNode('.sidebar > .log-panel')
  const players = useStore((s) => s.game?.state?.players ?? [])
  const [tab, setTab] = useState('log')
  const [visual, setVisual] = useState(true)
  if (!panel?.parentElement) return null
  const list = entries(players)
  return createPortal(
    <section className={`log-panel mk-logp ${collapsed ? 'collapsed' : ''}`}>
      <header className="tabs">
        {[['log', 'Log'], ['chat', 'Chat'], ['cmdr', 'Commander'], ['rules', 'Rules']].map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}
            {id === 'chat' && <span className="count">2</span>}
          </button>
        ))}
        {!collapsed && (
          <button className="mk-mode" onClick={() => setVisual(!visual)} title="Show the log as plain text" aria-pressed={!visual}>
            {visual ? 'Text' : 'Icons'}
          </button>
        )}
        <button className={`mk-fold ${collapsed ? 'shut' : ''}`} title={collapsed ? 'Open the log again' : 'Fold the log away, the stack gets the column'} aria-label={collapsed ? 'Open the log' : 'Fold the log'} aria-expanded={!collapsed}>
          <svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 6l4 4 4-4" /></svg>
        </button>
      </header>
      {collapsed ? (
        <div className="mk-folded">Log folded · last: <b>{list[list.length - 1].who}</b> casts <Ref>Lightning Bolt</Ref><time>10:45</time></div>
      ) : (
      <div className={`log-lines mk-lines ${visual ? '' : 'plain'}`}>
        {list.map((e, i) =>
          e.kind === 'turn' ? (
            <div key={i} className="log-line turn mk-line">
              <span className="mk-txt">{e.text}</span>
              <time>{e.at}</time>
            </div>
          ) : (
            <div key={i} className={`log-line mk-line ${e.kind} ${hover && e.card === 'ratadrabik' ? 'hover' : ''}`}>
              <span className="mk-glyph">{GLYPHS[e.kind]}</span>
              <span className="mk-txt">
                {e.who && <b style={{ color: nameColor(e.who) }}>{e.who} </b>}
                {e.text}
                {e.chip && <em className={e.chip.startsWith('+') ? 'up' : 'down'}> {e.chip}</em>}
              </span>
              <time>{e.at}</time>
            </div>
          ),
        )}
      </div>
      )}
      {hover && (
        <div className="mk-log-peek">
          <div className="mk-peek-card"><CardImage card={printCard('ratadrabik')} size="normal" large /></div>
        </div>
      )}
    </section>,
    panel.parentElement,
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
        const focused = i === 1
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

function Compact({ players, full = false }: { players: Player[]; full?: boolean }) {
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
          <div className={`mk-compact ${p.you ? 'mine' : 'theirs'} ${full ? 'full' : ''}`} key={p.id}>
            <div className="mk-row">{rest.map((c) => (full ? <FullTile key={c.id} card={c} /> : <Tile key={c.id} card={c} />))}</div>
            <div className="mk-row lands">{groups.map((g) => (full ? <FullTile key={g[0].id} card={g[0]} count={g.length} /> : <Tile key={g[0].id} card={g[0]} count={g.length} />))}</div>
          </div>,
          bf,
          p.id,
        )
      })}
    </>
  )
}

/** a whole card in a row that fills its seat: lands stacked by name behind the other permanents */
function FullTile({ card, count = 1 }: { card: Card; count?: number }) {
  const plus = card.counters.find((c) => c.name === '+1/+1')?.count ?? 0
  return (
    <div className={`mk-full ${count > 1 ? 'stacked' : ''}`} style={{ '--n': Math.min(count, 4) } as CSSProperties}>
      <div className="mk-full-card"><CardImage card={card} size="normal" /></div>
      {count > 1 && <span className="mk-tile-count">×{count}</span>}
      {plus > 0 && <span className="mk-tile-counter">+{plus}</span>}
      {card.types.includes('Creature') && <span className="mk-tile-pt">{Number(card.power) + plus}/{Number(card.toughness) + plus}</span>}
      {card.loyalty && <span className="mk-tile-pt loyal">{card.loyalty}</span>}
    </div>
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

/* ---------- board settings: a fourth tab in the Settings window ---------- */

const LAYOUTS = [
  { id: 'focus', name: 'Focus', hint: 'One opponent large, the others as small panels' },
  { id: 'grid', name: 'Pod grid', hint: 'Every board at once, two by two' },
  { id: 'arena', name: 'Arena', hint: 'Your board wide, opponents in a strip above' },
  { id: 'table', name: 'Round table', hint: 'Seats around a turn dial, also in 3D' },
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

function LayoutPick({ chosen = 'focus' }: { chosen?: string }) {
  return (
    <div className="mk-layouts">
      {LAYOUTS.map((l) => (
        <button key={l.id} className={`arena-opt mk-layout ${l.id === chosen ? 'on' : ''}`} aria-pressed={l.id === chosen}>
          <Schematic id={l.id} />
          <b>{l.name}</b>
          <small>{l.hint}</small>
        </button>
      ))}
    </div>
  )
}

function CardStylePick({ chosen = 'full' }: { chosen?: string }) {
  const atraxa = printCard('atraxa')
  return (
    <div className="mk-layouts two">
      <button className={`arena-opt mk-layout ${chosen === 'full' ? 'on' : ''}`}>
        <div className="mk-style-pic full"><div><CardImage card={atraxa} size="normal" /></div></div>
        <b>Full cards</b>
        <small>The whole card, as printed</small>
      </button>
      <button className={`arena-opt mk-layout ${chosen === 'compact' ? 'on' : ''}`}>
        <div className="mk-style-pic"><Tile card={{ ...atraxa, counters: [{ name: '+1/+1', count: 2 }] as Card['counters'] }} /></div>
        <b>Compact</b>
        <small>Art crops, lands grouped, more fits</small>
      </button>
    </div>
  )
}

function Layouts() {
  return (
    <Modal title="Settings" wide onClose={() => {}}>
      <div className="tabs inline">
        {['Game', 'Steps', 'Display', 'Board', 'Sound'].map((t) => (
          <button key={t} className={t === 'Board' ? 'on' : ''}>{t}</button>
        ))}
      </div>
      <div className="settings-col">
        <div className="pick-field">
          <span>Board layout</span>
          <LayoutPick />
        </div>
        <div className="pick-field">
          <span>Cards</span>
          <CardStylePick />
        </div>
        <label className="check-row">
          <input type="checkbox" defaultChecked />
          <span>
            Follow the attacking player
            <small>During combat the attacker's board comes to the front. Clicking a board keeps it there for the rest of the turn.</small>
          </span>
        </label>
        <label className="slider">
          <span>Animation speed</span>
          <input type="range" min={0.5} max={1.5} step={0.5} defaultValue={1} />
          <output>1×</output>
        </label>
        <label className="check-row">
          <input type="checkbox" defaultChecked />
          <span>
            Animate casts, arrivals and combat
            <small>Off shows every change at once. The game never waits for an animation.</small>
          </span>
        </label>
      </div>
    </Modal>
  )
}

/* ---------- first-time setup, in the lobby's look: it opens right after the first sign-in ---------- */

const STEPS = ['You', 'Look', 'Board', 'Sound', 'Helpers']
const THEME_ART: Record<string, string> = { gold: 'nebula', island: 'island', coffee: 'coffee', carbon: 'carbon' }
const THEME_NOTE: Record<string, string> = { gold: 'Gold on night sky', island: 'Blue on deep water', coffee: 'Copper on wood', carbon: 'Silver on carbon' }

function Wizard() {
  const step = 1
  const name = useStore((s) => s.game?.state?.players.find((p) => p.you)?.name ?? 'You')
  const atraxa = printCard('atraxa')
  return (
    <div className="lobby mk-welcome" role="dialog" aria-label="First-time setup">
      <header className="topbar">
        <h1 className="wordmark">XMage</h1>
        <span className="ip-note">First-time setup</span>
        <span className="spacer" />
        <div className="filters">
          <div className="chips mk-steps" aria-label="Setup steps">
            {STEPS.map((s, i) => (
              <button key={s} className={`chip ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`}>
                {i + 1}. {s}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="mk-welcome-body">
        <p className="mk-hello">Welcome, <b>{name}</b>. Pick how your table looks; every choice is in Settings later.</p>
        <div className="mk-welcome-grid">
          <div className="mk-col">
          <section className="card-panel mk-wide">
            <h2>Theme</h2>
            <div className="mode-tiles">
              {THEMES.map((t, i) => (
                <button key={t.id} className={i === 0 ? 'on' : ''} aria-pressed={i === 0}>
                  <span className="art" style={{ backgroundImage: `url(${arenaUrl(THEME_ART[t.id])})` }} />
                  <span className={`glyph mk-swatch ${t.id}`} aria-hidden="true" />
                  <b>{t.name}</b>
                  <small>{THEME_NOTE[t.id]}</small>
                </button>
              ))}
            </div>
          </section>
          <section className="card-panel mk-wide">
            <h2>Battlefield</h2>
            <div className="mk-arena-strip">
              {ARENAS.map((a, i) => (
                <button key={a.id} className={`mk-arena ${i === 5 ? 'on' : ''}`} aria-pressed={i === 5} style={a.id === 'felt' ? undefined : { backgroundImage: `url(${arenaUrl(a.id)})` }}>
                  <span>{a.name}</span>
                </button>
              ))}
            </div>
          </section>
          </div>
          <div className="mk-col">
          <section className="card-panel mk-preview-panel" aria-label="Preview">
            <h2>Your table</h2>
            <div className="mk-mini-table" style={{ backgroundImage: `linear-gradient(#0b121066, #0b1210aa), url(${arenaUrl('nebula')})` }}>
              <div className="mk-mini-row">
                {(['ratadrabik', 'liliana'] as const).map((k) => <div key={k} className="mk-mini-card"><CardImage card={printCard(k)} size="small" /></div>)}
              </div>
              <div className="mk-mini-row">
                {(['atraxa', 'baneslayer', 'study'] as const).map((k) => <div key={k} className="mk-mini-card"><CardImage card={printCard(k)} size="small" /></div>)}
              </div>
            </div>
          </section>
          <section className="card-panel">
            <h2>Cards</h2>
            <div className="mode-tiles mk-two">
              <button className="on" aria-pressed="true">
                <span className="art" style={{ backgroundImage: `url(${imageCandidates(atraxa, 'normal')[0]})`, backgroundPosition: 'center 12%' }} />
                <b>Full cards</b>
                <small>As printed</small>
              </button>
              <button>
                <span className="art" style={{ backgroundImage: `url(${imageCandidates(atraxa, 'art_crop')[0]})` }} />
                <b>Compact</b>
                <small>Art only, more fits</small>
              </button>
            </div>
          </section>
          </div>
        </div>
      </main>
      <footer className="mk-welcome-foot">
        <button className="link">Skip, use the defaults</button>
        <span className="spacer" />
        <button className="small">Back</button>
        <button className="primary mk-next">Next: Board</button>
      </footer>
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
