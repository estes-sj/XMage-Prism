import { frameOf } from '../lib/frames'

/** The thin ring round a portrait that a milestone on the record unlocks. */
export function SeatFrame({ id }: { id: string | undefined }) {
  const f = frameOf(id)
  if (!f) return null
  return (
    <svg className="seat-frame" viewBox="0 0 48 48" data-frame={f.id} aria-hidden="true">
      <circle cx="24" cy="24" r="22.500" pathLength="100" stroke={f.color} strokeDasharray={f.dash} />
      {f.inner && <circle cx="24" cy="24" r="20" stroke={f.inner} strokeWidth="1" />}
    </svg>
  )
}
