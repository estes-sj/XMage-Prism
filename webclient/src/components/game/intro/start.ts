import { MANA, TAU, clamp, eBack, eIn, eIO, eOut, fadeOut, fitCanvas, goldStroke, lerp, makeRunes, mixer, pr, seeded, drawRune, timeline } from './kit'

/** One seat at the start of the game, in roll call order (you first). */
export interface IntroPlayer {
  id: string
  name: string
  you: boolean
  ai: boolean
  avatar: string
  /** the commander's name, colours (W U B R G letters) and picture addresses, best first; null outside Commander */
  commander: { name: string; colors: string[]; images: string[] } | null
}

export interface IntroOptions {
  players: IntroPlayer[]
  title: string
  sub: string
  speed: number
  /** the table is already dimmed (the circle waited for the commanders): no fade in */
  veiled?: boolean
  sound: { ctx: AudioContext; out: AudioNode } | null
  done: () => void
}

const ROLL = 0.8
const PIPS = [MANA.W, MANA.U, '#9a8aa0', MANA.R, MANA.G]
const glow = (c: string) => (c === 'B' ? '#9a8aa0' : MANA[c] ?? '#d8a63f')
const pipsHtml = (cols: string[]) => `<span class="pips">${cols.map((c) => `<u style="background:${MANA[c] ?? '#888'}"></u>`).join('')}</span>`
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** The seats in the order they sit round the table, clockwise from the bottom, so each portrait heads for its own seat. */
export function seatOrder<T>(items: T[], at: (item: T) => [number, number] | null, cx: number, cy: number): T[] {
  const key = (p: T) => {
    const q = at(p)
    return q ? (((Math.atan2(q[1] - cy, q[0] - cx) - Math.PI / 2) % TAU) + TAU) % TAU : Infinity
  }
  return items.map((p, k) => ({ p, k, a: key(p) })).sort((x, y) => x.a - y.a || x.k - y.k).map((x) => x.p)
}

/** where a seat's avatar is on screen now, null when it is not shown (the 3D table, a hidden panel) */
export function avatarAt(id: string): DOMRect | null {
  const el = document.querySelector(`.player-panel[data-player-id="${CSS.escape(id)}"] .pp-avatar`)
  const r = el?.getBoundingClientRect()
  return r && r.width > 0 ? r : null
}

/**
 * Plays the summoning circle over the table: the gold circle draws itself, each player takes their place on it in turn
 * with their commander flipping into the middle, VS strikes, and the circle opens like an iris onto the table while each
 * portrait lands on its seat's avatar. Returns controls to skip to the opening and to stop at once.
 */
