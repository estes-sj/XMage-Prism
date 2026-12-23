import { useState } from 'react'
import type { CardResult, DeckEntry, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { canLead, canPair, entryKey, isCompanion, toCard, type Deck, type SideParts, type Zone } from '../../lib/deckModel'
import { PrintPicker, PrintsChip } from './PrintPicker'

interface Props {
  deck: Deck
  parts: SideParts
  format: string
  sets: SetInfo[]
  onPreview: (card: CardResult | null) => void
  /** this entry of the deck or the Maybe list takes the slot; `instead` is the entry that goes back to the deck */
  onChoose: (from: Zone, key: string, instead?: string) => void
  onBack: (key: string) => void
  onPrint: (key: string, card: CardResult) => void
}

/** The deck's commander with its own place beside the deck: a second one where the rules allow it, and the companion. */
export function CommanderSlot({ deck, parts, format, sets, onPreview, onChoose, onBack, onPrint }: Props) {
  const { commanders, companions } = parts
  const [choosing, setChoosing] = useState<{ what: 'commander' | 'companion'; instead?: string } | null>(null)
  const [picking, setPicking] = useState<DeckEntry | null>(null)
  // planeswalkers lead only in Brawl and Oathbreaker
  const leads = (c: CardResult) => canLead(c) && (!c.types.includes('Planeswalker') || c.types.includes('Creature') || /brawl|oathbreaker/i.test(format) || /can be your commander/i.test(c.rules.join(' ')))
  const candidates = (what: 'commander' | 'companion') =>
    (['main', 'maybe'] as const).flatMap((from) => (deck[from] ?? []).filter((e) => e.card && (what === 'companion' ? isCompanion(e.card) : leads(e.card))).map((e) => ({ from, e })))
  const second = commanders.length === 1 && !!commanders[0].card && canPair(commanders[0].card)

  const slot = (e: DeckEntry, what: 'commander' | 'companion') => (
    <div key={entryKey(e)} className="lead-card" onMouseEnter={() => e.card && onPreview(e.card)} onMouseLeave={() => onPreview(null)}>
      {e.card ? <CardTile card={toCard(e.card)} width={150} /> : <div className="unknown-card">{e.name}</div>}
      {e.card && <PrintsChip card={e.card} onOpen={() => setPicking(e)} plain />}
      <div className="lead-buttons">
        <button className="small" onClick={() => setChoosing({ what, instead: entryKey(e) })} aria-label={`Change the ${what} ${e.name}`}>
          Change
        </button>
        <button className="small" onClick={() => onBack(entryKey(e))} title="Back among the other cards" aria-label={`Move to the deck: ${e.name}`}>
          To deck
        </button>
      </div>
    </div>
  )
  const list = choosing ? candidates(choosing.what) : []

  return (
    <section className="deck-view lead-slot" data-zone="lead" data-testid="commander-slot">
      <header className="deck-view-head">
        <h3>{commanders.length > 1 ? 'Commanders' : 'Commander'}</h3>
      </header>
      {commanders.map((e) => slot(e, 'commander'))}
      {!commanders.length && (
        <button className="slot-empty" onClick={() => setChoosing({ what: 'commander' })}>
          {parts.commander ? 'No commander yet. Press to choose one from your deck.' : 'Building a Commander deck? Press to choose its commander.'}
        </button>
      )}
      {second && (
        <button className="slot-empty" onClick={() => setChoosing({ what: 'commander' })}>
          Add a second commander
        </button>
      )}
      {companions.length > 0 && <h4>Companion</h4>}
      {companions.map((e) => slot(e, 'companion'))}
      {commanders.length > 0 && !companions.length && candidates('companion').length > 0 && (
        <button className="slot-empty" onClick={() => setChoosing({ what: 'companion' })}>
          Add a companion
        </button>
      )}
      {choosing && (
        <Modal title={`Choose the ${choosing.what}`} wide onClose={() => setChoosing(null)} testId="commander-picker">
          {list.length ? (
            <div className="lead-choices">
              {list.map(({ from, e }) => (
                <button
                  key={`${from}|${entryKey(e)}`}
                  className="lead-choice"
                  aria-label={e.name}
                  onMouseEnter={() => onPreview(e.card!)}
                  onMouseLeave={() => onPreview(null)}
                  onClick={() => {
                    onPreview(null)
                    onChoose(from, entryKey(e), choosing.instead)
                    setChoosing(null)
                  }}
                >
                  <CardTile card={toCard(e.card!)} width={150} />
                  {from === 'maybe' && <span className="muted">From the Maybe list</span>}
                </button>
              ))}
            </div>
          ) : (
            <p className="muted">
              {choosing.what === 'commander' ? 'No card in this deck can be its commander. Find a legendary creature under Add cards, add it to the deck, then choose it here.' : 'No card in this deck has companion.'}
            </p>
          )}
        </Modal>
      )}
      {picking?.card && (
        <PrintPicker
          card={picking.card}
          sets={sets}
          action="use it for this card"
          onPreview={onPreview}
          onClose={() => setPicking(null)}
          onPick={(p) => {
            onPrint(entryKey(picking), p)
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}
