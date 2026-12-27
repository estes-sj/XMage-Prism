import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { concede, skip } from './helpers'

// The offline demo is playable: a local stand-in answers the game's commands. Refreshing starts over.

async function open(page: Page, fixture: string, query = '?noprompt') {
  await page.goto(`/?${Date.now()}#/demo/${fixture}${query}`) // a new query, as a new address after the # alone loads nothing
  await expect(page.getByTestId('board')).toBeVisible()
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
}

const life = (page: Page, seat: 'mine' | 'theirs') => page.locator(`.seat.${seat} [data-testid=life]`)

test('the login page links to the demos', async ({ page }) => {
  await page.goto('/')
  const links = page.getByTestId('demo-links')
  await links.getByRole('link', { name: /sample board/ }).click()
  await expect(page.getByTestId('board')).toBeVisible()
  await expect(page.getByTestId('demo-note')).toContainText('Demo, offline')
})

test('play a land, cast a spell at the opponent, pass to resolve it', async ({ page }) => {
  await open(page, 'board')
  const handBefore = await page.locator('.hand .card-tile').count()

  // a land drop
  await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().click()
  await expect(page.locator('.hand .card-tile')).toHaveCount(handBefore - 1)
  await expect(page.getByTestId('log')).toContainText('You play')

  // a second land is refused: nothing is playable among the lands any more
  await expect(page.locator('.hand .card-tile.hl-playable[data-types~="Land"]')).toHaveCount(0)

  // Lightning Bolt asks for a target, the opponent's panel is highlighted
  // sent to the card itself: in an overlapping hand the row spreads under the pointer, and a click at a point chases it
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().dispatchEvent('click')
  await expect(page.getByTestId('prompt')).toContainText('Select target')
  await page.locator('.seat.theirs .player-panel.hl-target .pp-head').click()

  // it is on the stack, aimed at the opponent, with an arrow
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
  await expect(page.locator('.arrow.target')).toBeVisible()
  await expect(life(page, 'theirs')).toHaveText('20')

  await page.getByTestId('done').click()
  await expect(page.getByTestId('stack-item')).toHaveCount(0)
  await expect(life(page, 'theirs')).toHaveText('17')
  await expect(page.getByTestId('log')).toContainText('deals 3 damage')
})

test('Escape cancels a spell that is waiting for its target', async ({ page }) => {
  await open(page, 'board')
  const hand = await page.locator('.hand .card-tile').count()
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await expect(page.getByTestId('prompt')).toContainText('Select target')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('prompt')).toContainText('Play spells')
  await expect(page.locator('.hand .card-tile')).toHaveCount(hand)
})

test('a bolt kills a creature', async ({ page }) => {
  await open(page, 'board')
  const before = await page.locator('.seat.theirs .card-tile[data-types~="Creature"]').count()
  await page.locator('.hand .card-tile[data-name="Lightning Bolt"].hl-playable').first().click()
  await page.locator('.seat.theirs .card-tile[data-name="Grizzly Bears"].hl-target').first().click()
  await page.getByTestId('done').click()
  await expect(page.locator('.seat.theirs .card-tile[data-types~="Creature"]')).toHaveCount(before - 1)
})

test('skip to the next turn, then attack and see the block', async ({ page }) => {
  await open(page, 'board')
  // creatures from the seeded board are summoning sick, wait a turn
  await skip(page, /To your turn/)
  await expect(page.getByTestId('turn')).toContainText('Precombat Main')
  await expect(page.getByTestId('log')).toContainText('passes the turn')

  await page.getByTestId('done').click() // main 1 -> declare attackers
  await expect(page.getByTestId('prompt')).toContainText('Select attackers')
  const attacker = page.locator('.seat.mine .card-tile.hl-playable[data-types~="Creature"]').first()
  await attacker.click()
  await expect(page.locator('.card-tile.attacking')).toHaveCount(1)
  await page.getByTestId('done').click() // declare blockers: the opponent blocks
  await expect(page.getByTestId('log')).toContainText('blocks')
  await expect(page.locator('.arrow.block')).toBeVisible()
  await page.getByTestId('done').click() // combat damage
  await expect(page.getByTestId('log')).toContainText('deal damage to each other')
})

test('clicking an attacker again takes it out of the attack, and All attack sends everything', async ({ page }) => {
  await open(page, 'board')
  await skip(page, /To your turn/)
  await page.getByTestId('done').click()
  const creature = page.locator('.seat.mine .card-tile.hl-playable[data-types~="Creature"]').first()
  await creature.click()
  await expect(page.locator('.card-tile.attacking')).toHaveCount(1)
  await creature.click()
  await expect(page.locator('.card-tile.attacking')).toHaveCount(0)
  await page.getByRole('button', { name: 'All attack' }).click()
  expect(await page.locator('.card-tile.attacking').count()).toBeGreaterThan(1)
})

