import { useKept } from '../../lib/useKept'
import { useUi } from '../../lib/useUi'
import { Pill, isBack, viewSwap } from '../../lib/viewSwap'
import { BoardSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../../components/settings/Sections'
import { KeyGroups } from '../../components/game/ShortcutsHelp'
import { useStore } from '../../state/store'
import { useDecks } from '../../lib/savedDecks'
import { useSettings } from '../../lib/useSettings'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useState } from 'react'

/** Your name and what registering it gives; the password and recovery code window for a registered name. */
function AccountSection({ onAccount }: { onAccount?: () => void }) {
  const username = useStore((s) => s.username)
  const registered = useStore((s) => s.registered)
  const avatar = useSettings((s) => s.ui.avatar)
  const { decks, local, upload } = useDecks()
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <div className="account-page">
      <h3>Your name</h3>
      <div className="acc-me">
        <img src={avatarUrl(avatarFor(username, avatar))} alt="" width={56} height={56} />
        <div>
          <b>{username}</b> <span className="chip">{registered ? 'registered' : 'guest'}</span>
          <p className="muted small-text">
            {registered
              ? 'This name is yours: your decks and settings are kept on the server.'
              : 'Anyone can take this name when you leave. To keep it, sign out, then sign in with a password and tick “Register this name”.'}
          </p>
        </div>
      </div>
      <h3>{registered ? 'Password' : 'Once registered'}</h3>
      <div className="acc-rows">
        <span>Password and recovery code</span>
        <button disabled={!onAccount} onClick={onAccount}>
          Change…
        </button>
        <span>Saved decks</span>
        <span>
          {decks.length} {registered ? 'on the server' : 'in this browser'}
          {local.length > 0 && (
            <>
              {' · '}
              <button className="link" onClick={() => void upload().then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))}>
                copy {local.length} from this browser to the server
              </button>
            </>
          )}
        </span>
      </div>
      {problem && <div className="bad small-text">{problem}</div>}
    </div>
  )
}

const TABS = [
  { id: 'game', name: 'Game', body: GameSection },
  { id: 'steps', name: 'Steps', body: StepsSection },
  { id: 'board', name: 'Board', body: BoardSection },
  { id: 'look', name: 'Look', body: LookSection },
  { id: 'sound', name: 'Sound & motion', body: MotionSoundSection },
  { id: 'account', name: 'Account', body: AccountSection },
  { id: 'keys', name: 'Keyboard', body: KeyGroups },
] as const
const IDS = TABS.map((t) => t.id)

/** Settings as a page of the lobby: the sections down the side, the one picked beside them. The game keeps its dialog. */
export function SettingsPage({ onAccount }: { onAccount?: () => void }) {
  const [tab, setTab] = useKept<(typeof IDS)[number]>('settings.tab', 'game')
  const shown = TABS.find((t) => t.id === tab) ?? TABS[0]
  const Body = shown.body
  return (
    <div className="settings-page" data-testid="settings">
      <nav className="snav" aria-label="Settings sections">
        {TABS.map((t) => (
          <button key={t.id} className={t.id === tab ? 'on' : ''} aria-current={t.id === tab ? 'true' : undefined} onClick={() => viewSwap(() => setTab(t.id), isBack(IDS, tab, t.id))}>
            {t.id === tab && <Pill name="pill-settings" />}
            {t.name}
          </button>
        ))}
        <hr />
        <button className="gold" onClick={() => useUi.getState().setSetupOpen(true)} data-testid="review-setup">
          Run the first-time setup again
        </button>
      </nav>
      <section className="card-panel spanel">
        <div className="shead">
          <h2>{shown.name}</h2>
          <span className="muted small-text">changes apply right away</span>
        </div>
        <Body onAccount={onAccount} />
      </section>
    </div>
  )
}
