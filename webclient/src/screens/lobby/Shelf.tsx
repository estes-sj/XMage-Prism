import { useEffect, useState } from 'react'
import type { Precon } from '../../protocol/dto'
import { artByName } from '../../images/resolver'
import { ManaSymbol } from '../../lib/richText'
import { useDecks } from '../../lib/savedDecks'
import { useStore } from '../../state/store'
import { SkeletonRows } from '../../components/Skeleton'
import { bracketName } from './Computers'

let kept: Precon[] | null = null

/** The ready-made decks the server holds, Commander and 60 cards, to look through by colour or name and play at once. */
export function Shelf({ find, onPlay }: { find: string; onPlay: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const setDeckText = useStore((s) => s.setDeckText)
  const save = useDecks((s) => s.save)
  const [decks, setDecks] = useState(kept)
  const [size, setSize] = useState<60 | 100>(100)
  const [colors, setColors] = useState<string[]>([])
  const [said, setSaid] = useState<{ text: string; ok: boolean } | null>(null)
  const [busy, setBusy] = useState('')
  const problem = (e: unknown) => setSaid({ text: e instanceof Error ? e.message : String(e), ok: false })
  useEffect(() => {
    if (!kept) rpc<{ decks: Precon[] }>('precons').then((r) => setDecks((kept = r.decks)), problem)
  }, [rpc])
  const take = (d: Precon, then: (text: string) => void | Promise<void>) => {
    setBusy(d.name)
    rpc<{ text: string }>('preconDeck', { name: d.name })
      .then((r) => then(r.text))
      .catch(problem)
      .finally(() => setBusy(''))
  }
  const q = find.trim().toLowerCase()
  const shown = (decks ?? []).filter((d) => (d.bracket ? 100 : 60) === size && colors.every((c) => d.colors.includes(c)) && `${d.name} ${d.commander}`.toLowerCase().includes(q))
  return (
    <>
      <div className="row wrap shelf-head">
        <div className="seg" role="group" aria-label="Deck size">
          {([100, 60] as const).map((n) => (
            <button key={n} className={size === n ? 'on' : ''} aria-pressed={size === n} onClick={() => setSize(n)}>
              {n === 100 ? 'Commander' : '60 card'}
            </button>
          ))}
        </div>
        <span className="muted">{size === 100 ? 'Commander decks, as they come out of the box. Pick one and play.' : 'Simple decks for two, good to learn with. The Duel Decks come in pairs made to play each other.'}</span>
        <span className="spacer" />
        <div className="seg shelf-colors" role="group" aria-label="Colours in the deck">
          {['W', 'U', 'B', 'R', 'G'].map((c) => (
            <button key={c} className={colors.includes(c) ? 'on' : ''} aria-pressed={colors.includes(c)} aria-label={{ W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' }[c]} onClick={() => setColors(colors.includes(c) ? colors.filter((x) => x !== c) : [...colors, c])}>
              <ManaSymbol symbol={c} size={16} />
            </button>
          ))}
        </div>
      </div>
      {said && (
        <div className={`small-text ${said.ok ? 'ok' : 'bad'}`} role="status">
          {said.text}
        </div>
      )}
      <div className="deck-grid" data-testid="shelf">
        {!decks && !said && <table><tbody><SkeletonRows cols={3} /></tbody></table>}
        {shown.map((d) => (
          <article key={d.name} className="deck-tile">
            <img src={artByName(d.commander.split(' // ')[0])} alt="" loading="lazy" draggable={false} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
            <h3 title={d.name}>{d.name}</h3>
            <span className="muted small-text">{d.commander}</span>
            <span className="shelf-line">
              {[...d.colors].filter((c) => 'WUBRG'.includes(c)).map((c) => (
                <ManaSymbol key={c} symbol={c} size={13} />
              ))}
              <span className="muted small-text">{d.bracket ? `bracket ${bracketName(d.bracket)}` : '60 cards'}</span>
            </span>
            <div className="row">
              <button className="small primary" disabled={!!busy} onClick={() => take(d, (text) => (setDeckText(text), onPlay()))}>
                Play
              </button>
              <button
                className="small"
                disabled={!!busy}
                onClick={() => take(d, async (text) => (await save({ name: d.name.slice(0, 60), text, cards: d.bracket ? 100 : 60, updated: Date.now() }), setSaid({ text: `“${d.name}” is in your decks now, to change as you like.`, ok: true })))}
              >
                Save a copy
              </button>
            </div>
          </article>
        ))}
        {decks && !shown.length && <p className="muted">No deck on the shelf fits.</p>}
      </div>
    </>
  )
}
