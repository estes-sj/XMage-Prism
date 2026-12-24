import { useStore } from '../state/store'
import { setNow, type Puzzle } from './puzzle'

/** Starts a puzzle, or the same one again: a new game against a computer, whose board the server sets. */
export async function playPuzzle(puzzle: Puzzle) {
  const store = useStore.getState()
  setNow({ puzzle, at: 'setting' })
  try {
    if (store.game && !store.game.over) await store.concedeMatch()
    await store.createTable({ name: `Puzzle: ${puzzle.title}`, gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', deckText: '60 Plains', seats: [{ type: 'COMPUTER_MAD', skill: 1, deck: { source: 'same' } }], puzzle: puzzle.id })
  } catch (e) {
    setNow(null)
    useStore.getState().leaveGame()
    throw e
  }
}

export async function leavePuzzle() {
  const store = useStore.getState()
  if (store.game && !store.game.over) await store.concedeMatch()
  setNow(null)
  store.leaveGame()
}
