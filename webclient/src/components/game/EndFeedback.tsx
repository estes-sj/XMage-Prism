import { useState } from 'react'
import { aboutDevice } from '../../lib/device'
import { useStore } from '../../state/store'

// what was typed for the last game: the card closes for a look at the table and opens again
let kept = { gameId: '', text: '', sent: false }

/** Under the result: a few words to the people who run this server, sent with what game it was. */
export function EndFeedback({ gameId, about }: { gameId: string; about: string }) {
  const [now, setNow] = useState(() => (kept.gameId === gameId ? kept : { gameId, text: '', sent: false }))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const change = (part: Partial<typeof kept>) => setNow((kept = { ...now, ...part }))
  const send = async () => {
    setBusy(true)
    setProblem('')
    try {
      await useStore.getState().rpc('feedback', { type: 'After a game', title: about, message: now.text, device: await aboutDevice() })
      change({ sent: true })
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  if (now.sent)
    return (
      <p className="end-feedback" role="status" data-testid="end-feedback-done">
        Thank you. Your feedback was sent to the people who run this server.
      </p>
    )
  return (
    <form className="end-feedback" data-testid="end-feedback" onSubmit={(e) => (e.preventDefault(), void send())}>
      <label>
        <span>How was this game? Tell us what you liked, or what went wrong.</span>
        <textarea rows={2} maxLength={3500} value={now.text} onChange={(e) => change({ text: e.target.value })} placeholder="Goes to the people who run this server, with your name, browser and screen size" />
      </label>
      {now.text.trim() && (
        <button type="submit" disabled={busy} data-testid="end-feedback-send">
          {busy ? 'Sending…' : 'Send feedback'}
        </button>
      )}
      {problem && <p className="bad" role="alert">{problem}</p>}
    </form>
  )
}
