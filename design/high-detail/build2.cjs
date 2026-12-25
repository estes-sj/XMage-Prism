// builds high-detail.html: one file with everything inside, so it opens from anywhere. Also used by posters.cjs for the options.
const fs = require('fs')
// moments that draw no light: when, where and in which colour the layer adds its own
const SEEDS = { counters: [[0.55, 525, 380, 0.4, 1, 0.35]], weaken: [[0.6, 444, 226, 1, 0.15, 0.4]], shrink: [[0.4, 444, 226, 0.7, 0.1, 0.5]], mana: [[0.95, 394, 492, 1, 0.3, 0.12], [1, 480, 492, 0.2, 0.5, 1], [1.05, 566, 492, 1, 0.9, 0.55], [1.1, 652, 492, 0.25, 0.9, 0.3]] }
const list = () => { let sec = ''; const out = []; for (const l of fs.readFileSync('effects.txt', 'utf8').split('\n')) { if (l.startsWith('== ')) sec = l.slice(3); else if (l.includes('|') && l[0] !== '#') { const [id, name, tone, z] = l.split('|').map((x) => x.trim()); if (!fs.existsSync(`meta/${id}.json`)) continue; const m = JSON.parse(fs.readFileSync(`meta/${id}.json`)); const own = SEEDS[id]; if (own) m.peak = own.at(-1)[0] + 0.24; else if (m.energy < 400) { out.push({ id, name, dark: true }); continue } const L = z === 'L'; out.push({ id, name, sec, clip: id, size: L ? 'Large' : 'Small', peak: m.peak, o: { tone, sparks: L ? 1 : 0.6, boost: L ? 1.15 : 0.9, len: m.n / 25, ...(own ? { seeds: own } : {}), ...(L ? { dim: 0.35, hits: [[m.hit, m.x, m.y, 0.6]] } : {}) } }) } } return out }
module.exports = { list }
if (require.main === module) {
  const all = list(), GLOW = all.filter((f) => !f.dark).map(({ peak, ...f }) => f), D = {}, R = {}
  const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64')
  const page = fs.readFileSync('page2.html', 'utf8'), clips = [...page.matchAll(/'(hd[A-Z]\w+|ultimate|storm|steal|dawn)',[\d.]+\]/g)].map((m) => m[1])
  for (const i of clips) { R[i] = JSON.parse(fs.readFileSync(`still/${i}.json`)); for (const k of 'ab') D[`b/${i}-${k}`] = uri(`still/${i}-${k}.jpg`, 'image/jpeg'); D['v/' + i] = fs.readFileSync(`v/${i}.webm`).toString('base64') }
  for (const f of GLOW) D['v/' + f.id] = fs.readFileSync(`v/${f.id}.webm`).toString('base64')
  for (const f of fs.readdirSync('poster')) D['p/' + f.slice(0, -4)] = uri('poster/' + f, 'image/jpeg')
  for (const f of fs.readdirSync('cards')) D['c/' + f.slice(0, -4)] = uri('cards/' + f, 'image/jpeg')
  const code = ['engine', 'scenes', 'glow'].map((f) => fs.readFileSync(f + '.js', 'utf8')).join('\n') + `\nconst RECTS=${JSON.stringify(R)}, GLOW=${JSON.stringify(GLOW)}, DATA=${JSON.stringify(D)}`
  const html = page.replace('/*CODE*/', () => code); fs.writeFileSync('high-detail.html', html)
  console.log('full', clips.length, 'glow', GLOW.length, 'no light:', all.filter((f) => f.dark).map((f) => f.name).join(', '), Math.round(html.length / 1e6) + ' MB', 'missing posters', GLOW.filter((f) => !D['p/' + f.id]).map((f) => f.id).join())
}
