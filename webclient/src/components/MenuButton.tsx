import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** A small button that opens a menu beside it. The items get a function that closes it. */
export function MenuButton({ className, label, testId, face, children }: { className: string; label: string; testId: string; face: ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open || !menu.current || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = menu.current
    menu.current.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 8 - w))}px`
    // over a portrait at the foot of a phone, under any other
    menu.current.style.top = `${r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6}px`
    menu.current.querySelector<HTMLElement>('button')?.focus()
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false), ref.current?.focus())
    document.addEventListener('pointerdown', away)
    window.addEventListener('keydown', key, { capture: true })
    return () => {
      document.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', key, { capture: true })
    }
  }, [open])
  return (
    <>
      <button type="button" ref={ref} className={className} title={label} aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={(e) => (e.stopPropagation(), setOpen(!open))} data-testid={testId}>
        {face}
      </button>
      {open &&
        createPortal(
          <div ref={menu} className="context-menu talk-menu" role="menu" aria-label={label} onClick={(e) => e.stopPropagation()} data-testid="talk-menu">
            {children(() => setOpen(false))}
          </div>,
          document.body,
        )}
    </>
  )
}
