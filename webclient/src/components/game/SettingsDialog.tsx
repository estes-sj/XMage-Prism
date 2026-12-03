import { useState } from 'react'
import { useUi } from '../../lib/useUi'
import { Modal } from './Modal'
import { BoardSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../settings/Sections'

type Tab = 'game' | 'steps' | 'board' | 'look' | 'sound'

const TABS: { id: Tab; name: string }[] = [
  { id: 'game', name: 'Game' },
  { id: 'steps', name: 'Steps' },
  { id: 'board', name: 'Board' },
  { id: 'look', name: 'Look' },
  { id: 'sound', name: 'Sound & motion' },
]

export function SettingsDialog() {
  const [tab, setTab] = useState<Tab>('game')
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
      {tab === 'game' && <GameSection />}
      {tab === 'steps' && <StepsSection />}
      {tab === 'board' && <BoardSection />}
      {tab === 'look' && <LookSection />}
      {tab === 'sound' && <MotionSoundSection />}
      <p className="muted settings-setup">
        <button className="link" onClick={() => { close(); useUi.getState().setSetupOpen(true) }} data-testid="review-setup">
          Review the first-time setup
        </button>
      </p>
    </Modal>
  )
}
