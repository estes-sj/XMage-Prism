import { useEffect, useRef, useState } from 'react'
import { stats } from '../components/game/fx/glow'
import { signal } from '../lib/sounds'
import { playEntrance } from '../components/game/fx/entrance'
import { ARENAS, isRoom } from '../lib/looks'
import { useFx } from '../lib/fx/useFx'
import { useSettings } from '../lib/useSettings'
import type { Card, Game } from '../protocol/messages'
import { useStore } from '../state/store'
import { LEVELS, RICH, useRich, type Rich } from '../components/game/table3d/rich'
import { copiesOfOpponent } from './Demo'

/**
 * Tries out the high-detail light layer: `/#/demo/board?noprompt&trial`. A button for each effect, a stress test, and how
 * smooth it was with the layer on and off. The scenes are the ones the clips were recorded from (design/high-detail).
 */
interface Clip { base(): void; scenes: Record<string, [((g: Game) => void) | null, () => void]> }
const files = import.meta.glob('../../../design/high-detail/clips/scenes.js')
const texts = import.meta.glob<string>('../../../design/high-detail/effects.txt', { query: '?raw', import: 'default' })
const cards = import.meta.glob<object>('../../../design/high-detail/clips/cards.json', { import: 'default' })
const only = <T,>(x: Record<string, () => Promise<T>>) => Object.values(x)[0]()

type Group = { title: string; list: { id: string; name: string }[] }
/** shown in full over the 3D table; the flat board plays its usual ones */
const FULL: Group = { title: 'Full effects (press 3D first)', list: [['hdVoid', 'Black hole'], ['hdFire', 'Wall of fire'], ['hdJudge', 'Judgment'], ['hdBolt', 'Lightning bolt'], ['hdCounter', 'Counterspell'], ['hdExile', 'Exile'], ['hdDragon', 'Dragon arrives'], ['hdAngel', 'Angel arrives'], ['ultimate', 'Ultimate'], ['storm', 'Storm'], ['steal', 'Take control'], ['dawn', 'Day breaks']].map(([id, name]) => ({ id, name })) }
const COMMANDERS: [string, string][] = [['Edgar Markov', 'WBR'], ['Krenko, Mob Boss', 'R'], ["Atraxa, Praetors' Voice", 'WUBG'], ['The Ur-Dragon', 'WUBRG'], ['Meren of Clan Nel Toth', 'BG'], ["Yuriko, the Tiger's Shadow", 'UB'], ['Urza, Lord High Artificer', 'U'], ['Giada, Font of Hope', 'W'], ['Sheoldred, the Apocalypse', 'B'], ['Lathril, Blade of the Elves', 'BG'], ['Isshin, Two Heavens as One', 'WBR'], ['Miirym, Sentinel Wyrm', 'URG'], ['Kaalia of the Vast', 'WBR'], ['Niv-Mizzet, Parun', 'UR'], ['Omnath, Locus of Mana', 'G'], ['Karn, Silver Golem', '']]
const STRESS = ['ultimate', 'beast', 'hitCreature', 'castR', 'castU', 'lifeUp', 'storm', 'castG', 'hitPlayer', 'castW', 'lifeDown', 'castB']
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** you, the first opponent and copies of them, `n` players in all */
function seat(n: number) {
  const s = useStore.getState()
  const g = s.game?.state
  if (!g || g.players.length === n) return
  const two = g.players.filter((p) => p.you || p.id === g.players.find((o) => !o.you)?.id)
  useStore.setState({ game: { ...s.game!, state: { ...g, players: [...two, ...copiesOfOpponent({ ...g, players: two }, n - 2)] } } })
}

