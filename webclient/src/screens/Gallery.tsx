import { useState } from 'react'

const files = import.meta.glob('../gallery/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

// "01-lobby-and-tables.png" is captioned "Lobby and tables"
const shots = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, url]) => {
    const name = path.split('/').pop()!.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ')
    return { url, caption: name.charAt(0).toUpperCase() + name.slice(1) }
  })

/** The original client's screenshots, for comparing with this one. Needs no sign-in. */
export function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="gallery" data-testid="gallery">
      <header className="gallery-head">
        <h1 className="wordmark">The original XMage client</h1>
        <a href="#/">Back to the lobby</a>
      </header>
      {shots.length === 0 && <p className="muted">No screenshots yet.</p>}
      <div className="gallery-grid">
        {shots.map((s, i) => (
          <button key={s.url} className="gallery-shot" onClick={() => setOpen(i)}>
            <img src={s.url} alt={s.caption} loading="lazy" />
            <span>{s.caption}</span>
          </button>
        ))}
      </div>
      {open !== null && shots[open] && (
        <div className="gallery-lightbox" onClick={() => setOpen(null)} role="dialog" aria-label={shots[open].caption}>
          <img src={shots[open].url} alt={shots[open].caption} />
          <span>{shots[open].caption}</span>
        </div>
      )}
    </div>
  )
}
