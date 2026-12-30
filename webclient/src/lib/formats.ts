/** A format with a button in the lobby: its games for two and for more, and what a new player should know. */
export interface Format {
  name: string
  deckType: string
  two?: string
  many?: string
  group: string
  about: string
}

const sixty = (name: string, about: string): Format => ({ name, deckType: `Constructed - ${name}`, two: 'Two Player Duel', many: 'Free For All', group: '60 cards', about })
const COMMANDER = 'Led by a commander'
const OTHER = 'Something different'

/** Every one has a ready-made or random legal deck on the server (BotDecks.make), for you and for the computers. */
export const FORMATS: Format[] = [
  { name: 'Brawl', deckType: 'Variant Magic - Brawl', two: 'Brawl Two Player Duel', many: 'Brawl Free For All', group: COMMANDER, about: '60 cards, one of each, led by a legendary creature. Only cards from the newest sets.' },
  { name: 'Oathbreaker', deckType: 'Variant Magic - Oathbreaker', two: 'Oathbreaker Two Player Duel', many: 'Oathbreaker Free For All', group: COMMANDER, about: '60 cards, one of each, led by a planeswalker with a spell of its own to cast again and again.' },
  { name: 'Duel Commander', deckType: 'Variant Magic - Duel Commander', two: 'Commander Two Player Duel', group: COMMANDER, about: 'Commander for two, with its own list of banned cards.' },
  { name: 'Tiny Leaders', deckType: 'Variant Magic - Tiny Leaders', two: 'Tiny Leaders Two Player Duel', group: COMMANDER, about: '50 cards, one of each, and nothing costs more than three mana. Quick games.' },
  { name: 'Penny Dreadful Commander', deckType: 'Variant Magic - Penny Dreadful Commander', many: 'Penny Dreadful Commander Free For All', group: COMMANDER, about: 'Commander with cards that cost next to nothing to buy online.' },
  sixty('Standard', '60 cards, up to four of each. Only cards from the newest sets.'),
  sixty('Pioneer', '60 cards, up to four of each, from sets since 2012.'),
  sixty('Modern', '60 cards, up to four of each, from sets since 2003. Fast and strong.'),
  sixty('Pauper', '60 cards, up to four of each. Only commons, so every deck is cheap, but not weak.'),
  sixty('Historic', '60 cards, up to four of each, from sets since 2017.'),
  sixty('Premodern', '60 cards, up to four of each, from 1995 to 2003. Magic as it was.'),
  sixty('Legacy', '60 cards, up to four of each, from all of Magic, without the most powerful cards.'),
  sixty('Vintage', '60 cards from all of Magic, with even the most powerful cards, one of each of those.'),
  { name: 'Momir Basic', deckType: 'Variant Magic - Momir Basic', two: 'Momir Basic Two Player Duel', many: 'Momir Basic Free For All', group: OTHER, about: 'Your deck is only basic lands. Each turn, pay any amount of mana and discard a card for a random creature of that cost.' },
  { name: 'Canadian Highlander', deckType: 'Constructed - Canadian Highlander', two: 'Canadian Highlander Two Player Duel', group: OTHER, about: '100 cards, one of each, from all of Magic. The strongest cards cost points, and you have ten.' },
]
/** the ones that show without More */
export const FIRST_FORMATS = ['Brawl', 'Momir Basic', 'Standard', 'Modern', 'Pauper']
