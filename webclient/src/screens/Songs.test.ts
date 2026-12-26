import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { SONGS, songUrl } from '../lib/sound/bard'
import Songs from './Songs'

test('the music page has every song of every room', () => {
  const page = renderToStaticMarkup(createElement(Songs))
  for (const t of Object.values(SONGS).flat()) expect(page).toContain(`src="${songUrl(t)}"`)
})
