import { useState } from 'react'
import { CardImage } from '../../components/CardImage'
import { Modal } from '../../components/game/Modal'
import { shuffled, toCard, type Deck } from '../../lib/deckModel'

/** Sample opening hands: draw seven, mulligan (the London way: seven again, one more to the bottom each time), draw on. */
export function TestHand({ deck, commander, onClose }: { deck: Deck; commander: boolean; onClose: () => void }) {
  const [library, setLibrary] = useState(() => shuffled(deck.main))
  const [size, setSize] = useState(7)
  const [mulligans, setMulligans] = useState(0)
  /** cards still to put on the bottom */
  const [owe, setOwe] = useState(0)
  const deal = (taken: number) => {
    setLibrary(shuffled(deck.main))
    setSize(7)
    setMulligans(taken)
    // a commander game gives the first one free
    setOwe(Math.max(0, taken - (commander ? 1 : 0)))
  }
  const hand = library.slice(0, size)
  const bottom = (i: number) => {
    setLibrary((l) => [...l.slice(0, i), ...l.slice(i + 1), l[i]])
    setSize(size - 1)
    setOwe(owe - 1)
  }
  const lands = hand.filter((e) => e.card?.types.includes('Land')).length
  return (
    <Modal
      title="Test hand"
      wide
      onClose={onClose}
      testId="test-hand"
      footer={
        <>
          <button onClick={() => deal(0)}>New hand</button>
          <button onClick={() => deal(mulligans + 1)} disabled={owe > 0 || mulligans >= 7} data-testid="test-mulligan">
            Mulligan
          </button>
          <button className="primary" onClick={() => setSize(size + 1)} disabled={owe > 0 || size >= library.length} data-testid="test-draw">
            Draw a card
          </button>
        </>
      }
    >
      <p className="muted" role="status">
        {owe > 0 ? `Pick ${owe} ${owe === 1 ? 'card' : 'cards'} for the bottom of your library.` : `${hand.length} cards, ${lands} ${lands === 1 ? 'land' : 'lands'}, ${library.length - size} left in your library.`}
      </p>
      <div className="test-hand">
        {hand.map((e, i) =>
          owe > 0 ? (
            <button key={i} onClick={() => bottom(i)} aria-label={`Put ${e.name} on the bottom`}>
              {e.card ? <CardImage card={toCard(e.card)} /> : e.name}
            </button>
          ) : (
            <div key={i}>{e.card ? <CardImage card={toCard(e.card)} /> : e.name}</div>
          ),
        )}
      </div>
    </Modal>
  )
}
