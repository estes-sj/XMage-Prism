import { useSettings } from '../../lib/useSettings'
import { arenaUrl } from '../../lib/looks'
import { printCard } from '../../demo/mock/cards'
import { CardImage } from '../CardImage'

/** Your table with a few cards on it, in the battlefield picked; with `hand`, at the card size and hand view picked too. */
export function TablePreview({ hand }: { hand?: boolean }) {
  const ui = useSettings((s) => s.ui)
  return (
    <aside className="sprev" aria-label="Your table">
      <div className="muted small-text">Your table</div>
      <div className="setup-table" style={{ backgroundImage: `linear-gradient(#0b121066, #0b1210aa)${ui.arena === 'felt' ? '' : `, url(${arenaUrl(ui.arena)})`}` }}>
        <div className="setup-row" style={hand ? { zoom: ui.battlefieldScale * 0.8 } : undefined}>
          {(['ratadrabik', 'liliana'] as const).map((k) => <div key={k} className="setup-card"><CardImage card={printCard(k)} size="small" /></div>)}
        </div>
        <div className="setup-row" style={hand ? { zoom: ui.battlefieldScale * 0.8 } : undefined}>
          {(['atraxa', 'baneslayer', 'study'] as const).map((k, i) => (
            <div key={k} className="setup-card">
              <CardImage card={printCard(k)} size="small" />
              {/* the choice marks as they show in a game: one card you can use, one you can target */}
              {ui.choiceMarks && i < 2 && <span className={`hl-mark ${i === 0 ? 'playable' : 'target'}`} aria-hidden="true" data-testid="setup-mark" />}
            </div>
          ))}
        </div>
        {hand && (
          <div className={`setup-hand ${ui.handView}`} data-testid="setup-hand">
            {(['liliana', 'study', 'atraxa', 'ratadrabik'] as const).map((k) => <div key={k} className="setup-card"><CardImage card={printCard(k)} size="small" /></div>)}
          </div>
        )}
      </div>
    </aside>
  )
}
