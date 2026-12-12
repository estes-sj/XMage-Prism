import { FlashNum } from '../../components/FlashNum'
import { Pill, isBack, viewSwap } from '../../lib/viewSwap'
import { useState } from 'react'
import type { Stats } from '../../lib/deckModel'
import { COLOR_NAMES } from '../../lib/deckModel'

/** One colour per mana type, light enough to read on the dark panels. */
const PIP: Record<string, string> = { W: '#f8f3d6', U: '#5aa6dc', B: '#9a8f94', R: '#e3573b', G: '#3f9a5a', C: '#b9b3a8' }
const CURVE_COLORS: Record<string, string> = { ...PIP, M: '#e0b84a' }
const CURVE_NAMES: Record<string, string> = { ...COLOR_NAMES, M: 'Multicolor', C: 'Colorless' }
const RARITY_COLORS: Record<string, string> = { Common: '#b8b8b8', Uncommon: '#9fc4d8', Rare: '#e0b84a', Mythic: '#e8743b', Special: '#b070d8', Bonus: '#b070d8', Land: '#7a6f58', Unknown: '#555' }
const TYPE_COLORS = ['#e0b84a', '#5aa6dc', '#e3573b', '#3f9a5a', '#b070d8', '#9a8f94', '#d8a0a0', '#7ac0b0']
const TYPE_ICON: Record<string, string> = { Creature: 'type_creatures', Land: 'type_land', Instant: 'type_instant', Sorcery: 'type_sorcery', Artifact: 'type_artifact', Enchantment: 'type_enchantment', Planeswalker: 'type_planeswalker' }

type Tab = 'curve' | 'colors' | 'types' | 'rarity'
const TABS: [Tab, string][] = [['curve', 'Curve'], ['colors', 'Colours'], ['types', 'Types'], ['rarity', 'Rarity']]

interface Slice {
  key: string
  label: string
  value: number
  color: string
  icon?: string
}

function Pie({ slices, title }: { slices: Slice[]; title: string }) {
  const total = slices.reduce((a, s) => a + s.value, 0)
  let at = 0
  const gradient = total ? `conic-gradient(${slices.map((s) => `${s.color} ${at}% ${(at += (s.value / total) * 100)}%`).join(', ')})` : 'transparent'
  return (
    <div className="pie-block">
      <div className="pie-wrap">
        <div className="pie" style={{ background: gradient }} role="img" aria-label={title} />
        <div className="pie-total">
          <b>{total}</b>
        </div>
      </div>
      <ul className="legend">
        {slices.map((s) => (
          <li key={s.key} title={`${s.label}: ${s.value} (${Math.round((s.value / total) * 100)}%)`}>
            <i style={{ background: s.color }} />
            {s.icon && <img src={`${import.meta.env.BASE_URL}ui/${s.icon}.png`} alt="" width={14} height={14} />}
            {s.label} <b>{s.value}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Totals, then the mana curve, colours, types and rarities of the main deck, one tab each. */
export function DeckStats({ stats }: { stats: Stats }) {
  const [tab, setTab] = useState<Tab>('curve')
  const top = Math.max(1, ...stats.curve)
  const colorKeys = Object.keys(CURVE_COLORS)

  const colorSlices = Object.keys(PIP)
    .map((c) => ({ key: c, label: `${COLOR_NAMES[c]} cards`, value: stats.colors[c] ?? 0, color: PIP[c] }))
    .filter((s) => s.value > 0)
  const symbolSlices = Object.keys(PIP)
    .map((c) => ({ key: c, label: `${COLOR_NAMES[c]} symbols`, value: stats.symbols[c] ?? 0, color: PIP[c] }))
    .filter((s) => s.value > 0)
  const typeSlices = Object.entries(stats.types).map(([t, n], i) => ({ key: t, label: t, value: n, color: TYPE_COLORS[i % TYPE_COLORS.length], icon: TYPE_ICON[t] }))
  const raritySlices = Object.entries(stats.rarities).map(([r, n]) => ({ key: r, label: r, value: n, color: RARITY_COLORS[r] ?? '#888' }))

  return (
    <div className="deck-stats">
      <div className="stat-totals">
        <FlashNum value={stats.total} /> cards · {stats.spells} spells · {stats.lands} lands · average mana value {stats.averageValue.toFixed(2)}
      </div>
      <div className="tabs inline" role="tablist">
        {TABS.map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => viewSwap(() => setTab(id), isBack(TABS.map((t) => t[0]), tab, id))}>
            {tab === id && <Pill name="pill-stats" />}
            {name}
          </button>
        ))}
      </div>
      {tab === 'curve' && (
        <>
          <div className="curve" title="Spells by mana value, split by colour">
            {stats.curve.map((n, i) => (
              <div key={i} className="bar-col">
                <span className="bar-n">{n || ''}</span>
                <div className="bar" style={{ height: `${(n / top) * 100}%` }}>
                  {colorKeys
                    .filter((k) => stats.curveColors[i][k])
                    .map((k) => (
                      <span key={k} className="seg" style={{ flex: stats.curveColors[i][k], background: CURVE_COLORS[k] }} title={`${CURVE_NAMES[k]}: ${stats.curveColors[i][k]}`} />
                    ))}
                </div>
                <span className="bar-label">{i === 7 ? '7+' : i}</span>
              </div>
            ))}
          </div>
          <ul className="legend row">
            {colorKeys
              .filter((k) => stats.curveColors.some((c) => c[k]))
              .map((k) => (
                <li key={k}>
                  <i style={{ background: CURVE_COLORS[k] }} />
                  {CURVE_NAMES[k]}
                </li>
              ))}
          </ul>
        </>
      )}
      {tab === 'colors' && (
        <div className="pies">
          <Pie slices={colorSlices} title="Cards by colour" />
          <Pie slices={symbolSlices} title="Mana symbols by colour" />
        </div>
      )}
      {tab === 'types' && <Pie slices={typeSlices} title="Cards by type" />}
      {tab === 'rarity' && <Pie slices={raritySlices} title="Cards by rarity" />}
    </div>
  )
}
