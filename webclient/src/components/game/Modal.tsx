import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon } from '../icons'

interface Props {
  title: ReactNode
  children: ReactNode
  /** omit for a dialog that must be answered */
  onClose?: () => void
  wide?: boolean
  footer?: ReactNode
  testId?: string
  /** extra classes on the backdrop, to restyle one kind of dialog */
  className?: string
}

/** open dialogs, newest last: only the top one answers keys, so Escape closes one dialog at a time and Tab traps don't fight */
const stack: object[] = []
/** when the last dialog closed: one that opens right after it (the next question of a chain) appears without the rise */
let lastClose = 0

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/** A centered dialog. The page behind stays visible and hover still works, so cards can be read while choosing. */
export function Modal({ title, children, onClose: close, wide, footer, testId, className }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const head = useId()
  const [me] = useState(() => ({}))
  // the X, Escape and a click outside play a short exit before the dialog is taken away
  const [leaving, setLeaving] = useState(false)
  const onClose = close && (() => {
    if (leaving) return
    if (document.documentElement.dataset.motion !== 'on') return close()
    setLeaving(true)
    setTimeout(close, 160)
  })
  const [chained] = useState(() => performance.now() - lastClose < 700)
  useEffect(() => {
    stack.push(me)
    return () => {
      stack.splice(stack.indexOf(me), 1)
      lastClose = performance.now()
    }
  }, [me])
  // the keyboard goes to the dialog (unless a field in it took the focus itself), and back where it was afterwards
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    if (!box.current?.contains(document.activeElement)) box.current?.focus()
    return () => before?.focus?.()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return
      if (e.key === 'Escape' && onClose) onClose()
      if (e.key !== 'Tab' || !box.current) return
      // Tab stays in the dialog, as aria-modal promises: it wraps at either end, and a focus that fell out (the element
      // that had it was redrawn) comes back
      const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const inside = box.current.contains(document.activeElement)
      if (!inside || (e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, me])

  // portalled: a panel with backdrop-filter becomes the containing block of fixed children, which pushed lobby dialogs off-centre
  return createPortal(
    <div className={`modal-backdrop ${chained ? 'chained' : ''} ${leaving ? 'leaving' : ''} ${className ?? ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={box} tabIndex={-1} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={head} data-testid={testId}>
        <header className="modal-head">
          <h2 id={head}>{title}</h2>
          {onClose && (
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <CloseIcon size={16} />
            </button>
          )}
        </header>
        <div className="modal-body" tabIndex={0}>
          {children}
        </div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
