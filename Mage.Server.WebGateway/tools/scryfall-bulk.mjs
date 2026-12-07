// Reads Scryfall's "Default Cards" bulk file (every printing in English, or in its printed language when that is the
// only one) and writes two tables for the deck editor. Rerun after a set update:
//   node scryfall-bulk.mjs
// - webclient/src/images/foreign-prints.json: set code -> Scryfall collector number -> language code, for the printings
//   with no English version (the client would draw them in Japanese, German and so on): the English only filter and
//   the print picker's language label.
// - webclient/src/images/card-tokens.json: card name -> the tokens it makes, from Scryfall's related cards, for the
//   deck editor's Tokens panel. Only tokens XMage has art for (its tokens-database.txt) are kept.
import { readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { createGunzip } from 'node:zlib'

const headers = { 'User-Agent': 'XMageTabletop/1.0 (+https://github.com/estes-sj/xmage-tabletop)', Accept: 'application/json' }
const bulk = await (await fetch('https://api.scryfall.com/bulk-data/default-cards', { headers })).json()
const file = await fetch(bulk.jsonl_download_uri, { headers })
if (!file.ok) throw new Error(`bulk file: ${file.status}`)

const xmageTokens = new Set(
  readFileSync(new URL('../../mage/Mage/src/main/resources/tokens-database.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.startsWith('|TOK:'))
    .map((l) => l.split('|')[2]),
)

const foreign = {}
const tokensOf = {}
let cards = 0
const lines = createInterface({ input: Readable.fromWeb(file.body).pipe(createGunzip()), crlfDelay: Infinity })
for await (const line of lines) {
  if (!line.trim()) continue
  const card = JSON.parse(line)
  cards++
  if (card.lang !== 'en') (foreign[card.set.toUpperCase()] ??= {})[card.collector_number] = card.lang
  if (card.layout === 'token' || card.layout === 'double_faced_token') continue
  for (const part of card.all_parts ?? []) {
    const name = part.name.split(' // ')[0]
    if (part.component !== 'token' || !xmageTokens.has(name)) continue
    // XMage names a double-faced card by its front face
    for (const key of new Set([card.name, card.name.split(' // ')[0]])) (tokensOf[key] ??= new Set()).add(name)
  }
}
const tokens = Object.fromEntries(Object.keys(tokensOf).sort().map((card) => [card, [...tokensOf[card]].sort()]))
writeFileSync(new URL('../../webclient/src/images/card-tokens.json', import.meta.url), JSON.stringify(tokens) + '\n')
console.log(`${Object.keys(tokens).length} cards make tokens XMage has art for`)
const sorted = Object.fromEntries(Object.keys(foreign).sort().map((set) => [set, Object.fromEntries(Object.entries(foreign[set]).sort())]))
writeFileSync(new URL('../../webclient/src/images/foreign-prints.json', import.meta.url), JSON.stringify(sorted) + '\n')
console.log(`${Object.values(foreign).reduce((n, set) => n + Object.keys(set).length, 0)} of ${cards} printings in ${Object.keys(foreign).length} sets have no English version`)
