import { TAU, clamp, eBack, eIn, eIO, eOut, fadeOut, fitCanvas, goldStroke, lerp, makeRunes, mixer, pr, seeded, drawRune, timeline } from './kit'
import { avatarAt } from './start'

export type Outcome = 'won' | 'lost' | 'draw'

/** Who does what as the game ends, by index into the players: heroes rise to the medallion, the struck seat crumbles. */
export interface Cast {
  heroes: number[]
  /** the final strike, from one seat to another, or -1 for none */
  from: number
  to: number
  crumble: number[]
  /** players already out, shown greyed */
  out: number[]
  winner: number
}

/**
 * Works out the ending's cast. `lost` lists the players in the order they lost, as the log tells it; the last of them took
 * the final strike. The engine does not say who struck, so the strike comes from the winner.
 */
export function endCast(outcome: Outcome, players: { you: boolean; left: boolean }[], lost: number[]): Cast {
  const me = Math.max(0, players.findIndex((p) => p.you))
  const all = players.map((_, i) => i)
  const last = lost.length ? lost[lost.length - 1] : -1
  const other = players.length === 2 ? 1 - me : -1
  const rest = (...keep: number[]) => all.filter((i) => !keep.includes(i))
  if (outcome === 'won') {
    const to = last >= 0 && last !== me ? last : other
    return { heroes: [me], from: to >= 0 ? me : -1, to, crumble: to >= 0 ? [to] : [], out: rest(me, to), winner: me }
  }
  if (outcome === 'lost') {
    const standing = all.filter((i) => i !== me && !lost.includes(i) && !players[i].left)
    const winner = standing.length === 1 ? standing[0] : other
    const to = last >= 0 ? last : me
    return { heroes: [me], from: winner >= 0 ? winner : -1, to: winner >= 0 ? to : -1, crumble: winner >= 0 && to !== me ? [to] : [], out: rest(me, winner, to), winner }
  }
  // in a draw the last players lose together: your partner in it is the last other player to lose
  const partner = [...lost].reverse().find((i) => i !== me) ?? all.find((i) => i !== me && !players[i].left) ?? all.find((i) => i !== me)
  const heroes = partner === undefined ? [me] : [me, partner]
  return { heroes, from: -1, to: -1, crumble: [], out: rest(...heroes), winner: -1 }
}

export interface OutroOptions {
  players: { id: string; name: string; avatar: string }[]
  outcome: Outcome
  cast: Cast
  /** the line under the banner: "Rowan wins" */
  who: string
  speed: number
  sound: { ctx: AudioContext; out: AudioNode } | null
  /** the moment the results card comes in */
  card: () => void
  /** shown again after Look at the table: straight to the resting picture, silent */
  still?: boolean
}

const T = 3.6, BEAM = 0.3, HITB = 0.45, RISE = 1.0, SHAT = 1.2, CUT = 1.65, STRIKE = 1.7, CARD = 2.55

/**
 * Plays the end of the game over the table: time stops, the final strike crosses the table and the beaten seat crumbles,
 * then the winner rises into a gold medallion under a Victory banner (or a steel circle shatters around you in defeat).
 * The medallion then moves aside for the results card and stays there. Returns controls to skip to the card and to stop.
 */
