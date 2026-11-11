import { expect, type Page } from '@playwright/test'

export function uniqueName(prefix: string): string {
  return `${prefix}${Math.floor(Math.random() * 9000 + 1000)}`
}

export async function login(page: Page, name: string) {
  await page.goto('/')
  await page.getByPlaceholder(/letters, digits/).fill(name)
  await page.getByRole('button', { name: 'Connect' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible()
  // the server's game and deck type lists are loaded right after login
  await expect(page.locator('select').first().locator('option')).not.toHaveCount(0)
}

export interface PlayOptions {
  /** declare an attack with a creature as soon as the attackers step allows it */
  attack?: boolean
}

/** the turns in which a page already clicked an attacker (clicking again would take it out of the attack) */
const attacked = new WeakMap<Page, Set<string>>()

interface View {
  kind: string | null
  selfTarget: boolean
  /** a highlighted card to pick, in the hand, on a battlefield, or in the prompt's own list */
  cardTarget: boolean
  commander: boolean
  land: boolean
  payLand: boolean
  /** the label of the highlighted phase, e.g. "Attackers" */
  step: string | null
  turn: string | null
  /** one of my highlighted permanents that is clickable right now */
  attacker: boolean
}

/** Reads everything playStep needs in one round trip, the page is busy changing under us. */
function readView(page: Page): Promise<View> {
  return page.evaluate(() => {
    const has = (selector: string) => document.querySelector(selector) !== null
    return {
      kind: document.querySelector('.prompt[data-prompt]')?.getAttribute('data-prompt') ?? null,
      selfTarget: has('.seat.mine .strip.hl-target'),
      cardTarget: has('.card.hl-target'),
      commander: has('.seat.mine .command-zone .hl-playable'),
      land: has('.hand .hl-playable[data-types~="Land"]'),
      payLand: has('.seat.mine .battlefield .hl-pay[data-types~="Land"]'),
      step: document.querySelector('.phases .on')?.textContent ?? null,
      turn: document.querySelector('.turn')?.textContent?.match(/Turn (\d+)/)?.[1] ?? null,
      attacker: has('.seat.mine .battlefield .card.hl-playable[data-types~="Creature"]'),
    }
  })
}

/**
 * Plays one step for this player if the engine is waiting for them: keeps the opening hand, picks themselves to
 * go first (or any highlighted target, such as a card to discard), plays lands, casts the commander from the command zone, pays with untapped lands, and otherwise passes.
 */
export async function playStep(page: Page, options: PlayOptions = {}): Promise<void> {
  const view = await readView(page)
  if (!view.kind) return
  const prompt = page.locator('.prompt[data-prompt]')
  const mine = page.locator('.seat.mine')
  switch (view.kind) {
    case 'GAME_ASK':
      await prompt.getByRole('button', { name: 'No' }).click()
      return
    case 'GAME_TARGET':
      if (view.selfTarget) await mine.locator('.strip.hl-target').click()
      else if (view.cardTarget) await page.locator('.card.hl-target').first().click() // e.g. discard down to seven
      else await prompt.getByRole('button', { name: 'Done' }).click()
      return
    case 'GAME_SELECT':
      if (options.attack && view.step === 'Attackers' && view.attacker) {
        const done = attacked.get(page) ?? new Set<string>()
        attacked.set(page, done)
        if (!done.has(view.turn ?? '')) {
          done.add(view.turn ?? '')
          await mine.locator('.battlefield .card.hl-playable[data-types~="Creature"]').first().click()
          return
        }
      }
      if (view.commander) await mine.locator('.command-zone .hl-playable').first().click()
      else if (view.land) await page.locator('.hand .hl-playable[data-types~="Land"]').first().click()
      // the quick pass would also skip the attackers step, so a page that wants to attack passes one step at a time
      else if (options.attack) await prompt.getByRole('button', { name: /Pass/ }).click()
      else await prompt.getByRole('button', { name: 'To my turn' }).click()
      return
    case 'GAME_PLAY_MANA':
      if (view.payLand) await mine.locator('.battlefield .hl-pay[data-types~="Land"]').first().click()
      else await prompt.getByRole('button', { name: 'Cancel' }).click()
      return
    case 'GAME_CHOOSE_ABILITY':
      await prompt.locator('.choices button').first().click()
      return
    default:
      await prompt.getByRole('button', { name: 'Cancel' }).click({ timeout: 1000 })
  }
}

/** Plays every page concurrently until `done` returns true or the deadline passes. */
export async function playUntil(pages: Page[], done: () => Promise<boolean>, timeoutMs: number, attacker?: Page) {
  const start = Date.now()
  const deadline = start + timeoutMs
  let lastLog = start
  let rounds = 0
  while (Date.now() < deadline) {
    if (await done()) return
    rounds++
    if (process.env.E2E_VERBOSE && Date.now() - lastLog > 10_000) {
      lastLog = Date.now()
      const views = await Promise.all(pages.map((p) => readView(p).catch(() => null)))
      const turn = await pages[0].locator('.turn').textContent().catch(() => '?')
      console.log(`[${Math.round((Date.now() - start) / 1000)}s] rounds=${rounds} ${turn} ${JSON.stringify(views.map((v) => v?.kind))}`)
    }
    // the DOM changes under us as prompts resolve, a missed click is simply retried on the next round
    await Promise.all(pages.map((page) => playStep(page, { attack: page === attacker }).catch(() => undefined)))
    await pages[0].waitForTimeout(100)
  }
  throw new Error('timed out while playing')
}
