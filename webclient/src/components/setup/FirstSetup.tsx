import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { ARENAS, AVATAR_IDS, THEMES, arenaUrl, avatarFor, avatarUrl } from '../../lib/looks'
import { CardImage } from '../CardImage'
import { printCard } from '../../demo/mock/cards'
import { BoardSection, GameSection, MotionSoundSection, StepsSection } from '../settings/Sections'
import { Pill, viewSwap } from '../../lib/viewSwap'

export const SETUP_DONE_KEY = 'xmage.setupDone'

export const setupDone = () => {
  try {
    return localStorage.getItem(SETUP_DONE_KEY) === '1'
  } catch {
    return true
  }
}

const markDone = () => {
  try {
    localStorage.setItem(SETUP_DONE_KEY, '1')
  } catch {
    // storage blocked, the setup asks again next time
  }
  useUi.getState().setSetupOpen(false)
}

const THEME_ART: Record<string, string> = { gold: 'nebula', island: 'island', coffee: 'coffee', carbon: 'carbon' }
const THEME_NOTE: Record<string, string> = { gold: 'Gold on night sky', island: 'Blue on deep water', coffee: 'Copper on wood', carbon: 'Silver on carbon' }
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

function Panel({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`card-panel ${wide ? 'setup-wide' : ''}`}>
      <h2 tabIndex={-1}>{title}</h2>
      {children}
    </section>
  )
}

function AvatarStep() {
  const avatar = useSettings((s) => s.ui.avatar)
  const setUi = useSettings((s) => s.setUi)
  const name = useStore((s) => s.username)
  return (
    <Panel title="Pick a face for your seat" wide>
      <div className="avatar-grid">
        <button className={`avatar-opt auto ${avatar === '' ? 'on' : ''}`} aria-pressed={avatar === ''} title="Chosen from your name" onClick={() => setUi({ avatar: '' })}>
          auto
        </button>
        {AVATAR_IDS.map((id) => (
          <button key={id} className={`avatar-opt ${avatar === id ? 'on' : ''}`} aria-pressed={avatar === id} aria-label={`Avatar ${id}`} onClick={() => setUi({ avatar: id })}>
            <img src={avatarUrl(id)} alt="" width={44} height={44} draggable={false} />
          </button>
        ))}
      </div>
      <p className="muted small-text">How the table shows you</p>
      <div className="seat-preview">
        <span className="face" style={{ backgroundImage: `url(${avatarUrl(avatarFor(name, avatar))})` }} />
        <span>
          <b>{name}</b>
          <small>Your seat</small>
        </span>
        <span className="life">
          40<small>life</small>
        </span>
      </div>
    </Panel>
  )
}

