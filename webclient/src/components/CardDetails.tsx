import { PrismBadge } from './PrismBadge'
import { useStore } from '../state/store'
import { useCardIndex } from '../lib/useCardIndex'
import { ManaCost, RulesLine } from '../lib/richText'
import { keywordsOf } from '../lib/keywords'
import { artByName } from '../images/resolver'
import { STEP_ENGRAVING } from './game/forge'
import type { Card } from '../protocol/messages'

/** The text of a card: name, type, rules, and what the board adds (counters, damage, controller). Shared with the zoom. */
export function CardDetails({ card }: { card: Card }) {
  const index = useCardIndex()
  const players = useStore((s) => s.game?.state?.players) ?? []
  const perm = card.permanent
  const typeLine = [...card.supertypes, ...card.types].join(' ') + (card.subtypes.length ? ` — ${card.subtypes.join(' ')}` : '')
  const host = perm?.attachedTo ? index.get(perm.attachedTo) : undefined
  const attachments = (perm?.attachments ?? []).map((id) => index.get(id)?.name).filter(Boolean)
  const controller = perm?.controller
  const name = card.source?.name ?? card.name
  const gained = new Set(perm?.gainedRules ?? [])
  const lost = perm?.lostRules ?? []
  const rows = nowRows(perm)
  const printedPt = perm && /^\d+$/.test(perm.printedPower ?? '') && /^\d+$/.test(perm.printedToughness ?? '') ? `${perm.printedPower}/${perm.printedToughness}` : null
  const pt = `${card.power}/${card.toughness}`
  return (
    <div className="inspector-text">
      <div className="inspector-title">
        <span className="name">
          {!card.faceDown && (card.source ?? card).prismImplemented ? (
            // the badge wraps with the name's last word, never onto a line of its own
            <>
              {name.slice(0, name.lastIndexOf(' ') + 1)}
              <span className="nowrap">
                {name.slice(name.lastIndexOf(' ') + 1)}
                <PrismBadge />
              </span>
            </>
          ) : (
            name
          )}
        </span>
        <ManaCost cost={card.manaCost} size={15} />
      </div>
      <div className="inspector-type">{card.ability || card.source ? 'Ability' : typeLine}</div>
      {(card.rules.length > 0 || lost.length > 0) && (
        <div className="inspector-rules">
          {card.rules.map((r, i) => (
            <p key={i} className={gained.has(i) ? 'rule-gained' : undefined} title={gained.has(i) ? 'Gained from an effect, not printed on the card' : undefined}>
              <RuleText line={r.replace(/\{this\}/g, name)} keywords={!card.faceDown} />
            </p>
          ))}
          {lost.map((r, i) => (
            <p key={`lost${i}`} className="rule-lost" title="Printed on the card, lost to an effect">
              <RulesLine text={r.replace(/\{this\}/g, name)} size={14} />
            </p>
          ))}
        </div>
      )}
      {rows.length > 0 && (
        <div className="inspector-now">
          <div className="now-head">Right now</div>
          {rows.map((r, i) => (
            <div key={i} className="rule-restricted" title={r.source ? `From ${r.source}` : undefined}>
              {r.source && <span className="now-art" style={{ backgroundImage: `url("${artByName(r.source)}")` }} />}
              <span className="now-text">
                <RulesLine text={r.text.replace(/\{this\}/g, name)} size={14} />
              </span>
              {r.pt && <span className={`now-pt ${r.pt.startsWith('-') ? 'down' : ''}`}>{r.pt}</span>}
              {r.thisTurn && (
                <svg className="now-until" viewBox="0 0 24 24" aria-label="Until end of turn">
                  <title>Until end of turn</title>
                  <path d={STEP_ENGRAVING.cleanup} />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="inspector-meta">
        {card.types.includes('Creature') && card.power !== '' && (
          <span className="meta-chip strong">
            {printedPt && printedPt !== pt && <s className="pt-printed" title="Printed">{printedPt}</s>}
            {pt}
            {perm && perm.damage > 0 ? ` (${perm.damage} damage)` : ''}
          </span>
        )}
        {card.loyalty && <span className="meta-chip strong">Loyalty {card.loyalty}</span>}
        {card.defense && <span className="meta-chip strong">Defense {card.defense}</span>}
        {card.counters.map((c) => (
          <span key={c.name} className="meta-chip">
            {c.count} {c.name}
          </span>
        ))}
        {perm?.tapped && <span className="meta-chip">Tapped</span>}
        {perm?.summoningSick && <span className="meta-chip">Summoning sick</span>}
        {card.commanderInfo && (
          <span className="meta-chip gold">
            Commander · cast {card.commanderInfo.castCount}× · tax {card.commanderInfo.tax}
          </span>
        )}
        {card.token && <span className="meta-chip">Token</span>}
        {controller && players.length > 1 && <span className="meta-chip">Controlled by {controller}</span>}
        {perm?.owner && <span className="meta-chip gold">Owned by {perm.owner}</span>}
      </div>
      {host && <div className="inspector-note">Attached to {host.name}</div>}
      {attachments.length > 0 && <div className="inspector-note">Attached: {attachments.join(', ')}</div>}
      {card.commanderInfo && Object.keys(card.commanderInfo.damage).length > 0 && (
        <div className="inspector-note">
          Commander damage dealt:{' '}
          {Object.entries(card.commanderInfo.damage)
            .map(([who, n]) => `${who} ${n}`)
            .join(', ')}
        </div>
      )}
    </div>
  )
}

/** A rules line. A keyword-only line ("Flying, vigilance") stands out with its icon, the keyword in bold and its
 * reminder text in italics under it, as on a printed card; a reminder the engine already wrote is used as it is. */
function RuleText({ line, keywords: withKeywords }: { line: string; keywords: boolean }) {
  const found = withKeywords ? keywordsOf([line]) : []
  if (!found.length) return <RulesLine text={line} size={14} />
  const plain = line.replace(/<[^>]+>/g, '').trim()
  const at = plain.indexOf(' (')
  const head = at < 0 ? plain : plain.slice(0, at)
  const reminder = at < 0 ? found.map((k) => k.text).join(' ') : plain.slice(at + 2).replace(/\)$/, '')
  return (
    <span className="rule-keyword">
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d={found[0].icon} />
      </svg>
      <b>
        <RulesLine text={head} size={14} />
      </b>
      <i className="reminder">{reminder}</i>
    </span>
  )
}

/** "Can't be blocked this turn (Hraesvelgr of the First Brood)": the effect, the card it comes from, and whether it ends this turn. */
export function effectRow(line: string): { text: string; source: string; thisTurn: boolean } {
  // shortcut: the engine joins text and source as "text (source)", a source name with brackets in it is not split
  const m = line.match(/^(.*) \(([^()]+)\)$/)
  const text = m ? m[1] : line
  const thisTurn = / this turn$/i.test(text)
  return { text: thisTurn ? text.replace(/ this turn$/i, '') : text, source: m ? m[2] : '', thisTurn }
}

const signed = (n: number) => (n < 0 ? `${n}` : `+${n}`)

/** The Right now rows: each card that changes this permanent once, with what it stops it doing and what it adds to its P/T. */
export function nowRows(perm: Card['permanent'] | null | undefined): { source: string; text: string; pt: string; thisTurn: boolean }[] {
  const rows: { source: string; texts: string[]; label: string; power: number; toughness: number; changed: boolean; thisTurn: boolean }[] = []
  const row = (source: string) => {
    let r = source ? rows.find((x) => x.source === source) : undefined
    if (!r) rows.push((r = { source, texts: [], label: '', power: 0, toughness: 0, changed: false, thisTurn: false }))
    return r
  }
  for (const line of perm?.restrictions ?? []) {
    const e = effectRow(line)
    const r = row(e.source)
    r.texts.push(e.text)
    r.thisTurn ||= e.thisTurn
  }
  for (const c of perm?.ptChanges ?? []) {
    const r = row(c.source)
    r.power += c.power
    r.toughness += c.toughness
    r.changed = true
    r.label ||= c.label
    r.thisTurn ||= c.thisTurn
  }
  return rows.map((r) => ({
    source: r.source,
    text: r.texts.join(' · ') || r.label || r.source,
    pt: r.changed && (r.power || r.toughness) ? `${signed(r.power)}/${signed(r.toughness)}` : '',
    thisTurn: r.thisTurn,
  }))
}
