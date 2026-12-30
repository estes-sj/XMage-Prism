import { FORMATS } from './formats'
import { formatName } from './plainWords'

/** the last generated deck of the lobby, which another format may replace; a deck of your own never is */
const KEY = 'xmage.readyDeck'
/** `rules` is the deck type it was made for */
export interface ReadyDeck {
  name: string
  text: string
  rules?: string
}
export const readyDeck = (): ReadyDeck | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}
export const keepReady = (deck: ReadyDeck) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(deck))
  } catch {
    // private window: the deck then counts as your own
  }
}
/** its name in the lobby: "Generated Brawl – Atraxa" */
export const readyName = ({ name, rules }: ReadyDeck) => `Generated ${rules ? `${FORMATS.find((f) => f.deckType === rules)?.name ?? formatName(rules)} – ` : ''}${name}`
