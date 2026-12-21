/** The variants that have game types of their own, each with the deck rules named after it. Order matters: the longest first. */
const VARIANTS = ['Freeform Unlimited Commander', 'Penny Dreadful Commander', 'Freeform Commander', 'Canadian Highlander', 'Tiny Leaders', 'Oathbreaker', 'Momir Basic', 'Brawl']

/**
 * The deck rules that fit a game type: a variant's game takes its own rules, a Commander game every Commander rule,
 * any other game the constructed, block and limited rules. A game type this does not know keeps every rule.
 */
export function deckTypesFor(gameType: string, all: string[]): string[] {
  const variant = VARIANTS.find((v) => gameType.includes(v))
  const fits = variant
    ? all.filter((d) => d.includes(variant))
    : /Commander/.test(gameType)
      ? all.filter((d) => /Commander/.test(d) && !VARIANTS.some((v) => d.includes(v)))
      : all.filter((d) => !d.startsWith('Variant Magic'))
  return fits.length ? fits : all
}
