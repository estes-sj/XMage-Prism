import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheat, cheatsEnabled, snapshot, storeCall } from './cheats'
import { login, uniqueName } from './helpers'

// Two people, so the blocks are clicked in the browser: A attacks with a hasty Lightning Elemental, B blocks it with
// both its Grizzly Bears, and A orders the blockers for combat damage. Seeded from the [combat] group of
// docker/dev/init.txt.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')
test.describe.configure({ timeout: 300_000 })

/** Answers the opening prompts and passes priority for one page until `stop` says so. */
async function passUntil(page: Page, stop: () => Promise<boolean>, timeoutMs = 120_000) {
  const deadline = Date.now() + timeoutMs
  let last = 0
  while (Date.now() < deadline) {
    if (await stop()) return
    const s = await snapshot(page)
    if (s.type && Date.now() - last > 400) {
      last = Date.now()
      if (s.type === 'GAME_ASK') await storeCall(page, 'answerBoolean', false)
      else if (s.type === 'GAME_TARGET' && /starting player/i.test(s.message)) {
        // both pages want A to start: B picks the other player
        const other = await page.evaluate(() => (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.state.players.find((p: { you: boolean }) => !p.you).id)
        await storeCall(page, 'answerUuid', page === starter ? s.myId : other)
      } else if (s.type === 'GAME_TARGET') {
        // discarding down to seven at the end of a turn: any card
        const id = await page.evaluate(() => {
          const e = (globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game.prompt.event
          return e.targets?.[0] ?? e.cards?.[0]?.id ?? null
        })
        await storeCall(page, 'answerUuid', id)
      } else if (s.type === 'GAME_SELECT') await storeCall(page, 'answerBoolean', true)
    }
    await page.waitForTimeout(150)
  }
  const s = await snapshot(page)
  await page.screenshot({ path: test.info().outputPath('passing.png') })
  throw new Error(`timed out passing, at ${s.type} ${s.step} "${s.message}" mine=${s.mine}`)
}
let starter: Page

test('blocking with two creatures, and ordering the blockers for damage', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  starter = a
  for (const page of [a, b]) {
    page.on('dialog', (d) => void d.accept())
    page.setDefaultTimeout(20_000)
  }
  await login(a, uniqueName('atkA'))
  await login(b, uniqueName('blkB'))
  for (const page of [a, b]) await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // to A's first main phase, then seed: the Elemental for A, two Bears for B
  const aMain = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN'
  }
  await Promise.all([passUntil(a, aMain), passUntil(b, aMain)])
  await cheat(a, 'combat')
  await expect(b.locator('.seat.mine .battlefield .card-tile[data-name="Grizzly Bears"]')).toHaveCount(2, { timeout: 30_000 })

  // A goes to combat and attacks, on this turn or, when test mode passed the turn after the cheat, on the next one
  const aAttacks = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_ATTACKERS'
  }
  await Promise.all([passUntil(a, aAttacks), passUntil(b, aAttacks)])
  const elemental = a.locator('.seat.mine .battlefield .card-tile[data-name="Lightning Elemental"]')
  await elemental.click()
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  // Undo takes the attack back and the engine waits on the same prompt: the creature can be declared again
  await a.getByTestId('undo').click()
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(0)
  await expect(elemental).toHaveClass(/hl-playable/)
  await elemental.click()
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  await a.getByTestId('done').click()
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  // then A passes priority in the attackers step
  await expect.poll(async () => (await snapshot(a)).message).toMatch(/instants/)
  await a.getByTestId('done').click()

  // B gets priority in the attackers step too, and passes
  await expect.poll(async () => { const s = await snapshot(b); return s.type === 'GAME_SELECT' && s.step === 'DECLARE_ATTACKERS' }, { timeout: 30_000 }).toBe(true)
  await b.getByTestId('done').click()

  // B declares both blocks by clicking a Bear, then the attacker, twice
  await expect
    .poll(async () => { const s = await snapshot(b); return s.type === 'GAME_SELECT' && s.step === 'DECLARE_BLOCKERS' }, { timeout: 30_000 })
    .toBe(true)
    .catch(async (e) => {
      await a.screenshot({ path: test.info().outputPath('a.png') })
      await b.screenshot({ path: test.info().outputPath('b.png') })
      console.log('A', JSON.stringify(await snapshot(a)), 'B', JSON.stringify(await snapshot(b)))
      throw e
    })
  const blockArrows = b.locator('[data-testid=arrows] path.block')
  const blockBoth = async () => {
    for (let i = 0; i < 2; i++) {
      await b.locator('.seat.mine .battlefield .card-tile[data-name="Grizzly Bears"]:not(.blocking).hl-playable').first().click()
      // with one attacker the engine may take it as the blocked one at once, otherwise it asks which
      await b.waitForTimeout(800)
      if ((await snapshot(b)).type === 'GAME_TARGET') await b.locator('.seat.theirs .card-tile.hl-target[data-name="Lightning Elemental"]').click()
      await b.waitForTimeout(800)
    }
    await expect(b.locator('.seat.mine .card-tile.blocking')).toHaveCount(2)
    await expect(blockArrows).toHaveCount(2)
  }
  await blockBoth()
  // blocks have no undo; Reset blocks takes them all back, arrows too, and they can be set again
  await expect(b.getByTestId('undo')).toBeDisabled()
  await b.getByTestId('special').click()
  await expect(b.locator('.seat.mine .card-tile.blocking')).toHaveCount(0)
  await expect(blockArrows).toHaveCount(0)
  await expect(b.getByTestId('special')).toHaveCount(0)
  await blockBoth()
  await b.getByTestId('done').click()

  // A is asked how to order the two blockers for damage, or assigns the damage itself
  const ordered: string[] = []
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    const deadBears = 2 - (await b.locator('.seat.mine .battlefield .card-tile[data-name="Grizzly Bears"]').count())
    if (deadBears > 0 && (await a.locator('.seat.mine .battlefield .card-tile[data-name="Lightning Elemental"]').count()) === 0) break
    const s = await snapshot(a)
    if (s.type === 'GAME_TARGET' && (await a.getByTestId('card-list-dialog').isVisible())) {
      ordered.push(s.message)
      await a.getByTestId('card-list-dialog').locator('.card-tile.hl-target').first().click()
    } else if (s.type === 'GAME_GET_MULTI_AMOUNT' || s.type === 'GAME_GET_AMOUNT') {
      ordered.push(s.message)
      await a.getByTestId(s.type === 'GAME_GET_AMOUNT' ? 'amount-dialog' : 'multi-amount-dialog').getByRole('button', { name: 'OK' }).click()
    } else if (s.type === 'GAME_TARGET') {
      ordered.push(s.message)
      await a.locator('.card-tile.hl-target').first().click()
    } else if (s.type === 'GAME_SELECT') await storeCall(a, 'answerBoolean', true)
    const t = await snapshot(b)
    if (t.type === 'GAME_SELECT') await storeCall(b, 'answerBoolean', true)
    await a.waitForTimeout(500)
  }
  // Lightning Elemental (4/1) deals its 4 damage to the Bears and dies to them
  await expect(a.locator('.seat.mine .battlefield .card-tile[data-name="Lightning Elemental"]')).toHaveCount(0)
  expect(await b.locator('.seat.mine .battlefield .card-tile[data-name="Grizzly Bears"]').count()).toBeLessThan(2)
  console.log('combat damage prompts:', ordered)
})

