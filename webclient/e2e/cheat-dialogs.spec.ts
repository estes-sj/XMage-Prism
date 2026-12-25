import { type Page } from '@playwright/test'
import { expect, test } from './test'
import { endList, orderAll, takeCard } from './helpers'
import { cheat, cheatsEnabled, newCheatGame, snapshot, startCheatGame } from './cheats'

// The engine's own testable dialogs (SHOW TEST DIALOGS in the cheat menu) put every kind of prompt to the player:
// targets, cards, choices, piles, amounts, X. Each one is answered through the UI and must come back to priority.
test.skip(!cheatsEnabled, 'needs the test-mode dev stack, set CHEATS=1')

/** Dialogs per group to run, spread over the group. A group has up to 70, mostly the same shape with other limits. */
const PER_GROUP = Number(process.env.DIALOGS_PER_GROUP ?? 6)

const lastMessage = new WeakMap<Page, string>()

/** The status line the game shows now, where a test dialog writes its result. */
const currentInfo = (page: Page) =>
  page.evaluate(() => String((globalThis as unknown as { __xmageStore: { getState: () => any } }).__xmageStore.getState().game?.info ?? '').replace(/<[^>]*>/g, ' '))

/** Answers whatever the prompt is with the first sensible choice; returns the prompt type it answered. */
async function answer(page: Page): Promise<string | null> {
  const s = await snapshot(page)
  switch (s.type) {
    case 'GAME_TARGET': {
      const list = page.getByTestId('card-list-dialog')
      if (await list.isVisible()) {
        // the engine sends no selectable set for a card list, so every card looks like a choice even when none is
        // (an impossible filter): when a click changed nothing, finish with Done instead
        const card = list.locator('.ask-ctl .card-tile.hl-target').first()
        if (await page.getByTestId('order-first').isVisible()) {
          await orderAll(page)
          return s.type
        }
        const repeated = s.message === lastMessage.get(page)
        lastMessage.set(page, s.message)
        if (repeated && (await list.locator('.ask-acts button:enabled').count())) await endList(page)
        else if (await card.count()) await takeCard(card)
        else await endList(page)
      } else {
        const target = page.locator('.card-tile.hl-target, .player-panel.hl-target .pp-head').first()
        const repeated = s.message === lastMessage.get(page)
        lastMessage.set(page, s.message)
        // a pick the engine ignores brings the same prompt back (TargetAmount "up to one" test dialogs): finish with Done
        if (repeated && (await page.getByTestId('done').count())) await page.getByTestId('done').click()
        else if (await target.count()) await target.click()
        else await page.getByTestId('done').click()
      }
      break
    }
    case 'GAME_CHOOSE_CHOICE':
      await page.getByTestId('choice-dialog').locator('.choice-list button').first().click()
      break
    case 'GAME_GET_AMOUNT':
    case 'GAME_PLAY_XMANA':
      await page.getByTestId('amount-dialog').getByTestId('ask-go').click()
      break
    case 'GAME_GET_MULTI_AMOUNT':
      await page.getByTestId('multi-amount-dialog').getByTestId('ask-go').click()
      break
    case 'GAME_CHOOSE_PILE':
      await page.getByTestId('pile-dialog').locator('.ask-piles > button').first().click()
      await page.getByTestId('pile-dialog').getByRole('button', { name: 'Take pile 1' }).click()
      break
    case 'GAME_ASK':
      await page.getByTestId('ask-left').click()
      break
    case 'GAME_CHOOSE_ABILITY':
      await page.getByTestId('ability-dialog').locator('.choice-list button').first().click()
      // several modes are ticked first and sent together
      if (await page.getByTestId('ability-dialog').locator('.ticks').count()) {
        const rows = page.getByTestId('ability-dialog').locator('.ticks button')
        for (let i = 1; i < (await rows.count()) && (await page.getByTestId('ask-go').isDisabled()); i++) await rows.nth(i).click()
        await page.getByTestId('ask-go').click()
      }
      break
    default:
      return null
  }
  return s.type
}

