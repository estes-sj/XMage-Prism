import { useState } from 'react'
import { CHANGES } from '../../changelog'

const DAYS_PER_PAGE = 3

const heading = (day: string) =>
  new Date(`${day}T12:00:00-05:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })

/** The changes players can notice, newest day first, a few days to a page. */
export function WhatsChanged() {
  const [page, setPage] = useState(0)
  const pages = Math.ceil(CHANGES.length / DAYS_PER_PAGE)
  const days = CHANGES.slice(page * DAYS_PER_PAGE, (page + 1) * DAYS_PER_PAGE)
  return (
    <section className="whats-changed" data-testid="whats-changed" aria-label="What's changed">
      <div className="wc-head">
        <strong>What’s changed</strong>
        {pages > 1 && (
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
      {days.map((d) => (
        <div key={d.day} className="wc-day">
          <h3>{heading(d.day)}</h3>
          <ul>
            {d.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
