/**
 * Card image addresses, resolved the way the original client does it (ScryfallImageSource):
 * - tokens through a table keyed `SET/name[/n]`
 * - cards by set and collector number, with a table of special cases
 * The tables come from the original client's own classes (tools/DumpImageTables.java) and load on first use.
 */
import { useSettings } from '../lib/useSettings'
import type { Card } from '../protocol/messages'

interface Tables {
  cards: Record<string, string>
  tokens: Record<string, string>
}

let tables: Tables | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

export function onTablesLoaded(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function tablesReady(): boolean {
  return tables !== null
}

export function loadImageTables(): Promise<void> {
  if (!loading) {
    loading = import('./scryfall-tables.json')
      .then((module) => {
        tables = ((module as { default?: Tables }).default ?? (module as unknown as Tables)) as Tables
        listeners.forEach((l) => l())
      })
      .catch(() => {
        tables = { cards: {}, tokens: {} } // images then fall back to the plain card face
        listeners.forEach((l) => l())
      })
  }
  return loading
}

export type ImageSize = 'small' | 'normal' | 'large' | 'art_crop'

/** the set code of uploaded token art, its image number is the upload's id (gateway TokenArtStore) */
export const CUSTOM_SET = 'CUSTOM'

/**
 * Images are fetched through the gateway, which spaces its requests to Scryfall and keeps every image on disk. Loading
 * them from Scryfall directly gets a crowded board rate limited on its first view.
 */
export function viaGateway(address: string): string {
  return `/img?u=${encodeURIComponent(address)}`
}

/** The Magic card back, fetched like any card picture. `.card-back` in game.css names the same address. */
export const CARD_BACK = viaGateway('https://backs.scryfall.io/normal/0/a/0aeebaf5-8c7d-4636-9e82-8c27447861f7.jpg')

/** Scryfall writes some collector numbers differently from the engine. */
export function scryfallNumber(number: string): string {
  let n = number
  if (n.endsWith('*')) n = n.slice(0, -1) + '★'
  if (n.endsWith('+')) n = n.slice(0, -1) + '†'
  if (n.endsWith('Ph')) n = n.slice(0, -2) + 'Φ'
  return n
}

function sized(link: string, size: ImageSize, back: boolean): string {
  if (link.includes('api.scryfall.com')) {
    const [base, query = ''] = link.split('?')
    const params = new URLSearchParams(query)
    if (!params.has('format')) params.set('format', 'image')
    params.set('version', size)
    if (back && !params.has('face')) params.set('face', 'back')
    return `${base}?${params.toString()}`
  }
  // direct links name their size in the path: .../large/front/...
  return link.replace(/\/(small|normal|large|png)\//, `/${size}/`)
}

/** The table's link form for a special card: ends with "/" for the api path of a set, or already carries a query. */
function fromLink(link: string, size: ImageSize, back: boolean): string {
  return sized(link.endsWith('/') ? `${link}en` : link, size, back)
}

/** Addresses to try in order, the card face is drawn when none of them loads. */
export function imageCandidates(card: Card, size: ImageSize = 'normal'): string[] {
  // token art a player uploaded, the gateway serves it itself
  if (card.token && card.setCode === CUSTOM_SET && !card.faceDown) return [`/token-art/${card.imageNumber}`]
  // only the gateway's copy: the page comes from the gateway, so it always answers, and its 404 means Scryfall has no
  // picture. Asking Scryfall again from every browser would only get them rate limited
  return directCandidates(card, size).map(viaGateway)
}

/** The real name of a face-down card this player may look at (a hideaway card, their own morph): the engine names it "Face Down: <name>". */
export function knownFaceDown(card: Card): string | null {
  return card.faceDown ? (card.name?.match(/^Face Down: (.+)$/)?.[1] ?? null) : null
}

function directCandidates(card: Card, size: ImageSize): string[] {
  // the engine sends no printing for it, so the picture is looked up by name
  const known = knownFaceDown(card)
  if (known) return [sized(`https://api.scryfall.com/cards/named?exact=${encodeURIComponent(known)}`, size, false)]
  if (card.faceDown || card.ability || !card.setCode) return []
  const back = !!card.permanent?.transformed || !!card.backFace
  const set = card.setCode
  const out: string[] = []

  if (card.token) {
    if (!tables) return []
    // the original's key: the image name, or the card name, without " Token"
    const name = (card.imageFileName || card.name).replace(' Token', '')
    const link = (card.imageNumber ? tables.tokens[`${set}/${name}/${card.imageNumber}`] : undefined) ?? tables.tokens[`${set}/${name}`]
    if (link) out.push(fromLink(link, size, back))
    // a copy of a card has no token art, but it carries the card's set and number: show the card it copies
    if (out.length || !useSettings.getState().ui.copyArt) return out
  }

  const special = tables?.cards[`${set}/${card.name}/${card.number}`] ?? tables?.cards[`${set}/${card.name}`]
  if (special) out.push(fromLink(special, size, back))
  if (card.number) {
    const cn = encodeURIComponent(scryfallNumber(card.number))
    const code = set.toLowerCase()
    out.push(sized(`https://api.scryfall.com/cards/${code}/${cn}/en`, size, back))
    out.push(`${sized(`https://api.scryfall.com/cards/${code}/${cn}`, size, back)}&include_variations=true`)
  }
  return out
}

/** A card's art by its name alone, for a deck known only by its text: Scryfall picks the printing. */
export const artByName = (name: string) => (name ? viaGateway(sized(`https://api.scryfall.com/cards/named?exact=${encodeURIComponent(name)}`, 'art_crop', false)) : '')
