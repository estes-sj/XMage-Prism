"""A choir made of twenty trained singers, each recorded alone: VocalSet (Wilkins, Seetharaman, Wahl, Pardo; Zenodo 1193957), CC BY 4.0.
Unlike everything else here it asks for credit: a song with a choir in it must name VocalSet where the song is offered.

`python voices.py fetch <dir>` takes the held notes and slow scales on a, o and u out of the archive;
`python voices.py index <dir>` finds the steady notes in them (notes.json)."""
import collections, io, json, os, sys, urllib.request, zipfile
import numpy as np
from index import load

URL, SIZE = 'https://zenodo.org/api/records/1193957/files/VocalSet.zip/content', 2077087366
KINDS = {'long_tones': ('forte', 'pp', 'straight', 'messa'), 'scales': ('slow_forte', 'slow_piano', 'vibrato'), 'arpeggios': ('slow_forte', 'slow_piano', 'vibrato', 'vibrado')}
SR, HOP, WIN = 44100, 512, 2048


class Far(io.RawIOBase):
    """The archive on the server, read in pieces of a megabyte."""
    at, have = 0, (None, b'')
    seekable = readable = lambda self: True

    def tell(self):
        return self.at

    def seek(self, to, start=0):
        self.at = (0, self.at, SIZE)[start] + to
        return self.at

    def readinto(self, out):
        k = self.at >> 20
        if self.at >= SIZE:
            return 0
        if self.have[0] != k:
            ask = urllib.request.Request(URL, headers={'User-Agent': 'asset-fetch', 'Range': f'bytes={k << 20}-{min(SIZE, (k + 1) << 20) - 1}'})
            self.have = k, urllib.request.urlopen(ask, timeout=60).read()
        part = self.have[1][self.at - (k << 20):][:len(out)]
        out[:len(part)] = part
        self.at += len(part)
        return len(part)


def fetch(home):
    z = zipfile.ZipFile(io.BufferedReader(Far()))
    for i in z.infolist():
        p = i.filename.split('/')
        if len(p) == 5 and p[0] == 'FULL' and p[3] in KINDS.get(p[2], ()) and p[4][-5:] in ('a.wav', 'o.wav', 'u.wav'):
            assert '..' not in p
            to = os.path.join(home, 'raw', *p[1:])
            if not os.path.exists(to) or os.path.getsize(to) != i.file_size:
                os.makedirs(os.path.dirname(to), exist_ok=True)
                open(to, 'wb').write(z.read(i))


def track(x, sr, lo=65, hi=1250):
    """The pitch every HOP samples, as a midi number; nan where nobody holds a tone."""
    n = (len(x) - 2 * WIN) // HOP
    if n < 4:
        return np.full(1, np.nan), np.zeros(1)
    F = x[np.arange(2 * WIN)[None] + HOP * np.arange(n)[:, None]]
    r = np.fft.irfft(np.conj(np.fft.rfft(F[:, :WIN], 4 * WIN)) * np.fft.rfft(F, 4 * WIN))[:, :WIN]
    e = np.cumsum(np.pad(F ** 2, ((0, 0), (1, 0))), 1)
    e = e[:, WIN:2 * WIN] - e[:, :WIN]
    first = int(sr / hi)
    D = (2 * r / (e + e[:, :1] + 1e-9))[:, first:int(sr / lo)]
    top, out = D.max(1), np.full(n, np.nan)
    peak = (D[:, 1:-1] > D[:, :-2]) & (D[:, 1:-1] >= D[:, 2:]) & (D[:, 1:-1] > (top * .93)[:, None])
    for i in np.where((top > .8) & peak.any(1))[0]:
        k = int(np.argmax(peak[i])) + 1
        a, b, c = D[i, k - 1:k + 2]
        out[i] = 69 + 12 * np.log2(sr / (first + k + .5 * (a - c) / (a - 2 * b + c - 1e-12)) / 440)
    return out, np.sqrt((F[:, :WIN] ** 2).mean(1))


def steady(path):
    """(from, to, midi, wobble, loudness) of every note in a recording that is held for a third of a second."""
    x, sr = load(path)
    m, loud = track(x.mean(1), sr)
    k, ok = max(1, int(.18 * sr / HOP)), ~np.isnan(m)
    w = np.convolve(ok, np.ones(k), 'same')
    mean = np.convolve(np.where(ok, m, 0), np.ones(k), 'same') / np.maximum(w, 1)
    mean[w < k * .6] = np.nan
    i = 0
    while i < len(mean):
        j = i + 1
        if not np.isnan(mean[i]):
            c = mean[i]
            while j < len(mean) and abs(mean[j] - c) < .45:
                c = np.median(mean[i:j + 1])
                j += 1
            if (j - i) * HOP / sr > .35:
                own = m[i:j][ok[i:j]]
                yield round(i * HOP / sr, 3), round((j * HOP + WIN) / sr, 3), round(float(np.median(own)), 2), round(float(own.std()), 2), round(float(20 * np.log10(loud[i:j].mean() + 1e-9)), 1)
        i = j


