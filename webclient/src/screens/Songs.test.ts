import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { FINALES, SONGS } from '../lib/sound/bard'
import { SongList } from './Songs'

test('the music page has every song of every room', () => {
  const page = renderToStaticMarkup(createElement(SongList, { base: 'https://songs.example' }))
  for (const t of [...Object.values(SONGS), ...Object.values(FINALES)].flat()) expect(page).toContain(`src="https://songs.example/${t.file.split('/').pop()}"`)
})
