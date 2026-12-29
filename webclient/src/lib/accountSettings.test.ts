import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Saved } from './accountSettings'

/** A browser: its storage stays between visits, the page itself is loaded anew each time. */
const store = new Map<string, string>()
let server: Saved | null = null

async function visit() {
  vi.resetModules()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
  const page = await import('./accountSettings')
  const { useSettings } = await import('./useSettings')
  const { useAsk } = await import('./ask')
  const skips = vi.fn()
  const save = vi.fn(async (changes: Saved) => {
    const next: Saved = { ...server }
    for (const [part, values] of Object.entries(changes) as [keyof Saved, Record<string, unknown>][]) next[part] = { ...next[part], ...values }
    server = JSON.parse(JSON.stringify(next)) as Saved
  })
  const signIn = async (name = 'ann') => {
    page.openAccount({ name, save, skips }, server && (JSON.parse(JSON.stringify(server)) as Saved))
    await vi.waitFor(() => undefined)
  }
  const ui = () => useSettings.getState().ui
  return { ...page, useSettings, useAsk, skips, save, signIn, ui, set: useSettings.getState().setUi }
}
const otherBrowser = () => store.clear()

beforeEach(() => {
  store.clear()
  server = null
})

describe('settings in the account', () => {
  it('moves the browser’s settings into an account that has none, and a new browser gets them without the setup', async () => {
    const a = await visit()
    a.set({ theme: 'island', notify: true, handScale: 1.5 })
    a.finishSetup()
    await a.signIn()
    expect(server!.ui!.theme).toBe('island')
    expect(server!.mouse!.handScale).toBe(1.5)
    expect(JSON.stringify(server)).not.toContain('notify')

    otherBrowser()
    const b = await visit()
    expect(b.setupDone()).toBe(false)
    await b.signIn()
    expect(b.setupDone()).toBe(true)
    expect(b.ui()).toMatchObject({ theme: 'island', handScale: 1.5, notify: false })
    expect(b.save).not.toHaveBeenCalled()
  })

  it('keeps an empty browser’s defaults out of the account until its setup is done', async () => {
    const a = await visit()
    await a.signIn()
    a.set({ theme: 'carbon' })
    await a.saveNow()
    expect(server).toBeNull()
    a.finishSetup()
    await a.saveNow()
    expect(server!.ui!.theme).toBe('carbon')
  })

  it('asks before a browser with its own settings takes other ones, and does what was chosen', async () => {
    for (const [answer, theme] of [['here', 'coffee'], ['account', 'island'], [null, 'coffee']] as const) {
      store.clear()
      server = { ui: { theme: 'island', calm: true } }
      const a = await visit()
      a.set({ theme: 'coffee' })
      a.finishSetup()
      await a.signIn()
      expect(a.save).not.toHaveBeenCalled()
      a.useAsk.getState().open!.done(answer && { value: answer, text: '' })
      await a.saveNow()
      await vi.waitFor(() => expect(a.ui().theme).toBe(theme))
      expect(server!.ui!.theme).toBe(answer === 'here' ? 'coffee' : 'island')
      // asked once, and again only when it was closed without an answer
      const again = await visit()
      await again.signIn()
      expect(!!again.useAsk.getState().open).toBe(answer === null)
    }
  })

  it('sends only what changed, so two open browsers keep each other’s changes', async () => {
    const a = await visit()
    a.finishSetup()
    await a.signIn()
    server!.ui!.theme = 'island' // from the other browser
    a.set({ calm: true })
    await a.saveNow()
    expect(a.save).toHaveBeenLastCalledWith({ ui: { calm: true } })
    expect(server!.ui).toMatchObject({ theme: 'island', calm: true })
  })

  it('keeps a change made without a connection, and takes the rest from the account', async () => {
    const a = await visit()
    a.finishSetup()
    await a.signIn()
    a.save.mockRejectedValueOnce(new Error('closed'))
    a.set({ calm: true })
    await a.saveNow()
    server!.ui!.theme = 'island'
    const again = await visit()
    await again.signIn()
    expect(again.ui()).toMatchObject({ theme: 'island', calm: true })
    await vi.waitFor(() => expect(server!.ui!.calm).toBe(true))
  })

  it('gives another account on the same browser its own settings back, without a question', async () => {
    const a = await visit()
    a.set({ theme: 'coffee' })
    a.finishSetup()
    await a.signIn('ann')
    a.closeAccount()
    a.set({ theme: 'carbon' })
    await a.saveNow()
    expect(server!.ui!.theme).toBe('coffee')
    server = { ui: { theme: 'island' } }
    await a.signIn('bob')
    expect(a.useAsk.getState().open).toBeNull()
    expect(a.ui().theme).toBe('island')
  })

  it('asks a new account whether it wants the settings of this browser or its own', async () => {
    for (const [answer, theme, done] of [['keep', 'coffee', true], [null, 'coffee', true], ['fresh', 'gold', false]] as const) {
      store.clear()
      server = null
      const a = await visit()
      a.set({ theme: 'coffee' })
      a.finishSetup()
      await a.signIn()
      const asked = a.askNewAccount()
      a.useAsk.getState().open!.done(answer && { value: answer, text: '' })
      await asked
      expect(a.ui().theme).toBe(theme)
      expect(a.setupDone()).toBe(done)
      // the account follows once the setup is over
      a.finishSetup()
      await a.saveNow()
      expect(server!.ui!.theme).toBe(theme)
    }
    // a browser that never had a setup opens it anyway
    store.clear()
    server = null
    const b = await visit()
    await b.signIn()
    await b.askNewAccount()
    expect(b.useAsk.getState().open).toBeNull()
  })

  it('passes the account’s skips on to the server, and leaves out what this page does not know', async () => {
    server = { ui: { theme: 5, gone: true, foils: {} }, engine: { passAfterCast: false } }
    const a = await visit()
    await a.signIn()
    expect(a.ui()).toMatchObject({ theme: 'gold', foils: [] })
    expect(a.ui()).not.toHaveProperty('gone')
    expect(a.skips).toHaveBeenCalledWith(expect.objectContaining({ passAfterCast: false, autoPayMana: true }))
  })
})
