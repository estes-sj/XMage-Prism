import { useState } from 'react'
import { Modal } from '../components/game/Modal'

const glob = {
  web: import.meta.glob('../gallery/web/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>,
  original: import.meta.glob('../gallery/original/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>,
}

// "01-lobby-and-tables.png" is captioned "Lobby and tables"
const shotsOf = (files: Record<string, string>) =>
  Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([path, url]) => {
      const name = path.split('/').pop()!.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ')
      return { url, caption: name.charAt(0).toUpperCase() + name.slice(1) }
    })

const sections = [
  { title: 'This client', shots: shotsOf(glob.web) },
  { title: 'The original XMage client', shots: shotsOf(glob.original) },
]
// one list for the lightbox, in page order
const all = sections.flatMap((s) => s.shots)

/** Screenshots of this client in real games, and of the original client for comparing. Needs no sign-in. */
export function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="gallery" data-testid="gallery">
      <header className="gallery-head">
        <h1 className="wordmark">Gallery</h1>
        <a href="#/">Back to the lobby</a>
      </header>
      {sections.map((section) => (
        <section key={section.title} className="gallery-section">
          <h2>{section.title}</h2>
          {section.shots.length === 0 && <p className="muted">No screenshots yet.</p>}
          <div className="gallery-grid">
            {section.shots.map((s) => (
              <button key={s.url} className="gallery-shot" onClick={() => setOpen(all.indexOf(s))}>
                <img src={s.url} alt={s.caption} loading="lazy" />
                <span>{s.caption}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="muted small-text">
        Card images from Scryfall. Unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used
        are property of Wizards of the Coast. ©Wizards of the Coast LLC.
      </p>
      {open !== null && all[open] && (
        // the shared dialog: Escape and Close shut it, the focus goes back to the thumbnail
        <Modal title={all[open].caption} onClose={() => setOpen(null)} wide className="gallery-lightbox" testId="gallery-lightbox">
          <img src={all[open].url} alt={all[open].caption} onClick={() => setOpen(null)} />
        </Modal>
      )}
    </div>
  )
}
