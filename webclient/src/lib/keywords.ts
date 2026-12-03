/**
 * Keyword abilities and their reminder text, for the cards beside the floating preview. A rules line that is only
 * keywords ("Flying, vigilance", "Ward {2}", "Protection from red") yields one entry per keyword; a line with anything
 * else in it is ordinary rules text and yields none.
 */

export interface Keyword {
  name: string
  text: string
  /** an SVG path in a 24×24 box */
  icon: string
}

const ICON = {
  wing: 'M3 14c4 0 7-2 9-6 2 4 5 6 9 6-3 2-6 3-9 3s-6-1-9-3z',
  shield: 'M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z',
  ward: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4',
  sword: 'M14 4h6v6L9 21l-3-3zM5 15l4 4M3 21l3-3',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  skull: 'M12 3a8 8 0 00-5 14v3h10v-3a8 8 0 00-5-14zM9 12h.01M15 12h.01',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  cross: 'M7 7l10 10M17 7L7 17M12 2v4M12 18v4',
  arrow: 'M4 12h14M13 6l6 6-6 6',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4 6.6 19.4l1.3-6L3.4 9.3l6-.7z',
  loop: 'M4 12a8 8 0 0114-5l2-2v6h-6l2-2a5 5 0 10.9 6',
}

type Entry = [pattern: RegExp, name: (m: RegExpMatchArray) => string, text: (m: RegExpMatchArray) => string, icon: string]

const fixed = (word: string, text: string, icon: string): Entry => [new RegExp(`^${word}$`, 'i'), () => word, () => text, icon]

const ENTRIES: Entry[] = [
  fixed('Flying', 'Can only be blocked by creatures with flying or reach.', ICON.wing),
  fixed('Reach', 'Can block creatures with flying.', ICON.wing),
  fixed('Vigilance', 'Attacking does not tap this creature.', ICON.shield),
  fixed('Trample', 'Combat damage beyond what kills its blockers is dealt to the player or planeswalker it attacks.', ICON.arrow),
  fixed('Haste', 'Can attack and use {T} abilities as soon as it comes under your control.', ICON.bolt),
  fixed('First strike', 'Deals combat damage before creatures without first strike.', ICON.sword),
  fixed('Double strike', 'Deals both first-strike and regular combat damage.', ICON.sword),
  fixed('Deathtouch', 'Any amount of damage it deals to a creature is enough to destroy it.', ICON.skull),
  fixed('Lifelink', 'Damage dealt by this also causes its controller to gain that much life.', ICON.heart),
  fixed('Menace', 'Cannot be blocked except by two or more creatures.', ICON.cross),
  fixed('Defender', 'Cannot attack.', ICON.shield),
  fixed('Indestructible', 'Damage and effects that say "destroy" do not destroy it.', ICON.shield),
  fixed('Hexproof', 'Cannot be the target of spells or abilities your opponents control.', ICON.ward),
  fixed('Shroud', 'Cannot be the target of spells or abilities.', ICON.ward),
  fixed('Flash', 'You may cast it any time you could cast an instant.', ICON.bolt),
  fixed('Prowess', 'Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.', ICON.star),
  fixed('Infect', 'Deals damage to creatures as -1/-1 counters and to players as poison counters.', ICON.skull),
  fixed('Wither', 'Deals damage to creatures as -1/-1 counters.', ICON.skull),
  fixed('Persist', 'When it dies, if it had no -1/-1 counters, return it with a -1/-1 counter.', ICON.loop),
  fixed('Undying', 'When it dies, if it had no +1/+1 counters, return it with a +1/+1 counter.', ICON.loop),
  fixed('Changeling', 'Is every creature type.', ICON.star),
  fixed('Convoke', 'Your creatures can help cast this spell: each one you tap pays {1} or one mana of its colour.', ICON.star),
  fixed('Cascade', 'When you cast it, exile cards from the top of your library until a cheaper nonland card, which you may cast free.', ICON.loop),
  fixed('Storm', 'When you cast it, copy it for each spell cast before it this turn.', ICON.bolt),
  fixed('Exalted', 'Whenever a creature you control attacks alone, it gets +1/+1 until end of turn.', ICON.star),
  fixed('Devoid', 'This card has no colour.', ICON.eye),
  fixed('Fear', 'Can only be blocked by artifact and/or black creatures.', ICON.eye),
  fixed('Intimidate', 'Can only be blocked by artifact creatures and creatures that share a colour with it.', ICON.eye),
  fixed('Skulk', 'Cannot be blocked by creatures with greater power.', ICON.eye),
  fixed('Shadow', 'Can only block or be blocked by creatures with shadow.', ICON.eye),
  fixed('Horsemanship', 'Can only be blocked by creatures with horsemanship.', ICON.eye),
  fixed('Banding', 'Can attack or block in a band with other creatures.', ICON.shield),
  fixed('Phasing', 'Phases in or out before you untap during each of your untap steps.', ICON.loop),
  fixed('Living weapon', 'When this Equipment enters, create a 0/0 black Germ token and attach this to it.', ICON.sword),
  [/^Ward (\{.+\}|\d+)$/i, (m) => `Ward ${m[1]}`, (m) => `Whenever this becomes the target of a spell or ability an opponent controls, counter it unless that player pays ${m[1]}.`, ICON.ward],
  [/^Ward[—-](.+)$/i, (m) => `Ward—${m[1]}`, (m) => `Whenever this becomes the target of a spell or ability an opponent controls, counter it unless that player ${m[1].toLowerCase()}.`, ICON.ward],
  [/^Protection from (.+)$/i, (m) => `Protection from ${m[1]}`, (m) => `Cannot be blocked, targeted, dealt damage, enchanted or equipped by anything ${m[1]}.`, ICON.ward],
  [/^Equip (\{.+\})$/i, (m) => `Equip ${m[1]}`, (m) => `${m[1]}: attach to target creature you control. Equip only as a sorcery.`, ICON.sword],
  [/^Kicker (\{.+\})$/i, (m) => `Kicker ${m[1]}`, (m) => `You may pay an additional ${m[1]} as you cast this spell.`, ICON.star],
  [/^Cycling (\{.+\})$/i, (m) => `Cycling ${m[1]}`, (m) => `${m[1]}, discard this card: draw a card.`, ICON.loop],
  [/^Flashback (\{.+\})$/i, (m) => `Flashback ${m[1]}`, (m) => `You may cast this card from your graveyard for ${m[1]}. Then exile it.`, ICON.loop],
  [/^Toxic (\d+)$/i, (m) => `Toxic ${m[1]}`, (m) => `Players dealt combat damage by this also get ${m[1]} poison counter${m[1] === '1' ? '' : 's'}.`, ICON.skull],
  [/^Afflict (\d+)$/i, (m) => `Afflict ${m[1]}`, (m) => `Whenever this becomes blocked, the defending player loses ${m[1]} life.`, ICON.skull],
  [/^Annihilator (\d+)$/i, (m) => `Annihilator ${m[1]}`, (m) => `Whenever this attacks, the defending player sacrifices ${m[1]} permanent${m[1] === '1' ? '' : 's'}.`, ICON.skull],
  [/^Bushido (\d+)$/i, (m) => `Bushido ${m[1]}`, (m) => `Whenever this blocks or becomes blocked, it gets +${m[1]}/+${m[1]} until end of turn.`, ICON.sword],
  [/^Rampage (\d+)$/i, (m) => `Rampage ${m[1]}`, (m) => `Whenever this becomes blocked, it gets +${m[1]}/+${m[1]} for each creature blocking it beyond the first.`, ICON.sword],
  [/^Crew (\d+)$/i, (m) => `Crew ${m[1]}`, (m) => `Tap any number of creatures you control with total power ${m[1]} or more: this Vehicle becomes an artifact creature until end of turn.`, ICON.star],
  [/^(\w+)walk$/i, (m) => m[0][0].toUpperCase() + m[0].slice(1).toLowerCase(), (m) => `Cannot be blocked as long as the defending player controls ${/^[aeiou]/i.test(m[1]) ? 'an' : 'a'} ${m[1]}.`, ICON.eye],
]

