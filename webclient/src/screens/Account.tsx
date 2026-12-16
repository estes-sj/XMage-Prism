import { useRef, useState } from 'react'
import { Modal } from '../components/game/Modal'
import { defaultGatewayUrl } from '../net/gateway'
import { useStore } from '../state/store'

/** Shown once after registering, resetting or changing a password. It stays until the player says it is saved. */
export function RecoveryCodeDialog({ code }: { code: string }) {
  const clear = useStore((s) => s.clearRecoveryCode)
  const username = useStore((s) => s.username)
  const [saved, setSaved] = useState(false)
  const [copy, setCopy] = useState<'' | 'done' | 'failed'>('')
  const codeRef = useRef<HTMLParagraphElement>(null)
  const copyCode = async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard')
      await navigator.clipboard.writeText(code)
      setCopy('done')
    } catch {
      setCopy('failed')
      // Select the code so it can be copied by hand.
      const el = codeRef.current
      const range = document.createRange()
      if (el) range.selectNodeContents(el)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
    }
  }
  const download = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`XMage recovery code for ${username}\n${code}\n`], { type: 'text/plain' }))
    link.download = `xmage-recovery-code-${username}.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }
  return (
    <Modal
      title="Your recovery code"
      testId="recovery-code"
      footer={
        <button className="primary" disabled={!saved} onClick={clear}>
          Done
        </button>
      }
    >
      <p>If you forget your password, this code lets you set a new one. It is shown only once. Keep it somewhere safe.</p>
      <p className="recovery-code" data-testid="recovery-code-value" ref={codeRef}>
        {code}
      </p>
      <div className="row">
        <button className="small" onClick={() => void copyCode()} data-testid="recovery-copy">
          {copy === 'done' ? <span className="done-mark">Copied</span> : 'Copy'}
        </button>
        <button className="small" onClick={download}>
          Download
        </button>
      </div>
      <p className={copy === 'failed' ? 'recovery-copy-status error' : 'recovery-copy-status'} role="status" data-testid="recovery-copy-status">
        {copy === 'failed' ? 'The browser would not copy. The code is selected: copy it by hand or use Download.' : ''}
      </p>
      <label className="row">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} data-testid="recovery-saved" /> I saved it
      </label>
    </Modal>
  )
}

/** The sign-in screen's "Forgot password?": the name, the recovery code and a new password. */
export function ForgotPassword({ onClose }: { onClose: () => void }) {
  const reset = useStore((s) => s.resetPassword)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Modal
      title="Forgot your password"
      onClose={onClose}
      testId="forgot-password"
      footer={
        <button
          className="primary"
          disabled={busy || name.length < 3 || code.trim().length < 8 || password.length < 8}
          onClick={async () => {
            setBusy(true)
            if (await reset(defaultGatewayUrl(), name, code, password)) onClose()
            setBusy(false)
          }}
        >
          Set the new password
        </button>
      }
    >
      <p className="muted">Enter the recovery code you were given when you registered.</p>
      <label>
        Username
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} />
      </label>
      <label>
        Recovery code
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" autoComplete="off" />
      </label>
      <label>
        New password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="at least 8 characters" />
      </label>
    </Modal>
  )
}

/** For a signed in registered player: change the password, or get a new recovery code. */
export function AccountDialog({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [password, setPassword] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const run = async (type: string, payload: Record<string, unknown>) => {
    setBusy(true)
    setProblem('')
    try {
      const { recoveryCode } = await rpc<{ recoveryCode: string }>(type, payload)
      useStore.setState({ recoveryCode })
      onClose()
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      title="Password and recovery code"
      onClose={onClose}
      testId="account"
      footer={
        <>
          <button disabled={busy || !password} onClick={() => void run('newRecoveryCode', { password })}>
            New recovery code
          </button>
          <button className="primary" disabled={busy || !password || next.length < 8} onClick={() => void run('changePassword', { password, newPassword: next })}>
            Change password
          </button>
        </>
      }
    >
      <label>
        Current password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </label>
      <label>
        New password
        <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" placeholder="at least 8 characters, only to change it" />
      </label>
      <p className="muted small-text">Changing the password, or asking for a new recovery code, makes the old code stop working.</p>
      {problem && (
        <div className="error" role="alert">
          {problem}
        </div>
      )}
    </Modal>
  )
}
