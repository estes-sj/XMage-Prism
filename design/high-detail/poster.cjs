// node shot.cjs id t1,t2,... : renders one effect at those moments into poster/<id>.png
const path = __dirname + '/../../webclient/node_modules/'
const { chromium } = require(path + '@playwright/test'), fs = require('fs')
const [id, ts] = [process.argv[2], process.argv[3].split(',').map(Number)]
const uri = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64')
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const p = await b.newPage({ viewport: { width: 1000, height: 800 } }); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 1500)))
  await p.setContent('<canvas id=c width=531 height=422></canvas>')
  await p.addScriptTag({ content: fs.readFileSync('engine.js', 'utf8') + fs.readFileSync('scenes.js', 'utf8') + ';window.api={Fx,SCENES,envOf}' })
  const rects = JSON.parse(fs.readFileSync(`still/${MAP[id]}.json`)), cards = Object.fromEntries(fs.readdirSync('cards').map((f) => [f.slice(0, -4), uri('cards/' + f)]))
  const out = await p.evaluate(async ({ id, ts, rects, cards, a, b }) => {
    const img = async (s) => { const i = new Image(); i.src = s; await i.decode(); return i }
    const c = document.getElementById('c'), f = new api.Fx(c), want = api.SCENES[id].env(rects).C
    const env = api.envOf(id, rects, { a: await img(a), b: await img(b), card: want ? await img(cards[want]) : null })
    const n = 1, o = document.createElement('canvas'); o.width = n * 531; o.height = Math.ceil(ts.length / n) * 422; const g = o.getContext('2d')
    const t0 = performance.now(); ts.forEach((t, i) => { for (const k of [0]) 0; f.frame(api.SCENES[id], env, t); g.drawImage(c, (i % n) * 531, Math.floor(i / n) * 422) })
    return { u: o.toDataURL('image/jpeg', 0.88), ms: (performance.now() - t0) / ts.length, err: f.g.getError(), hdr: f.hdr }
  }, { id, ts, rects, cards, a: uri(`still/${MAP[id]}-a.jpg`), b: uri(`still/${MAP[id]}-b.jpg`) }).catch((e) => ({ e: e.message.slice(0, 1500) }))
  if (out.u) { fs.mkdirSync('poster', { recursive: true }); fs.writeFileSync(`poster/${id}.jpg`, Buffer.from(out.u.split(',')[1], 'base64')); console.log(id, 'ok', Math.round(out.ms), 'ms/frame gl', out.err, 'hdr', out.hdr) } else console.log(id, 'FAIL', out.e)
  await b.close()
})()
const MAP = { fire: 'hdFire', judge: 'hdJudge', void: 'hdVoid', bolt: 'hdBolt', counter: 'hdCounter', death: 'hdDeath', exile: 'hdExile', dragon: 'hdDragon', angel: 'hdAngel', ultimate: 'ultimate', storm: 'storm', steal: 'steal', dawn: 'dawn' }
