/** The forged look's filled icons. Their fills come from the gradients in ForgeDefs, mounted once per game screen. */

const stops = (s: [number, string][]) => s.map(([o, c]) => <stop key={o} offset={o} style={{ stopColor: c }} />)

/** Gradients the icons and the life shield share; the brass follows the theme's accent. */
export function ForgeDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <linearGradient id="xm-brass" x1="0" y1="0" x2="0" y2="1">{stops([[0, 'var(--acc-hi)'], [0.5, 'var(--acc)'], [1, '#2a1d0a']])}</linearGradient>
        <linearGradient id="xm-iron" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#d8d2c4'], [0.55, '#8a8478'], [1, '#4a463e']])}</linearGradient>
        <linearGradient id="xm-green" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#d4ffe2'], [0.5, '#4fd885'], [1, '#1a6a3a']])}</linearGradient>
        <linearGradient id="xm-amber" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#fff0c4'], [0.5, '#f0b040'], [1, '#8a5a10']])}</linearGradient>
        <linearGradient id="xm-venom" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#eaffb0'], [0.55, '#8ccc3a'], [1, '#2e5a10']])}</linearGradient>
        <linearGradient id="xm-spark" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#fffbe0'], [0.5, '#ffd24a'], [1, '#b86a10']])}</linearGradient>
        <linearGradient id="xm-rim" x1="0" y1="0" x2="0" y2="1">{stops([[0, 'var(--acc-hi)'], [0.4, 'var(--acc)'], [0.75, 'var(--acc-lo)'], [1, '#1e1408']])}</linearGradient>
        <radialGradient id="xm-blood" cx="0.4" cy="0.25" r="0.85">{stops([[0, '#e06a5a'], [0.5, '#8e2219'], [1, '#3a0806']])}</radialGradient>
        <radialGradient id="xm-ash" cx="0.4" cy="0.25" r="0.85">{stops([[0, '#8a8a8a'], [1, '#222']])}</radialGradient>
      </defs>
    </svg>
  )
}

type P = { size?: number }
const Svg = ({ size = 15, children }: P & { children: React.ReactNode }) => (
  <svg className="forge-icon" width={size} height={size} viewBox="0 0 24 24" stroke="#000" strokeWidth="1" aria-hidden>
    {children}
  </svg>
)

export const ZoneHand = (p: P) => (
  <Svg {...p}>
    <rect className="zf" x="3.5" y="6" width="9" height="13" rx="1.4" transform="rotate(-16 8 12.5)" />
    <rect className="zf" x="7.5" y="4.5" width="9" height="13" rx="1.4" />
    <rect className="zf" x="11.5" y="6" width="9" height="13" rx="1.4" transform="rotate(16 16 12.5)" />
    <rect x="13.6" y="8.3" width="5" height="8.4" rx="0.6" transform="rotate(16 16 12.5)" fill="none" strokeOpacity="0.45" strokeWidth="0.9" />
  </Svg>
)

export const ZoneLibrary = (p: P) => (
  <Svg {...p}>
    <rect x="7" y="2.5" width="12" height="16" rx="1.6" fill="#000" opacity="0.6" stroke="none" />
    <rect className="zf" x="6" y="3.5" width="12" height="16" rx="1.6" />
    <rect className="zf" x="5" y="4.5" width="12" height="16" rx="1.6" />
    <path d="M11 8l3 4.5-3 4.5-3-4.5z" fill="none" strokeOpacity="0.55" strokeWidth="1.1" />
  </Svg>
)

export const ZoneGrave = (p: P) => (
  <Svg {...p}>
    <path className="zf" d="M6 20.5V10a6 6 0 0 1 12 0v10.5z" />
    <path d="M3.5 21h17" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M12 8.5v7 M9.5 11h5" strokeOpacity="0.6" strokeWidth="1.4" strokeLinecap="round" />
  </Svg>
)

const SPIRAL = 'M12 12.5a1.2 1.2 0 1 1 1.2-1.2 3.2 3.2 0 1 1-5.8 1.9 5.4 5.4 0 1 1 10.3 1.8 7.6 7.6 0 1 1-13.4-5.3'
export const ZoneExile = (p: P) => (
  <Svg {...p}>
    <path d={SPIRAL} fill="none" strokeWidth="3.2" strokeLinecap="round" />
    <path className="zs" d={SPIRAL} fill="none" strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
)

