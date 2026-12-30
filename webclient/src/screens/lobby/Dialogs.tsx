import { useEffect, useState } from 'react'
import { aboutDevice } from '../../lib/device'
import { useStore } from '../../state/store'
import { Modal } from '../../components/game/Modal'
import { PROTOCOL_VERSION } from '../../protocol/messages'
import { MAX_IMAGES, toPicture, type Picture } from '../../lib/feedbackImages'
import { COFFEE_URL, FAN_NOTICE, PATREON_URL, useDiscordUrl, useDocsUrl } from '../../lib/useDocs'
import { CHANGES } from '../../changelog'
import { imageCandidates } from '../../images/resolver'
import type { Card } from '../../protocol/messages'

const ABOUT_ART = imageCandidates({ setCode: 'C16', number: '28' } as Card, 'art_crop')[0] ?? ''

const DEVS =
  'BetaSteward, Noxx, Eugen.Rivniy, North, LevelX2, Jeff, Plopman, dustinconrad, emerald000, fireshoes, lunaskyrise, mnapoleon, jgod, LoneFox, drmDev, spjspj, TheElk801, L_J, JayDi85, jmharmon, Ketsuban, hitch17, weirddan455'

/** Who made this, what runs here: the name over card art, the client and server versions, the docs, and the XMage credits. */
export function AboutDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const docs = useDocsUrl()
  const discord = useDiscordUrl()
  const [version, setVersion] = useState('')
  useEffect(() => {
    void rpc<{ version: string }>('serverMessages').then((r) => setVersion(r.version), () => {})
  }, [rpc])
  return (
    <Modal title="About XMage Prism" onClose={onClose} testId="about" className="about-modal">
      <div className="about-hero" style={{ backgroundImage: `url("${ABOUT_ART}")` }}>
        <span className="wordmark">
          XMage <span>Prism</span>
        </span>
      </div>
      <div className="about-tiles">
        <div>
          <span className="muted small-text">Client</span>
          <b>{CHANGES[0].version}</b>
        </div>
        <div>
          <span className="muted small-text">Server</span>
          <b>{version || '…'}</b>
        </div>
        <div>
          <span className="muted small-text">Web protocol</span>
          <b>{PROTOCOL_VERSION}</b>
        </div>
      </div>
      <p>A browser client for the XMage rules engine. Courtesy of BetaSteward and the XMage developers, xmage.today.</p>
      <p>
        {docs && (
          <a className="button" href={docs} target="_blank" rel="noopener noreferrer">
            Documentation
          </a>
        )}{' '}
        {discord && (
          <a className="button" href={discord} target="_blank" rel="noopener noreferrer">
            Discord
          </a>
        )}{' '}
        <a className="button" href={PATREON_URL} target="_blank" rel="noopener noreferrer">
          Patreon
        </a>{' '}
        <a className="button" href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
          Buy me a coffee
        </a>
      </p>
      <p className="muted small-text">{DEVS} and hundreds of other developers, see github.com/magefree/mage/graphs/contributors.</p>
      <p className="muted small-text">Card images from Scryfall. {FAN_NOTICE}</p>
      <p className="small-text">
        <a href="#/terms">Terms of use and licenses</a> · <a href="#/privacy">Privacy</a>
      </p>
    </Modal>
  )
}

/** the kinds of feedback, as the server's list names them, with the short words on their tiles */
const TYPES: [string, string, string, string][] = [
  ['Bug or "something doesn\'t work"', '🐞', 'Bug', 'something doesn’t work'],
  ['Feature or "I need that function"', '✨', 'Idea', 'I need that function'],
  ['Card Request', '◆', 'Card', 'request a missing card'],
  ['Thank you or "Devs, you are so cool!"', '♥', 'Thanks', 'devs, you are so cool'],
  ['Question or "I\'m so curious about"', '?', 'Question', 'how do I…'],
]

