import { type CSSProperties, useRef } from 'react'
import { useSettings } from '../../lib/useSettings'

export const splitRows = (split: number) => ({ gridTemplateRows: `minmax(0, ${1 - split}fr) minmax(0, ${split}fr)`, '--line': `${(1 - split) * 100}%` }) as CSSProperties

/** The line between the opponents' boards and yours: drag it, or use the arrow keys, to give one side more room. */
export function SplitBar() {
  const split = useSettings((s) => s.ui.boardSplit)
  const dragging = useRef(false)
  const set = (share: number) => useSettings.getState().setUi({ boardSplit: Math.min(0.75, Math.max(0.25, share)) })
  const shareAt = (bar: HTMLElement, y: number) => {
    const table = bar.closest('.table, .ph-boards')!.getBoundingClientRect()
    return (table.bottom - y) / table.height
  }
  const keys: Record<string, number> = { ArrowUp: 0.05, ArrowDown: -0.05 }
  return (
    <div
      className="split-bar"
      role="separator"
      tabIndex={0}
      aria-label="Your share of the table"
      aria-orientation="horizontal"
      aria-valuemin={25}
      aria-valuemax={75}
      aria-valuenow={Math.round((split || 0.5) * 100)}
      aria-valuetext={split ? `${Math.round(split * 100)}%` : 'Automatic'}
      title="Drag to resize the two sides, double-click for automatic"
      // a double click would select the text around, and the next drag would pull that text along
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => dragging.current && set(shareAt(e.currentTarget, e.clientY))}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onDoubleClick={() => useSettings.getState().setUi({ boardSplit: 0 })}
      onKeyDown={(e) => {
        if (!(e.key in keys)) return
        e.preventDefault()
        e.stopPropagation()
        set((split || shareAt(e.currentTarget, e.currentTarget.getBoundingClientRect().top + 6)) + keys[e.key])
      }}
      data-testid="split-bar"
    />
  )
}
