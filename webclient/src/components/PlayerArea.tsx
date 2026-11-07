import { useState } from 'react'
import type { Card, Player } from '../protocol/messages'
import { useStore } from '../state/store'
import { CardView } from './Card'
import { cardInteraction, playerIsTargetable } from './interaction'

const MANA: [keyof Player['mana'], string, string][] = [
  ['white', 'W', 'WHITE'],
  ['blue', 'U', 'BLUE'],
  ['black', 'B', 'BLACK'],
  ['red', 'R', 'RED'],
  ['green', 'G', 'GREEN'],
  ['colorless', 'C', 'COLORLESS'],
]

function isLand(c: Card) {
  return c.types.includes('Land')
}

function isCreature(c: Card) {
  return c.types.includes('Creature')
}

export function PlayerStrip({ player }: { player: Player }) {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const payMana = useStore((s) => s.payMana)
  const [zone, setZone] = useState<'graveyard' | 'exile' | null>(null)
  const targetable = playerIsTargetable(prompt, player)
  const paying = prompt?.type === 'GAME_PLAY_MANA' && player.you
  const pool = MANA.filter(([k]) => player.mana[k] > 0)

  return (
    <div className={`strip ${player.active ? 'active' : ''} ${targetable ? 'hl-target clickable' : ''}`} onClick={targetable ? () => void answerUuid(player.id) : undefined}>
      <div className="strip-name">
        {player.name}
        {player.hasPriority && <span className="pill">priority</span>}
        {player.monarch && <span className="pill">monarch</span>}
        {player.left && <span className="pill muted">left</span>}
      </div>
      <div className="life" aria-label="life">
        {player.life}
      </div>
      <div className="counts">
        <span title="Library">📚 {player.libraryCount}</span>
        <span title="Hand">✋ {player.handCount}</span>
        <button className="link" onClick={(e) => { e.stopPropagation(); setZone(zone === 'graveyard' ? null : 'graveyard') }}>
          ⚰ {player.graveyard.length}
        </button>
        <button className="link" onClick={(e) => { e.stopPropagation(); setZone(zone === 'exile' ? null : 'exile') }}>
          ⛔ {player.exile.length}
        </button>
      </div>
      {player.counters.length > 0 && (
        <div className="counts">{player.counters.map((c) => `${c.count} ${c.name}`).join(' · ')}</div>
      )}
      {pool.length > 0 && (
        <div className="pool">
          {pool.map(([k, symbol, type]) => (
            <button key={k} className={`pip-btn ${paying ? 'on' : ''}`} disabled={!paying} onClick={(e) => { e.stopPropagation(); void payMana(type) }} title={paying ? `Pay with ${k}` : k}>
              {player.mana[k]} {symbol}
            </button>
          ))}
        </div>
      )}
      {zone && (
        <div className="zone-pop" onClick={(e) => e.stopPropagation()}>
          <div className="zone-title">
            {zone === 'graveyard' ? 'Graveyard' : 'Exile'} <button className="link" onClick={() => setZone(null)}>close</button>
          </div>
          <div className="zone-cards">
            {(zone === 'graveyard' ? player.graveyard : player.exile).map((c) => (
              <CardView key={c.id} card={c} small />
            ))}
            {(zone === 'graveyard' ? player.graveyard : player.exile).length === 0 && <span className="muted">empty</span>}
          </div>
        </div>
      )}
    </div>
  )
}

export function CommandZone({ player }: { player: Player }) {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const step = useStore((s) => s.game?.state?.step ?? null)
  if (player.command.length === 0) return null
  return (
    <div className="command-zone" aria-label={`${player.name} command zone`}>
      <div className="zone-label">Command</div>
      {player.command.map((c) => {
        const i = cardInteraction(prompt, c, player.you, step)
        return <CardView key={c.id} card={c} highlight={i?.highlight} onClick={i ? () => void answerUuid(i.uuid) : undefined} small />
      })}
    </div>
  )
}

export function Battlefield({ player }: { player: Player }) {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const step = useStore((s) => s.game?.state?.step ?? null)
  const lands = player.battlefield.filter(isLand)
  const creatures = player.battlefield.filter((c) => isCreature(c) && !isLand(c))
  const other = player.battlefield.filter((c) => !isLand(c) && !isCreature(c))

  const row = (cards: Card[], label: string) => (
    <div className="bf-row" aria-label={label}>
      {cards.map((c) => {
        const i = cardInteraction(prompt, c, player.you, step)
        return <CardView key={c.id} card={c} highlight={i?.highlight} onClick={i ? () => void answerUuid(i.uuid) : undefined} />
      })}
    </div>
  )

  return (
    <div className={`battlefield ${player.you ? 'mine' : 'theirs'}`}>
      {player.you ? (
        <>
          {row(creatures, 'creatures')}
          {row(other, 'other permanents')}
          {row(lands, 'lands')}
        </>
      ) : (
        <>
          {row(lands, 'lands')}
          {row(other, 'other permanents')}
          {row(creatures, 'creatures')}
        </>
      )}
    </div>
  )
}
