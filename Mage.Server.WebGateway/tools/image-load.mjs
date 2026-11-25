// Times a cold board: asks the gateway's picture proxy for every card of a list the way the client does (the /en address
// first, then the address without a language), six at a time like a browser. Run it on a stack with an empty image volume.
//   node image-load.mjs [http://localhost:18082] [krenko-prints.txt]
// The list has one `SET:number name` per line.
import { readFileSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:8080'
const list = process.argv[3] ?? new URL('krenko-prints.txt', import.meta.url)
const prints = readFileSync(list, 'utf8').split('\n').filter((l) => l.trim()).map((l) => l.split(' ')[0].split(':'))

// same addresses as webclient/src/images/resolver.ts
const candidates = ([set, number]) => {
  const cn = encodeURIComponent(number)
  const code = set.toLowerCase()
  return [
    `https://api.scryfall.com/cards/${code}/${cn}/en?format=image&version=normal`,
    `https://api.scryfall.com/cards/${code}/${cn}?format=image&version=normal&include_variations=true`,
  ]
}

let requests = 0
let missing = 0
const slowest = []
async function load(print) {
  const started = Date.now()
  for (const address of candidates(print)) {
    requests++
    const response = await fetch(`${base}/img?u=${encodeURIComponent(address)}`)
    await response.arrayBuffer()
    if (response.ok) {
      slowest.push(Date.now() - started)
      return
    }
  }
  missing++
}

const started = Date.now()
const queue = [...prints]
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) await load(queue.shift())
}))
const total = Date.now() - started
slowest.sort((a, b) => a - b)
console.log(JSON.stringify({
  cards: prints.length,
  shown: prints.length - missing,
  requests,
  totalMs: total,
  medianMs: slowest[Math.floor(slowest.length / 2)] ?? null,
}))
