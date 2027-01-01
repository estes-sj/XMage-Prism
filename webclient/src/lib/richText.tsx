import { useState, type ReactNode } from 'react'
import { viaGateway } from '../images/resolver'

/**
 * The engine's text carries a little HTML (font colours, bold, italics, line breaks, hint markers) and mana symbols
 * like {W} or {2}{R}. This turns it into React nodes without ever injecting markup, only the tags below are honoured.
 */

const SYMBOL = /\{([^}]+)\}/g
/** W, U, B, R, G, C, S, X, T, Q, E, numbers, hybrids like W/U or 2/W, and Phyrexian like W/P */
const REAL_SYMBOL = /^(?:[WUBRGCSXYZTQE]|\d+|[WUBRGC2]\/[WUBRGP]|[WUBRG]\/[WUBRG]\/P|CHAOS|PW|A)$/i

/** Scryfall's symbol file name for the engine's symbol text: {W/P} -> WP, {2/W} -> 2W, {T} -> T */
export function symbolFile(symbol: string): string {
  return symbol.replace(/\//g, '').toUpperCase()
}

/** Generic mana Scryfall draws: 0 to 20, 100 and 1000000. Other numbers ({70} after X = 70) are drawn here. */
export function hasSymbolFile(symbol: string): boolean {
  if (!/^\d+$/.test(symbol)) return true
  const n = Number(symbol)
  return n <= 20 || n === 100 || n === 1000000
}

export function ManaSymbol({ symbol, size = 14 }: { symbol: string; size?: number }) {
  const [missing, setMissing] = useState(false)
  if (missing || !hasSymbolFile(symbol)) {
    return (
      <span className="mana mana-generic" title={`{${symbol}}`} style={{ height: size, minWidth: size, fontSize: Math.round(size * (symbol.length > 2 ? 0.55 : 0.68)) }}>
        {symbol}
      </span>
    )
  }
  return (
    <img
      className="mana"
      src={viaGateway(`https://svgs.scryfall.io/card-symbols/${symbolFile(symbol)}.svg`)}
      alt={`{${symbol}}`}
      title={`{${symbol}}`}
      width={size}
      height={size}
      draggable={false}
      onError={() => setMissing(true)}
    />
  )
}

/** Plain text with mana symbols turned into images. */
export function WithSymbols({ text, size }: { text: string; size?: number }): ReactNode {
  const parts: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of text.matchAll(SYMBOL)) {
    // other braces, like the {this} placeholder, are not symbols and stay as text
    if (!REAL_SYMBOL.test(match[1])) continue
    if (match.index > last) parts.push(text.slice(last, match.index))
    parts.push(<ManaSymbol key={key++} symbol={match[1]} size={size} />)
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function ManaCost({ cost, size }: { cost: string; size?: number }) {
  if (!cost) return null
  return (
    <span className="mana-cost">
      <WithSymbols text={cost} size={size} />
    </span>
  )
}

const SAFE_COLOR = /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,20}|rgb\([0-9, ]+\))$/

/** The named entities the engine's rules text uses; numeric ones are decoded by number. */
const ENTITIES: Record<string, string> = {
  nbsp: ' ', lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", mdash: '—', ndash: '–', bull: '•', hellip: '…', minus: '−',
  times: '×', middot: '·', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
}

/** The server escapes what people write, so every accented letter of a chat arrives as a name like &eacute;: the browser knows them all. */
function named(entity: string): string {
  if (typeof document === 'undefined') return entity
  const box = document.createElement('textarea')
  box.innerHTML = entity
  return box.value
}

const entities = (text: string) =>
  // the engine writes some without the semicolon ("&bull Return target..."), as browsers accept
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (m, e: string) => {
    if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? named(m)
    const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))
    // fromCodePoint throws past U+10FFFF, and a throw here takes the whole page down for everyone who sees the line
    return code <= 0x10ffff ? String.fromCodePoint(code) : m
  })

