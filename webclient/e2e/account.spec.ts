import { type Page, type WebSocketRoute } from '@playwright/test'
import { expect, test } from './test'
import { login, newDuel, playStep, uniqueName } from './helpers'

// Registering is optional. A registered name gets a recovery code that resets a forgotten password.

async function register(page: Page, name: string, password: string, stay = false) {
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill(password)
  if (stay) await page.getByLabel('Stay signed in on this device').check()
  await page.getByRole('button', { name: 'Create account' }).click()
  const dialog = page.getByTestId('recovery-code')
  await expect(dialog).toBeVisible()
  const code = (await page.getByTestId('recovery-code-value').textContent())!
  expect(code).toMatch(/^([A-Z2-9]{4}-){4}[A-Z2-9]{4}$/)
  await expect(dialog.getByRole('button', { name: 'Done' })).toBeDisabled()
  await page.getByTestId('recovery-saved').check()
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: 'Keep these' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  return code
}

async function signOut(page: Page) {
  await page.getByTestId('user-menu').click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
}

async function forgot(page: Page, name: string, code: string, password: string) {
  await page.getByTestId('forgot-link').click()
  const dialog = page.getByTestId('forgot-password')
  await dialog.getByLabel('Username').fill(name)
  await dialog.getByLabel('Recovery code').fill(code)
  await dialog.getByLabel('New password').fill(password)
  await dialog.getByRole('button', { name: 'Set the new password' }).click()
  return dialog
}

