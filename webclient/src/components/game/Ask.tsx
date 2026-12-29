import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import type { Mark } from '../../lib/askSource'
import type { Card } from '../../protocol/messages'
import { useAsking } from '../../lib/seatLook'
import { useStore } from '../../state/store'
import { CardTile } from '../CardTile'
import { cardsMove } from './ArrowsOverlay'

/** true while several picks made at once are sent to the engine one by one: the panel stays as it is until they are in */
export const useAskBusy = create<{ busy: boolean }>(() => ({ busy: false }))

interface Props {
  /** the card that asks, and for a spell that wants an answer about another one, that one under it */
  card: Card | null
  under?: Card | null
  /** stands in for the card's name when there is none */
  title: ReactNode
  question?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  testId: string
  /** opens low, over your own lands: its answers show what they do to the creatures */
  low?: boolean
  /** a short question that fits the action bar: its one line, and a smaller one under it */
  bar?: { line: ReactNode; under?: ReactNode }
}

type Place = 'sheet' | 'window' | 'bar'
/** where there is no side column every question is a sheet over the hand */
export const AskSheet = createContext(false)

/** where you dragged the window, until the game ends */
let left: { game: string | undefined; x: number; y: number } | null = null

const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input:not([type=range]):not([type=number]), textarea, select, [contenteditable="true"]')

/** One question: a window over the table, a line in the action bar, or a sheet over the hand (ask.css). */
export function AskPanel(props: Props) {
  const sheet = useContext(AskSheet)
  const inBar = !!props.bar && !sheet
  const [host, setHost] = useState<Element | null>(null)
  useLayoutEffect(() => setHost(inBar ? document.querySelector('.dock-row') : null), [inBar])
  if (inBar) return host && createPortal(<Panel {...props} place="bar" />, host)
  return <Panel {...props} place={sheet ? 'sheet' : 'window'} />
}

