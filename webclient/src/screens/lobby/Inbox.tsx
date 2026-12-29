import { useEffect, useState } from 'react'
import { Modal } from '../../components/game/Modal'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { guestInbox } from '../../lib/guestInbox'

/** Feedback as the people who run the server get it, see feedbackList in the wire protocol. */
interface Entry {
  id: string
  name: string
  kind: string
  title: string
  message: string
  contact: string
  at: number
  canAnswer: boolean
  answered: boolean
}

const when = (at: number) => new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))
export const useNewAnswers = () => useStore((s) => s.inbox?.messages.filter((m) => !m.read).length ?? 0)

/** Asks for the inbox once signed in, a guest's when this browser has one, and says on the lobby page that an answer waits. */
export function InboxBar() {
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const load = useStore((s) => s.inboxCall)
  const fresh = useNewAnswers()
  useEffect(() => {
    if ((registered || guestInbox()) && !remote) void load('inbox').catch(() => undefined)
  }, [registered, remote, load])
  if (!fresh) return null
  return (
    <div className="lobby-offer" role="status" data-testid="inbox-bar">
      <b>{fresh === 1 ? 'Your feedback has an answer.' : `Your feedback has ${fresh} new answers.`}</b>
      <span className="spacer" />
      <button className="primary" onClick={() => useUi.setState({ inboxOpen: true })}>
        Read
      </button>
    </div>
  )
}

/** Answers from the people who run the server, for this player only. */
export function InboxDialog({ onClose }: { onClose: () => void }) {
  const registered = useStore((s) => s.registered)
  const messages = useStore((s) => s.inbox?.messages ?? [])
  // what was new when the window opened keeps its mark while it is open
  const [fresh] = useState(() => new Set(messages.filter((m) => !m.read).map((m) => m.at)))
  const unread = useNewAnswers()
  useEffect(() => {
    if (unread) void useStore.getState().inboxCall('inboxRead').catch(() => undefined)
  }, [unread])
  return (
    <Modal title="Inbox" onClose={onClose} testId="inbox" footer={<button className="primary" onClick={onClose}>Close</button>}>
      {!messages.length && <p className="muted">Nothing here yet. When the people who run this server answer your feedback, you read it here.</p>}
      {[...messages].reverse().map((m) => (
        <article key={`${m.at}`} className="inbox-item" data-testid="inbox-message">
          <h3>
            {m.about} {fresh.has(m.at) && <small className="ok">new</small>}
          </h3>
          <p>{m.text}</p>
          <small className="muted">{when(m.at)}</small>
        </article>
      ))}
      {messages.length > 0 && <p className="muted small-text">{registered ? 'Only you see this.' : 'It stays in this browser for 30 days. Create an account to keep it.'} To write back, send feedback again.</p>}
    </Modal>
  )
}

/** For the names in FEEDBACK_NAMES: the newest feedback, each with a box for an answer. */
export function AnswerDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [list, setList] = useState<Entry[] | null>(null)
  const [problem, setProblem] = useState('')
  const [open, setOpen] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    void rpc<{ list: Entry[] }>('feedbackList').then((r) => setList(r.list), (e: unknown) => setProblem(errorText(e)))
  }, [rpc])
  const send = async (id: string) => {
    setBusy(true)
    setProblem('')
    try {
      await rpc('feedbackAnswer', { id, text })
      setList((l) => l?.map((f) => (f.id === id ? { ...f, answered: true } : f)) ?? null)
      setOpen('')
      setText('')
    } catch (e) {
      setProblem(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title="Answer feedback" onClose={onClose} testId="answers" footer={<button onClick={onClose}>Close</button>}>
      {problem && <p className="bad" role="alert">{problem}</p>}
      {list?.length === 0 && <p className="muted">No feedback yet.</p>}
      {list?.map((f) => (
        <article key={f.id} className="inbox-item" data-testid="answer-item">
          <h3>
            {f.title} {f.answered && <small className="ok">answered</small>}
          </h3>
          <small className="muted">
            {f.name} · {f.kind} · {when(f.at)}
            {f.contact && ` · ${f.contact}`}
          </small>
          <p>{f.message}</p>
          {!f.canAnswer ? (
            <small className="muted">Sent as a guest. The number of their inbox is in the Discord post.</small>
          ) : open === f.id ? (
            <form onSubmit={(e) => (e.preventDefault(), void send(f.id))}>
              <textarea autoFocus rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} aria-label={`Your answer to ${f.name}`} />
              <button className="small primary" disabled={busy || !text.trim()}>{busy ? 'Sending…' : 'Send'}</button>
            </form>
          ) : (
            <button className="small" onClick={() => (setOpen(f.id), setText(''))}>
              {f.answered ? 'Answer again' : 'Answer'}
            </button>
          )}
        </article>
      ))}
    </Modal>
  )
}
