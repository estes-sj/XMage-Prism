import { useRef, useState } from 'react'
import { Modal } from '../components/game/Modal'
import { defaultGatewayUrl } from '../net/gateway'
import { useDecks } from '../lib/savedDecks'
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
  const change = useStore((s) => s.changePassword)
  const signOutElsewhere = useStore((s) => s.signOutElsewhere)
  const [elsewhere, setElsewhere] = useState(false)
  const [password, setPassword] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const run = async (what: () => Promise<unknown>) => {
    setBusy(true)
    setProblem('')
    try {
      await what()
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
          <button disabled={busy || !password} onClick={() => void run(async () => (useStore.setState({ recoveryCode: (await rpc<{ recoveryCode: string }>('newRecoveryCode', { password })).recoveryCode }), onClose()))}>
            New recovery code
          </button>
          <button className="primary" disabled={busy || !password || next.length < 8} onClick={() => void run(async () => (await change(password, next), onClose()))}>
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
      <p className="muted small-text">Changing the password, or asking for a new recovery code, makes the old code stop working. A new password also signs you out in every other browser.</p>
      <div className="row wrap">
        <button className="small" disabled={busy || elsewhere} onClick={() => void run(async () => (await signOutElsewhere(), setElsewhere(true)))}>
          Sign out everywhere else
        </button>
        <span className="muted small-text" role="status">
          {elsewhere ? 'Done: only this browser is signed in.' : 'For a lost phone or a shared computer.'}
        </span>
      </div>
      {problem && (
        <div className="error" role="alert">
          {problem}
        </div>
      )}
    </Modal>
  )
}

/** For a registered player who wants to go: the password once more, then the account and all that is kept under it is gone. */
export function DeleteAccountDialog({ onClose }: { onClose: () => void }) {
  const username = useStore((s) => s.username)
  const remove = useStore((s) => s.deleteAccount)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  return (
    <Modal title="Delete your account" onClose={onClose} testId="delete-account">
      <form
        className="col"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setProblem('')
          try {
            await remove(password) // signs out, which takes this dialog away
          } catch (e) {
            setProblem(e instanceof Error ? e.message : String(e))
            setBusy(false)
          }
        }}
      >
        <p>
          This deletes <b>{username}</b> from the server with its decks, settings, friends, game record, token pictures and feedback. It cannot be undone, and anyone can take the name afterwards. What is kept in this browser stays.
        </p>
        <p className="muted small-text">
          Want to keep something? Use Download my data first. What stays behind for a while is on the <a href="#/privacy">Privacy page</a>.
        </p>
        <input type="text" value={username} autoComplete="username" readOnly hidden />
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus />
        </label>
        {problem && (
          <div className="error" role="alert">
            {problem}
          </div>
        )}
        <button className="danger" disabled={busy || !password}>
          Delete my account
        </button>
      </form>
    </Modal>
  )
}

/** For a signed in guest: the name becomes an account, and the decks of this browser come along. */
export function CreateAccountDialog({ onClose }: { onClose: () => void }) {
  const username = useStore((s) => s.username)
  const create = useStore((s) => s.createAccount)
  const [password, setPassword] = useState('')
  const [stay, setStay] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  return (
    <Modal title="Create an account" onClose={onClose} testId="create-account">
      <form
        className="col"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setProblem('')
          try {
            await create(password, stay)
            onClose()
            const decks = useDecks.getState()
            await decks.refresh().then(decks.upload).catch(() => undefined) // the Decks page offers what is left
          } catch (e) {
            setProblem(e instanceof Error ? e.message : String(e))
            setBusy(false)
          }
        }}
      >
        <p>
          Keeps the name <b>{username}</b> for you, with your decks, friends and record on the server. All it needs is a password.
        </p>
        {/* for password managers */}
        <input type="text" value={username} autoComplete="username" readOnly hidden />
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="at least 8 characters" autoFocus />
        </label>
        <label className="row check">
          <input type="checkbox" checked={stay} onChange={(e) => setStay(e.target.checked)} /> Stay signed in on this device
        </label>
        {problem && (
          <div className="error" role="alert">
            {problem}
          </div>
        )}
        <button className="primary" disabled={busy || password.length < 8}>
          Create account
        </button>
      </form>
    </Modal>
  )
}