def _index(path):
    return [(path, *n) for n in steady(path)]


def index(home):
    from multiprocessing import Pool
    os.chdir(home)
    paths = sorted(os.path.join(d, f) for d, _, fs in os.walk('raw') for f in fs)
    with Pool(2) as pool:
        notes = sum(pool.map(_index, paths, 8), [])
    json.dump(notes, open('notes.json', 'w'))
    print(len(paths), 'recordings', len(notes), 'notes')


class Choir:
    """`who`: 'female' or 'male'. `vowels`: what is sung, 'ao' open, 'u' closed. Every note is sung by up to `many` of them, each a person of their own."""
    # shared: women and maids of every song in a run are the same people, and measuring them is half the work
    held = {}

    def __init__(self, who, vowels, many=10, wide=.75, attack=.16, release=.45):
        self.home = os.environ.get('VOICES', os.environ.get('MUSIC', '/m').split(':')[0] + '/songs/voices')
        self.rng = np.random.default_rng(len(who) * 10 + len(vowels))
        self.many, self.wide, self.attack, self.release = many, wide, attack, release
        self.people = collections.defaultdict(list)
        for path, a, b, midi, wobble, loud in json.load(open(self.home + '/notes.json')):
            _, name, kind, how, file = path.split('/')
            if name.startswith(who) and file[-5] in vowels and b - a > .8 and wobble < .9:
                self.people[name].append((path, a, b, midi, wobble, 'forte' in how or how in ('messa', 'straight')))
        assert self.people, who
        self.place = {n: (i / max(1, len(self.people) - 1) - .5) * 2 * wide for i, n in enumerate(self.rng.permutation(sorted(self.people)))}

    def tone(self, path, a, b):
        """A held note, with its wandering pitch and its swells mostly taken out."""
        if (path, a) not in self.held:
            x, sr = load(self.home + '/' + path)
            x = x[int((a + .06) * sr):int((b - .06) * sr)].mean(1)
            m, _ = track(x, sr)
            ok = ~np.isnan(m)
            at = np.arange(len(m)) * HOP + WIN * .75
            mid = np.median(m[ok])
            off = np.interp(np.arange(len(x)), at[ok], m[ok] - mid)
            to = np.cumsum(2 ** (-off * .72 / 12) * sr / SR)
            y = np.interp(to[to < len(x) - 2], np.arange(len(x)), x)
            k = int(.2 * SR)
            level = np.sqrt(np.convolve(np.pad(y ** 2, k // 2, mode='reflect'), np.ones(k) / k, 'same')[k // 2:][:len(y)] + 1e-9) if len(y) > k else np.sqrt((y ** 2).mean() + 1e-9)
            self.held[path, a] = (y * .08 / level).astype(np.float32), float(mid)
        return self.held[path, a]

    def hold(self, y, n, hz):
        """`y` as long as `n`: goes round in its middle, each time where the wave fits the one before."""
        if len(y) >= n:
            return y[:n]
        fade = min(int(.22 * SR), len(y) // 3)
        out = y
        ramp = np.linspace(0, 1, fade, dtype=np.float32)
        while len(out) < n:
            back = int(self.rng.uniform(.04, .3) * (len(y) - 2 * fade))
            seek = int(2 * SR / hz) + 1
            tail = out[-fade:]
            fit = np.correlate(y[back:back + fade + seek], tail, 'valid')
            back += int(np.argmax(fit))
            r = float((y[back:back + fade] * tail).sum() / (np.sqrt((y[back:back + fade] ** 2).sum() * (tail ** 2).sum()) + 1e-9))
            join = (tail * (1 - ramp) + y[back:back + fade] * ramp) / np.sqrt((1 - ramp) ** 2 + ramp ** 2 + 2 * max(0, r) * ramp * (1 - ramp))
            out = np.concatenate([out[:-fade], join, y[back + fade:]])
        return out[:n]

    def play(self, midi, seconds, vel, curve=None, attack=None, release=None, bend=0., **_):
        while midi > 72 and not any(abs(o[3] - midi) < 4 for notes in self.people.values() for o in notes):
            midi -= 12  # too high for these voices: an octave lower, as a choir would
        n = int((seconds + (release or self.release)) * SR)
        out = np.zeros((n + SR // 8, 2), np.float32)
        hz, loud = 440 * 2 ** ((midi - 69) / 12), vel > .5
        best = []
        for name, notes in self.people.items():
            # near in pitch, long, calm, and sung as loudly as it is wanted
            cost = lambda o: abs(o[3] - midi) + 1.2 * o[4] - .5 * min(o[2] - o[1], 3) + .8 * (o[5] != loud) + self.rng.uniform(0, .4)
            near = [o for o in notes if abs(o[3] - midi) < 4]
            if near:
                o = min(near, key=cost)
                best.append((cost(o), name, o))
        best = sorted(best)[:self.many]
        assert best, ('nobody sings', midi)
        for k, (_, name, o) in enumerate(best):
            y, mid = self.tone(*o[:3])
            step = 2 ** ((midi - mid + self.rng.normal(0, .06)) / 12)
            y = self.hold(np.interp(np.arange(0, len(y) - 2, step), np.arange(len(y)), y).astype(np.float32), n, hz)
            up, down = int((attack or self.attack) * self.rng.uniform(.8, 1.4) * SR), int((release or self.release) * SR)
            up, down = min(up, n // 2), min(down, n // 2)
            y[:up] *= np.sin(np.linspace(0, np.pi / 2, up)) ** 2
            y[-down:] *= np.cos(np.linspace(0, np.pi / 2, down)) ** 2
            a = (self.place[name] + 1) * np.pi / 4
            at = int(self.rng.uniform(0, .07) * SR)
            out[at:at + n] += np.stack([y * np.cos(a), y * np.sin(a)], 1).astype(np.float32)
        out *= 1.41 * len(best) ** -.5
        if curve:
            c = np.interp(np.linspace(0, 1, len(out)), (0, .45, 1), curve).astype(np.float32)[:, None]
            from band import shape
            dark = shape(out, lambda f: -np.maximum(0, np.log2(f / 900)) * 4)
            out = (dark + (out - dark) * np.minimum(1, c)) * c
        return out * vel


class Pipes(Choir):
    """Highland bagpipes: nine notes of a chanter (Freesound, IowaSpaceWizard, CC0), a steady tone that the bag never lets go of,
    so a tune has no gaps and repeats a note only through a quick grace note. `drones` adds the three long pipes below."""

    def __init__(self, drones=False):
        self.home = os.environ.get('PIPES', os.environ.get('MUSIC', '/m').split(':')[0] + '/songs/pipes')
        self.rng, self.held, self.drones = np.random.default_rng(3), {}, drones
        self.notes = dict(Low_G=68.48, Low_A=70.77, B=72.8, C=74.69, D=75.93, E=77.94, F=79.63, High_G=80.92, High_A=82.91)

    def reed(self, midi, n):
        name = min(self.notes, key=lambda k: abs(self.notes[k] - midi))
        y, mid = self.tone(f'raw/Bagpipe_Chanter_{name}.wav', .2, 3.6)
        step = 2 ** ((midi - mid) / 12)
        return self.hold(np.interp(np.arange(0, len(y) - 2, step), np.arange(len(y)), y).astype(np.float32), n, 440 * 2 ** ((midi - 69) / 12))

    def play(self, midi, seconds, vel, **_):
        if self.drones:
            n = int((seconds + .5) * SR)
            y = sum(self.reed(midi + up + off, n) * g for up, off, g in ((0, 0, 1.), (12, .03, .6), (12, -.04, .6)))
            up, down = int(.5 * SR), int(.5 * SR)
        else:
            midi -= 12 * (midi >= 85)  # above the pipes: pipers play that note an octave lower
            assert 67 < midi < 85, ('not on the pipes', midi)
            n = int((seconds / .92 + .03) * SR)
            y = self.reed(midi, n)
            k = int(.028 * SR)
            if n > 6 * k:
                y[:k] = self.reed(min(82, midi + (5 if midi < 78 else 2)), k) * .8
            up, down = int(.006 * SR), int(.025 * SR)
        up, down = min(up, n // 2), min(down, n // 2)
        y[:up] *= np.linspace(0, 1, up)
        y[-down:] *= np.linspace(1, 0, down)
        return y * vel


if __name__ == '__main__':
    dict(fetch=fetch, index=index)[sys.argv[1]](sys.argv[2])
