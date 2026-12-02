import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Modal } from '../../components/game/Modal'
import { PROTOCOL_VERSION } from '../../protocol/messages'
import { MAX_IMAGES, toPicture, type Picture } from '../../lib/feedbackImages'

const DEVS =
  'BetaSteward, Noxx, Eugen.Rivniy, North, LevelX2, Jeff, Plopman, dustinconrad, emerald000, fireshoes, lunaskyrise, mnapoleon, jgod, LoneFox, drmDev, spjspj, TheElk801, L_J, JayDi85, jmharmon, Ketsuban, hitch17, weirddan455'

export function AboutDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [version, setVersion] = useState('')
  useEffect(() => {
    void rpc<{ version: string }>('serverMessages').then((r) => setVersion(r.version), () => {})
  }, [rpc])
  return (
    <Modal title="About XMage" onClose={onClose} testId="about" footer={<button className="primary" onClick={onClose}>Close</button>}>
      <p>
        <strong>XMage</strong> server {version || '…'}, web client protocol {PROTOCOL_VERSION}.
      </p>
      <p className="muted">Courtesy of BetaSteward and the XMage developers. Site: xmage.today.</p>
      <p className="small-text">{DEVS} and hundreds of other developers, see github.com/magefree/mage/graphs/contributors.</p>
    </Modal>
  )
}

const TYPES = ['Bug or "something doesn\'t work"', 'Feature or "I need that function"', 'Thank you or "Devs, you are so cool!"', 'Question or "I\'m so curious about"']

/** Sends feedback to the server's list and to the Discord channel of the people who run this server, with up to three pictures. */
export function FeedbackDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [type, setType] = useState(TYPES[0])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState('')
  const [pictures, setPictures] = useState<Picture[]>([])
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [done, setDone] = useState(false)

  const add = async (files: FileList | null) => {
    setProblem('')
    const chosen = Array.from(files ?? []).slice(0, MAX_IMAGES - pictures.length)
    if ((files?.length ?? 0) > chosen.length) setProblem(`At most ${MAX_IMAGES} pictures.`)
    setBusy(true)
    try {
      const added = await Promise.all(chosen.map(toPicture))
      setPictures((p) => [...p, ...added])
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  const send = async () => {
    setBusy(true)
    setProblem('')
    try {
      await rpc('feedback', { type, title, message, contact, images: pictures.map((p) => ({ data: p.data })) })
      setDone(true)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title="Feedback"
      onClose={onClose}
      testId="feedback"
      footer={
        done ? (
          <button className="primary" onClick={onClose}>Close</button>
        ) : (
          <button className="primary" disabled={busy || !title.trim() || !message.trim()} onClick={() => void send()} data-testid="feedback-send">
            {busy ? 'Sending…' : 'Send'}
          </button>
        )
      }
    >
      {done ? (
        <p data-testid="feedback-done">Thank you. Your feedback was sent to the people who run this server.</p>
      ) : (
        <div className="settings-col">
          <label className="row-field">
            <span>Kind</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="row-field">
            <span>Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          </label>
          <label className="row-field">
            <span>Name or email (optional)</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={100} placeholder="So we can get back to you" />
          </label>
          <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3500} placeholder="What happened, or what would you like?" />
          <div className="feedback-pictures">
            {pictures.map((p, i) => (
              <figure key={p.url} className="feedback-picture">
                <img src={p.url} alt={p.name} />
                <button className="small" onClick={() => setPictures((list) => list.filter((_, k) => k !== i))} aria-label={`Remove ${p.name}`}>
                  Remove
                </button>
              </figure>
            ))}
            {pictures.length < MAX_IMAGES && (
              <label className="small feedback-add">
                <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden disabled={busy} onChange={(e) => void add(e.target.files).then(() => (e.target.value = ''))} data-testid="feedback-file" />
                Add pictures ({pictures.length}/{MAX_IMAGES})
              </label>
            )}
          </div>
          <p className="muted small-text">Up to {MAX_IMAGES} pictures, such as screenshots. Big ones are shrunk before sending.</p>
          {problem && <p className="bad" role="alert">{problem}</p>}
        </div>
      )}
    </Modal>
  )
}
