import { useKept } from '../../lib/useKept'
import { useUi } from '../../lib/useUi'
import { Pill, isBack, viewSwap } from '../../lib/viewSwap'
import { BasicsSection, BoardSection, ComfortSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../../components/settings/Sections'
import { KeyGroups } from '../../components/game/ShortcutsHelp'
import { useStore } from '../../state/store'
import { DeleteAccountDialog } from '../Account'
import { useDecks } from '../../lib/savedDecks'
import { DEFAULT_ENGINE, DEFAULT_UI, useSettings, type UiSettings } from '../../lib/useSettings'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useLayoutEffect, useRef, useState } from 'react'

/** Your name and what registering it gives; the password and recovery code window for a registered name. */
function AccountSection({ onAccount }: { onAccount?: () => void }) {
  const username = useStore((s) => s.username)
  const registered = useStore((s) => s.registered)
  const avatar = useSettings((s) => s.ui.avatar)
  const { decks, local, upload } = useDecks()
  const [problem, setProblem] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const download = async () => {
    const { data } = await useStore.getState().rpc<{ data: unknown }>('accountData')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    link.download = `xmage-prism-${username}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }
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
              : 'Anyone can take this name when you leave. Create an account to keep it, with your decks and record.'}
          </p>
        </div>
      </div>
      <h3>Account</h3>
      <div className="acc-rows">
        <span>{registered ? 'Password and recovery code' : 'Keep this name'}</span>
        <button disabled={!onAccount} onClick={onAccount}>
          {registered ? 'Change…' : 'Create an account…'}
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
        {registered && (
          <>
            <span>Your data</span>
            <button onClick={() => void download().then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))}>Download my data</button>
            <span>Leave for good</span>
            <button onClick={() => setDeleting(true)}>
              Delete my account…
            </button>
          </>
        )}
      </div>
      {deleting && <DeleteAccountDialog onClose={() => setDeleting(false)} />}
      {problem && <div className="bad small-text">{problem}</div>}
    </div>
  )
}

const TABS = [
  { id: 'basics', name: 'Basics', body: BasicsSection },
  { id: 'game', name: 'Game', body: GameSection },
  { id: 'steps', name: 'Steps', body: StepsSection },
  { id: 'board', name: 'Board', body: BoardSection },
  { id: 'look', name: 'Look', body: LookSection },
  { id: 'sound', name: 'Sound & motion', body: MotionSoundSection },
  { id: 'comfort', name: 'Comfort', body: ComfortSection },
  { id: 'account', name: 'Account', body: AccountSection },
  { id: 'keys', name: 'Keyboard', body: KeyGroups },
] as const
const IDS = TABS.map((t) => t.id)

/** What each section's Restore defaults puts back. Steps has its own button; your avatar is yours, not a default. */
const RESETS: Partial<Record<(typeof IDS)[number], (keyof UiSettings)[]>> = {
  basics: ['view', 'boardLayout', 'battlefieldScale', 'handView', 'textSize', 'animations', 'calm', 'sound', 'volume', 'autoTapLands', 'autoPass'],
  game: ['autoTapLands'],
  board: ['view', 'battlefieldScale', 'boardSplit', 'boardLayout', 'followActive', 'cardLook', 'choiceMarks', 'boardRows', 'artifactRow', 'rowSharing', 'copyArt', 'rollToys', 'arrows', 'combatSummary', 'seatColors'],
  look: ['theme', 'arena', 'handView', 'handScale', 'sleeve', 'mat', 'livingMats', 'foilCommander', 'blackBorders', 'seasonal'],
  comfort: ['textSize', 'contrast', 'cleanChat', 'choiceMarks', 'animations', 'calm', 'screenShake', 'tips'],
  sound: ['animations', 'calm', 'animSpeed', 'screenShake', 'restKeywords', 'priorityLight', 'sound', 'soundPack', 'volume', 'sfxVolume', 'uiVolume', 'voiceVolume', 'roomVolume', 'musicVolume', 'musicInLobby', 'roomSongs', 'priorityCue', 'notify', 'vibrate'],
}
function restore(id: (typeof IDS)[number]) {
  useSettings.getState().setUi(Object.fromEntries((RESETS[id] ?? []).map((k) => [k, DEFAULT_UI[k]])))
  if (id === 'game') void useStore.getState().applyEngineSettings({ ...DEFAULT_ENGINE, stops: useSettings.getState().engine.stops })
}

/** Every section one under the other, with only the rows whose text holds the words looked for. */
function Found({ find }: { find: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [none, setNone] = useState(false)
  // after every render: a row that changes its text (a volume, a note) is looked at again
  useLayoutEffect(() => {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean)
    let any = false
    for (const part of ref.current?.children ?? []) {
      let hit = false
      // a heading shows above the rows found under it, and its words count for them
      let head: HTMLElement | null = null
      for (const row of part.querySelectorAll<HTMLElement>('.settings-col > *')) {
        if (row.tagName === 'H4') {
          head = row
          head.hidden = true
          continue
        }
        const text = `${head?.textContent ?? ''} ${row.textContent ?? ''}`.toLowerCase()
        row.hidden = !words.every((w) => text.includes(w))
        hit ||= !row.hidden
        if (head && !row.hidden) head.hidden = false
      }
      ;(part as HTMLElement).hidden = !hit
      any ||= hit
    }
    setNone(!any)
  })
  return (
    <>
      <div ref={ref}>
        {TABS.filter((t) => (t.id in RESETS && t.id !== 'basics') || t.id === 'steps').map((t) => (
          <div key={t.id}>
            <h3 className="found-in">{t.name}</h3>
            <t.body />
          </div>
        ))}
      </div>
      {none && <p className="muted">No setting fits “{find}”.</p>}
    </>
  )
}

/** Settings as a page of the lobby: the sections down the side, the one picked beside them. The game keeps its dialog. */
export function SettingsPage({ onAccount }: { onAccount?: () => void }) {
  const [tab, setTab] = useKept<(typeof IDS)[number]>('settings.tab', 'basics')
  const shown = TABS.find((t) => t.id === tab) ?? TABS[0]
  const Body = shown.body
  const [find, setFind] = useState('')
  return (
    <div className="settings-page" data-testid="settings">
      <nav className="snav" aria-label="Settings sections">
        <input type="search" placeholder="Find a setting" aria-label="Find a setting" value={find} onChange={(e) => setFind(e.target.value)} />
        {TABS.map((t) => (
          <button key={t.id} className={t.id === tab && !find ? 'on' : ''} aria-current={t.id === tab && !find ? 'true' : undefined} onClick={() => viewSwap(() => (setFind(''), setTab(t.id)), isBack(IDS, tab, t.id))}>
            {t.id === tab && !find && <Pill name="pill-settings" />}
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
          <h2>{find ? 'Settings found' : shown.name}</h2>
          <span className="muted small-text">changes apply right away</span>
        </div>
        {find ? <Found find={find} /> : <Body onAccount={onAccount} />}
        {!find && shown.id in RESETS && (
          <button className="small" onClick={() => restore(shown.id)} data-testid="restore-section">
            Restore defaults
          </button>
        )}
      </section>
    </div>
  )
}
