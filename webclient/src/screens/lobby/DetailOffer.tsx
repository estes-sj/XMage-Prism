import { useEffect, useState } from 'react'
import { Modal } from '../../components/game/Modal'
import { setupDone } from '../../lib/accountSettings'
import { useAsk } from '../../lib/ask'
import { askAdvice } from '../../lib/detailAdvice'
import { answered } from '../../lib/prompts'
import { useSettings, type UiSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'

/** Who never decided about High detail: settings from before there was one have it off. Who asked for less motion is left alone. */
export const undecided = (ui: Pick<UiSettings, 'highDetail' | 'detailAsked' | 'animations' | 'calm'>) => !ui.highDetail && !ui.detailAsked && ui.animations && !ui.calm

/** Offers High detail once, in the lobby, where this device can draw it well. */
export function DetailOffer() {
  const open = useSettings((s) => undecided(s.ui))
  const setUi = useSettings((s) => s.setUi)
  // one question at a time, and the account's settings may still come
  const busy = useAsk((s) => !!s.open)
  const [suits, setSuits] = useState(false)
  useEffect(() => {
    if (!open || busy || !setupDone()) return
    let gone = false
    const timer = setTimeout(() => void askAdvice().then((a) => !gone && setSuits(a.high)), 1500)
    return () => {
      gone = true
      clearTimeout(timer)
    }
  }, [open, busy])
  if (!open || busy || !suits) return null
  // any answer sets detailAsked, see setUi
  const answer = (highDetail: boolean, word = highDetail ? 'yes' : 'no') => {
    answered('highDetail', word)
    setUi({ highDetail })
  }
  const example = () => {
    answer(true, 'example')
    useUi.setState({ setupAt: 'Graphics', setupOpen: true })
  }
  return (
    <Modal
      title="Switch to High detail?"
      onClose={() => answer(false, 'closed')}
      testId="detail-offer"
      className="ask"
      footer={
        <>
          <button onClick={() => answer(false)}>No</button>
          <button onClick={example}>See an example</button>
          <button className="primary" autoFocus onClick={() => answer(true)}>Yes</button>
        </>
      }
    >
      <img className="offer-art" src="/news/rooms.webp" alt="" />
      <p className="ask-text">Play in rooms with moving fire, water and light, with glowing spells and commander entrances. This device is fast enough for it. Your other settings stay as they are, and you can switch back at any time in Settings.</p>
    </Modal>
  )
}
