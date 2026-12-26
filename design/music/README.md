# The bard's music

Songs composed for XMage Prism: "The Last Barrel" (a jig), "Snow on the Old Road" (a ballad), "Lanterns on the Ferry"
(a waltz), "The Goat at the Gate" (a dance over a drone) and "The Empty Chair at Supper" (a lament). They are rendered
from notes on recorded instruments, all CC0 1.0:

- [Versilian Community Sample Library](https://github.com/sgossner/VCSL)
- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE)

The choir is the one exception: it is made from [VocalSet](https://doi.org/10.5281/zenodo.1193957) (CC BY 4.0), so its credit must stay
in `webclient/public/info/licenses.txt` and on the terms page.

| File | What it does |
|---|---|
| `fetch.py` | Downloads the needed recordings (640 MB) into `raw/`, from the file lists of both repositories in `lists/` |
| `index.py` | Measures the pitch, start and loudness of each recording into `index.json` |
| `rooms.py` | The music of the other rooms, two pieces each: `MUSIC=/m:/more python rooms.py hoard-1 /m/out`. They need more recordings of the same two libraries, `python fetch.py rooms` and `python index.py /more` in a folder of their own |
| `rooms2.py`, `rooms3.py`, `rooms4.py` | The other rooms, in the same way: manor, library, grove, winterhold; foundry, icehall, skytemple, desert; sunken, blackspire, sanctum. The title of each piece stands under its name |
| `rooms5.py`, `rooms6.py` | A third piece for every room |
| `rooms7.py` | Fourth pieces, fuller: each room has a band and a groove of its own. They also need `python fetch.py colors`, in the same folder as the recordings of `rooms` |
| `studio.py`, `books/` | From here on a song is written short: `books/<room>.py` has its tunes, chords, patterns and form, `studio.py` has the band play them, evens every layer against the tune and takes out notes that rub. `python studio.py grove -` looks at the notes only, `python studio.py grove grove-5 /m/out` renders, `python studio.py grove ts` prints the rows for `bard.ts` |
| `books/`, pieces from 26 on | Written as scores, not from one mold: each has a form of its own, parts that change speed (`tempo`, `rit`, `hold`), grow and fade (`dyn=.5>1`), and a last chord for the whole band. They take the place of the plainest pieces |
| `books/finale.py` | The last fight: two songs for every room. The drums, the running strings and the short brass are written from how a bar is counted; the tunes, chords and colors are each its own. `python studio.py finale` |
| `film.py` | The big stage, for pieces with `film=True`: sections of several desks, a tone that opens as a part grows, a crew of deep drums, a deeper hall. It needs `python fetch.py film` in the folder of `rooms`, then `python index.py /more` |
| `voices.py` | The choir (`women`, `men`, and `maids`, `monks` on a closed vowel), for pieces with `film=True`: every note is sung by up to ten people of VocalSet. `python voices.py fetch <dir>` and `python voices.py index <dir>`, with `VOICES=<dir>` |
| `voices.py`, `Pipes` | Highland bagpipes (`chanter` from G#4 to B5, `bag` for the drones) from nine CC0 notes by IowaSpaceWizard on Freesound (527268 to 527278, found through Openverse), as mono WAV files in `PIPES=<dir>/raw` |
| `band.py` | The players, their places on the stage, the hall and the final level |
| `tunes.py` | The two tunes and their arrangements, and the score (any meter) that all songs use; prints balance, clashing notes and tone for each |
| `songs.py` | More songs for the bard, on the same score: `python songs.py ferry /m/out` |
| `songs2.py` | The same: `cook` ("Nobody Pays the Cook", a reel), `donkey` ("The Donkey Knows the Way", an amble), `rope` ("Salt in the Rope", a work song) |
| `songs3.py` | The same: `dice` ("The Widow's Dice", in five), `fire` ("Put the Fire to Bed", a lullaby), `fingers` ("Ten Fingers and a Thumb", for the lute), `hat` ("The King Who Lost His Hat", a march) |
| `songs4.py` | The same: `around` ("Once Around the Table", a round for four), `magpie` ("The Magpie Has a Spoon", in seven), `barley` ("Barefoot in the Barley", for the flute) |

The folder with `raw/` and `index.json` is `/m`; `python tunes.py jig /m/out` writes a WAV file, and
`ffmpeg -i jig.wav -b:a 128k bard-jig.mp3` makes the file in `webclient/public/music`. If a song changes its tempo,
meter or length, change the numbers in `webclient/src/lib/sound/bard.ts` too: the bard's hands follow them.
The files are not in git: players hear those in the `prism-music` bucket (Cloudflare R2), at the address in `MUSIC_URL`, so a new or changed
song must be put there too.
