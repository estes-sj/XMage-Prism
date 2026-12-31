import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Card } from "../protocol/messages";
import {
  imageCandidates,
  loadImageTables,
  onTablesLoaded,
  tablesReady,
  type ImageSize,
} from "../images/resolver";
import { ManaCost, RulesLine } from "../lib/richText";
import { whiteBorder } from "../lib/border";
import { loadedPictures } from "../lib/fx/pictures";
import { useSettings } from "../lib/useSettings";
import { useStore } from "../state/store";
import type { Game } from "../protocol/messages";

/** True once the image tables are loaded; tokens have no image before that. */
export function useTablesReady(): boolean {
  const [ready, setReady] = useState(tablesReady());
  useEffect(() => {
    void loadImageTables();
    return onTablesLoaded(() => setReady(true));
  }, []);
  return ready;
}

/** The card an ability comes from, found by name among the cards on the table, for its picture. */
function sourceCard(
  state: Game | null | undefined,
  name: string | null | undefined,
): Card | undefined {
  if (!state || !name) return undefined;
  let token: Card | undefined;
  const pools = [
    ...state.players.flatMap((p) => [
      p.battlefield,
      p.command,
      p.graveyard,
      p.exile,
    ]),
    state.hand,
  ];
  for (const pool of pools) {
    for (const c of pool) {
      if (c.name !== name) continue;
      if (!c.token) return c;
      token ??= c;
    }
  }
  return token;
}

/** Abilities the engine shows as cards (triggers waiting to be ordered, stack items) have no set of their own. */
export function isAbilityCard(card: Card): boolean {
  return (
    card.ability ||
    !!card.source ||
    (!card.setCode && card.types.length === 0 && card.rules.length > 0)
  );
}

let fitter: ResizeObserver | undefined;

/** All boxes together, a step at a time: reading one right after writing another lays the whole table out anew for each. */
function fitAll(entries: ResizeObserverEntry[]) {
  const all = entries.map((e) => e.target as HTMLElement);
  let open = all;
  for (const el of all) el.style.fontSize = "";
  for (let scale = 1; open.length && scale > 0.6; ) {
    open = open.filter((el) => el.scrollHeight > el.clientHeight + 1);
    scale -= 0.05;
    for (const el of open) el.style.fontSize = `${scale}em`;
  }
  // measured in a stand-in font: once more when the page's own is here, observing anew calls this again
  if (document.fonts.status === "loading")
    void document.fonts.ready.then(() => {
      for (const el of all) {
        if (!el.isConnected) continue;
        fitter?.unobserve(el);
        fitter?.observe(el);
      }
    });
}

/** Shrinks the text of a box until it fits, down to 60%, again whenever the box changes size: a long rule on a small tile. */
function useFitText(text: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = (fitter ??= new ResizeObserver(fitAll));
    watch.observe(el); // tells the first size too, before the box is painted
    return () => watch.unobserve(el);
  }, [text]);
  return ref;
}

/** An ability drawn like the original does: the source card's picture, its name, and the rule text. */
function AbilityFace({ card, large = false }: { card: Card; large?: boolean }) {
  // the engine names the source card; failing that, look for a card of the same name on the table
  const found = useStore((s) =>
    card.source ? undefined : sourceCard(s.game?.state, card.name),
  );
  const source = card.source ?? found;
  const sourceName = source?.name || card.name;
  const text = (card.rules[0] ?? "").replace(
    /\{this\}/g,
    sourceName || "this permanent",
  );
  const box = useFitText(text);
  return (
    <div className={`ability-face ${large ? "large" : ""}`}>
      <div className="ability-art">
        {source && (
          <div className="ability-art-inner">
            <CardImage card={source} size="normal" />
          </div>
        )}
      </div>
      <div className="ability-head">
        {sourceName && sourceName !== "Ability" ? sourceName : "Ability"}
      </div>
      <div className="ability-type">
        {card.ability ? "Ability" : "Triggered ability"}
      </div>
      <div
        className="ability-text"
        ref={box}
        title={text.replace(/<[^>]*>/g, "")}
      >
        <RulesLine text={text} size={large ? 14 : 10} />
      </div>
    </div>
  );
}

