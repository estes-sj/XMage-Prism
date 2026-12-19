import { createPortal } from 'react-dom'
import { useState } from 'react'
import { fitInView } from '../../lib/fitInView'
import { useStore } from '../../state/store'
import { useBusy } from '../../lib/useBusy'
import type { Table } from '../../protocol/messages'

/** Add AI ▾: a computer player for the table, the kinds this server has in a menu. */
export function AddAi({ table, label = 'Add AI ▾', className = 'small' }: { table: Table; label?: string; className?: string }) {
  const deckText = useStore((s) => s.deckText)
  const monteCarlo = useStore((s) => s.serverState?.playerTypes?.includes('COMPUTER_MONTE_CARLO') ?? false)
  const addAi = useStore((s) => s.addAi)
  const [busy, run] = useBusy()
  // the table scrolls sideways, which clips anything inside it, so the menu is placed on the screen from the button's position
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null)
  const add = (type: string) => (setMenu(null), void run(() => addAi(table.id, deckText, type)))
  return (
    <span className="menu-anchor">
      <button
        className={className}
        disabled={!deckText.trim() || busy}
        title={deckText.trim() ? undefined : 'Pick a deck first: the computer plays the same one'}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setMenu(menu ? null : { top: r.bottom + 4, right: window.innerWidth - r.right })
        }}
      >
        {label}
      </button>
      {menu &&
        // portalled: a panel with backdrop-filter is the containing block of fixed children
        createPortal(
          <>
            <span className="menu-shield" onClick={() => setMenu(null)} />
            <span className="mini-menu" ref={fitInView} style={{ position: 'fixed', top: menu.top, right: menu.right, left: 'auto' }}>
              <button onClick={() => add('COMPUTER_MAD')}>Computer (mad)</button>
              {monteCarlo && <button onClick={() => add('COMPUTER_MONTE_CARLO')}>Computer (monte carlo)</button>}
            </span>
          </>,
          document.body,
        )}
    </span>
  )
}
