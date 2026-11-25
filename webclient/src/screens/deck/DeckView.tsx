import { useRef, useState, type PointerEvent } from "react";
import type { CardResult, DeckEntry, SetInfo } from "../../protocol/dto";
import { CardTile } from "../../components/CardTile";
import { ManaCost } from "../../lib/richText";
import {
  count,
  entryKey,
  groupDeck,
  SORTS,
  toCard,
  type SortBy,
} from "../../lib/deckModel";
import { PrintPicker, PrintsChip } from "./PrintPicker";

interface Props {
  title: string;
  entries: DeckEntry[];
  onAdd: (card: CardResult) => void;
  onRemove: (key: string) => void;
  onMove: (key: string) => void;
  /** every copy of the entry (see entryKey) in the picked printing */
  onPrint: (key: string, card: CardResult) => void;
  moveLabel: string;
  sets: SetInfo[];
  onPreview: (card: CardResult | null) => void;
}

/** A deck list as the original shows it: columns of overlapping cards, or a plain list, sorted by type, cost, colour or rarity. */
export function DeckView({
  title,
  entries,
  onAdd,
  onRemove,
  onMove,
  onPrint,
  moveLabel,
  sets,
  onPreview,
}: Props) {
  const [sort, setSort] = useState<SortBy>("type");
  const [images, setImages] = useState(true);
  const [picking, setPicking] = useState<DeckEntry | null>(null);
  // the piles can be dragged around like the 3D table, Reset puts them back
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{
    x: number;
    y: number;
    from: { x: number; y: number };
    moved: boolean;
  } | null>(null);
  const startDrag = (e: PointerEvent) => {
    if (
      e.button !== 0 ||
      (e.target as HTMLElement).closest("button, select, input")
    )
      return;
    drag.current = { x: e.clientX, y: e.clientY, from: pan, moved: false };
  };
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    // a few pixels of slack so a click on a card stays a click
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    d.moved = true;
    setPan({ x: d.from.x + dx, y: d.from.y + dy });
  };
  const endDrag = () => {
    drag.current = null;
  };
  const groups = groupDeck(entries, sort);

  const controls = (e: DeckEntry) => (
    <div className="deck-card-buttons">
      <button
        className="small"
        title="One fewer"
        onClick={() => onRemove(entryKey(e))}
        aria-label={`Remove one ${e.name}`}
      >
        −
      </button>
      <button
        className="small"
        title="One more"
        disabled={!e.card}
        onClick={() => e.card && onAdd(e.card)}
        aria-label={`Add one ${e.name}`}
      >
        +
      </button>
      <button
        className="small"
        title={moveLabel}
        onClick={() => onMove(entryKey(e))}
        aria-label={`${moveLabel}: ${e.name}`}
      >
        ⇄
      </button>
    </div>
  );

  return (
    <section className="deck-view" data-testid={`deck-${title.toLowerCase()}`}>
      <header className="deck-view-head">
        <h3>
          {title} <span className="muted">({count(entries)})</span>
        </h3>
        <span className="spacer" />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortBy)}
          aria-label="Sort by"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        {images && (pan.x !== 0 || pan.y !== 0) && (
          <button
            className="small"
            onClick={() => setPan({ x: 0, y: 0 })}
            title="Put the piles back where they were"
          >
            Reset view
          </button>
        )}
        <button
          className={`small ${images ? "on" : ""}`}
          onClick={() => setImages(true)}
        >
          Piles
        </button>
        <button
          className={`small ${!images ? "on" : ""}`}
          onClick={() => setImages(false)}
        >
          List
        </button>
      </header>
      {entries.length === 0 && (
        <p className="muted pad">
          Nothing here yet. Double-click a card on the left to add it.
        </p>
      )}
      {images ? (
        <div
          className="piles-viewport"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          title="Drag to move the piles around"
        >
          <div
            className="piles"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
            onMouseLeave={() => onPreview(null)}
          >
            {groups.map((g) => (
              <div key={g.title} className="dpile">
                <h4>
                  {g.title} <span className="muted">{count(g.entries)}</span>
                </h4>
                <div className="dpile-cards">
                  {g.entries.map((e) => (
                    <div
                      key={entryKey(e)}
                      className="dpile-card"
                      onMouseEnter={() => e.card && onPreview(e.card)}
                    >
                      {e.card ? (
                        <CardTile
                          card={toCard(e.card)}
                          width={118}
                          stacked={e.count}
                        />
                      ) : (
                        <div className="unknown-card">{e.name}</div>
                      )}
                      {e.card && (
                        <PrintsChip
                          card={e.card}
                          onOpen={() => setPicking(e)}
                          compact
                        />
                      )}
                      {controls(e)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="deck-list" onMouseLeave={() => onPreview(null)}>
          {groups.map((g) => (
            <div key={g.title}>
              <h4>
                {g.title} <span className="muted">{count(g.entries)}</span>
              </h4>
              {g.entries.map((e) => (
                <div
                  key={entryKey(e)}
                  className={`row-line ${e.card ? "" : "unknown"}`}
                  onMouseEnter={() => e.card && onPreview(e.card)}
                >
                  <b className="qty">{e.count}</b>
                  <span className="n">{e.name}</span>
                  {e.card && <ManaCost cost={e.card.manaCost} size={13} />}
                  {e.card && <span className="muted">{e.setCode}</span>}
                  {e.card && (
                    <PrintsChip card={e.card} onOpen={() => setPicking(e)} />
                  )}
                  {controls(e)}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {picking?.card && (
        <PrintPicker
          card={picking.card}
          sets={sets}
          action={`use it for ${picking.count === 1 ? "this copy" : `these ${picking.count} copies`}`}
          onPreview={onPreview}
          onClose={() => setPicking(null)}
          onPick={(p) => {
            onPrint(entryKey(picking), p);
            setPicking(null);
          }}
        />
      )}
    </section>
  );
}
