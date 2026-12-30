import { type Page } from '@playwright/test'
import { expect, test } from './test'

// Prompts the engine sends, laid over a captured board (src/fixtures/board.json) through the store, so they run with
// no server. The live versions are in cheat-*.spec.ts.

async function open(page: Page) {
  await page.goto('about:blank')
  await page.goto('/#/demo/board?noprompt')
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible({ timeout: 15_000 }) // WebKit draws in software: 5 s is too short on a busy machine
}

/** Puts a prompt on the board; `edit` fills it in and may change the game state, which it gets as a copy. */
function prompt(page: Page, type: string, edit: string) {
  return page.evaluate(
    ([type, edit]) => {
      const store = (globalThis as unknown as { __xmageStore: { getState: () => any; setState: (f: (s: any) => any) => void } }).__xmageStore
      const state = structuredClone(store.getState().game.state)
      const me = state.players.find((p: { you: boolean }) => p.you)
      const them = state.players.find((p: { you: boolean }) => !p.you)
      const event: Record<string, unknown> = { message: 'Choose', flag: false, targets: [], cards: [], options: {} }
      new Function('state', 'me', 'them', 'event', edit)(state, me, them, event)
      // straight into the store: the demo engine would make its own prompt
      store.setState((s) => ({ game: { ...s.game, state, prompt: { type, event: { ...event, game: state } } } }))
    },
    [type, edit] as const,
  )
}

test('a card already picked in a multi-target prompt shows as picked', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_TARGET',
    `const [a, b] = them.battlefield.filter((c) => c.types.includes('Creature'))
     event.targets = [a.id, b.id]
     event.options = { chosenTargets: '[' + a.id + ']' }
     event.message = 'Select up to two (selected 1)'`,
  )
  await expect(page.locator('.seat.theirs .card-tile.hl-select')).toHaveCount(1)
  await expect(page.locator('.seat.theirs .card-tile.hl-target')).toHaveCount(1)
})

test('a card list lights only the cards the engine allows', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_TARGET',
    `event.cards = me.battlefield.slice(0, 4)
     event.options = { possibleTargets: '[' + event.cards[0].id + ', ' + event.cards[2].id + ']' }
     event.message = 'Select basic land cards'`,
  )
  const list = page.getByTestId('card-list-dialog')
  // what may be picked stands alone, the rest is one press away
  await expect(list.locator('.ask-ctl .card-tile')).toHaveCount(2)
  await expect(list.locator('.ask-ctl .card-tile.hl-target')).toHaveCount(2)
  await list.getByTestId('ask-rest').click()
  await expect(list.locator('.ask-ctl .card-tile')).toHaveCount(4)
})

test('a target in the graveyard opens the graveyard and lights its counter', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_TARGET',
    `const card = structuredClone(me.battlefield.find((c) => c.types.includes('Creature')))
     card.id = '00000000-0000-4000-8000-000000000001'
     card.permanent = null
     me.graveyard = [card]
     event.targets = [card.id]
     event.message = 'Select a creature card from your graveyard'`,
  )
  await expect(page.getByTestId('zone-viewer').locator('.card-tile.hl-target')).toHaveCount(1)
  await expect(page.locator('.seat.mine [data-testid=graveyard-chip]')).toHaveClass(/pick/)
})

test('rules text shows dashes and bullets, not their codes', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_SELECT',
    `const card = structuredClone(them.battlefield[0])
     card.id = '00000000-0000-4000-8000-000000000002'
     card.permanent = null
     card.rules = ['Choose two &mdash;<br>&bull Return target creature card<br>&amp;bull; Deal 2 damage']
     state.stack = [card]`,
  )
  const text = page.getByTestId('stack-item').first()
  await expect(text).toContainText('Choose two —')
  await expect(text).toContainText('• Return target creature card')
  await expect(text).not.toContainText('&')
})

