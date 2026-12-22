import type { CSSProperties } from 'react'

/**
 * A number whose digits turn like a counter's when it changes. The digits themselves stay in the page as text, unseen,
 * for screen readers and for copying; the turning strip is drawn by CSS (next.css).
 */
export function LifeRoll({ value }: { value: number }) {
  const text = String(value)
  return (
    <span className="life-roll">
      {[...text].map((c, i) => (
        // counted from the right, so 10 to 9 turns the ones and drops the tens
        <i key={text.length - i} style={/\d/.test(c) ? ({ '--d': c } as CSSProperties) : undefined} className={/\d/.test(c) ? 'dg' : undefined}>
          {c}
        </i>
      ))}
    </span>
  )
}