test('every kind of engine dialog can be answered in the browser', async ({ page }) => {
  test.setTimeout(60 * 60_000)
  page.setDefaultTimeout(15_000)
  const log = (m: string) => process.env.E2E_VERBOSE && console.log(m)
  // what the engine tells this player alone, where a test dialog reports its result; read off the socket because the
  // status line it lands in is overwritten by the next update at once
  const informs: string[] = []
  page.on('websocket', (ws) =>
    ws.on('framereceived', (f) => {
      const m = JSON.parse(String(f.payload)) as { type: string; payload?: { message?: string } }
      if (m.type.startsWith('GAME_') && m.payload?.message) informs.push(String(m.payload.message).replace(/<[^>]*>/g, ' '))
    }),
  )
  /**
   * In test mode the engine reuses a dialog's last answer as the priority answer, which can pass priority or cast a
   * card (HumanPlayer.priority after executeCheatCommands; the original client has the same quirk). Before each
   * dialog, start a new game if the turn has moved on.
   */
  const ensureMain = async () => {
    await page.waitForTimeout(800)
    const now = await snapshot(page)
    if (now.type === 'GAME_SELECT' && now.mine && now.step === 'PRECOMBAT_MAIN') return
    log('    the turn moved on, new game')
    await newCheatGame(page)
    await cheat(page, 'board')
    await expect.poll(async () => (await snapshot(page)).type, { timeout: 30_000 }).toBe('GAME_SELECT')
  }
  await startCheatGame(page)
  log('in my main phase')
  await cheat(page, 'board')
  log('board seeded')
  await expect.poll(async () => (await snapshot(page)).type, { timeout: 30_000 }).toBe('GAME_SELECT')

  const dialog = page.getByTestId('choice-dialog')
  await cheat(page, /SHOW TEST DIALOGS/)
  // DIALOG_GROUP=chooseUse runs only the groups that match
  const only = new RegExp(process.env.DIALOG_GROUP ?? '.', 'i')
  const groups = (await dialog.locator('.choice-list button').allTextContents()).filter((g) => /\(you\b/.test(g) && !g.trim().startsWith('->') && only.test(g))
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  log(`groups: ${groups.join(' | ')}`)

  const report: string[] = []
  const failures: string[] = []
  for (const group of groups) {
    await ensureMain()
    await cheat(page, /SHOW TEST DIALOGS/)
    await dialog.getByRole('button', { name: group, exact: true }).click()
    await expect(dialog).toContainText(group.replace(/^\d+\.\s*/, ''))
    const all = await dialog.locator('.choice-list button').allTextContents()
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    const picked = all.length <= PER_GROUP ? all : Array.from({ length: PER_GROUP }, (_, i) => all[Math.round((i * (all.length - 1)) / (PER_GROUP - 1))])

    log(`group ${group}: ${all.length} dialogs, running ${picked.length}`)
    for (const name of picked) {
      log(`  ${name}`)
      // a dialog with only one possible answer reports at once, before the loop below starts
      await ensureMain()
      const from = informs.length
      await cheat(page, /SHOW TEST DIALOGS/)
      log('    menu open')
      await dialog.getByRole('button', { name: group, exact: true }).click()
      log('    group picked')
      await dialog.getByRole('button', { name, exact: true }).click()
      log('    dialog picked')
      // answer until the engine gives priority back, which it does once the dialog has shown its result
      const seen: string[] = []
      const deadline = Date.now() + 30_000
      let done = false
      // the dialog reports its result as a message that starts with its own name ("player.choose(you, target) - hand 2-3")
      const tag = name.replace(/^\d+\.\s*/, '').split(' - ').slice(0, 2).join(' - ').trim()
      // most results start with the dialog's name, the yes/no dialogs report a bare TRUE or FALSE
      // and the dialogs named "error ..." are meant to fail, the engine says so
      const expectsError = / - error /.test(name)
      const reported = async () =>
        informs.slice(from).some((m) => m.includes(tag) || /^\s*(TRUE|FALSE)\b/.test(m) || (expectsError && m.includes('Cheat command errors')))
      await page.waitForTimeout(300)
      while (Date.now() < deadline) {
        if (await reported()) {
          done = true
          break
        }
        const s = await snapshot(page)
        log(`    at ${s.type} ${s.message.slice(0, 60)}`)
        const answered = await answer(page).catch(async (e: Error) => {
          log(`    answer failed: ${e.message.split('\n')[0]}`)
          await page.screenshot({ path: test.info().outputPath(`stuck-${seen.length}.png`) }).catch(() => undefined)
          return null
        })
        if (answered) log(`    answered ${answered}`)
        if (answered) seen.push(answered)
        if (seen.length > 25) break
        await page.waitForTimeout(250)
      }
      const info = (informs.slice(from).find((m) => m.includes(tag)) ?? (await currentInfo(page))).slice(0, 160)
      report.push(`${done ? 'ok  ' : 'FAIL'} ${name} [${seen.join(', ')}] ${info}`)
      log(report[report.length - 1])
      if (!done) {
        log(`    messages seen: ${JSON.stringify(informs.slice(from).slice(-6))}`)
        failures.push(`${name}: stuck after [${seen.join(', ')}]`)
        break // the game is in an unknown state, the rest of the run would only repeat this
      }
    }
    if (failures.length) break
  }
  console.log(report.join('\n'))
  expect(failures).toEqual([])
})
