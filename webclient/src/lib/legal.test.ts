import { beforeEach, expect, it, vi } from 'vitest'
import { LEGAL_CHANGE, legalNews, legalSeen } from './legal'

beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) })
})

it('tells who was here before the change, until they have seen it', () => {
  localStorage.setItem('xmage.username', 'ann')
  expect(legalNews()).toBe(true)
  expect(legalNews()).toBe(true)
  legalSeen()
  expect(legalNews()).toBe(false)
  // an older change was seen, this one not
  localStorage.setItem('xmage.legalSeen', '2025-01-01')
  expect(legalNews()).toBe(true)
})

it('does not tell a new player, also not after they signed in', () => {
  expect(legalNews()).toBe(false)
  localStorage.setItem('xmage.username', 'ann')
  expect(legalNews()).toBe(false)
  expect(localStorage.getItem('xmage.legalSeen')).toBe(LEGAL_CHANGE.id)
})
