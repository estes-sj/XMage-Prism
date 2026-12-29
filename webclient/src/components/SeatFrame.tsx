import { frameUrl } from '../lib/frames'

/** The ornate frame round a portrait that a milestone on the record unlocks. */
export function SeatFrame({ id }: { id: string | undefined }) {
  const url = frameUrl(id)
  return url ? <img className="seat-frame" src={url} alt="" draggable={false} data-frame={id} /> : null
}
