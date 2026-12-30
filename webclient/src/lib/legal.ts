import { create } from 'zustand'

/** The last change to the Terms or Privacy page that players should hear of, and what it was. A typo needs no new one, only DATE in Legal.tsx. */
export const LEGAL_CHANGE = {
  id: '2026-12-30-matches',
  date: 'December 30, 2026',
  what: 'Our Privacy page',
  href: '#/privacy',
  items: [
    'New: the people who run the server can see the finished matches of each name: when, which game type, the commander, who else played, who won, and whether somebody left.',
    'With an account, how long you were signed in is kept as one total. The people who run the server can see it, with the day you made the account and the day of your last visit.',
    'For each name they can also see the games won, the game types, the time in matches and the days of them, not only how many games.',
    'The server counts, without names, which settings players change, and how they answer the page’s own questions, such as whether to switch to High detail.',
    'Feedback also sends your browser, device, screen size and graphics settings. The form shows them before you send.',
    'Answers to your feedback are kept in your inbox: with an account until you delete it, for a guest up to 30 days.',
    'The server counts games and visits without names: for example the format, the room, the commanders and who won, a person or a computer.',
    'The songs of the rooms can come from another site, which then sees your IP address and browser.',
  ],
}

const KEY = 'xmage.legalSeen'

/** Whether to tell this browser: it was here before the change. A new one signs in under the line that links both pages. */
export function legalNews(): boolean {
  try {
    if (localStorage.getItem(KEY) === LEGAL_CHANGE.id) return false
    if (localStorage.getItem('xmage.username')) return true
    localStorage.setItem(KEY, LEGAL_CHANGE.id)
  } catch {
    // a browser that keeps nothing would be told every time
  }
  return false
}

// read as the page loads, before a new player's first sign-in saves their name
export const useLegalNews = create<{ news: boolean }>(() => ({ news: legalNews() }))

export function legalSeen() {
  useLegalNews.setState({ news: false })
  try {
    localStorage.setItem(KEY, LEGAL_CHANGE.id)
  } catch {
    // shown again next time
  }
}
