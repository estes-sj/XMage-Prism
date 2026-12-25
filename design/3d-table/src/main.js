import { start } from './scene.js'
import { GROUPS, LIST } from './list.js'
const $ = (s) => document.querySelector(s), KEY = 'xmage-3d-picks'
const live = LIST.filter((p) => p.live && !p.kind), flags = { theme: 'tavern' }
let picks = {}; try { picks = JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { /* storage blocked */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(picks)) } catch { /* storage blocked */ } count() }
const setAll = (f) => { for (const p of live) flags[p.id] = f(p) }
setAll((p) => !!p.rec)
let api = null
const SIZE = { S: 'Small', M: 'Medium', L: 'Large' }
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
const switches = {}
for (const [g, name, why] of GROUPS) {
  const sec = el('section'); const head = el('div', 'ghead'); head.append(el('h2', '', name)); const all = el('button', 'plain', 'Keep all'); all.onclick = () => { for (const p of LIST) if (p.g === g) choose(p.id, 'Keep') }; head.append(all); sec.append(head, el('p', 'why', why))
  for (const p of LIST.filter((q) => q.g === g)) {
    const a = el('article'); a.id = p.id
    const top = el('div', 'top'); top.append(el('h3', '', p.t))
    if (p.live && !p.kind) { const l = el('label', 'switch'), i = el('input'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = flags[p.id]; i.setAttribute('aria-label', `Show in the sample: ${p.t}`); i.onchange = () => { flags[p.id] = i.checked; mode(''); toolbar(); api?.place(); if (p.act && i.checked) api?.[p.act]() }; switches[p.id] = i; l.append(i, el('span', 'knob')); top.append(l) }
    a.append(top)
    const d = el('dl'); d.append(el('dt', '', 'Today'), el('dd', '', p.now), el('dt', '', 'New'), el('dd', '', p.new)); if (p.cost) d.append(el('dt', '', 'Cost'), el('dd', '', p.cost)); a.append(d); if (p.tip) a.append(el('p', 'why', p.tip))
    if (p.kind === 'theme') { const r = el('div', 'seg'); for (const [id, n] of [['tavern', 'Tavern'], ['arcane', 'Arcane study'], ['keep', 'Stone keep']]) { const b = el('button', '', n); b.setAttribute('aria-pressed', id === flags.theme); b.onclick = () => { flags.theme = id; if (!flags.room) { flags.room = true; switches.room.checked = true } api?.place(); r.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)) }; r.append(b) } a.append(r) }
    const foot = el('div', 'foot'); const seg = el('div', 'seg pick')
    for (const v of ['Keep', 'Change', 'Skip']) { const b = el('button', v.toLowerCase(), v); b.onclick = () => choose(p.id, picks[p.id]?.v === v ? null : v); seg.append(b) }
    foot.append(seg, el('span', 'meta', `${SIZE[p.size]} job${p.rec ? ', I recommend it' : ''}${p.needs ? `, needs “${LIST.find((q) => q.id === p.needs).t}”` : ''}`))
    a.append(foot); const note = el('input', 'note'); note.placeholder = 'What should change?'; note.setAttribute('aria-label', `What should change: ${p.t}`); note.oninput = () => { picks[p.id].note = note.value; save() }; a.append(note)
    sec.append(a)
  }
  $('#list').append(sec)
}
function paint(id) { const a = document.getElementById(id), v = picks[id]?.v; a.querySelectorAll('.pick button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === v)); const n = a.querySelector('.note'); n.hidden = v !== 'Change'; n.value = picks[id]?.note ?? '' }
function choose(id, v) { if (v) picks[id] = { ...picks[id], v }; else delete picks[id]; paint(id); save() }
function count() { $('#count').textContent = `${Object.keys(picks).length} of ${LIST.length} marked` }
LIST.forEach((p) => paint(p.id)); count()
$('#copy').onclick = async () => {
  const text = '3D view proposals\n' + ['Keep', 'Change', 'Skip'].map((v) => `${v}: ` + (LIST.filter((p) => picks[p.id]?.v === v).map((p) => p.id + (picks[p.id].note && v === 'Change' ? ` (${picks[p.id].note})` : '')).join(', ') || 'none')).join('\n') + '\nNot marked: ' + (LIST.filter((p) => !picks[p.id]).map((p) => p.id).join(', ') || 'none') + `\nSpeed here: ${$('#fps').textContent}`
  try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; setTimeout(() => ($('#copy').textContent = 'Copy my choices'), 1600) } catch { const t = $('#out'); t.hidden = false; t.value = text; t.focus(); t.select() }
}
const mode = (m) => document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m))
document.querySelectorAll('#modes button').forEach((b) => (b.onclick = () => { setAll((p) => (b.dataset.m === 'new' ? !!p.rec : false)); for (const p of live) switches[p.id].checked = flags[p.id]; mode(b.dataset.m); toolbar(); api?.place() }))
document.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => api?.look(b.dataset.view)))
$('#fight').onclick = () => api?.attack(); $('#burn').onclick = () => api?.burn()
function toolbar() { $('#tool').className = flags.bar ? 'quiet' : 'loud' }
toolbar()
mode('new')
try { api = start($('#c'), window.IMG, flags, (n) => { $('#fps').textContent = `${n} pictures a second` }) } catch (e) { $('#fail').hidden = false; console.warn(e) }
// the whole card: Z held, a right click, or a long press; anything else closes it
const zoom = $('#big'), closeZoom = () => { zoom.hidden = true }
function openZoom() { const c = flags.zoom && api?.over(); if (!c) return; zoom.querySelector('img').src = window.IMG[c.k]; zoom.querySelector('p').textContent = c.text; zoom.hidden = false }
addEventListener('keydown', (e) => { if (e.target.matches?.('input:not([type=checkbox]),textarea')) return; if (e.key.toLowerCase() === 'z' && !e.repeat && !e.ctrlKey && !e.metaKey) openZoom(); if (e.key === 'Escape') closeZoom() })
addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'z') closeZoom() }); addEventListener('blur', closeZoom)
let downAt = null, press = 0
$('#c').addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; clearTimeout(press); if (e.pointerType === 'touch') press = setTimeout(() => { api?.release(); openZoom() }, 450) })
$('#c').addEventListener('pointermove', (e) => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) { clearTimeout(press); downAt = null } })
$('#c').addEventListener('pointerup', (e) => { clearTimeout(press); if (e.button === 2 && downAt) openZoom(); downAt = null })
zoom.addEventListener('pointerdown', closeZoom); zoom.addEventListener('contextmenu', (e) => e.preventDefault())
window.__v3d = { api, flags }
