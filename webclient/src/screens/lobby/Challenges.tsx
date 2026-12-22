import { useState } from 'react'
import { changed, GAMES, isOver, LADDER, nextGame, playNext, setRun, SWAPS, TITLE, useRuns, won, type Run } from '../../lib/runs'
import { confirmBox } from '../../lib/ask'
import { faceOf } from '../../lib/deckModel'
import { artByName } from '../../images/resolver'
import { deckNameOf, useDecks } from '../../lib/savedDecks'
import { SAMPLE_DECKS } from '../../sampleDecks'
import { useStore } from '../../state/store'

/** One mark for each game of a run: won, lost, or still to come. */
export function RunMarks({ run }: { run: Run }) {
  const done = run.results.filter((r) => r !== 'draw')
  return (
    <span className="run-marks" role="img" aria-label={`${won(run)} of ${GAMES[run.kind]} won`}>
      {Array.from({ length: GAMES[run.kind] }, (_, i) => (
        <i key={i} className={done[i] ?? ''} />
      ))}
    </span>
  )
}

/** What a run that ended says about itself. */
export const verdict = (r: Run) =>
  r.kind === 'gauntlet' ? (won(r) >= GAMES.gauntlet ? 'You beat all five.' : `Beaten in game ${won(r) + 1} of ${GAMES.gauntlet}.`) : `${won(r)} of ${GAMES.sealed} games won.`

function Gauntlet() {
  const run = useRuns((s) => s.gauntlet)
  const deckText = useStore((s) => s.deckText)
  const saved = useDecks((s) => s.decks)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const over = !run || isOver(run)
  const start = async () => {
    if (busy) return
    setProblem('')
    if (!deckText.trim()) return setProblem('Load a deck first.')
    const swaps = run && !over && run.deck ? changed(run.deck, deckText) : 0
    if (swaps > SWAPS) return setProblem(`Your deck has ${swaps} other cards than in the last game, and ${SWAPS} may change. Take some back, or start over.`)
    setBusy(true)
    const name = deckNameOf(deckText, [...saved, ...SAMPLE_DECKS]) ?? faceOf(deckText)
    const now: Run = over ? { kind: 'gauntlet', results: [], deck: deckText, deckName: name, life: 0, gameId: null } : { ...run, deckName: name }
    await playNext(now, deckText).catch((e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))
    setBusy(false)
  }
  const face = faceOf(run && !over ? run.deck || deckText : deckText)
  return (
    <article className="challenge" data-testid="gauntlet" style={{ '--art': face ? `url("${artByName(face)}")` : 'none' } as React.CSSProperties}>
      <h3>The gauntlet</h3>
      {run && <RunMarks run={run} />}
      <p>
        {run && !over
          ? `Game ${nextGame(run)} of ${GAMES.gauntlet} with ${run.deckName}. ${run.life ? `You start at ${run.life} life. ` : ''}The next computer plays at skill ${LADDER[won(run)].skill}. You may change ${SWAPS} cards.`
          : `${run ? `${verdict(run)} ` : ''}Five computers in a row with the deck you have loaded, each stronger than the last. Your life carries over, and one loss ends it.`}
      </p>
      {problem && (
        <p className="bad small-text" role="alert">
          {problem}
        </p>
      )}
      <div className="row">
        <button className={run && !over ? 'primary' : ''} disabled={busy} onClick={() => void start()} data-testid="gauntlet-play">
          {run && !over ? `Play game ${nextGame(run)}` : run ? 'Start again' : 'Start the gauntlet'}
        </button>
        {run && !over && (
          <button className="link" onClick={async () => (await confirmBox('Give up this gauntlet?', `You have won ${won(run)} of ${GAMES.gauntlet}. The next one starts at game 1.`, 'Give up', { danger: true })) && setRun('gauntlet', undefined)}>
            Give up
          </button>
        )}
      </div>
    </article>
  )
}

function SealedTile({ onSealed }: { onSealed: () => void }) {
  const run = useRuns((s) => s.sealed)
  const going = !!run && !isOver(run)
  return (
    <article className="challenge" data-testid="sealed" style={{ '--art': 'none' } as React.CSSProperties}>
      <h3>{TITLE.sealed}</h3>
      {run && <RunMarks run={run} />}
      <p>
        {going
          ? `Game ${nextGame(run)} of ${GAMES.sealed} with your ${run.set?.name} packs. You can change your deck between games.`
          : `${run ? `${verdict(run)} ` : ''}Open six packs of a set, build forty cards, and play three computers that did the same.`}
      </p>
      <div className="row">
        <button className={going ? 'primary' : ''} onClick={onSealed} data-testid="sealed-open">
          {going ? 'Go to your cards' : 'Open six packs'}
        </button>
      </div>
    </article>
  )
}

/** Things to do alone that last longer than one game. */
export function Challenges({ onSealed }: { onSealed: () => void }) {
  return (
    <section className="challenges" aria-label="Challenges">
      <Gauntlet />
      <SealedTile onSealed={onSealed} />
    </section>
  )
}
