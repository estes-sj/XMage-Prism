/** Arena pictures and player avatars, taken from the original client. Files live in public/. */
const base = import.meta.env.BASE_URL

export const ARENAS = [
  { id: 'manor', name: 'Manor' },
  { id: 'foundry', name: 'Foundry' },
  { id: 'grove', name: 'Grove' },
  { id: 'icehall', name: 'Ice hall' },
  { id: 'lavahall', name: 'Lava forge' },
  { id: 'skytemple', name: 'Sky temple' },
  { id: 'library', name: 'Library' },
  { id: 'sunken', name: 'Sunken temple' },
  { id: 'graveyard', name: 'Graveyard' },
  { id: 'desert', name: 'Desert ruin' },
  { id: 'blackspire', name: 'Black spire' },
  { id: 'winterhold', name: 'Winter hall' },
  { id: 'hoard', name: "Dragon's hoard" },
  { id: 'tavern', name: 'Tavern' },
  { id: 'sanctum', name: "Mage's sanctum" },
  { id: 'galleon', name: 'Pirate ship' },
  { id: 'shrine', name: 'Moonlit shrine' },
  { id: 'colosseum', name: 'Colosseum' },
  { id: 'stardeck', name: 'Star deck' },
  { id: 'skyline', name: 'City rooftop' },
  { id: 'felt', name: 'Green felt' },
  { id: 'duel', name: 'Duel' },
  { id: 'coffee', name: 'Coffee' },
  { id: 'carbon', name: 'Carbon fiber' },
  { id: 'abstract', name: 'Blue abstract' },
  { id: 'nebula', name: 'Nebula' },
  { id: 'galaxy', name: 'Galaxy' },
  { id: 'island', name: 'Island' },
  { id: 'pixel', name: '16-bit' },
] as const

/** rooms of our own (design/arenas): High detail shows them in motion */
export const ROOMS = ['manor', 'foundry', 'grove', 'icehall', 'lavahall', 'skytemple', 'library', 'sunken', 'graveyard', 'desert', 'blackspire', 'winterhold', 'hoard', 'tavern', 'sanctum', 'galleon', 'shrine', 'colosseum', 'stardeck', 'skyline']
export const isRoom = (id: string) => ROOMS.includes(id)
/** as the pickers show them: places to play in, and flat pictures */
export const ARENA_GROUPS = [
  { name: 'Rooms', list: ARENAS.filter((a) => isRoom(a.id)) },
  { name: 'Flat backgrounds', list: ARENAS.filter((a) => !isRoom(a.id)) },
]

export const THEMES = [
  { id: 'gold', name: 'Gold' },
  { id: 'island', name: 'Island' },
  { id: 'coffee', name: 'Coffee' },
  { id: 'carbon', name: 'Carbon fiber' },
] as const

export const arenaUrl = (id: string) => `${base}arenas/${id}.webp`
/** the same picture 480 wide, for the tiles to pick from */
export const arenaTile = (id: string) => `${base}arenas/small/${id}.webp`

export const AVATAR_IDS = Array.from({ length: 23 }, (_, i) => String(i + 10))
export const avatarUrl = (id: string) => `${base}avatars/${id}.jpg`

/** The chosen avatar, or one picked from the name so the same player always looks the same. */
export function avatarFor(name: string, chosen: string | null): string {
  if (chosen && AVATAR_IDS.includes(chosen)) return chosen
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_IDS[h % AVATAR_IDS.length]
}

/** A stable, readable colour per name, for chat speakers. */
export function nameColor(name: string): string {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return `hsl(${h % 360} 60% 68%)`
}

/** One hue per seat in turn order, you first. Muted so they sit beside the gold frame without shouting. */
export const SEAT_COLORS = ['#e3b866', '#7fa9d6', '#d4838b', '#88bb93', '#b49ad9', '#d99a6c']
