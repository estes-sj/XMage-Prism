import { TOUCH } from '../../lib/touch'
import { promptText } from '../../lib/plainWords'
import { useEffect, useMemo, useRef, useState } from 'react'
import { fitInView } from '../../lib/fitInView'
import { createPortal } from 'react-dom'
import type { Card, GameEvent, Prompt } from '../../protocol/messages'
import { motionOn } from '../../lib/fx/useFx'
import { amountAnswer, parseAmountLabel } from '../../lib/amounts'
import { ManaSymbol, plain, Rich } from '../../lib/richText'
import { useStore } from '../../state/store'
import { CardTile } from '../CardTile'
import { TYPE_ORDER } from '../../lib/deckModel'
import { COMPARE } from './Hand'
import { chosenTargets, possibleTargets, wantedFirst } from './interaction'
import { Modal } from './Modal'
import { isLoopQuestion } from '../../lib/chain'
import { useSettings, type HandSort } from '../../lib/useSettings'
import { FloatingWindow } from './ZoneViewer'

/**
 * The prompts that need more room than the bar: lists of cards, choices, numbers and piles. After an answer the dimmed
 * backdrop fades out instead of vanishing, so the next question of a chain appears over it without a blink.
 */
export function PromptDialogs() {
  const prompt = useStore((s) => s.game?.prompt)
  const dialog = prompt ? promptDialog(prompt) : null
  const open = dialog !== null
  const [hold, setHold] = useState(false)
  const had = useRef(false)
  useEffect(() => {
    if (open) {
      had.current = true
      return
    }
    if (!had.current || !motionOn()) return
    had.current = false
    setHold(true)
    const timer = setTimeout(() => setHold(false), 600)
    return () => clearTimeout(timer)
  }, [open])
  if (dialog) return dialog
  return hold ? createPortal(<div className="modal-backdrop prompt-hold" aria-hidden="true" />, document.body) : null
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
      return <AmountDialog event={e} min={0} max={99} label="X" />
    case 'GAME_GET_MULTI_AMOUNT':
      return <MultiAmountDialog event={e} />
    case 'GAME_CHOOSE_PILE':
      return <PileDialog event={e} />
    case 'GAME_ASK':
      return isLoopQuestion(prompt) ? <LoopDialog event={e} /> : null
    default:
      return null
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
  const cards = event.cards ?? []
  // a card list comes with an empty target set; the engine names the cards that may be picked in its options, and
  // without those (ordering triggers) every card is a choice
  const possible = possibleTargets({ event })
  const selectable = event.targets && event.targets.length > 0 ? new Set(event.targets) : possible.length > 0 ? new Set(possible) : null
  // abilities the engine shows as cards (triggers waiting to be ordered) have no set, real cards always do
  const abilities = cards.some((c) => c.ability || !!c.source || !c.setCode)
  const optional = event.flag === false
  const chosen = chosenTargets({ event })
  // identical abilities (forty "whenever a Zombie enters" triggers) are one tile with a count, any of them is a valid answer
  const groups = useMemo(() => {
    if (!abilities) return cards.map((card) => ({ card, count: 1, ids: [card.id] }))
    const byText = new Map<string, { card: Card; count: number; ids: string[] }>()
    for (const card of cards) {
      const key = `${card.source?.name ?? card.name}|${card.rules.join('|')}`
      const group = byText.get(key)
      if (group) {
        group.count++
        group.ids.push(card.id)
      } else byText.set(key, { card, count: 1, ids: [card.id] })
    }
    return [...byText.values()]
  }, [cards, abilities])

  /** Choose several identical abilities in a row, waiting for the engine to ask again between answers. */
  const pickMany = async (ids: string[]) => {
    for (const id of ids) {
      const before = useStore.getState().game?.prompt
      // the engine may place the last ones by itself and ask something else already
      if (!before?.event.cards?.some((c) => c.id === id)) return
      await answerUuid(id)
      for (let i = 0; i < 100; i++) {
        const now = useStore.getState().game?.prompt
        if (now && now !== before) break
        await new Promise((r) => setTimeout(r, 30))
      }
    }
  }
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
  const shown = abilities ? found : wantedFirst(sorted, selectable, event.message ?? '')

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
  const sourceName = (c: Card) => c.source?.name ?? c.name
  // two to four different triggers of yours: one press puts them all in order
  const ordering = abilities && !optional && groups.length > 1 && groups.length < 5 && /triggered abilit/i.test(event.message ?? '')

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

  // a window like the graveyard's, not a dialog: the table, the hand and the zones stay in sight and can be looked at
  return (
    <FloatingWindow
      title={<Rich html={promptText(event.message ?? 'Choose')} />}
      raised
      place="card-list-dialog"
      testId="card-list-dialog"
      ask={event}
      footer={
        <>
          {abilities && <span className="muted hint">{cards.length} abilities, identical ones are grouped. Use Order{TOUCH ? '' : ', or right-click one,'} to order it automatically.</span>}
          {optional && (
            <>
              {/* false, as the original sends: a true was left over and passed priority once the list closed */}
              <button className="primary" onClick={() => void answerBoolean(false)}>
                Done
              </button>
              <button onClick={() => void answerBoolean(false)}>Cancel</button>
            </>
          )}
        </>
      }
    >
      {long && (
        <div className="row wrap card-list-tools">
          <input className="card-list-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={`Find among ${cards.length} cards…`} aria-label="Find a card in this list" data-testid="card-list-find" />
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
      {ordering && (
        <div className="order-first" data-testid="order-first">
          <h3>Which happens first?</h3>
          <ul className="choice-list">
            {groups.map((g) => (
              <li key={g.card.id}>
                {/* what goes on the stack last happens first: the others go on before it */}
                <button onClick={() => void pickMany([...groups.filter((o) => o !== g).reverse().flatMap((o) => o.ids), ...g.ids])}>
                  <b>
                    {sourceName(g.card)}
                    {g.count > 1 && `, ${g.count} times`}
                  </b>
                  <small>{groups.length === 2 ? `Then ${sourceName(groups.find((o) => o !== g)!.card)}.` : 'Then the others, in this order.'}</small>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted">Or place them one by one below. The one you pick first goes under the rest and happens last.</p>
        </div>
      )}
      <div className="card-grid" data-count={cards.length}>
        {text && shown.length === 0 && <span className="muted">No card matches “{find}”.</span>}
        {shown.map(({ card, count, ids }) => {
          const ok = !selectable || selectable.has(card.id)
          return (
            <div key={card.id} className={`grid-card ${ok ? '' : 'disabled'}`}>
              <CardTile
                card={card}
                width={abilities ? 210 : 150}
                stacked={count}
                highlight={chosen.includes(card.id) ? 'select' : ok ? (abilities ? 'select' : 'target') : null}
                onClick={ok ? () => void answerUuid(card.id) : undefined}
                onContextMenu={
                  abilities
                    ? (ev) => {
                        ev.preventDefault()
                        setMenu({ x: ev.clientX, y: ev.clientY, card, opener: ev.currentTarget as HTMLElement })
                      }
                    : undefined
                }
              />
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
    </FloatingWindow>
  )
}

/** the engine's own Cancel entry in a list of modes */
const CANCEL_ID = '0125bd0c-5610-4eba-bc80-fc6d0a7b9de6'

/** The modes the engine left out of this question and why, which the gateway puts in its options. */
function leftOutModes(event: GameEvent): { text: string; reason: string }[] {
  try {
    return JSON.parse(event.options?.leftOutModes ?? '[]') as { text: string; reason: string }[]
  } catch {
    return []
  }
}

function AbilityDialog({ event }: { event: GameEvent }) {
  const answerUuid = useStore((s) => s.answerUuid)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const abilities = event.abilities ?? []
  const leftOut = leftOutModes(event)
  const choice = (a: (typeof abilities)[number]) => (
    <li key={a.id}>
      <button onClick={() => void answerUuid(a.id)}>
        <Rich html={a.text} />
      </button>
    </li>
  )
  return (
    <Modal
      title={<Rich html={promptText(event.message ?? 'Choose an ability')} />}
      testId="ability-dialog"
      // as the original: false backs out of playing the card (a spell cast for free falls back to its main half)
      footer={abilities.some((a) => a.id === CANCEL_ID) ? undefined : <button onClick={() => void answerBoolean(false)} data-testid="ability-cancel">Cancel</button>}
    >
      <ul className="choice-list">
        {abilities.filter((a) => a.id !== CANCEL_ID).map(choice)}
        {/* the engine only offers what can be chosen: the rest stays in sight, with the reason */}
        {leftOut.map((m) => (
          <li key={m.text} className="left-out" data-testid="left-out">
            <Rich html={m.text} />
            <em>{m.reason}</em>
          </li>
        ))}
        {abilities.filter((a) => a.id === CANCEL_ID).map(choice)}
      </ul>
    </Modal>
  )
}

function ChoiceDialog({ event }: { event: GameEvent }) {
  const answerString = useStore((s) => s.answerString)
  const [filter, setFilter] = useState('')
  const choice = event.choice!
  const entries = useMemo(() => Object.entries(choice.options), [choice.options])
  const shown = entries.filter(([, label]) => plain(label).toLowerCase().includes(filter.toLowerCase()))
  return (
    <Modal
      title={<Rich html={choice.message || event.message || 'Choose'} />}
      testId="choice-dialog"
      // the original answers a cancelled choice with an empty string; a boolean was left over and passed priority
      footer={!choice.required ? <button onClick={() => void answerString('')}>Cancel</button> : undefined}
    >
      {choice.subMessage && <p className="muted">{plain(choice.subMessage)}</p>}
      {entries.length > 10 && <input autoFocus placeholder="Filter…" value={filter} onChange={(e) => setFilter(e.target.value)} />}
      <ul className="choice-list">
        {shown.map(([key, label]) => (
          <li key={key}>
            <button onClick={() => void answerString(key)}>
              <Rich html={label} />
            </button>
          </li>
        ))}
        {shown.length === 0 && <li className="muted">Nothing matches.</li>}
      </ul>
    </Modal>
  )
}

/** a maximum this large means "no limit" (the engine asks X with Integer.MAX_VALUE) */
const OPEN_ENDED = 1_000_000
const QUICK = [1, 2, 3, 5, 10]

function AmountDialog({ event, min, max, label }: { event: GameEvent; min: number; max: number; label: string }) {
  const answerInteger = useStore((s) => s.answerInteger)
  // the mana you could pay with: untapped lands and the pool, for an X with no limit
  const mana = useStore((s) => {
    const me = s.game?.state?.players.find((p) => p.you)
    if (!me) return 0
    const pool = me.mana ? me.mana.white + me.mana.blue + me.mana.black + me.mana.red + me.mana.green + me.mana.colorless : 0
    return pool + me.battlefield.filter((c) => c.types.includes('Land') && !c.permanent?.tapped).length
  })
  const [value, setValue] = useState(min)
  const ok = Number.isInteger(value) && value >= min && value <= max
  const open = max >= OPEN_ENDED
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.floor(v) || 0))
  return (
    <Modal
      title={<Rich html={promptText(event.message ?? label)} />}
      testId="amount-dialog"
      footer={
        <button className="primary" disabled={!ok} onClick={() => void answerInteger(value)}>
          OK
        </button>
      }
    >
      <div className="stepper">
        <button onClick={() => setValue(clamp(value - 1))} aria-label="Less">
          −
        </button>
        <input
          type="number"
          autoFocus
          min={min}
          max={open ? undefined : max}
          value={value}
          style={{ width: `${Math.max(4, String(value).length + 2)}ch` }}
          onChange={(e) => setValue(e.target.value === '' ? min : clamp(Number(e.target.value)))}
          onKeyDown={(e) => e.key === 'Enter' && ok && void answerInteger(value)}
        />
        <button onClick={() => setValue(clamp(value + 1))} aria-label="More">
          +
        </button>
      </div>
      {open && (
        <div className="amount-quick" data-testid="amount-quick">
          {QUICK.filter((q) => q >= min).map((q) => (
            <button key={q} className={`small ${value === q ? 'on' : ''}`} onClick={() => setValue(q)}>
              {q}
            </button>
          ))}
          {mana > 0 && (
            <button className={`small ${value === mana ? 'on' : ''}`} title="Your untapped lands and the mana in your pool. A land that makes more than one mana counts once." onClick={() => setValue(clamp(mana))} data-testid="amount-mana">
              Your mana: {mana}
            </button>
          )}
        </div>
      )}
      <p className="muted">{open ? `${label}, ${min.toLocaleString()} or more` : `${label}, from ${min.toLocaleString()} to ${max.toLocaleString()}`}</p>
    </Modal>
  )
}

function MultiAmountDialog({ event }: { event: GameEvent }) {
  const answerString = useStore((s) => s.answerString)
  const labels = event.amountLabels ?? []
  const limits = labels.map(parseAmountLabel)
  const [values, setValues] = useState<number[]>(() => limits.map((l) => l.value))
  const min = event.min ?? 0
  const max = event.max ?? 99
  const total = values.reduce((a, b) => a + b, 0)
  const ok = total >= min && total <= max
  return (
    <Modal
      title={<Rich html={promptText(event.message ?? 'Distribute')} />}
      testId="multi-amount-dialog"
      footer={
        <button className="primary" disabled={!ok} onClick={() => void answerString(amountAnswer(values))}>
          OK
        </button>
      }
    >
      {labels.map((l, i) => (
        <label key={i} className="row-field">
          <span>
            {/* a mana split labels each colour "R - from 0 to 4 - default 0": show the symbol, the field keeps the limits */}
            {/^[WUBRGC] - from/.test(plain(l)) ? <ManaSymbol symbol={plain(l)[0]} size={22} /> : <Rich html={l} />}
          </span>
          <input
            type="number"
            min={limits[i].min}
            max={limits[i].max}
            value={values[i]}
            onChange={(e) => setValues(values.map((v, j) => (j === i ? Math.min(limits[i].max, Math.max(limits[i].min, Number(e.target.value) || 0)) : v)))}
          />
        </label>
      ))}
      <p className={ok ? 'muted' : 'bad'}>
        Total {total}, needs {min} to {max}
      </p>
    </Modal>
  )
}

function PileDialog({ event }: { event: GameEvent }) {
  const answerBoolean = useStore((s) => s.answerBoolean)
  const pile = (cards: Card[] | undefined) => (
    <div className="card-grid small">
      {(cards ?? []).map((c) => (
        <div key={c.id} className="grid-card">
          <CardTile card={c} width={120} />
        </div>
      ))}
    </div>
  )
  return (
    <Modal title={<Rich html={promptText(event.message ?? 'Choose a pile')} />} wide testId="pile-dialog">
      <div className="pile-choice">
        <section>
          <h3>Pile 1</h3>
          {pile(event.cards)}
          <button className="primary" onClick={() => void answerBoolean(true)}>
            Take pile 1
          </button>
        </section>
        <section>
          <h3>Pile 2</h3>
          {pile(event.cards2)}
          <button className="primary" onClick={() => void answerBoolean(false)}>
            Take pile 2
          </button>
        </section>
      </div>
    </Modal>
  )
}

/** how long Draw game stays unavailable after the loop question appears, so a key or click meant for something else can't end the game */
const LOOP_WAIT_S = 5

/**
 * The engine's "Draw game because of infinite looping?" as a dialog, not two buttons in the prompt bar where Space was
 * pressed a moment ago. No comes first and works at once; Draw game waits a few seconds. The dialog takes the keyboard
 * focus itself, not a button, so Space and Enter do nothing here.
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
    <Modal
      title="Possible infinite loop"
      testId="loop-dialog"
      footer={
        <>
          <button onClick={() => void answerBoolean(false)} data-testid="loop-no">
            No, keep playing
          </button>
          <button className="danger" disabled={left > 0} onClick={() => void answerBoolean(true)} data-testid="loop-draw">
            {left > 0 ? `Draw game (${left})` : 'Draw game'}
          </button>
        </>
      }
    >
      <p>
        <b>
          <Rich html={promptText(event.message ?? '')} />
        </b>
      </p>
      <p>The same abilities have resolved many times in a row. Draw game ends the game as a draw for everyone. No keeps playing.</p>
    </Modal>
  )
}
