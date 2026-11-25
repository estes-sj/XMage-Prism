// Lists the printings Scryfall has in no English version, which the client then draws in another language, such as the
// Japanese basic lands of the Asia Pacific Land Program. Reads Scryfall's "Default Cards" bulk file (every printing in
// English, or in its printed language when that is the only one) and writes webclient/src/images/foreign-prints.json,
// set code -> Scryfall collector numbers, for the deck editor's English only filter. Rerun after a set update:
//   node foreign-prints.mjs
import { writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { createGunzip } from 'node:zlib'

const headers = { 'User-Agent': 'xmage-web/1', Accept: 'application/json' }
const bulk = await (await fetch('https://api.scryfall.com/bulk-data/default-cards', { headers })).json()
const file = await fetch(bulk.jsonl_download_uri, { headers })
if (!file.ok) throw new Error(`bulk file: ${file.status}`)

const foreign = {}
let cards = 0
const lines = createInterface({ input: Readable.fromWeb(file.body).pipe(createGunzip()), crlfDelay: Infinity })
for await (const line of lines) {
  if (!line.trim()) continue
  const card = JSON.parse(line)
  cards++
  if (card.lang !== 'en') (foreign[card.set.toUpperCase()] ??= []).push(card.collector_number)
}
const sorted = Object.fromEntries(Object.keys(foreign).sort().map((set) => [set, foreign[set].sort()]))
writeFileSync(new URL('../../webclient/src/images/foreign-prints.json', import.meta.url), JSON.stringify(sorted) + '\n')
console.log(`${Object.values(foreign).flat().length} of ${cards} printings in ${Object.keys(foreign).length} sets have no English version`)
