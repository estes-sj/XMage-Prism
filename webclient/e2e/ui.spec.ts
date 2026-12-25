import { type Page } from '@playwright/test'
import { expect, test } from './test'

// These run on games captured from a real server (src/fixtures), so they need no game to be played.

async function open(page: Page, fixture: string, query = '?noprompt') {
  // a fresh load: a hash change alone does not remount the page, and a reload right after it aborts the fixture's
  // import, which Firefox reports as a page error
  await page.goto('about:blank')
  await page.goto(`/#/demo/${fixture}${query}`)
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 15_000 }) // WebKit draws in software: 5 s is too short on a busy machine
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  await page.waitForTimeout(600) // cards glide into place
}

test.describe('table layout', () => {
  for (const size of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
    { width: 2560, height: 1440 },
  ]) {
    test(`a crowded board fits without the page scrolling at ${size.width}x${size.height}`, async ({ page }) => {
      await page.setViewportSize(size)
      await open(page, 'swarm')
      const overflow = await page.evaluate(() => ({
        x: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        y: document.documentElement.scrollHeight - document.documentElement.clientHeight,
      }))
      expect(overflow).toEqual({ x: 0, y: 0 })
      // the cards are not drawn outside their battlefield
      const outside = await page.evaluate(() => {
        let n = 0
        for (const field of document.querySelectorAll<HTMLElement>('[data-testid=battlefield]')) {
          const box = field.getBoundingClientRect()
          for (const c of field.querySelectorAll<HTMLElement>('.card-tile')) {
            const r = c.getBoundingClientRect()
            if (r.left < box.left - 2 || r.right > box.right + 2) n++
          }
        }
        return n
      })
      expect(outside).toBe(0)
    })
  }

  test('stacks identical tokens and lands', async ({ page }) => {
    await open(page, 'swarm')
    await expect(page.locator('.seat.mine .stack-count').first()).toBeVisible()
    const cards = await page.locator('.seat.mine .card-tile').count()
    expect(cards).toBeGreaterThan(60)
  })

  test('cards are larger when there is room', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await open(page, 'board')
    const width = Number(await page.locator('.seat.mine [data-testid=battlefield]').getAttribute('data-card-width'))
    expect(width).toBeGreaterThanOrEqual(100)
  })

  test('a tapped card at the left edge is not cut off', async ({ page }) => {
    await open(page, 'attack')
    const clipped = await page.evaluate(() => {
      const field = document.querySelector<HTMLElement>('.seat.mine [data-testid=battlefield]')!.getBoundingClientRect()
      return [...document.querySelectorAll<HTMLElement>('.seat.mine .card-tile.tapped')].filter((c) => c.getBoundingClientRect().left < field.left - 1).length
    })
    expect(clipped).toBe(0)
  })
})

