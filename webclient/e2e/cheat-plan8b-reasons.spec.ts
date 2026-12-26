import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { cheatsEnabled, myCard, permanent, prompt, seed, snapshot, storeCall } from './cheats'

test.skip(!cheatsEnabled, 'needs the test-mode server, set CHEATS=1')

test('a card that cannot be played says why, and a mode without a target stays in sight with its reason', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 't8b-reasons')
  for (const [name, why] of [
    ['Craterhoof Behemoth', /Craterhoof Behemoth costs .*You can make 6 mana now/],
    ['Grizzly Bears', /Your mana does not have the right colors/],
    ['Raise Dead', /No legal target for Raise Dead/],
  ] as const) {
    await myCard(page, 'hand', name).dispatchEvent('click')
    await expect(page.getByTestId('prompt-hint').first(), name).toContainText(why)
  }
  await myCard(page, 'hand', "Kolaghan's Command").dispatchEvent('click')
  const dialog = page.getByTestId('ability-dialog')
  await expect(dialog).toBeVisible({ timeout: 15_000 })
  await expect(dialog).toContainText('Sphinx of the Steel Wind has protection')
  await expect(dialog).toContainText('No legal target')
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/reasons.png` })
})

test('on a phone the reason a card cannot be played shows whole, upright and sideways', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 't8b-reasons')
  for (const [width, height] of [[390, 844], [844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.phone')).toBeVisible()
    await page.mouse.move(1, 1)
    const id = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.hand.find((c: any) => c.name === 'Craterhoof Behemoth').id as string)
    await storeCall(page, 'whyNot', id)
    const hint = page.locator('.phone .ph-act [data-testid=prompt-hint]')
    await expect(hint).toContainText('You can make 6 mana now')
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/reason-${width}.png` })
    // the text's own boxes, cut or not, against the frame around it and the screen
    const out = await hint.evaluate((el) => {
      const box = el.closest('.prompt-sub')!.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(el)
      return [...range.getClientRects()].filter((r) => r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1 || r.right > innerWidth || r.top < 0).length
    })
    expect(out, `${width}x${height}`).toBe(0)
  }
})

const untapped = (page: Page) =>
  page.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState().game.state
    return s.players.find((p: any) => p.you).battlefield.filter((c: any) => c.types.includes('Land') && !c.permanent.tapped).length as number
  })

/** Kolaghan's Command with both modes that aim at a player: discard, and 2 damage. */
async function castCommand(page: Page) {
  // by its id: a phone's hand is a fan, whose cards are not clicked one by one
  const id = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.hand.find((c: any) => c.name === "Kolaghan's Command").id as string)
  await storeCall(page, 'answerUuid', id)
  const dialog = page.getByTestId('ability-dialog')
  for (const mode of [/discards/i, /2 damage/i]) {
    await expect(dialog).toBeVisible({ timeout: 15_000 })
    await dialog.locator('.choice-list button').filter({ hasText: mode }).first().click()
  }
  await page.getByTestId('ask-go').click()
  const them = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => !p.you).id as string)
  for (let i = 0; i < 2; i++) {
    await prompt(page, 'GAME_TARGET')
    await storeCall(page, 'answerUuid', them)
    await page.waitForTimeout(500)
  }
}

test('with Tap lands to pay automatically off, nothing taps by itself, cancel gives the card back, and the button pays', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 't8b-reasons')
  const before = await untapped(page)
  await castCommand(page)
  await prompt(page, 'GAME_PLAY_MANA')
  expect(await untapped(page), 'off: nothing is tapped by itself').toBe(before)
  await page.locator('.prompt').getByRole('button', { name: 'Cancel' }).click()
  await expect.poll(async () => (await snapshot(page)).type).toBe('GAME_SELECT')
  expect(await untapped(page)).toBe(before)

  await castCommand(page)
  await prompt(page, 'GAME_PLAY_MANA')
  // its key does the same as a click
  await expect(page.getByTestId('tap-lands')).toBeVisible()
  await page.keyboard.press('w')
  // the lands are tapped one after the other
  await expect.poll(async () => before - (await untapped(page)), { message: 'the button pays three mana', timeout: 20_000 }).toBe(3)
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 20_000 }).not.toBe('GAME_PLAY_MANA')
  expect(await permanent(page, false, 'Sphinx of the Steel Wind')).toBeTruthy()
})

