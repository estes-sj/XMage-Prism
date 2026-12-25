import { Bot } from '../../../Mage.Server.WebGateway/tools/bot.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const D = import.meta.dirname + '/', N = /N="""([^"]*)"""/.exec(readFileSync(D + 'cards.py', 'utf8'))[1].split('|')
const b = new Bot('clip' + (Date.now() % 1e6), 'ws://localhost:18081/ws'); await b.open(); await new Promise((r) => setTimeout(r, 300)); await b.call('connect', { username: b.name })
const out = {}
for (const n of N) { const q = n.split(' // ')[0]; try { const { result } = await b.call('cardSearch', { query: { text: q, inNames: true, inTypes: false, inRules: false, colors: '', types: [], rarities: [], sets: [], unique: true, offset: 0, limit: 60, manaValueMin: null, manaValueMax: null } }); const c = result.cards.find((c) => c.name === n || c.name.split(' // ')[0] === q); if (c) out[q] = c; else console.log('none', n) } catch (e) { console.log(n, e.message) } await new Promise((r) => setTimeout(r, 120)) }
writeFileSync(D + 'cards.json', JSON.stringify(out)); console.log(Object.keys(out).length, JSON.stringify(out['Goblin Guide'])); process.exit(0)
