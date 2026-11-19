import { memo } from 'react'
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

/** The stack, the item that resolves next on top, with what each item targets. */
export function StackPanel() {
  const stack = useStore((s) => s.game?.state?.stack)
  const players = useStore((s) => s.game?.state?.players)
  const board = useStore((s) => s.game?.state)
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