/** Sends feedback to the server's list and to the Discord channel of the people who run this server, with up to three pictures. */
export function FeedbackDialog({ onClose, request }: { onClose: () => void; request?: string }) {
  const send = useStore((s) => s.sendFeedback)
  const inbox = useStore((s) => !s.remote)
  const guest = useStore((s) => !s.registered)
  const [type, setType] = useState(request ? 'Card Request' : TYPES[0][0])
  const [title, setTitle] = useState(request ?? '')
  const [message, setMessage] = useState(request ? 'Please add this card to XMage.' : '')
  const [contact, setContact] = useState('')
  const [pictures, setPictures] = useState<Picture[]>([])
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [done, setDone] = useState(false)
  const [device, setDevice] = useState('')
  const discord = useDiscordUrl()
  useEffect(() => void aboutDevice().then(setDevice), [])

  const add = async (files: FileList | null) => {
    setProblem('')
    const chosen = Array.from(files ?? []).slice(0, MAX_IMAGES - pictures.length)
    if ((files?.length ?? 0) > chosen.length) setProblem(`At most ${MAX_IMAGES} pictures.`)
    setBusy(true)
    try {
      const added = await Promise.all(chosen.map((file) => toPicture(file)))
      setPictures((p) => [...p, ...added])
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  const submit = async () => {
    setBusy(true)
    setProblem('')
    try {
      await send({ type, title, message, contact, device, images: pictures.map((p) => ({ data: p.data })) })
      setDone(true)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title="Send feedback"
      onClose={onClose}
      testId="feedback"
      footer={
        done ? (
          <button className="primary" onClick={onClose}>Close</button>
        ) : (
          <>
            <span className="muted small-text fb-note">Goes to the people who run this server.</span>
            <button onClick={onClose}>Cancel</button>
            <button className="primary" disabled={busy || !title.trim() || !message.trim()} onClick={() => void submit()} data-testid="feedback-send">
              {busy ? 'Sending…' : 'Send'}
            </button>
          </>
        )
      }
    >
      {done ? (
        <p className="done-mark" data-testid="feedback-done">Thank you. Your feedback was sent to the people who run this server.</p>
      ) : (
        <div className="fb-form">
          <div className="fb-kinds" role="radiogroup" aria-label="Kind">
            {TYPES.map(([value, icon, name, hint]) => (
              <button key={value} role="radio" aria-checked={type === value} className={type === value ? 'on' : ''} onClick={() => setType(value)}>
                <span aria-hidden="true">{icon}</span>
                <b>{name}</b>
                <small>{hint}</small>
              </button>
            ))}
          </div>
          <label className="fb-row">
            <span>{type === 'Card Request' ? 'Exact Scryfall card name' : 'Title'}</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          </label>
          <label className="fb-row">
            <span>{type === TYPES[0][0] ? 'What happened' : 'Message'}</span>
            <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3500} placeholder="What happened, or what would you like?" />
          </label>
          <div className="fb-row">
            <span>Pictures</span>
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
              <span className="muted small-text">screenshots help, big ones are shrunk before sending</span>
            </div>
          </div>
          <label className="fb-row">
            <span>Name or email</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={100} placeholder={inbox ? 'optional, an answer comes to your inbox here' : 'optional, if you want an answer'} />
          </label>
          {discord && (
            <p className="muted small-text">
              Rather talk about it? Ask in our{' '}
              <a href={discord} target="_blank" rel="noopener noreferrer" data-testid="feedback-discord">
                Discord server
              </a>
              , where other players can help too.
            </p>
          )}
          {inbox && guest && <p className="muted small-text">An answer shows up in the lobby in this browser, for 30 days. Create an account to keep it.</p>}
          <details className="muted small-text" data-testid="feedback-device">
            <summary>Your browser, screen and graphics settings go along, to help find the problem</summary>
            <p style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{device}</p>
          </details>
          {problem && <p className="bad" role="alert">{problem}</p>}
        </div>
      )}
    </Modal>
  )
}