test('with Tap lands to pay automatically on, the cost is paid without a click', async ({ page }) => {
  test.setTimeout(150_000)
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { autoTapLands: true, animations: false } })))
  await seed(page, 't8b-reasons')
  const before = await untapped(page)
  await castCommand(page)
  await expect.poll(async () => before - (await untapped(page)), { timeout: 20_000 }).toBe(3)
  await expect.poll(async () => (await snapshot(page)).type).not.toBe('GAME_PLAY_MANA')
})

test('mana already floating is spent before lands are tapped', async ({ page }) => {
  test.setTimeout(150_000)
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { autoTapLands: true, animations: false } })))
  await seed(page, 't8b-reasons')
  const before = await untapped(page)
  // one land tapped by hand first: its mana waits in the pool
  await page.evaluate(() => {
    const s = (globalThis as any).__xmageStore.getState()
    const me = s.game.state.players.find((p: any) => p.you)
    return s.answerUuid(me.battlefield.find((c: any) => c.types.includes('Land') && !c.permanent.tapped).id)
  })
  await expect.poll(() => untapped(page)).toBe(before - 1)
  await castCommand(page)
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 20_000 }).toBe('GAME_PLAY_MANA').catch(() => undefined)
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 20_000 }).not.toBe('GAME_PLAY_MANA')
  expect(before - (await untapped(page)), 'three mana in all: the floating one and two lands').toBe(3)
  const pool = await page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => p.you).mana)
  expect(['white', 'blue', 'black', 'red', 'green', 'colorless'].reduce((n, k) => n + pool[k], 0)).toBe(0)
})

test('on a phone the Tap lands button is in reach and pays', async ({ page }) => {
  test.setTimeout(150_000)
  await seed(page, 't8b-reasons')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByTestId('ph-fan')).toBeVisible()
  const before = await untapped(page)
  await castCommand(page)
  await prompt(page, 'GAME_PLAY_MANA')
  const button = page.getByTestId('tap-lands')
  await expect(button).toBeInViewport({ ratio: 1 })
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tap-lands-phone.png` })
  await button.click()
  await expect.poll(async () => before - (await untapped(page)), { timeout: 20_000 }).toBe(3)
})

test('floating mana for creatures only is left alone, and the lands pay for another spell', async ({ page }) => {
  test.setTimeout(150_000)
  await page.addInitScript(() => localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { autoTapLands: true, animations: false } })))
  await seed(page, 't8b-creature-mana')
  const ids = await page.evaluate(() => {
    const st = (globalThis as any).__xmageStore.getState().game.state
    const me = st.players.find((p: any) => p.you)
    return { zig: me.battlefield.find((c: any) => c.name === 'Ancient Ziggurat').id, strike: st.hand.find((c: any) => c.name === 'Lightning Strike').id, them: st.players.find((p: any) => !p.you).id } as Record<string, string>
  })
  await storeCall(page, 'answerUuid', ids.zig)
  await expect(page.getByTestId('color-dialog').or(page.getByRole('button', { name: /^red$/i })).first()).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: /^red$/i }).first().click()
  await expect.poll(() => page.evaluate(() => (globalThis as any).__xmageStore.getState().game.state.players.find((p: any) => p.you).mana.red)).toBe(1)
  await storeCall(page, 'answerUuid', ids.strike)
  await prompt(page, 'GAME_TARGET')
  await storeCall(page, 'answerUuid', ids.them)
  await expect.poll(() => untapped(page), { timeout: 20_000 }).toBe(1)
  await expect.poll(async () => (await snapshot(page)).type).not.toBe('GAME_PLAY_MANA')
})
