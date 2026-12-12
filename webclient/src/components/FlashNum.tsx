import { useFlash } from '../lib/useFlash'

/** A number that flashes green when it rises and red when it falls (the deck's card count, for one). */
export function FlashNum({ value }: { value: number }) {
  const flash = useFlash(value, 700)
  return <b className={flash ? `cnt flash-${flash}` : undefined}>{value}</b>
}
