import { beforeEach, expect, test, vi } from 'vitest'

const kept = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) })
beforeEach(() => vi.resetModules())

test('a mute from the chat command outlasts the visit, and unignore ends it', async () => {
  const first = await import('./reactions')
  expect(first.muteCommand('hello \\ignore bob')).toBeNull()
  expect(first.muteCommand('\\ignore')).toBe('You have muted nobody')
  expect(first.muteCommand('\\unignore bob')).toBe('You have muted nobody')
  expect(first.muteCommand('\\ignore bob')).toBe('Muted: bob')
  expect(first.muteCommand('/IGNORE bob')).toBe('Muted: bob')

  vi.resetModules()
  const next = await import('./reactions')
  expect(next.useMuted.getState().names).toEqual(['bob'])
  expect(next.muteCommand('/unignore bob')).toBe('You have muted nobody')
})