test('a mana split labels each colour with its mana symbol', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_GET_MULTI_AMOUNT',
    `event.message = 'Distribute mana among colors'
     event.min = 4
     event.max = 4
     event.amountLabels = ['W', 'U', 'B', 'R', 'G'].map((c) => c + ' - from 0 to 4 - default 0')`,
  )
  const dialog = page.getByTestId('multi-amount-dialog')
  await expect(dialog.locator('img.mana')).toHaveCount(5)
  await expect(dialog.locator('img.mana').nth(3)).toHaveAttribute('alt', '{R}')
  await expect(dialog).not.toContainText('from 0 to 4')
})

test('the result dialog can be put away to look at the table, and brought back', async ({ page }) => {
  await open(page)
  await page.evaluate(() => {
    const store = (globalThis as unknown as { __xmageStore: { setState: (f: (s: any) => any) => void } }).__xmageStore
    store.setState((s) => ({ game: { ...s.game, prompt: null, over: true, end: { won: true, gameInfo: 'You won the game on turn 9.', matchInfo: 'You won the match!', additionalInfo: '', players: [] } } }))
  })
  await expect(page.getByTestId('game-over')).toContainText('You won')
  await page.getByTestId('look-at-table').click()
  await expect(page.getByTestId('game-over')).toBeHidden()
  await page.locator('.seat.mine [data-testid=graveyard-chip]').click()
  await expect(page.getByTestId('zone-viewer')).toBeVisible()
  await page.getByTestId('show-result').click()
  await expect(page.getByTestId('game-over')).toContainText('You won')
})

test('mana that can only pay for some things is marked in the pool and says what for', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_SELECT',
    `me.mana = { white: 0, blue: 1, black: 0, red: 1, green: 0, colorless: 0,
       restricted: [{ text: 'Spend this mana only to cast Dragon spells or activate abilities of Dragons', white: 0, blue: 1, black: 0, red: 1, green: 0, colorless: 0 }] }`,
  )
  await expect(page.locator('.seat.mine .pool-btn.restricted')).toHaveCount(2)
  await expect(page.locator('.seat.mine [data-testid=restricted-mana]')).toContainText('only: Spend this mana only to cast Dragon spells')
})

test('on a phone, holding a hand card reads it and pushing it up plays it; the stack is one line until pressed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  await prompt(
    page,
    'GAME_SELECT',
    `event.options = { possibleObjects: Object.fromEntries(state.hand.map((c) => [c.id, {}])) }
     state.stack = [{ ...state.hand[0], id: '00000000-0000-4000-8000-000000000002', targets: [them.id] }]`,
  )
  await page.evaluate(() => {
    const w = globalThis as unknown as { __xmageStore: { setState: (s: object) => void }; played?: string }
    w.__xmageStore.setState({ answerUuid: async (id: string) => void (w.played = id) })
  })
  const strip = page.getByTestId('ph-strip')
  await expect(strip).toContainText('to ')
  await strip.click()
  await expect(page.getByTestId('stack')).toBeVisible()
  await page.getByTestId('ph-stack-fold').click()
  await expect(strip).toBeVisible()

  const last = (await page.locator('.ph-fan-card').last().boundingBox())!
  await page.mouse.move(last.x + 30, last.y + 30)
  await page.mouse.down()
  await expect(page.getByTestId('ph-read')).toBeVisible()
  await page.mouse.move(last.x + 30, last.y - 120, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByTestId('ph-read')).toHaveCount(0)
  expect(await page.evaluate(() => (globalThis as unknown as { played?: string }).played)).toBeTruthy()
  // a short tap still raises the whole hand
  await page.getByTestId('ph-fan').click()
  await expect(page.getByTestId('hand-window')).toBeVisible()
  await page.getByTestId('hand-window').getByRole('button', { name: 'Close' }).click()
  // and so does a slow one
  await page.getByTestId('ph-fan').click({ delay: 330 })
  await expect(page.getByTestId('hand-window')).toBeVisible()
})

