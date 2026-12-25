import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// a sample duel: every proposal is a flag, and place() puts everything where the flags say
export function start(canvas, IMG, flags, onFps) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.5, 120)
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.maxPolarAngle = 1.45; ctl.minDistance = 4; ctl.maxDistance = 34; ctl.enablePan = true
  const W = 1, H = 1.4, FW = 15.7, FH = 5.3, EDGE = 2.1, ZT = FH + EDGE
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const loader = new THREE.TextureLoader()
  const tex = (k, near) => { const t = loader.load(IMG[k]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = near ? R.capabilities.getMaxAnisotropy() : 1; return t }
  const T = {}; const T1 = {}
  for (const k of Object.keys(IMG)) if (!/^(av|bg)/.test(k)) { T[k] = tex(k, true); T1[k] = tex(k, false); T1[k].minFilter = THREE.LinearMipmapLinearFilter }
  const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

  // ---- light ----
  const amb = new THREE.HemisphereLight('#ffe9c8', '#1a2430', 1), key = new THREE.SpotLight('#ffdcaa', 900, 60, 0.75, 0.7, 2)
  key.position.set(-5, 15, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; key.shadow.camera.near = 4; key.shadow.camera.far = 40
  const flash = new THREE.PointLight('#ff9a4a', 0, 14, 1.6); flash.position.set(0, 1.5, 0)
  S.add(amb, key, key.target, flash)

  // ---- table and room ----
  const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6) } }
  const felt = (base) => draw(1024, 1024, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, 90000, 0.07) })
  const wood = (a, b) => draw(1024, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = b; g.globalAlpha = 0.05 + Math.random() * 0.2; g.lineWidth = 0.5 + Math.random() * 2; const y = Math.random() * h, s = Math.random() * 9; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 130 + s) * 5); g.stroke() } g.globalAlpha = 1; noise(g, w, h, 9000, 0.06) })
  const stone = () => draw(1024, 1024, (g, w, h) => { g.fillStyle = '#4a4d55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,22,28' : '150,155,165'},.05)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 90, 0, 7); g.fill() } noise(g, w, h, 60000, 0.12) })
  const THEMES = {
    tavern: { top: () => felt('#1f4a38'), rim: () => wood('#5b351b', '#1f0f05'), bg: 'bgcoffee', lamp: '#ffd6a0', sky: '#ffe4bd', trim: '#c99b35' },
    arcane: { top: () => felt('#2b2350'), rim: () => wood('#2c2340', '#0b0716'), bg: 'bgnebula', lamp: '#f0e8ff', sky: '#e6e0ff', trim: '#a98bff' },
    keep: { top: stone, rim: () => wood('#3a3632', '#12100e'), bg: 'bgisland', lamp: '#fff0d8', sky: '#d9e6f5', trim: '#b9c4cf' },
  }
  const built = {}
  const themeOf = (id) => (built[id] ??= { ...THEMES[id], topT: THEMES[id].top(), rimT: THEMES[id].rim(), bgT: (() => { const t = loader.load(IMG[THEMES[id].bg]); t.colorSpace = THREE.SRGBColorSpace; return t })() })
  const room = new THREE.Group(); S.add(room)
  const RW = FW / 2 + 1.1, RH = ZT + 0.35
  const round = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s }
  const topMat = new THREE.MeshStandardMaterial({ roughness: 0.95 }), rimMat = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 })
  const topGeo = new THREE.ShapeGeometry(round(RW, RH, 1.3), 12); { const p = topGeo.attributes.position, uv = topGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 7, p.getY(i) / 7) }
  const top = new THREE.Mesh(topGeo, topMat); top.rotation.x = -Math.PI / 2; top.position.y = -0.03; top.receiveShadow = true
  const rimShape = round(RW + 0.75, RH + 0.75, 1.9); rimShape.holes.push(round(RW, RH, 1.3))
  const rimGeo = new THREE.ExtrudeGeometry(rimShape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 4, curveSegments: 14 }); { const p = rimGeo.attributes.position, uv = rimGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getY(i) / 3) }
  const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.x = -Math.PI / 2; rim.position.y = -0.2; rim.castShadow = rim.receiveShadow = true
  room.add(top, rim)
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(FW + 4, ZT * 2 + 1), new THREE.MeshBasicMaterial({ color: '#0f1a16' })); plain.rotation.x = -Math.PI / 2; plain.position.y = -0.06; S.add(plain)
  const mats = [1, -1].map((s) => {
    const g = new THREE.Group(); g.position.z = s * (FH / 2 + 0.18)
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ color: s > 0 ? '#22382f' : '#1c2c26' })); flat.rotation.x = -Math.PI / 2; flat.position.y = -0.02
    const line = new THREE.Mesh(new THREE.ShapeGeometry((() => { const o = round(FW / 2, FH / 2, 0.35); o.holes.push(round(FW / 2 - 0.05, FH / 2 - 0.05, 0.3)); return o })(), 8), new THREE.MeshBasicMaterial({ color: '#c99b35', transparent: true })); line.rotation.x = -Math.PI / 2; line.position.y = -0.012
    g.add(flat, line); S.add(g); return { flat, line }
  })

  // ---- cards ----
  const cardShape = round(W / 2, H / 2, 0.055)
  const faceGeo = new THREE.ShapeGeometry(cardShape, 6); { const p = faceGeo.attributes.position, uv = faceGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5) }
  const bodyGeo = new THREE.ExtrudeGeometry(cardShape, { depth: 0.022, bevelEnabled: false, curveSegments: 6 })
  const edgeMat = new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.8 })
  const face = {}
  const faceMat = (k) => { const id = k + +flags.light + +flags.sharp; return (face[id] ??= flags.light ? new THREE.MeshStandardMaterial({ map: (flags.sharp ? T : T1)[k], roughness: 0.6, metalness: 0, color: '#c4c4c4', emissive: '#ffffff', emissiveMap: (flags.sharp ? T : T1)[k], emissiveIntensity: 0.26 }) : new THREE.MeshBasicMaterial({ map: (flags.sharp ? T : T1)[k] })) }
  const cards = []
  const badge = (txt) => draw(256, 128, (g) => { g.fillStyle = '#10141a'; g.strokeStyle = '#e9c566'; g.lineWidth = 9; g.beginPath(); g.roundRect(8, 8, 240, 112, 34); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 78px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68) })
  function card(k, side, role, pt) {
    const g = new THREE.Group(), inner = new THREE.Group(); inner.rotation.x = -Math.PI / 2; g.add(inner)
    const body = new THREE.Mesh(bodyGeo, edgeMat), f = new THREE.Mesh(faceGeo, faceMat(k)), b = new THREE.Mesh(faceGeo, faceMat('back')); b.rotation.y = Math.PI
    body.castShadow = true; body.receiveShadow = true; f.receiveShadow = true; f.castShadow = true; inner.add(body, f, b)
    const c = { k, side, role, pt, g, inner, body, f, b, pos: new THREE.Vector3(), rot: new THREE.Euler(), s: 1, tapped: false, hidden: false, dim: 1 }
    // what the pointer meets is the card where it lies, so a raised card does not hide its neighbors from it
    c.hit = new THREE.Mesh(faceGeo, edgeMat); c.hit.visible = false; c.hit.userData.card = c; S.add(c.hit)
    f.userData.card = c
    if (pt) {
      c.badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badge(pt) })); c.badge.scale.set(0.5, 0.25, 1); c.badge.renderOrder = 5; S.add(c.badge)
      // the creature itself, cut from the picture, standing on its card
      const t = T[k].clone(); t.repeat.set(0.84, 0.42); t.offset.set(0.08, 0.465); t.needsUpdate = true
      const fade = draw(256, 192, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.filter = 'blur(14px)'; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(28, 28, w - 56, h - 40, 40); x.fill() }); fade.colorSpace = THREE.NoColorSpace
      c.pop = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.8), new THREE.MeshBasicMaterial({ map: t, alphaMap: fade, transparent: true, side: THREE.DoubleSide, depthWrite: false })); S.add(c.pop)
      T[k].source.data ?? (T[k].onUpdate = () => { t.source = T[k].source; t.needsUpdate = true })
    }
    S.add(g); cards.push(c); return c
  }
  const me = { creatures: [['angel', '4/4'], ['thrag', '6/4'], ['hawk', '4/5'], ['bears', '2/2'], ['elves', '1/1']], other: ['ring'], lands: [['plains', 3], ['forest', 3]] }
  const op = { creatures: [['shivan', '8/8'], ['titan', '6/6'], ['guide', '2/2']], other: ['bone'], lands: [['mountain', 4], ['island', 2]] }
  const sides = [me, op].map((d, i) => { const s = i ? -1 : 1; return { s, creatures: d.creatures.map(([k, pt]) => card(k, s, 'creature', pt)), other: d.other.map((k) => card(k, s, 'other')), lands: d.lands.map(([k, n]) => Array.from({ length: n }, () => card(k, s, 'land'))) } })
  sides[0].lands[1][2].tapped = true; sides[0].creatures[4].tapped = true
  const hand = ['bolt', 'counter', 'wrath', 'atraxa', 'tutor', 'plains', 'forest'].map((k) => card(k, 1, 'hand')), opHand = Array.from({ length: 5 }, () => card('back', -1, 'ophand'))
  const spells = ['growth', 'fireball'].map((k) => card(k, 1, 'stack'))
  const grave = [1, -1].map((s) => card(s > 0 ? 'blade' : 'opt', s, 'pile'))
  const libs = [1, -1].map((s) => card('back', s, 'pile'))

  // ---- counters: today a label over the name, else beads on the picture ----
  const KINDS = { '+1/+1': '#2f9e58', charge: '#3f7fd0', flying: '#c98a1e' }
  for (const [c, list] of [[sides[0].creatures[2], [['+1/+1', 2]]], [sides[0].creatures[1], [['+1/+1', 1], ['flying', 1]]], [sides[1].creatures[0], [['+1/+1', 3]]], [sides[0].other[0], [['charge', 4]]]]) {
    c.counters = list
    c.label = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.18), new THREE.MeshBasicMaterial({ map: draw(288, 72, (g) => { g.fillStyle = '#10141a'; g.fillRect(0, 0, 288, 72); g.fillStyle = '#fff'; g.font = '700 42px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${list[0][1]} ${list[0][0]}${list.length > 1 ? ' +' : ''}`, 144, 38) }) })); c.label.position.set(-0.12, 0.6, 0.05); c.inner.add(c.label)
    c.beads = list.map(([kind, n], i) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.135, 28), new THREE.MeshBasicMaterial({ transparent: true, map: draw(128, 128, (g) => { const q = g.createRadialGradient(46, 38, 6, 64, 64, 62); q.addColorStop(0, '#ffffff'); q.addColorStop(0.25, KINDS[kind]); q.addColorStop(1, '#0b1410'); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffffcc'; g.stroke(); g.font = '800 70px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#000b'; g.strokeText(n, 64, 69); g.fillStyle = '#fff'; g.fillText(n, 64, 69) }) }))
      m.position.set(-0.32 + i * 0.3, 0.4, 0.05); c.inner.add(m); return m
    })
  }

  // ---- piles, plaques, life ----
  const deckGeo = (n) => new THREE.ExtrudeGeometry(cardShape, { depth: n * 0.011, bevelEnabled: false, curveSegments: 6 })
  const decks = [[1, 53, 4], [-1, 55, 6]].map(([s, lib, gr]) => {
    const l = new THREE.Mesh(deckGeo(lib), edgeMat), g = new THREE.Mesh(deckGeo(gr), edgeMat); for (const m of [l, g]) { m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; S.add(m) } return { s, l, g, lh: lib * 0.011, gh: gr * 0.011 }
  })
  const flatText = (txt, w, size = 60) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ transparent: true, map: draw(512, 128, (g) => { g.fillStyle = '#e5e9ee'; g.font = `700 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 64) }) })); m.rotation.x = -Math.PI / 2; S.add(m); return m }
  const plaque = (name, n) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.37, 0.07), [0, 1, 2, 3, 5].reduce((a, i) => ((a[i] = new THREE.MeshStandardMaterial({ color: '#8a6420', metalness: 0.75, roughness: 0.35 })), a), [])); m.material[4] = new THREE.MeshBasicMaterial({ color: '#e4d6bd', map: draw(512, 140, (g) => { const q = g.createLinearGradient(0, 0, 0, 140); q.addColorStop(0, '#f0d183'); q.addColorStop(1, '#a87a26'); g.fillStyle = q; g.fillRect(0, 0, 512, 140); g.fillStyle = '#241603'; g.textBaseline = 'middle'; g.font = '700 56px Georgia, serif'; g.textAlign = 'left'; g.fillText(name, 24, 74); g.textAlign = 'right'; g.font = '700 84px system-ui, sans-serif'; g.fillText(n, 490, 76) }) }); m.castShadow = true; S.add(m); return m }
  const old = [flatText('53   G1   E0', 3), flatText('E0   G1   55', 3)]
  const signs = [[plaque('Library', '53'), plaque('Grave', '4')], [plaque('Library', '55'), plaque('Grave', '6')]]
  const oldLife = [flatText('You  ♥ 20', 2.2, 74), flatText('Computer  ♥ 13', 2.6, 62)]
  const avatars = [['av1', 20, '#58c98b'], ['av2', 13, '#e07a5a']].map(([k, n, col], i) => {
    const g = new THREE.Group(), img = new Image(), c = document.createElement('canvas'); c.width = c.height = 512
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    const paint = (life) => { const x = c.getContext('2d'); x.clearRect(0, 0, 512, 512); x.save(); x.beginPath(); x.arc(256, 256, 196, 0, 7); x.clip(); if (img.complete && img.width) x.drawImage(img, 60, 60, 392, 392); x.restore(); x.lineWidth = 34; x.strokeStyle = '#0b0e12'; x.beginPath(); x.arc(256, 256, 214, 0, 7); x.stroke(); x.strokeStyle = life > 8 ? col : '#ee5151'; x.lineCap = 'round'; x.lineWidth = 24; x.beginPath(); x.arc(256, 256, 214, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, life / 20)); x.stroke(); x.fillStyle = '#0b0e12ee'; x.beginPath(); x.roundRect(146, 356, 220, 128, 40); x.fill(); x.fillStyle = '#fff'; x.font = '700 104px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(life, 256, 424); t.needsUpdate = true }
    img.onload = () => paint(g.userData.life); img.src = IMG[k]; g.userData = { life: n, paint }
    const coin = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), new THREE.MeshBasicMaterial({ map: t, transparent: true })); coin.position.y = 0.98; g.add(coin); g.userData.coin = coin
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.16, 32), new THREE.MeshStandardMaterial({ color: '#8a6420', metalness: 0.8, roughness: 0.3 })); base.position.y = 0.05; base.castShadow = true; g.add(base); paint(n); S.add(g); return g
  })
  const beam = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.018, 8, 60), new THREE.MeshBasicMaterial({ color: '#e9c566', transparent: true, opacity: 0.7 })); beam.rotation.x = -Math.PI / 2; beam.position.set(6.75, 0.02, 0.1); S.add(beam)
  const SP = 220, spos = new Float32Array(SP * 3), svel = Array.from({ length: SP }, () => new THREE.Vector3()), sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3)); const smat = new THREE.PointsMaterial({ color: '#ffb35c', size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); const sparks = new THREE.Points(sgeo, smat); sparks.frustumCulled = false; S.add(sparks); let burst = 9

  // ---- where everything goes ----
  let fight = 0
  const set = (c, x, y, z, ry = 0, s = 1, rx = 0) => { c.pos.set(x, y, z); c.rot.set(rx, ry, 0); c.s = s; c.hidden = false }
  // the room fills the view behind the table, cut like background-size: cover
  const cover = () => { const t = S.background; if (!t?.isTexture || !t.image) return; const v = cam.aspect, i = t.image.width / t.image.height; t.repeat.set(v < i ? v / i : 1, v < i ? 1 : i / v); t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2) }
  function place() {
    const th = flags.room ? themeOf(flags.theme ?? 'tavern') : null
    room.visible = !!th; plain.visible = !th; S.background = th ? th.bgT : new THREE.Color('#0b1210'); S.backgroundIntensity = 0.75; cover()
    if (th) { topMat.map = th.topT; th.topT.wrapS = th.topT.wrapT = th.rimT.wrapS = th.rimT.wrapT = THREE.RepeatWrapping; rimMat.map = th.rimT; topMat.needsUpdate = rimMat.needsUpdate = true }
    key.color.set(th?.lamp ?? '#ffe6c4'); amb.color.set(th?.sky ?? '#ffffff'); key.intensity = flags.light ? 900 : 0; amb.intensity = flags.light ? 1.35 : 3.1; key.castShadow = flags.light
    mats.forEach((m, i) => { m.flat.visible = !th; m.line.material.color.set(th?.trim ?? '#c99b35'); m.line.visible = !!th || i === 0; m.line.material.opacity = i === 0 ? 1 : 0.35 })
    for (const c of cards) { c.f.material = faceMat(c.k); c.b.material = faceMat('back'); if (c.counters) { c.label.visible = !flags.counters; for (const b of c.beads) b.visible = flags.counters } c.body.visible = flags.body; const d = flags.body ? 0.03 : 0.001; c.f.position.z = d; c.b.position.z = flags.body ? -0.004 : 0; c.dim = 1 }
    const big = flags.size, cs = big ? 1.62 : 1.02, ls = big ? 1.28 : 1.02, gap = big ? 1.95 : 1.95, turn = (s) => (s < 0 && !flags.upright ? Math.PI : 0)
    for (const { s, creatures, other, lands } of sides) {
      const row = creatures, x0 = big ? -((row.length - 1) * gap) / 2 : -FW / 2 + 1, cz = big ? 1.28 : 1.15
      row.forEach((c, i) => set(c, s * (x0 + i * gap), 0, s * (cz + 0.05), turn(s) + (c.tapped ? -Math.PI / 2 : 0), cs))
      const groups = [...lands, other], step = big ? 2.75 : 2.05, lx = big ? -((groups.length - 1) * step) / 2 : -FW / 2 + 1, lz = big ? 4.05 : 3.1
      groups.forEach((g, i) => g.forEach((c, j) => set(c, s * (lx + i * step) + j * (big ? 0.3 : 0.13), j * 0.024 + (c.tapped ? 0.01 : 0), s * lz + j * (big ? 0 : 0.13), turn(s) + (c.tapped ? -Math.PI / 2 : 0), ls)))
    }
    const hz = ZT - 0.9
    hand.forEach((c, i) => { const m = i - (hand.length - 1) / 2; if (flags.hand) set(c, m * 1.12, 1.15 - Math.abs(m) * 0.05 + i * 0.012, ZT + 0.55 + Math.abs(m) * 0.05, -m * 0.055, 1.35, 0.72); else set(c, m * 0.92, 0.35, hz, 0, 0.88, 0.62) })
    opHand.forEach((c, i) => { const m = i - 2; if (flags.hand) set(c, m * 0.7, 0.8, -ZT + 0.5, Math.PI - m * 0.08, 1.1, 2.0); else set(c, m * 0.92, 0.35, -hz, Math.PI, 0.88, 0.62) })
    spells.forEach((c, i) => { if (flags.stack) set(c, 6.35 + i * 0.85, 0.8 + i * 0.34, 0.35 - i * 0.12, -0.12, i ? 1.6 : 1.3, 0.72); else c.hidden = true })
    beam.visible = flags.stack
    decks.forEach((d, i) => {
      const s = d.s, x = s * (FW / 2 - 0.9), z = s * (ZT - 1), on = flags.piles && flags.body
      d.l.visible = d.g.visible = flags.piles; d.l.position.set(x, 0, z); d.g.position.set(x - s * 1.55, 0, z)
      set(libs[i], x, flags.piles ? d.lh : 0, z, turn(s), 1); libs[i].body.visible = false
      set(grave[i], x - s * (flags.piles ? 1.55 : 1.15), flags.piles ? d.gh : 0, z, turn(s), 1); void on
      old[i].visible = !flags.piles; old[i].position.set(x - s * 0.6, 0.01, z + (s > 0 ? 1.05 : -1.05))
      signs[i].forEach((m, j) => { m.visible = flags.piles; m.position.set(x - s * 1.55 * j, 0.14, z + (s > 0 ? 0.93 : 1.0)); m.rotation.x = -0.75 })
      oldLife[i].visible = !flags.life; oldLife[i].position.set(-s * (FW / 2 - 0.9), 0.01, z)
      avatars[i].visible = flags.life; avatars[i].position.set(-s * (FW / 2 - 0.7), 0, s > 0 ? z + 0.1 : z + 0.3)
    })
    if (fight) {
      const [a, t] = sides[0].creatures, b = sides[1].creatures[0]
      if (flags.lanes) {
        // who does not fight steps back and stays in view
        for (const { s, creatures, lands, other } of sides) { for (const c of creatures) if (![a, t, b].includes(c)) { c.pos.z = s * 2.8; c.s *= 0.72 } for (const c of [...lands.flat(), ...other]) c.pos.z += s * 0.45 }
        set(a, -2.3, 0.35, 0.98, 0, cs, 0.12); set(t, 1.7, 0.35, 0.98, 0, cs, 0.12); set(b, 1.7, 0.35, -1.12, turn(-1), cs, 0.12); for (const c of cards) if (![a, t, b, ...spells].includes(c) && c.role !== 'hand') c.dim = 0.45
      }
      else { a.pos.z -= 0.45; t.pos.z -= 0.45; b.pos.z += 0.45 }
    }
  }
  // ---- camera ----
  const VIEWS = { seat: [[0, 13.2, 15.2], [0, 0, 1.15]], above: [[0, 22, 0.9], [0, 0, 0.5]], mine: [[0, 7.6, 11.6], [0, 0, 3.0]], low: [[-6.5, 3.4, 8.4], [0, 0.4, 0]] }
  let fly = null, hit = 0, view = 'seat'
  const wide = () => Math.max(1, 1.62 / cam.aspect)
  function look(v, ms = 900) { view = v; near = false; const [p, t] = VIEWS[v], k = v === 'low' ? 1 : wide(); const to = new THREE.Vector3(...p), tt = new THREE.Vector3(...t); to.sub(tt).multiplyScalar(k).add(tt); if (calm || !ms) { cam.position.copy(to); ctl.target.copy(tt); return } fly = { a: cam.position.clone(), b: to, c: ctl.target.clone(), d: tt, t: 0, ms } }
  ctl.addEventListener('start', () => { fly = null })
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let busy = false
  async function attack() {
    if (busy) return; busy = true; const back = view === 'low' ? 'seat' : view
    fight = 1; place(); if (flags.cine) look('low', 1300); await wait(1500)
    const [a, t] = sides[0].creatures, b = sides[1].creatures[0]
    const strike = async (c, at) => { const p = c.pos.clone(); c.pos.lerp(at, 0.78); c.pos.y = 0.6; c.fast = true; await wait(200); burst = 0; smat.color.set('#ffb35c'); smat.opacity = 1; for (let i = 0; i < SP; i++) { spos.set([at.x, 0.6, at.z], i * 3); svel[i].set(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).multiplyScalar(7) } flash.position.set(at.x, 1.2, at.z); flash.intensity = 120; hit = flags.cine && !calm ? 1 : 0; await wait(230); c.pos.copy(p); await wait(450); c.fast = false }
    await strike(t, b.pos.clone()); await wait(250)
    await strike(a, avatars[1].position.clone().setY(0.5)); const u = avatars[1].userData; u.life = Math.max(1, u.life - 4); u.paint(u.life)
    await wait(900); fight = 0; place(); if (flags.cine) look(back, 1100); await wait(1200); u.life = 13; u.paint(13); busy = false
  }
  // ---- a creature dies: today it is gone, with the effects it burns and lights the cards beside it ----
  const burnAt = { value: 0 }, embers = new THREE.PointLight('#ff7a2a', 0, 9, 1.5); S.add(embers); let burning = null
  function burnMat(k) {
    const m = faceMat(k).clone(); m.side = THREE.DoubleSide
    m.onBeforeCompile = (sh) => {
      sh.uniforms.burn = burnAt
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = uv;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vB; uniform float burn;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
float e = .55*vB.y + .3*n2(vB*7.) + .15*n2(vB*26.) - burn*1.15 + .08; if (e < 0.) discard;
diffuseColor.rgb *= smoothstep(.0,.2,e);`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
if (burn > 0.) gl_FragColor.rgb += vec3(3.4,1.05,.18)*(1.-smoothstep(.0,.07,e));`)
    }
    return m
  }
  async function burn() {
    if (busy) return; busy = true; const c = sides[1].creatures[2]
    if (flags.fxh) {
      place(); c.f.material = burnMat(c.k); c.body.visible = c.b.visible = false; if (c.badge) c.badge.material.opacity = 0
      c.pos.y = 0.45; burnAt.value = 0; burning = c; await wait(calm ? 700 : 2600); burning = null; c.f.material.dispose()
    }
    c.hidden = true; await wait(1100); c.b.visible = true; burnAt.value = 0; if (c.badge) c.badge.material.opacity = 1; place(); busy = false
  }
  function smolder(dt, now) {
    embers.intensity += ((burning ? 34 + Math.sin(now / 47) * 7 + Math.sin(now / 131) * 9 : 0) - embers.intensity) * Math.min(1, dt * 6)
    if (!burning) return
    burnAt.value = Math.min(1, burnAt.value + dt / (calm ? 0.6 : 2.3)); const p = burning.g.position, s = burning.g.scale.x
    embers.position.set(p.x, p.y + 0.9, p.z)
    // new embers leave from the burning edge, a few each frame
    if (burst > 0.1 || smat.opacity === 0) { burst = 0.1; smat.color.set('#ff8a35') }
    for (let k = 0; k < 4; k++) { const i = (Math.random() * SP) | 0; spos.set([p.x + (Math.random() - 0.5) * s, p.y + 0.05, p.z + (0.7 - burnAt.value * 1.4) * s], i * 3); svel[i].set((Math.random() - 0.5) * 0.9, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 0.9) }
  }
  // ---- pointer ----
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9); let hot = null, want = null, wantAt = 0; const layFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  canvas.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1) })
  canvas.addEventListener('pointerleave', () => mouse.set(9, 9))
  // double-click flies to a card or a portrait, and back
  let near = false
  canvas.addEventListener('dblclick', () => {
    if (!flags.cam || busy) return
    if (near) { near = false; look(view); return }
    ray.setFromCamera(mouse, cam); const hitAt = ray.intersectObjects([...cards.filter((c) => !c.hidden).map((c) => c.hit), ...avatars.filter((a) => a.visible).map((a) => a.userData.coin)], false)[0]
    if (!hitAt) return
    near = true; const c = hitAt.object.userData.card, d = (c ? c.pos : hitAt.object.parent.position).clone(), b = d.clone().add(new THREE.Vector3(0, c ? 4.2 : 2.6, c ? 3 : 4.6))
    if (calm) { cam.position.copy(b); ctl.target.copy(d) } else fly = { a: cam.position.clone(), b, c: ctl.target.clone(), d, t: 0, ms: 800 }
  })
  // your own cards on the table can be dragged and tapped; "touch" gives them weight
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5), spot = new THREE.Vector3(), vel = new THREE.Vector3(), tilt = new THREE.Quaternion(), tiltE = new THREE.Euler(); let held = null, moved = 0
  canvas.parentElement.addEventListener('pointerdown', (e) => {
    if (e.target !== canvas) return
    const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mouse, cam)
    if (e.button || busy) return
    const c = ray.intersectObjects(cards.filter((x) => !x.hidden).map((x) => x.hit), false)[0]?.object.userData.card
    if (!c || c.side < 0 || !['creature', 'land', 'other'].includes(c.role)) return
    held = c; moved = 0; c.home = c.pos.clone(); ctl.enabled = false; canvas.setPointerCapture(e.pointerId)
  }, true)
  canvas.addEventListener('pointermove', (e) => { if (held) moved += Math.abs(e.movementX) + Math.abs(e.movementY) })
  const letGo = () => {
    if (!held) return; const c = held; held = null; ctl.enabled = true
    if (moved < 6) { c.pos.copy(c.home); c.tapped = !c.tapped; c.rot.y += c.tapped ? -Math.PI / 2 : Math.PI / 2; c.turnAt = performance.now(); return }
    c.pos.y = c.home.y; c.dropAt = performance.now()
    if (flags.touch && !calm) { smat.color.set('#cdbb98'); burst = 0.45; for (let i = 0; i < SP; i++) { const a = Math.random() * 7; spos.set([c.pos.x + Math.cos(a) * 0.6 * c.s, 0.05, c.pos.z + Math.sin(a) * 0.8 * c.s], i * 3); svel[i].set(Math.cos(a), 0.7 + Math.random(), Math.sin(a)).multiplyScalar(i < 70 ? 0.9 + Math.random() : 0) } }
  }
  canvas.addEventListener('pointerup', letGo); canvas.addEventListener('pointercancel', letGo)
  const tmp = new THREE.Vector3(), q = new THREE.Quaternion(), lieDown = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))
  // keeps a raised card inside the picture
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3()
  function inView(p, s) {
    v1.copy(p).applyMatrix4(cam.matrixWorldInverse); const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * -v1.z, hw = hh * cam.aspect
    v1.y = THREE.MathUtils.clamp(v1.y, -hh * 0.97 + (H / 2) * s, hh * 0.97 - (H / 2) * s); v1.x = THREE.MathUtils.clamp(v1.x, -hw * 0.98 + (W / 2) * s, hw * 0.98 - (W / 2) * s); p.copy(v2.copy(v1).applyMatrix4(cam.matrixWorld))
  }
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * R.getPixelRatio()) || canvas.height !== Math.round(h * R.getPixelRatio())) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cover(); if (!fly) look(view, 0) } }
  let last = performance.now(), n = 0, since = last, snap = true
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; n++; if (now - since > 1000) { onFps(Math.round((n * 1000) / (now - since))); n = 0; since = now }
    size(); cover()
    if (fly) { fly.t = Math.min(1, fly.t + (dt * 1000) / fly.ms); const e = fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2; cam.position.lerpVectors(fly.a, fly.b, e); ctl.target.lerpVectors(fly.c, fly.d, e); if (fly.t === 1) fly = null }
    ctl.update()
    if (hit > 0.02) { cam.position.x += (Math.random() - 0.5) * 0.16 * hit; cam.position.y += (Math.random() - 0.5) * 0.12 * hit; hit *= 0.86 }
    ray.setFromCamera(mouse, cam); for (const c of cards) { c.hit.position.copy(c.pos); q.setFromEuler(new THREE.Euler(c.rot.x, c.rot.y, 0, 'YXZ')); c.hit.quaternion.copy(q).multiply(layFlat); c.hit.scale.setScalar(c.s); c.hit.updateMatrixWorld() }
    const at = busy ? null : ray.intersectObjects(cards.filter((c) => !c.hidden).map((c) => c.hit), false)[0]; let next = at?.object.userData.card ?? null; if (next?.k === 'back') next = null; if (next !== want) { want = next; wantAt = now } if (now - wantAt > (hot ? 60 : 140)) hot = want; canvas.style.cursor = hot ? 'pointer' : 'grab'
    for (const c of cards) {
      c.g.visible = !c.hidden; const k = snap || calm ? 1 : 1 - Math.exp(-dt * (c.fast ? 22 : 9)); tmp.copy(c.pos); let s = c.s; q.setFromEuler(new THREE.Euler(c.rot.x, c.rot.y, 0, 'YXZ'))
      if (c === hot && !held && !near) { if (flags.read) { tmp.lerp(cam.position, 0.3); tmp.y = Math.max(tmp.y, 1.4); s = Math.max(c.s, 1) * 1.75; q.copy(cam.quaternion).multiply(lieDown); inView(tmp, s) } else tmp.y += 0.18 }
      if (c === held && moved >= 6) { ray.setFromCamera(mouse, cam); if (ray.ray.intersectPlane(floor, spot)) { c.pos.set(THREE.MathUtils.clamp(spot.x, -FW / 2, FW / 2), 0.5, THREE.MathUtils.clamp(spot.z, 0.7, ZT)); tmp.copy(c.pos) } }
      if (flags.touch && !calm) {
        // leans against the way it moves, bounces when it lands, and swings a little past its turn
        if (c === held && moved >= 6) { vel.copy(tmp).sub(c.g.position); tiltE.set(THREE.MathUtils.clamp(vel.z * 0.9, -0.6, 0.6), 0, THREE.MathUtils.clamp(-vel.x * 0.9, -0.6, 0.6)); q.premultiply(tilt.setFromEuler(tiltE)) }
        const da = (now - (c.dropAt ?? -9e9)) / 1000; if (da < 0.6) tmp.y += Math.abs(Math.sin(da * 11)) * 0.32 * Math.exp(-da * 6)
        const ta = (now - (c.turnAt ?? -9e9)) / 1000; if (ta < 0.8) { tmp.y += Math.sin(Math.min(1, ta / 0.35) * Math.PI) * 0.3; q.multiply(tilt.setFromEuler(tiltE.set(0, Math.sin(ta * 15) * 0.22 * Math.exp(-ta * 5), 0))) }
      }
      c.g.position.lerp(tmp, k); c.g.quaternion.slerp(q, k); c.g.scale.setScalar(THREE.MathUtils.lerp(c.g.scale.x, s, k)); c.f.renderOrder = 0
      if (c.badge) { c.badge.visible = flags.badges && c !== hot; c.badge.position.set(c.tapped ? 0.52 : 0.35, 0.05, c.tapped ? 0.44 : 0.66).multiplyScalar(c.g.scale.x).add(c.g.position); const d = cam.position.distanceTo(c.badge.position) / 15; c.badge.scale.set(0.52 * d, 0.26 * d, 1); /* nearer to the eye, so the felt does not cut it and a raised card covers it */ c.badge.position.lerp(cam.position, 0.06) }
      if (c.pop) { c.pop.visible = flags.popup && c !== hot && !c.tapped; const w = c.g.scale.x; c.pop.scale.setScalar(w); c.pop.position.copy(c.g.position); c.pop.position.y += 0.42 * w; c.pop.position.z -= 0.28 * w; c.pop.rotation.set(-0.32, 0, 0) }
    }
    // only the light on the table can dim, so the cards in a fight stand out
    amb.intensity += ((flags.light ? (fight && flags.lanes ? 0.55 : 1.35) : 3.1) - amb.intensity) * Math.min(1, dt * 5); key.angle += ((fight && flags.lanes && flags.light ? 0.3 : 0.75) - key.angle) * Math.min(1, dt * 5)
    for (const a of avatars) a.userData.coin.quaternion.copy(cam.quaternion)
    beam.material.opacity = 0.45 + Math.sin(now / 600) * 0.2; flash.intensity *= Math.exp(-dt * 7); smolder(dt, now)
    if (burst < 1.2) { burst += dt; for (let i = 0; i < SP; i++) { svel[i].y -= 9 * dt; spos[i * 3] += svel[i].x * dt; spos[i * 3 + 1] = Math.max(0.03, spos[i * 3 + 1] + svel[i].y * dt); spos[i * 3 + 2] += svel[i].z * dt } sgeo.attributes.position.needsUpdate = true; smat.opacity = Math.max(0, 1 - burst / 1.1) } else smat.opacity = 0
    snap = false; R.render(S, cam)
  }
  place(); size(); look('seat', 0); requestAnimationFrame(frame)
  return { place, look, attack, burn, release: () => { held = null; ctl.enabled = true }, over: () => { ray.setFromCamera(mouse, cam); const c = ray.intersectObjects(cards.filter((x) => !x.hidden).map((x) => x.hit), false)[0]?.object.userData.card; return c && c.k !== 'back' ? { k: c.k, text: (c.counters ?? []).map(([kind, n]) => `${n} × ${kind} counter${n > 1 ? 's' : ''}`).join('\n') } : null }, theme: (id) => { flags.theme = id; place() }, point: (x, y) => mouse.set(x, y), stats: () => ({ calls: R.info.render.calls, tris: R.info.render.triangles }) }
}