/** The engine's hint lines start with a marker that the Swing client swaps for a picture. */
const HINT_ICONS: Record<string, string> = { ICON_GOOD: '✔', ICON_BAD: '✖', ICON_RESTRICT: '⛔', ICON_REQUIRE: '❗', ICON_DUNGEON_ROOM_CURRENT: '▶', ICON_DUNGEON_ROOM_NEXT: '▷' }

// some markers are glued to the text ("ICON_REQUIREMust attack"), so the names are matched exactly, longest first
const KNOWN_ICON = new RegExp(`\\b(${Object.keys(HINT_ICONS).sort((a, b) => b.length - a.length).join('|')}) ?`, 'g')

export function decode(text: string): string {
  // twice: some rules text arrives escaped twice ("&amp;mdash;")
  return entities(entities(text.replace(/<[^>]*>/g, '')))
    .replace(KNOWN_ICON, (_, m: string) => `${HINT_ICONS[m]} `)
    .replace(/\bICON_[A-Z_]+\b ?/g, '')
}

/** A rules line: hint markers dropped, breaks kept as line breaks, symbols as images. */
export function RulesLine({ text, size }: { text: string; size?: number }) {
  const cleaned = decode(text.replace(/<hintstart\s*\/?>/gi, '').replace(/<hintend\s*\/?>/gi, '').replace(/<br\s*\/?>/gi, '\n'))
  const lines = cleaned.split('\n').filter((l) => l.trim().length > 0)
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="rules-line">
          <WithSymbols text={line} size={size} />
        </span>
      ))}
    </>
  )
}

interface Style {
  color?: string
  bold?: boolean
  italic?: boolean
}

/** Engine messages and log lines: <font color>, <b>, <i> and <br> are kept, everything else is text, which goes through `clean`. */
export function Rich({ html, cards, clean }: { html: string; cards?: (ref: string) => string | null; clean?: (text: string) => string }) {
  const nodes: ReactNode[] = []
  const stack: Style[] = [{}]
  let key = 0
  let last = 0
  const tag = /<\s*(\/?)\s*(font|b|i|br)\b([^>]*)>/gi
  const push = (text: string) => {
    let decoded = decode(text)
    if (!decoded) return
    if (clean) decoded = clean(decoded)
    const style = stack[stack.length - 1]
    // with `cards`, a card named with the engine's short id ("Grizzly Bears [eb8]") loses the id and points at the card
    let cardId: string | null = null
    if (cards) {
      const named = /^(.*\S)\s*\[([0-9a-f]{3,})\]\s*$/i.exec(decoded)
      if (named) cardId = cards(named[2])
      decoded = decoded.replace(/\s*\[[0-9a-f]{3,}\]/gi, '')
    }
    nodes.push(
      <span
        key={key++}
        className={cardId ? 'log-card' : undefined}
        data-card-id={cardId ?? undefined}
        style={{ color: style.color, fontWeight: style.bold ? 600 : undefined, fontStyle: style.italic ? 'italic' : undefined }}
      >
        <WithSymbols text={decoded} size={12} />
      </span>,
    )
  }
  for (const m of html.matchAll(tag)) {
    push(html.slice(last, m.index))
    last = m.index + m[0].length
    const [, closing, name, attrs] = m
    const lower = name.toLowerCase()
    if (lower === 'br') {
      nodes.push(<br key={key++} />)
    } else if (closing) {
      if (stack.length > 1) stack.pop()
    } else {
      const next: Style = { ...stack[stack.length - 1] }
      if (lower === 'b') next.bold = true
      if (lower === 'i') next.italic = true
      if (lower === 'font') {
        const color = /color\s*=\s*["']?([^"'>\s]+)/i.exec(attrs)?.[1]
        if (color && SAFE_COLOR.test(color)) next.color = color
      }
      stack.push(next)
    }
  }
  push(html.slice(last))
  return <>{nodes}</>
}

export function plain(html: string | null | undefined): string {
  if (!html) return ''
  return decode(html.replace(/<br\s*\/?>|<\/p>|<\/div>/gi, ' ')).trim()
}
