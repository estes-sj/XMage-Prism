import type { CSSProperties } from 'react'

/** the shield holds four digits, and a longer number cut short there would be a wrong one: 1048576 is 1M, the title says it in full */
export const lifeText = (life: number) =>
  Math.abs(life) < 10_000 ? String(life) : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 0, roundingMode: 'trunc' } as Intl.NumberFormatOptions).format(life)

/**
 * A number whose digits turn like a counter's when it changes. The digits themselves stay in the page as text, unseen,
 * for screen readers and for copying; the turning strip is drawn by CSS (next.css).
 */
export function LifeRoll({ value }: { value: number }) {
  const text = lifeText(value)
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
