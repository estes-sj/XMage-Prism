import { afterEach, expect, it, vi } from 'vitest'
import { keptList } from './kept'

const read = (raw: string | null) => {
  vi.stubGlobal('localStorage', { getItem: () => raw })
  return keptList<{ name: string }>('k', (e) => typeof e.name === 'string')
}
afterEach(() => vi.unstubAllGlobals())

it('keeps the good entries and passes over the rest', () => {
  expect(read('[{"name":"a"},null,5,{"other":1},{"name":"b"}]')).toEqual([{ name: 'a' }, { name: 'b' }])
  for (const raw of [null, 'null', '5', '{"a":null}', '[{"na']) expect(read(raw)).toEqual([])
})
