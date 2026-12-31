import { TOUCH } from '../../lib/touch'
import { promptText } from '../../lib/plainWords'
import { Fragment, useEffect, useContext, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { fitInView } from '../../lib/fitInView'
import type { Card, GameEvent, Prompt } from '../../protocol/messages'
import { amountAnswer } from '../../lib/amounts'
import { amountRows, askQuestion, askSource, choiceLabels, modeCount, mostX, preview, xCost, xKills, yesNo } from '../../lib/askSource'
import { ManaSymbol, plain, Rich, WithSymbols } from '../../lib/richText'
import { useElementSize } from '../../lib/useElementSize'
import { useStore } from '../../state/store'
import { CardImage } from '../CardImage'
import { MenuButton } from '../MenuButton'
import { motionOn } from '../../lib/fx/useFx'
import { fxIdle } from './FxOverlay'
import { CardTile } from '../CardTile'
import { TYPE_ORDER } from '../../lib/deckModel'
import { AskMarks, AskPanel, AskSheet, useAskBusy, useAskMarks, useReach, type AskMark } from './Ask'
import { COMPARE } from './Hand'
import { openingKind } from './Opening'
import { chosenTargets, possibleTargets, stopLabel, wantedFirst } from './interaction'
import { isLoopQuestion } from '../../lib/chain'
import { useSettings, type HandSort } from '../../lib/useSettings'

/**
 * The questions that need more than a click on the table: lists of cards, choices, numbers, piles, yes or no. Each is
 * one panel beside the table (Ask.tsx).
 */
/** The card that asks lands on the stack before its question opens: false while one flies, for at most 0.3 seconds. */
function useLanded(question: number) {
  const [landed, setLanded] = useState(question)
  useLayoutEffect(() => {
    if (!motionOn() || fxIdle()) return setLanded(question)
    const start = performance.now()
    const look = setInterval(() => {
      if (!fxIdle() && performance.now() - start < 300) return
      clearInterval(look)
      setLanded(question)
    }, 30)
    return () => clearInterval(look)
  }, [question])
  return landed === question
}

export function PromptDialogs({ sheet = false }: { /** no side column: every question is a sheet over the hand */ sheet?: boolean }) {
  const prompt = useStore((s) => (s.game?.watching || s.game?.replay ? null : s.game?.prompt))
  // while several picks go out one by one, the panel they were made in stays
  const busy = useAskBusy((s) => s.busy)
  const last = useRef<{ prompt: Prompt | null; key: number }>({ prompt: null, key: 0 })
  if (!busy && last.current.prompt !== (prompt ?? null)) last.current = { prompt: prompt ?? null, key: last.current.key + 1 }
  const shown = last.current.prompt
  const landed = useLanded(last.current.key)
  const dialog = shown && landed ? promptDialog(shown) : null
  return dialog && (
    <div className="ask-slot" key={last.current.key} inert={busy}>
      <AskSheet value={sheet}>{dialog}</AskSheet>
      <AskMarks />
    </div>
  )
}

function promptDialog(prompt: Prompt) {
  const e = prompt.event
  switch (prompt.type) {
    case 'GAME_TARGET':
      return e.cards && e.cards.length > 0 ? <CardListDialog event={e} /> : null
    case 'GAME_CHOOSE_ABILITY':
      return <AbilityDialog event={e} />
    case 'GAME_CHOOSE_CHOICE':
      return e.choice ? <ChoiceDialog event={e} /> : null
    case 'GAME_GET_AMOUNT':
      return <AmountDialog event={e} min={e.min ?? 0} max={e.max ?? 99} label="Amount" />
    case 'GAME_PLAY_XMANA':
      return <AmountDialog event={e} min={0} max={OPEN_ENDED} label="X" />
    case 'GAME_GET_MULTI_AMOUNT':
      return <MultiAmountDialog event={e} />
    case 'GAME_CHOOSE_PILE':
      return <PileDialog event={e} />
    case 'GAME_ASK':
      return openingKind(prompt) ? null : isLoopQuestion(prompt) ? <LoopDialog event={e} /> : <YesNoDialog event={e} />
    default:
      return null
  }
}

/** The card that asks and the question without its name, for the top of the panel. */
function useAsked(event: GameEvent) {
  const [asked] = useState(() => {
    const { game } = useStore.getState()
    return { card: askSource({ type: '', event } as unknown as Prompt, game?.state), text: askQuestion(event), game: game?.state ?? null }
  })
  const name = asked.card && (asked.card.source?.name ?? asked.card.name)
  return { ...asked, question: <Rich html={asked.text} />, line: name ? <>{name}: <Rich html={asked.text.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} /></> : <Rich html={asked.text} /> }
}

/** Sends several picks one after another, waiting for the engine to ask again between them; it may stop asking early. */
async function sendAll(ids: string[], offered: (event: GameEvent, id: string) => boolean) {
  const { answerUuid } = useStore.getState()
  useAskBusy.setState({ busy: true })
  try {
    for (const id of ids) {
      const before = useStore.getState().game?.prompt
      // the engine may place the last ones by itself, or refuse one, and ask something else already
      if (!before || !offered(before.event, id)) return
      await answerUuid(id)
      for (let i = 0; i < 100; i++) {
        const now = useStore.getState().game?.prompt
        if (now && now !== before) break
        await new Promise((r) => setTimeout(r, 30))
      }
    }
  } finally {
    useAskBusy.setState({ busy: false })
  }
}

interface Menu {
  x: number
  y: number
  card: Card
  /** the control that opened it, which gets the focus back when it closes */
  opener?: HTMLElement | null
}

/** as the deck editor groups them: creatures first, lands last (the hand's own order starts with the lands) */
const kind = (c: Card) => TYPE_ORDER.findIndex((t) => c.types.includes(t))

/**
 * Cards to pick from, such as the triggered abilities waiting to go on the stack. Click one to choose it. Right-click an
 * ability for the original's automatic ordering: always first or last, for this ability or for every one with the same text.
 */
function CardListDialog({ event }: { event: GameEvent }) {
  const answerUuid = useStore((s) => s.answerUuid)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const playerAction = useStore((s) => s.playerAction)
  const [menu, setMenu] = useState<Menu | null>(null)
  // triggers placed one at a time, with the automatic orders, in place of all at once
  const [steps, setSteps] = useState(false)
  const cards = event.cards ?? []
  // a card list comes with an empty target set; the engine names the cards that may be picked in its options, and
  // without those (ordering triggers) every card is a choice
  const possible = possibleTargets({ event })
  const selectable = event.targets && event.targets.length > 0 ? new Set(event.targets) : possible.length > 0 ? new Set(possible) : null
  // abilities the engine shows as cards (triggers waiting to be ordered) have no set, real cards always do
  const abilities = cards.some((c) => c.ability || !!c.source || !c.setCode)
  const optional = event.flag === false
  const chosen = chosenTargets({ event })
  // identical abilities (forty "whenever a Zombie enters" triggers) and equal cards (nine Mountains) are one tile with a count, any of them is a valid answer
  const groups = useMemo(() => {
    const byText = new Map<string, { card: Card; count: number; ids: string[] }>()
    for (const card of cards) {
      // real cards: one for each name, apart from those already chosen or that may not be picked
      const key = abilities ? `${card.source?.name ?? card.name}|${card.rules.join('|')}` : card.faceDown || !card.name ? card.id : `${card.name}|${chosen.includes(card.id)}|${!selectable || selectable.has(card.id)}`
      const group = byText.get(key)
      if (group) {
        group.count++
        group.ids.push(card.id)
      } else byText.set(key, { card, count: 1, ids: [card.id] })
    }
    return [...byText.values()]
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chosen and selectable come from the event
  }, [event, abilities])

  const pickMany = (ids: string[]) => sendAll(ids, (e, id) => !!e.cards?.some((c) => c.id === id))
  const [many, setMany] = useState<Record<string, number>>({})
  // a long list (a library search) can be narrowed by name, type or rules text; picked cards always stay in sight
  const [find, setFind] = useState('')
  const text = find.trim().toLowerCase()
  const found = text
    ? groups.filter(({ card }) => chosen.includes(card.id) || [card.name, ...card.types, ...card.subtypes, ...card.rules].some((s) => s.toLowerCase().includes(text)))
    : groups
  // a search ("choose a land card") lists what may be picked first; abilities keep the engine's order
  const long = (abilities ? groups.length : cards.length) > 8
  const listSort = useSettings((s) => s.ui.listSort)
  const setUi = useSettings((s) => s.setUi)
  const compare = !long ? null : listSort === 'type' ? (a: Card, b: Card) => kind(a) - kind(b) || COMPARE.cost!(a, b) : COMPARE[listSort]
  const sorted = compare ? [...found].sort((a, b) => compare(a.card, b.card)) : found
  const all = abilities ? found : wantedFirst(sorted, selectable, event.message ?? '')
  // what may not be picked waits behind a button, or a search by name, so the choices stand alone and large
  const [rest, setRest] = useState(false)
  const pickable = all.filter(({ card }) => !selectable || selectable.has(card.id) || chosen.includes(card.id))
  const shown = abilities || rest || text || !pickable.length ? all : pickable

  const { card: asker, question } = useAsked(event)
  // one card and done: it is picked here first and the button sends it. Several are picked in the engine, which marks them
  const most = Number(/\(selected \d+ of (\d+)/.exec(event.message ?? '')?.[1] ?? 0)
  const single = !abilities && !chosen.length && (most === 1 || (!most && !/\bcards\b/i.test(plain(event.message ?? ''))))
  const [picked, setPicked] = useState<string | null>(null)
  const pickedGroup = groups.find((g) => g.ids.includes(picked ?? ''))
  // the printings of the picked name, when there is more than one to choose from
  const prints = pickedGroup ? [...new Map(pickedGroup.ids.map((id) => cards.find((c) => c.id === id)!).map((c) => [`${c.setCode}/${c.number}`, c])).values()] : []
  // a search gives you the card; a discard or a scry only chooses it
  const verb = asker?.rules.some((r) => /search your library/i.test(r)) ? 'Take' : 'Choose'
  const press = (id: string) => (single ? setPicked(id === picked ? null : id) : void answerUuid(id))
  const grid = useRef<HTMLDivElement>(null)
  const size = useElementSize(grid)
  const columns = Math.min(Math.max(abilities ? 1 : 3, Math.floor((size.w + 8) / (abilities ? 190 : 108))), abilities ? Math.max(1, shown.length) : Math.max(3, shown.length))
  const tile = Math.min(abilities ? 230 : 150, Math.max(60, Math.floor((size.w - (columns - 1) * 8) / columns) - 1))

  // the menu takes the focus when it opens; a press outside closes it, its own keys move through it
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    fitInView(menuRef.current)
    menuRef.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
    const close = () => setMenu(null)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [menu])
  const closeMenu = () => {
    menu?.opener?.focus()
    setMenu(null)
  }
  const menuKeys = (e: React.KeyboardEvent) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault()
      e.stopPropagation()
      closeMenu()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
      items[next]?.focus()
    }
  }

  // identical triggers (sixteen "gain life equal to its toughness", each for another creature) go in any order: the
  // engine's own auto-order skips them only because each points at a different creature
  const autoOrder = useSettings((s) => s.engine.autoOrderTriggers)
  const auto = abilities && !optional && autoOrder && cards.length > 0 && groups.length === 1
  useEffect(() => {
    const first = event.cards?.[0]
    if (!auto || !first) return
    // a tick later: an answer that comes back at once (the demo) would otherwise nest every pick in one update
    const timer = setTimeout(() => void answerUuid(first.id), 0)
    return () => clearTimeout(timer)
  }, [auto, event, answerUuid])
  if (auto) return null
  // two to four different triggers of yours are put in order in one go; piles of equal ones have their own count to pick
  const ordering = abilities && !optional && groups.length > 1 && groups.length < 5 && groups.every((g) => g.count === 1) && /triggered abilit/i.test(event.message ?? '')

  if (ordering && !steps)
    return <OrderDialog groups={groups} onOrder={(ids) => void pickMany(ids)} onSteps={() => setSteps(true)} />

  const run = async (card: Card, kind: 'first' | 'last' | 'nameFirst' | 'nameLast' | 'reset') => {
    closeMenu()
    const abilityId = card.abilityId ?? card.id
    switch (kind) {
      case 'first':
        await playerAction('TRIGGER_AUTO_ORDER_ABILITY_FIRST', abilityId, true)
        await answerUuid(card.id)
        break
      case 'last':
        await playerAction('TRIGGER_AUTO_ORDER_ABILITY_LAST', abilityId, true)
        await answerUuid(null) // asks for the list again without the last-ordered abilities
        break
      case 'nameFirst':
        if (card.abilityRule) {
          await playerAction('TRIGGER_AUTO_ORDER_NAME_FIRST', card.abilityRule, true)
          await answerUuid(card.id)
        }
        break
      case 'nameLast':
        if (card.abilityRule) {
          await playerAction('TRIGGER_AUTO_ORDER_NAME_LAST', card.abilityRule, true)
          await answerUuid(null)
        }
        break
      case 'reset':
        await playerAction('TRIGGER_AUTO_ORDER_RESET_ALL', null, true)
        break
    }
  }

  return (
    <AskPanel
      card={abilities ? null : asker}
      title={question}
      question={question}
      testId="card-list-dialog"
      footer={
        <>
          {single && (
            <button className="ask-go" disabled={!picked} onClick={() => picked && void answerUuid(picked)} data-testid="ask-go">
              {pickedGroup ? `${verb} ${pickedGroup.card.name || 'this card'}` : 'Pick a card'}
            </button>
          )}
          {optional && (
            // false, as the original sends: a true was left over and passed priority once the list closed
            <button className={single ? 'ask-no' : 'ask-go'} onClick={() => void answerBoolean(false)} data-testid={single ? 'ask-no' : 'ask-go'}>
              {single ? `${verb} none` : stopLabel({ event })}
            </button>
          )}
        </>
      }
    >
      {long && (
        <div className="row wrap card-list-tools">
          <input className="card-list-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={`Find in ${cards.length}…`} aria-label="Find a card in this list" data-testid="card-list-find" />
          {!abilities && (
            <select value={listSort} onChange={(e) => setUi({ listSort: e.target.value as HandSort })} aria-label="Sort this list" data-testid="card-list-sort">
              <option value="dealt">Not sorted</option>
              <option value="type">By card type</option>
              <option value="cost">By mana cost</option>
              <option value="name">By name</option>
            </select>
          )}
        </div>
      )}
      <div className="ask-cards" ref={grid} style={{ '--n': columns } as CSSProperties} data-count={cards.length} data-few={(abilities && shown.length < 3) || undefined}>
        {text && shown.length === 0 && <span className="muted">No card matches “{find}”.</span>}
        {shown.map(({ card, count, ids }) => {
          const ok = !selectable || selectable.has(card.id)
          const on = chosen.includes(card.id) || ids.includes(picked ?? '')
          return (
            <div key={card.id} className={`grid-card ${ok ? '' : 'disabled'} ${on ? 'picked' : ''}`}>
              <CardTile
                card={ids.includes(picked ?? '') ? cards.find((c) => c.id === picked)! : card}
                width={tile}
                stacked={abilities ? count : undefined}
                highlight={on ? 'select' : ok ? (abilities ? 'select' : 'target') : null}
                onClick={ok ? () => press(ids.includes(picked ?? '') ? picked! : card.id) : undefined}
                onContextMenu={
                  abilities
                    ? (ev) => {
                        ev.preventDefault()
                        setMenu({ x: ev.clientX, y: ev.clientY, card, opener: ev.currentTarget as HTMLElement })
                      }
                    : undefined
                }
              />
              {!abilities && (
                <span className="ask-name">
                  {card.name}
                  {count > 1 && <small>{count} here</small>}
                </span>
              )}
              {abilities && (
                <button
                  className="small order-btn"
                  aria-haspopup="menu"
                  aria-expanded={menu?.card === card}
                  aria-label={`Order ${card.source?.name ?? card.name} automatically`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    setMenu(menu?.card === card ? null : { x: r.left, y: r.bottom + 4, card, opener: e.currentTarget })
                  }}
                >
                  Order
                </button>
              )}
              {abilities && count > 1 && (
                <div className="pick-many" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="number"
                    min={1}
                    max={count}
                    value={many[card.id] ?? Math.min(count, 5)}
                    aria-label={`How many of these ${count} abilities`}
                    onChange={(e) => setMany({ ...many, [card.id]: Math.max(1, Math.min(count, Number(e.target.value) || 1)) })}
                  />
                  <button className="small" onClick={() => void pickMany(ids.slice(0, many[card.id] ?? Math.min(count, 5)))}>
                    Choose
                  </button>
                  <button className="small primary" title="Choose every one of them" onClick={() => void pickMany(ids)}>
                    All {count}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {shown.length < all.length && (
        <button className="ask-rest" onClick={() => setRest(true)} data-testid="ask-rest">
          See the other {all.length - shown.length === 1 ? 'card' : `${all.length - shown.length} cards`}
        </button>
      )}
      {prints.length > 1 && (
        <div className="ask-prints" role="group" aria-label="Printing" data-testid="ask-prints">
          {prints.map((c) => (
            <CardTile key={c.id} card={c} width={44} className={c.id === picked ? 'on' : ''} onClick={() => setPicked(c.id)} />
          ))}
        </div>
      )}
      {abilities && <p className="muted hint">{cards.length} abilities, identical ones are grouped. Use Order{TOUCH ? '' : ', or right-click one,'} to order it automatically.</p>}
      {menu && (
        <div ref={menuRef} className="context-menu" style={{ left: menu.x, top: menu.y }} role="menu" aria-label="Automatic ordering" onPointerDown={(e) => e.stopPropagation()} onKeyDown={menuKeys} data-testid="order-menu">
          <button role="menuitem" tabIndex={-1} onClick={() => void run(menu.card, 'first')}>
            Always put this ability first
          </button>
          <button role="menuitem" tabIndex={-1} onClick={() => void run(menu.card, 'last')}>
            Always put this ability last
          </button>
          {menu.card.abilityRule && (
            <>
              <button role="menuitem" tabIndex={-1} onClick={() => void run(menu.card, 'nameFirst')}>
                Always put abilities with this text first
              </button>
              <button role="menuitem" tabIndex={-1} onClick={() => void run(menu.card, 'nameLast')}>
                Always put abilities with this text last
              </button>
            </>
          )}
          <button role="menuitem" tabIndex={-1} className="sep" onClick={() => void run(menu.card, 'reset')}>
            Reset all automatic ordering
          </button>
        </div>
      )}
    </AskPanel>
  )
}

const sourceName = (c: Card) => c.source?.name ?? c.name
/** an ability's text, with the name of its card where the engine writes {this} */
const ruleText = (c: Card) => c.rules.join(' ').replace(/\{this\}/g, sourceName(c))

/** Two to four different triggers of yours: press them in the order they should happen, the last one places itself. */
function OrderDialog({ groups, onOrder, onSteps }: { groups: { card: Card }[]; onOrder: (ids: string[]) => void; onSteps: () => void }) {
  const sheet = useContext(AskSheet)
  const [order, setOrder] = useState<number[]>([])
  const press = (i: number) => {
    const next = order.includes(i) ? order.filter((o) => o !== i) : [...order, i]
    // all but one placed: what is left goes last
    setOrder(!order.includes(i) && next.length === groups.length - 1 ? [...next, groups.findIndex((_, k) => !next.includes(k))] : next)
  }
  const done = order.length === groups.length
  return (
    <AskPanel
      card={null}
      title="Which happens first?"
      question="Press them in order"
      testId="card-list-dialog"
      footer={
        <>
          {/* what goes on the stack last happens first */}
          <button className="ask-go" disabled={!done} onClick={() => onOrder([...order].reverse().map((i) => groups[i].card.id))} data-testid="ask-go">
            Put on the stack
          </button>
          {order.length > 0 && (
            <button className="ask-no" onClick={() => setOrder([])}>
              Start over
            </button>
          )}
          <button className="ask-more" onClick={onSteps} data-testid="order-steps">
            One by one
          </button>
        </>
      }
    >
      <ul className={`choice-list ask-rows ask-order ${sheet ? '' : 'pics'}`} data-testid="order-first">
        {groups.map((g, i) => (
          <li key={g.card.id}>
            <button aria-pressed={order.includes(i)} onClick={() => press(i)}>
              {order.includes(i) && <i>{order.indexOf(i) + 1}</i>}
              {!sheet && (
                <span className="ask-art">
                  <CardImage card={g.card.source ?? g.card} size="art_crop" />
                </span>
              )}
              <span>
                <b>{sourceName(g.card)}</b>
                <small>
                  <Rich html={ruleText(g.card)} />
                </small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </AskPanel>
  )
}

/** the engine's own Cancel entry in a list of modes */
const CANCEL_ID = '0125bd0c-5610-4eba-bc80-fc6d0a7b9de6'
/** and its Done, there once enough are chosen */
const DONE_ID = '33e72ad6-17ae-4bfb-a097-6e7aa06b49e9'

/** The modes the engine left out of this question and why, which the gateway puts in its options. */
function leftOutModes(event: GameEvent): { text: string; reason: string }[] {
  try {
    return JSON.parse(event.options?.leftOutModes ?? '[]') as { text: string; reason: string }[]
  } catch {
    return []
  }
}

/** a row to tick: the box says whether it is in, the number key beside it does the same press */
function Row({ on, children, onClick, extra }: { on: boolean; children: ReactNode; onClick: () => void; extra?: ReactNode }) {
  return (
    <button role="checkbox" aria-checked={on} onClick={onClick}>
      <i aria-hidden>{on ? '✓' : ''}</i>
      <span>{children}</span>
      {extra && <em>{extra}</em>}
    </button>
  )
}

const NO_MARKS: AskMark[] = []

function AbilityDialog({ event }: { event: GameEvent }) {
  const answerUuid = useStore((s) => s.answerUuid)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const abilities = (event.abilities ?? []).filter((a) => a.id !== CANCEL_ID)
  const cancel = event.abilities?.some((a) => a.id === CANCEL_ID)
  const leftOut = leftOutModes(event)
  const { card, question, game } = useAsked(event)
  const modes = abilities.filter((a) => a.id !== DONE_ID)
  // several modes are ticked here and sent together. One that may be chosen again cannot be ticked twice, so those are
  // still picked one press at a time, as the engine asks
  const count = modeCount(event.message ?? '')
  const again = card?.rules.some((r) => /same mode more than once/i.test(r))
  const many = count && !again && modes.length > 1 ? count : null
  const most = many ? Math.min(many.most, modes.length) : 0
  const [picked, setPicked] = useState<string[]>([])
  const [near, setNear] = useState<string | null>(null)
  // what the ticked modes, or the one pointed at, would do to the table
  const seen = many ? picked.join() : near
  const marks = useMemo(
    () => (!game || !seen ? NO_MARKS : modes.filter((a) => seen.includes(a.id)).flatMap((a) => preview(plain(a.text), game))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seen, game],
  )
  useAskMarks(marks)
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : most === 1 ? [id] : picked.length < most ? [...picked, id] : picked)
  const enough = !!many && picked.length >= Math.max(1, many.least)
  const missing = many ? Math.max(1, many.least) - picked.length : 0
  const back = () => void (cancel ? answerUuid(CANCEL_ID) : answerBoolean(false))
  const text = (html: string) => <Rich html={html.replace(/^(\s*(?:<[^>]*>)*\s*)\d+\.\s/, '$1')} />
  return (
    <AskPanel
      card={card}
      title={question}
      question={question}
      testId="ability-dialog"
      low={/choose mode/i.test(event.message ?? '')}
      footer={
        <>
          {many && (
            <button className="ask-go" disabled={!enough} data-testid="ask-go" onClick={() => void sendAll([...picked, ...(picked.length < many.most ? [DONE_ID] : [])], (e, id) => !!e.abilities?.some((a) => a.id === id))}>
              {enough ? (picked.length === 1 ? 'Choose this one' : `Choose these ${picked.length}`) : `Choose ${missing === 1 && picked.length ? 'one more' : missing}`}
            </button>
          )}
          {/* as the original: false backs out of playing the card (a spell cast for free falls back to its main half) */}
          <button className="ask-no" onClick={back} data-testid="ability-cancel">
            Cancel
          </button>
          {many && most > 1 && (
            <span className="ask-count">
              {Array.from({ length: most }, (_, i) => (
                <i key={i} className={i < picked.length ? 'on' : ''} />
              ))}
              {picked.length} of {most} picked
            </span>
          )}
        </>
      }
    >
      <ul className={`choice-list ask-rows ${many ? 'ticks' : ''}`} onPointerLeave={() => setNear(null)}>
        {(many ? modes : abilities).map((a) => (
          <li key={a.id} onPointerEnter={() => setNear(a.id)} onFocus={() => setNear(a.id)}>
            {many ? (
              <Row on={picked.includes(a.id)} onClick={() => toggle(a.id)}>
                {text(a.text)}
              </Row>
            ) : (
              <button onClick={() => void answerUuid(a.id)}>{text(a.text)}</button>
            )}
          </li>
        ))}
        {/* the engine only offers what can be chosen: the rest stays in sight, with the reason */}
        {leftOut.map((m) => (
          <li key={m.text} className="left-out" data-testid="left-out">
            {text(m.text)}
            <em>{m.reason}</em>
          </li>
        ))}
      </ul>
    </AskPanel>
  )
}

/** The creature types of the deck I play, with how many cards have each and one of them for its picture. */
function useDeckTypes(wanted: boolean) {
  const rpc = useStore((s) => s.rpc)
  const gameId = useStore((s) => s.game?.gameId)
  const [types, setTypes] = useState<{ type: string; count: number; card: Card }[]>([])
  useEffect(() => {
    if (!wanted) return
    let alive = true
    rpc<{ main: Card[]; sideboard: Card[] }>('myDeck', { gameId }).then(
      (deck) => {
        const by = new Map<string, { type: string; count: number; card: Card }>()
        for (const card of deck.main)
          if (card.types.includes('Creature'))
            for (const type of card.subtypes) {
              const t = by.get(type) ?? { type, count: 0, card }
              t.count++
              by.set(type, t)
            }
        if (alive) setTypes([...by.values()].sort((a, b) => b.count - a.count))
      },
      () => {}, // without the deck the list is the plain one
    )
    return () => void (alive = false)
  }, [wanted, rpc, gameId])
  return types
}

const COLORS: Record<string, string> = { White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G' }

function ChoiceDialog({ event }: { event: GameEvent }) {
  const answerString = useStore((s) => s.answerString)
  const [filter, setFilter] = useState('')
  const choice = event.choice!
  const { card, question, game } = useAsked(event)
  const entries = useMemo(() => choiceLabels(choice.options, card?.name), [choice.options, card?.name])
  const long = entries.length > 10
  const byType = long && /creature type/i.test(plain(choice.message || event.message || ''))
  const mine = useDeckTypes(byType).filter((t) => choice.options[t.type] !== undefined)
  const [near, setNear] = useState<string | null>(null)
  const marks = useMemo(
    () => (!byType || !near || !game ? NO_MARKS : game.players.flatMap((p) => p.battlefield).filter((c) => c.subtypes.includes(near) || c.rules.some((r) => /^changeling\b/i.test(plain(r)))).map((c) => ({ id: c.id, ring: true }))),
    [byType, near, game],
  )
  useAskMarks(marks)
  const shown = entries.filter(([, label]) => plain(label).toLowerCase().includes(filter.trim().toLowerCase()))
  // the types of your own deck stand first, so the long list only opens once you look for another one
  const list = mine.length && !filter ? [] : shown
  const colors = entries.length > 1 && entries.every(([, label]) => COLORS[plain(label)])
  return (
    <AskPanel
      card={card}
      title={question}
      question={question}
      testId="choice-dialog"
      low={mine.length > 0}
      // the original answers a cancelled choice with an empty string; a boolean was left over and passed priority
      footer={!choice.required ? <button className="ask-no" onClick={() => void answerString('')}>Cancel</button> : undefined}
    >
      {choice.subMessage && <p className="muted">{promptText(plain(choice.subMessage))}</p>}
      <ul className={`choice-list ask-rows ${colors ? 'ask-colors' : ''}`} onPointerLeave={() => setNear(null)}>
        {!filter &&
          mine.slice(0, 6).map((t) => (
            <li key={t.type} onPointerEnter={() => setNear(t.type)} onFocus={() => setNear(t.type)}>
              <button className="ask-type" onClick={() => void answerString(t.type)}>
                <span className="ask-art">
                  <CardImage card={t.card} size="art_crop" />
                </span>
                <span>{t.type}</span>
                <em>{t.count} in deck</em>
              </button>
            </li>
          ))}
        {!long && list.map(([key, label]) => row(key, label))}
      </ul>
      {long && (
        <>
          <input className="ask-find" type="search" autoFocus={!TOUCH} placeholder={mine.length ? 'Another type' : 'Find…'} aria-label={mine.length ? 'Another type' : 'Find'} value={filter} onChange={(e) => setFilter(e.target.value)} />
          <ul className="choice-list ask-rows">
            {list.map(([key, label]) => row(key, label))}
            {shown.length === 0 && <li className="muted">Nothing matches.</li>}
          </ul>
        </>
      )}
    </AskPanel>
  )
  function row(key: string, label: string) {
    return (
      <li key={key} onPointerEnter={() => setNear(key)} onFocus={() => setNear(key)}>
        <button onClick={() => void answerString(key)}>
          {colors && (
            <span aria-hidden>
              <ManaSymbol symbol={COLORS[plain(label)]} size={46} />
            </span>
          )}
          <span>
            <Rich html={label} />
          </span>
        </button>
      </li>
    )
  }
}

/** a maximum this large means "no limit" (the engine asks X with Integer.MAX_VALUE) */
const OPEN_ENDED = 1_000_000
/** the longest scale a finger can still set to one number */
const SCALE = 60

function AmountDialog({ event, min, max, label }: { event: GameEvent; min: number; max: number; label: string }) {
  const answerInteger = useStore((s) => s.answerInteger)
  // the mana you could pay with: untapped lands and the pool, for an X with no limit
  const mana = useStore((s) => {
    const me = s.game?.state?.players.find((p) => p.you)
    if (!me) return 0
    const pool = me.mana ? me.mana.white + me.mana.blue + me.mana.black + me.mana.red + me.mana.green + me.mana.colorless : 0
    return pool + me.battlefield.filter((c) => c.types.includes('Land') && !c.permanent?.tapped).length
  })
  const { card, question, game } = useAsked(event)
  const [value, setValue] = useState(min)
  const ok = Number.isInteger(value) && value >= min && value <= max
  const open = max >= OPEN_ENDED
  const cost = xCost(card)
  const isX = label === 'X' || /\{X\}/.test(event.message ?? '')
  // the scale ends at what your lands pay for; the number itself may go higher (a land for two mana, a rock)
  const pays = open && isX ? mostX(cost, mana) : null
  const top = pays === null ? max : Math.max(min, pays)
  const scale = top > min && top - min <= SCALE
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.floor(v) || 0))
  const marks = useMemo(() => (isX && game ? xKills(card, value, game) : NO_MARKS), [isX, card, value, game])
  useAskMarks(marks)
  const step = (by: number) => (
    <button className="ask-by" onClick={() => setValue(clamp(value + by))} disabled={clamp(value + by) === value} aria-label={by < 0 ? 'Less' : 'More'}>
      {by < 0 ? '−' : '+'}
    </button>
  )
  return (
    <AskPanel
      card={card}
      title={question}
      question={question}
      testId="amount-dialog"
      low={isX}
      footer={
        <button className="ask-go" disabled={!ok} onClick={() => void answerInteger(value)} data-testid="ask-go">
          {isX ? `${card && game?.stack.includes(card) && !card.source ? 'Cast' : 'Use'} with X = ${value.toLocaleString()}` : `Choose ${value.toLocaleString()}`}
        </button>
      }
    >
      <div className="ask-num">
        <div className="ask-big">
          {step(-1)}
          <input
            type="number"
            inputMode="numeric"
            aria-label={label}
            autoFocus={!TOUCH}
            min={min}
            max={open ? undefined : max}
            value={value}
            style={{ width: `${Math.max(2, String(value).length) + 0.6}ch` }}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setValue(e.target.value === '' ? min : clamp(Number(e.target.value)))}
          />
          {step(1)}
        </div>
        <div>
          <p className="ask-note">
            {isX && card?.rules.some((r) => /deals X damage/i.test(plain(r))) && <b>{value} damage</b>}
            <span>{pays !== null ? (value > pays ? `More than your ${mana} mana pays for` : `Costs ${mostCost(cost, value)} of your ${mana} mana`) : open ? `${min.toLocaleString()} or more` : `${min.toLocaleString()} to ${max.toLocaleString()}`}</span>
          </p>
          {scale && (
            <div className="ask-scale" style={{ '--at': `${((Math.min(value, top) - min) / (top - min)) * 100}%` } as CSSProperties}>
              <input type="range" min={min} max={top} value={Math.min(value, top)} onChange={(e) => setValue(Number(e.target.value))} aria-label={`${label}, on a scale`} />
              <button onClick={() => setValue(min)}>{min}</button>
              <button onClick={() => setValue(top)} data-testid="amount-mana">
                {pays !== null && 'All you can pay: '}
                {top}
              </button>
            </div>
          )}
        </div>
      </div>
    </AskPanel>
  )
}

/** what the whole cost comes to with this X */
const mostCost = (cost: string, x: number) => [...cost.matchAll(/\{([^}]+)\}/g)].reduce((n, [, s]) => n + (s === 'X' ? x : /^\d+$/.test(s) ? Number(s) : 1), 0)

/** Sharing a number out: on the creatures and players themselves where they are in reach, in rows here otherwise. */
function MultiAmountDialog({ event }: { event: GameEvent }) {
  const answerString = useStore((s) => s.answerString)
  const { card, question, line, game } = useAsked(event)
  const rows = useMemo(() => amountRows(event.amountLabels ?? [], game), [event, game])
  const [values, setValues] = useState<number[]>(() => rows.map((r) => r.value))
  const min = event.min ?? 0
  const max = event.max ?? 99
  const total = values.reduce((a, b) => a + b, 0)
  const ok = total >= min && total <= max
  const damage = /damage/i.test(plain([event.message, event.options?.title, event.options?.header].join(' ')))
  const set = (i: number, v: number) => setValues((all) => all.map((x, j) => (j === i ? Math.min(rows[i].max, Math.max(rows[i].min, v)) : x)))
  const dies = (i: number) => damage && values[i] >= rows[i].lethal
  const reach = useReach(rows.map((r) => r.id ?? '').join(' '))
  // a sheet has its own buttons, a finger wide: a second set would only cover the cards and faces
  const sheet = useContext(AskSheet)
  const marks = useMemo<AskMark[]>(
    () =>
      sheet ? NO_MARKS : rows.flatMap((r, i) =>
        r.id && reach.has(r.id) ? [{ id: r.id, name: r.name, value: values[i], kill: dies(i), less: () => set(i, values[i] - 1), more: total < max && values[i] < r.max ? () => set(i, values[i] + 1) : undefined }] : [],
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, values, sheet, [...reach].join()],
  )
  useAskMarks(marks)
  const left = max - total
  // the action bar has no rows: the window opens when one of them cannot be pressed on the table, for longer than a glide
  const all = rows.every((r) => r.id && reach.has(r.id))
  const [bar, setBar] = useState(all)
  useEffect(() => {
    if (all) return
    const t = setTimeout(() => setBar(false), 900)
    return () => clearTimeout(t)
  }, [all])
  const spare = min !== max && ok && left > 0 ? (/trample/i.test(event.options?.header ?? event.message ?? '') ? `${left} tramples through` : `${left} may stay unplaced`) : null
  return (
    <AskPanel
      card={card}
      title={question}
      question={question}
      testId="multi-amount-dialog"
      bar={bar ? { line, under: total < min ? `${min - total} left to place` : (spare ?? 'All placed') } : undefined}
      footer={
        <>
          <button className="ask-go" disabled={!ok} onClick={() => void answerString(amountAnswer(values))} data-testid="ask-go">
            {total < min && !bar ? `${min - total} left to place` : total > max ? `${total - max} too many` : damage ? 'Deal the damage' : 'Done'}
          </button>
          {values.some((v, i) => v > rows[i].min) && (
            <button className="ask-no" onClick={() => setValues(rows.map((r) => r.min))}>
              Clear
            </button>
          )}
        </>
      }
    >
      <div className="ask-tally">
        {rows.map((r, i) => (
          <div key={i} className={dies(i) ? 'kill' : ''}>
            {/* a mana split labels each colour "R - from 0 to 4 - default 0": show the symbol */}
            <span>{/^[WUBRGC]$/.test(r.name) ? <ManaSymbol symbol={r.name} size={22} /> : <WithSymbols text={r.name} />}</span>
            {dies(i) && <em>{r.lethal === Infinity ? '' : game?.players.some((p) => p.id === r.id) ? 'loses' : 'dies'}</em>}
            <button className="ask-by" onClick={() => set(i, values[i] - 1)} disabled={values[i] <= r.min} aria-label={`Less: ${r.name}`}>
              −
            </button>
            <input type="number" inputMode="numeric" min={r.min} max={r.max} value={values[i]} aria-label={r.name} onFocus={(e) => e.target.select()} onChange={(e) => set(i, Number(e.target.value) || 0)} />
            <button className="ask-by" onClick={() => set(i, values[i] + 1)} disabled={total >= max || values[i] >= r.max} aria-label={`More: ${r.name}`}>
              +
            </button>
          </div>
        ))}
      </div>
      {spare && <p className="muted">{spare}</p>}
    </AskPanel>
  )
}

/** Yes or no, in the words of the engine's buttons. */
function YesNoDialog({ event }: { event: GameEvent }) {
  const answerBoolean = useStore((s) => s.answerBoolean)
  const { card, question, line, text, game } = useAsked(event)
  const says = yesNo(plain(text), card?.rules ?? [])
  const yes = event.options?.['UI.left.btn.text'] ?? says.yes ?? 'Yes'
  const no = event.options?.['UI.right.btn.text'] ?? says.no ?? 'No'
  const act = useStore((s) => s.playerAction)
  // the engine keeps these answers for the rest of the game, under the ability that asks or under the bare question
  const words = event.options?.autoAnswerMessage
  const asker = event.options?.originalId
  const always = async (answer: boolean, thisOne: boolean) => {
    await act(`REQUEST_AUTO_ANSWER_${thisOne ? 'ID' : 'TEXT'}_${answer ? 'YES' : 'NO'}`, thisOne ? `${asker}#${words}` : String(words), true)
    await answerBoolean(answer)
  }
  // a spell that asks about another one (Mana Leak): both in view
  const under = game?.stack.find((c) => card !== c && card?.targets?.includes(c.id)) ?? null
  return (
    <AskPanel
      card={card}
      under={under}
      title={question}
      question={question}
      testId="ask-dialog"
      // longer than two lines of the action bar: a window
      bar={plain(text).length < 90 ? { line, under: says.or } : undefined}
      footer={
        <>
          <button className="ask-go" onClick={() => void answerBoolean(true)} data-testid="ask-left">
            <WithSymbols text={yes} />
          </button>
          <button className="ask-no" onClick={() => void answerBoolean(false)} data-testid="ask-right">
            <WithSymbols text={no} />
          </button>
          {words && !/mulligan/i.test(plain(text)) && (
            <MenuButton className="ask-always" label="Always give the same answer" testId="ask-always" face="Always ▾">
              {(close) => (
                <>
                  {[...(asker ? [true] : []), false].map((thisOne) => (
                    <Fragment key={String(thisOne)}>
                      <div className="menu-sep">{thisOne ? 'Every time this ability asks' : 'Whatever card asks this'}</div>
                      {[true, false].map((answer) => (
                        <button key={String(answer)} role="menuitem" onClick={() => (close(), void always(answer, thisOne))} data-testid={`always-${answer ? 'yes' : 'no'}-${thisOne ? 'this' : 'any'}`}>
                          Always “<WithSymbols text={answer ? yes : no} />”
                        </button>
                      ))}
                    </Fragment>
                  ))}
                  <p className="menu-note">Until this game ends. Forget it in Settings, Game.</p>
                </>
              )}
            </MenuButton>
          )}
        </>
      }
    />
  )
}

function PileDialog({ event }: { event: GameEvent }) {
  const answerBoolean = useStore((s) => s.answerBoolean)
  const { card, question } = useAsked(event)
  const [picked, setPicked] = useState<1 | 2 | null>(null)
  const pile = (n: 1 | 2, cards: Card[] = []) => (
    <button aria-pressed={picked === n} onClick={() => setPicked(n)}>
      <span className="ask-pile">
        {cards.map((c) => (
          <CardTile key={c.id} card={c} width={cards.length > 4 ? 70 : 104} />
        ))}
      </span>
      Pile {n}, {cards.length === 1 ? '1 card' : `${cards.length} cards`}
    </button>
  )
  return (
    <AskPanel
      card={card}
      title={question}
      question={question}
      testId="pile-dialog"
      footer={
        <button className="ask-go" disabled={!picked} onClick={() => void answerBoolean(picked === 1)} data-testid="ask-go">
          {picked ? `Take pile ${picked}` : 'Pick a pile'}
        </button>
      }
    >
      <div className="ask-piles">
        {pile(1, event.cards)}
        {pile(2, event.cards2)}
      </div>
    </AskPanel>
  )
}

/** how long Draw game stays unavailable after the loop question appears, so a key or click meant for something else can't end the game */
const LOOP_WAIT_S = 5

/**
 * The engine's "Draw game because of infinite looping?" as a dialog, not two buttons in the prompt bar where Space was
 * pressed a moment ago. No comes first and works at once; Draw game waits a few seconds. Neither has a key: a press
 * meant for the chain must not answer it, least of all with a draw.
 */
function LoopDialog({ event }: { event: GameEvent }) {
  const answerBoolean = useStore((s) => s.answerBoolean)
  const [left, setLeft] = useState(LOOP_WAIT_S)
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return (
    <AskPanel
      card={null}
      title="Possible infinite loop"
      question={<Rich html={promptText(event.message ?? '')} />}
      testId="loop-dialog"
      footer={
        <>
          <button className="ask-go" data-nokey onClick={() => void answerBoolean(false)} data-testid="loop-no">
            No, keep playing
          </button>
          <button className="ask-no danger" data-nokey disabled={left > 0} onClick={() => void answerBoolean(true)} data-testid="loop-draw">
            {left > 0 ? `Draw game (${left})` : 'Draw game'}
          </button>
        </>
      }
    >
      <p>The same abilities have resolved many times in a row. Draw game ends the game as a draw for everyone. No keeps playing.</p>
    </AskPanel>
  )
}
