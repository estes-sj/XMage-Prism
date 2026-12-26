import { useEffect, useState } from 'react'
import { roomSong } from '../lib/sound/ambience'

/** The name of the song that the room of this game plays, for whoever wants to find it again. Nothing outside a game. */
export function NowPlaying({ className }: { className: string }) {
  const [song, setSong] = useState(roomSong)
  useEffect(() => {
    const timer = setInterval(() => setSong(roomSong()), 700)
    return () => clearInterval(timer)
  }, [])
  return song ? (
    <p className={className} data-testid="now-playing">
      {song}
    </p>
  ) : null
}
