/** short: the diamond alone, for a card too small to carry the word */
export function PrismBadge({ short = false }: { short?: boolean }) {
  return (
    <span className={short ? 'prism-badge short' : 'prism-badge'} title="Implemented by Prism. Awaiting upstream XMage support." aria-label={short ? 'Prism' : undefined}>
      {short ? null : '◆ Prism'}
    </span>
  )
}
