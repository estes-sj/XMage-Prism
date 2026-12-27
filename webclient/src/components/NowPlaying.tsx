import { useEffect, useState } from 'react'
import { roomSong, skip, togglePause } from '../lib/sound/ambience'
import { songPaused } from '../lib/sound/bard'
import { PauseIcon, PlayIcon, SkipIcon } from './icons'

function useSong() {
  const [song, setSong] = useState(roomSong)
  const look = () => setSong(roomSong())
  useEffect(() => {
    const timer = setInterval(look, 700)
    return () => clearInterval(timer)
  }, [])
  return [song, look] as const
}

/** Pause and skip for the songs of the room. Nothing while no songs are on. */
export function SongButtons() {
  const [song, look] = useSong()
  if (!song && !songPaused()) return null
  const paused = songPaused()
  const label = paused ? 'Play the music' : 'Pause the music'
  return (
    <span className="song-btns" role="group" aria-label="Music">
      <button className="icon-btn" title={song ? `${label}. ${song}` : label} aria-label={label} onClick={() => (togglePause(), look())} data-testid="song-pause">
        {paused ? <PlayIcon size={17} /> : <PauseIcon size={17} />}
      </button>
      <button className="icon-btn" title="Next song" aria-label="Next song" onClick={() => (skip(), look())} data-testid="song-skip">
        <SkipIcon size={17} />
      </button>
    </span>
  )
}

/** The name of the song that the room of this game plays, for whoever wants to find it again. Nothing outside a game. */
export function NowPlaying({ className }: { className: string }) {
  const [song] = useSong()
  return song ? (
    <p className={className} data-testid="now-playing">
      {song}
    </p>
  ) : null
}
