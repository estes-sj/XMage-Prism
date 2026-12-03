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
