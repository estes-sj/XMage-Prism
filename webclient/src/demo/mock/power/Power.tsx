import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CardImage } from '../../../components/CardImage'
import { CardTile } from '../../../components/CardTile'
import { STEP_ENGRAVING } from '../../../components/game/forge'
import { artByName } from '../../../images/resolver'
import { keywordsOf } from '../../../lib/keywords'
import { ManaCost, RulesLine } from '../../../lib/richText'
import { printCard } from '../cards'
import './power.css'

/**
 * `?mock=pt`: two ways to show where a creature's power and toughness come from, on the real game case of Eris (4/4)
 * after Opt: Hraesvelgr's Shiva's Aid gave +1/+0 and can't be blocked, prowess gave +1/+1, so it is 6/5 this turn.
 * A picture only: the engine does not send these sources yet.
 */
const ERIS = printCard('eris')
const HRAESVELGR = 'Hraesvelgr of the First Brood'

export function Power() {
  return createPortal(
    <div className="pt-mock">
      <Variant label="A · a ledger under the P/T">
        <Panel>
          <RightNow rows={[{ source: HRAESVELGR, text: "Can't be blocked", turn: true }]} />
          <div className="inspector-meta">
            <span className="meta-chip strong pt-chip">
              <s>4/4</s> 6/5
            </span>
            <span className="meta-chip">Controlled by You</span>
          </div>
          <div className="pt-ledger">
            <Line pt="4/4" text="Printed" />
            <Line pt="+1/+0" art={HRAESVELGR} text="Shiva's Aid" turn />
            <Line pt="+1/+1" art={ERIS.name} text="Prowess" turn />
            <Line pt="6/5" text="This turn" total />
          </div>
        </Panel>
      </Variant>
      <Variant label="B · each source once, with what it gives">
        <Panel>
          <RightNow
            rows={[
              { source: HRAESVELGR, text: "Can't be blocked", pt: '+1/+0', turn: true },
              { source: ERIS.name, text: 'Prowess', pt: '+1/+1', turn: true },
            ]}
          />
          <div className="inspector-meta">
            <span className="meta-chip strong pt-chip">
              <s>4/4</s> 6/5
            </span>
            <span className="meta-chip">Controlled by You</span>
          </div>
        </Panel>
      </Variant>
    </div>,
    document.body,
  )
}

function Variant({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="pt-variant">
      <h2>{label}</h2>
      <div className="pt-pair">
        <div className="pt-side">
          <div className="preview-tilt pt-image">
            <CardImage card={ERIS} size="normal" large />
          </div>
          <div className="pt-tile">
            <div className="pt-tile-box">
              <CardTile card={ERIS} width={120} className="pt-boosted" />
            </div>
            <span>on the board</span>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

/** The real hover text's top half, Eris's rules as the game shows them. */
function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="preview-text pt-panel">
      <div className="inspector-text">
        <div className="inspector-title">
          <span className="name">{ERIS.name}</span>
          <ManaCost cost={ERIS.manaCost} size={15} />
        </div>
        <div className="inspector-type">Legendary Creature — Elemental Warlock</div>
        <div className="inspector-rules">
          {ERIS.rules.map((r, i) => {
            const k = keywordsOf([r])
            const plain = r.replace(/<[^>]+>/g, '')
            const at = plain.indexOf(' (')
            return (
              <p key={i}>
                {k.length ? (
                  <span className="rule-keyword">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d={k[0].icon} />
                    </svg>
                    <b>{at < 0 ? plain : plain.slice(0, at)}</b>
                    <i className="reminder">{at < 0 ? k[0].text : plain.slice(at + 2, -1)}</i>
                  </span>
                ) : (
                  <RulesLine text={r} size={14} />
                )}
              </p>
            )
          })}
        </div>
        {children}
      </div>
    </div>
  )
}

function Moon() {
  return (
    <svg className="now-until" viewBox="0 0 24 24" aria-label="Until end of turn">
      <path d={STEP_ENGRAVING.cleanup} />
    </svg>
  )
}

function RightNow({ rows }: { rows: { source: string; text: string; pt?: string; turn: boolean }[] }) {
  return (
    <div className="inspector-now">
      <div className="now-head">Right now</div>
      {rows.map((r) => (
        <div key={r.source} className="rule-restricted">
          <span className="now-art" style={{ backgroundImage: `url("${artByName(r.source)}")` }} />
          <span className="now-text">{r.text}</span>
          {r.pt && <span className="pt-delta">{r.pt}</span>}
          {r.turn && <Moon />}
        </div>
      ))}
    </div>
  )
}

function Line({ pt, text, art, turn, total }: { pt: string; text: string; art?: string; turn?: boolean; total?: boolean }) {
  return (
    <div className={`pt-line ${total ? 'total' : ''}`}>
      <span className="pt-num">{pt}</span>
      {art ? <span className="now-art small" style={{ backgroundImage: `url("${artByName(art)}")` }} /> : <span />}
      <span>{text}</span>
      {turn ? <Moon /> : <span />}
    </div>
  )
}
