import type { Stats } from '../../lib/deckModel'
import { COLOR_NAMES } from '../../lib/deckModel'

const PIP: Record<string, string> = { W: '#f8f3d6', U: '#5aa6dc', B: '#5a4f4e', R: '#e3573b', G: '#3f9a5a', C: '#b9b3a8' }

/** Totals, the mana curve and the colours of the main deck. */
export function DeckStats({ stats }: { stats: Stats }) {
  const top = Math.max(1, ...stats.curve)
  return (
    <div className="deck-stats" data-testid="deck-stats">
      <div className="stat-totals">
        <b>{stats.total}</b> cards · {stats.spells} spells · {stats.lands} lands · average mana value {stats.averageValue.toFixed(2)}
      </div>
      <div className="curve" title="Spells by mana value">
        {stats.curve.map((n, i) => (
          <div key={i} className="bar-col">
            <span className="bar-n">{n || ''}</span>
            <div className="bar" style={{ height: `${(n / top) * 100}%` }} />
            <span className="bar-label">{i === 7 ? '7+' : i}</span>
          </div>
        ))}
      </div>
      <div className="color-counts">
        {Object.keys(PIP).map((c) => {
          const cards = stats.colors[c] ?? 0
          const symbols = stats.symbols[c] ?? 0
          if (!cards && !symbols) return null
          return (
            <span key={c} className="color-count" title={`${COLOR_NAMES[c]}: ${cards} cards, ${symbols} mana symbols`}>
              <i className="pip" style={{ background: PIP[c] }} /> {cards}
              {symbols ? <small> · {symbols}◆</small> : null}
            </span>
          )
        })}
      </div>
      <div className="type-counts">
        {Object.entries(stats.types).map(([t, n]) => (
          <span key={t} className="tag">
            {t} {n}
          </span>
        ))}
      </div>
    </div>
  )
}
