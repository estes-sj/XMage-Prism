import { expect, test } from './test'

// a looked-at card stays in its window after the engine cleared it from the game state: it must still open large
test('a card in a looked-at window shows large on hover and with Z', async ({ page }) => {
  await page.goto('/#/demo/board')
  await page.reload()
  await expect(page.getByTestId('board')).toBeVisible()
  await page.evaluate(() => {
    const store = (window as unknown as { __xmageStore: { getState: () => any; setState: (s: object) => void } }).__xmageStore
    const game = store.getState().game
    const card = { ...game.state.hand[0], id: 'looked-1' }
    store.setState({ game: { ...game, shown: { revealed: [], lookedAt: [{ name: 'Top card', cards: [card] }] } } })
  })
  const tile = page.getByTestId('info-window').locator('[data-card-id=looked-1]')
  await tile.hover()
  await expect(page.getByTestId('inspector')).toBeVisible()
  await page.keyboard.down('z')
  await expect(page.getByTestId('zoom')).toBeVisible()
  await page.keyboard.up('z')
  // folded to its title and back, without closing it
  const win = page.getByTestId('info-window')
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fold-open.png` })
  await win.getByRole('button', { name: 'Fold to the title' }).click()
  await expect(tile).toBeHidden()
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fold-shut.png` })
  await win.getByRole('button', { name: 'Unfold' }).click()
  await expect(tile).toBeVisible()
})
