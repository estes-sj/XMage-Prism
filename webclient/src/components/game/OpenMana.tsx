import { ManaSymbol } from '../../lib/richText'
import type { availableMana } from '../../lib/openMana'

/** The mana a player's untapped permanents can make, by color. */
export function OpenMana({ mana }: { mana: ReturnType<typeof availableMana> }) {
  const syms = (['W', 'U', 'B', 'R', 'G', 'C'] as const).filter((s) => mana.colors[s] > 0)
  return (
    <span className="tracker-mana">
      {syms.map((s) => (
        <span key={s} className="tracker-sym">
          <ManaSymbol symbol={s} size={13} />
          {mana.colors[s]}
        </span>
      ))}
      {mana.any > 0 && <span className="tracker-sym any">any {mana.any}</span>}
      {!syms.length && !mana.any && 'none'}
    </span>
  )
}
