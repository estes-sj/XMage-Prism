// Reads the lines Mage.Server.WebGateway/tools/CardViewSweep.java writes and finds card printings the web client
// cannot find an image for: no set or collector number, or a set code Scryfall does not know and the image tables do
// not cover. Prints the sets with the most printings affected.
// usage: node scripts/check-card-images.mjs cards.jsonl
import { readFileSync } from 'node:fs'

const tables = JSON.parse(readFileSync(new URL('../src/images/scryfall-tables.json', import.meta.url), 'utf8'))
const sets = new Set((await (await fetch('https://api.scryfall.com/sets', { headers: { 'User-Agent': 'xmage-web-check/1.0', Accept: 'application/json' } })).json()).data.map((s) => s.code.toLowerCase()))
const lines = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))

const missing = new Map()
const add = (why, c) => {
  const key = `${why} ${c.setCode}`
  const e = missing.get(key) ?? { n: 0, example: c.name }
  e.n++
  missing.set(key, e)
}
for (const c of lines) {
  if (c.token) continue // tokens are not in the card database
  const special = tables.cards[`${c.setCode}/${c.name}/${c.number}`] ?? tables.cards[`${c.setCode}/${c.name}`]
  if (special) continue
  if (!c.setCode || !c.number) add('no set or number', c)
  else if (!sets.has(c.setCode.toLowerCase())) add('set unknown to Scryfall', c)
}
const total = [...missing.values()].reduce((a, e) => a + e.n, 0)
console.log(`printings: ${lines.length}, without a findable image: ${total}`)
for (const [k, e] of [...missing.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 40)) console.log(`${String(e.n).padStart(6)}  ${k}  e.g. ${e.example}`)
