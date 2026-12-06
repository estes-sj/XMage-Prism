import { memo, useEffect, useState, type CSSProperties } from 'react'
import type { Card } from '../../protocol/messages'
import { RulesLine } from '../../lib/richText'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'
import { useFx } from '../../lib/fx/useFx'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useSeatColor } from '../../lib/seats'
import { stackKind, stackOwner } from '../../lib/stackOwner'
import { useSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { cardInteraction } from './interaction'

interface Target {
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
  /** set when the pending prompt lets you pick this entry, like Strionic Resonator's target */
  pick: { highlight: Highlight; onClick: () => void } | null
}

/** One entry: the one that resolves next large with its text, the others as a row. Pointing at one lights its arrows. */
const Item = memo(function Item({ card, at, owner, color, face, targets, pick }: ItemProps) {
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
      data-card-id={card.id}
      data-testid="stack-item"
      title={first ? undefined : `${text.replace(/<[^>]*>/g, '')}${targets.length ? `\n→ ${targets.map((t) => t.name).join(', ')}` : ''}`}
      onPointerEnter={() => hover(true)}
      onPointerLeave={() => hover(false)}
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
              → <b>{t.name}</b>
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
            {targets.length > 0 && ` → ${targets.map((t) => t.name).join(', ')}`}
          </span>
        </>
      )}
    </li>
  )
})

/**
 * Passes priority until `count` fewer items are on the stack, answering only plain priority prompts: a choice an item
 * asks for while it resolves still waits for you, and the other players get priority as usual after each pass.
 */
function useResolve() {
  const [until, setUntil] = useState<number | null>(null)
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const size = game?.state?.stack.length ?? 0
  const prompt = game?.prompt
  useEffect(() => {
    if (until === null) return
    if (!game || game.over || size <= until) return setUntil(null)
    if (prompt?.type !== 'GAME_SELECT' || prompt.event.specialButton) return
    const timer = setTimeout(() => void answerBoolean(true), 150)
    return () => clearTimeout(timer)
  }, [until, game, size, prompt, answerBoolean])
  return { resolving: until !== null, start: (count: number) => setUntil(Math.max(0, size - count)), stop: () => setUntil(null) }
}

/** The stack, the item that resolves next on top, with what each item targets. */
export function StackPanel() {
  const stack = useStore((s) => s.game?.state?.stack)
  const players = useStore((s) => s.game?.state?.players)
  const board = useStore((s) => s.game?.state)
  const watching = useStore((s) => !!s.game?.watching || !!s.game?.replay)
  const playerAction = useStore((s) => s.playerAction)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const { resolving, start, stop } = useResolve()
  const [count, setCount] = useState(1)
  const color = useSeatColor()
  const seen = useFx((s) => s.owners)
  const myAvatar = useSettings((s) => s.ui.avatar)
  // an entry that left while pointed at sends no pointerleave
  useEffect(() => useUi.setState({ hoverStack: null }), [stack?.length])
  if (!stack || !players || !board) return null

  const targets = new Map<string, Target>()
  for (const p of players) {
    targets.set(p.id, { name: p.name, color: color(p.id) })
    p.battlefield.forEach((c) => targets.set(c.id, { name: c.name, color: color(p.id) }))
  }
  board.hand.forEach((c) => targets.set(c.id, { name: c.name, color: color(board.myPlayerId) }))
  stack.forEach((c) => targets.set(c.id, { name: c.name, color: color(stackOwner(board, c, seen)?.id) }))

  return (
    <section className={`stack-panel ${stack.length > 0 ? 'has-items' : ''}`} aria-label="stack" data-testid="stack">
      <header className="panel-title">
        Stack <span className="count">{stack.length}</span>
        {!watching && stack.length > 1 && (
          <span className="stack-resolve">
            {resolving ? (
              <button onClick={stop} data-testid="resolve-stop">
                Stop
              </button>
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
                <button title="Pass priority until the stack is empty (F10)" onClick={() => void playerAction('PASS_PRIORITY_UNTIL_STACK_RESOLVED')} data-testid="resolve-all">
                  All
                </button>
              </>
            )}
          </span>
        )}
      </header>
      {stack.length > 0 && (
        <ol className="stack-list">
          {stack.map((card, i) => {
            const owner = stackOwner(board, card, seen)
            const pickIt = watching ? null : cardInteraction(prompt, card, !!owner?.you, board.step)
            return (
              <Item
                key={card.id}
                card={card}
                at={i + 1}
                owner={!owner ? '' : owner.you ? 'You' : owner.name}
                color={color(owner?.id)}
                face={owner ? avatarUrl(avatarFor(owner.name, owner.you ? myAvatar : null)) : null}
                targets={[...new Set(card.targets)].flatMap((t) => targets.get(t) ?? [])}
                pick={pickIt ? { highlight: pickIt.highlight, onClick: () => void answerUuid(pickIt.uuid) } : null}
              />
            )
          })}
        </ol>
      )}
    </section>
  )
}
