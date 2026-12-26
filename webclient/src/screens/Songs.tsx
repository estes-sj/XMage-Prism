import { useEffect, useState } from 'react'
import { ARENAS } from '../lib/looks'
import { FINALES, SONGS, songUrl } from '../lib/sound/bard'
import { loadMusicUrl } from '../lib/useDocs'

/** One song at a time: starting one stops the others. */
const alone = (e: React.SyntheticEvent<HTMLAudioElement>) => {
  for (const a of document.querySelectorAll('audio')) if (a !== e.currentTarget) a.pause()
}

/** Every song of every room, to listen to outside a game, at full volume. Needs no sign-in. */
export default function Songs() {
  const [base, setBase] = useState<string | null>(null)
  useEffect(() => void loadMusicUrl().then(setBase), [])
  return (
    <div className="gallery" data-testid="songs">
      <header className="gallery-head">
        <h1 className="wordmark">Music</h1>
        <a href="#/">Back to the lobby</a>
      </header>
      <p className="muted">In a game these play much more quietly, with a rest after each. The ones for the last fight play when two players are left and the next attack could end it.</p>
      {base ? <SongList base={base} /> : base === '' && <p>This server has no songs.</p>}
    </div>
  )
}

export function SongList({ base }: { base: string }) {
  return (
    <>
      {ARENAS.filter((a) => SONGS[a.id]).map((room) => (
        <details key={room.id} className="gallery-section">
          <summary>
            <h2>{room.name}</h2>
          </summary>
          <Row songs={SONGS[room.id]} base={base} />
          <h3>For the last fight</h3>
          <Row songs={FINALES[room.id]} base={base} />
        </details>
      ))}
    </>
  )
}

function Row({ songs, base }: { songs: (typeof SONGS)[string]; base: string }) {
  return (
    <div className="gallery-grid">
      {songs.map((t) => (
        <figure key={t.file} className="song">
          <figcaption>{t.title}</figcaption>
          <audio controls preload="none" src={songUrl(t, base)} aria-label={t.title} onPlay={alone} />
        </figure>
      ))}
    </div>
  )
}
