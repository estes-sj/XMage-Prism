import { useState } from 'react'
import { useUi } from '../../lib/useUi'
import { Modal } from './Modal'
import { BasicsSection, BoardSection, ComfortSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../settings/Sections'

type Tab = 'basics' | 'game' | 'steps' | 'board' | 'look' | 'sound' | 'comfort'

const TABS: { id: Tab; name: string }[] = [
  { id: 'basics', name: 'Basics' },
  { id: 'game', name: 'Game' },
  { id: 'steps', name: 'Steps' },
  { id: 'board', name: 'Board' },
  { id: 'look', name: 'Look' },
  { id: 'sound', name: 'Sound & motion' },
  { id: 'comfort', name: 'Comfort' },
]

let firstTab: Tab = 'basics'
/** opens Settings on one tab: the phase rail goes straight to Steps */
export function openSettingsAt(tab: Tab) {
  firstTab = tab
  useUi.getState().setSettingsOpen(true)
}

export function SettingsDialog() {
  const [tab, setTab] = useState<Tab>(() => {
    const t = firstTab
    firstTab = 'basics'
    return t
  })
  const close = () => useUi.getState().setSettingsOpen(false)
  return (
    <Modal title="Settings" wide onClose={close} testId="settings">
      <div className="tabs inline">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            {t.name}
          </button>
        ))}
      </div>
      {tab === 'basics' && <BasicsSection />}
      {tab === 'game' && <GameSection />}
      {tab === 'steps' && <StepsSection />}
      {tab === 'board' && <BoardSection />}
      {tab === 'look' && <LookSection />}
      {tab === 'sound' && <MotionSoundSection />}
      {tab === 'comfort' && <ComfortSection />}
      <p className="muted settings-setup">
        <button className="link" onClick={() => { close(); useUi.getState().setSetupOpen(true) }} data-testid="review-setup">
          Review the first-time setup
        </button>
      </p>
    </Modal>
  )
}
