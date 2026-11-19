import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Modal } from '../../components/game/Modal'
import { PROTOCOL_VERSION } from '../../protocol/messages'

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

/** Sends a note to the server's feedback list, like the original's Feedback dialog. */
export function FeedbackDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [type, setType] = useState(TYPES[0])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const send = async () => {
    await rpc('feedback', { type, title, message, email })
    setDone(true)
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
          <button className="primary" disabled={!title.trim() || !message.trim()} onClick={() => void send()}>
            Send
          </button>
        )
      }
    >
      {done ? (
        <p>Thank you. Your note was sent to the server.</p>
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
            <span>Email (optional)</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
          </label>
          <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What happened, or what would you like?" />
        </div>
      )}
    </Modal>
  )
}
