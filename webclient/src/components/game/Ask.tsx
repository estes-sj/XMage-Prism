import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import type { Mark } from '../../lib/askSource'
import type { Card } from '../../protocol/messages'
import { useAsking } from '../../lib/seatLook'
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
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input:not([type=range]):not([type=number]), textarea, select, [contenteditable="true"]')

/**
 * One question, beside the table and never over it: in the side column under the stack, or as a sheet along the bottom
 * where there is no column (ask.css), which folds to its title. Number keys press a row, Enter the main button.
 */
export function AskPanel({ card, under, title, question, children, footer, testId }: Props) {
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
  // the windows opened before it fold to their title while it is asked, and the arrows follow the stack as it makes room
  useLayoutEffect(() => {
    useAsking.setState((s) => ({ n: s.n + 1, card: card?.id ?? null }))
    cardsMove(300)
    return () => {
      useAsking.setState((s) => ({ n: s.n - 1, card: null }))
      cardsMove(300)
    }
  }, [card?.id])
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
      if (/^[1-9]$/.test(e.key) && !field) press(box.current?.querySelectorAll<HTMLElement>('.ask-rows button, .ask-cards [role=button]')[Number(e.key) - 1])
      else if (e.key === 'Enter' && !(e.target instanceof HTMLElement && e.target.matches(':focus-visible') && e.target.closest('button, a, [role=button]'))) press(box.current?.querySelector<HTMLElement>('.ask-go:not(:disabled, [data-nokey])'))
      else if (e.key === 'Escape') press(box.current?.querySelector<HTMLElement>('.ask-no:not([data-nokey])'))
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  const name = card ? (card.source?.name ?? card.name) : null
  return (
    <section ref={box} tabIndex={-1} className={`ask-panel ${folded ? 'folded' : ''}`} role="dialog" aria-labelledby={head} data-testid={testId}>
      <button className="ask-grab" onClick={() => setFolded(!folded)} aria-expanded={!folded} aria-label={folded ? 'Open the question' : 'Fold the question to look at the table'} data-testid="ask-fold" />
      <header className={`ask-top ${card ? '' : 'bare'} ${under ? 'two' : ''}`} onClick={() => folded && setFolded(false)}>
        {/* the arrows of a spell on the stack start here while it asks */}
        {card && (
          <div className="ask-pic" data-stack-id={card.id}>
            {under && <CardTile card={under} width={92} className="ask-under" />}
            <CardTile card={card} width={92} />
          </div>
        )}
        <div>
          <h2 id={head}>{name ?? title}</h2>
          {(name || question !== title) && question && <p>{question}</p>}
        </div>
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
  const [reach, setReach] = useState('')
  useEffect(() => {
    const read = () => setReach(ids.split(' ').filter((id) => id && inReach(id)).join(' '))
    read()
    const t = setInterval(read, 400)
    return () => clearInterval(t)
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
  return createPortal(
    <div className="ask-marks">
      {marks.map((m) => {
        const r = spot(m.id)?.getBoundingClientRect()
        if (!r?.width) return null
        if (m.ring) return <span key={m.id} className="ask-ring" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />
        const at = { left: r.left + r.width / 2, top: r.top + r.height / 2 }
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
