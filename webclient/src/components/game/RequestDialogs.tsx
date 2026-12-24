import { useStore } from '../../state/store'
import { Modal } from './Modal'

/**
 * Questions the engine asks outside the normal prompts. A player's request (a rollback, a look at your hand) is a small
 * card in the corner, so the game goes on until you answer it; a notice from the server is a window.
 */
export function RequestDialogs() {
  const request = useStore((s) => s.requests[0])
  const answer = useStore((s) => s.answerRequest)
  if (!request) return null
  const text = request.message.replace(/<[^>]*>/g, '')
  if (request.buttons.length)
    return (
      <section className="request-card" role="alertdialog" aria-label={request.title} aria-live="polite" data-testid="user-request">
        <h2>{request.title}</h2>
        <p>{text}</p>
        <div className="row">
          {request.buttons.map((b, i) => (
            <button key={i} className={i === 0 ? 'primary' : ''} data-action={b.action ?? ''} onClick={() => void answer(request, b.action)}>
              {{ Accept: 'Allow', Reject: 'Deny' }[b.text] ?? b.text}
            </button>
          ))}
        </div>
      </section>
    )
  return (
    <Modal
      title={request.title}
      testId="user-request"
      footer={
        <button className="primary" onClick={() => void answer(request, null)}>
          OK
        </button>
      }
    >
      <p>{text}</p>
    </Modal>
  )
}
