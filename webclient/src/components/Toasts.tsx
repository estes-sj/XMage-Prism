import { useEffect, useRef, useState } from 'react'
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
  // a closed toast stays for its exit, in its old place, without its buttons
  const seen = useRef<ToastItem[]>([])
  const [leaving, setLeaving] = useState<ToastItem[]>([])
  useEffect(() => {
    const gone = seen.current.filter((o) => !items.some((t) => t.key === o.key))
    seen.current = items
    if (!gone.length || document.documentElement.dataset.motion !== 'on') return
    setLeaving((l) => [...l, ...gone])
    setTimeout(() => setLeaving((l) => l.filter((x) => !gone.includes(x))), 220)
  }, [items])
  if (!items.length && !leaving.length) return null
  return (
    <div className="toasts">
      {leaving.map((t) => (
        <div key={t.key + ':out'} className={`toast ${t.kind} out`} aria-hidden="true">
          <span className="toast-icon">{t.kind === 'ok' ? '✓' : '!'}</span>
          <span className="toast-text">{t.text}</span>
        </div>
      ))}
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
