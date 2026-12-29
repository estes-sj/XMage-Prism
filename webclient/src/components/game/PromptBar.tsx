import { usePuzzle } from '../../lib/puzzle'
import { keyFor } from '../../lib/keys'
import { useEffect, useMemo, type ReactNode } from 'react'
import { forecast, forecastLine, swingBack, useFate } from '../../lib/combatForecast'
import { useSeatAvatar } from '../../lib/seats'
import { useStore } from '../../state/store'
import { useSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { plain, Rich } from '../../lib/richText'
import { optionIds, stepLabel, stopLabel } from './interaction'
import { openingKind } from './Opening'
import { askLine } from '../../lib/askSource'
import { promptText, waitText } from '../../lib/plainWords'
import { repeatable } from '../../lib/chain'
import { play, playKey } from '../../lib/sounds'
import { buzz, canVibrate, clearMove, notifyMove } from '../../lib/alerts'
import { useWaitingFor, WaitingLine } from './Thinking'
import { autoTap, stopAutoTap, useHoldBoard, usePaying } from '../../lib/autoTap'

/** The original tints the active feedback box by phase: blue in the main phases, red in combat, green elsewhere. */
function phaseTint(step: string | null | undefined): 'main' | 'combat' | 'other' {
  if (step === 'PRECOMBAT_MAIN' || step === 'POSTCOMBAT_MAIN') return 'main'
  if (step && /COMBAT|DECLARE|BLOCKERS|ATTACKERS/.test(step)) return 'combat'
  return 'other'
}

/**
 * With "Auto-pass their turn" on, plain priority prompts on an opponent's turn are answered with Done. It stops for
 * anything that needs a choice: blockers to declare, a spell or ability on the stack to respond to, a special button.
 */
function useAutoPass() {
  const on = useSettings((s) => s.ui.autoPass)
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const prompt = game?.prompt
  const state = game?.state
  useEffect(() => {
    if (!on || !game || !state || !prompt || game.over || game.watching || game.replay) return
    if (prompt.type !== 'GAME_SELECT' || prompt.event.specialButton) return
    if (state.activePlayerId === state.myPlayerId || state.stack.length > 0) return
    const me = state.players.find((p) => p.you)
    if (state.step === 'DECLARE_BLOCKERS' && (me?.battlefield.some((c) => c.canBlock) || /[0-9a-f]{8}-/.test(prompt.event.options?.possibleBlockers ?? ''))) return
    const timer = setTimeout(() => void answerBoolean(true), 250)
    return () => clearTimeout(timer)
  }, [on, game, state, prompt, answerBoolean])
}

/**
 * The engine waits for you on someone else's turn, past what auto-pass answers: something on the stack to respond to,
 * or blockers to declare. Easy to miss while watching the computers play, so the bar pulses and, once you have been
 * idle a while (no mouse or keys, or the tab in the background), a sound plays, again every 20 s you stay idle.
 */
function useRespondAlert(respond: boolean, promptKey: unknown) {
  useEffect(() => {
    if (!respond) return
    const title = document.title
    document.title = `● Your move · ${title}`
    const start = Date.now()
    let lastActive = start
    let lastPlayed = 0
    const onActive = () => {
      lastActive = Date.now()
    }
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const
    for (const ev of events) window.addEventListener(ev, onActive, { passive: true })
    const tick = setInterval(() => {
      const now = Date.now()
      // a background tab waits a moment only (auto-pass and quick hands answer most prompts), a watched one longer
      const idle = document.hidden ? now - Math.max(start, lastActive) >= 1500 : now - lastActive >= 8000
      if (idle && now - lastPlayed >= 20000 && useSettings.getState().ui.priorityCue === 'idle') {
        lastPlayed = now
        play('FeedbackNeeded')
      }
    }, 500)
    return () => {
      clearInterval(tick)
      for (const ev of events) window.removeEventListener(ev, onActive)
      document.title = title
    }
  }, [respond, promptKey])
}

/**
 * The sounds of questions: a chime when a question other than a plain pass opens, and the your-move cue at every
 * question or when you gain priority, as Settings says (the idle cue is above).
 */
function usePromptSounds() {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const watching = useStore((s) => !!s.game?.watching || !!s.game?.replay)
  const mine = useStore((s) => s.game?.state?.players.find((p) => p.you)?.hasPriority ?? false)
  const cue = useSettings((s) => s.ui.priorityCue)
  useEffect(() => {
    if (!prompt || watching) return
    if (prompt.type !== 'GAME_SELECT') playKey('prompt_open')
    else if (cue === 'every') play('FeedbackNeeded')
  }, [prompt, watching, cue])
  useEffect(() => {
    if (mine && cue === 'priority' && !watching) play('FeedbackNeeded')
  }, [mine, cue, watching])
  // a page in the background: a notification once the question has stood a moment (auto-pass answers most at once)
  const notify = useSettings((s) => s.ui.notify)
  useEffect(() => {
    if (!prompt || watching || !notify) return
    const tell = () => document.hidden && notifyMove(plain(prompt.event.message ?? '') || 'The game waits for you.')
    const seen = () => !document.hidden && clearMove()
    const t = setTimeout(tell, 1500)
    document.addEventListener('visibilitychange', seen)
    return () => {
      clearTimeout(t)
      document.removeEventListener('visibilitychange', seen)
      clearMove()
    }
  }, [prompt, watching, notify])
}

/** A phone taps once when the game comes to wait for you, twice when you are attacked. */
function useVibration(waits: boolean) {
  const attacked = useStore((s) => {
    const g = s.game?.watching || s.game?.replay ? null : s.game?.state
    return !!g?.combat.some((c) => c.defenderId === g.myPlayerId && c.attackers.length > 0)
  })
  const on = useSettings((s) => s.ui.vibrate) && canVibrate
  useEffect(() => {
    if (on && attacked) buzz([30, 60, 30])
  }, [on, attacked])
  useEffect(() => {
    if (on && waits && !attacked) buzz(20)
    // being attacked has its own tap; the end of the attack is no news
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, waits])
}

/**
 * The bar above the hand, like the original's feedback panel: blue when the engine waits for you, green when it waits
 * for someone else. The buttons carry the engine's own labels ("Mulligan" and "Keep", not "Yes" and "No").
 */
export function PromptBar() {
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const answerString = useStore((s) => s.answerString)
  const playerAction = useStore((s) => s.playerAction)
  const leave = useStore((s) => s.leaveGame)
  const showResult = useUi((s) => s.setResultHiddenFor)
  const stopped = useUi((s) => s.repeatStopped)
  const autoPass = useSettings((s) => s.ui.autoPass)
  const keys = useSettings((s) => s.ui.keys)
  const avatarOf = useSeatAvatar()
  const setUi = useSettings((s) => s.setUi)
  useAutoPass()
  const g = game
  const respond =
    !!g?.prompt && !!g.state && !g.over && !g.watching && !g.replay && g.state.activePlayerId !== g.state.myPlayerId &&
    // only the plain "Done" prompt: paying for or targeting your own spell is something you are already doing
    g.prompt.type === 'GAME_SELECT' && (g.state.stack.length > 0 || g.state.step === 'DECLARE_BLOCKERS')
  useRespondAlert(respond, g?.prompt)
  usePromptSounds()
  // your turn starts, or something on another's turn is yours to answer
  useVibration(!!g?.state && !g.over && !g.watching && !g.replay && (respond || g.state.activePlayerId === g.state.myPlayerId))
  // with Tap lands automatically on, a payment starts by tapping the lands it can
  const payPrompt = useStore((s) => (s.game?.prompt?.type === 'GAME_PLAY_MANA' && !s.game.watching && !s.game.replay ? s.game.prompt : null))
  const tapLands = useSettings((s) => s.ui.autoTapLands)
  useEffect(() => {
    if (payPrompt && tapLands) void autoTap()
  }, [payPrompt, tapLands])
  useHoldBoard()
  const paying = usePaying()
  // while blocks are declared, and until the damage: what this combat does as it stands
  const deciding = !!g?.prompt && !g.over && g.prompt.type === 'GAME_SELECT' && g.state?.step === 'DECLARE_BLOCKERS'
  const fight = useMemo(() => (deciding && g?.state ? forecast(g.state) : null), [deciding, g?.state])
  useEffect(() => {
    useFate.setState({ fate: fight && g?.state?.combat.some((c) => c.blockers.length) ? fight.fate : {} })
    return () => useFate.setState({ fate: {} })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fight])
  // before you pass or attack: the most the creatures across the table could do to you on their turn
  const planning = !!g?.prompt && !g.over && g.prompt.type === 'GAME_SELECT' && !!g.state && g.state.activePlayerId === g.state.myPlayerId && /MAIN|DECLARE_ATTACKERS/.test(g.state.step) && !g.state.stack.length
  const back = useMemo(() => (planning && g?.state ? swingBack(g.state.players) : []), [planning, g?.state])
  // its own box has the buttons for the end
  const puzzle = usePuzzle((s) => !!s.now)
  const waitFor = useWaitingFor(!!g && !g.prompt && !g.watching && !g.replay)
  if (!game) return null
  const state = game.state
  const prompt = game.prompt
  const active = state?.players.find((p) => p.id === state.activePlayerId)
  const me = state?.players.find((p) => p.you)
  // like the original: Undo is offered while the engine holds saved states and nothing is on the stack, and only when you
  // have priority (a prompt to pay or to pick a target cannot be undone, the engine is waiting inside the cast)
  const canUndo = !!me && (me.statesSaved ?? 0) > 0 && (state?.stack.length ?? 0) === 0 && !game.over
  const onStack = state?.stack.length ?? 0
  const stackChip =
    onStack > 0 ? (
      <span className="stack-chip" data-testid="stack-chip" title="Spells and abilities waiting to resolve, passing priority resolves the top one">
        {onStack} on the stack
      </span>
    ) : null
  const tint = phaseTint(state?.step)
  // no active player yet while the opening hands are kept or sent back
  const turnChip = state ? (
    <span className={`turn-chip ${active ? (active.you ? 'mine' : 'theirs') : 'start'}`} data-testid="turn-chip">
      {active ? (
        <img className="chip-avatar" src={avatarOf(active)} alt="" draggable={false} />
      ) : (
        // two fanned cards in the avatar's place
        <svg className="chip-avatar chip-icon" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="3.2" y="3.6" width="6" height="8.4" rx="1" transform="rotate(-14 6.2 7.8)" />
          <rect x="6.6" y="3.6" width="6" height="8.4" rx="1" transform="rotate(12 9.6 7.8)" />
        </svg>
      )}
      {active ? (active.you ? 'Your turn' : `${active.name}'s turn`) : 'Opening hands'}
    </span>
  ) : null

  // after an answer the bar keeps the shape of the prompt it answered, buttons disabled, until the next prompt arrives:
  // swapping to a button-less layout in between made the buttons jump on every step
  const shown = prompt ?? (game.over ? null : game.answered) ?? null
  const idle = !prompt
  if (paying.lands && state && (!prompt || prompt.type === 'GAME_PLAY_MANA')) {
    // one steady line for the whole payment, not a new question for every land
    const down = paying.lands.filter((id) => me?.battlefield.find((c) => c.id === id)?.permanent?.tapped).length
    return (
      <div className={`prompt active paying tint-${tint} ${active?.you ? 'mine' : ''}`} data-testid="prompt-paying">
        <div className="prompt-title">
          {turnChip}
          <span className="prompt-text" role="status">
            Paying for {paying.name || 'your spell'}
          </span>
        </div>
        <div className="prompt-sub">{stepLabel(state.step)}</div>
        <div className="prompt-buttons">
          <span className="pay-steps" aria-hidden="true">
            {paying.lands.map((id, i) => (
              <i key={id} className={i < down ? 'on' : ''} />
            ))}
          </span>
          <button disabled={down === paying.lands.length} onClick={stopAutoTap}>
            I'll tap the rest
          </button>
        </div>
      </div>
    )
  }
  if (!shown && waitFor) return <WaitingLine holder={waitFor}>{stackChip}</WaitingLine>
  if (!shown) {
    return (
      <div className="prompt waiting" data-testid="prompt-waiting">
        <div className="prompt-title">{game.over ? 'The game is over' : game.info ? <Rich html={waitText(game.info)} /> : 'Waiting…'}</div>
        <div className="prompt-sub">{!game.over && state && <>{turnChip} {stepLabel(state.step)}</>}</div>
        <div className="prompt-buttons">
          {/* the result dialog was put away to look at the table */}
          {game.over && !puzzle && (
            <>
              <button onClick={() => (showResult(null), useUi.setState({ resultNowFor: game.gameId }))} data-testid="show-result">
                Show the result
              </button>
              <button className="primary" onClick={leave} data-testid="leave-game">
                Back to the lobby
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  // the opening hand and who plays first are asked over the table (Opening), the bar only says so
  const opening = openingKind(shown)
  const e = shown.event
  const options = e.options ?? {}
  const line = askLine(e) || promptText(String(options.header ?? options.title ?? ''))
  const right = options['UI.right.btn.text']
  // the primary button is always first and the escape button second, whatever the prompt
  // key: the shortcut in useGameKeys that presses this button, shown small beside the label
  const primary = (label: ReactNode, testId: string, answer: () => void, key?: string) => (
    <button className="primary" data-testid={testId} disabled={idle} onClick={answer}>
      {label}
      {key && <kbd aria-hidden>{key}</kbd>}
    </button>
  )
  const secondary = (label: ReactNode, answer: () => void, testId?: string, key?: string) => (
    <button data-testid={testId} disabled={idle} onClick={answer}>
      {label}
      {key && <kbd aria-hidden>{key}</kbd>}
    </button>
  )
  const waitingTitle = game.info ? <Rich html={waitText(game.info)} /> : 'Waiting…'
  const autoPassBox = (
    <label className="auto-pass" title="Pass priority for you on an opponent's turn. It still stops to declare blockers, or when something is on the stack to respond to.">
      <input type="checkbox" checked={autoPass} onChange={() => setUi({ autoPass: !autoPass })} data-testid="auto-pass" />{' '}
      <span>
        Auto-pass<span className="wide"> their turn</span>
      </span>
    </label>
  )
  if (waitFor)
    return (
      <WaitingLine holder={waitFor}>
        {stackChip}
        {autoPassBox}
      </WaitingLine>
    )

  return (
    <div className={`prompt ${idle ? 'waiting answered' : `active tint-${tint}${active?.you ? ' mine' : ''}${respond ? ' respond' : ''}`}`} data-prompt={idle ? undefined : shown.type} data-testid={idle ? 'prompt-waiting' : 'prompt'}>
      <div className="prompt-title">
        {/* whose turn it is stays in sight, the line below gives way to the engine's hints */}
        {turnChip}
        <span className="prompt-text" title={idle ? undefined : plain(line)} key={idle && shown.type !== 'GAME_PLAY_MANA' ? 'idle' : String(e.message || e.choice?.message || '')}>{idle && shown.type !== 'GAME_PLAY_MANA' ? waitingTitle : <Rich html={opening === 'hand' ? 'Keep or mulligan your opening hand' : opening ? 'Choose who plays first' : line || shown.type} />}</span>
        {respond && (
          <span className="respond-chip" data-testid="respond-chip">
            <span className="dot" />
            Your priority
          </span>
        )}
      </div>
      {/* one polite announcement per new question */}
      <span className="sr-only" role="status" data-testid="prompt-live">
        {idle ? '' : plain(line)}
      </span>
      <div className="prompt-sub">
        {/* in place of the turn, so the bar keeps its height and its buttons stay put */}
        {!idle && game.hint ? (
          <span className="prompt-hint" data-testid="prompt-hint">
            <Rich html={game.hint} />
          </span>
        ) : fight && state ? (
          <span className="forecast" title="Worked out from power, toughness and keywords. Other effects can still change it." data-testid="forecast">
            {forecastLine(state, fight)}
          </span>
        ) : (
          // the rail names the step too, so the warning takes its place
          state && (idle || !back.length) && stepLabel(state.step)
        )}{' '}
        {!idle && !game.hint && !fight && back.length > 0 && (
          <span className="swing" title="The power of every creature they have that may attack, if you block nothing" data-testid="swing">
            Can hit you: {back.map((b, i) => (
              <span key={b.id} className={b.lethal ? 'lethal' : undefined}>
                {i > 0 && ' · '}
                <b>{[b.damage || '', b.poison ? `${b.poison} poison` : ''].filter(Boolean).join(' + ')}</b>
                {b.lethal && ' (lethal)'} from {b.name}
              </span>
            ))}
          </span>
        )}
        {stackChip}
        {stopped && (
          <span className="repeat-stopped" role="status" data-testid="repeat-stopped">
            {stopped}
          </span>
        )}
      </div>
      <div className="prompt-buttons">
        {/* auto-pass, then the answers, then Undo, side by side */}
        {/* before the first turn the question needs the room */}
        {active && !opening && autoPassBox}
        <RepeatChip />
        {shown.type === 'GAME_SELECT' && (
          <>
            {/* Done finishes declaring attackers or blockers; any other plain select is a pass */}
            {primary(optionIds(shown, 'possibleAttackers').length || optionIds(shown, 'possibleBlockers').length ? 'Done' : 'Pass priority', 'done', () => void answerBoolean(true), '↵ ␣')}
            {e.specialButton ? secondary(e.specialButton, () => void answerString('special'), 'special') : null}
            {e.specialButton === 'All attack' && <span className="prompt-hint pile-hint">Shift-click a pile to send all of it</span>}
          </>
        )}

        {shown.type === 'GAME_TARGET' && !opening && !(e.cards && e.cards.length > 0) && (
          <>
            {/* the engine reads Done and Cancel alike here, so there is one button that says which it is; the original sends
                false for both, a true was left over and passed priority */}
            {e.flag === false && right && primary(stopLabel(shown), 'done', () => void answerBoolean(false), '↵ ␣')}
            {e.flag === false && !right && secondary('Cancel', () => void answerBoolean(false), 'done', 'Esc')}
            {repeatable(shown, state?.stack) ? <RepeatBox /> : e.flag !== false && <span className="prompt-hint">{active ? 'Click a highlighted card or player' : 'Click a card'}</span>}
            {e.flag === false && /attacker to block/i.test(e.message ?? '') && (e.targets ?? []).length === 0 && (
              <span className="prompt-hint" data-testid="cannot-block">
                No attacker can be blocked by this creature. Press {stopLabel(shown)} and pick another blocker.
              </span>
            )}
          </>
        )}

        {shown.type === 'GAME_PLAY_MANA' && (
          <>
            {secondary('Cancel', () => void answerBoolean(false), undefined, 'Esc')}
            {e.specialButton ? secondary(e.specialButton, () => void answerString('special'), 'special') : null}
            {secondary('Tap lands', () => void autoTap(), 'tap-lands', keyFor('w', keys).toUpperCase())}
            <span className="prompt-hint">Click your untapped lands, or a color in your mana pool</span>
          </>
        )}
        {!opening && <button
          className="undo"
          data-testid="undo"
          title="Take back your last action"
          disabled={idle || shown.type !== 'GAME_SELECT' || !canUndo || !!shown.event.options?.possibleBlockers}
          onClick={async () => {
            await playerAction('UNDO', null, true)
            // the engine keeps waiting on the attack prompt it sent before the undo, whose list of creatures no longer fits
            // the board; an empty answer makes it ask again with a fresh one. Blocks have no undo, Reset blocks takes them back
            if (state?.step === 'DECLARE_ATTACKERS') await useStore.getState().answerUuid(null)
          }}
        >
          Undo
          <kbd aria-hidden>{keyFor('u', keys).toUpperCase()}</kbd>
        </button>}
      </div>
    </div>
  )
}

/** "Same target for the next N": the target you click next answers this prompt that many times, or until the stack is empty */
function RepeatBox() {
  const count = useUi((s) => s.repeatCount)
  const set = (repeatCount: number | 'all') => useUi.setState({ repeatCount })
  return (
    <span className="repeat-box" title="The target you click next also answers this same question the next times it is asked, while it stays a legal target" data-testid="repeat-box">
      Same target for the next
      <input type="number" min={1} value={count === 'all' ? '' : count} placeholder="all" onChange={(e) => set(Math.max(1, Number(e.target.value) || 1))} aria-label="How many times to use the target you click next" data-testid="repeat-count" />
      <button className={count === 'all' ? 'on' : ''} aria-pressed={count === 'all'} onClick={() => set(count === 'all' ? 1 : 'all')} data-testid="repeat-all">
        All
      </button>
    </span>
  )
}

/** a target being reused, with how many answers it has left */
function RepeatChip() {
  const repeat = useUi((s) => s.repeatTarget)
  if (!repeat) return null
  return (
    <span className="repeat-chip" role="status" data-testid="repeat-chip">
      → {repeat.name} · {repeat.left === 'all' ? 'all' : `${repeat.left} left`}
      <button onClick={() => useUi.setState({ repeatTarget: null })} title="Stop reusing this target (F3 stops everything)">
        Cancel
      </button>
    </span>
  )
}