function LookStep() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <div className="setup-col">
        <Panel title="Theme" wide>
          <div className="mode-tiles">
            {THEMES.map((t) => (
              <button key={t.id} className={ui.theme === t.id ? 'on' : ''} aria-pressed={ui.theme === t.id} onClick={() => setUi({ theme: t.id })}>
                <span className="art" style={{ backgroundImage: `url(${arenaUrl(THEME_ART[t.id])})` }} />
                <span className={`glyph setup-swatch ${t.id}`} aria-hidden="true" />
                <b>{t.name}</b>
                <small>{THEME_NOTE[t.id]}</small>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Battlefield" wide>
          <div className="setup-arenas">
            {ARENAS.map((a) => (
              <button key={a.id} className={`setup-arena ${ui.arena === a.id ? 'on' : ''}`} aria-pressed={ui.arena === a.id} onClick={() => setUi({ arena: a.id })} style={a.id === 'felt' ? undefined : { backgroundImage: `url(${arenaUrl(a.id)})` }}>
                <span>{a.name}</span>
              </button>
            ))}
          </div>
        </Panel>
    </div>
  )
}

/** The player's table with a few cards on it, in the battlefield picked: beside the Look and Board steps. */
function TablePreview() {
  const ui = useSettings((s) => s.ui)
  return (
    <aside className="sprev" aria-label="Your table">
      <div className="muted small-text">Your table</div>
        <div className="setup-table" style={{ backgroundImage: `linear-gradient(#0b121066, #0b1210aa)${ui.arena === 'felt' ? '' : `, url(${arenaUrl(ui.arena)})`}` }}>
        <div className="setup-row">
          {(['ratadrabik', 'liliana'] as const).map((k) => <div key={k} className="setup-card"><CardImage card={printCard(k)} size="small" /></div>)}
        </div>
        <div className="setup-row">
          {(['atraxa', 'baneslayer', 'study'] as const).map((k, i) => (
            <div key={k} className="setup-card">
              <CardImage card={printCard(k)} size="small" />
              {/* the choice marks as they show in a game: one card you can use, one you can target */}
              {ui.choiceMarks && i < 2 && <span className={`hl-mark ${i === 0 ? 'playable' : 'target'}`} aria-hidden="true" data-testid="setup-mark" />}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

const STEPS: { name: string; body: (name: string) => ReactNode; preview?: boolean }[] = [
  { name: 'You', body: (name) => <><p className="setup-hello">Welcome, <b>{name}</b>. Pick how your table looks and plays; every choice is in Settings later.</p><AvatarStep /></> },
  { name: 'Look', body: () => <LookStep />, preview: true },
  { name: 'Board', body: () => <Panel title="Board" wide><BoardSection /></Panel>, preview: true },
  { name: 'Sound & motion', body: () => <Panel title="Sound and motion" wide><MotionSoundSection /></Panel> },
  {
    name: 'Helpers',
    body: () => (
      <>
        <Panel title="Helpers" wide><GameSection /></Panel>
        <details className="setup-more" data-testid="setup-stops">
          <summary>Stops: the steps where the game waits for you <span className="muted">(optional)</span></summary>
          <StepsSection />
        </details>
      </>
    ),
  },
  { name: 'Done', body: () => <Panel title="All set" wide><p>That is all. Open Settings in a game to change anything, or review this setup from there.</p></Panel> },
]

/** The first-time setup: a full window in the lobby's look, one step at a time. Finish now keeps what was changed, the rest stays at its default, and an Auto face becomes a random portrait. */
export function FirstSetup() {
  const [step, setStep] = useState(0)
  const name = useStore((s) => s.username)
  const auto = useSettings((s) => s.ui.avatar === '')
  const box = useRef<HTMLDivElement>(null)
  const last = step === STEPS.length - 1
  // the keyboard stays in the setup, as aria-modal promises
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    box.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !box.current) return
      const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null)
      if (!items.length) return
      const first = items[0]
      const end = items[items.length - 1]
      if (!box.current.contains(document.activeElement) || (e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === end)) {
        e.preventDefault()
        ;(e.shiftKey ? end : first).focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      before?.focus?.()
    }
  }, [])
  const moved = useRef(false)
  useEffect(() => {
    // the whole setup scrolls (and its body on a short screen): a new step starts at the top of both
    box.current?.scrollTo(0, 0)
    box.current?.querySelector('.setup-body')?.scrollTo(0, 0)
    // after Next, Back or a step link the keyboard starts on the new step's heading, not on the button
    if (moved.current) box.current?.querySelector<HTMLElement>('.scont h2')?.focus({ preventScroll: true })
    moved.current = true
  }, [step])
  const skip = () => {
    const { ui, setUi } = useSettings.getState()
    if (ui.avatar === '') setUi({ avatar: AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)] })
    markDone()
  }
  const go = (to: number) => to !== step && viewSwap(() => setStep(to), to < step)
  return (
    <div ref={box} tabIndex={-1} className="lobby setup" role="dialog" aria-modal="true" aria-label="First-time setup" data-testid="first-setup">
      <div className="sbox">
        <nav className="ssteps" aria-label="Setup steps">
          <span className="brand">
            XMage <span>Prism</span>
          </span>
          <div className="muted small-text">First-time setup · about a minute</div>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.name}>
                <button className={`sst ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  {i === step && <Pill name="pill-setup" />}
                  <span className="n" aria-hidden="true">{i < step ? '✓' : i + 1}</span>
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
          <div className="prog" aria-hidden="true">
            <i style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
          </div>
          <span className="spacer" />
          <button className="link" onClick={skip} aria-describedby="setup-skip-note" data-testid="setup-skip">
            Finish now
          </button>
          <p id="setup-skip-note" className="muted setup-skip-note">
            Keeps what you changed; the rest stays at its default{auto ? ', and your seat gets a random portrait' : ''}.
          </p>
        </nav>
        <main className="setup-body">
          <div className="scont">{STEPS[step].body(name)}</div>
          {STEPS[step].preview && <TablePreview />}
        </main>
        <footer className="setup-foot">
          {step > 0 && <button className="small" onClick={() => go(step - 1)}>Back</button>}
          <span className="spacer" />
          <button className="primary" onClick={last ? markDone : () => go(step + 1)} data-testid="setup-next">
            {last ? 'Finish' : `Next: ${STEPS[step + 1].name}`}
          </button>
        </footer>
      </div>
    </div>
  )
}