export const ZoneCommand = (p: P) => (
  <Svg {...p}>
    <path className="zf" d="M3 17.5l1.4-10 4.6 4.2L12 5l3 6.7 4.6-4.2 1.4 10z" strokeLinejoin="round" />
    <rect className="zf" x="3" y="18.2" width="18" height="3" rx="0.8" />
    <circle cx="12" cy="14.5" r="1.4" fill="#c4302a" strokeWidth="0.6" />
    <circle cx="7.5" cy="15.2" r="0.9" fill="#3a7ad8" strokeWidth="0.5" />
    <circle cx="16.5" cy="15.2" r="0.9" fill="#3a7ad8" strokeWidth="0.5" />
  </Svg>
)

export const Venom = (p: P) => (
  <Svg {...p}>
    <path d="M12 2.5c3.6 4.6 6.5 8.4 6.5 12a6.5 6.5 0 0 1-13 0c0-3.6 2.9-7.4 6.5-12z" fill="url(#xm-venom)" />
    <circle cx="10" cy="15" r="1.6" fill="#000" opacity="0.55" stroke="none" />
    <circle cx="14" cy="15" r="1.6" fill="#000" opacity="0.55" stroke="none" />
    <path d="M9 8.5c-1 1.4-1.8 2.8-2 4" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.1" strokeLinecap="round" fill="none" />
  </Svg>
)

export const Spark = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="10" fill="#1a1406" stroke="url(#xm-brass)" strokeWidth="1.4" />
    <path d="M13.5 3.8L6.8 13.2h4.4l-1 7 6.9-9.6h-4.5z" fill="url(#xm-spark)" strokeWidth="0.9" strokeLinejoin="round" />
  </Svg>
)

const SHIELD_CRACKS = ['M31 7 27 15l4 4-6 8', 'M6 19l9 3 2 6 7 2', 'M22 46l2.6-8.6-4.4-5.2 3.5-6.6']

/** The brass shield the life total sits on: it cracks as life runs low, and is ash once the player is out. */
export const LifeShield = ({ out, cracks = 0 }: { out: boolean; cracks?: number }) => (
  <svg className="life-shield" width="44" height="50" viewBox="0 0 44 50" aria-hidden>
    <path d="M22 1.5 L41.5 6.5 V22 C41.5 35 33 44 22 48.5 C11 44 2.5 35 2.5 22 V6.5 Z" fill="url(#xm-rim)" stroke="#000" />
    <path d="M22 4.6 L38.6 8.9 V22 C38.6 33.4 31.4 41.3 22 45.3 C12.6 41.3 5.4 33.4 5.4 22 V8.9 Z" fill="#1a1208" />
    <path d="M22 6.4 L37 10.3 V22 C37 32.4 30.5 39.6 22 43.4 C13.5 39.6 7 32.4 7 22 V10.3 Z" fill={out ? 'url(#xm-ash)' : 'url(#xm-blood)'} />
    <path d="M22 6.4 L37 10.3 V17 C30 14 14 14 7 17 V10.3 Z" fill="#fff" opacity="0.13" />
    <path d="M22 13.2c-1-1.7-3.6-1.6-3.6.6 0 1.6 2 2.9 3.6 4.1 1.6-1.2 3.6-2.5 3.6-4.1 0-2.2-2.6-2.3-3.6-.6z" fill="#ffd8cc" opacity="0.85" />
    {SHIELD_CRACKS.map((d, i) => (
      <path key={d} className={`shield-crack ${!out && i < cracks ? 'on' : ''}`} d={d} pathLength={1} />
    ))}
  </svg>
)

const FAN = 'M4 7.5l6.5-1.4 2.3 11.5-6.5 1.4z M12.6 5.6l6.6 1.2-2 11.6-6.6-1.2z'
const SHIELD = 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'
/** Engraving for each step coin, by the step's picture name. */
export const STEP_ENGRAVING: Record<string, string> = {
  untap: 'M20 12a8 8 0 1 1-2.3-5.7 M20 4v5h-5',
  upkeep: 'M3 18h18 M7 18a5 5 0 0 1 10 0 M12 6v3 M5.6 10.6l1.4 1.4 M18.4 10.6L17 12',
  draw: 'M8 10h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z M12 2v6 M9 5l3-3 3 3',
  main1: FAN,
  combat_start: 'M5 21V4 M5 4h12l-3 4 3 4H5',
  combat_attack: 'M20 4L9 15 M14 4h6v6 M6 12l6 6 M4 20l3-3',
  combat_block: SHIELD + ' M12 7v10',
  combat_damage: 'M12 2l2 6 6-2-4 5 5 3-6 1 1 7-4-5-4 5 1-7-6-1 5-3-4-5 6 2z',
  combat_end: SHIELD + ' M8.5 12l2.5 2.5 4.5-5',
  main2: FAN + ' M17 21h4',
  cleanup: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
}
