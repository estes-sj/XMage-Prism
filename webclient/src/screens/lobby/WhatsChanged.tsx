import { useState, type MouseEvent } from 'react'
import { CHANGES } from '../../changelog'

const VERSIONS_PER_PAGE = 2

/** Opens the gallery in this window: the lobby keeps its state across the hash change, and an installed app or the desktop app would send a new window to the browser. */
function openGallery(e: MouseEvent) {
  e.preventDefault()
  location.hash = '#/gallery'
}

/** A bullet is plain text, with [words](https://address) turned into a link. Only https addresses become links. */
function Bullet({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map((part, i) => {
        const m = /^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/.exec(part)
        return m ? (
          <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">
            {m[1]}
          </a>
        ) : (
          part
        )
      })}
    </>
  )
}

const when = (day: string) => new Date(`${day}T12:00:00-05:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })

/** The changes players can notice: a closed bar with the current version, newest version first when opened, a few to a page. */
export function WhatsChanged({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(CHANGES.length / VERSIONS_PER_PAGE))
  const versions = CHANGES.slice(page * VERSIONS_PER_PAGE, (page + 1) * VERSIONS_PER_PAGE)
  return (
    <section className={open ? 'whats-changed open' : 'whats-changed'} data-testid="whats-changed" aria-label="What's changed">
      <div className="wc-head">
        <button className="wc-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="wc-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>
          <strong>What’s changed</strong>
          {CHANGES[0] && <span className="muted">(v{CHANGES[0].version}, {when(CHANGES[0].date)})</span>}
        </button>
        {open && pages > 1 && (
          <span className="wc-pager">
            <button className="small" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Newer changes">
              Newer
            </button>
            <span className="muted">
              {page + 1} / {pages}
            </span>
            <button className="small" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} aria-label="Older changes">
              Older
            </button>
          </span>
        )}
      </div>
      <p className="wc-intro">
        This project aims to modernize the XMage Java client while preserving its general layout and design. XMage is backed by one of the most extensively tested open-source rules enforcement engines.{' '}
        <a href="#/gallery" onClick={openGallery}>
          Click here
        </a>{' '}
        to explore a gallery of this client and the original.
      </p>
      {open && (
        <div className="wc-body">
          {versions.map((d) => (
            <div key={d.version} className="wc-day">
              <h3>
                v{d.version} · {when(d.date)}
              </h3>
              <ul>
                {d.items.map((c) => (
                  <li key={c.text} className={`wc-${c.kind}`}>
                    <span className={`wc-kind ${c.kind}`}>{c.kind === 'fix' ? 'Fixed' : 'New'}</span> <Bullet text={c.text} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
