// node gshot.cjs clip '{"tone":"magic"}' t1,t2,.. : plays a recording's pictures through the glow layer; left as it is today, right upgraded
const path = __dirname + '/../../webclient/node_modules/', { chromium } = require(path + '@playwright/test'), fs = require('fs'), cp = require('child_process')
const [id, o, ts] = [process.argv[2], JSON.parse(process.argv[3] || '{}'), process.argv[4].split(',').map(Number)]
;(async () => {
  const dir = fs.mkdtempSync('/tmp/g-'); cp.execFileSync('ffmpeg', ['-v', 'error', '-i', `clips/out/${id}.mp4`, '-t', String(Math.max(...ts) + 0.05), '-vf', 'fps=25', '-q:v', '3', dir + '/%03d.jpg'])
  const fr = fs.readdirSync(dir).sort().map((f) => 'data:image/jpeg;base64,' + fs.readFileSync(dir + '/' + f).toString('base64')); fs.rmSync(dir, { recursive: true })
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 900)))
  await p.setContent('<canvas id=c width=630 height=500></canvas>'); await p.addScriptTag({ content: ['engine', 'scenes', 'glow'].map((f) => fs.readFileSync(f + '.js', 'utf8')).join('\n') + ';window.api={Fx,glowScene}' })
  const out = await p.evaluate(async ({ fr, o, ts }) => {
    const c = document.getElementById('c'), f = new api.Fx(c), s = api.glowScene(o), env = s.env(), w = document.createElement('canvas'); w.width = 1260; w.height = 500 * ts.length; const g = w.getContext('2d')
    const t0 = performance.now(); let k = 0; for (let i = 0; i < fr.length; i++) { const m = new Image(); m.src = fr[i]; await m.decode(); s.feed(f, m); f.frame(s, env, i / 25); if (k < ts.length && i / 25 >= ts[k] - 0.001) { g.drawImage(m, 0, 0, m.width / 2, m.height, 0, k * 500, 630, 500); g.drawImage(c, 630, k * 500); k++ } }
    return { u: w.toDataURL('image/jpeg', 0.88), ms: (performance.now() - t0) / fr.length, err: f.g.getError() } }, { fr, o, ts }).catch((e) => ({ e: e.message.slice(0, 1500) }))
  if (out.u) { fs.mkdirSync('shots', { recursive: true }); fs.writeFileSync(`shots/g-${id}.jpg`, Buffer.from(out.u.split(',')[1], 'base64')); console.log(id, 'ok', Math.round(out.ms), 'ms gl', out.err) } else console.log(id, 'FAIL', out.e)
  await b.close()
})()