/** Number keys press a row, Enter the main button, Escape the way out. */
function Panel({ card, under, title, question, children, footer, testId, low, bar, place }: Props & { place: Place }) {
  const box = useRef<HTMLElement>(null)
  const head = useId()
  const [folded, setFolded] = useState(false)
  // the keyboard starts in the question, unless a field in it took the focus or somebody is writing in the chat
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    if (!box.current?.contains(before) && !typing(before)) box.current?.focus({ preventScroll: true })
    return () => {
      if (before?.isConnected && (!document.activeElement || document.activeElement === document.body)) before.focus({ preventScroll: true })
    }
  }, [])
  // the windows opened before it fold to their title while it is asked; a sheet shows the card in place of the stack
  useLayoutEffect(() => {
    useAsking.setState((s) => ({ n: s.n + 1, card: place === 'sheet' ? (card?.id ?? null) : null }))
    cardsMove(300)
    return () => {
      useAsking.setState((s) => ({ n: s.n - 1, card: null }))
      cardsMove(300)
    }
  }, [card?.id, place])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal, .context-menu, [data-testid="game-menu"]')) return
      const press = (el: HTMLElement | undefined | null) => {
        if (!el) return
        e.preventDefault()
        // the table's own keys (useGameKeys) would read the same press
        e.stopImmediatePropagation()
        el.click()
      }
      const field = e.target instanceof HTMLInputElement
      if (/^[1-9]$/.test(e.key) && !field) press(box.current?.querySelectorAll<HTMLElement>('.ask-rows button, .ask-piles button, .ask-cards [role=button]')[Number(e.key) - 1])
      else if (e.key === 'Enter' && !(e.target instanceof HTMLElement && e.target.matches(':focus-visible') && e.target.closest('button, a, [role=button]'))) press(box.current?.querySelector<HTMLElement>('.ask-go:not(:disabled, [data-nokey])'))
      else if (e.key === 'Escape') press(box.current?.querySelector<HTMLElement>('.ask-no:not([data-nokey])'))
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  const gameId = useStore((s) => s.game?.gameId)
  const [at, setAt] = useState(left?.game === gameId ? left : null)
  const moveTo = (x: number, y: number) => {
    const el = box.current
    const room = el?.offsetParent
    if (!el || !room) return
    left = { game: gameId, x: Math.max(0, Math.min(x, room.clientWidth - el.offsetWidth)), y: Math.max(0, Math.min(y, room.clientHeight - el.offsetHeight)) }
    setAt(left)
  }
  // a taller question, or a smaller screen, than where it was left
  useLayoutEffect(() => {
    if (place !== 'window') return
    const fit = () => left?.game === gameId && moveTo(left!.x, left!.y)
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, folded])
  const grip = useRef<{ x: number; y: number } | null>(null)
  const drag = place === 'window' && {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const el = box.current
      const room = el?.offsetParent
      if (!el || !room || (e.target as HTMLElement).closest('button')) return
      const [r, o] = [el.getBoundingClientRect(), room.getBoundingClientRect()]
      grip.current = { x: e.clientX - r.left + o.left, y: e.clientY - r.top + o.top }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => grip.current && moveTo(e.clientX - grip.current.x, e.clientY - grip.current.y),
    onPointerUp: () => void (grip.current = null),
    onPointerCancel: () => void (grip.current = null),
  }
  // the line at the top of a sheet slides it down and up again under the finger; a press does the same
  const pull = useRef<{ y: number; by: number } | null>(null)
  const pulled = useRef(false)
  const slide = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      pull.current = { y: e.clientY, by: 0 }
      pulled.current = false
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (!pull.current || !box.current) return
      pull.current.by = e.clientY - pull.current.y
      if (Math.abs(pull.current.by) > 5) pulled.current = true
      box.current.style.transform = pulled.current && !folded ? `translateY(${Math.max(0, pull.current.by)}px)` : ''
    },
    onPointerUp: () => {
      const by = pull.current?.by ?? 0
      pull.current = null
      if (box.current) box.current.style.transform = ''
      if (pulled.current && (folded ? by < -20 : by > 40)) setFolded(!folded)
    },
    onPointerCancel: () => {
      pull.current = null
      if (box.current) box.current.style.transform = ''
    },
    // the click that ends a slide is not a press
    onClick: () => !pulled.current && setFolded(!folded),
  }
  const name = card ? (card.source?.name ?? card.name) : null
  const width = place === 'sheet' ? 92 : place === 'bar' ? 58 : under ? 150 : 194
  const fold = folded ? 'Open the question' : 'Fold the question to look at the table'
  const picture = card && (
    // the arrows of a spell on the stack start here while a sheet hides the stack
    <div className="ask-pic" data-stack-id={place === 'sheet' ? card.id : undefined}>
      {under && <CardTile card={under} width={width} className="ask-under" />}
      <CardTile card={card} width={width} />
    </div>
  )
  if (place === 'bar')
    return (
      <section ref={box} tabIndex={-1} className={`ask-panel ask-bar ${under ? 'two' : ''}`} role="dialog" aria-labelledby={head} data-testid={testId}>
        {picture}
        <div className="ask-said">
          <h2 id={head}>{bar!.line}</h2>
          {bar!.under && <p>{bar!.under}</p>}
        </div>
        <footer className="ask-acts">{footer}</footer>
      </section>
    )
  return (
    <section
      ref={box}
      tabIndex={-1}
      className={`ask-panel ${place === 'window' ? 'ask-win' : ''} ${low ? 'low' : ''} ${folded ? 'folded' : ''}`}
      style={at && place === 'window' ? { left: at.x, top: at.y, bottom: 'auto', translate: 'none' } : undefined}
      role="dialog"
      aria-labelledby={head}
      data-testid={testId}
    >
      {place === 'sheet' && <button className="ask-grab" {...slide} aria-expanded={!folded} aria-label={fold} data-testid="ask-fold" />}
      <header className={`ask-top ${card ? '' : 'bare'} ${under ? 'two' : ''}`} onClick={() => place === 'sheet' && folded && setFolded(false)}>
        {picture}
        <div className="ask-said" {...drag}>
          {/* a whole sentence of rules is set as text: in title letters it left no room for the answers on a low screen */}
          <h2 id={head} ref={(e) => void e?.classList.toggle('long', (e.textContent ?? '').length > 70)}>{name ?? title}</h2>
          {(name || question !== title) && question && <p>{question}</p>}
        </div>
        {place === 'window' && (
          <button className="ask-peek" onClick={() => setFolded(!folded)} aria-expanded={!folded} title={fold} data-testid="ask-fold">
            {folded ? 'Open' : 'Look at the table'}
          </button>
        )}
      </header>
      {children && <div className="ask-ctl">{children}</div>}
      {footer && <footer className="ask-acts">{footer}</footer>}
    </section>
  )
}