/** The card drawn as text, used while an image loads, when there is none, and for abilities. */
export function CardFace({
  card,
  large = false,
}: {
  card: Card;
  large?: boolean;
}) {
  const tint = card.colors.length > 1 ? "M" : (card.colors[0] ?? "C");
  const types = [...card.supertypes, ...card.types].join(" ");
  const sub = card.subtypes.length ? ` — ${card.subtypes.join(" ")}` : "";
  const hasPt =
    card.types.includes("Creature") && card.power !== "" && card.power !== null;
  // its own size container: the face is sized in cqw, and a parent that is not one (the hover preview) made a giant name
  return (
    <div className="card-face-box">
      <div className={`card-face tint-${tint} ${large ? "large" : ""}`}>
        <div className="face-head">
          <span className="face-name">
            {card.name || (card.ability ? "Ability" : "")}
          </span>
          <ManaCost cost={card.manaCost} size={large ? 16 : 11} />
        </div>
        <div className="face-type">
          {card.ability ? "Ability" : types + sub}
        </div>
        <div className="face-rules">
          {card.rules.slice(0, large ? 12 : 5).map((r, i) => (
            <p key={i}>
              <RulesLine
                text={r.replace(/\{this\}/g, card.name)}
                size={large ? 14 : 10}
              />
            </p>
          ))}
        </div>
        {hasPt && (
          <div className="face-pt">
            {card.power}/{card.toughness}
          </div>
        )}
        {card.loyalty && <div className="face-pt">◆ {card.loyalty}</div>}
      </div>
    </div>
  );
}

interface Props {
  card: Card;
  size?: ImageSize;
  large?: boolean;
  /** the card's name, unless another picture of it lies on top */
  alt?: string;
}

/** pictures that have loaded once: a new tile (or a flying copy) shows them at once instead of a frame of its text face */
const LOADED = new Set<string>();
/** the 3D table loads its own */
const has = (src: string) => LOADED.has(src) || loadedPictures.has(src);

/** True when the card's picture has loaded once; otherwise starts loading it, so a later look finds it ready. */
export function imageReady(card: Card): boolean {
  const candidates = imageCandidates(card);
  if (!candidates.length || candidates.some(has)) return true;
  const img = new Image();
  img.referrerPolicy = "no-referrer";
  img.onload = () => LOADED.add(candidates[0]);
  img.src = candidates[0];
  return false;
}

/** Settles when the picture can be painted: loaded is not decoded yet, and until then its tile is blank. One out of sight is not decoded for it. */
const paintable = async (img: HTMLImageElement) => {
  const box = img.getBoundingClientRect();
  if (box.bottom > 0 && box.top < innerHeight) await img.decode().catch(() => {});
  else if (!img.complete) await new Promise((done) => img.addEventListener('load', done, { once: true }));
};

/** A card's picture with fallbacks: the next address if one fails, then the text face. */
export const CardImage = memo(function CardImage({
  card,
  size = "normal",
  large,
  alt = card.name,
}: Props) {
  const ready = useTablesReady();
  useSettings((s) => s.ui.copyArt); // redraw when the setting changes
  const black = useSettings((s) => s.ui.blackBorders);
  const candidates = ready || !card.token ? imageCandidates(card, size) : [];
  const key = candidates.join("|");
  // fresh: the picture arrived while the card was on screen, so it fades in over the text face instead of popping
  const [tried, setTried] = useState({ key, index: 0, loaded: false, fresh: false });
  useEffect(() => {
    if (!tried.fresh) return;
    const timer = setTimeout(() => setTried((t) => ({ ...t, fresh: false })), 300);
    return () => clearTimeout(timer);
  }, [tried.fresh]);

  // a different card in the same tile starts over
  const current = tried.key === key ? tried : { key, index: 0, loaded: false, fresh: false };
  const src = candidates[current.index];

  // a picture seen before may have left the browser's memory: when it is not there in a moment, the text face stands in
  const img = useRef<HTMLImageElement>(null);
  const [gone, setGone] = useState<string | null>(null);
  useEffect(() => {
    if (!src || !has(src)) return;
    let here = true;
    const timer = setTimeout(() => setGone(src), 120);
    void (img.current && paintable(img.current))?.then(() => {
      clearTimeout(timer);
      if (here) setGone(null);
    });
    return () => {
      here = false;
      clearTimeout(timer);
    };
  }, [src]);
  const loaded = current.loaded || (!!src && gone !== src && has(src));
  // a large picture loads over the normal one already on screen, rather than over the text face
  const under =
    size === "large" && (!loaded || current.fresh)
      ? imageCandidates(card, "normal").some(has)
      : false;
  if (card.faceDown && !src) return <div className="card-back" />;
  if (isAbilityCard(card)) return <AbilityFace card={card} large={large} />;
  if (!src) return <CardFace card={card} large={large} />;

  return (
    <>
      {(!loaded || current.fresh) &&
        (under ? (
          <CardImage card={card} size="normal" alt="" />
        ) : (
          <CardFace card={card} large={large} />
        ))}
      <img
        key={src}
        ref={img}
        className={loaded ? (current.fresh ? "card-img loaded fresh" : "card-img loaded") : "card-img"}
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={(e) =>
          void paintable(e.currentTarget).then(() => {
            LOADED.add(src);
            if (!loaded) setTried({ ...current, loaded: true, fresh: true });
          })
        }
        onError={() =>
          setTried({ key, index: current.index + 1, loaded: false, fresh: false })
        }
      />
      {card.faceDown && <span className="face-down-tag">Face down</span>}
      {black && loaded && size !== "art_crop" && whiteBorder(card) && <span className="black-border" />}
    </>
  );
});