test('the zombie swarm: ordering the triggers fills the stack, resolving applies them', async ({ page }) => {
  await open(page, 'swarm', '')
  const dialog = page.getByTestId('card-list-dialog')
  await expect(dialog.locator('.ask-ctl .card-tile')).toHaveCount(2)
  await expect(page.getByTestId('stack-item')).toHaveCount(0)

  // pick one group's ability; the engine asks again with the rest
  await dialog.locator('.ask-ctl .card-tile').first().click()
  // the group that was picked from has one fewer, the other still has all of its abilities
  await expect.poll(async () => (await page.getByTestId('card-list-dialog').locator('.stack-count').allTextContents()).sort()).toEqual(['×39', '×40'])
  await expect(page.getByTestId('stack-item')).toHaveCount(1)

  // "always first" for the other kind takes all of those at once
  await dialog.locator('.ask-ctl .card-tile').first().click({ button: 'right' })
  await page.getByText('Always put abilities with this text first').click()
  await expect(page.getByTestId('stack-item')).not.toHaveCount(0)
})

test('resolving the whole swarm stack applies the triggers, and forty drains win the game', async ({ page }) => {
  await open(page, 'swarm', '')
  const dialog = page.getByTestId('card-list-dialog')
  // one kind first automatically; the forty left are identical, so they follow without the dialog
  await dialog.locator('.ask-ctl .card-tile').first().click({ button: 'right' })
  await page.getByText('Always put abilities with this text first').click()
  await expect(dialog).toBeHidden()
  await expect(page.getByTestId('stack-item')).toHaveCount(80, { timeout: 45_000 }) // Firefox and WebKit order the eighty slower
  expect(Number(await life(page, 'theirs').textContent())).toBe(20)

  await skip(page, /Skip stack/)
  // Ayara drains the opponent once for each of forty black creatures entering: 20 life is not enough
  await expect(page.getByTestId('game-over')).toContainText('You won', { timeout: 30_000 })
  await page.getByTestId('restart-demo').click()
  await expect(life(page, 'theirs')).toHaveText('20')
})

test('ordering an ability last asks for the rest again, and a choice puts one on the stack', async ({ page }) => {
  await open(page, 'swarm', '')
  const dialog = page.getByTestId('card-list-dialog')
  // only the +1/+1 counter ability for the first group, then the other group one at a time
  await dialog.locator('.ask-ctl .card-tile').first().click({ button: 'right' })
  await page.getByText('Always put abilities with this text last').click()
  await expect(dialog.locator('.ask-ctl .card-tile')).toHaveCount(2)
  const group = dialog.locator('.ask-ctl .card-tile').first()
  await group.click()
  await expect(page.getByTestId('stack-item')).toHaveCount(1)
})

test('conceding ends the demo and it can be played again', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await open(page, 'board')
  await concede(page)
  await expect(page.getByTestId('game-over')).toContainText('You lost')
  await page.getByTestId('restart-demo').click()
  await expect(page.getByTestId('game-over')).toBeHidden()
  await expect(life(page, 'mine')).toHaveText('20')
})

test('Restart puts everything back, and so does a refresh', async ({ page }) => {
  await open(page, 'board')
  const hand = await page.locator('.hand .card-tile').count()
  await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().click()
  await expect(page.locator('.hand .card-tile')).toHaveCount(hand - 1)
  await page.getByTestId('restart-demo-top').click()
  await expect(page.locator('.hand .card-tile')).toHaveCount(hand)

  await page.locator('.hand .card-tile.hl-playable[data-types~="Land"]').first().click()
  await expect(page.locator('.hand .card-tile')).toHaveCount(hand - 1)
  await page.reload()
  await expect(page.locator('.hand .card-tile')).toHaveCount(hand)
})

test('the demo says what it does not simulate', async ({ page }) => {
  await open(page, 'board')
  await expect(page.getByTestId('demo-note')).toContainText('not the real rules')
})

test('Back to the lobby leaves the finished demo, not a loading screen', async ({ page }) => {
  await open(page, 'board')
  await concede(page)
  await page.getByRole('button', { name: 'Look at the table' }).click()
  await page.getByTestId('leave-game').click()
  await expect(page.getByTestId('demo-links')).toBeVisible()
  await expect(page.getByTestId('loading')).toBeHidden()
})

test('on a phone your four zone counts share one line', async ({ page }) => {
  for (const [width, height] of [[844, 390], [667, 375], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await open(page, 'board')
    const chips = page.locator('.ph-me .pp-zones .chip')
    await expect(chips.first()).toBeVisible()
    // the counts of a long game
    const tops = await chips.evaluateAll((all) => {
      for (const c of all) c.lastChild!.textContent = '36'
      return all.slice(0, 4).map((c) => Math.round(c.getBoundingClientRect().top))
    })
    expect(new Set(tops).size, `${width}x${height}: ${tops}`).toBe(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