test('a creature that must block: Done without its block is refused, and the prompt says why', async ({ browser }) => {
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  starter = a
  for (const page of [a, b]) {
    page.on('dialog', (d) => void d.accept())
    page.setDefaultTimeout(20_000)
  }
  await login(a, uniqueName('mbA'))
  await login(b, uniqueName('mbB'))
  for (const page of [a, b]) await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await a.getByRole('button', { name: 'Duel', exact: true }).click()
  await a.getByLabel('Play against the computer').uncheck()
  await a.getByTestId('create-table').click()
  await b.getByRole('button', { name: 'Join' }).click({ timeout: 30_000 })
  await a.getByRole('button', { name: /^Start the game/ }).click({ timeout: 30_000 })
  await expect(a.getByTestId('board')).toBeVisible({ timeout: 30_000 })

  // a hasty Lightning Elemental for A, a Watchdog (blocks each combat if able) for B
  const aMain = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'PRECOMBAT_MAIN'
  }
  await Promise.all([passUntil(a, aMain), passUntil(b, aMain)])
  await cheat(a, 'must-block')
  await expect(b.locator('.seat.mine .battlefield .card-tile[data-name="Watchdog"]')).toHaveCount(1, { timeout: 30_000 })
  const aAttacks = async () => {
    const s = await snapshot(a)
    return s.type === 'GAME_SELECT' && s.mine && s.step === 'DECLARE_ATTACKERS'
  }
  await Promise.all([passUntil(a, aAttacks), passUntil(b, aAttacks)])
  await a.locator('.seat.mine .battlefield .card-tile[data-name="Lightning Elemental"]').click()
  await a.getByTestId('done').click()
  await expect(a.locator('.seat.mine .card-tile.attacking')).toHaveCount(1)
  const bBlocks = async () => {
    const s = await snapshot(b)
    return s.type === 'GAME_SELECT' && s.step === 'DECLARE_BLOCKERS'
  }
  await Promise.all([passUntil(a, bBlocks), passUntil(b, bBlocks)])

  // Done without the Watchdog's block: the engine asks again, and the bar says why instead of the turn
  await b.getByTestId('done').click()
  await expect(b.getByTestId('prompt-hint')).toContainText(/should block/i, { timeout: 15_000 })
  await expect(b.getByTestId('prompt')).toContainText(/blockers/i)

  // the block, then Done goes through and the hint is gone
  await b.locator('.seat.mine .battlefield .card-tile[data-name="Watchdog"]').click()
  await b.waitForTimeout(800)
  if ((await snapshot(b)).type === 'GAME_TARGET') await b.locator('.seat.theirs .card-tile.hl-target[data-name="Lightning Elemental"]').click()
  await expect(b.locator('.seat.mine .card-tile.blocking')).toHaveCount(1)
  await b.getByTestId('done').click()
  await expect(b.getByTestId('prompt-hint')).toHaveCount(0)
  await storeCall(a, 'playerAction', 'CONCEDE')
})
