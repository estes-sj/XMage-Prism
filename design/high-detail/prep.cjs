// node prep.cjs part/of: finds, per recording, when and where its light is strongest, and packs the clip small
const fs = require('fs'), { execFileSync: x } = require('child_process'), [part, of] = process.argv[2].split('/').map(Number)
for (const d of ['meta', 'v']) fs.mkdirSync(d, { recursive: true })
fs.readdirSync('clips/out').sort().forEach((n, k) => {
  const i = n.slice(0, -4), f = 'clips/out/' + n; if (k % of !== part) return; if (process.argv[3]) { if (fs.existsSync(`v/${i}.webm`)) return;
  x('ffmpeg', ['-y', '-v', 'error', '-i', f, '-c:v', 'libvpx-vp9', '-crf', '50', '-b:v', '0', '-deadline', 'realtime', '-cpu-used', '6', '-row-mt', '1', '-threads', '2', '-g', '60', '-c:a', 'libopus', '-b:a', '56k', `v/${i}.tmp.webm`], { stdio: ['ignore', 'ignore', 'ignore'] })
  fs.renameSync(`v/${i}.tmp.webm`, `v/${i}.webm`); return }
  if ( (fs.existsSync(`meta/${i}.json`) && fs.statSync(`meta/${i}.json`).mtimeMs > fs.statSync(f).mtimeMs)) return
  const N = 8000, raw = x('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'crop=800:636:800:0,scale=100:80', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1e8 }), n1 = raw.length / N, at = (j) => { let s = 0, X = 0, Y = 0; for (let q = 0; q < N; q++) { const v = Math.max(raw[j * N + q] - 20, 0) ** 1.5; s += v; X += v * (q % 100); Y += v * Math.floor(q / 100) } return [s, X / s, Y / s] }
  const e = Array.from({ length: n1 }, (_, j) => at(j)), max = Math.max(...e.map((v) => v[0])), m = { energy: Math.round(max), n: n1 }
  if (max > 0) { const p = e.findIndex((v) => v[0] === max), d = e.map((v, j) => v[0] - (e[j - 1]?.[0] ?? 0)), h = d.indexOf(Math.max(...d)), w = e[Math.min(h + 1, n1 - 1)][0] ? e[Math.min(h + 1, n1 - 1)] : e[p]; Object.assign(m, { peak: p / 25, hit: h / 25, x: Math.round(w[1] * 9.44), y: Math.round(w[2] * 9.375) }) }
  fs.writeFileSync(`meta/${i}.json`, JSON.stringify(m))
})
