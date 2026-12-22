import { useEffect, useMemo, useState } from 'react'
import type { CardResult, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { toCard } from '../../lib/deckModel'
import { keepPrint, printLanguage, sortPrints, usePrintFilter, type PrintSort } from '../../lib/printFilter'
import { askForTilt } from '../../lib/foil'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'

const PAGE = 48

/** The badge or button on a card that has other printings; a click opens the print picker. */
export function PrintsChip({ card, onOpen, inMenu }: { card: CardResult; onOpen: () => void; /** a button among the card's others, without a number: on a pile a number means copies */ inMenu?: boolean }) {
  if ((card.prints ?? 0) < 2) return null
  return (
    <button
      className={inMenu ? 'small prints-btn' : 'prints-chip'}
      title={`${card.prints} printings, click to pick one`}
      aria-label={`${card.prints} prints: pick a printing of ${card.name}`}
      onClick={(e) => {
        e.stopPropagation()
        onOpen()
      }}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {inMenu ? (
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M8 3h12v14H8zM4 7v14h12" />
        </svg>
      ) : (
        `${card.prints} prints`
      )}
    </button>
  )
}

/** English only, no promos, and sets left out by hand: shared by the print picker and Randomize prints. */
export function PrintFilterControls({ sets }: { sets: SetInfo[] }) {
  const { filter, set } = usePrintFilter()
  const byName = useMemo(() => [...sets].sort((a, b) => a.name.localeCompare(b.name)), [sets])
  const nameOf = (code: string) => sets.find((s) => s.code === code)?.name ?? code
  return (
    <div className="print-filter">
      <label className="check">
        <input type="checkbox" checked={filter.englishOnly} onChange={() => set({ englishOnly: !filter.englishOnly })} /> English only
      </label>
      <label className="check" title="Promotional, MTG Arena, Magic Online, joke and unofficial sets">
        <input type="checkbox" checked={filter.noSpecial} onChange={() => set({ noSpecial: !filter.noSpecial })} /> No promos, digital or joke sets
      </label>
      <select value="" aria-label="Leave out a set" onChange={(e) => e.target.value && set({ skipSets: [...filter.skipSets, e.target.value] })}>
        <option value="">Leave out a set…</option>
        {byName
          .filter((s) => !filter.skipSets.includes(s.code))
          .map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.code})
            </option>
          ))}
      </select>
      {filter.skipSets.map((code) => (
        <button key={code} className="small skip-set" title="Use this set again" onClick={() => set({ skipSets: filter.skipSets.filter((c) => c !== code) })}>
          {nameOf(code)} ✕
        </button>
      ))}
    </div>
  )
}

/** Every printing of a card, the one in use first and marked, then sorted and filtered as chosen. */
export function PrintPicker({ card, sets, action, onPick, onClose, onPreview }: { card: CardResult; sets: SetInfo[]; action: string; onPick: (print: CardResult, altKey: boolean) => void; onClose: () => void; onPreview: (card: CardResult | null) => void }) {
  const rpc = useStore((s) => s.rpc)
  const filter = usePrintFilter((s) => s.filter)
  const foils = useSettings((s) => s.ui.foils)
  const setUi = useSettings((s) => s.setUi)
  const [prints, setPrints] = useState<CardResult[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [sort, setSort] = useState<PrintSort>('newest')
  const [find, setFind] = useState('')
  // basics have hundreds of prints, every tile loads an image
  const [shown, setShown] = useState(PAGE)
  const setMap = useMemo(() => new Map(sets.map((s) => [s.code, s])), [sets])
  const isCurrent = (p: CardResult) => p.setCode === card.setCode && p.number === card.number

  useEffect(() => {
    let alive = true
    rpc<{ cards: CardResult[] }>('cardPrints', { name: card.name })
      .then((r) => alive && setPrints(r.cards))
      .catch((e: unknown) => alive && setFailed(e instanceof Error ? e.message : String(e)))
    return () => {
      alive = false
    }
  }, [rpc, card.name])

  const words = find.trim().toLowerCase()
  const visible = useMemo(() => {
    if (!prints) return []
    const kept = prints.filter((p) => keepPrint(p, filter, setMap) && (!words || `${p.setCode} ${setMap.get(p.setCode)?.name ?? ''}`.toLowerCase().includes(words)))
    // the printing in use first, it may be far down a basic land's hundreds, and it stays when the filter leaves it out
    const current = prints.find(isCurrent)
    return [...(current ? [current] : []), ...sortPrints(kept, sort, setMap).filter((p) => !isCurrent(p))]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prints, filter, setMap, words, sort])

  return (
    <Modal title={`${card.name}: ${prints ? `${prints.length} printings` : 'printings'}`} wide onClose={onClose} testId="print-picker">
      <div className="print-tools">
        <select value={sort} onChange={(e) => setSort(e.target.value as PrintSort)} aria-label="Sort printings">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="set">By set name</option>
        </select>
        <input type="search" value={find} onChange={(e) => (setFind(e.target.value), setShown(PAGE))} placeholder="Find a set" aria-label="Find a set" />
        {prints && (
          <span className="muted small-text">
            {visible.length} of {prints.length} shown
          </span>
        )}
        <span className="spacer" />
        <button
          onClick={(e) => {
            // from what the sort, search and filters show, never the printing already in use
            const others = visible.filter((p) => !isCurrent(p))
            onPick(others[Math.floor(Math.random() * others.length)], e.altKey)
          }}
          disabled={!visible.some((p) => !isCurrent(p))}
          title="Pick one of the printings shown, at random"
        >
          Choose random
        </button>
      </div>
      <PrintFilterControls sets={sets} />
      <label className="check">
        <input type="checkbox" checked={foils.includes(card.name)} onChange={() => (askForTilt(), setUi({ foils: foils.includes(card.name) ? foils.filter((n) => n !== card.name) : [...foils, card.name] }))} data-testid="foil-card" /> Foil finish, in every deck and at the table
      </label>
      <p className="muted small-text">Click a printing to {action}.</p>
      {failed && <p className="bad small-text">{failed}</p>}
      {!prints && !failed && (
        <div className="print-grid" aria-busy="true">
          <span className="sr-only">Loading…</span>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="skel card" style={{ width: 118, animationDelay: `${i * 60}ms` }} aria-hidden="true" />
          ))}
        </div>
      )}
      <div className="print-grid" onMouseLeave={() => onPreview(null)}>
        {visible.slice(0, shown).map((p) => {
          const current = isCurrent(p)
          const language = printLanguage(p)
          return (
            <button key={`${p.setCode}|${p.number}`} className={`print ${current ? 'current' : ''}`} data-print={`${p.setCode}:${p.number}`} onMouseEnter={() => onPreview(p)} onClick={(e) => onPick(p, e.altKey)} title={current ? 'The printing in use' : `${setMap.get(p.setCode)?.name ?? p.setCode} ${p.number}${language ? `, ${language}` : ''}`}>
              <CardTile card={toCard(p)} width={118} />
              <span className="small-text">
                {p.setCode} · {p.number}
                {language && <> · {language}</>}
              </span>
            </button>
          )
        })}
      </div>
      {visible.length > shown && (
        <button className="load-more" onClick={() => setShown(shown + PAGE)}>
          Show more ({visible.length - shown} left)
        </button>
      )}
    </Modal>
  )
}