/** A mark on a card or player while a question is open; with `set` it carries − and + to share an amount out there. */
export interface AskMark extends Partial<Mark> {
  id: string
  ring?: boolean
  value?: number
  less?: () => void
  more?: () => void
  name?: string
}

const useMarks = create<{ marks: AskMark[] }>(() => ({ marks: [] }))
const NONE: AskMark[] = []

/** Shows marks on the table while the question that calls this is open. */
export function useAskMarks(marks: AskMark[]) {
  useLayoutEffect(() => useMarks.setState({ marks }), [marks])
  useEffect(() => () => useMarks.setState({ marks: NONE }), [])
}

const spot = (id: string) => document.querySelector<HTMLElement>(`.board .battlefield [data-card-id="${CSS.escape(id)}"]`) ?? document.querySelector<HTMLElement>(`.board .player-panel[data-player-id="${CSS.escape(id)}"] .pp-life`)

/** Whether a card or player can be pressed on the table: in sight, and not under another card or a sheet. */
function inReach(id: string): boolean {
  const r = spot(id)?.getBoundingClientRect()
  if (!r?.width) return false
  const at = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((el) => !el.closest('.ask-marks'))
  return !!at && (spot(id)!.contains(at) || at.contains(spot(id)!))
}

/** The ids of these that can be reached on the table, measured again while the board settles. */
export function useReach(ids: string): Set<string> {
  const now = () => ids.split(' ').filter((id) => id && inReach(id)).join(' ')
  const [reach, setReach] = useState(now)
  useEffect(() => {
    const read = () => setReach(now())
    read()
    const t = setInterval(read, 400)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])
  return new Set(reach.split(' '))
}

/** The marks themselves, over the cards they belong to. */
export function AskMarks() {
  const marks = useMarks((s) => s.marks)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!marks.length) return
    // the cards glide and the page may scroll under them
    const t = setInterval(() => tick((n) => n + 1), 120)
    return () => clearInterval(t)
  }, [marks])
  if (!marks.length) return null
  // nothing is marked through the window that asks
  const win = document.querySelector('.ask-win')?.getBoundingClientRect()
  return createPortal(
    <div className="ask-marks">
      {marks.map((m) => {
        const r = spot(m.id)?.getBoundingClientRect()
        if (!r?.width) return null
        const [x, y] = [r.left + r.width / 2, r.top + r.height / 2]
        if (win && x > win.left && x < win.right && y > win.top && y < win.bottom) return null
        if (m.ring) return <span key={m.id} className="ask-ring" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
        const at = { left: x, top: y }
        if (!m.less) return <span key={m.id} className={`ask-mark ${m.kill ? 'kill' : ''}`} style={at}>{m.text}</span>
        return (
          // as wide as the card, so those on two neighbours do not meet
          <div key={m.id} className={`ask-step ${m.kill ? 'kill' : ''}`} style={{ ...at, width: Math.min(104, Math.max(78, r.width - 4)) }} role="group" aria-label={m.name}>
            <button onClick={m.less} disabled={!m.value} aria-label={`Less to ${m.name}`}>
              −
            </button>
            <b>{m.value}</b>
            <button onClick={m.more} disabled={!m.more} aria-label={`More to ${m.name}`}>
              +
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}