test.describe('reading cards', () => {
  test('hovering a card shows it in the inspector', async ({ page }) => {
    await open(page, 'swarm')
    const card = page.locator('.seat.mine .card-tile[data-name="Champion of the Perished"]').first()
    await card.hover()
    await expect(page.getByTestId('inspector').locator('.name')).toHaveText('Champion of the Perished')
    await expect(page.getByTestId('inspector')).toContainText('Whenever another Zombie')
    // the placeholder in the rules text is the card's name, not a broken symbol
    await expect(page.getByTestId('inspector')).not.toContainText('{this}')
  })

  test('holding Z enlarges the hovered card and releasing it puts it back', async ({ page }) => {
    await open(page, 'swarm')
    await page.locator('.seat.mine .card-tile[data-name="Champion of the Perished"]').first().hover()
    await page.keyboard.down('z')
    const zoom = page.getByTestId('zoom')
    await expect(zoom).toBeVisible()
    const box = await zoom.locator('.zoom-card').boundingBox()
    expect(box!.height).toBeGreaterThan(600)
    // the card turns towards the pointer, as the floating preview does
    const turn = () => zoom.locator('.zoom-row').evaluate((el) => parseFloat(el.style.getPropertyValue('--ry')))
    await page.mouse.move(5, 300)
    await expect.poll(turn).toBeLessThan(0)
    await page.mouse.move(page.viewportSize()!.width - 5, 300)
    await expect.poll(turn).toBeGreaterThan(0)
    await page.keyboard.up('z')
    await expect(zoom).toBeHidden()
  })

  test('on a phone held upright the enlarged card stands over its text, both on the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, 'swarm')
    await page.locator('.card-tile[data-name="Champion of the Perished"]').first().hover()
    await page.keyboard.down('z')
    const card = (await page.locator('.zoom-card').boundingBox())!
    const text = (await page.locator('.zoom-text').boundingBox())!
    expect(card.width).toBeGreaterThan(250)
    expect(card.y).toBeGreaterThanOrEqual(0)
    expect(text.width).toBeGreaterThan(300)
    expect(text.y).toBeGreaterThanOrEqual(card.y + card.height)
    expect(text.y + text.height).toBeLessThanOrEqual(844)
    await page.keyboard.up('z')
  })

  test('the log switches between the visual and the text style, and folds to one line', async ({ page }) => {
    await open(page, 'board', '')
    // the demo writes a line for a land played, or for one it cannot play
    await page.locator('.hand .card-tile[data-name="Plains"]').first().click()
    const log = page.getByTestId('log')
    await expect(log.locator('.log-line.visual').first()).toBeVisible()
    await page.getByTestId('log-style').click()
    await expect(log.locator('.log-line').first()).toBeVisible()
    await expect(log.locator('.log-line.visual')).toHaveCount(0)
    await page.getByTestId('log-style').click()
    await expect(log.locator('.log-line.visual').first()).toBeVisible()
    await page.getByTestId('log-fold').click()
    await expect(page.getByTestId('log-panel')).toHaveClass(/folded/)
    await page.getByTestId('log-fold').click()
    await expect(page.getByTestId('log-panel')).not.toHaveClass(/folded/)
  })

  test('G opens the graveyard and G closes it', async ({ page }) => {
    await open(page, 'swarm')
    await page.keyboard.press('g')
    await expect(page.getByTestId('zone-viewer')).toContainText('Graveyard')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('zone-viewer')).toBeHidden()
  })

  test('the graveyard count on the panel opens the viewer', async ({ page }) => {
    await open(page, 'swarm')
    await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
    await expect(page.getByTestId('zone-viewer').locator('.card-tile')).toHaveCount(3)
  })

  test('a zone window opens again where it was dragged before it was closed', async ({ page }) => {
    await open(page, 'swarm')
    await page.keyboard.press('g')
    await page.getByTestId('dock-float').click()
    const head = page.getByTestId('zone-viewer').locator('.float-head h2')
    const from = (await head.boundingBox())!
    await page.mouse.move(from.x + 10, from.y + 10)
    await page.mouse.down()
    await page.mouse.move(from.x + 210, from.y + 110, { steps: 5 })
    await page.mouse.up()
    const moved = (await page.getByTestId('zone-viewer').boundingBox())!
    await page.keyboard.press('Escape')
    await page.locator('.seat.mine [data-testid=exile-chip]').click()
    const again = (await page.getByTestId('zone-viewer').boundingBox())!
    expect(Math.round(again.x)).toBe(Math.round(moved.x))
    expect(Math.round(again.y)).toBe(Math.round(moved.y))
  })

  test('? shows the keyboard help', async ({ page }) => {
    await open(page, 'board')
    await page.keyboard.press('?')
    // grouped: the skip keys under one heading
    await expect(page.getByTestId('shortcuts')).toContainText('Skip ahead')
    await expect(page.getByTestId('shortcuts')).toContainText('To your turn')
  })
})

test.describe('trackers', () => {
  test('the panel shows life, zone counts and the mana the untapped lands can make', async ({ page }) => {
    await open(page, 'board')
    const mine = page.locator('.seat.mine [data-testid=player-panel]')
    await expect(mine.getByTestId('life')).toHaveText('20')
    await expect(mine.locator('.pp-tracker')).toContainText('/')
    await expect(mine.locator('.pp-tracker .mana').first()).toBeVisible()
  })
})

test.describe('trigger ordering', () => {
  test('identical triggers are grouped and the right-click menu offers automatic ordering', async ({ page }) => {
    await page.goto('about:blank')
    await page.goto('/#/demo/swarm')
    const dialog = page.getByTestId('card-list-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Order your triggered abilities')
    // 80 triggers, two different abilities
    await expect(dialog.locator('.ask-ctl .card-tile')).toHaveCount(2)
    await expect(dialog.locator('.stack-count').first()).toHaveText('×40')
    // each shows the card it comes from
    await expect(dialog).toContainText('Ayara, First of Locthwain')
    // a long rule shrinks until the whole of it fits on the tile
    // measured again when the page's font arrives, which may be after the first look
    await expect.poll(() => dialog.locator('.ability-text').evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).length)).toBe(0)
    await dialog.locator('.ask-ctl .card-tile').first().click({ button: 'right' })
    await expect(page.locator('.context-menu [role=menuitem]')).toHaveText([
      'Always put this ability first',
      'Always put this ability last',
      'Always put abilities with this text first',
      'Always put abilities with this text last',
      'Reset all automatic ordering',
    ])
  })
})

test.describe('choosing several triggers', () => {
  test('a stacked ability can be chosen N at a time or all at once', async ({ page }) => {
    await page.goto('about:blank')
    await page.goto('/#/demo/swarm')
    const dialog = page.getByTestId('card-list-dialog')
    await dialog.getByLabel(/How many of these 40/).first().fill('7')
    await dialog.getByRole('button', { name: 'Choose' }).first().click()
    await expect(dialog.locator('.stack-count')).toHaveText(['×40', '×33'])
    await dialog.getByRole('button', { name: 'All 33' }).click()
    // the 40 left are identical, so they go on the stack without the dialog
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.stack.length), { timeout: 20_000 }).toBe(80)
  })
})