test('always no: the answer is kept for the ability, or for the question whoever asks it', async ({ page }) => {
  await open(page)
  const ask = async () => {
    await page.evaluate(() => {
      const store = (globalThis as any).__xmageStore
      ;(globalThis as any).__sent = []
      store.setState({ playerAction: async (...a: unknown[]) => void (globalThis as any).__sent.push(a), answerBoolean: async (a: boolean) => void (globalThis as any).__sent.push(a) })
    })
    await prompt(page, 'GAME_ASK', "event.message = 'Draw a card?'; event.options = { originalId: 'ab-1', autoAnswerMessage: 'Draw a card?' }")
    await page.getByTestId('ask-always').click()
  }
  const sent = () => page.evaluate(() => (globalThis as any).__sent)
  await ask()
  await page.getByTestId('always-no-this').click()
  expect(await sent()).toEqual([['REQUEST_AUTO_ANSWER_ID_NO', 'ab-1#Draw a card?', true], false])
  await page.evaluate(() => (globalThis as any).__xmageStore.setState((s: any) => ({ game: { ...s.game, prompt: null } })))
  await ask()
  await page.getByTestId('always-yes-any').click()
  expect(await sent()).toEqual([['REQUEST_AUTO_ANSWER_TEXT_YES', 'Draw a card?', true], true])
})

test('a question opens over the table, keeps the place it is dragged to and folds to one line; yes or no stands in the action bar', async ({ page }) => {
  await page.goto('/#/demo/board?players=2&noprompt')
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible()
  const ask = (type: string, event: object) =>
    page.evaluate(
      ([type, event]) => {
        const store = (window as unknown as { __xmageStore: { setState: (f: (s: any) => any) => void } }).__xmageStore
        store.setState((s) => {
          const land = { ...s.game.state.hand[0], id: '00000000-0000-4000-8000-0000000000aa', name: 'Hallowed Fountain', rules: ["As {this} enters, you may pay 2 life. If you don't, it enters tapped."], targets: [] }
          const state = { ...s.game.state, stack: [land] }
          return { game: { ...s.game, state, prompt: { type, event: { options: {}, cards: [], targets: [], ...(event as object), game: state } } } }
        })
      },
      [type, event] as const,
    )
  const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!
  const color = { choice: { message: 'Choose a color', required: true, options: { W: 'White', U: 'Blue' } } }
  await ask('GAME_CHOOSE_CHOICE', color)
  const win = page.getByTestId('choice-dialog')
  await expect(win).toBeVisible()
  const [w, table, side] = [await box('.ask-win'), await box('.table-wrap'), await box('.sidebar')]
  expect(w.x + w.width).toBeLessThan(side.x)
  expect(w.y + w.height).toBeLessThanOrEqual(table.y + table.height)
  await expect(page.locator('.stack-panel')).toContainText('Hallowed Fountain')

  await page.mouse.move(w.x + w.width / 2, w.y + 24)
  await page.mouse.down()
  await page.mouse.move(w.x + w.width / 2 - 60, w.y + 74, { steps: 4 })
  await page.mouse.up()
  const moved = await box('.ask-win')
  expect(Math.round(moved.x)).toBe(Math.round(w.x - 60))
  await page.getByTestId('ask-fold').click()
  await expect(win.getByRole('button', { name: 'White' })).toBeHidden()
  await page.getByTestId('ask-fold').click()
  await ask('GAME_CHOOSE_CHOICE', color)
  await expect.poll(async () => Math.round((await box('.ask-win')).x)).toBe(Math.round(moved.x))

  await ask('GAME_ASK', { message: "Pay 2 life?<br><font color='#fff' object_id='00000000-0000-4000-8000-0000000000aa'>Hallowed Fountain</font> [abc]" })
  const bar = page.locator('.dock-row > .ask-bar')
  await expect(bar).toContainText('Hallowed Fountain: pay 2 life?')
  await expect(bar.getByTestId('ask-left')).toHaveText('Pay 2 life')
  await expect(bar.getByTestId('ask-right')).toHaveText('Enter tapped')
  await expect(page.locator('.ask-win')).toHaveCount(0)
})