function parsePart(part: string): Keyword | null {
  const clean = part.trim().replace(/\.$/, '').replace(/\s*\(.*\)$/, '')
  for (const [pattern, name, text, icon] of ENTRIES) {
    const m = clean.match(pattern)
    if (m) return { name: name(m), text: text(m), icon }
  }
  return null
}

/** The keywords in a card's rules lines, each once, in the order they appear. */
export function keywordsOf(rules: string[]): Keyword[] {
  const out: Keyword[] = []
  for (const raw of rules) {
    // the engine's lines may carry markup
    const line = raw.replace(/<[^>]+>/g, '').trim()
    if (!line) continue
    // keywords with a cost or a comma inside their reminder are split only at top-level commas and semicolons
    const parts = line.split(/[,;](?![^{(]*[})])/)
    const found = parts.map(parsePart)
    if (found.some((k) => k === null)) continue
    for (const k of found as Keyword[]) if (!out.some((o) => o.name.toLowerCase() === k.name.toLowerCase())) out.push(k)
  }
  return out
}

const TERMS: [string, string][] = [
  ['Priority', 'The right to cast a spell or use an ability. Both players must pass in a row with the stack empty for the game to move on.'],
  ['The stack', 'Spells and abilities wait here to resolve. The last one added resolves first.'],
  ['Summoning sickness', 'A creature cannot attack or use {T} abilities until you have controlled it since the start of your turn.'],
  ['Tapped', 'Turned sideways: used this turn. Permanents untap in their controller\'s untap step.'],
  ['Mana value', 'The total amount of mana in a card\'s cost, whatever the colours.'],
  ['Token', 'A permanent that is not a card. It stops existing when it leaves the battlefield.'],
  ['Commander damage', 'A player dealt 21 or more combat damage by the same commander loses the game.'],
  ['Poison', 'A player with ten or more poison counters loses the game.'],
  ['Mulligan', 'Shuffle your opening hand away and draw a new one, then put cards on the bottom of your library.'],
  ['Scry N', 'Look at the top N cards of your library, then put any of them on the bottom and the rest back in any order.'],
  ['Mill N', 'Put the top N cards of your library into your graveyard.'],
  ['Sacrifice', 'Put a permanent you control into its owner\'s graveyard. It is not destroyed, so indestructible does not stop it.'],
]

/** The rules glossary in the side column: game terms and keywords, by name. */
export const GLOSSARY: { name: string; text: string }[] = [
  ...TERMS.map(([name, text]) => ({ name, text })),
  ...ENTRIES.flatMap(([pattern, name, text]) => {
    const sample = pattern.source.replace(/^\^|\$$/g, '')
    if (/[()\\[\]]/.test(sample)) return []
    const m = sample.match(/.*/)!
    return [{ name: name(m), text: text(m) }]
  }),
  { name: 'Ward', text: 'Whenever this becomes the target of a spell or ability an opponent controls, counter it unless that player pays the ward cost.' },
  { name: 'Protection', text: 'Cannot be blocked, targeted, dealt damage, enchanted or equipped by anything with the named quality.' },
  { name: 'Equip', text: 'Pay the cost: attach this Equipment to target creature you control. Only as a sorcery.' },
  { name: 'Toxic N', text: 'Players dealt combat damage by this also get N poison counters.' },
].sort((a, b) => a.name.localeCompare(b.name))
