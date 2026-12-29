import { expect, test, vi } from 'vitest'

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined })
const { undecided } = await import('./DetailOffer')
const { DEFAULT_UI, useSettings } = await import('../../lib/useSettings')

test('High detail is offered until something was chosen, and not to who wants less motion', () => {
  expect(undecided(DEFAULT_UI)).toBe(true)
  expect(undecided({ ...DEFAULT_UI, calm: true })).toBe(false)
  expect(undecided({ ...DEFAULT_UI, animations: false })).toBe(false)
  const { setUi } = useSettings.getState()
  setUi({ theme: 'island' })
  expect(undecided(useSettings.getState().ui)).toBe(true)
  setUi({ highDetail: false })
  expect(undecided(useSettings.getState().ui)).toBe(false)
})
