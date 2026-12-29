import { useState } from 'react'
import { Modal } from '../../components/game/Modal'
import { LEGAL_CHANGE as change, legalSeen, useLegalNews } from '../../lib/legal'

/** Says once, on any page of the lobby, that the Terms or Privacy page changed. */
export function LegalNotice() {
  const news = useLegalNews((s) => s.news)
  const [open, setOpen] = useState(false)
  if (!news) return null
  return (
    <>
      <div className="lobby-offer" role="status" data-testid="legal-notice">
        <b>
          {change.what} changed on {change.date}.
        </b>
        <span className="spacer" />
        <button onClick={() => setOpen(true)}>What changed</button>
        <button className="primary" onClick={legalSeen}>
          OK
        </button>
      </div>
      {open && (
        <Modal title="What changed" onClose={legalSeen} testId="legal-changes" footer={<button className="primary" onClick={legalSeen}>OK</button>}>
          <ul>
            {change.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <p>
            <a href={change.href} onClick={legalSeen}>
              Read the whole page
            </a>
          </p>
        </Modal>
      )}
    </>
  )
}
