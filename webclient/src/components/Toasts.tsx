import { CloseIcon } from './icons'

export interface ToastItem {
  key: string
  text: string
  kind: 'ok' | 'bad'
  onClose: () => void
  testId?: string
  /** a line under the text, such as "click to close" for one that stays */
  note?: string
}

/** The messages at the bottom right, stacked so two never cover each other; a click or the × closes one. */
export function Toasts({ items }: { items: ToastItem[] }) {
  if (!items.length) return null
  return (
    <div className="toasts">
      {items.map((t) => (
        <div key={t.key} className={`toast ${t.kind}`} role={t.kind === 'bad' ? 'alert' : 'status'} onClick={t.onClose} title="Click to close" data-testid={t.testId}>
          <span className="toast-icon" aria-hidden="true">
            {t.kind === 'ok' ? '✓' : '!'}
          </span>
          <span className="toast-text">
            {t.text}
            {t.note && <span className="toast-close"> ({t.note})</span>}
          </span>
          <button className="toast-x" aria-label="Close" onClick={(e) => (e.stopPropagation(), t.onClose())}>
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