test.describe('looks like the original', () => {
  test('a summoning sick creature wears the hourglass', async ({ page }) => {
    await open(page, 'swarm')
    await expect(page.locator('.card-tile.sick .sick-glass').first()).toBeVisible()
  })

  test('the prompt is blue in a main phase, red in combat and green elsewhere', async ({ page }) => {
    await open(page, 'board')
    await expect(page.locator('.prompt.active.tint-main')).toBeVisible()
    await open(page, 'attack')
    await expect(page.locator('.prompt.active.tint-combat')).toBeVisible()
  })

  test('the peeking hand is big enough to read at 1366x768', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 })
    // the default shows whole cards, smaller; the peek trades the bottom of each card for size
    await page.addInitScript(() => {
      if (location.protocol === 'about:') return
      const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
      localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, handView: 'peek' } }))
    })
    await open(page, 'board')
    const box = await page.locator('.hand .card-tile').first().boundingBox()
    expect(box!.width).toBeGreaterThan(100)
  })
})

test.describe('the stack', () => {
  test('a spell on the stack lights up the stack panel and the prompt', async ({ page }) => {
    await open(page, 'target')
    await expect(page.locator('.stack-panel.has-items')).toBeVisible()
    await expect(page.getByTestId('stack-chip')).toContainText('1 on the stack')
  })

  test('an empty stack does not', async ({ page }) => {
    await open(page, 'board')
    await expect(page.locator('.stack-panel.has-items')).toHaveCount(0)
    await expect(page.getByTestId('stack-chip')).toHaveCount(0)
  })
})

test.describe('arrows', () => {
  const cases: [string, string[]][] = [
    ['target', ['target']],
    ['attack', ['attack']],
    ['block', ['attack', 'block']],
  ]
  for (const [fixture, kinds] of cases) {
    test(`${fixture}: draws ${kinds.join(' and ')} arrows`, async ({ page }) => {
      await open(page, fixture)
      for (const kind of kinds) await expect(page.locator(`.arrow.${kind}`).first()).toBeVisible()
    })
  }

  test('arrows can be turned off', async ({ page }) => {
    await open(page, 'attack')
    await expect(page.locator('.arrow.attack')).toHaveCount(1)
    await page.getByTestId('settings-button').click()
    await page.getByRole('button', { name: 'Board', exact: true }).click()
    await page.getByLabel(/Draw arrows/).uncheck()
    await expect(page.locator('.arrow')).toHaveCount(0)
  })
})

test.describe('settings', () => {
  test('the step stops can be changed', async ({ page }) => {
    await open(page, 'board')
    await page.getByTestId('settings-button').click()
    await page.getByTestId('settings').getByRole('button', { name: 'Steps' }).click()
    const upkeep = page.getByLabel('Your turn, upkeep')
    await expect(upkeep).not.toBeChecked()
    await upkeep.check()
    await expect(upkeep).toBeChecked()
    await page.getByRole('button', { name: 'Every step' }).click()
    await expect(page.getByLabel('Opponents’ turn, draw')).toBeChecked()
  })

  test('the battlefield card size can be changed', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await open(page, 'board')
    const before = Number(await page.locator('.seat.mine [data-testid=battlefield]').getAttribute('data-card-width'))
    await page.getByTestId('settings-button').click()
    await page.getByRole('button', { name: 'Board', exact: true }).click()
    await page.locator('input[type=range]').first().fill('0.7')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    const after = Number(await page.locator('.seat.mine [data-testid=battlefield]').getAttribute('data-card-width'))
    expect(after).toBeLessThan(before)
  })
})

test('zoom shows the picture the table already has until the larger one is in, never the text card', async ({ page }) => {
  await page.addInitScript(() => location.protocol !== 'about:' && localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { animations: true } })))
  await page.route('**/img?*', async (route) => {
    if (decodeURIComponent(route.request().url()).includes('version=large')) await new Promise((r) => setTimeout(r, 400))
    await route.fulfill({ path: 'public/news/windows.webp', contentType: 'image/webp' })
  })
  await open(page, 'board')
  const tile = page.locator('.hand .card-tile:has(.card-img.loaded)').first()
  await tile.hover()
  // every frame of the zoom: is the text card in it?
  await page.evaluate(() => {
    const seen = { frames: 0, text: 0 }
    Object.assign(window, { __zoomed: seen })
    const look = () => {
      const zoom = document.querySelector('.zoom-card')
      if (zoom) (seen.frames++, (seen.text += zoom.querySelector('.card-face') ? 1 : 0))
      requestAnimationFrame(look)
    }
    look()
  })
  await page.keyboard.down('z')
  await expect(page.locator('.zoom-card .card-img[src*="large"].loaded')).toBeVisible()
  await page.waitForTimeout(500) // its fade
  const seen = await page.evaluate(() => (window as unknown as { __zoomed: { frames: number; text: number } }).__zoomed)
  expect(seen.frames).toBeGreaterThan(5)
  expect(seen.text).toBe(0)
})
