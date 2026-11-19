import { useStore } from '../../state/store'
import { Modal } from './Modal'

/** Questions the engine asks outside the normal prompts: a rollback request, a request to see a hand, a server notice. */
export function RequestDialogs() {
  const request = useStore((s) => s.requests[0])
  const answer = useStore((s) => s.answerRequest)
  if (!request) return null
  return (
    <Modal
      title={request.title}
      testId="user-request"
      footer={
        request.buttons.length === 0 ? (
          <button className="primary" onClick={() => void answer(request, null)}>
            OK
          </button>
        ) : (
          <div className="row">
            {request.buttons.map((b, i) => (
              <button key={i} className={i === 0 ? 'primary' : ''} data-action={b.action ?? ''} onClick={() => void answer(request, b.action)}>
                {b.text}
              </button>
            ))}
          </div>
        )
      }
    >
      <p>{request.message.replace(/<[^>]*>/g, '')}</p>
    </Modal>
  )
}
