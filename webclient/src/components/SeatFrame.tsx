import { useId } from 'react'
import { frameOf } from '../lib/frames'

/** The ornamented ring round a portrait that a milestone on the record unlocks. */
export function SeatFrame({ id }: { id: string | undefined }) {
  const metal = useId()
  const f = frameOf(id)
  if (!f) return null
  const [light, mid, dark] = f.metal
  const fills = [f.fill].flat()
  return (
    <svg className="seat-frame" viewBox="0 0 48 48" data-frame={f.id} aria-hidden="true">
      <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={light} />
        <stop offset=".45" stopColor={mid} />
        <stop offset=".75" stopColor={dark} />
        <stop offset="1" stopColor={mid} />
      </linearGradient>
      <circle cx="24" cy="24" r="20.500" fill="none" stroke="#0a0705" strokeWidth="4.600" />
      <circle cx="24" cy="24" r="20.500" fill="none" stroke={`url(#${metal})`} strokeWidth="3.400" />
      <circle cx="24" cy="24" r="21" fill="none" stroke={light} strokeWidth=".5" opacity=".7" />
      {f.at.map((d, i) => (
        <path key={d} d={f.shape} fill={fills[i % fills.length]} stroke="#0a0705" strokeWidth=".7" strokeLinejoin="round" transform={`rotate(${d} 24 24)`} />
      ))}
      {f.gems?.at.map((d) => (
        <circle key={d} cx="24" cy="3.500" r="1.500" fill={f.gems!.fill} stroke="#0a0705" strokeWidth=".6" transform={`rotate(${d} 24 24)`} />
      ))}
    </svg>
  )
}