export function Trial() {
  const [players, setPlayers] = useState<number | null>(null)
  const seated = useStore((s) => s.game?.state?.players.length ?? 0)
  // again whenever a game is loaded or an effect puts the table back
  useEffect(() => { if (players && seated) seat(players) }, [players, seated])
  const [groups, setGroups] = useState<Group[]>([])
  const [open, setOpen] = useState(true)
  const [playing, setPlaying] = useState('')
  const [results, setResults] = useState<string[]>([])
  const [error, setError] = useState('')
  const on = useSettings((s) => s.ui.highDetail)
  const setUi = useSettings((s) => s.setUi)
  const arena = useSettings((s) => s.ui.arena)
  const rich = useRich()
  const run = useRef(0)
  const [again, setAgain] = useState<{ id: string; name: string } | null>(null)
  const clip = () => (window as unknown as { __clip: Clip }).__clip

  useEffect(() => {
    setUi({ highDetail: true, animations: true, calm: false })
    void (async () => {
      const [text, all] = await Promise.all([only(texts), only(cards)])
      Object.assign(window, { __cards: all, __useFx: useFx, __signal: signal })
      await only(files)
      const out: Group[] = []
      for (const line of text.split('\n')) {
        if (line.startsWith('== ')) out.push({ title: line.slice(3), list: [] })
        const [id, name] = line.split(' | ')
        if (name && clip().scenes[id]) out.at(-1)?.list.push({ id, name })
      }
      setGroups([FULL, ...out])
    })().catch((e: unknown) => setError(String(e)))
  }, [setUi])

  const play = async (ids: string[], name: string) => {
    const mine = ++run.current
    // on a phone the list hides the board
    if (innerWidth < 700) setOpen(false)
    setPlaying(name)
    clip().base()
    if (players) seat(players)
    const before = ids.length === 1 && clip().scenes[ids[0]][0]
    if (before) {
      const s = useStore.getState()
      const g = structuredClone(s.game!.state)
      if (g) before(g)
      useStore.setState({ game: { ...s.game!, state: g } })
    }
    await wait(900)
    if (mine !== run.current) return
    // the frames of the page itself, so that on and off can be compared
    const times: number[] = []
    let last = performance.now()
    let counting = true
    const count = (now: number) => {
      times.push(now - last)
      last = now
      if (counting) requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
    for (const id of ids) {
      if (mine !== run.current) break
      try {
        clip().scenes[id][1]()
      } catch {
        // in the stress test the card it needs may be gone already
      }
      if (ids.length > 1) await wait(300)
    }
    await wait(3000)
    counting = false
    if (mine !== run.current) return
    const took = times.slice(1)
    const mean = took.reduce((a, b) => a + b, 0) / took.length
    const layer = useSettings.getState().ui.highDetail
    setResults((r) => [`${name}, ${layer ? 'on' : 'off'}: ${Math.round(1000 / mean)} a second, slowest ${Math.round(Math.max(...took))} ms${layer && stats.gpu ? `, layer ${stats.gpu.toFixed(1)} ms` : ''}`, ...r].slice(0, 6))
    setPlaying('')
  }

  return (
    <aside className="fx-trial" data-testid="fx-trial">
      <div className="fx-trial-row">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide effects' : 'Effects'}</button>
        <button type="button" aria-pressed={on} data-testid="fx-trial-on" onClick={() => setUi({ highDetail: !on })}>High detail: {on ? 'on' : 'off'}</button>
        <button type="button" data-testid="fx-trial-stress" disabled={!groups.length} onClick={() => void play(STRESS.filter((id) => clip().scenes[id]), 'Many at once')}>Many at once</button>
        {again && <button type="button" data-testid="fx-trial-again" onClick={() => void play([again.id], again.name)}>Again: {again.name}</button>}
      </div>
      {error && <p className="bad">{error}</p>}
      <p data-testid="fx-trial-results">{playing ? `Playing: ${playing}` : results.length ? results.map((r, i) => <span key={i}>{r}<br /></span>) : 'Press an effect. Then switch High detail off and press it again.'}</p>
      {open && (
        <div className="fx-trial-list">
          <section>
            <h4>Players</h4>
            {[2, 3, 4, 5, 6].map((n) => <button type="button" key={n} data-players={n} aria-pressed={(players ?? seated) === n} onClick={() => setPlayers(n)}>{n}</button>)}
          </section>
          <section>
            <h4>Rooms</h4>
            {ARENAS.filter((a) => isRoom(a.id)).map((a) => <button type="button" key={a.id} data-arena={a.id} aria-pressed={arena === a.id} onClick={() => setUi({ arena: a.id })}>{a.name}</button>)}
          </section>
          <section>
            <h4>Richer room, in 3D{rich.level && rich.level !== 'own' ? `: ${rich.level}, found by itself` : ''}</h4>
            {(['full', 'light', 'off'] as const).map((l) => <button type="button" key={l} data-rich={l === 'full' ? 'all' : l} aria-pressed={(Object.keys(RICH) as Rich[]).every((k) => rich[k] === LEVELS[l][k])} onClick={() => useRich.setState({ ...LEVELS[l], level: 'own' })}>{l}</button>)}
            {(Object.keys(RICH) as Rich[]).map((k) => <button type="button" key={k} data-rich={k} aria-pressed={rich[k]} onClick={() => useRich.setState({ [k]: !rich[k], level: 'own' })}>{RICH[k]}</button>)}
          </section>
          <section>
            <h4>Commander entrances</h4>
            {COMMANDERS.map(([name, colors]) => <button type="button" key={name} data-commander={name} onClick={() => { if (innerWidth < 700) setOpen(false); playEntrance({ name } as Card, colors, 0, 3800) }}>{name.split(',')[0]}</button>)}
          </section>
          {groups.map((g) => (
            <section key={g.title}>
              <h4>{g.title}</h4>
              {g.list.map((e) => <button type="button" key={e.id} data-effect={e.id} onClick={() => { setAgain(e); void play([e.id], e.name) }}>{e.name}</button>)}
            </section>
          ))}
        </div>
      )}
    </aside>
  )
}
