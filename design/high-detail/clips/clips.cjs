const { chromium } = require(__dirname + '/../../../webclient/node_modules/@playwright/test')
const fs = require('fs'), { execFileSync } = require('child_process')
const D = __dirname + '/', want = process.argv[2] ? process.argv[2].split(',') : null, [part, of] = (process.argv[3] ?? '0/1').split('/').map(Number)
const url = 'http://localhost:18096/#/demo/board?noprompt'
;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const top = await b.newPage({ viewport: { width: process.env.STILL ? 1200 : 2144, height: 750 }, deviceScaleFactor: process.env.STILL ? 1.5 : 1 }); const err = []; top.on('pageerror', (e) => err.push(e.message))
  await top.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}'); localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, animations: true, sound: true } }))
    const con = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination && this.context instanceof AudioContext) { const c = this.context; c.__tap ??= (window.__tap = c.createMediaStreamDestination()); con.call(this, c.__tap) } return con.call(this, d, ...a) }
  })
  await top.goto(url); await top.route('**/frame.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#000;overflow:hidden"><iframe id=f style="border:0;width:1200px;height:750px;position:absolute;left:0" allow="autoplay"></iframe><canvas id=m width=944 height=750 style="position:absolute;left:1200px"></canvas>' }))
  await top.goto('http://localhost:18096/frame.html'); await top.evaluate((u) => { document.getElementById('f').src = u }, url); await top.waitForTimeout(3500)
  const p = top.frames()[1]; p.screenshot = (o) => top.screenshot(o); await top.mouse.click(600, 5)
  await top.evaluate(() => { const m = document.getElementById('m'), f = document.getElementById('f'), g = m.getContext('2d'); const go = () => { requestAnimationFrame(go); const x = f.contentDocument.querySelector('.fx-canvas'); g.fillStyle = '#000'; g.fillRect(0, 0, 944, 750); if (x?.width) { const q = x.width / 1200; g.drawImage(x, (window.__X ?? 0) * q, 0, 944 * q, 750 * q, 0, 0, 944, 750) } }; go() })
  const cards = JSON.parse(fs.readFileSync(D + 'cards.json'))
  await p.evaluate(async (cards) => { window.__cards = cards; window.__useFx = (await import('/src/lib/fx/useFx.ts')).useFx; window.__signal = (await import('/src/lib/sounds.ts')).signal }, cards)
  await p.addScriptTag({ path: D + 'scenes.js' })
  await p.evaluate(async () => { window.__where = await import('/src/components/game/fx/where.ts') })
  await p.evaluate(() => window.__clip.base()); await p.waitForTimeout(5000)
  const cdp = await top.context().newCDPSession(top); let frames = []
  cdp.on('Page.screencastFrame', (f) => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  const ids = (want?.[0] ? want : await p.evaluate(() => Object.keys(window.__clip.scenes))).filter((_, i) => i % of === part), rep = []
  ids.unshift(ids[0]) // the first take has no sound yet
  for (const id of ids) {
    const LEN = ['hdFire', 'hdJudge', 'hdVoid', 'beast', 'elf', 'wizard', 'spirit', 'goblin', 'undead', 'sea', 'machine', 'eldrazi', 'walker', 'auraChain', 'auraWild', 'auraWings', 'wave', 'cascade', 'wheel', 'out'].includes(id) ? 6 : 3.6
    await p.evaluate((id) => { window.__clip.base(); const before = window.__clip.scenes[id][0]; if (before) { const s = window.__xmageStore.getState(), g = structuredClone(s.game.state); before(g); window.__xmageStore.setState({ game: { ...s.game, state: g } }) } }, id)
    await p.waitForTimeout(1500); frames = []
    if (process.env.STILL) {
      const H = D + '../still/', clip = { x: id === 'hdCounter' ? 256 : 0, y: 0, width: 944, height: 750 }
      const rects = () => p.evaluate(() => { const o = {}, g = window.__xmageStore.getState().game.state, w = window.__where; for (const pl of g.players) { const k = pl.you ? 'me' : 'them'; o[k] = { life: w.playerAt(pl.id), library: w.zoneAt(pl.id, 'library'), graveyard: w.zoneAt(pl.id, 'graveyard'), exile: w.zoneAt(pl.id, 'exile') }; o[k].cards = pl.battlefield.map((c) => ({ name: c.name, creature: c.types.includes('Creature'), at: w.cardAt(c.id) })) } return o })
      const shot = (n) => p.screenshot({ path: `${H}${id}-${n}.jpg`, type: 'jpeg', quality: 86, clip })
      await shot('a'); const a = await rects()
      await p.evaluate((id) => window.__clip.scenes[id][1](), id); await p.waitForTimeout(6500)
      await shot('b'); fs.writeFileSync(`${H}${id}.json`, JSON.stringify({ a, b: await rects() })); rep.push(id); continue
    }
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 }); await p.waitForTimeout(150)
    const r = await p.evaluate(async ([id, len]) => {
      const n0 = window.__fx().played.length, chunks = []
      const rec = window.__tap ? new MediaRecorder(window.__tap.stream) : null
      let t0 = Date.now()
      if (rec) { rec.ondataavailable = (e) => chunks.push(e.data); await new Promise((r) => { rec.onstart = r; rec.start() }); t0 = Date.now() }
      await new Promise((r) => setTimeout(r, 250)); const act = Date.now()
      window.__clip.scenes[id][1]()
      parent.__X = id === 'hdCounter' ? 256 : 0; await new Promise((r) => setTimeout(r, len * 1000))
      if (rec) await new Promise((r) => { rec.onstop = r; rec.stop() })
      const buf = new Uint8Array(await new Blob(chunks).arrayBuffer()); let s = ''; for (const x of buf) s += String.fromCharCode(x)
      return { t0, act, audio: btoa(s), played: window.__fx().played.slice(-4) }
    }, [id, LEN])
    await cdp.send('Page.stopScreencast')
    const dir = D + 'tmp-' + id; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir)
    const start = r.act / 1000 - 0.2, end = start + LEN; let list = '', use = frames.filter((f) => f[0] <= end); const first = use.findLastIndex((f) => f[0] <= start); use = use.slice(Math.max(0, first))
    use.forEach(([t, d], i) => { fs.writeFileSync(`${dir}/${i}.jpg`, Buffer.from(d, 'base64')); const a = Math.max(t, start), z = i + 1 < use.length ? use[i + 1][0] : end; list += `file '${i}.jpg'\nduration ${Math.max(0.001, z - a).toFixed(4)}\n` }); if (use.length) list += `file '${use.length - 1}.jpg'\n`
    fs.writeFileSync(dir + '/list.txt', list); fs.writeFileSync(dir + '/a.webm', Buffer.from(r.audio, 'base64'))
    const au = r.audio.length > 100 ? ['-ss', String(Math.max(0, start - r.t0 / 1000)), '-i', dir + '/a.webm'] : []
    try { execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-i', dir + '/list.txt', ...au, '-filter_complex', '[0:v]fps=25,split[x][y];[x]crop=944:750:' + (id === 'hdCounter' ? 256 : 0) + ':0,scale=800:636,format=yuv420p[a];[y]crop=944:750:1200:0,scale=800:636,format=yuv420p[b];[a][b]hstack[v]', '-map', '[v]', ...(au.length ? ['-map', '1:a'] : []), '-c:v', 'libopenh264', '-b:v', '1500k', '-pix_fmt', 'yuv420p', ...(au.length ? ['-c:a', 'aac', '-b:a', '96k', '-ar', '44100'] : []), '-t', String(LEN), '-movflags', '+faststart', `${D}out/${id}.mp4`]) } catch (e) { rep.push(id + ' FFMPEG ' + String(e.stderr).slice(0, 200)) }
    let vol = ''; try { vol = /max_volume: (\S+)/.exec(require('child_process').spawnSync('ffmpeg', ['-i', `${D}out/${id}.mp4`, '-af', 'volumedetect', '-vn', '-f', 'null', '-']).stderr.toString())?.[1] } catch {}
    rep.push(`${id}: ${use.length} frames, peak ${vol} dB, ${r.played.join(' / ')}`); fs.rmSync(dir, { recursive: true, force: true })
  }
  console.log(rep.join('\n')); console.log('errors', err.slice(0, 5)); await b.close()
})()
