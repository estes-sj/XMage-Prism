import { Modal } from '../../components/game/Modal'
import { useDecks } from '../../lib/savedDecks'
import { SAMPLE_DECKS } from '../../sampleDecks'
import { useStore } from '../../state/store'
import type { Table } from '../../protocol/messages'
import { GenerateDeck } from './GenerateDeck'

const commanderRules = (name: string) => /Commander|Brawl|Oathbreaker|Tiny Leaders/i.test(name)

/** A deck for a table you want to join, from your saved decks and the samples. Choosing loads it; Join stays yours to press. */
export function ChooseDeck({ table, onClose }: { table: Table; onClose: (chosen: boolean) => void }) {
  const saved = useDecks((s) => s.decks)
  // samples that fit the table's rules first
  const samples = [...SAMPLE_DECKS].sort((a, b) => Number(/Commander/.test(b.name) === commanderRules(table.deckType)) - Number(/Commander/.test(a.name) === commanderRules(table.deckType)))
  const pick = (text: string) => {
    useStore.getState().setDeckText(text)
    onClose(true)
  }
  return (
    <Modal title={`A deck for ${table.name}`} onClose={() => onClose(false)} testId="choose-deck">
      <p className="muted">
        {table.gameType} · {table.deckType}. The deck is checked again when you join.
      </p>
      <GenerateDeck deckType={table.deckType} bracket={table.brackets?.[0]} onMade={() => onClose(true)} />
      {saved.length > 0 && (
        <>
          <h3 className="small-text">Your decks</h3>
          <div className="choose-deck-list">
            {saved.map((d) => (
              <button key={d.name} onClick={() => pick(d.text)}>
                {d.name}
              </button>
            ))}
          </div>
        </>
      )}
      <h3 className="small-text">Sample decks</h3>
      <div className="choose-deck-list">
        {samples.map((d) => (
          <button key={d.name} onClick={() => pick(d.text)}>
            {d.name}
          </button>
        ))}
      </div>
    </Modal>
  )
}
