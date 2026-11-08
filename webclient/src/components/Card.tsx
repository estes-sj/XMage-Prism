import { useState } from 'react'
import type { Card as CardDto } from '../protocol/messages'

export type Highlight = 'playable' | 'target' | 'pay' | null

interface Props {
  card: CardDto
  highlight?: Highlight
  onClick?: () => void
  small?: boolean
}

/** Card art comes from Scryfall by set and collector number; the text face below is the fallback. */
export function scryfallUrl(card: CardDto): string | null {
  if (!card.setCode || !card.number || card.ability) return null
  return `https://api.scryfall.com/cards/${card.setCode.toLowerCase()}/${encodeURIComponent(card.number)}?format=image&version=normal`
}

function manaSymbols(cost: string): string[] {
  return cost.match(/\{[^}]+\}/g) ?? []
}

export function CardView({ card, highlight = null, onClick, small = false }: Props) {
  const [imageFailed, setImageFailed] = useState(false)
  const perm = card.permanent
  const url = card.faceDown ? null : scryfallUrl(card)
  const showImage = url !== null && !imageFailed

  const classes = [
    'card',
    small ? 'card-small' : '',
    perm?.tapped ? 'tapped' : '',
    perm?.summoningSick ? 'sick' : '',
    highlight ? `hl-${highlight}` : '',
    onClick ? 'clickable' : '',
    card.faceDown ? 'face-down' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const title = [card.name, card.manaCost, card.types.join(' '), ...card.rules].filter(Boolean).join('\n')

  return (
    <div className={classes} onClick={onClick} title={title} role={onClick ? 'button' : undefined} data-name={card.faceDown ? undefined : card.name} data-types={card.types.join(' ')}>
      {card.faceDown ? (
        <div className="card-back" />
      ) : showImage ? (
        <img src={url} alt={card.name} loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
      ) : (
        <div className={`card-face colors-${card.colors.join('') || 'C'}`}>
          <div className="card-head">
            <span className="card-name">{card.name}</span>
            <span className="card-cost">
              {manaSymbols(card.manaCost).map((s, i) => (
                <i key={i} className="pip">
                  {s.slice(1, -1)}
                </i>
              ))}
            </span>
          </div>
          <div className="card-type">{[...card.supertypes, ...card.types].join(' ')}{card.subtypes.length ? ' — ' + card.subtypes.join(' ') : ''}</div>
          <div className="card-rules">{card.rules.slice(0, 4).join(' ')}</div>
          {card.power !== null && card.toughness !== null && card.power !== '' && (
            <div className="card-pt">
              {card.power}/{card.toughness}
            </div>
          )}
        </div>
      )}
      {perm && perm.damage > 0 && <span className="badge damage">{perm.damage}</span>}
      {card.counters.length > 0 && (
        <span className="badge counters">{card.counters.map((c) => `${c.count} ${c.name}`).join(', ')}</span>
      )}
      {showImage && card.power !== '' && card.power !== null && card.types.includes('Creature') && (
        <span className="badge pt">
          {card.power}/{card.toughness}
        </span>
      )}
    </div>
  )
}
