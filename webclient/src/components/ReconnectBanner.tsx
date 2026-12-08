import { useEffect, useState } from 'react'
import { useStore } from '../state/store'
import { Spinner } from './Loading'

/** While the connection is down: which try it is, a countdown with Try now, and a veil so no click is lost on the way. */
export function ReconnectBanner() {
  const retry = useStore((s) => s.retry)
  const retryNow = useStore((s) => s.retryNow)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  const left = retry?.at ? Math.max(0, Math.ceil((retry.at - now) / 1000)) : 0
  const prompt = document.querySelector('.prompt')?.getBoundingClientRect()
  return (
    <>
      <div className="offline-lock" />
      {prompt && (
        <div className="offline-prompt" style={{ left: prompt.left, top: prompt.top, width: prompt.width, height: prompt.height }}>
          Your answer waits until the connection is back.
        </div>
      )}
      <div className="banner reconnect" role="status" data-testid="reconnect-banner">
        <Spinner />
        <span>
          <b>Connection lost, reconnecting…</b>{' '}
          {retry && (retry.offline ? 'Waiting for the network to come back' : left > 0 ? `Next try in ${left} s · attempt ${retry.attempt} of ${retry.of}` : `Attempt ${retry.attempt} of ${retry.of}`)}
        </span>
        {retry && !retry.offline && left > 0 && (
          <button className="small" onClick={retryNow}>
            Try now
          </button>
        )}
      </div>
    </>
  )
}