test('triggers are pressed in the order they happen, and the first goes on the stack last', async ({ page }) => {
  await open(page)
  await prompt(
    page,
    'GAME_TARGET',
    `event.cards = ['One', 'Two', 'Three'].map((name, i) => ({ ...structuredClone(me.battlefield[0]), id: '00000000-0000-4000-8000-00000000000' + i, name, permanent: null, setCode: '', ability: true, abilityRule: name, rules: ['You gain ' + i + ' life.'] }))
     event.flag = true
     event.message = 'Choose triggered ability to put on the stack'`,
  )
  await page.evaluate(() => {
    const store = (globalThis as unknown as { __xmageStore: { setState: (s: object) => void; getState: () => any }; sent: string[] })
    store.sent = []
    store.__xmageStore.setState({
      answerUuid: async (id: string) => {
        store.sent.push(id.slice(-1))
        const { game } = store.__xmageStore.getState()
        store.__xmageStore.setState({ game: { ...game, prompt: { ...game.prompt } } })
      },
    })
  })
  const go = page.getByTestId('ask-go')
  await expect(go).toBeDisabled()
  await page.getByTestId('order-first').getByRole('button', { name: /^Two/ }).click()
  await page.keyboard.press('3')
  // the one that is left places itself
  await expect(page.getByTestId('order-first').locator('i')).toHaveText(['3', '1', '2'])
  await go.click()
  await expect.poll(() => page.evaluate(() => (globalThis as unknown as { sent: string[] }).sent.join(''))).toBe('021')
})

