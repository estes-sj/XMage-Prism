import { expect, test } from './test'

// every opponent's untapped and total lands stand whole in their panel, in a duel and in pods, in every layout and size
const CASES = [
  ...['compact', 'grid', 'table', 'focus', 'arena'].flatMap((layout) => [2, 4, 6].flatMap((players) => [[1920, 1080], [1360, 768]].map((size) => ({ layout, players, size })))),
  ...[2, 4].flatMap((players) => [[844, 390], [667, 375], [390, 844]].map((size) => ({ layout: 'compact', players, size }))),
]
for (const { layout, players, size } of CASES) {
  test(`land counts: ${layout}, ${players} players, ${size.join('x')}`, async ({ page }) => {
    await page.setViewportSize({ width: size[0], height: size[1] })
    await page.addInitScript((boardLayout) => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { boardLayout } })), layout)
    await page.goto(`/?${Date.now()}#/demo/board?noprompt&players=${players}`) // a new query, as a new address after the # alone loads nothing
    await expect(page.getByTestId('board')).toBeVisible()
    // a long game: twelve lands, ten of them untapped
    await page.evaluate(() => {
      const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
      const game = store.getState().game
      const land = game.state.players.flatMap((p: any) => p.battlefield).find((c: any) => c.types.includes('Land'))
      const lands = (id: string) => Array.from({ length: 12 }, (_, i) => ({ ...land, id: `${id}-l${i}`, permanent: { ...land.permanent, tapped: i < 2 } }))
      store.setState({ game: { ...game, state: { ...game.state, players: game.state.players.map((p: any) => ({ ...p, battlefield: [...p.battlefield.filter((c: any) => !c.types.includes('Land')), ...lands(p.id)] })) } } })
    })
    const chips = page.getByTestId('land-chip')
    await expect(chips).toHaveCount(players - 1)
    const bad = await chips.evaluateAll((all) =>
      all.flatMap((chip) => {
        const box = chip.closest('.player-panel')!.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(chip)
        const text = range.getBoundingClientRect()
        const next = [...chip.parentElement!.children].filter((c) => c !== chip).map((c) => c.getBoundingClientRect())
        return [
          ...(chip.textContent!.trim() === '10/12' ? [] : [`reads ${chip.textContent}`]),
          ...(text.width < 10 || text.left < box.left - 1 || text.right > box.right + 1 || text.right > innerWidth || text.bottom > Math.max(box.bottom, chip.parentElement!.getBoundingClientRect().bottom) + 1 ? [`cut: ${Math.round(text.right - box.right)} right, ${Math.round(text.bottom - box.bottom)} below`] : []),
          ...(next.some((n) => n.width && n.right > text.left + 1 && n.left < text.right - 1 && n.bottom > text.top + 2 && n.top < text.bottom - 2) ? ['over the next count'] : []),
        ]
      }),
    )
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${layout}-${players}-${size[0]}.png` })
    expect(bad).toEqual([])
    // the names in the Compact layout's tabs stand inside its bar
    const under = await page.locator('.ph-opps .pp-name:visible').evaluateAll((all) => all.map((n) => Math.round(n.getBoundingClientRect().bottom - n.closest('.ph-top')!.getBoundingClientRect().bottom)).filter((d) => d > 0))
    expect(under).toEqual([])
  })
}
