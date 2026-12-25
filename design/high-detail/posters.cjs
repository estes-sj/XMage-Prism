// node posters.cjs part/of [ids]: a picture of each upgraded effect at its brightest moment
const path = __dirname + '/../../webclient/node_modules/', { chromium } = require(path + '@playwright/test'), fs = require('fs'), cp = require('child_process'), { list } = require('./build2.cjs')
const [part, of] = process.argv[2].split('/').map(Number), want = process.argv[3]?.split(',')
;(async () => {
  fs.mkdirSync('poster', { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 900)))
  await p.setContent('<canvas id=c width=378 height=300></canvas>'); await p.addScriptTag({ content: ['engine', 'scenes', 'glow'].map((f) => fs.readFileSync(f + '.js', 'utf8')).join('\n') + ';window.f=new Fx(document.getElementById("c"));window.glowScene=glowScene' })
  const L = list().filter((f) => !f.dark && (want ? want.includes(f.id) : !fs.existsSync(`poster/${f.id}.jpg`))).filter((_, i) => i % of === part)
  for (const f of L) {
    const dir = fs.mkdtempSync('/tmp/p-'), from = Math.max(0, f.peak - 0.36), end = Math.min(f.o.len - 0.08, f.peak + 0.12)
    cp.execFileSync('ffmpeg', ['-v', 'error', '-ss', String(from), '-i', `clips/out/${f.id}.mp4`, '-t', String(end - from), '-vf', 'fps=25', '-q:v', '3', dir + '/%03d.jpg']); const fr = fs.readdirSync(dir).sort().map((x) => 'data:image/jpeg;base64,' + fs.readFileSync(dir + '/' + x).toString('base64')); fs.rmSync(dir, { recursive: true })
    const u = await p.evaluate(async ({ fr, o, from }) => { const s = window.glowScene(o), env = s.env(); for (let i = 0; i < fr.length; i++) { const m = new Image(); m.src = fr[i]; await m.decode(); s.feed(window.f, m); window.f.frame(s, env, from + i / 25) } const u = document.getElementById('c').toDataURL('image/jpeg', 0.82); s.free(); return u }, { fr, o: f.o, from }).catch((e) => console.log(f.id, e.message.slice(0, 300)))
    if (u) fs.writeFileSync(`poster/${f.id}.jpg`, Buffer.from(u.split(',')[1], 'base64'))
  }
  console.log('done', L.length); await b.close()
})()
