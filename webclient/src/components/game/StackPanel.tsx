import { memo, useEffect, useState } from 'react'
import type { Card } from '../../protocol/messages'
import { RulesLine } from '../../lib/richText'
import { useStore } from '../../state/store'
import { CardTile } from '../CardTile'

const Item = memo(function Item({ card, first, targetNames }: { card: Card; first: boolean; targetNames: string[] }) {
  // abilities show the rule that is on the stack, spells their text
  const text = card.rules[0] ?? ''
  return (
    <li className={`stack-item ${first ? 'next' : ''}`} data-stack-id={card.id} data-card-id={card.id} data-testid="stack-item">
      <CardTile card={card} width={52} />
      <div className="stack-body">
        <div className="stack-name">
          {card.source?.name ?? (card.name || 'Ability')}
          {first && <span className="tag priority">resolves next</span>}
        </div>
        <div className="stack-text">
          <RulesLine text={text.replace(/\{this\}/g, card.source?.name ?? card.name)} size={12} />
        </div>
        {targetNames.length > 0 && <div className="stack-targets">→ {targetNames.join(', ')}</div>}
      </div>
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
  const { resolving, start, stop } = useResolve()
  const [count, setCount] = useState(1)
  if (!stack || !players) return null

  const names = new Map<string, string>()
  for (const p of players) {
    names.set(p.id, p.name)
    p.battlefield.forEach((c) => names.set(c.id, c.name))
  }
  board?.hand.forEach((c) => names.set(c.id, c.name))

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
      {stack.length === 0 ? (
        <div className="muted small-pad">Empty</div>
      ) : (
        <ol className="stack-list">
          {stack.map((card, i) => (
            <Item key={card.id} card={card} first={i === 0} targetNames={card.targets.map((t) => names.get(t) ?? '').filter(Boolean)} />
          ))}
        </ol>
      )}
    </section>
  )
}