test('a registered name resets its password with the recovery code, which works once', async ({ page }) => {
  const name = uniqueName('rec')
  const code = await register(page, name, 'first-password')
  await signOut(page)

  // a wrong code is refused, with one message
  const dialog = await forgot(page, name, 'AAAA-BBBB-CCCC-DDDD-EEEE', 'second-password')
  await expect(page.getByRole('alert')).toContainText('do not match')
  await dialog.getByLabel('Recovery code').fill(code.toLowerCase().replace(/-/g, ' '))
  await dialog.getByRole('button', { name: 'Set the new password' }).click()

  // the right one signs in with the new password and gives a fresh code
  const fresh = (await page.getByTestId('recovery-code-value').textContent())!
  expect(fresh).not.toBe(code)
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  await signOut(page)

  // the old password no longer works, the new one does
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByPlaceholder('only if the name is registered').fill('first-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByRole('alert')).toContainText('Wrong password')
  await page.getByPlaceholder('only if the name is registered').fill('second-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  await signOut(page)

  // the old code is spent
  await forgot(page, name, code, 'third-password')
  await expect(page.getByRole('alert')).toContainText('do not match')
})

test('a player downloads their data and deletes the account, and the name is free', async ({ page }) => {
  const name = uniqueName('del')
  await register(page, name, 'first-password')
  await page.getByTestId('settings-button').click()
  await page.getByTestId('settings').getByRole('button', { name: 'Account', exact: true }).click()
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download my data' }).click()
  const text = await (await file).createReadStream().then(async (s) => (await s.toArray()).join(''))
  expect(JSON.parse(text)).toMatchObject({ name, decks: [], friends: { friends: [] } })

  await page.getByRole('button', { name: 'Delete my account' }).click()
  const dialog = page.getByTestId('delete-account')
  await dialog.getByLabel('Password').fill('not-my-password')
  await dialog.getByRole('button', { name: 'Delete my account' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Wrong password')
  await dialog.getByLabel('Password').fill('first-password')
  await dialog.getByRole('button', { name: 'Delete my account' }).click()
  await expect(page.getByTestId('notice')).toContainText('deleted')

  // the name is free: it can be registered again, and is a new account
  await register(page, name, 'other-password')
})

test('the terms and the privacy page open without signing in', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('agree').getByRole('link', { name: 'Terms' }).click()
  await expect(page.getByRole('heading', { name: 'Terms of use' })).toBeVisible()
  for (const link of ['licenses of XMage Prism, XMage', 'libraries in this page', 'fonts']) {
    const file = await page.request.get((await page.getByRole('link', { name: link }).getAttribute('href'))!)
    expect(await file.text()).toContain('Copyright')
  }
  await page.getByRole('link', { name: 'Privacy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Privacy', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back' }).click()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
})

test('a signed in player changes the password and asks for a new code', async ({ page }) => {
  const name = uniqueName('chg')
  const code = await register(page, name, 'first-password')
  await page.getByTestId('user-menu').click()
  await page.getByTestId('account-button').click()
  const dialog = page.getByTestId('account')
  await dialog.getByLabel('Current password').fill('not-my-password')
  await dialog.getByLabel('New password').fill('second-password')
  await dialog.getByRole('button', { name: 'Change password' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Wrong password')
  await dialog.getByLabel('Current password').fill('first-password')
  await dialog.getByRole('button', { name: 'Change password' }).click()
  const changed = (await page.getByTestId('recovery-code-value').textContent())!
  expect(changed).not.toBe(code)
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()

  await page.getByTestId('user-menu').click()
  await page.getByTestId('account-button').click()
  await page.getByTestId('account').getByLabel('Current password').fill('second-password')
  await page.getByTestId('account').getByRole('button', { name: 'New recovery code' }).click()
  const renewed = (await page.getByTestId('recovery-code-value').textContent())!
  expect(renewed).not.toBe(changed)
})

test('after five wrong codes the name is locked for a while, even for the right code', async ({ page }) => {
  const name = uniqueName('lck')
  const code = await register(page, name, 'first-password')
  await signOut(page)
  const dialog = await forgot(page, name, 'AAAA-BBBB-CCCC-DDDD-EEEE', 'second-password')
  for (let i = 1; i < 5; i++) await dialog.getByRole('button', { name: 'Set the new password' }).click()
  await dialog.getByLabel('Recovery code').fill(code)
  await expect(async () => {
    await dialog.getByRole('button', { name: 'Set the new password' }).click()
    await expect(page.getByRole('alert')).toContainText('Too many wrong codes', { timeout: 1000 })
  }).toPass({ timeout: 10_000 })
})

test('after five wrong passwords the name is locked for a while, even for the right password', async ({ page }) => {
  const name = uniqueName('pwl')
  await register(page, name, 'first-password')
  await signOut(page)
  await page.getByPlaceholder('Pick any name').fill(name)
  for (let i = 0; i < 5; i++) {
    await page.getByPlaceholder('only if the name is registered').fill(`wrong-password-${i}`)
    await page.getByRole('button', { name: 'Enter the lobby' }).click()
    await expect(page.getByRole('alert')).toContainText('Wrong password')
    await page.getByRole('alert').click()
  }
  await page.getByPlaceholder('only if the name is registered').fill('first-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByRole('alert')).toContainText('Too many wrong passwords')
})

test('playing without registering still works, and shows no account button', async ({ page }) => {
  await login(page, uniqueName('anon'))
  await expect(page.getByTestId('account-button')).toHaveCount(0)
})

test('decks made as a guest come along when the name is registered, and follow it to another browser', async ({ page, browser }) => {
  const name = uniqueName('dck')
  const decksPage = async (p: Page) => {
    await p.getByTestId('nav-decks').click()
    await expect(p.getByTestId('deck-store')).toBeVisible()
  }
  const saveOne = async (p: Page) => {
    await p.getByTestId('nav-decks').click()
    await p.getByTestId('shelf-tab').click()
    await p.getByTestId('shelf').getByRole('button', { name: 'Save a copy' }).first().click()
    await expect(p.getByText('is in your decks now')).toBeVisible()
    await p.getByRole('button', { name: /^All/ }).click()
  }
  await login(page, name)
  await saveOne(page)
  await expect(page.getByTestId('deck-store')).toContainText('1/50 saved in this browser only')
  await signOut(page)
  await register(page, name, 'goblin-king-1')
  await decksPage(page)
  await expect(page.getByTestId('deck-store')).toContainText('1/50 saved on the server')
  await expect(page.getByTestId('decks-offer')).toHaveCount(0)

  const mine = await page.evaluate(() => JSON.parse(localStorage.getItem('xmage.decks.v2')!)[0].name as string)

  // a second account made in this browser gets them too
  await signOut(page)
  await register(page, uniqueName('sec'), 'goblin-king-1')
  await decksPage(page)
  await expect(page.getByTestId('deck-store')).toContainText('1/50 saved on the server')

  // a browser with nothing in it, as a private window: the account's deck is there
  const other = await browser.newContext()
  const p = await other.newPage()
  const signIn = async (who: string) => {
    await p.goto('/')
    await p.getByPlaceholder('Pick any name').fill(who)
    const pw = p.getByPlaceholder('only if the name is registered')
    if (!(await pw.isVisible())) await p.getByText('I have an account').click()
    await pw.fill('goblin-king-1')
    await p.getByRole('button', { name: 'Enter the lobby' }).click()
  }
  await p.addInitScript(() => {
    if (location.protocol === 'about:') return
    localStorage.setItem('xmage.decks.v2', JSON.stringify([{ name: 'Left here', text: '4 Lightning Bolt\n56 Mountain', cards: 60, updated: 1 }]))
    // as players have it: a deck chosen, and the list to paste into closed (the other tests start with it open)
    localStorage.setItem('xmage.deckText', '60 Mountain')
    localStorage.setItem('xmage.editList', '0')
  })
  const chip = (deck: string) => p.locator(`.deck-chip[title="${deck}"]`)
  await signIn(name)
  // on the page that opens, not only after a look at the Decks page: the account's decks, none that lie in this browser
  await expect(chip(mine)).toBeVisible()
  await expect(chip('Left here')).toHaveCount(0)
  await decksPage(p)
  await expect(p.getByTestId('deck-store')).toContainText('1/50 saved on the server')
  await signOut(p)

  // a password for a name nobody registered lets you in as a guest, and says so
  await signIn(uniqueName('nob'))
  await expect(p.getByText(/Nobody has registered/)).toBeVisible()
  await expect(chip('Left here')).toBeVisible()
  await expect(chip(mine)).toHaveCount(0)
  await other.close()
})

test('the Decks page offers the decks that are only in this browser', async ({ page }) => {
  const name = uniqueName('off')
  await register(page, name, 'goblin-king-1')
  await page.evaluate(() => localStorage.setItem('xmage.decks.v2', JSON.stringify([{ name: 'Old burn', text: '4 Lightning Bolt\n56 Mountain', cards: 60, updated: 1 }])))
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('decks-offer').getByRole('button', { name: 'Copy to my account' }).click()
  await expect(page.getByTestId('decks-offer')).toHaveCount(0)
  await expect(page.getByTestId('deck-store')).toContainText('1/50 saved on the server')
})

async function passwordIn(page: Page, name: string, password: string, stay: boolean) {
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill(name)
  const pw = page.getByPlaceholder('only if the name is registered')
  if (!(await pw.isVisible())) await page.getByText('I have an account').click()
  await pw.fill(password)
  if (stay) await page.getByLabel('Stay signed in on this device').check()
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
}

test('a guest creates an account in the lobby, stays signed in after a reload, and signing out ends that', async ({ page }) => {
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  await page.routeWebSocket(/\/ws$/, (ws) => sockets.push({ page: ws, server: ws.connectToServer() }))
  const name = uniqueName('new')
  await login(page, name)
  await page.getByTestId('nav-decks').click()
  await page.getByTestId('shelf-tab').click()
  await page.getByTestId('shelf').getByRole('button', { name: 'Save a copy' }).first().click()
  await expect(page.getByText('is in your decks now')).toBeVisible()
  await page.getByTestId('user-menu').click()
  await page.getByTestId('create-account-button').click()
  const dialog = page.getByTestId('create-account')
  await dialog.getByLabel('Password').fill('goblin-king-1')
  await dialog.getByLabel('Stay signed in on this device').check()
  await dialog.getByRole('button', { name: 'Create account' }).click()
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await expect(page.getByTestId('account')).toHaveCount(0)
  await page.getByRole('button', { name: /^All/ }).click()
  await expect(page.getByTestId('deck-store')).toContainText('1/50 saved on the server')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('goblin-king-1')

  for (let i = 0; i < 2; i++) {
    await page.reload()
    await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  }
  // the connection drops with no password in the page: the saved sign-in brings it back
  const before = sockets.length
  await sockets[before - 1].server.close()
  await sockets[before - 1].page.close()
  await expect.poll(() => sockets.length).toBeGreaterThan(before)
  await expect(page.getByText(/Reconnecting|connection was lost/i)).toHaveCount(0)
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()

  await signOut(page)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
  await page.waitForTimeout(2000)
  await expect(page.getByText(`Signed in as ${name}`)).toHaveCount(0)
})

test('the sign-in page goes to creating an account and back, and keeps what was typed', async ({ page }) => {
  await page.goto('/')
  await page.getByPlaceholder('Pick any name').fill('Typed')
  // the test setup opens the password part: one box, Stay signed in
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill('goblin-king-1')
  await expect(page.getByTestId('forgot-link')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toHaveCount(0)
  await page.getByTestId('create-toggle').click()
  await expect(page.getByPlaceholder('only if the name is registered')).toHaveValue('goblin-king-1')
  await expect(page.getByPlaceholder('Pick any name')).toHaveValue('Typed')
  await expect(page.getByTestId('forgot-link')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
})

test('without the tick a reload asks for the password again', async ({ page }) => {
  await register(page, uniqueName('nos'), 'goblin-king-1')
  await page.reload()
  await page.waitForTimeout(2000)
  await expect(page.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
})

test('a second tab waits, and signing out everywhere else ends the other browser for good', async ({ page, browser }) => {
  const name = uniqueName('two')
  await register(page, name, 'goblin-king-1')
  await signOut(page)
  await passwordIn(page, name, 'goblin-king-1', true)
  const tab = await page.context().newPage()
  await tab.goto('/')
  await tab.waitForTimeout(2500)
  await expect(tab.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
  await expect(tab.getByTestId('other-tab')).toContainText(name)
  await expect(tab.getByLabel('Stay signed in on this device')).toBeChecked()
  // one press is enough, with no password
  await tab.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(tab.getByText(`Signed in as ${name}`)).toBeAttached()
  // now this is the signed-in tab: a refresh comes back by itself while the first one is still open
  for (let i = 0; i < 2; i++) {
    await tab.reload()
    await expect(tab.getByText(`Signed in as ${name}`)).toBeAttached()
  }
  await page.close()

  const other = await browser.newContext()
  const p = await other.newPage()
  await passwordIn(p, name, 'goblin-king-1', true)
  await p.getByTestId('user-menu').click()
  await p.getByTestId('account-button').click()
  await p.getByRole('button', { name: 'Sign out everywhere else' }).click()
  await expect(p.getByText('only this browser is signed in')).toBeVisible()
  await expect(tab.getByRole('alert')).toContainText('signed out from another browser')
  await expect(tab.getByRole('button', { name: 'Enter the lobby' })).toBeVisible()
  // a browser that was closed at the time finds out on its next visit, and forgets the token
  await tab.evaluate((name) => localStorage.setItem('xmage.signIn', JSON.stringify({ name, token: 'ended' })), name)
  await tab.reload()
  await expect(tab.getByRole('alert')).toContainText('saved sign-in has ended')
  expect(await tab.evaluate(() => localStorage.getItem('xmage.signIn'))).toBeNull()
  await p.reload()
  await expect(p.getByText(`Signed in as ${name}`)).toBeAttached()
  await other.close()
})

test('a reload in a game comes straight back to the board for a player who stays signed in', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await register(page, uniqueName('gam'), 'goblin-king-1', true)
  await page.getByRole('button', { name: /Load: Mono red/ }).click()
  await newDuel(page)
  await page.getByTestId('create-table').click()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  for (let i = 0; i < 6; i++) {
    await playStep(page).catch(() => undefined)
    await page.waitForTimeout(300)
  }
  await page.reload()
  await expect(page.getByTestId('board')).toBeVisible({ timeout: 30_000 })
  // and the browser's Back still stays in the game
  await page.goBack()
  await expect(page.getByTestId('notice')).toContainText('still in the game')
  await expect(page.getByTestId('board')).toBeVisible()
  // a slow start may still show the opening hand, which covers the bar
  await expect(page.locator(':is(.hand, [data-testid=opening-hand]) .card-tile:visible').first()).toBeVisible({ timeout: 20_000 })
})

test('after a new password a dropped connection comes back with it, and a reload too', async ({ page }) => {
  const sockets: { page: WebSocketRoute; server: WebSocketRoute }[] = []
  await page.routeWebSocket(/\/ws$/, (ws) => sockets.push({ page: ws, server: ws.connectToServer() }))
  const name = uniqueName('npw')
  await register(page, name, 'goblin-king-1', true)
  await page.getByTestId('user-menu').click()
  await page.getByTestId('account-button').click()
  const dialog = page.getByTestId('account')
  await dialog.getByLabel('Current password').fill('goblin-king-1')
  await dialog.getByLabel('New password').fill('second-password')
  await dialog.getByRole('button', { name: 'Change password' }).click()
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  const before = sockets.length
  await sockets[before - 1].server.close()
  await sockets[before - 1].page.close()
  await expect.poll(() => sockets.length, { timeout: 15_000 }).toBeGreaterThan(before)
  await expect(page.getByText(/reconnecting/i)).toHaveCount(0, { timeout: 15_000 })
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
})

const themeOf = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('xmage.settings.v1')!) as { ui: { theme: string } }).ui.theme)
const pickTheme = (page: Page, theme: string) => page.evaluate((t) => {
  const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}') as { ui?: object }
  localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, theme: t } }))
}, theme)
async function signIn(page: Page, name: string, password: string) {
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByPlaceholder('only if the name is registered').fill(password)
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(page.getByText(`Signed in as ${name}`)).toBeAttached()
}

test('settings move into the account: a new browser has them without the setup, one with its own is asked', async ({ page, browser }) => {
  const name = uniqueName('set')
  await page.goto('/')
  await pickTheme(page, 'island')
  await register(page, name, 'first-password')
  // the first save goes out with the sign-in
  await expect.poll(() => page.evaluate(() => localStorage.getItem('xmage.accountSettings'))).toContain('island')
  await signOut(page)

  // a private window: nothing kept here, the first-time setup would open for a new name
  const fresh = await browser.newContext()
  const other = await fresh.newPage()
  await other.addInitScript(() => sessionStorage.getItem('seen') ?? (localStorage.removeItem('xmage.setupDone'), sessionStorage.setItem('seen', '1')))
  await other.goto('/')
  await signIn(other, name, 'first-password')
  await expect.poll(() => themeOf(other)).toBe('island')
  await expect(other.getByTestId('first-setup')).toHaveCount(0)
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'island')
  await signOut(other)
  await fresh.close()

  // a browser with choices of its own, never signed in to an account
  const own = await browser.newContext()
  const third = await own.newPage()
  await third.goto('/')
  await pickTheme(third, 'coffee')
  await third.reload()
  await signIn(third, name, 'first-password')
  const ask = third.getByRole('dialog', { name: 'Which settings do you want?' })
  await expect(ask).toBeVisible()
  expect(await themeOf(third)).toBe('coffee')
  await ask.getByRole('button', { name: 'This browser’s' }).click()
  await expect.poll(() => third.evaluate(() => localStorage.getItem('xmage.accountSettings'))).toContain('coffee')
  await signOut(third)
  await own.close()

  // and the first browser follows, unasked
  await signIn(page, name, 'first-password')
  await expect.poll(() => themeOf(page)).toBe('coffee')
  await expect(page.getByRole('dialog', { name: 'Which settings do you want?' })).toHaveCount(0)
})

test('a new account in a browser with settings may start fresh with the setup', async ({ page }) => {
  const name = uniqueName('fre')
  await page.goto('/')
  await pickTheme(page, 'island')
  await page.reload()
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByTestId('create-toggle').click()
  await page.getByPlaceholder('at least 8 characters').fill('first-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByTestId('recovery-saved').check()
  await page.getByTestId('recovery-code').getByRole('button', { name: 'Done' }).click()
  await page.getByRole('dialog', { name: 'Which settings do you want?' }).getByRole('button', { name: 'Start the setup' }).click()
  await expect(page.getByTestId('first-setup')).toBeVisible()
  await expect.poll(() => themeOf(page)).not.toBe('island')
  await page.getByTestId('setup-skip').click()
  await expect(page.getByTestId('nav-replays')).toBeVisible()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('xmage.accountSettings'))).not.toContain('island')
})

test('the gauntlet of one account does not show in another account of the same browser', async ({ page }) => {
  // as a version before accounts were apart kept it
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.removeItem('xmage.apart')
    localStorage.setItem('xmage.runs.v1', JSON.stringify({ gauntlet: { kind: 'gauntlet', results: ['won'], deck: '', deckName: 'Goblins', life: 13, gameId: null } }))
  })
  const name = uniqueName('runA')
  const tile = page.getByTestId('gauntlet')
  await register(page, name, 'first-password')
  await expect(tile).toContainText('You start at 13 life')
  await signOut(page)
  await register(page, uniqueName('runB'), 'first-password')
  await expect(tile).toContainText('Five computers in a row')
  await signOut(page)
  await login(page, uniqueName('runG'))
  await expect(tile).toContainText('Five computers in a row')
  await signOut(page)
  await page.getByPlaceholder('Pick any name').fill(name)
  await page.getByPlaceholder('only if the name is registered').fill('first-password')
  await page.getByRole('button', { name: 'Enter the lobby' }).click()
  await expect(tile).toContainText('You start at 13 life')
})
