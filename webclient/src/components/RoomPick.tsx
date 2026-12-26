import { useState } from 'react'
import { ARENA_GROUPS, arenaUrl } from '../lib/looks'

const ROOMS = ARENA_GROUPS[0].list
/** the rooms the random tile shows a slice of */
const SLICES = ['lavahall', 'library', 'shrine', 'icehall']
/** what shows beside Random before the rest is opened */
const FIRST = ['tavern', 'hoard', 'colosseum', 'sunken']

export const roomName = (id: string) => (id === 'random' ? 'Random' : id === 'own' ? 'Each player’s own' : (ROOMS.find((a) => a.id === id)?.name ?? 'Random'))

/** The room of a table, for whoever makes it: a random one, a few rooms, and the rest behind a plus. */
export function RoomPick({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [all, setAll] = useState(false)
  // the chosen room is in sight without opening the rest
  const first = value === 'random' || value === 'own' || FIRST.includes(value) ? FIRST : [value, ...FIRST.slice(0, 3)]
  const shown = all ? ROOMS : ROOMS.filter((a) => first.includes(a.id)).sort((a, b) => first.indexOf(a.id) - first.indexOf(b.id))
  const tile = (id: string, more: { className?: string; art?: React.ReactNode; style?: React.CSSProperties }) => (
    <button key={id} type="button" className={`room-tile ${more.className ?? ''} ${value === id ? 'on' : ''}`} style={more.style} aria-pressed={value === id} onClick={() => onChange(id)} data-room={id}>
      {more.art}
      <small>{roomName(id)}</small>
    </button>
  )
  return (
    <div className="room-pick" role="group" aria-label="Room" data-testid="table-arena">
      {tile('random', { className: 'random', art: <Unknown /> })}
      {shown.map((a) => tile(a.id, { style: { backgroundImage: `url(${arenaUrl(a.id)})` } }))}
      {(all || value === 'own') && tile('own', { className: 'own', art: <Seats /> })}
      <button type="button" className="room-tile more" aria-expanded={all} onClick={() => setAll(!all)} data-testid="more-rooms">
        <b aria-hidden="true">{all ? '−' : '+'}</b>
        <small>{all ? 'Fewer rooms' : 'All rooms'}</small>
      </button>
    </div>
  )
}

/** four rooms behind smoked glass, and a gilded question mark in front */
function Unknown() {
  return (
    <span className="room-unknown" aria-hidden="true">
      {SLICES.map((id) => (
        <i key={id} style={{ backgroundImage: `url(${arenaUrl(id)})` }} />
      ))}
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="room-gilt" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#fff3c4" />
            <stop offset="0.35" stopColor="#efc15a" />
            <stop offset="0.6" stopColor="#a8701f" />
            <stop offset="0.8" stopColor="#f0ca70" />
            <stop offset="1" stopColor="#7d4d12" />
          </linearGradient>
          <radialGradient id="room-glow">
            <stop offset="0" stopColor="#ffd98a" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill="url(#room-glow)" />
        {/* the frame: two fine rings with a curl at each side */}
        <g fill="none" stroke="url(#room-gilt)" strokeLinecap="round">
          <circle cx="32" cy="32" r="26" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="23.4" strokeWidth="0.6" />
          {[0, 90, 180, 270].map((a) => (
            <path key={a} transform={`rotate(${a} 32 32)`} strokeWidth="1.2" d="M32 6c-3-4-8-3-8 0 0 2 3 2.5 3.5.6M32 6c3-4 8-3 8 0 0 2-3 2.5-3.5.6" />
          ))}
        </g>
        {/* the mark: a dark edge, the gilt, and a light along its upper left side */}
        {[
          ['#1c0f04', 8.4],
          ['url(#room-gilt)', 5.8],
        ].map(([color, w]) => (
          <path key={w} d="M23.5 25.500c-.8-6.5 3.6-10.5 8.8-10.5 5.4 0 9.2 3.5 9.2 8.2 0 7.3-9.3 7.6-9.3 15.3" fill="none" stroke={color as string} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <path d="M22.7 23.600c0-4.6 3.5-7.5 8.2-7.9" fill="none" stroke="#fffbe6" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
        <path d="M32.2 42.600l4.5 4.5-4.5 4.5-4.5-4.500z" fill="url(#room-gilt)" stroke="#1c0f04" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M32.2 44.200l-2.9 2.9" stroke="#fffbe6" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
      </svg>
    </span>
  )
}

/** two players, each in a room of their own */
function Seats() {
  return (
    <span className="room-unknown two" aria-hidden="true">
      <i style={{ backgroundImage: `url(${arenaUrl('manor')})` }} />
      <i style={{ backgroundImage: `url(${arenaUrl('galleon')})` }} />
    </span>
  )
}
