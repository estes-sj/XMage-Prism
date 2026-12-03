import { useState, type ReactNode } from 'react'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { AVATAR_IDS } from '../../lib/looks'
import { Modal } from '../game/Modal'
import { BoardSection, GameSection, LookSection, MotionSoundSection, StepsSection } from '../settings/Sections'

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

const STEPS: { name: string; body: (name: string) => ReactNode }[] = [
  { name: 'Welcome', body: (name) => <p>Welcome, <b>{name}</b>. A few choices make the table yours. Every one of them is in Settings later.</p> },
  { name: 'Look', body: () => <LookSection /> },
  { name: 'Board', body: () => <BoardSection /> },
  { name: 'Sound & motion', body: () => <MotionSoundSection /> },
  { name: 'Helpers', body: () => <><GameSection /><StepsSection /></> },
  { name: 'Done', body: () => <p>That is all. Open Settings from the top bar to change anything, or review this setup from there.</p> },
]

/** The first-time setup: the Settings parts as steps. Skip keeps the defaults and picks a random avatar. */
export function FirstSetup() {
  const [step, setStep] = useState(0)
  const name = useStore((s) => s.username)
  const last = step === STEPS.length - 1
  const skip = () => {
    const ui = useSettings.getState()
    if (ui.ui.avatar === '') ui.setUi({ avatar: AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)] })
    markDone()
  }
  return (
    <Modal
      title="First-time setup"
      wide
      testId="first-setup"
      footer={
        <>
          <button onClick={skip} data-testid="setup-skip">Skip</button>
          <span className="spacer" />
          {step > 0 && <button onClick={() => setStep(step - 1)}>Back</button>}
          {!last && <button onClick={markDone}>Save &amp; exit</button>}
          <button className="primary" onClick={last ? markDone : () => setStep(step + 1)} data-testid="setup-next">
            {last ? 'Finish' : 'Next'}
          </button>
        </>
      }
    >
      <ol className="chips setup-rail" aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <li key={s.name} className={`chip ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`} aria-current={i === step ? 'step' : undefined}>
            {i + 1}. {s.name}
          </li>
        ))}
      </ol>
      {STEPS[step].body(name)}
    </Modal>
  )
}
