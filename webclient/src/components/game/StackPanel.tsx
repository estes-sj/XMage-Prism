import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useFlip } from '../../lib/useFlip'
import { useGrow } from '../../lib/useGrow'
import { useHover } from '../../lib/hover'
import type { Card } from '../../protocol/messages'
import { RulesLine } from '../../lib/richText'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'
import { useFx } from '../../lib/fx/useFx'
import { useSeatAvatar, useSeatColor } from '../../lib/seats'
import { stackKind, stackOwner } from '../../lib/stackOwner'
import { useAsking } from '../../lib/seatLook'
import { useUi } from '../../lib/useUi'
import { cardInteraction } from './interaction'
import { cardAt, cardEl } from './fx/where'

interface Target {
  id: string
  name: string
  color: string
}

interface ItemProps {
  card: Card
  /** where in the stack, 1 resolves next */
  at: number
  owner: string
  color: string
  face: string | null
  targets: Target[]
  onShow?: () => void
  /** set when the pending prompt lets you pick this entry, like Strionic Resonator's target */
  pick: { highlight: Highlight; onClick: () => void } | null
}

/** Shows where a target is, only to you: the rings of a card pointed at. In Focus and on a phone its board comes to the front first. */
function showTarget(id: string) {
  const { game, username } = useStore.getState()
  if (!game?.state) return
  // the large picture of the spell would lie over the board
  useHover.getState().setHover(null)
  const owner = game.state.players.find((p) => !p.you && p.battlefield.some((c) => c.id === id))
  if (owner && !cardAt(id)) useUi.getState().setFocusPick({ id: owner.id, turn: game.state.turn })
  cardEl(id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  useStore.setState({ game: { ...game, pointed: { key: Date.now(), id, name: username } } })
}

/** The name of a target: press it to see where it is. */
const TargetName = ({ target, onShow }: { target: Target; onShow?: () => void }) => (
  <button
    className="stack-target"
    style={{ '--seat': target.color } as CSSProperties}
    title={`Show ${target.name}`}
    data-testid="stack-target"
    onClick={(e) => {
      e.stopPropagation()
      onShow?.()
      showTarget(target.id)
    }}
  >
    {target.name}
  </button>
)

/** One entry: the one that resolves next large with its text, the others as a row. Pointing at one lights its arrows. */
const Item = memo(function Item({ card, at, owner, color, face, targets, onShow, pick }: ItemProps) {
  const first = at === 1
  const name = card.source?.name ?? (card.name || 'Ability')
  // abilities show the rule that is on the stack, spells their text
  const text = (card.rules[0] ?? '').replace(/\{this\}/g, name)
  const hover = (on: boolean) => useUi.setState({ hoverStack: on ? card.id : null })
  return (
    <li
      className={`stack-item ${first ? 'next' : ''} ${pick ? 'pickable' : ''}`}
      onClick={pick?.onClick}
      style={{ '--seat': color } as CSSProperties}
      data-stack-id={card.id}
      data-flip={card.id}
      data-card-id={card.id}
      data-testid="stack-item"
      title={first ? undefined : `${text.replace(/<[^>]*>/g, '')}${targets.length ? `\n→ ${targets.map((t) => t.name).join(', ')}` : ''}`}
      onPointerEnter={() => hover(true)}
      onPointerLeave={() => hover(false)}
      // a keyboard isolates the same arrows a pointer does
      tabIndex={pick ? undefined : 0}
      onFocus={() => hover(true)}
      onBlur={() => hover(false)}
    >
      {!first && <span className="stack-pos">{at}</span>}
      <span className="stack-art">
        <CardTile card={card} width={first ? 104 : 30} highlight={pick?.highlight} onClick={pick ? (e) => { e.stopPropagation(); pick.onClick() } : undefined} />
      </span>
      {first ? (
        <div className="stack-body">
          <div className="stack-owner">
            {face && <img src={face} alt="" draggable={false} />}
            {owner} <span className="stack-kind">{stackKind(card)}</span>
          </div>
          <div className="stack-name">{name}</div>
          <div className="stack-text">
            <RulesLine text={text} size={12} />
          </div>
          {targets.map((t, i) => (
            <div key={i} className="stack-targets" style={{ '--seat': t.color } as CSSProperties}>
              → <TargetName target={t} onShow={onShow} />
            </div>
          ))}
          <div className="stack-next">Resolves next</div>
        </div>
      ) : (
        <>
          <span className="stack-name">{name}</span>
          <span className="stack-who">{owner}</span>
          <span className="stack-kind">
            {stackKind(card)}
            {targets.map((t, i) => (
              <span key={t.id}>
                {i ? ', ' : ' → '}
                <TargetName target={t} onShow={onShow} />
              </span>
            ))}
          </span>
        </>
      )}
    </li>
  )
})

/** The stack, the item that resolves next on top, with what each item targets. */
export function StackPanel({ onShow }: { /** a target is being shown: on a phone this box folds away from over the board */ onShow?: () => void }) {
  const stack = useStore((s) => s.game?.state?.stack)
  const players = useStore((s) => s.game?.state?.players)
  const board = useStore((s) => s.game?.state)
  const watching = useStore((s) => !!s.game?.watching || !!s.game?.replay)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  // All and Resolve run in useChain: they pass priority through new triggers until the stack is short enough
  const resolving = useUi((s) => s.resolveUntil !== null)
  const stop = useUi((s) => s.stopChain)
  const start = (count: number) => useUi.setState({ resolveUntil: Math.max(0, (stack?.length ?? 0) - count) })
  const [count, setCount] = useState(1)
  // a response pushes the rows down: they slide to their new places
  const list = useRef<HTMLOListElement>(null)
  useFlip(list, [stack?.map((c) => c.id).join(' ')])
  const panel = useRef<HTMLElement>(null)
  useGrow(panel, stack?.map((c) => c.id).join(' ') ?? '')
  const color = useSeatColor()
  const seen = useFx((s) => s.owners)
  const spells = useFx((s) => s.spells)
  const avatarOf = useSeatAvatar()
  // the entry that asks a question is the panel below for as long as it does (Ask.tsx)
  const asking = useAsking((s) => s.card)
  // an entry that left while pointed at sends no pointerleave
  useEffect(() => useUi.setState({ hoverStack: null }), [stack?.length])
  if (!stack || !players || !board) return null

  const targets = new Map<string, Target>()
  for (const p of players) {
    targets.set(p.id, { id: p.id, name: p.name, color: color(p.id) })
    p.battlefield.forEach((c) => targets.set(c.id, { id: c.id, name: c.name, color: color(p.id) }))
  }
  board.hand.forEach((c) => targets.set(c.id, { id: c.id, name: c.name, color: color(board.myPlayerId) }))
  stack.forEach((c) => targets.set(c.id, { id: c.id, name: c.name, color: color(stackOwner(board, c, seen)?.id) }))

  return (
    <section ref={panel} className={`stack-panel ${stack.length > 0 ? 'has-items' : ''}`} aria-label="stack" data-testid="stack">
      <header className="panel-title">
        Stack <span className="count">{stack.length}</span>
        {spells.n >= 3 && spells.turn === board.turn && (
          <span key={spells.n} className="spell-count" title={`${spells.n} spells cast this turn`} data-testid="spell-count">
            ×{spells.n}
          </span>
        )}
        {!watching && stack.length > 1 && (
          <span className="stack-resolve">
            {resolving ? (
              <>
                <span className="resolving">Resolving…</span>
                <button onClick={stop} title="Stop resolving and reusing a target (F3)" data-testid="resolve-stop">
                  Stop
                </button>
              </>
            ) : (
              <>
                <input
                  type="number"
                  min={1}
                  max={stack.length}
                  value={Math.min(count, stack.length)}
                  onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
                  aria-label="How many to resolve"
                  data-testid="resolve-count"
                />
                <button title="Pass priority until this many items have left the stack" onClick={() => start(Math.min(count, stack.length))} data-testid="resolve-n">
                  Resolve
                </button>
                <button title="Pass priority until the stack is empty, through new triggers (F10)" onClick={() => start(stack.length)} data-testid="resolve-all">
                  All
                </button>
              </>
            )}
          </span>
        )}
      </header>
      {stack.some((c) => c.id !== asking) && (
        <ol className="stack-list" tabIndex={0} aria-label="Stack" ref={list}>
          {stack.map((card, i) => {
            if (card.id === asking) return null
            const owner = stackOwner(board, card, seen)
            const pickIt = watching ? null : cardInteraction(prompt, card, !!owner?.you, board.step)
            return (
              <Item
                key={card.id}
                card={card}
                at={i + 1}
                owner={!owner ? '' : owner.you ? 'You' : owner.name}
                color={color(owner?.id)}
                face={owner ? avatarOf(owner) : null}
                targets={[...new Set(card.targets)].flatMap((t) => targets.get(t) ?? [])}
                onShow={onShow}
                pick={pickIt ? { highlight: pickIt.highlight, onClick: () => void answerUuid(pickIt.uuid) } : null}
              />
            )
          })}
        </ol>
      )}
    </section>
  )
}
