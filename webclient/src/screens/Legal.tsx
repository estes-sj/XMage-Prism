import type { ReactNode } from 'react'
import { FAN_NOTICE, useContact, useDiscordUrl } from '../lib/useDocs'

/** the day the words below last changed; a change players should hear of also goes into lib/legal.ts */
const DATE = 'December 31, 2026'

/** Who to write to: the server's SERVER_CONTACT, or the Feedback dialog, which a guest can use too. */
function Contact() {
  const contact = useContact()
  const discord = useDiscordUrl()
  return (
    <>
      {contact ? (
        <b>{contact}</b>
      ) : (
        <>
          <b>Send feedback</b> in the menu under your name (you can sign in as a guest for that)
        </>
      )}
      {discord && (
        <>
          , or our{' '}
          <a href={discord} target="_blank" rel="noreferrer">
            Discord server
          </a>
        </>
      )}
    </>
  )
}

function Terms() {
  return (
    <>
      <p>
        XMage Prism is free, open source software that anyone can run. These terms are between you and the people who run this server (“we”). By signing in, as a guest or with an account, you agree to them. If you do not agree, please do not use the server.
      </p>
      <h2>Who may play</h2>
      <p>You must be at least 13 years old, or older if the law where you live asks for it. If you are under 18, ask a parent or guardian first. Playing is free.</p>
      <h2>Your account</h2>
      <p>
        You do not need one. If you make one, keep the password and the recovery code to yourself: whoever has them has the account. You can delete it at any time under Settings, Account. We may close an account that breaks these terms.
      </p>
      <h2>How to behave</h2>
      <ul>
        <li>No harassment, threats, hate or sexual content, in the chat, in names or in pictures.</li>
        <li>Do not pretend to be someone else, and do not share private details of other people.</li>
        <li>Do not cheat, attack or overload the server, or get around its limits. Tell us about a hole you find.</li>
        <li>Programs may play only with a key from us.</li>
      </ul>
      <p>You can mute or report a player by clicking their name. We may remove content, and block players who break these rules.</p>
      <h2>What you upload</h2>
      <p>
        Your decks, messages and token pictures stay yours. You let us store them and show them to other players, as far as running the game needs it. Only upload what you have the right to use. If something here infringes your copyright, write to us with what it is and where you saw it, and we look into it and remove it where that is right.
      </p>
      <h2>Magic: The Gathering</h2>
      <p>{FAN_NOTICE} Card images and card data come from Scryfall, which does not endorse this project.</p>
      <h2>Other servers and sites</h2>
      <p>If you sign in on another XMage server through this page, or follow a link to another site, the rules of that place apply there.</p>
      <h2>No warranty</h2>
      <p>
        The server is offered as it is. It can have bugs, be down, lose data or close, so keep a copy of the decks you care about. As far as the law allows, we are not liable for damage from using it. Nothing here takes away rights the law gives you as a consumer.
      </p>
      <h2>Changes</h2>
      <p>If these terms change, the new ones appear here with a new date. If you go on playing after that, they apply to you.</p>
      <h2>The software</h2>
      <p>
        The code has its own license, MIT, which these terms do not limit. See the <a href="/info/licenses.txt">licenses of XMage Prism, XMage, the rooms and the music</a>, of the <a href="/info/web-licenses.txt">libraries in this page</a> and of the{' '}
        <a href="/info/fonts-license.txt">fonts</a>.
      </p>
      <p>
        The choir in some of the songs is made from the voices of <a href="https://doi.org/10.5281/zenodo.1193957" target="_blank" rel="noreferrer">VocalSet</a> by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo
        (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>), cut, tuned and mixed by us.
      </p>
      <h2>Contact</h2>
      <p>
        <Contact />.
      </p>
    </>
  )
}

// keep it true: a new store of player data, or a new outside service, belongs here and in the gateway's AccountData
const KEPT: [string, string, string][] = [
  ['Your name', 'To show who plays', 'A guest’s: while you are signed in, and in the lists below. An account’s: until you delete it'],
  ['Password, recovery code, “stay signed in”', 'To know it is you. Only hashes are kept, so nobody can read them back', 'Until you delete the account. A saved sign-in ends 30 days after its last use'],
  ['Decks, settings, saved setups, friends, your last 500 games, token pictures', 'So you find them in every browser', 'Until you delete them or the account. Token pictures a guest uploads stay until they are deleted'],
  ['The day you made your account, the day of your last visit and how long you were signed in, in all', 'To count how many players come back and see how the server is used. The people who run the server can see them for each account', 'Until you delete the account'],
  ['Finished games and their replays', 'Everyone signed in can see who played whom, and watch', 'About a week, longer while a player keeps the replay with a star'],
  ['Match results and counts per name', 'For player statistics. The people who run the server can see each name’s finished matches: when and how long, the game type, the commander, who else played, who won and who left, and what that adds up to', 'An account’s: until you delete it. A guest’s: until you ask us to delete them'],
  ['Saved boards of running games', 'To bring a game back after a restart', '30 days'],
  ['Chat', 'To show it to the others. Lines between you and a player go along when one of you reports the other', 'Not saved, except in a report'],
  ['Feedback and reports: your text, pictures, name, IP address and the contact you typed; with feedback also your browser, device, screen size and graphics settings', 'To answer you and to fix things', 'Until you delete the account or ask us to delete them'],
  ['Answers to your feedback, in your inbox', 'So only you read them', 'The last 50, until you delete the account. A guest’s belong to the browser and go 30 days after the last feedback or answer'],
  ['Your IP address', 'To limit wrong passwords and spam, and to check that you are a person', 'In memory while the server runs; saved only with feedback'],
  ['Errors of the page: what broke, the browser and version', 'To fix bugs. No name and no IP address', 'Until newer ones take their place'],
  [
    'Counts without a name. For each finished game: the day, format, the room or flat background and changes of it, length, and for each seat a person or a computer, commander, colors, bracket and result, and for a person the kind of device, its system, the browser, whether the page was opened as an app and whether the board was 2D or 3D. For each day: how many players, how many signed in on another XMage server from here, new accounts, tables, games and errors, how many were here at each hour, and how many play on a touch screen, in 3D, in High detail or with songs, how many changed each setting and to what, how questions of the page were answered (such as whether to switch to High detail), and how often each song was skipped',
    'To see what people play and what needs fixing',
    'For good. No name or IP address is in them, and a game has its day only, so they stay when you delete the account',
  ],
  ['Server log: names and when they signed in', 'To run the server', 'Until the log is cleared, usually with an update'],
]

