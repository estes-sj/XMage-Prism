import { useKept } from '../../lib/useKept'
import { useUi } from '../../lib/useUi'
import { Pill, isBack, viewSwap } from '../../lib/viewSwap'
import { BoardSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../../components/settings/Sections'

const TABS = [
  { id: 'game', name: 'Game', body: GameSection },
  { id: 'steps', name: 'Steps', body: StepsSection },
  { id: 'board', name: 'Board', body: BoardSection },
  { id: 'look', name: 'Look', body: LookSection },
  { id: 'sound', name: 'Sound & motion', body: MotionSoundSection },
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
        {onAccount && <button onClick={onAccount}>Account</button>}
        <button onClick={() => useUi.getState().setHelpOpen(true)}>Keyboard shortcuts</button>
        <button className="gold" onClick={() => useUi.getState().setSetupOpen(true)} data-testid="review-setup">
          Run the first-time setup again
        </button>
      </nav>
      <section className="card-panel spanel">
        <div className="shead">
          <h2>{shown.name}</h2>
          <span className="muted small-text">changes apply right away</span>
        </div>
        <Body />
      </section>
    </div>
  )
}