export function runIntro(host: HTMLElement, o: IntroOptions) {
  const rnd = seeded(7)
  const W0 = () => host.clientWidth
  const H0 = () => host.clientHeight
  // the seats as they sit round the table
  const rect0 = new Map(o.players.map((p) => [p.id, avatarAt(p.id)]))
  const people = seatOrder(o.players, (p) => {
    const r = rect0.get(p.id)
    return r ? [r.left + r.width / 2, r.top + r.height / 2] : null
  }, W0() / 2, H0() / 2)
  const n = people.length
  const cmd = people.some((p) => p.commander)
  // each player's turn shortens as the table grows; without commanders the portraits only stagger in
  const DUR = !cmd ? 0.22 : n <= 2 ? 0.95 : n <= 4 ? 0.75 : 0.58
  const GATHER = ROLL + n * DUR + 0.1
  const SLAM = GATHER + 0.2
  const CUT = SLAM - 0.05
  const OPEN = SLAM + 0.7
  const T = OPEN + 0.85
  const enter = (i: number) => ROLL + i * DUR
  const pipAt = ['W', 'U', 'B', 'R', 'G'].map((c) => {
    const i = people.findIndex((p) => p.commander?.colors.includes(c))
    return i < 0 ? Infinity : enter(i) + 0.45
  })

  host.innerHTML = `<div class="gi-cam"><canvas class="gi-fx"></canvas><div class="gi-cards"></div><canvas class="gi-facets"></canvas><div class="gi-seals"></div>
    <div class="gi-spot"><b></b><span></span></div>
    <div class="gi-mid"><div class="gi-vs"><span></span><span class="sh" aria-hidden="true"></span></div><div class="gi-sub"></div></div></div>
    <canvas class="gi-grain"></canvas><div class="gi-lb t"></div><div class="gi-lb b"></div><div class="gi-hint">Click to skip</div>`
  const q = <E extends HTMLElement>(s: string) => host.querySelector(s) as E
  const cam = q<HTMLDivElement>('.gi-cam')
  const fx = q<HTMLCanvasElement>('.gi-fx')
  const ctx = fx.getContext('2d')!
  const facetsEl = q<HTMLCanvasElement>('.gi-facets')
  const fctx = facetsEl.getContext('2d')!
  const sealsEl = q<HTMLDivElement>('.gi-seals')
  const cardsEl = q<HTMLDivElement>('.gi-cards')
  const spotEl = q<HTMLDivElement>('.gi-spot')
  const mid = q<HTMLDivElement>('.gi-mid')
  const vss = q<HTMLSpanElement>('.gi-vs .sh')
  const sub = q<HTMLDivElement>('.gi-sub')
  const grain = q<HTMLCanvasElement>('.gi-grain')
  const lbt = q<HTMLDivElement>('.gi-lb.t')
  const lbb = q<HTMLDivElement>('.gi-lb.b')
  const hint = q<HTMLDivElement>('.gi-hint')
  q<HTMLSpanElement>('.gi-vs span').textContent = vss.textContent = o.title
  sub.textContent = o.sub
  {
    const c = grain.getContext('2d')!
    grain.width = grain.height = 160
    const im = c.createImageData(160, 160)
    for (let i = 0; i < im.data.length; i += 4) {
      const v = rnd() * 255
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v
      im.data[i + 3] = 255
    }
    c.putImageData(im, 0, 0)
  }

  sealsEl.innerHTML = people
    .map(
      (p, i) =>
        `<div class="gi-seal" data-i="${i}"><div class="fr"><img src="${p.avatar}" alt=""></div><div class="tag"><div class="nm">${esc(p.name)}${p.ai ? '<i>AI</i>' : ''}</div>${p.commander ? `<div class="cm">${pipsHtml(p.commander.colors)}<span class="cn">${esc(p.commander.name)}</span></div>` : ''}</div></div>`,
    )
    .join('')
  cardsEl.innerHTML = people
    .map((p, i) => (p.commander ? `<div class="gi-cmdr" data-i="${i}"><div class="in"><div class="face"><span>${esc(p.commander.name)}</span><img alt=""><div class="glint"></div></div><div class="back"></div></div></div>` : ''))
    .join('')
  // a picture that fails tries the next address; with none left the card shows its name
  cardsEl.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
    const urls = [...people[+(img.closest<HTMLElement>('.gi-cmdr')!.dataset.i ?? 0)].commander!.images]
    const next = () => {
      const u = urls.shift()
      if (u) img.src = u
      else img.remove()
    }
    img.onerror = next
    next()
  })
  const seals = [...sealsEl.querySelectorAll<HTMLElement>('.gi-seal')]
  const cards = [...cardsEl.querySelectorAll<HTMLElement>('.gi-cmdr')]

  const motes = Array.from({ length: 180 }, () => {
    const side = (rnd() * 4) | 0
    const u = rnd()
    return { sx: side < 2 ? u : side - 2, sy: side < 2 ? side : u, a: rnd() * TAU, d: 0.05 + rnd() * 0.6, v: 0.5 + rnd() * 1.4, s: 0.5 + rnd() * 1.7, r: 0.88 + rnd() * 0.3 }
  })
  const embers = Array.from({ length: 46 }, () => ({ x: rnd(), d: rnd(), v: 0.25 + rnd() * 0.5, s: 0.6 + rnd(), w: rnd() * TAU }))
  const runes = makeRunes(rnd, 40)

  let W = 0, H = 0, dpr = 1, m = 1, cx = 0, cy = 0, R = 1, D = 80, CH = 200, CW = 140, spotFor = -2
  let land: ({ x: number; y: number; w: number } | null)[] = []
  const ang = (i: number) => (n === 2 ? (i ? -Math.PI / 2 : Math.PI / 2) : Math.PI / 2 + (i * TAU) / n)
  const seatPos = (i: number): [number, number] => [W / 2 + Math.cos(ang(i)) * W * 0.4, H / 2 + Math.sin(ang(i)) * H * 0.4]

  function layout() {
    W = W0()
    H = H0()
    dpr = fitCanvas(fx, W, H)
    fitCanvas(facetsEl, W, H)
    m = Math.min(W, H)
    cx = W / 2
    cy = H / 2
    R = m * 0.3
    land = people.map((p) => {
      const r = avatarAt(p.id)
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null
    })
    D = m * (n > 4 ? 0.12 : 0.145)
    sealsEl.style.fontSize = Math.max(9, m * (n > 4 ? 0.026 : 0.031)) + 'px'
    sealsEl.querySelectorAll<HTMLImageElement>('img').forEach((im) => (im.style.width = im.style.height = D + 'px'))
    sealsEl.querySelectorAll<HTMLElement>('.cn').forEach((e) => (e.hidden = n > 4 || m < 360))
    CH = m * 0.38
    CW = (CH * 488) / 680
    cards.forEach((el) => {
      el.style.width = CW + 'px'
      el.style.height = CH + 'px'
      el.style.fontSize = m * 0.012 + 'px'
    })
    spotEl.style.fontSize = Math.max(9, m * 0.028) + 'px'
    // name tags sit beside the portrait, pointing away from the ring, so they never cover the title or a neighbour;
    // a narrow screen has no room beside the ring, so there they hang under the portrait
    const under = W < 600
    seals.forEach((el) => {
      const left = !under && Math.cos(ang(+el.dataset.i!)) < -0.3
      const tag = el.querySelector<HTMLElement>('.tag')!
      el.style.flexDirection = under ? 'column' : left ? 'row-reverse' : 'row'
      tag.style.margin = under ? '.4em 0 0' : left ? '0 .7em 0 0' : '0 0 0 .7em'
      tag.style.textAlign = under ? 'center' : left ? 'right' : 'left'
      const cm = tag.querySelector<HTMLElement>('.cm')
      if (cm) cm.style.justifyContent = under ? 'center' : left ? 'flex-end' : 'flex-start'
    })
  }

  // portrait motion, shared by the portraits and their light trails
  function sealAt(i: number, tt: number) {
    const a = ang(i)
    const rx = cx + Math.cos(a) * R
    const ry = cy + Math.sin(a) * R
    const l = land[i]
    // a seat with no avatar on screen: the portrait rises from the edge and fades out past the ring
    const [sx, sy] = l ? [l.x, l.y] : seatPos(i)
    const [lx, ly] = l ? [l.x, l.y] : [rx + Math.cos(a) * R * 0.5, ry + Math.sin(a) * R * 0.5]
    const kin = pr(tt, enter(i), enter(i) + 0.4)
    const kout = eIO(pr(tt, OPEN + 0.05, OPEN + 0.6))
    const plate = (l ? l.w : 34) / (D + m * 0.03)
    if (tt < OPEN) {
      const e = eBack(kin)
      return { x: lerp(sx, rx, e), y: lerp(sy, ry, e), s: lerp(0.45, 1, eOut(kin)), o: clamp(kin * 2.5), k: kin }
    }
    return { x: lerp(rx, lx, kout), y: lerp(ry, ly, kout), s: lerp(1, plate, kout), o: l ? 1 - pr(tt, OPEN + 0.5, OPEN + 0.7) : 1 - pr(tt, OPEN + 0.05, OPEN + 0.35), k: kout }
  }
  function motePos(p: (typeof motes)[number], tt: number): [number, number, number] {
    const a = p.a + tt * 0.6 * p.v
    const suck = eIn(pr(tt, GATHER, SLAM))
    const k = pr(tt, p.d, p.d + 0.7)
    if (tt < SLAM) {
      const e = eIO(k)
      const rr = R * p.r * (1 - 0.35 * suck)
      return [lerp(p.sx * W, cx + Math.cos(a) * rr, e), lerp(p.sy * H, cy + Math.sin(a) * rr, e), clamp(k * 3)]
    }
    const b = tt - SLAM
    const r2 = R * p.r * 0.65 + (1 - Math.exp(-b * 3)) * p.v * m * 0.9
    return [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, clamp(1 - b / 0.9)]
  }
  const ring = (r: number, w: number, a0: number, a1: number, alpha: number) => goldStroke(ctx, cx, cy, r, w, a0, a1, alpha)

  function frame(el: HTMLElement) {
    const fr = el.firstElementChild as HTMLElement
    return { ox: fr.offsetLeft + fr.offsetWidth / 2, oy: fr.offsetTop + fr.offsetHeight / 2 }
  }

  let measured = false
  function render(t: number) {
    // the table may have settled since the start (pictures, fonts): the landing spots are measured again as the circle opens
    if (!measured && t >= OPEN) {
      measured = true
      layout()
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    const lbIn = eOut(pr(t, 0, 0.4)) * (1 - eIO(pr(t, OPEN, OPEN + 0.45)))
    lbt.style.transform = `translateY(${-100 + lbIn * 100}%)`
    lbb.style.transform = `translateY(${100 - lbIn * 100}%)`
    grain.style.opacity = String(0.08 * eOut(pr(t, 0, 0.3)) * (1 - pr(t, OPEN, OPEN + 0.6)))
    grain.style.transform = `translate(${(rnd() * 64) | 0}px,${(rnd() * 64) | 0}px)`
    hint.style.opacity = t < OPEN ? '.75' : '0'
    const diag = Math.hypot(W, H) / 2
    const open = eIO(pr(t, OPEN, OPEN + 0.55))
    const fade = 1 - pr(t, OPEN + 0.1, OPEN + 0.5)
    const hit = t > SLAM ? Math.exp(-(t - SLAM) * 7) : 0
    const suck = t < SLAM ? eIn(pr(t, GATHER, SLAM)) : 0
    const ringK = (1 - 0.05 * suck) * (1 + 0.05 * hit) * (1 + open * 0.8)
    const rot = t * 0.32
    let g: CanvasGradient

    // camera: slow push, punch on the strike, shake
    const push = 1 + 0.035 * eIO(pr(t, 0, SLAM)) * (1 - open) + 0.045 * hit
    const sh = hit * m * 0.012
    cam.style.transform = `translate(${Math.sin(t * 93) * sh}px,${Math.cos(t * 71) * sh}px) scale(${push})`

    // veil, vignette, iris
    const veil = 0.9 * (o.veiled ? 1 : eOut(pr(t, 0, 0.35))) * (1 - 0.5 * open)
    ctx.fillStyle = `rgba(5,7,9,${veil})`
    ctx.fillRect(0, 0, W, H)
    g = ctx.createRadialGradient(cx, cy, m * 0.3, cx, cy, diag)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, `rgba(0,0,0,${0.5 * veil})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    if (open > 0) {
      const r = open * diag * 1.15
      ctx.globalCompositeOperation = 'destination-out'
      g = ctx.createRadialGradient(cx, cy, Math.max(0, r - m * 0.14), cx, cy, r + 1)
      g.addColorStop(0, '#000')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, r + 2, 0, TAU)
      ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      if (r > R) {
        ctx.strokeStyle = `rgba(241,223,174,${0.7 * (1 - open)})`
        ctx.lineWidth = m * 0.006
        ctx.beginPath()
        ctx.arc(cx, cy, r - m * 0.07, 0, TAU)
        ctx.stroke()
      }
    }

    // light rays behind the circle
    const rays = (0.18 * eOut(pr(t, GATHER - 0.5, SLAM)) + 1.1 * hit + 0.25 * +(t > SLAM)) * fade
    if (rays > 0.01)
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU + t * 0.12 + (k % 2) * 0.1
        const w = 0.05 + (k % 3) * 0.025
        const len = diag * (k % 2 ? 0.9 : 1.25)
        g = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, len)
        g.addColorStop(0, `rgba(241,210,140,${0.22 * rays})`)
        g.addColorStop(1, 'rgba(241,210,140,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, len, a - w, a + w)
        ctx.closePath()
        ctx.fill()
      }
    const gl = (eOut(pr(t, 0.3, 1)) * (1 + 0.6 * suck) + 1.6 * hit) * fade
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6)
    g.addColorStop(0, `rgba(216,166,63,${0.2 * gl})`)
    g.addColorStop(0.6, `rgba(216,166,63,${0.06 * gl})`)
    g.addColorStop(1, 'rgba(216,166,63,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    // the circle, drawn normally so the metal gradients stay solid
    ctx.globalCompositeOperation = 'source-over'
    const s1 = eIO(pr(t, 0.2, 0.65))
    const s2 = eIO(pr(t, 0.28, 0.72))
    const s3 = eIO(pr(t, 0.36, 0.8))
    const top = -Math.PI / 2
    const pa = (k: number) => top + (k * TAU) / 5 - rot * 0.5
    const prr = R * 0.62 * ringK
    if (s1 > 0 && fade > 0) {
      const r1 = R * 1.07 * ringK, r2 = R * ringK, r3 = R * 0.9 * ringK, r4 = R * 0.76 * ringK
      ring(r2, m * 0.009, top + rot, top + rot + s1 * TAU, fade)
      ring(r3, m * 0.005, top - rot, top - rot + s2 * TAU, fade)
      ring(r4, m * 0.004, top + rot * 0.7, top + rot * 0.7 + s3 * TAU, fade)
      ctx.globalAlpha = 0.7 * fade * s2
      ctx.strokeStyle = '#d8a63f'
      ctx.lineWidth = Math.max(1, m * 0.002)
      ctx.setLineDash([m * 0.01, m * 0.012])
      ctx.lineDashOffset = -t * m * 0.05
      ctx.beginPath()
      ctx.arc(cx, cy, r1, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.strokeStyle = '#e2b764'
      ctx.lineWidth = Math.max(1, m * 0.0024)
      for (let k = 0; k < 72 && k / 72 <= s1; k++) {
        const a = top + (k / 72) * TAU + rot * 0.5
        const long = k % 6 === 0
        const q1 = r3 + (r2 - r3) * (long ? 0.2 : 0.42)
        const q2 = r2 - (r2 - r3) * (long ? 0.2 : 0.42)
        ctx.globalAlpha = fade * (long ? 1 : 0.7)
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * q1, cy + Math.sin(a) * q1)
        ctx.lineTo(cx + Math.cos(a) * q2, cy + Math.sin(a) * q2)
        ctx.stroke()
      }
      const rs = (r3 - r4) * 0.62
      const rr = (r3 + r4) / 2
      ctx.lineWidth = Math.max(1, m * 0.0026)
      ctx.lineCap = 'round'
      runes.forEach((segs, k) => {
        const on = pr(t, 0.3 + k * 0.011, 0.42 + k * 0.011)
        if (!on) return
        const a = top + (k / runes.length) * TAU - rot * 0.8
        ctx.save()
        ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
        ctx.rotate(a + Math.PI / 2)
        ctx.globalAlpha = fade * on * (0.75 + 0.25 * Math.sin(t * 6 + k))
        ctx.strokeStyle = on < 1 ? '#fff6dc' : '#e9c372'
        drawRune(ctx, segs, rs)
        ctx.restore()
      })
      ctx.globalAlpha = 0.5 * fade * s3
      ctx.strokeStyle = '#b8893a'
      ctx.lineWidth = Math.max(1, m * 0.003)
      for (let k = 0; k < 3; k++) {
        const a = -rot * 1.6 + (k * TAU) / 3
        ctx.beginPath()
        ctx.arc(cx, cy, R * 0.44 * ringK, a, a + 1.4)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      PIPS.forEach((c, k) => {
        const a = pa(k)
        const px = cx + Math.cos(a) * prr
        const py = cy + Math.sin(a) * prr
        // a dark socket until a commander of that colour arrives (outside Commander they light with the ring)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 0.6 * fade * s3
        ctx.strokeStyle = '#8a6a2a'
        ctx.lineWidth = Math.max(1, m * 0.002)
        ctx.beginPath()
        ctx.arc(px, py, m * 0.011, 0, TAU)
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'lighter'
        const at = cmd ? pipAt[k] : 0.5 + k * 0.06
        const on = eOut(pr(t, at, at + 0.2))
        if (!on) return
        const s = m * 0.014 * on * (1 + 0.4 * hit + 0.6 * Math.exp(-Math.max(0, t - at) * 6))
        const pg = ctx.createRadialGradient(px, py, 0, px, py, s * 3.6)
        pg.addColorStop(0, '#ffffff')
        pg.addColorStop(0.18, c)
        pg.addColorStop(0.45, c + '66')
        pg.addColorStop(1, c + '00')
        ctx.globalAlpha = fade
        ctx.fillStyle = pg
        ctx.beginPath()
        ctx.arc(px, py, s * 3.6, 0, TAU)
        ctx.fill()
        ctx.globalAlpha = 1
      })
    }

    ctx.globalCompositeOperation = 'lighter'
    // portrait light trails
    for (let i = 0; i < n; i++) {
      const p = sealAt(i, t)
      const pq = sealAt(i, t - 0.09)
      if (p.k <= 0 || p.k >= 1 || p.o <= 0) continue
      const lg = ctx.createLinearGradient(pq.x, pq.y, p.x, p.y)
      lg.addColorStop(0, 'rgba(241,210,140,0)')
      lg.addColorStop(1, `rgba(241,210,140,${0.5 * p.o})`)
      ctx.strokeStyle = lg
      ctx.lineCap = 'round'
      ctx.lineWidth = D * 0.45 * p.s
      ctx.beginPath()
      ctx.moveTo(pq.x, pq.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }
    // motes with short streaks, dimmer during the roll call
    ctx.lineCap = 'round'
    for (const p of motes) {
      const [x, y, m0] = motePos(p, t)
      const al = m0 * (cmd && t < GATHER && t > ROLL ? 0.55 : 1)
      if (al <= 0) continue
      const [px, py] = motePos(p, t - 0.014)
      const s = p.s * m * 0.0032
      ctx.strokeStyle = `rgba(255,222,150,${al * 0.9})`
      ctx.lineWidth = s * 1.2
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.fillStyle = `rgba(216,166,63,${al * 0.18})`
      ctx.beginPath()
      ctx.arc(x, y, s * 3.2, 0, TAU)
      ctx.fill()
    }
    // rising embers in the hold
    if (t > SLAM)
      for (const e of embers) {
        const b = t - SLAM - e.d * 0.3
        if (b <= 0) continue
        const al = clamp(b * 4) * clamp(1 - b / 1.1) * fade
        const x = e.x * W + Math.sin(b * 3 + e.w) * m * 0.02
        const y = H * (1.02 - b * e.v * 0.8)
        ctx.fillStyle = `rgba(255,190,110,${al * (0.6 + 0.4 * Math.sin(t * 20 + e.w))})`
        ctx.beginPath()
        ctx.arc(x, y, e.s * m * 0.003, 0, TAU)
        ctx.fill()
      }
    // strike: two shockwaves, anamorphic flare, flash
    if (t > SLAM) {
      const b = t - SLAM
      ;[0, 0.07].forEach((dl, j) => {
        const kk = clamp((b - dl) / 0.65)
        if (kk <= 0 || kk >= 1) return
        ctx.strokeStyle = `rgba(255,236,190,${(j ? 0.35 : 0.6) * (1 - kk) ** 2})`
        ctx.lineWidth = m * (j ? 0.004 : 0.008) * (1 - kk) + 1
        ctx.beginPath()
        ctx.arc(cx, cy, R + eOut(kk) * diag * 1.3, 0, TAU)
        ctx.stroke()
      })
      const fl = Math.exp(-b * 5)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(1, 0.035)
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.6)
      g.addColorStop(0, `rgba(255,248,230,${0.9 * fl})`)
      g.addColorStop(0.25, `rgba(241,200,120,${0.35 * fl})`)
      g.addColorStop(1, 'rgba(241,200,120,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, W * 0.6, 0, TAU)
      ctx.fill()
      ctx.restore()
      ctx.fillStyle = `rgba(255,246,226,${0.38 * Math.exp(-b * 14)})`
      ctx.fillRect(0, 0, W, H)
    }
    ctx.globalCompositeOperation = 'source-over'

    // centre title: stamps in on the strike, a shine runs across in the hold
    const vk = pr(t, SLAM - 0.1, SLAM)
    const vsz = (n === 2 ? 0.17 : 0.07) * m
    mid.style.fontSize = vsz + 'px'
    sub.style.fontSize = (m * 0.028) / vsz + 'em'
    sub.style.opacity = String(pr(t, SLAM + 0.1, SLAM + 0.35))
    mid.style.opacity = String(vk * fade)
    mid.style.transform = `translate(-50%,-50%) scale(${lerp(2.6, 1, eOut(vk)) * (1 + 0.04 * hit) * (1 + open * 0.3)})`
    vss.style.backgroundPosition = `${lerp(100, -50, eIO(pr(t, SLAM + 0.15, SLAM + 0.6)))}% 0`

    // portraits
    seals.forEach((el) => {
      const i = +el.dataset.i!
      const p = sealAt(i, t)
      const { ox, oy } = frame(el)
      el.style.opacity = String(p.o)
      el.style.transformOrigin = `${ox}px ${oy}px`
      el.style.transform = `translate(${p.x - ox}px,${p.y - oy}px) scale(${p.s * (1 + 0.07 * hit)})`
      el.querySelector<HTMLElement>('.tag')!.style.opacity = String(t < OPEN ? pr(t, enter(i) + 0.2, enter(i) + 0.45) : 1 - pr(t, OPEN, OPEN + 0.2))
    })
    commanders(t, hit)
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    fctx.clearRect(0, 0, W, H)
    fctx.translate(cx, cy)
    fctx.scale(R, R)
    facets(fctx, t, SLAM)
  }

  // the roll call: each commander flips into the middle, then tucks in behind its player
  function cardAt(i: number, tt: number, hit: number) {
    const s = enter(i)
    const p = sealAt(i, tt)
    const a = pr(tt, s + 0.12, s + 0.45)
    const hold = s + DUR * 0.78
    const c = eIO(pr(tt, hold, hold + 0.32))
    const tilt = i % 2 ? 9 : -9
    const tuckH = D * 1.45 * p.s * (1 + 0.07 * hit)
    const tx = p.x + Math.sign(tilt) * D * 0.22 * p.s
    const ty = p.y - D * 0.42 * p.s
    const mx = cx
    const my = cy - m * 0.02
    if (a <= 0) return null
    if (c <= 0) {
      const e = eOut(a)
      return { x: lerp(p.x, mx, e), y: lerp(p.y, my, e), h: lerp(D * 0.5, CH, e), ry: 180 * (1 - eIO(a)), rz: lerp(tilt, 0, e), o: clamp(a * 4), z: 6, a, c }
    }
    const op = tt >= OPEN ? 1 - pr(tt, OPEN + 0.05, OPEN + 0.4) : 1
    return { x: lerp(mx, tx, c), y: lerp(my, ty, c), h: lerp(CH, tuckH, c), ry: 0, rz: lerp(0, tilt, c), o: op, z: c < 0.7 ? 6 : 3, a, c }
  }
  function commanders(t: number, hit: number) {
    let spot = -1
    let spotO = 0
    ctx.globalCompositeOperation = 'lighter'
    for (const el of cards) {
      const i = +el.dataset.i!
      const qd = cardAt(i, t, hit)
      const s = enter(i)
      if (!qd) {
        el.style.opacity = '0'
        continue
      }
      el.style.opacity = String(qd.o)
      el.style.zIndex = String(qd.z)
      el.style.transform = `translate(${qd.x - CW / 2}px,${qd.y - CH / 2}px) rotate(${qd.rz}deg) scale(${qd.h / CH})`
      ;(el.firstElementChild as HTMLElement).style.transform = `rotateY(${qd.ry}deg)`
      el.querySelector<HTMLElement>('.glint')!.style.backgroundPosition = `${lerp(110, -40, eIO(pr(t, s + 0.3, s + 0.75)))}% 0`
      // the commander's colours burn behind it while it is in the middle
      const glowK = eOut(qd.a) * (1 - qd.c)
      if (glowK > 0.01) {
        const cols = people[i].commander!.colors.map(glow)
        if (!cols.length) cols.push('#c9c2b0')
        cols.forEach((col, k) => {
          const an = t * 1.4 + (k * TAU) / cols.length
          const ox = qd.x + Math.cos(an) * m * 0.06
          const oy = qd.y + Math.sin(an) * m * 0.06
          const rr = m * 0.34
          const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, rr)
          g.addColorStop(0, col + '88')
          g.addColorStop(1, col + '00')
          ctx.globalAlpha = 0.5 * glowK
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(ox, oy, rr, 0, TAU)
          ctx.fill()
        })
        ctx.globalAlpha = 1
        const b = t - (s + 0.45)
        if (b > 0 && b < 0.5) {
          ctx.strokeStyle = `rgba(255,240,205,${0.7 * (1 - b / 0.5) ** 2})`
          ctx.lineWidth = m * 0.006 * (1 - b / 0.5) + 1
          ctx.beginPath()
          ctx.arc(qd.x, qd.y, CH * 0.55 + b * m * 0.7, 0, TAU)
          ctx.stroke()
        }
      }
      const so = pr(t, s + 0.35, s + 0.5) * (1 - pr(t, s + DUR * 0.74, s + DUR * 0.82))
      if (so > spotO) {
        spot = i
        spotO = so
      }
    }
    // the seat on the ring flares as the portrait lands
    for (let i = 0; i < n; i++) {
      const lb = t - (enter(i) + 0.4)
      if (lb <= 0 || lb >= 0.6) continue
      const p = sealAt(i, t)
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, D * 1.2)
      g.addColorStop(0, `rgba(255,236,190,${0.6 * (1 - lb / 0.6)})`)
      g.addColorStop(1, 'rgba(255,236,190,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(p.x, p.y, D * 1.2, 0, TAU)
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
    if (spot !== spotFor) {
      spotFor = spot
      if (spot >= 0) {
        const p = people[spot]
        spotEl.querySelector('b')!.textContent = p.commander!.name
        spotEl.querySelector('span')!.innerHTML = `${pipsHtml(p.commander!.colors)}${p.you ? 'Your commander' : esc(p.name)}${p.ai ? '<i>AI</i>' : ''}`
      }
    }
    spotEl.style.opacity = String(spotO)
    if (spot >= 0) spotEl.style.transform = `translate(${cx - spotEl.offsetWidth / 2}px,${cy - m * 0.02 + CH * 0.5 - spotEl.offsetHeight * 0.35 + (1 - eOut(spotO)) * 8}px)`
  }

  // ---------- sound: the Cinematic score from the prototype ----------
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
    const x = mixer(ac, out, t0, o.speed, from)
    const { at, live, gain, filt, osc, noise, route, ping, bell, hitEnv, panner } = x
    if (live(0)) {
      // riser: a sub and detuned saws behind an opening low-pass
      const lp = filt('lowpass', 180, 1.2)
      const rg = gain()
      lp.frequency.setValueAtTime(180, at(0))
      lp.frequency.exponentialRampToValueAtTime(1400, at(CUT))
      lp.connect(rg)
      rg.gain.setValueAtTime(0, at(0))
      rg.gain.linearRampToValueAtTime(0.05, at(0.3))
      rg.gain.exponentialRampToValueAtTime(0.2, at(CUT - 0.02))
      rg.gain.linearRampToValueAtTime(0, at(CUT + 0.01))
      route(rg, 1, 0.25)
      const sb = osc('sine', 55, 0, CUT + 0.05)
      sb.frequency.linearRampToValueAtTime(62, at(CUT))
      sb.connect(gain(0.55)).connect(lp)
      for (const f of [55, 55.4, 82.4, 110.3]) {
        const s = osc('sawtooth', f, 0, CUT + 0.05)
        s.frequency.linearRampToValueAtTime(f * 1.06, at(CUT))
        s.connect(gain(0.12)).connect(lp)
      }
      // air: band-passed noise sweeping up and across
      const bp = filt('bandpass', 300, 1.4)
      const ng = gain()
      const p = panner()
      bp.frequency.setValueAtTime(300, at(0.15))
      bp.frequency.exponentialRampToValueAtTime(6000, at(CUT))
      ng.gain.setValueAtTime(0.0001, at(0.15))
      ng.gain.exponentialRampToValueAtTime(0.09, at(CUT - 0.02))
      ng.gain.linearRampToValueAtTime(0, at(CUT + 0.01))
      p.pan?.setValueAtTime(-0.7, at(0.15))
      p.pan?.linearRampToValueAtTime(0.7, at(CUT))
      noise(0.15, CUT).connect(bp).connect(ng).connect(p)
      route(p, 1, 0.3)
      // shimmer as the ring draws
      const PENT = [1174.7, 1318.5, 1480, 1760, 1975.5, 2349.3]
      for (let k = 0; k < 14; k++) ping(PENT[(k * 7 + (k >> 1)) % 6], 0.2 + k * 0.04, 0.05, 0.45, (k % 2 ? 1 : -1) * (0.3 + (k % 3) * 0.2), 1)
      // the roll call: a whoosh in, a bell and thunk on landing, a ping per colour, a soft whoosh out, panned to the seat
      const ARP = [220, 277.2, 329.6, 440, 554.4, 659.3, 880, 1108.7]
      const COL: Record<string, number> = { W: 2637, U: 2349.3, B: 1975.5, R: 1760, G: 1568 }
      people.forEach((pl, i) => {
        if (!pl.commander) return
        const s = enter(i)
        const pan = n === 2 ? (i ? 0.25 : -0.25) : Math.cos(ang(i)) * 0.6
        const ld = s + 0.45
        const wb = filt('bandpass', 500, 1.2)
        const wg = gain()
        wb.frequency.setValueAtTime(500, at(s + 0.1))
        wb.frequency.exponentialRampToValueAtTime(3500, at(ld))
        wg.gain.setValueAtTime(0, at(s + 0.1))
        wg.gain.linearRampToValueAtTime(0.07, at(ld - 0.03))
        wg.gain.linearRampToValueAtTime(0, at(ld + 0.04))
        noise(s + 0.1, 0.4).connect(wb).connect(wg)
        route(wg, 1, 0.3, pan)
        bell(ARP[i % ARP.length], ld, 0.1, 1.2, pan * 0.6)
        const th = osc('sine', 150, ld, 0.25)
        const tg = gain()
        th.frequency.exponentialRampToValueAtTime(60, at(ld + 0.14))
        th.connect(tg)
        hitEnv(tg, ld, 0.22, 0.14)
        route(tg, 1, 0.15)
        pl.commander.colors.forEach((c, k) => COL[c] && ping(COL[c], ld + 0.06 + k * 0.045, 0.035, 0.5, pan, 1))
        const ob = filt('bandpass', 2500, 1.2)
        const og = gain()
        const away = s + DUR * 0.78
        ob.frequency.setValueAtTime(2500, at(away))
        ob.frequency.exponentialRampToValueAtTime(600, at(away + 0.3))
        og.gain.setValueAtTime(0, at(away))
        og.gain.linearRampToValueAtTime(0.035, at(away + 0.1))
        og.gain.linearRampToValueAtTime(0, at(away + 0.32))
        noise(away, 0.35).connect(ob).connect(og)
        route(og, 1, 0.2, pan)
      })
      // reverse swell into the strike
      const hp = filt('highpass', 3000, 0.7)
      const rgn = gain()
      rgn.gain.setValueAtTime(0.0001, at(SLAM - 0.5))
      rgn.gain.exponentialRampToValueAtTime(0.12, at(CUT - 0.01))
      rgn.gain.linearRampToValueAtTime(0, at(CUT + 0.01))
      noise(SLAM - 0.5, CUT - SLAM + 0.52).connect(hp).connect(rgn)
      route(rgn, 1, 0.4)
    }
    if (live(SLAM)) {
      const s = SLAM
      x.strike(s, 1, 0.55, 0.045)
      // brass stab: C and G with a sus2 on top, the filter closing
      const lp = filt('lowpass', 2600, 1.5)
      const bg = gain()
      lp.frequency.setValueAtTime(2600, at(s))
      lp.frequency.exponentialRampToValueAtTime(380, at(s + 1.4))
      lp.connect(bg)
      bg.gain.setValueAtTime(0, at(s))
      bg.gain.linearRampToValueAtTime(0.5, at(s + 0.015))
      bg.gain.setTargetAtTime(0, at(s + 0.2), 0.55)
      route(bg, 0.9, 0.7)
      for (const f of [65.4, 98, 130.8, 196, 293.7]) for (const dt of [-0.12, 0.12]) osc('sawtooth', f * (1 + dt / 100), s, 2.2).connect(gain(0.09)).connect(lp)
    }
    if (live(OPEN)) {
      const s = OPEN
      const bp = filt('bandpass', 4000, 1.1)
      const wg = gain()
      const p = panner()
      bp.frequency.setValueAtTime(4000, at(s))
      bp.frequency.exponentialRampToValueAtTime(400, at(s + 0.65))
      wg.gain.setValueAtTime(0, at(s))
      wg.gain.linearRampToValueAtTime(0.22, at(s + 0.2))
      wg.gain.linearRampToValueAtTime(0, at(s + 0.75))
      p.pan?.setValueAtTime(-0.6, at(s))
      p.pan?.linearRampToValueAtTime(0.6, at(s + 0.7))
      noise(s, 0.8).connect(bp).connect(wg).connect(p)
      route(p, 1, 0.4)
      ;[[523.25, 0.2], [659.25, 0.29], [783.99, 0.38], [1046.5, 0.47]].forEach(([f, d], j) => ping(f, s + d, 0.09, 1.2, (j - 1.5) * 0.25, 1))
      const lg = gain()
      osc('sine', 65.4, s + 0.38, 1.6).connect(lg)
      hitEnv(lg, s + 0.38, 0.2, 1.2, 0.05)
      route(lg, 1, 0.3)
    }
    return x.bus
  }

  layout()
  render(0)
  const ro = new ResizeObserver(() => {
    layout()
    render(clock.t)
  })
  ro.observe(host)
  let ended = false
  const finish = () => {
    if (ended) return
    ended = true
    ro.disconnect()
    clock.stop()
    o.done()
  }
  const clock = timeline(T, o.speed, render, finish)
  playFrom(0)
  let stopped = false
  return {
    /** stops once: the picture goes; the sound fades quickly if cut short (a skip), else its ring and hall tail off under the deal */
    stop() {
      if (stopped) return
      stopped = true
      const whole = ended
      ended = true
      ro.disconnect()
      clock.stop()
      if (o.sound) fadeOut(o.sound.ctx, bus, whole ? 2.5 : 0.12)
    },
  }
}

/**
 * Five panes of coloured glass, one per colour of mana, just outside the rune circle: they light in turn as the circle
 * draws, their points flare once on the strike and they fade as the iris opens. Drawn in units of the ring's radius
 * around its centre, at intro time t, with the strike at hit.
 */
function facets(c: CanvasRenderingContext2D, t: number, hit: number) {
  const k = eOut(pr(t, 0.14, 0.86))
  const fade = 1 - eIn(pr(t, hit + 0.1, hit + 0.76))
  if (!k || !fade) return
  const flash = Math.exp(-Math.abs(t - hit) * 8)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  type P = number[][]
  const path = (p: P) => {
    c.beginPath()
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  }
  const poly = (p: P, fill?: string, stroke?: string, weight = 0.006) => {
    path(p)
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
    path(p)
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
  // white, blue, black, red, green, round the circle from the top
  const hues = ['247,235,188', '93,181,233', '176,145,194', '232,99,63', '95,192,135']
  for (let i = 0; i < 5; i++) {
    c.save()
    c.rotate((i * TAU) / 5)
    const p = eOut(pr(t, 0.14 + i * 0.055, 0.74 + i * 0.055))
    const col = hues[i]
    const a = 1.18 + 0.17 * p + 0.18 * flash
    c.globalAlpha = fade * k * p
    glow(0, -a, 0.46, col, 0.31 + flash * 0.24)
    for (const j of [-1, 1]) {
      c.save()
      c.scale(j, 1)
      poly([[0, -a], [0.082, -1.19], [0, -1.065]], `rgba(${col},.4)`, '#e3b562')
      poly([[0, -a], [0.082, -1.19], [0, -1.215]], `rgba(${col},.84)`)
      poly([[0.082, -1.19], [0.42, -1.17], [0.635, -0.875], [0.17, -1.052]], `rgba(${col},.105)`, 'rgba(238,209,148,.55)', 0.004)
      line([[0, -a], [0.3, -1.175], [0.55, -1.055], [0.635, -0.875]], 'rgba(245,208,129,.6)', 0.004)
      poly([[0.1, -1.175], [0.3, -1.175], [0.455, -1.05]], `rgba(${col},.21)`)
      c.restore()
    }
    star(0, -a, 0.05 + 0.11 * flash)
    c.restore()
  }
  c.globalAlpha = 1
}
