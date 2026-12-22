import { useEffect, useState } from 'react'
import { GameScreen } from '../components/game/GameScreen'
import { useStore } from '../state/store'
import { useFx } from '../lib/fx/useFx'
import { LESSONS } from './lessons'
import { seeLessons } from './lessonsSeen'

/** The lessons are written for a mouse and a hand in reach: a touch screen taps, and a phone raises its hand first. */
function inWords(text: string) {
  const said = matchMedia('(pointer: coarse)').matches ? text.replace(/\bClick\b/g, 'Tap') : text
  return document.querySelector('.game.phone') ? said.replace(' in your hand.', ' in your hand. A tap on your cards raises them.') : said
}

/** The guided first game, `#/learn`: five lessons on the real table, no connection needed. */
export default function Learn() {
  const load = useStore((s) => s.loadFixture)
  const state = useStore((s) => s.game?.state ?? null)
  const [at, setAt] = useState(0)
  const [ready, setReady] = useState(-1)
  const lesson = LESSONS[at]
  const start = (i: number) => {
    const { game, script } = LESSONS[i].build()
    load(game, null, script)
    // the table takes a spell for whoever has priority until it saw it cast
    const foe = game.players.find((p) => !p.you)!.id
    useFx.setState((s) => ({ owners: { ...s.owners, ...Object.fromEntries((script?.foeSpells ?? []).map((id) => [id, foe])) } }))
    setAt(i)
    setReady(i)
  }
  useEffect(() => {
    seeLessons()
    start(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const leave = () => {
    location.hash = ''
    useStore.getState().endDemo()
  }
  if (ready < 0 || !state) return null
  const done = lesson.done(state)
  const last = at === LESSONS.length - 1
  return (
    <>
      <GameScreen />
      <aside className={`coach ${done ? 'done' : ''}`} aria-label="Lesson" data-testid="coach">
        <header>
          <b>{lesson.title}</b>
          <span className="coach-dots" role="img" aria-label={`Lesson ${at + 1} of ${LESSONS.length}`}>
            {LESSONS.map((l, i) => (
              <i key={l.title} className={i < at || (i === at && done) ? 'on' : i === at ? 'now' : ''} />
            ))}
          </span>
        </header>
        <p role="status" key={`${at}${done}`}>
          {inWords(done ? lesson.learned : lesson.tell(state))}
        </p>
        <footer>
          {done && !last && (
            <button className="primary" onClick={() => start(at + 1)} data-testid="lesson-next">
              Next: {LESSONS[at + 1].title.toLowerCase()}
            </button>
          )}
          {done && last && (
            <button className="primary" onClick={leave} data-testid="lesson-done">
              Play a real game
            </button>
          )}
          {!done && (
            <button className="small" onClick={() => start(at)}>
              Start again
            </button>
          )}
          {!(done && last) && (
            <button className="small" onClick={leave}>
              Leave the lessons
            </button>
          )}
        </footer>
      </aside>
    </>
  )
}
