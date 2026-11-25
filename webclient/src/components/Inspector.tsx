import { useStore } from '../state/store'
import { useCardIndex } from '../lib/useCardIndex'
import { useHover } from '../lib/hover'
import { ManaCost, RulesLine } from '../lib/richText'
import type { Card } from '../protocol/messages'
import { CardImage } from './CardImage'
import { CardFace } from './CardImage'
import { ZoomIcon } from './icons'

/**
 * The hovered card, large, with its text. Always docked at the top of the side column like the original's big card,
 * and it keeps the last card shown so the text can be read without keeping the pointer on the card.
 */
export function Inspector() {
  const index = useCardIndex()
  const { cardId, lastId } = useHover()
  const setZoom = useHover((s) => s.setZoom)
  const card = index.get(cardId ?? lastId ?? '')

  if (!card) {
    return (
      <div className="inspector empty">
        <div className="inspector-hint">Point at a card to read it here.</div>
        <div className="inspector-hint small">
          Hold <kbd>Z</kbd> to enlarge it.
        </div>
      </div>
    )
  }

  // like the original, an ability is read on its source card's picture, with the ability's own text below
  const picture = card.source ?? card
  const hasImage = !picture.ability && !picture.faceDown && !!picture.setCode

  return (
    <div className="inspector" data-testid="inspector">
      <div className="inspector-art">
        {hasImage ? (
          <div className="inspector-card">
            <CardImage card={picture} size="normal" large />
          </div>
        ) : (
          <div className="inspector-card">
            <CardFace card={card} large />
          </div>
        )}
        <button className="icon-btn zoom-btn" title="Enlarge (hold Z)" onPointerDown={() => setZoom(true)} onPointerUp={() => setZoom(false)} onPointerLeave={() => setZoom(false)}>
          <ZoomIcon size={16} />
        </button>
      </div>
      <CardDetails card={card} />
    </div>
  )
}

/** The text of a card: name, type, rules, and what the board adds (counters, damage, controller). Shared with the zoom. */
export function CardDetails({ card }: { card: Card }) {
  const index = useCardIndex()
  const players = useStore((s) => s.game?.state?.players ?? [])
  const perm = card.permanent
  const typeLine = [...card.supertypes, ...card.types].join(' ') + (card.subtypes.length ? ` — ${card.subtypes.join(' ')}` : '')
  const host = perm?.attachedTo ? index.get(perm.attachedTo) : undefined
  const attachments = (perm?.attachments ?? []).map((id) => index.get(id)?.name).filter(Boolean)
  const controller = perm?.controller
  const name = card.source?.name ?? card.name
  const gained = new Set(perm?.gainedRules ?? [])
  const lost = perm?.lostRules ?? []
  return (
    <div className="inspector-text">
      <div className="inspector-title">
        <span className="name">{name}</span>
        <ManaCost cost={card.manaCost} size={15} />
      </div>
      <div className="inspector-type">{card.ability || card.source ? 'Ability' : typeLine}</div>
      {(card.rules.length > 0 || lost.length > 0) && (
        <div className="inspector-rules">
          {card.rules.map((r, i) => (
            <p key={i} className={gained.has(i) ? 'rule-gained' : undefined} title={gained.has(i) ? 'Gained from an effect, not printed on the card' : undefined}>
              <RulesLine text={r.replace(/\{this\}/g, name)} size={14} />
            </p>
          ))}
          {lost.map((r, i) => (
            <p key={`lost${i}`} className="rule-lost" title="Printed on the card, lost to an effect">
              <RulesLine text={r.replace(/\{this\}/g, name)} size={14} />
            </p>
          ))}
        </div>
      )}
      <div className="inspector-meta">
        {card.types.includes('Creature') && card.power !== '' && (
          <span className="meta-chip strong">
            {card.power}/{card.toughness}
            {perm && perm.damage > 0 ? ` (${perm.damage} damage)` : ''}
          </span>
        )}
        {card.loyalty && <span className="meta-chip strong">Loyalty {card.loyalty}</span>}
        {card.defense && <span className="meta-chip strong">Defense {card.defense}</span>}
        {card.counters.map((c) => (
          <span key={c.name} className="meta-chip">
            {c.count} {c.name}
          </span>
        ))}
        {perm?.tapped && <span className="meta-chip">Tapped</span>}
        {perm?.summoningSick && <span className="meta-chip">Summoning sick</span>}
        {card.commanderInfo && (
          <span className="meta-chip gold">
            Commander · cast {card.commanderInfo.castCount}× · tax {card.commanderInfo.tax}
          </span>
        )}
        {card.token && <span className="meta-chip">Token</span>}
        {controller && players.length > 1 && <span className="meta-chip">Controlled by {controller}</span>}
      </div>
      {host && <div className="inspector-note">Attached to {host.name}</div>}
      {attachments.length > 0 && <div className="inspector-note">Attached: {attachments.join(', ')}</div>}
      {card.commanderInfo && Object.keys(card.commanderInfo.damage).length > 0 && (
        <div className="inspector-note">
          Commander damage dealt:{' '}
          {Object.entries(card.commanderInfo.damage)
            .map(([who, n]) => `${who} ${n}`)
            .join(', ')}
        </div>
      )}
    </div>
  )
}
