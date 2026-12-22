/** What a game log line is about, for its icon in the visual log, and the life it moves, for a +N or −N chip. */
export type LogKind = 'turn' | 'cast' | 'land' | 'enter' | 'attack' | 'block' | 'damage' | 'death' | 'gain' | 'loss' | 'draw' | 'exile' | 'counter' | 'trigger' | 'result' | 'info'

export interface LogInfo {
  kind: LogKind
  /** life gained (positive) or lost (negative), when the line says so */
  life: number | null
}

const RULES: [RegExp, LogKind][] = [
  [/^turn \d+/, 'turn'],
  [/\b(wins|won|has lost|lost the game|concedes|conceded|is the winner)\b/, 'result'],
  [/\bgains? \d+ life\b/, 'gain'],
  [/\bloses? \d+ life\b/, 'loss'],
  [/\bdeals? \d+ (combat )?damage\b/, 'damage'],
  [/\b(dies|died|is destroyed|was destroyed|destroys|sacrifices?|put into .*graveyard)\b/, 'death'],
  [/\battack(s|ers?|ing)?\b/, 'attack'],
  [/\bblocks?\b/, 'block'],
  [/\bexiles?d?\b/, 'exile'],
  [/\bcounters?\b/, 'counter'],
  [/\bplays? \b/, 'land'],
  [/\bcasts?\b/, 'cast'],
  [/\b(enters|entered) the battlefield\b|\bcomes into play\b/, 'enter'],
  [/\b(triggers?|ability)\b/, 'trigger'],
  [/\bdraws?\b/, 'draw'],
]

/** Reads the plain text of a log line (markup already taken out). */
export function readLogLine(text: string): LogInfo {
  const t = text.trim().toLowerCase()
  const kind = RULES.find(([re]) => re.test(t))?.[1] ?? 'info'
  const gain = /\bgains? (\d+) life\b/.exec(t)
  const loss = /\bloses? (\d+) life\b/.exec(t)
  return { kind, life: gain ? Number(gain[1]) : loss ? -Number(loss[1]) : null }
}

/** The card a log line names by the engine's short id ("Grizzly Bears [eb8]"), among the cards on the screen. */
export function cardByRef(ref: string, ids: Iterable<string>): string | null {
  const r = ref.toLowerCase()
  for (const id of ids) if (id.toLowerCase().startsWith(r)) return id
  return null
}

/** Clock time of a log line, 10:44. */
export function clockTime(at: number): string {
  const d = new Date(at)
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

export interface StoryLine {
  /** its place in the engine's log */
  at: number
  /** a new turn: its number, whose it is, and the life totals when they are not those of the turn before */
  turn?: { n: string; extra: boolean; who: string; life: string }
}

/**
 * The engine writes one event as several lines ("puts Forest from hand onto the Battlefield", "plays Forest") and says when
 * nothing happened. This picks one line per event, by plain text. The Text view of the log shows them all.
 */
export function storyLog(texts: string[]): StoryLine[] {
  const out: StoryLine[] = []
  let life = ''
  texts.forEach((raw, at) => {
    const text = raw.trim()
    const turn = /^TURN (\d+)( \(extra\))? for (.+) \(([-\d ]+)\)$/.exec(text)
    if (turn) {
      out.push({ at, turn: { n: turn[1], extra: !!turn[2], who: turn[3], life: life && life !== turn[4] ? turn[4].replace(/ - /g, ' · ') : '' } })
      life = turn[4]
      return
    }
    if (/ skips (attack|\w+ step)$/i.test(text) || / as it enters the battlefield, remaining \d+$/.test(text) || /^Attacked player: /.test(text)) return
    // the line that says it was cast or played tells the rest
    if (/ puts .+ from stack onto the Battlefield$/.test(text)) return
    const put = /^(.+) puts (.+) from hand onto the Battlefield$/.exec(text)
    if (put && texts[at + 1]?.trim() === `${put[1]} plays ${put[2]}`) return
    // the card for the turn, not one a spell drew
    if (/ draws a card$/.test(text) && out[out.length - 1]?.turn) return
    out.push({ at })
  })
  return out
}