function Privacy() {
  return (
    <>
      <p>
        This page says what this server knows about you. It is run by the people behind it (“we”), not by a company called XMage Prism. No ads, no selling of data, and no email address needed.
      </p>
      <h2>What is kept, why and for how long</h2>
      <table>
          <thead>
            <tr>
              <th scope="col">What</th>
              <th scope="col">Why</th>
              <th scope="col">How long</th>
            </tr>
          </thead>
          <tbody>
            {KEPT.map(([what, why, long]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{why}</td>
                <td>{long}</td>
              </tr>
            ))}
          </tbody>
      </table>
      <p>Backups, and the logs of a web server in front of this one, may hold some of this a while longer.</p>
      <h2>In your browser</h2>
      <p>
        Your settings, a guest’s decks, your name, the saved sign-in and the key to a guest’s inbox are kept in your browser’s storage, because the page needs them. We set no tracking cookies. Clearing the site’s data in your browser removes them.
      </p>
      <h2>Who else gets something</h2>
      <p>Which of these are in use depends on how this server is set up.</p>
      <ul>
        <li>
          <b>Cloudflare</b> can stand in front of the server, check that you are a person (Turnstile) and count visits. It sees your IP address and browser, and may set a cookie it needs for that. See{' '}
          <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">
            its privacy policy
          </a>
          .
        </li>
        <li>
          <b>The songs of the rooms</b> can come from another site, which then sees your IP address and browser. The project’s own songs are kept at Cloudflare.
        </li>
        <li>
          <b>Discord</b>: feedback and reports can be posted to a private channel of the people who run the server, with your name, text, pictures, the contact you typed and, with feedback, your browser and device, not your IP address.
        </li>
        <li>
          <b>Scryfall, Moxfield, Archidekt and OpenAI</b>: the server asks them for card pictures, decks you link to and card ideas. They get the card or link asked for, not your name or IP address.
        </li>
        <li>
          <b>Another XMage server</b>, only if you choose it when you sign in: it gets the name and password you typed and all you do there.
        </li>
      </ul>
      <p>We also hand data over when the law makes us.</p>
      <h2>Your rights</h2>
      <p>
        With an account, open Settings, Account: <b>Download my data</b> gives you what is kept under your name, and <b>Delete my account</b> removes it at once. Your name then stays only in other players’ own game records, in finished games and saved boards until those run out, in the log, in backups, and in feedback already sent to Discord. The counts without a name stay too. Ask us if you want that gone too, or if you play as a guest.
      </p>
      <p>
        Where the GDPR or a similar law applies, we use your data to run the game you asked for (contract) and to keep the server safe and working (legitimate interest). You can ask to see, correct, delete, limit or take along your data, object to its use, and complain to your data protection authority.
      </p>
      <h2>Children</h2>
      <p>The server is not for children under 13. If you think one has an account here, tell us and we delete it.</p>
      <h2>Changes and contact</h2>
      <p>
        A change to this page appears here with a new date. Questions and requests: <Contact />.
      </p>
    </>
  )
}

/** `#/terms` and `#/privacy`, readable without signing in. */
export default function Legal({ page }: { page: 'terms' | 'privacy' }) {
  const other: ReactNode = page === 'terms' ? <a href="#/privacy">Privacy</a> : <a href="#/terms">Terms</a>
  return (
    <div className="gallery" data-testid="legal">
      <main className="legal">
        <header className="gallery-head">
          <h1 className="wordmark">{page === 'terms' ? 'Terms of use' : 'Privacy'}</h1>
          <span>
            {other} · <a href="#/">Back</a>
          </span>
        </header>
        <p className="muted small-text">Last changed {DATE}</p>
        {page === 'terms' ? <Terms /> : <Privacy />}
      </main>
    </div>
  )
}
