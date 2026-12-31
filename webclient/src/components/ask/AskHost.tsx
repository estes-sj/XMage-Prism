import { useState } from 'react'
import { useAsk } from '../../lib/ask'
import { Modal } from '../game/Modal'

/** Shows the open confirm or prompt from lib/ask. Mounted once, at the root. */
export function AskHost() {
  const open = useAsk((s) => s.open)
  if (!open) return null
  // keyed, so a queued question starts with its own field value
  return <AskDialog key={open.id} />
}

function AskDialog() {
  const open = useAsk((s) => s.open)!
  const [text, setText] = useState(open.input?.value ?? '')
  const enter = open.enter ?? open.buttons.find((b) => b.kind === 'primary')?.value
  const press = (value: string) => open.done({ value, text })
  return (
    <Modal
      title={open.title}
      onClose={() => open.done(null)}
      testId="confirm-dialog"
      className="ask"
      footer={open.buttons.map((b) => (
        <button key={b.value} className={b.kind ?? ''} autoFocus={!open.input && b.value === enter && b.kind !== 'danger'} data-testid={b.value === enter ? 'confirm-yes' : `confirm-${b.value}`} onClick={() => press(b.value)}>
          {b.label}
        </button>
      ))}
    >
      {open.text && <p className="ask-text">{open.text}</p>}
      {open.input && (
        <form
          className="ask-field"
          onSubmit={(e) => {
            e.preventDefault()
            if (enter) press(enter)
          }}
        >
          <label>
            {open.input.label}
            <input type={open.input.type ?? 'text'} value={text} maxLength={open.input.maxLength} onChange={(e) => setText(e.target.value)} autoFocus data-testid="confirm-input" />
          </label>
        </form>
      )}
    </Modal>
  )
}
