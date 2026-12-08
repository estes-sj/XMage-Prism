import { useId, type ReactNode } from 'react'

/** The house mark for a wait: a gold sweep round a rune circle, ticks turning the other way, a breathing triangle. SVG and CSS only. */
export function RuneMark({ size = 64, small }: { size?: number; small?: boolean }) {
  const gold = useId()
  return (
    <svg className={`rune-mark ${small ? 'small' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset=".5" stopColor="#d8a63f" />
          <stop offset="1" stopColor="#7a5418" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" className="outer" />
      <circle cx="32" cy="32" r="28" className="sweep" pathLength="100" stroke={`url(#${gold})`} />
      {!small && (
        <>
          <g className="ticks">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M32 9 l0 5 M30 11 l4 2" transform={`rotate(${i * 30} 32 32)`} />
            ))}
          </g>
          <circle cx="32" cy="32" r="18" className="inner" />
          <path className="core" d="M32 22 L40 36 L24 36 Z" />
        </>
      )}
    </svg>
  )
}

/**
 * The wait between a click and the next screen: the rune mark, what is happening, and optionally the steps of it (done,
 * now, to come) and buttons. `delay` keeps a quick wait from flashing up at all.
 */
export function Loading({ label, detail, overlay, steps, at = 0, delay, children }: { label: string; detail?: string; overlay?: boolean; steps?: string[]; at?: number; delay?: boolean; children?: ReactNode }) {
  return (
    <div className={`${overlay ? 'loading-veil' : 'loading-block'} ${delay ? 'delayed' : ''}`} role="status" aria-live="polite" data-testid="loading">
      <RuneMark size={overlay ? 76 : 64} />
      <span className="loading-label">{label}</span>
      {detail && <span className="loading-detail">{detail}</span>}
      {steps && (
        <ol className="loading-steps">
          {steps.map((s, i) => (
            <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}>
              <span className="dot" />
              {s}
            </li>
          ))}
        </ol>
      )}
      {children && <div className="row">{children}</div>}
    </div>
  )
}

/** the mark alone, small, to sit inside a button or a banner */
export const Spinner = () => <RuneMark size={15} small />