export function runOutro(host: HTMLElement, o: OutroOptions) {
  const rnd = seeded(11)
  const c = o.cast
  const n = o.players.length
  const steel = o.outcome === 'lost'
  const won = o.outcome === 'won'
  const leaf = Array.from({ length: 90 }, () => ({ a: -Math.PI / 2 + (rnd() - 0.5) * 2.6, v: 0.5 + rnd() * 1.1, w: (rnd() - 0.5) * 18, s: 0.6 + rnd() * 0.9, sw: rnd() * TAU, d: rnd() * 0.12 }))
  const ash = Array.from({ length: 46 }, () => ({ vx: 0.05 + rnd() * 0.18, vy: -(0.05 + rnd() * 0.22), d: rnd() * 0.5, s: 0.4 + rnd() * 1.1, w: rnd() * TAU, ox: (rnd() - 0.5) * 0.8, oy: (rnd() - 0.5) * 0.8 }))
  const dust = Array.from({ length: 70 }, () => ({ x: rnd(), y: rnd(), v: 0.02 + rnd() * 0.06, s: 0.4 + rnd(), w: rnd() * TAU }))
  const shards = Array.from({ length: 14 }, (_, k) => ({ a0: (k / 14) * TAU + rnd() * 0.1, a1: ((k + 1) / 14) * TAU - 0.02 - rnd() * 0.08, vx: (rnd() - 0.5) * 0.5, vy: -(0.1 + rnd() * 0.35), spin: (rnd() - 0.5) * 5, d: rnd() * 0.12 }))
  const crackPts = (() => {
    const out: number[][][] = []
    for (let b = 0; b < 7; b++) {
      let x = 0.35, y = -0.3, a = (b / 7) * TAU + rnd() * 0.5
      const p = [[x, y]]
      for (let k = 0; k < 6; k++) {
        a += (rnd() - 0.5) * 0.9
        const L = 0.14 + rnd() * 0.12
        x += Math.cos(a) * L
        y += Math.sin(a) * L
        p.push([x, y])
      }
      out.push(p)
    }
    return out
  })()
  const runes = makeRunes(rnd, 36)

  host.innerHTML = `<div class="gi-cam"><canvas class="gi-fx"></canvas><canvas class="go-crest"></canvas><div class="gi-seals"></div><canvas class="go-fx2"></canvas>
    <div class="go-ttl"><div class="go-rib${steel ? ' steel' : ''}"><span class="go-word">${[...{ won: 'Victory', lost: 'Defeat', draw: 'Draw' }[o.outcome]].map((ch) => `<span>${ch}</span>`).join('')}</span></div><div class="go-who"></div></div></div>
    <div class="gi-lb t"></div><div class="gi-lb b"></div><div class="gi-hint">Click to skip</div>`
  const q = <E extends HTMLElement>(s: string) => host.querySelector(s) as E
  const cam = q<HTMLDivElement>('.gi-cam')
  const fx = q<HTMLCanvasElement>('.gi-fx')
  const fx2 = q<HTMLCanvasElement>('.go-fx2')
  const fx3 = q<HTMLCanvasElement>('.go-crest')
  const c3 = fx3.getContext('2d')!
  const ctx = fx.getContext('2d')!
  const c2 = fx2.getContext('2d')!
  const sealsEl = q<HTMLDivElement>('.gi-seals')
  const ttl = q<HTMLDivElement>('.go-ttl')
  const rib = q<HTMLDivElement>('.go-rib')
  const letters = [...host.querySelectorAll<HTMLSpanElement>('.go-word span')]
  const who = q<HTMLDivElement>('.go-who')
  const lbt = q<HTMLDivElement>('.gi-lb.t')
  const lbb = q<HTMLDivElement>('.gi-lb.b')
  who.textContent = o.who
  sealsEl.innerHTML = c.heroes.map((i) => `<div class="gi-seal" data-i="${i}"><div class="fr${steel ? ' steel' : ''}"><img src="${o.players[i].avatar}" alt=""></div></div>`).join('')
  const seals = [...sealsEl.querySelectorAll<HTMLElement>('.gi-seal')]
  // the table itself drains to grey, and the seats crumble or step out; all put back by stop()
  const board = document.querySelector<HTMLElement>('.game.board')
  const panels = o.players.map((p) => document.querySelector<HTMLElement>(`.player-panel[data-player-id="${CSS.escape(p.id)}"]`))

  let W = 0, H = 0, dpr = 1, m = 1, cx = 0, cy = 0, R = 1, side = true
  let land: ([number, number] | null)[] = []
  const seatAng = (i: number) => (n === 2 ? (i ? -Math.PI / 2 : Math.PI / 2) : Math.PI / 2 + (i * TAU) / n)

  function layout() {
    W = host.clientWidth
    H = host.clientHeight
    dpr = fitCanvas(fx, W, H)
    fitCanvas(fx2, W, H)
    fitCanvas(fx3, W, H)
    m = Math.min(W, H)
    cx = W / 2
    cy = H / 2
    side = W / H > 1.25
    R = side ? m * 0.23 : W * 0.15
    land = o.players.map((p, i) => {
      const r = avatarAt(p.id)
      return r ? [r.left + r.width / 2, r.top + r.height / 2] : [W / 2 + Math.cos(seatAng(i)) * W * 0.4, H / 2 + Math.sin(seatAng(i)) * H * 0.42]
    })
    const D = R * (c.heroes.length === 1 ? 1.1 : 0.78)
    sealsEl.style.fontSize = m * 0.03 + 'px'
    sealsEl.querySelectorAll<HTMLImageElement>('img').forEach((im) => (im.style.width = im.style.height = D + 'px'))
    ttl.style.fontSize = (side ? m * 0.095 : W * 0.08) + 'px'
  }

  // the medallion's centre: the middle of the table, then aside for the card
  function heroCentre(tt: number): [number, number] {
    const k = eIO(pr(tt, CARD, CARD + 0.6))
    return [lerp(cx, side ? W * 0.27 : cx, k), lerp(cy - H * 0.03, side ? H * 0.46 : H * 0.2, k)]
  }
  function heroAt(j: number, i: number, tt: number) {
    const [hx, hy] = heroCentre(tt)
    const cnt = c.heroes.length
    const off = cnt > 1 ? (j ? 1 : -1) * R * 0.42 : 0
    const [sx, sy] = land[i] ?? [cx, cy]
    const k = pr(tt, RISE + j * 0.06, RISE + 0.55 + j * 0.06)
    const e = eBack(k)
    const D = R * (cnt === 1 ? 1.1 : 0.78) + m * 0.03 * 0.56
    return { x: lerp(sx, hx + off, e), y: lerp(sy, hy - R * 0.05, e), s: lerp(44 / D, 1, eOut(k)), o: clamp(k * 4), k }
  }

  // the engraved circle: rings, ticks, runes; a whole circle, or one arc of it when it shatters
  function medallion(hx: number, hy: number, rr: number, sweep: number, alpha: number, rot: number, a0 = -Math.PI / 2, a1 = a0 + TAU, bare = false) {
    const top = a0
    const span = (a1 - a0) * sweep
    goldStroke(ctx, hx, hy, rr, m * 0.009, top + rot, top + rot + span, alpha, steel)
    goldStroke(ctx, hx, hy, rr * 0.88, m * 0.005, top + rot, top + rot + span, alpha, steel)
    if (bare) return
    ctx.strokeStyle = steel ? '#c3cad2' : '#e2b764'
    ctx.lineWidth = Math.max(1, m * 0.0024)
    const N = 64
    for (let k = 0; k < N; k++) {
      const a = top + rot + (k / N) * (a1 - a0)
      if (k / N > sweep) break
      const long = k % 8 === 0
      const q1 = rr * (long ? 0.9 : 0.93)
      const q2 = rr * (long ? 0.98 : 0.955)
      ctx.globalAlpha = alpha * (long ? 1 : 0.6)
      ctx.beginPath()
      ctx.moveTo(hx + Math.cos(a) * q1, hy + Math.sin(a) * q1)
      ctx.lineTo(hx + Math.cos(a) * q2, hy + Math.sin(a) * q2)
      ctx.stroke()
    }
    const rs = rr * 0.07
    const ro = rr * 1.1
    ctx.lineWidth = Math.max(1, m * 0.0022)
    runes.forEach((segs, k) => {
      const f = k / runes.length
      if (f > sweep) return
      const a = top + rot * 0.5 + f * (a1 - a0)
      ctx.save()
      ctx.translate(hx + Math.cos(a) * ro, hy + Math.sin(a) * ro)
      ctx.rotate(a + Math.PI / 2)
      ctx.globalAlpha = alpha * 0.75
      ctx.strokeStyle = steel ? '#aab3bc' : '#e9c372'
      drawRune(ctx, segs, rs)
      ctx.restore()
    })
    ctx.globalAlpha = 1
  }

  function cracks(g: CanvasRenderingContext2D, x: number, y: number, r: number, k: number, alpha: number) {
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.clip()
    g.lineJoin = 'round'
    for (const [col, w] of [['rgba(0,0,0,.6)', 2.6], ['rgba(255,255,255,.85)', 1.1]] as const) {
      g.strokeStyle = col
      g.lineWidth = w
      g.globalAlpha = alpha
      for (const p of crackPts) {
        const L = 1 + Math.floor(k * (p.length - 1))
        g.beginPath()
        g.moveTo(x + p[0][0] * r, y + p[0][1] * r)
        for (let qq = 1; qq <= L && qq < p.length; qq++) g.lineTo(x + p[qq][0] * r, y + p[qq][1] * r)
        g.stroke()
      }
    }
    g.restore()
    g.globalAlpha = 1
  }

  function drawSeals(t: number) {
    seals.forEach((el, j) => {
      const i = +el.dataset.i!
      const fr = el.firstElementChild as HTMLElement
      const p = heroAt(j, i, t)
      const half = fr.offsetWidth / 2
      el.style.opacity = String(p.o)
      el.style.transform = `translate(${p.x - half}px,${p.y - half}px) scale(${p.s})`
      el.style.transformOrigin = `${half}px ${half}px`
      fr.querySelector('img')!.style.filter = steel ? `grayscale(${0.85 * pr(t, HITB, 1)}) brightness(${1 - 0.2 * pr(t, HITB, 1)})` : ''
    })
  }

  // the banner under the medallion: Victory stamps in letter by letter, Defeat drops in whole
  function titleAt(t: number, hx: number, hy: number, k: number, hit: number) {
    ttl.style.opacity = String(k > 0 ? 1 : 0)
    ttl.style.transform = `translate(${hx - ttl.offsetWidth / 2}px,${hy + R * 1.02 - rib.offsetHeight / 2}px) scale(${1 + 0.04 * hit})`
    letters.forEach((s, j) => {
      let op: number, tr: string
      if (won) {
        const lk = pr(t, STRIKE - 0.06 + j * 0.04, STRIKE + 0.1 + j * 0.04)
        ;[op, tr] = [lk, `scale(${lerp(2.4, 1, eOut(lk))})`]
      } else {
        const lk = pr(t, STRIKE - 0.1, STRIKE + 0.25)
        ;[op, tr] = [lk, `translateY(${(1 - eBack(lk)) * -0.4}em)`]
      }
      s.style.opacity = String(op)
      s.style.transform = tr
    })
    rib.style.opacity = String(pr(t, STRIKE - 0.1, STRIKE + 0.1))
    who.style.opacity = String(pr(t, STRIKE + 0.3, STRIKE + 0.6))
  }

  let carded = false
  function render(t: number) {
    if (!carded && t >= CARD) {
      carded = true
      o.card()
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    c2.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    c2.clearRect(0, 0, W, H)
    c3.setTransform(dpr, 0, 0, dpr, 0, 0)
    c3.clearRect(0, 0, W, H)
    const fz = eOut(pr(t, 0, 0.4))
    if (board) board.style.filter = `grayscale(${0.85 * fz}) brightness(${1 - 0.45 * fz})${steel ? ` hue-rotate(${-10 * fz}deg)` : ''}`
    panels.forEach((p, i) => {
      if (!p) return
      let f = '', op = 1
      if (c.out.includes(i)) [f, op] = ['grayscale(1)', 0.35]
      else if (c.crumble.includes(i)) {
        const k = pr(t, 0.6, 1.1)
        ;[f, op] = [`grayscale(${k})`, 1 - 0.7 * k]
      } else if (c.heroes.includes(i)) op = 1 - pr(t, RISE, RISE + 0.15) * 0.6
      p.style.filter = f
      p.style.opacity = String(op)
    })
    const [hx, hy] = heroCentre(t)
    const lb = eOut(pr(t, 0, 0.4)) * (1 - eIO(pr(t, 2.5, 2.9)))
    lbt.style.transform = `translateY(${-100 + lb * 100}%)`
    lbb.style.transform = `translateY(${100 - lb * 100}%)`
    ctx.fillStyle = `rgba(5,7,9,${0.5 * fz})`
    ctx.fillRect(0, 0, W, H)
    const hit = t > STRIKE ? Math.exp(-(t - STRIKE) * 7) : 0
    const rot = t * 0.25
    const sh = (t > HITB ? Math.exp(-(t - HITB) * 16) * m * 0.006 : 0) + hit * m * (steel ? 0.006 : 0.011)
    cam.style.transform = `translate(${Math.sin(t * 93) * sh}px,${Math.cos(t * 71) * sh}px) scale(${1 + 0.03 * eIO(pr(t, 0, STRIKE)) * (1 - eIO(pr(t, CARD, CARD + 0.6))) + 0.03 * hit})`

    // ambient: gold dust rising, or grey dust falling in defeat
    ctx.globalCompositeOperation = 'lighter'
    for (const d of dust) {
      const y = ((((d.y + (steel ? 1 : -1) * t * d.v) % 1) + 1) % 1)
      const x = d.x + Math.sin(t * 1.3 + d.w) * 0.01
      ctx.fillStyle = steel ? `rgba(170,178,188,${0.35 * fz})` : `rgba(241,200,120,${0.4 * fz})`
      ctx.beginPath()
      ctx.arc(x * W, y * H, d.s * m * 0.0025, 0, TAU)
      ctx.fill()
    }
    // rays behind the medallion
    const rayA = won ? 1.2 * hit + 0.35 * +(t > STRIKE) : o.outcome === 'draw' ? 0.6 * hit + 0.15 * +(t > STRIKE) : 0
    if (rayA > 0.01)
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU + t * 0.1 + (k % 2) * 0.09
        const w = 0.045 + (k % 3) * 0.02
        const len = m * (k % 2 ? 0.75 : 1.05)
        const gr = ctx.createRadialGradient(hx, hy, R * 0.4, hx, hy, len)
        gr.addColorStop(0, `rgba(241,210,140,${0.22 * rayA})`)
        gr.addColorStop(1, 'rgba(241,210,140,0)')
        ctx.fillStyle = gr
        ctx.beginPath()
        ctx.moveTo(hx, hy)
        ctx.arc(hx, hy, len, a - w, a + w)
        ctx.closePath()
        ctx.fill()
      }
    const glowA = (won ? 1 : o.outcome === 'draw' ? 0.6 : 0.25) * eOut(pr(t, RISE, 1.6)) + 1.4 * hit * (steel ? 0.3 : 1)
    let gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 1.7)
    const gc = steel ? '154,163,173' : '216,166,63'
    gr.addColorStop(0, `rgba(${gc},${0.22 * glowA})`)
    gr.addColorStop(1, `rgba(${gc},0)`)
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, W, H)
    // the winner's seat glows in defeat
    const wl = c.winner >= 0 ? land[c.winner] : null
    if (steel && wl) {
      const [wx, wy] = wl
      const k = eOut(pr(t, 0.7, 1.2))
      gr = ctx.createRadialGradient(wx, wy, 0, wx, wy, m * 0.09)
      gr.addColorStop(0, `rgba(241,210,140,${0.5 * k})`)
      gr.addColorStop(1, 'rgba(241,210,140,0)')
      ctx.fillStyle = gr
      ctx.beginPath()
      ctx.arc(wx, wy, m * 0.09, 0, TAU)
      ctx.fill()
    }

    // the circle
    ctx.globalCompositeOperation = 'source-over'
    if (!steel) {
      const sw = eIO(pr(t, RISE, 1.6))
      if (sw > 0) medallion(hx, hy, R * (1 + 0.05 * hit), sw, o.outcome === 'draw' ? 0.8 : 1, rot)
    } else {
      const sw = eIO(pr(t, 0.7, 1.15))
      if (t < SHAT) {
        if (sw > 0) medallion(hx, hy, R, sw, 0.9, rot)
      } else
        for (const s of shards) {
          const b = Math.max(0, t - SHAT - s.d)
          const mid = (s.a0 + s.a1) / 2 + rot - Math.PI / 2
          const px = hx + Math.cos(mid) * R
          const py = hy + Math.sin(mid) * R
          const dx = s.vx * m * b + Math.cos(mid) * m * 0.08 * b
          const dy = s.vy * m * b + 0.9 * m * b * b
          const al = 0.9 * clamp(1 - b / 1.1)
          if (al <= 0) continue
          ctx.save()
          ctx.translate(px + dx, py + dy)
          ctx.rotate(s.spin * b)
          ctx.translate(-px, -py)
          medallion(hx, hy, R, 1, al, rot, s.a0 - Math.PI / 2, s.a1 - Math.PI / 2, true)
          ctx.restore()
        }
      // a faint broken outline remains
      if (t > SHAT) {
        ctx.globalAlpha = 0.25 * pr(t, 1.6, 2.2)
        ctx.strokeStyle = '#7f8892'
        ctx.lineWidth = 1
        ctx.setLineDash([m * 0.02, m * 0.03])
        ctx.beginPath()
        ctx.arc(hx, hy, R, 0, TAU)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.globalAlpha = 1
      }
    }

    ctx.globalCompositeOperation = 'lighter'
    // the final strike
    const la = c.from >= 0 ? land[c.from] : null
    const lt = c.to >= 0 ? land[c.to] : null
    if (la && lt) {
      const [ax, ay] = la
      const [bx, by] = lt
      const k = eIn(pr(t, BEAM, HITB))
      const fade = 1 - pr(t, HITB, HITB + 0.3)
      if (k > 0 && fade > 0) {
        const hx2 = lerp(ax, bx, k), hy2 = lerp(ay, by, k), tx = lerp(ax, bx, Math.max(0, k - 0.35)), ty = lerp(ay, by, Math.max(0, k - 0.35))
        const lg = ctx.createLinearGradient(tx, ty, hx2, hy2)
        lg.addColorStop(0, 'rgba(255,230,170,0)')
        lg.addColorStop(1, `rgba(255,248,230,${fade})`)
        ctx.strokeStyle = lg
        ctx.lineCap = 'round'
        ctx.lineWidth = m * 0.012
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx2, hy2)
        ctx.stroke()
        ctx.lineWidth = m * 0.004
        ctx.strokeStyle = `rgba(255,255,255,${fade})`
        ctx.beginPath()
        ctx.moveTo(lerp(tx, hx2, 0.6), lerp(ty, hy2, 0.6))
        ctx.lineTo(hx2, hy2)
        ctx.stroke()
      }
      if (t > HITB) {
        const b = t - HITB
        gr = ctx.createRadialGradient(bx, by, 0, bx, by, m * 0.12)
        gr.addColorStop(0, `rgba(255,248,230,${Math.exp(-b * 9)})`)
        gr.addColorStop(1, 'rgba(255,248,230,0)')
        ctx.fillStyle = gr
        ctx.beginPath()
        ctx.arc(bx, by, m * 0.12, 0, TAU)
        ctx.fill()
        ctx.strokeStyle = `rgba(255,236,190,${0.6 * (1 - clamp(b / 0.4))})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(bx, by, m * 0.02 + b * m * 0.3, 0, TAU)
        ctx.stroke()
      }
    }
    // the beaten seat: cracks, then ash
    ctx.globalCompositeOperation = 'source-over'
    for (const i of c.crumble) {
      const l = land[i]
      if (!l) continue
      const [px, py] = l
      const k = pr(t, HITB, 0.6)
      const f = 1 - pr(t, 0.7, 1.1)
      if (k > 0 && f > 0) cracks(ctx, px, py, 22, k, f)
      for (const a of ash) {
        const b = t - 0.55 - a.d * 0.6
        if (b <= 0) continue
        const al = clamp(b * 5) * clamp(1 - b / 1.1)
        if (al <= 0) continue
        const x = px + a.ox * 20 + a.vx * m * b + Math.sin(b * 4 + a.w) * m * 0.01
        const y = py + a.oy * 20 + a.vy * m * b
        ctx.fillStyle = `rgba(${b < 0.25 ? '255,200,140' : '140,136,128'},${al * 0.85})`
        ctx.beginPath()
        ctx.arc(x, y, a.s * m * 0.0045 * (1 - b * 0.4), 0, TAU)
        ctx.fill()
      }
    }

    if (o.outcome !== 'draw') {
      const [crx, cry] = heroCentre(t)
      c3.translate(crx, cry)
      c3.scale(R, R)
      crest(c3, t, won)
    }
    drawSeals(t)
    // cracks over your portrait in defeat, on the canvas in front of it
    if (steel) {
      const p = heroAt(0, c.heroes[0], t)
      const r = ((R * 1.1 + m * 0.017) / 2) * p.s
      const k = pr(t, HITB, 0.9)
      if (k > 0) cracks(c2, p.x, p.y, r, k, 1)
    }
    c2.globalCompositeOperation = 'lighter'
    // strike: shockwave, flash, gold leaf
    if (t > STRIKE) {
      const b = t - STRIKE
      const kk = clamp(b / 0.7)
      if (kk < 1 && !steel) {
        c2.strokeStyle = `rgba(255,236,190,${0.55 * (1 - kk) ** 2})`
        c2.lineWidth = m * 0.007 * (1 - kk) + 1
        c2.beginPath()
        c2.arc(hx, hy, R + eOut(kk) * m * 1.1, 0, TAU)
        c2.stroke()
      }
      c2.fillStyle = steel ? `rgba(200,210,220,${0.12 * Math.exp(-b * 10)})` : `rgba(255,246,226,${(won ? 0.38 : 0.2) * Math.exp(-b * 14)})`
      c2.fillRect(0, 0, W, H)
      if (won)
        for (const l of leaf) {
          const bb = b - l.d
          if (bb <= 0) continue
          const drag = (1 - Math.exp(-2.4 * bb)) / 2.4
          const x = hx + Math.cos(l.a) * l.v * m * 1.4 * drag + Math.sin(bb * 3 + l.sw) * m * 0.02 * bb
          const y = hy + Math.sin(l.a) * l.v * m * 1.4 * drag + 0.32 * m * bb * bb
          if (y > H + 20) continue
          const sp = l.w * bb + l.sw
          const wv = Math.cos(sp)
          const s = l.s * m * 0.011
          c2.save()
          c2.translate(x, y)
          c2.rotate(sp * 0.4)
          c2.scale(Math.abs(wv) * 0.9 + 0.1, 1)
          c2.fillStyle = wv > 0 ? `rgba(255,226,150,${clamp(1 - bb / 2.4)})` : `rgba(170,120,40,${clamp(1 - bb / 2.4)})`
          c2.fillRect(-s / 2, -s * 0.35, s, s * 0.7)
          c2.restore()
        }
    }
    c2.globalCompositeOperation = 'source-over'
    titleAt(t, hx, hy, pr(t, STRIKE - 0.08, STRIKE + 0.3), hit)
  }

  // ---------- sound ----------
  let bus: GainNode | null = null
  function playFrom(from: number) {
    if (!o.sound) return
    fadeOut(o.sound.ctx, bus)
    try {
      bus = score(o.sound.ctx, o.sound.out, o.sound.ctx.currentTime + 0.03, from)
    } catch {
      bus = null
    }
  }
  function score(ac: BaseAudioContext, out: AudioNode, t0: number, from: number) {
    const kind = o.outcome
    // a win or a loss has the smaller hall; a draw keeps the shared one
    const x = mixer(ac, out, t0, o.speed, from, kind === 'draw' ? 0.55 : 0.32)
    const { at, live, gain, filt, osc, noise, route, ping, bell, hitEnv, panner } = x
    const brass = (freqs: number[], s: number, dur: number, peak: number, cutoff: number, att = 0.015) => {
      const lp = filt('lowpass', cutoff, 1.3)
      const g = gain()
      lp.frequency.setValueAtTime(cutoff * 0.4, at(s))
      lp.frequency.exponentialRampToValueAtTime(cutoff, at(s) + att + 0.04)
      lp.frequency.exponentialRampToValueAtTime(cutoff * 0.35, at(s + dur))
      lp.connect(g)
      g.gain.setValueAtTime(0, at(s))
      g.gain.linearRampToValueAtTime(peak, at(s) + att)
      g.gain.setTargetAtTime(0, at(s + dur * 0.6), dur * 0.25)
      for (const f of freqs) for (const dt of [-0.1, 0.1]) osc('sawtooth', f * (1 + dt / 100), s, dur + 0.4).connect(gain(0.1)).connect(lp)
      route(g, 0.9, 0.6)
    }
    const choir = (freqs: number[], s: number, dur: number, peak: number, formants: number[][]) => {
      const g = gain()
      g.gain.setValueAtTime(0, at(s))
      g.gain.linearRampToValueAtTime(peak, at(s + dur * 0.9))
      g.gain.linearRampToValueAtTime(0, at(s + dur + 0.02))
      for (const f of freqs)
        for (const dt of [-0.08, 0.08]) {
          const so = osc('sawtooth', f * (1 + dt / 100), s, dur + 0.1)
          for (const [ff, qq, v] of formants) so.connect(filt('bandpass', ff, qq)).connect(gain(v)).connect(g)
        }
      route(g, 0.8, 0.5)
    }
    const AH = [[800, 6, 0.9], [1150, 8, 0.45], [2900, 10, 0.2]]
    const OO = [[300, 6, 0.9], [870, 8, 0.4], [2240, 10, 0.12]]
    const seatPan = (i: number) => (i < 0 || n === 2 ? 0 : Math.cos(seatAng(i)) * 0.7)
    // hush: time stops
    if (live(0)) {
      const hp = filt('highpass', 2000)
      const rg = gain()
      rg.gain.setValueAtTime(0.0001, at(0))
      rg.gain.exponentialRampToValueAtTime(0.06, at(0.27))
      rg.gain.linearRampToValueAtTime(0, at(0.29))
      noise(0, 0.3).connect(hp).connect(rg)
      route(rg, 1, 0.5)
      const b = osc('sine', kind === 'lost' ? 70 : 90, 0.28, 2)
      const bg = gain()
      b.frequency.exponentialRampToValueAtTime(28, at(0.9))
      b.connect(bg)
      hitEnv(bg, 0.28, 0.25, 1.4, 0.01)
      route(bg, 1, 0.5)
      const ring = osc('sine', 1760, 0.3, 1.6)
      const rgg = gain()
      ring.connect(rgg)
      rgg.gain.setValueAtTime(0, at(0.3))
      rgg.gain.linearRampToValueAtTime(0.012, at(0.4))
      rgg.gain.linearRampToValueAtTime(0, at(1.6))
      route(rgg, 1, 0.2)
      if (c.from >= 0) {
        const z = osc('sawtooth', 2400, BEAM, 0.2)
        const bp = filt('bandpass', 1800, 2)
        const zg = gain()
        const p = panner()
        z.frequency.exponentialRampToValueAtTime(200, at(HITB))
        bp.frequency.exponentialRampToValueAtTime(300, at(HITB))
        zg.gain.setValueAtTime(0, at(BEAM))
        zg.gain.linearRampToValueAtTime(0.12, at(BEAM + 0.03))
        zg.gain.linearRampToValueAtTime(0, at(HITB + 0.02))
        p.pan?.setValueAtTime(seatPan(c.from), at(BEAM))
        p.pan?.linearRampToValueAtTime(seatPan(c.to), at(HITB))
        z.connect(bp).connect(zg).connect(p)
        route(p, 1, 0.4)
        const cg = gain()
        noise(HITB, 0.2).connect(filt('highpass', 1500)).connect(cg)
        hitEnv(cg, HITB, 0.35, 0.08, 0.001)
        route(cg, 1, 0.6, seatPan(c.to))
        const th = osc('sine', 120, HITB, 0.5)
        const tg = gain()
        th.frequency.exponentialRampToValueAtTime(45, at(HITB + 0.2))
        th.connect(tg)
        hitEnv(tg, HITB, kind === 'lost' ? 0.6 : 0.4, 0.3)
        route(tg, 1, 0.2)
      }
      if (c.crumble.length)
        for (let k = 0; k < 40; k++) {
          const s = 0.55 + (k / 40) ** 1.5 * 0.6 + Math.random() * 0.02
          const g = gain()
          noise(s, 0.03).connect(filt('bandpass', 800 + Math.random() * 2200, 3)).connect(g)
          hitEnv(g, s, 0.05 + Math.random() * 0.05, 0.015, 0.001)
          route(g, 1, 0.3, seatPan(c.crumble[0]))
        }
      if (kind === 'lost')
        [0.6, 0.66, 0.75].forEach((s, j) => {
          const g = gain()
          noise(s, 0.08).connect(filt('highpass', 3000)).connect(g)
          hitEnv(g, s, 0.18, 0.04, 0.001)
          route(g, 1, 0.5)
          ping([3100, 4370, 5230][j], s, 0.05, 0.3, 0.2, 0.6)
        })
      if (kind !== 'lost') {
        choir([130.8, 164.8, 196, 261.6], RISE, CUT - RISE, kind === 'won' ? 0.22 : 0.15, AH)
        const bp = filt('bandpass', 400, 1.3)
        const ng = gain()
        bp.frequency.setValueAtTime(400, at(RISE))
        bp.frequency.exponentialRampToValueAtTime(5000, at(CUT))
        ng.gain.setValueAtTime(0.0001, at(RISE))
        ng.gain.exponentialRampToValueAtTime(0.08, at(CUT - 0.02))
        ng.gain.linearRampToValueAtTime(0, at(CUT + 0.01))
        noise(RISE, CUT - RISE + 0.02).connect(bp).connect(ng)
        route(ng, 1, 0.3)
      } else {
        // shatter: a falling cascade of glass
        for (let k = 0; k < 9; k++) ping(1250 + Math.random() * 2500, SHAT + (k / 9) ** 2 * 0.5, 0.045, 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 1.4, 0.8)
        const g = gain()
        noise(SHAT, 0.5).connect(filt('highpass', 2500)).connect(g)
        hitEnv(g, SHAT, 0.105, 0.24, 0.002)
        route(g, 1, 0.7)
        const th = osc('sine', 90, SHAT, 0.5)
        const tg = gain()
        th.frequency.exponentialRampToValueAtTime(40, at(SHAT + 0.25))
        th.connect(tg)
        hitEnv(tg, SHAT, 0.3, 0.3)
        route(tg, 1, 0.3)
      }
    }
    if (live(STRIKE)) {
      const s = STRIKE
      if (kind === 'won') {
        x.strike(s, 1, 0.5, 0.04)
        brass([65.4, 98, 130.8, 164.8, 196], s, 1.0, 0.36, 1850)
        // brass call: G C E, then G held over C and E
        ;[[196, 0.3, 0.14], [261.6, 0.44, 0.14], [329.6, 0.58, 0.14]].forEach(([f, d, du]) => brass([f, f / 2], s + d, du + 0.1, 0.3, 2200, 0.01))
        brass([392, 329.6, 261.6, 130.8], s + 0.72, 1.8, 0.29, 1750, 0.03)
        for (let k = 0; k < 5; k++) ping([2093, 2349, 2637, 3136, 3520][k % 5], s + 0.25 + k * 0.07 + Math.random() * 0.03, 0.017, 0.46, (Math.random() - 0.5) * 1.4, 1)
        choir([130.8, 196, 261.6, 329.6], s + 0.1, 2.6, 0.08, AH)
      } else if (kind === 'lost') {
        const k = osc('sine', 80, s, 1.6)
        const kg = gain()
        k.frequency.exponentialRampToValueAtTime(30, at(s + 0.5))
        k.connect(kg)
        hitEnv(kg, s, 0.41, 1.1, 0.01)
        route(kg, 1, 0.3)
        brass([65.4, 98, 130.8, 155.6], s, 2.6, 0.32, 740, 0.25)
        choir([130.8, 155.6, 196], s + 0.05, 2.4, 0.078, OO)
        ;[[622.3, 0.3], [587.3, 0.7], [523.3, 1.1]].forEach(([f, d]) => bell(f, s + d, 0.052, 1.75, 0))
      } else {
        const k = osc('sine', 110, s, 1.2)
        const kg = gain()
        k.frequency.exponentialRampToValueAtTime(40, at(s + 0.35))
        k.connect(kg)
        hitEnv(kg, s, 0.6, 1, 0.003)
        route(kg, 1, 0.2)
        brass([65.4, 98, 130.8, 174.6, 196], s, 1.8, 0.32, 1600, 0.02)
        ;[523.3, 698.5, 784].forEach((f, j) => bell(f, s + 0.1 + j * 0.08, 0.07, 2, (j - 1) * 0.3))
      }
    }
    if (live(CARD)) {
      const bp = filt('bandpass', 500, 1)
      const g = gain()
      bp.frequency.setValueAtTime(500, at(CARD))
      bp.frequency.exponentialRampToValueAtTime(3000, at(CARD + 0.4))
      g.gain.setValueAtTime(0, at(CARD))
      g.gain.linearRampToValueAtTime(0.06, at(CARD + 0.2))
      g.gain.linearRampToValueAtTime(0, at(CARD + 0.45))
      noise(CARD, 0.5).connect(bp).connect(g)
      route(g, 1, 0.3)
      if (kind !== 'lost') [[1318.5, 0.25], [1975.5, 0.33]].forEach(([f, d]) => ping(f, CARD + d, 0.04, 0.5, 0, 0.6))
    }
    if (kind !== 'draw') accents(ac, x, kind === 'won')
    return x.bus
  }

  layout()
  let rest = false
  const ro = new ResizeObserver(() => {
    layout()
    render(clock.t)
  })
  ro.observe(host)
  const clock = timeline(T, o.speed, render, () => {
    rest = true
    host.classList.add('rest')
  })
  if (o.still) clock.jump(T)
  else playFrom(0)
  return {
    /** jumps to the results card */
    skip() {
      if (!rest && clock.t < CARD) {
        clock.jump(CARD)
        playFrom(CARD)
      }
    },
    /** stops at once and gives the table back its colour */
    stop() {
      ro.disconnect()
      clock.stop()
      if (o.sound) fadeOut(o.sound.ctx, bus)
      if (board) board.style.filter = ''
      for (const p of panels) {
        if (!p) continue
        p.style.filter = ''
        p.style.opacity = ''
      }
    },
  }
}

/**
 * The gold laurel and crown that grow from the Victory ring, or the steel crest that splits around a dying ember in
 * Defeat, below the seals. Drawn in units of the ring's radius around its centre, at score time t.
 */
function crest(c: CanvasRenderingContext2D, t: number, win: boolean) {
  if (t < 1.14) return
  c.lineJoin = 'round'
  c.lineCap = 'round'
  type P = number[][]
  const poly = (p: P, fill?: string | CanvasGradient, stroke?: string, weight = 0.006) => {
    c.beginPath()
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = weight
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  const line = (p: P, col: string, wt = 0.006) => {
    c.beginPath()
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.strokeStyle = col
    c.lineWidth = wt
    c.stroke()
  }
  const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(${rgb},${a})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const star = (x: number, y: number, s: number) => {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    glow(0, 0, 1.4, '255,204,124', 0.6)
    poly([[-1, 0], [-0.1, -0.09], [0, -0.56], [0.1, -0.09], [1, 0], [0.1, 0.09], [0, 0.56], [-0.1, 0.09]], '#fff5ce')
    c.restore()
  }
  const grad = (y0: number, x1: number, y1: number, stops: string[]) => {
    const g = c.createLinearGradient(0, y0, x1, y1)
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
    return g
  }
  const ivory = '#fff1bf'
  const crown: P = [[0, -0.58], [0.18, -0.22], [0.41, -0.39], [0.37, -0.12], [0.68, -0.21], [0.46, 0.065], [0, -0.025]]
  if (win) {
    const k = eOut(pr(t, 1.36, 2.08))
    const rise = eBack(pr(t, 1.63, 2.25))
    if (k <= 0) return
    const metal = grad(-1.6, 0, 0.2, ['#fff5bc', '#dc9a33', '#714516', '#ffdc78', '#a0671c', '#f6d988'])
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      c.globalAlpha = k
      for (let i = 0; i < 9; i++) {
        const u = eOut(pr(t, 1.39 + i * 0.039, 1.93 + i * 0.039))
        if (!u) continue
        c.save()
        c.rotate(0.56 - i * 0.163)
        c.translate(1.03, 0)
        c.rotate(0.2 * (1 - u))
        c.scale(u, u)
        const b = 0.19 + 0.16 * Math.sin(i * 0.39)
        poly([[0, 0.15], [0.065, -0.005], [b, -0.205], [b * 0.78, -0.015], [0.14, 0.09]], metal, '#f8d783')
        poly([[0, 0.15], [b, -0.205], [b * 0.78, -0.015], [0.14, 0.09]], '#835422')
        line([[0, 0.15], [b, -0.205]], ivory, 0.008)
        c.restore()
      }
      c.beginPath()
      c.arc(0, 0, 1.076, 0.64 - 1.64 * k, 0.64)
      c.lineWidth = 0.013
      c.strokeStyle = metal
      c.stroke()
      c.restore()
    }
    if (rise > 0) {
      c.save()
      c.globalAlpha = Math.min(1, rise)
      c.translate(0, -1.0)
      c.scale(rise * 0.9, rise * 0.9)
      for (const sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        poly(crown, metal, '#f6d481', 0.012)
        poly([[0, -0.58], [0.18, -0.22], [0, -0.07]], '#fff3b1')
        poly([[0.41, -0.39], [0.34, -0.055], [0.18, -0.22]], '#87511a')
        line([[0, -0.075], [0.33, -0.02], [0.55, -0.11]], ivory, 0.01)
        c.restore()
      }
      poly([[0, -0.37], [0.103, -0.2], [0, -0.066], [-0.103, -0.2]], '#064638', ivory, 0.015)
      poly([[0, -0.36], [0, -0.2], [-0.09, -0.2]], '#87f6d7')
      poly([[0, -0.2], [0.09, -0.2], [0, -0.08]], '#0e9e77')
      star(0, -0.58, 0.105 + 0.28 * Math.exp(-Math.abs(t - 2.04) * 10))
      c.restore()
    }
    const sweep = pr(t, 1.85, 2.51)
    if (sweep > 0 && sweep < 1) {
      const a = Math.PI * (1.5 * sweep + 0.75)
      star(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0.24 * Math.sin(sweep * Math.PI))
    }
    return
  }
  const k = eOut(pr(t, 1.14, 1.72))
  const crash = eOut(pr(t, 1.69, 2.24))
  const cold = 1 - pr(t, 1.74, 2.85)
  c.save()
  c.globalAlpha = k * (1 - 0.5 * crash)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    c.translate(0.17 * crash, 0.11 * crash)
    c.rotate(0.14 * crash)
    const g = grad(-1.4, 0.7, 0.55, ['#d4e7f3', '#384556', '#abbacc', '#303d4d', '#8498a9'])
    for (let i = 0; i < 8; i++) {
      c.save()
      c.rotate(0.48 - i * 0.225)
      const b = 1.22 + 0.15 * Math.cos(1.71 * i)
      poly([[1, 0.09], [1.09, -0.09], [b, -0.21], [b - 0.06, 0.035], [1.11, 0.145]], g, '#cad7dd', 0.006)
      poly([[1, 0.09], [b, -0.21], [b - 0.06, 0.035], [1.11, 0.145]], '#182431')
      line([[1, 0.09], [b, -0.21]], '#9bb1c4')
      c.restore()
    }
    c.restore()
  }
  c.restore()
  // two halves of the same crown, split on the strike
  const q = eIn(pr(t, 1.7, 2.42))
  const spread = eOut(pr(t, 1.7, 2.44))
  if (q < 1) {
    const silver = grad(-0.56, 0, 0.06, ['#f7faff', '#697c8f', '#202e3e', '#99a8b5', '#33495e'])
    for (const side of [-1, 1]) {
      c.save()
      c.globalAlpha = k * (1 - q)
      c.scale(side, 1)
      c.translate(0.95 * spread, -1.0 - 0.2 * Math.sin(spread * Math.PI) + q * 0.58)
      c.rotate(spread * 0.92)
      poly([[0, -0.56], ...crown.slice(1, 4), [0.66, -0.21], ...crown.slice(5)], silver, '#c8d8e4', 0.009)
      poly([[0, -0.56], [0.18, -0.22], [0, -0.07]], side > 0 ? '#8495a4' : '#bacadd')
      poly([[0.41, -0.39], [0.34, -0.055], [0.18, -0.22]], '#354657')
      line([[0, -0.075], [0.33, -0.02], [0.55, -0.11]], '#bbcbdc', 0.01)
      line([[0, -0.56], [0, -0.025]], '#e9a86b', 0.015)
      c.restore()
    }
  }
  if (cold > 0) {
    const fracture = [[0.16, -1.54], [0.04, -1.2], [0.12, -1.05], [-0.04, -0.87], [0.035, -0.74], [-0.1, -0.59]]
    c.save()
    c.globalAlpha = k * cold
    line(fracture, '#ec9954', 0.025)
    line(fracture, '#ffe8ac', 0.009)
    for (const [x, y] of fracture) glow(x, y, 0.19, '251,114,35', 0.35)
    const rand = seeded(42)
    for (let i = 0; i < 32; i++) {
      const f = pr(t, 1.67 + rand() * 0.28, 2.78 + rand() * 0.43)
      const s = rand() > 0.5 ? 1 : -1
      const v = rand()
      if (f <= 0) continue
      c.save()
      c.translate(s * (0.21 + eOut(f) * (0.68 + v * 1.45)), -1.16 + f * (1.5 + v) - Math.sin(f * Math.PI) * 0.4)
      c.rotate(f * 8 * s + i)
      c.scale(1 - f, 1 - f)
      poly([[0, -0.13], [-0.044, 0.03], [0.025, 0.1], [0.063, -0.04]], i % 3 ? '#879aaa' : '#e7b889', '#deedf6')
      poly([[0, -0.13], [0.025, 0.1], [0.063, -0.04]], '#323c45')
      c.restore()
    }
    c.restore()
  }
}

/**
 * The approved accent over a win or a loss, on the score's own clock and bus (after its compressor and hall), so its
 * fade, stop, mute and skip follow the score. Each part plays only if the score has not been skipped past it.
 * Win: rings on G C E G from the 98 Hz impact at the strike, a glint at 2.043 s. Loss: a metal ring at 1.16 s, a 107 Hz
 * body and seven falling fragments at the strike, then low air.
 */
function accents(ac: BaseAudioContext, x: ReturnType<typeof mixer>, win: boolean) {
  const { at, live, bus, noise: source } = x
  // a small room of alternating early reflections, as the design has
  const dry = ac.createGain()
  dry.connect(bus)
  for (let i = 0; i < 20; i++) {
    const t = 0.012 + i * 0.007 + Math.random() * 0.006
    const d = ac.createDelay(0.2)
    d.delayTime.value = t
    const g = ac.createGain()
    g.gain.value = (i % 2 ? 1 : -1) * 0.26 * Math.exp(-t * 18)
    const p = ac.createStereoPanner()
    p.pan.value = i % 2 ? 1 : -1
    dry.connect(d).connect(g).connect(p).connect(bus)
  }
  const panned = (pan: number) => {
    const p = ac.createStereoPanner()
    p.pan.value = clamp(pan, -1, 1)
    p.connect(dry)
    return p
  }
  /** a sine that bends from f + bend to f, rising over `attack` and dying over `life` */
  const tone = (t: number, f: number, g: number, life: number, pan = 0, attack = 0.001, bend = 0, rate = 0.016) => {
    if (!live(t)) return
    const o = ac.createOscillator()
    o.frequency.setValueAtTime(f + bend, at(t))
    if (bend) o.frequency.setTargetAtTime(f, at(t), rate)
    const e = ac.createGain()
    e.gain.setValueAtTime(0, at(t))
    e.gain.linearRampToValueAtTime(g, at(t) + attack)
    e.gain.setTargetAtTime(0, at(t) + attack, life)
    o.connect(e).connect(panned(pan))
    o.start(at(t))
    o.stop(at(t) + life * 6 + attack)
  }
  const ring = (t: number, f: number, g: number, life: number, pan = 0, ratio = [1, 2.009, 3.97, 5.41, 7.06]) =>
    ratio.forEach((r, i) => tone(t + 0.0003 * i, f * r, g * [1, 0.36, 0.16, 0.095, 0.05][i], life / (1 + i * 0.67), pan, 0.0008 + i * 0.0002))
  /** filtered noise between lo and hi */
  const air = (t: number, len: number, g: number, lo: number, hi: number, pan: number, rise: number, dec: number) => {
    if (!live(t)) return
    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = lo
    const lp1 = ac.createBiquadFilter()
    lp1.type = 'lowpass'
    lp1.frequency.value = hi
    const lp2 = ac.createBiquadFilter()
    lp2.type = 'lowpass'
    lp2.frequency.value = hi
    const e = ac.createGain()
    e.gain.setValueAtTime(0, at(t))
    e.gain.setTargetAtTime(g, at(t), rise)
    e.gain.setTargetAtTime(0, at(t) + rise * 2, dec)
    source(t, len).connect(hp).connect(lp1).connect(lp2).connect(e).connect(panned(pan))
  }
  const body = (t: number, g: number, f: number, p = 0) => {
    tone(t, f, g, 0.054, p, 0.0016, f * 1.55, 0.008)
    tone(t + 0.003, f * 1.97, g * 0.42, 0.04, p, 0.002, 22)
    ring(t, f * 3.52, g * 0.28, 0.018, p, [1, 1.38, 2.8, 4.25])
    air(t, 0.086, g * 2.2, 160, 1040, p, 0.001, 0.018)
  }
  if (win) {
    ;[392, 523.25, 659.25, 783.99].forEach((f, i) => ring([1.7, 2.0, 2.14, 2.42][i], f, 0.078, 0.215, (i % 2 ? 1 : -1) * 0.26))
    body(1.7, 0.16, 98)
    ring(2.043, 1318.51, 0.044, 0.183, 0.17)
  } else {
    ring(1.16, 196, 0.112, 0.13, -0.12, [1, 1.53, 2.68, 4.37])
    body(1.696, 0.162, 107)
    for (let i = 0; i < 7; i++) ring(1.7 + i * 0.047, 880 / (1 + i * 0.175), 0.051 / (1 + i * 0.25), 0.064, (i % 2 ? -1 : 1) * 0.39, [1, 1.37, 2.39])
    air(1.83, 0.75, 0.17, 80, 750, 0.13, 0.059, 0.23)
  }
}
