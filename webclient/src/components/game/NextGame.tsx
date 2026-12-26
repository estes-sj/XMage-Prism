import { faceOf } from '../../lib/deckModel'
import { bareName, deckNameOf, useDecks } from '../../lib/savedDecks'
import { useStore, type NextGameChange } from '../../state/store'
import { RoomPick, roomName } from '../RoomPick'

/** How many cards a deck list holds, without its Maybe list. */
export const listed = (text: string) => text.split('\n').reduce((n, l) => n + (/^(?:SB:\s*)?(\d+)\s/.exec(l.trim()) ? Number(/\d+/.exec(l)![0]) : 0), 0)

/** Under the result: another deck or room for the next game of this table. `arena` is null for who does not choose it. */
export function NextGame({ arena, change, onChange, onAll }: { arena: string | null; change: NextGameChange; onChange: (c: NextGameChange) => void; onAll?: () => void }) {
  const played = useStore((s) => s.deckText)
  const all = useDecks((s) => s.decks)
  // a commander deck fits no table of 60 card decks, nor the other way around
  const big = listed(played) >= 99
  const decks = all.filter((d) => d.cards >= 99 === big)
  const mine = deckNameOf(played, all)
  const deck = change.deckText ? deckNameOf(change.deckText, all) : null
  const now = [deck && bareName(deck), change.arena && roomName(change.arena)].filter(Boolean).join(', ')
  return (
    <details className="next-game" data-testid="next-game">
      <summary>
        {arena === null ? 'Change my deck' : 'Change my deck or the room'} {now && <span className="muted">{now}</span>}
      </summary>
      <label>
        <span>My deck</span>
        <select value={deck ?? ''} onChange={(e) => onChange({ ...change, deckText: decks.find((d) => d.name === e.target.value)?.text })} data-testid="next-deck">
          <option value="">{mine ? bareName(mine) : faceOf(played) || 'The same deck'} (played now)</option>
          {decks.filter((d) => d.name !== mine).map((d) => (
            <option key={d.name}>{d.name}</option>
          ))}
        </select>
      </label>
      {arena !== null && <RoomPick value={arena} onChange={(id) => onChange({ ...change, arena: id })} />}
      {onAll && (
        <button className="link" onClick={onAll} data-testid="next-all">
          Change opponents and other settings…
        </button>
      )}
    </details>
  )
}
