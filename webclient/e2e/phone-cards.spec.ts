import { expect, test, type Page } from '@playwright/test'

// Cards on a phone held sideways, on the demo board: what stands on a small tile never lies over something else on it,
// and a held card stays open, so that its text can be read to the end.
test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })

type Chip = [name: string, count: number]

/** The demo board with creatures of these numbers and counters on your side. */
async function board(page: Page, creatures: { name: string; pt: [number, number]; counters?: Chip[]; copies?: number; copy?: boolean; tapped?: boolean; rules?: string[] }[]) {
  await page.goto('/#/demo/board?noprompt')
  await page.locator('.battlefield.mine [data-card-id]').first().waitFor()
  await page.evaluate((creatures) => {
    const store = (globalThis as unknown as { __xmageStore: { setState: (f: (s: any) => any) => void } }).__xmageStore
    store.setState((s) => {
      const players = s.game.state.players.map((p: any) => {
        if (!p.you) return p
        const bear = p.battlefield[0]
        const made = creatures.flatMap((c, i) =>
          Array.from({ length: c.copies ?? 1 }, (_, k) => ({
            ...bear,
            id: `00000000-0000-0000-0000-0000000${i}00${k}0`,
            name: c.name,
            token: (c.copies ?? 1) > 1,
            power: `${c.pt[0]}`,
            toughness: `${c.pt[1]}`,
            rules: c.rules ?? [],
            counters: (c.counters ?? []).map(([name, count]) => ({ name, count })),
            permanent: { ...bear.permanent, printedPower: '0', printedToughness: '1', copy: !!c.copy, tapped: !!c.tapped, summoningSick: !c.tapped },
          })),
        )
        return { ...p, battlefield: [...made, ...p.battlefield.filter((c: any) => c.types.includes('Land') || c.name === 'Sol Ring')] }
      })
      return { game: { ...s.game, state: { ...s.game.state, players } } }
    })
  }, creatures)
}

const LONG = Array.from({ length: 9 }, (_, i) => `At the beginning of combat on your turn, create ${i + 2} tokens that are copies of another target creature you control.`)

/** A finger: each call puts it down, moves it, or lifts it (no place). */
async function finger(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  return (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] })
}

test('counters, power and toughness, and the number of a pile keep clear of each other', async ({ page }) => {
  await board(page, [
    { name: 'Supplement Node', pt: [10, 10], counters: [['+1/+1', 6]], tapped: true },
    { name: 'The Borg Queen', pt: [12, 19], counters: [['+1/+1', 13]] },
    { name: 'Copied Supplement Node', pt: [3, 4], counters: [['+1/+1', 3]], copies: 2, copy: true },
    { name: 'Withered Wretch', pt: [1, 1], counters: [['-1/-1', 2], ['charge', 4]] },
    { name: 'Extraction Integrant', pt: [3, 3] },
    { name: 'Rionya, Fire Dancer', pt: [4, 5], counters: [['+1/+1', 1]] },
    { name: 'Saproling Migration Token', pt: [1, 1], copies: 5 },
  ])
  const tiles = page.locator('.battlefield.mine .card-tile.compact:has(.pt-box)')
  await expect(tiles).toHaveCount(12)
  await expect(page.locator('.battlefield.mine .counter-short').first()).toHaveText('+6')
  await page.waitForTimeout(600)
  const over = await tiles.evaluateAll((all) =>
    all.flatMap((tile) => {
      // the turn of a tapped card would widen its boxes
      ;(tile as HTMLElement).style.rotate = '0deg'
      // a name's box has padding for its shade: only its letters count
      const words = (e: Element) => {
        const text = document.createRange()
        text.selectNodeContents(e)
        const r = (e.matches('.tile-name') ? text : e).getBoundingClientRect()
        // what is cut off after the last line, or past the end of a single one, is not seen
        return e.matches('.tile-name') ? new DOMRect(r.x, r.y, Math.min(r.width, e.clientWidth), Math.min(r.height, 2 * parseFloat(getComputedStyle(e).lineHeight))) : r
      }
      const parts = ['.pt-box', '.counter-stack', '.stack-count', '.corner-badges > *', '.sick-glass svg', '.tile-name'].flatMap((q) => [...tile.querySelectorAll(q)].map((e) => ({ q, r: words(e) })))
      return parts.flatMap((a, i) => parts.slice(i + 1).filter((b) => a.r.left < b.r.right - 0.5 && b.r.left < a.r.right - 0.5 && a.r.top < b.r.bottom - 0.5 && b.r.top < a.r.bottom - 0.5).map((b) => `${(tile as HTMLElement).dataset.name}: ${a.q} ${b.q}`))
    }),
  )
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/tiles.png` })
  expect(over).toEqual([])
})

test('a held card stays open, its text scrolls, and a tap puts it away without using the card', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'fingers that slide are sent through Chromium')
  await board(page, [{ name: 'Rionya, Fire Dancer', pt: [9, 10], counters: [['+1/+1', 6]], rules: LONG }])
  const box = (await page.locator('.battlefield.mine [data-name^="Rionya"]').boundingBox())!
  const at = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) }
  const touch = await finger(page)
  await touch('touchStart', at)
  await expect(page.getByTestId('zoom')).toBeVisible()
  await touch('touchEnd')
  await page.waitForTimeout(300)
  await expect(page.getByTestId('zoom')).toBeVisible()
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/zoom.png` })
  // what it is now stands in view, above the long rules
  await expect(page.locator('.zoom-text .meta-chip.strong')).toBeInViewport()

  const text = page.locator('.zoom-text')
  const t = (await text.boundingBox())!
  const x = Math.round(t.x + t.width / 2)
  await touch('touchStart', { x, y: 320 })
  for (let y = 300; y >= 60; y -= 20) await touch('touchMove', { x, y })
  await touch('touchEnd')
  await expect.poll(() => text.evaluate((e) => e.scrollTop)).toBeGreaterThan(80)
  await expect(page.getByTestId('zoom')).toBeVisible()

  await page.touchscreen.tap(at.x, at.y)
  await expect(page.getByTestId('zoom')).toHaveCount(0)
})