test('a window takes the colour of the theme', async ({ page }) => {
  await open(page)
  await prompt(page, 'GAME_CHOOSE_CHOICE', `event.choice = { message: 'Choose a color', required: true, options: { W: 'White', U: 'Blue' } }; event.message = ''`)
  const frame = () => page.getByTestId('choice-dialog').evaluate((e) => getComputedStyle(e, '::before').backgroundImage)
  await expect(page.locator('.ask-colors button')).toHaveCount(2)
  const gold = await frame()
  await page.evaluate(() => (document.documentElement.dataset.theme = 'island'))
  expect(await frame()).not.toBe(gold)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true })
  test('the hand keeps its room beside a full mana pool, commander damage and a commander', async ({ page }) => {
    await open(page)
    for (const [width, height] of [[320, 568], [393, 793], [740, 360]]) {
      await page.setViewportSize({ width, height })
      for (const zone of ['', `me.command = [{ ...me.battlefield[0], id: '00000000-0000-4000-8000-000000000009' }]`]) {
        await prompt(
          page,
          'GAME_SELECT',
          `state.hand = state.hand.slice(0, 5); me.command = []; ${zone}
           me.mana = { white: 2, blue: 2, black: 2, red: 17, green: 2, colorless: 12 }
           Object.assign(them.battlefield[0], { name: 'Asmoranomardicadaistinaculdacar', commander: true, commanderInfo: { castCount: 1, tax: 0, damage: { [me.name]: 5 } } })`,
        )
        await expect(page.locator('.ph-me .cmdr-damage')).toBeVisible()
        await expect.poll(() => page.evaluate(() => {
          const lefts = [...document.querySelectorAll('.ph-fan-card')].map((e) => e.getBoundingClientRect())
          const box = document.querySelector('.ph-me .player-panel')!.getBoundingClientRect()
          const inOrder = lefts.every((r, i) => !i || r.left > lefts[i - 1].left)
          return { inOrder, onScreen: lefts.at(-1)!.right <= innerWidth + 8, clear: lefts[0].left >= box.right - 12 }
        }), { message: `${width} wide, ${zone ? 'with' : 'without'} a commander` }).toEqual({ inOrder: true, onScreen: true, clear: true })
      }
    }
    // and a tap on it opens it
    await page.getByTestId('ph-fan').tap()
    await expect(page.getByTestId('hand-window')).toBeVisible()
  })
  test('the target sign on a card is a circle, whatever font the phone has', async ({ page }) => {
    await open(page)
    await prompt(page, 'GAME_TARGET', `event.targets = state.hand.map((c) => c.id); event.message = 'Select a card to discard'`)
    const mark = page.locator('.ph-fan .hl-mark.target').last()
    await expect(mark).toBeVisible()
    const [w, h] = await mark.evaluate((e: HTMLElement) => [e.offsetWidth, e.offsetHeight])
    expect(h).toBe(w)
  })
  test('your turn shows on your own bar, also while another player has priority', async ({ page }) => {
    await open(page)
    for (const [width, height] of [[393, 793], [740, 360]]) {
      await page.setViewportSize({ width, height })
      for (const mine of [true, false]) {
        await prompt(page, 'GAME_SELECT', `me.active = ${mine}; them.active = ${!mine}; state.activePlayerId = (${mine} ? me : them).id; me.command = [{ ...me.battlefield[0], id: '00000000-0000-4000-8000-000000000009' }]`)
        await expect(page.getByTestId('ph-mine')).toHaveCount(mine ? 1 : 0)
        await expect(page.locator('.ph-bottom.my-turn')).toHaveCount(mine ? 1 : 0)
        if (mine) await expect(page.getByTestId('ph-mine')).toBeInViewport({ ratio: 1 })
        if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-turn${width}${mine}.png` })
      }
    }
  })
  test('both answers about a commander that dies show in full', async ({ page }) => {
    await open(page)
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 664 })
      await prompt(page, 'GAME_ASK', `event.message = 'Move Krenko, Mob Boss to the command zone or leave it in current zone (graveyard)?'; event.options = { 'UI.left.btn.text': 'Move to command', 'UI.right.btn.text': 'Leave in current zone (GRAVEYARD)', originalId: 'a', autoAnswerMessage: 'Move it?' }`)
      await expect(page.getByTestId('ask-always')).toBeVisible()
      if (process.env.PICTURE) await page.screenshot({ path: `${process.env.PICTURE}-ask${width}.png` })
      for (const id of ['ask-left', 'ask-right']) {
        const button = page.getByTestId(id)
        await expect(button).toBeInViewport({ ratio: 1 })
        expect(await button.evaluate((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight)).toBe(true)
        expect((await button.boundingBox())!.width).toBeGreaterThan(140)
      }
    }
  })
  test('the line at the top of a sheet slides it down and up again, and a press does too', async ({ page }) => {
    await open(page)
    await prompt(page, 'GAME_CHOOSE_CHOICE', `event.choice = { message: 'Choose a color', required: true, options: { W: 'White', U: 'Blue' } }; event.message = ''`)
    const grab = page.getByTestId('ask-fold')
    const white = page.getByRole('button', { name: 'White' })
    await expect(white).toBeVisible()
    const slide = async (by: number) => {
      const r = (await grab.boundingBox())!
      await page.mouse.move(r.x + r.width / 2, r.y + 15)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width / 2, r.y + 15 + by, { steps: 4 })
      await page.mouse.up()
    }
    await slide(90)
    await expect(white).toBeHidden()
    await slide(-60)
    await expect(white).toBeVisible()
    await grab.click()
    await expect(white).toBeHidden()
  })
  test('the button under a long list takes the press, not a card scrolled out of sight', async ({ page }) => {
    await open(page)
    await prompt(page, 'GAME_TARGET', `event.cards = Array.from({ length: 30 }, (_, i) => ({ ...state.hand[0], id: 'pick-' + i, name: 'Card ' + i })); event.targets = event.cards.map((c) => c.id); event.message = 'Select a card'`)
    await page.locator('.ask-ctl .card-tile').first().click()
    await page.getByTestId('ask-go').click({ trial: true, timeout: 5_000 })
  })
})
