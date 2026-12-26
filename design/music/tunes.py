"""tunes.py [jig|ballad] <outdir>: the bard's first two tunes, composed for XMage Prism and arranged for a small tavern
band, and the score that all his songs (songs.py) are written with.

These two have six eighths in every bar, other songs say how many. The client moves the bard's hands from the same numbers (webclient/src/lib/sound/bard.ts)."""
import sys, wave
import numpy as np
import band
from band import rng, SR

STEP = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
CHORD = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'sus': (0, 5, 7), '9': (0, 4, 7, 14), '5': (0, 7),
         'maj7': (0, 4, 7, 11), 'm9': (0, 3, 7, 14), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'dim': (0, 3, 6), 'm7b5': (0, 3, 6, 10), 'aug': (0, 4, 8), 'lyd': (0, 4, 7, 18)}


def pitch(name):
    sharp = {'#': 1, 'b': -1}.get(name[1:2], 0)
    return 12 * (int(name[-1]) + 1) + STEP[name[0]] + sharp


def tune(text, size=6):
    """'d4:2 f4 | …' gives a list of bars of `size` eighths: (eighth in the bar, midi or None, eighths)."""
    out = []
    for bar in text.replace('\n', ' ').split('|'):
        at, row = 0, []
        for word in bar.split():
            name, _, long = word.partition(':')
            long = float(long) if '.' in long else int(long or 1)
            row.append((at, None if name == '-' else pitch(name), long))
            at += long
        assert at == size, (bar, at)
        out.append(row)
    return out


def chord(name):
    root = STEP[name[0].lower()] + {'#': 1, 'b': -1}.get(name[1:2], 0)
    return root, [(root + s) % 12 for s in CHORD[name[2 if name[1:2] in ('#', 'b') else 1:]]]


def chords(text, parts=2):
    """One name a bar, or several joined by '/' for its halves, or thirds: 'G/D' in three parts is G G D."""
    rows = [b.split('/') for b in text.split()]
    return [[chord(c) for c in (r * parts if len(r) == 1 else [r[0]] * (parts - len(r)) + r)[:parts]] for r in rows]


def lifted(harmony, by):
    """The same chords in another key."""
    return [[((root + by) % 12, [(n + by) % 12 for n in notes]) for root, notes in row] for row in harmony]


class Score:
    def __init__(self, eighth, lilt=(0, 0, 0), size=6, beat=3, sway=0., slow=None):
        """`size` eighths a bar, `beat` eighths a beat. `sway`: seconds a phrase leans back in its middle.
        `slow`: (first bar, seconds) of the last bars' slowing down."""
        self.eighth, self.lilt, self.parts = eighth, lilt, {}
        self.size, self.beat, self.sway, self.slow = size, beat, sway, slow
        self.last = {}

    def time(self, at):
        whole = int(np.floor(at))
        t = (at + self.lilt[whole % len(self.lilt)] * (1 - (at - whole))) * self.eighth
        t += self.sway * np.sin(np.pi * (at / (4 * self.size) % 1)) ** 2
        if self.slow and at > self.slow[0] * self.size:
            t += self.slow[1] * ((at / self.size - self.slow[0]) / 4) ** 2
        return t

    def add(self, who, at, midi, long, vel, loose=.007, **extra):
        t = self.time(at) + float(np.clip(rng.normal(0, loose), -2 * loose, 2 * loose)) + .03
        self.parts.setdefault(who, []).append((t, midi, max(.05, self.time(at + long) - self.time(at)), float(np.clip(vel * rng.normal(1, .05), .05, 1)), extra))

    def melody(self, who, bar, bars, vel=.7, up=0, ornaments=0., legato=.97, swell=0.):
        """Plays the line with the weight of the bar, breath between phrases, cuts and rolls."""
        size, beat = self.size, self.beat
        flat = [(b * size + at, m, long) for b, row in enumerate(bars) for at, m, long in row]
        before = None
        for k, (at, m, long) in enumerate(flat):
            if m is None:
                before = None
                continue
            m += up
            here = bar * size + at
            strong = 1.08 if at % size == 0 else 1.0 if at % beat == 0 else .86 if at % beat == 1 else .92
            phrase = 1 + .07 * np.sin(np.pi * ((at % (4 * size)) / (4 * size))) + swell * at / (len(bars) * size)
            v = vel * strong * phrase
            bowed = who in ('fiddle', 'cello', 'viola', 'tenor', 'recorder', 'flute', 'horn', 'bone', 'tuba', 'bassoon')
            end = at % (4 * size) + long >= 4 * size
            hold = long * (.86 if end and long < 6 else legato)
            extra = {}
            if bowed and before is not None and at % beat:
                # slurred: starts inside the tone
                extra = dict(attack=.02, skip={'fiddle': .3, 'cello': .3, 'viola': .3}.get(who, .07))
            above = m + (2 if (m + 2) % 12 in self.scale else 1)
            below = m - (2 if (m - 2) % 12 in self.scale else 1)
            if ornaments and long >= 3 and rng.random() < ornaments:
                # a roll: the note, a cut above, the note, a tap below, the note
                g = .17
                for a, p, l, w in ((0, m, 1, 1), (1, above, g, .7), (1 + g, m, 1 - g, .9), (2, below, g, .7), (2 + g, m, hold - 2 - g, .95)):
                    self.add(who, here + a, p, l, v * w, loose=.003, **(dict(attack=.008) if bowed and a else {}))
            elif ornaments and long >= 2 and rng.random() < ornaments:
                self.add(who, here, above, .16, v * .7, loose=.002, **(dict(attack=.006) if bowed else {}))
                self.add(who, here + .16, m, hold - .16, v, loose=.002, **(dict(attack=.01) if bowed else {}))
            else:
                self.add(who, here, m, hold, v, **extra)
            if who == 'fiddle' and self.lilt[1] and (at % beat == 0 or long == 1):
                # the bite of the bow in a dance
                self.add('bow', here, m, .8, v * .5, loose=.002)
            before = m

    def second(self, who, bar, bars, harmony, vel, up=0, gap=3):
        """A second voice under the tune: about a third or a sixth below, on a note of the chord where it counts."""
        rows = []
        for b, row in enumerate(bars):
            new = []
            for at, m, long in row:
                if m is None:
                    new.append((at, None, long))
                    continue
                notes = harmony[b][int(at * len(harmony[b]) // self.size)][1]
                pool = notes if at % self.beat == 0 or long > 1 else self.scale
                p = m - gap
                while p % 12 not in pool:
                    p -= 1
                new.append((at, p, long))
            rows.append(new)
        self.melody(who, bar, rows, vel, up)
        return rows

    def near(self, key, notes, low, high):
        """The note of a chord closest to where this voice was."""
        was = self.last.get(key, (low + high) / 2)
        self.last[key] = min((m for m in range(low, high + 1) if m % 12 in notes), key=lambda m: (abs(m - was), m))
        return self.last[key]

    def voicing(self, notes, low, high, many=4):
        """A chord as a hand would take it: close to the one before."""
        pool = [m for m in range(low, high + 1) if m % 12 in notes]
        shapes = [pool[i:i + many] for i in range(len(pool) - many + 1)]
        was = self.last.get('hand', (low + high) / 2)
        best = min(shapes, key=lambda s: abs(np.mean(s) - was))
        self.last['hand'] = np.mean(best)
        return best

    def strum(self, who, at, notes, vel, down=True, long=1.6, roll=.011):
        for k, m in enumerate(notes if down else notes[::-1]):
            self.add(who, at + k * roll / self.eighth, m, long, vel * (.92 ** k if down else .9 ** k), loose=.002)

    def pad(self, bar, harmony, vel, who=('viola', 'cello'), rise=0.):
        """Long notes that only move when they must."""
        span = dict(viola=(57, 72), cello=(46, 60), deep=(33, 45))
        size = self.size
        part = size // len(harmony[0])
        flat = [(b * size + h * part, *harmony[b][h]) for b in range(len(harmony)) for h in range(len(harmony[0]))]
        for w in who:
            for voice in range(2 if w == 'viola' else 1):
                k = 0
                while k < len(flat):
                    at, root, notes = flat[k]
                    if w == 'deep':
                        m = next(x for x in range(*span[w]) if x % 12 == root)
                    else:
                        lo, hi = span[w]
                        m = self.near((w, voice), notes if voice == 0 else notes[1:] or notes, lo + 4 * voice, hi - 3 + 3 * voice)
                    long = part
                    while k + 1 < len(flat) and long < 2 * size and m % 12 in flat[k + 1][2] and (w != 'deep' or flat[k + 1][1] == root):
                        k += 1
                        long += part
                    self.add(w, bar * size + at, m, long, vel * (1 + rise * at / (len(harmony) * size)), loose=.015)
                    k += 1

    def finish(self, name, seconds, out, **desk):
        sound, stems = band.mix(self.parts, seconds, **desk)
        w = wave.open(f'{out}/{name}.wav', 'wb')
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((np.clip(sound, -1, 1) * 32767 + rng.uniform(-.5, .5, sound.shape)).astype('<i2').tobytes())
        w.close()
        return sound, stems


def low(root, start=33):
    return next(m for m in range(start, start + 12) if m % 12 == root)


# ---------------------------------------------------------------- the jig: "The Last Barrel"
JA = tune('''d4:2 a4 a4:2 g4 | f4 g4 a4 d5:3 | c5:2 g4 g4:2 e4 | g4 a4 b4 c5:3 |
             a4:2 c5 f5:2 e5 | e5 d5 c5 g4:3 | a4 c5 b4 a4 g4 e4 | f4:2 e4 d4:3''')
JA2 = tune('''d4 e4 f4 a4:2 g4 | f4 g4 a4 d5:2 e5 | c5:2 g4 g4 f4 e4 | g4 a4 b4 c5:2 b4 |
              a4 b4 c5 f5:2 e5 | d5:2 b4 g4:2 b4 | c5 b4 a4 g4 e4 c4 | d4:6''')
JB = tune('''f5:2 e5 f5 g5 a5 | g5:2 e5 c5:3 | f5 e5 d5 a4:3 | c5:2 b4 a4:2 e5 |
             f5:2 e5 f5 g5 a5 | g5 e5 c5 g4:2 c5 | b4 c5 d5 b4 a4 g4 | a4 f4 e4 d4:3''')
JB2 = tune('''f5:2 e5 f5 g5 a5 | g5:2 e5 c5:3 | f5 e5 d5 a4:3 | c5:2 b4 a4:2 c5 |
              f5:2 d5 bb4:2 d5 | c5:2 f5 a5:3 | g5 f5 e5 c5 d5 e5 | d5:6''')
JC = tune('a4:3 d5:3 | d5:2 c5 bb4:3 | a4:3 c5:3 | g4:6 | bb4:3 d5:3 | a4:2 g4 f4:3 | e4:3 g4:2 a4 | a4:6')
JC2 = tune('a4:3 d5:3 | f5:2 e5 d5:3 | c5:3 f5:3 | e5:6 | d5:3 bb4:2 d5 | a4:2 bb4 a4:3 | g4:2 a4 b4:3 | a4:3 c#5:3')
HA = chords('Dm Dm C C F C Am Dm')
HA2 = chords('Dm Dm C C F G Am/C Dm')
HB = chords('F C Dm Am F C G Am/Dm')
HB2 = chords('F C Dm Am Bb F C Dm')
HC = chords('Dm Bb F C Gm Dm Am Am')
HC2 = chords('Dm Bb F C Gm Dm G A')


def jig(out):
    s = Score(.19, lilt=(0, .1, .03))
    s.scale = {0, 2, 4, 5, 7, 9, 11}

    def rhythm(bar, harmony, v=.5, bass=True, rich=True, fill=False):
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                at = (bar + b) * 6 + h * 3
                shape = s.voicing(notes, 53, 69)
                s.add('lute', at, low(root, 45) if h == 0 else low((root + 7) % 12, 45) if halves[0] == halves[1] else low(root, 45), 1.8, v * 1.05)
                s.strum('lute', at + 2, shape, v * .62, down=False)
                if rich:
                    s.strum('lute', at + 1, shape[1:], v * .36)
                    s.strum('gut', at, [m for m in shape if m > 55], v * .5, long=2.4, roll=.016)
                if bass:
                    s.add('bass', at, low(root) if h == 0 or halves[0] != halves[1] else low((root + 7) % 12, 33), 2.6, v * (1.25 if h == 0 else .95))
            if bass and b + 1 < len(harmony) and rng.random() < .55:
                # walks into the next bar
                to = low(harmony[b + 1][0][0])
                s.add('bass', (bar + b) * 6 + 5, to + (2 if (to + 2) % 12 in s.scale else 1), .9, v * .8)

    def drums(bar, bars, v=.6, full=False, rise=0.):
        for b in range(bars):
            w = v * (1 + rise * b / bars)
            at = (bar + b) * 6
            s.add('frame', at, 0, 6, w)
            s.add('tap', at + 2, 0, 2, w * .55)
            s.add('frame', at + 3, 0, 3, w * .55)
            s.add('tap', at + 5, 0, 2, w * .7)
            for e in range(6):
                s.add('rim', at + e, 0, 1, w * (.7 if e % 3 == 0 else .4))
            if b % 4 == 3:
                for e, g in ((4, .5), (4.5, .55), (5, .7), (5.5, .8)):
                    s.add('tap', at + e, 0, 1, w * g)
            if full:
                s.add('drum', at, 0, 6, w * .8)
                s.add('tamb', at + 3, 0, 3, w)
                s.add('tamb', at + 5, 0, 2, w * .5)
                s.add('clap', at + 3, 0, 1, w * .8, loose=.012)

    # the lute alone, the drum finds the beat
    riff = tune('d3 a3 d4 a3 d4 e4 | f4 e4 d4 a3:3 | d3 a3 d4 a3 d4 e4 | g4 f4 e4 d4:3')
    s.melody('lead', 0, riff, .62)
    s.add('deep', 6 * 1, 38, 17, .3)
    for b in (2, 3):
        s.add('frame', b * 6, 0, 6, .42)
        s.add('tap', b * 6 + 3, 0, 2, .4)
        s.add('tap', b * 6 + 5, 0, 2, .4)
    b = 4
    s.melody('lead', b, JA, .85, ornaments=.25)
    rhythm(b, HA, .36, bass=False, rich=False)
    drums(b, 8, .4)
    b += 8
    s.melody('lead', b, JA2, .7)
    s.melody('fiddle', b, JA2, .6, ornaments=.45)
    rhythm(b, HA2, .44)
    drums(b, 8, .5)
    b += 8
    s.melody('recorder', b, JB, .74, ornaments=.45)
    s.second('fiddle', b, JB, HB, .4)
    rhythm(b, HB, .46)
    drums(b, 8, .52)
    b += 8
    s.melody('recorder', b, JB2, .74, ornaments=.45)
    s.melody('fiddle', b, JB2, .56, up=-12, ornaments=.3)
    rhythm(b, HB2, .48)
    s.pad(b, HB2, .4, ('cello',))
    drums(b, 8, .56)
    b += 8
    # the room goes quiet: a long line over the harp
    for part, line, harmony, who, v in ((0, JC, HC, 'tenor', .72), (8, JC2, HC2, 'fiddle', .62)):
        s.melody(who, b + part, line, v, ornaments=.2, swell=.12)
        if part:
            s.second('tenor', b + part, line, harmony, .5, gap=3)
        s.pad(b + part, harmony, .42 + part * .02, ('viola', 'cello', 'deep'), rise=.35 if part else 0)
        for k, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                at = (b + part + k) * 6 + h * 3
                up = [m for m in range(low(root, 48), 80) if m % 12 in notes]
                for e in range(3):
                    s.add('harp', at + e, ([up[0], up[2], up[3]] if h == 0 else [up[4], up[3], up[2]])[e], 6 - h * 3 - e if halves[0] == halves[1] else 3 - e, .56 if e == 0 else .42)
    for k in range(8):
        s.add('frame', (b + 8 + k) * 6, 0, 6, .22 + .04 * k)
        if k > 3:
            s.add('tap', (b + 8 + k) * 6 + 3, 0, 3, .2 + .06 * k)
    for e in range(12):
        s.add('tap', (b + 15) * 6 + e / 2, 0, 1, .22 + .05 * e)
    b += 16
    # everybody
    for line, harmony, k in ((JA, HA, 0), (JA2, HA2, 8)):
        s.melody('fiddle', b + k, line, .72, up=12, ornaments=.4)
        s.melody('lead', b + k, line, .72)
        s.melody('recorder', b + k, line, .46, up=12 if k else 0, ornaments=.2)
        rhythm(b + k, harmony, .52)
        s.pad(b + k, harmony, .45, ('viola', 'cello'))
        drums(b + k, 8, .62, full=True)
    b += 16
    for line, harmony, k in ((JB, HB, 0), (JB2, HB2, 8)):
        s.melody('fiddle', b + k, line, .78, ornaments=.45)
        s.melody('recorder', b + k, line, .6, ornaments=.3)
        s.second('bow', b + k, line, harmony, .6)
        s.melody('lead', b + k, line, .6, up=-12)
        rhythm(b + k, harmony, .55)
        s.pad(b + k, harmony, .5, ('viola', 'cello', 'deep'))
        drums(b + k, 8, .68, full=True, rise=.1)
    b += 16
    tag = tune('d5:2 a4 a4:2 g4 | f4 g4 a4 d5:3 | c5 b4 a4 g4 e4 c4 | d4:6')
    end = chords('Dm Dm Am/C D5')
    for who, v, up in (('fiddle', .78, 0), ('lead', .8, 0), ('recorder', .5, 0)):
        s.melody(who, b, tag, v, up)
    rhythm(b, end[:3], .56)
    drums(b, 3, .7, full=True)
    s.strum('lead', (b + 3) * 6, [38 + 12, 57, 62, 69, 74], .8, long=12)
    s.strum('harp', (b + 3) * 6, [38, 50, 57, 62, 69, 74], .6, long=12, roll=.03)
    for who, m, v in (('bass', 38, .8), ('deep', 38, .5), ('cello', 50, .5), ('viola', 62, .45), ('frame', 0, .8), ('drum', 0, .7)):
        s.add(who, (b + 3) * 6, m, 7, v)
    b += 4
    return s, b, s.finish('jig', b * 6 * s.eighth + 3.5, out, room=(1.15, 1.))


# ---------------------------------------------------------------- the ballad: "Snow on the Old Road"
BV = tune('''a4:3 b4 c5:2 | c5:3 a4 f4:2 | e5:3 d5 c5:2 | d5:4 b4:2 | c5:3 b4 a4:2 | f4:2 a4:2 c5:2 | d5:2 f5:2 e5 d5 | b4:4 g#4:2''')
BV2 = tune('''a4:3 b4 c5:2 | c5:3 a4 f4:2 | e5:3 d5 c5:2 | d5:4 b4:2 | c5:3 d5 e5:2 | f5:3 e5 c5:2 | b4:3 c5 b4 g#4 | a4:6''')
BC = tune('''e5:3 f5 g5:2 | d5:4 b4:2 | c5:3 d5 e5:2 | b4:6 | a4:2 c5:2 f5:2 | e5:3 d5 c5:2 | f5:3 e5 d5:2 | e5:4 e5:2''')
BC2 = tune('''e5:3 f5 g5:2 | d5:4 g5:2 | c5:3 d5 e5:2 | b4:6 | a4:2 c5:2 a5:2 | g5:3 e5 c5:2 | b4:3 c5 d5 b4 | a4:6''')
GV = chords('Am F C G Am F Dm E')
GV2 = chords('Am F C G Am F E Am')
GC = chords('C G Am Em F C Dm Esus/E')
GC2 = chords('C G Am Em F C E Am')


def ballad(out):
    s = Score(.36)
    s.scale = {0, 2, 4, 5, 7, 9, 11}

    def harp(bar, harmony, v=.5, who='harp', wide=True):
        """Broken chords: up and part of the way back, with the bass left to ring."""
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                base = low(root, 40)
                up = [m for m in range(base, 84) if m % 12 in notes]
                order = ([0, 2, 3] if h == 0 else [5 if wide else 4, 4, 3]) if halves[0] == halves[1] else [0, 2, 4]
                for e, k in enumerate(order):
                    s.add(who, (bar + b) * 6 + h * 3 + e, up[k], 6 - h * 3 - e if halves[0] == halves[1] else 3 - e, v * (1.1 if e + h == 0 else .78), loose=.012)

    def lute(bar, harmony, v):
        for b, halves in enumerate(harmony):
            for h, (root, notes) in enumerate(halves):
                at = (bar + b) * 6 + h * 3
                shape = s.voicing(notes, 52, 69)
                if h == 0:
                    s.add('lute', at, low(root, 45), 5, v)
                s.strum('lute', at + (2 if h == 0 else 1), shape[1:], v * .55, long=3 if h == 0 else 2, roll=.03)

    def ground(bar, harmony, v, sustained=False):
        for b, halves in enumerate(harmony):
            for h, (root, _) in enumerate(halves):
                if h == 0 or halves[0] != halves[1]:
                    s.add('bass', (bar + b) * 6 + h * 3, low(root), 5, v)
                    if sustained:
                        s.add('deep', (bar + b) * 6 + h * 3, low(root), 5.9 if halves[0] == halves[1] else 2.9, v * .8)

    def heart(bar, bars, v, rise=0.):
        for b in range(bars):
            w = v * (1 + rise * b / bars)
            s.add('drum', (bar + b) * 6, 0, 6, w, loose=.01)
            s.add('frame', (bar + b) * 6 + 4, 0, 3, w * .45, loose=.01)
            if b % 4 == 3:
                s.add('frame', (bar + b) * 6 + 5, 0, 3, w * .6)

    s.last['hand'] = 60
    harp(0, chords('Am F Am Esus/E'), .5)
    s.add('deep', 0, 33, 23, .22)
    b = 4
    s.melody('tenor', b, BV, .7, ornaments=.12)
    harp(b, GV, .5)
    b += 8
    s.melody('tenor', b, BV2, .72, ornaments=.18)
    harp(b, GV2, .5)
    lute(b, GV2, .4)
    s.pad(b, GV2, .3, ('cello',), rise=.3)
    ground(b, GV2, .4)
    b += 8
    # the strings open
    s.melody('fiddle', b, BC, .62, ornaments=.12, swell=.08)
    s.pad(b, GC, .46, ('viola', 'cello'), rise=.1)
    harp(b, GC, .5)
    lute(b, GC, .42)
    ground(b, GC, .5, True)
    heart(b, 8, .34)
    b += 8
    s.melody('fiddle', b, BC2, .66, ornaments=.15, swell=.05)
    s.second('tenor', b, BC2, GC2, .46)
    s.pad(b, GC2, .5, ('viola', 'cello'))
    harp(b, GC2, .52)
    lute(b, GC2, .45)
    ground(b, GC2, .52, True)
    heart(b, 8, .38)
    b += 8
    # alone again
    s.melody('lead', b, tune('a4 c5 e5 a5:3 | g5 e5 c5 f4:3 | a4 c5 e5 d5 c5 b4 | b4:3 g#4:3'), .6)
    harp(b, chords('Am F Am E'), .42)
    s.pad(b, chords('Am F Am E'), .26, ('viola',))
    b += 4
    # the low strings take the tune, a flute answers over them
    s.melody('cello', b, BV, .74, up=-12, legato=1.02)
    s.melody('flute', b, tune('- e5:2 c5:3 | f5:4 c5:2 | g5:6 | g5:2 b5:2 g5:2 | e5:6 | c5:2 f5:2 a5:2 | a5:4 f5:2 | e5:6'), .4, legato=1.)
    s.pad(b, GV, .36, ('viola',), rise=.2)
    harp(b, GV, .5)
    ground(b, GV, .5, True)
    heart(b, 8, .3, .3)
    b += 8
    s.melody('fiddle', b, BV2, .66, ornaments=.15, swell=.15)
    s.melody('cello', b, BV2, .5, up=-12, legato=1.02)
    s.pad(b, GV2, .46, ('viola',), rise=.35)
    harp(b, GV2, .54)
    lute(b, GV2, .46)
    ground(b, GV2, .56, True)
    heart(b, 8, .42, .35)
    b += 8
    for line, harmony, k in ((BC, GC, 0), (BC2, GC2, 8)):
        s.melody('fiddle', b + k, line, .8, ornaments=.12, swell=.06)
        s.melody('flute', b + k, line, .5)
        s.second('tenor', b + k, line, harmony, .56)
        s.pad(b + k, harmony, .62, ('viola', 'cello'))
        harp(b + k, harmony, .6)
        lute(b + k, harmony, .52)
        ground(b + k, harmony, .62, True)
        heart(b + k, 8, .56)
    b += 16
    s.melody('tenor', b, tune('- a4 c5 e5:3 | f5:3 e5 c5:2 | d5:3 c5 b4:2 | a4:6'), .6)
    end = chords('Am F Dm/E Am')
    harp(b, end[:3], .46)
    s.pad(b, end, .3, ('viola', 'cello'), rise=-.4)
    s.strum('harp', (b + 3) * 6, [45, 52, 57, 64, 69, 76], .55, long=14, roll=.09)
    s.add('bass', (b + 3) * 6, 45 - 12, 9, .5)
    b += 4
    return s, b, s.finish('ballad', b * 6 * s.eighth + 5, out, room=(1.9, .95), loud=-18., air=3.5)


def report(which, s, bars, sound, stems):
    """What can be measured: length, level, clashes, tone, and who stands out where."""
    size = s.size
    print(which, 'bars', bars, 'eighth', s.eighth, 'seconds', round(len(sound) / SR, 1), 'LUFS', round(band.loudness(sound), 1), 'peak', round(float(np.abs(sound).max()), 2))
    other = [n for n in s.parts if n not in band.UNPITCHED]
    held = [(t, t + min(d, 1.5), m, n) for n in other for t, m, d, v, _ in s.parts[n] if d > 1.4 * s.eighth]
    bad = {}
    for k, (a, b, m, n) in enumerate(held):
        for c, d, q, o in held[k + 1:]:
            if abs(m - q) in (1, 13) and n != o and min(b, d) - max(a, c) > .3:
                key = (int(max(a, c) / s.eighth / size), n, o, m, q)
                bad[key] = bad.get(key, 0) + 1
    print('half steps held together:', len(bad), sorted(bad)[:14])
    F = np.abs(np.fft.rfft(sound.mean(1))) ** 2
    hz = np.fft.rfftfreq(len(sound), 1 / SR)
    print('tone ', *(f'{c}:{10 * np.log10(F[(hz >= c / 1.41) & (hz < c * 1.41)].sum() / F.sum()):.0f}' for c in (63, 125, 250, 500, 1000, 2000, 4000, 8000)))
    # what stands out where: every eight bars, each instrument against the whole band
    print('bars ', *(f'{int(b * 8 + 4):5d}' for b in range(-1, (bars - 4) // 8 + 1)))
    edges = [0] + [int((4 + 8 * k) * size * s.eighth * SR) for k in range((bars - 4) // 8 + 1)] + [len(sound)]
    rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
    print('all  ', *(f'{rms(sound[a:b]):5.0f}' for a, b in zip(edges, edges[1:]) if b > a))
    for name, (first, x) in stems.items():
        x = np.pad(x, ((first, len(sound) - first - len(x)), (0, 0)))
        print(f'{name:8s}', *(f'{rms(x[a:b]):5.0f}' if rms(x[a:b]) > -75 else '    .' for a, b in zip(edges, edges[1:]) if b > a))


if __name__ == '__main__':
    name, folder = sys.argv[1:3]
    score, length, made = dict(jig=jig, ballad=ballad)[name](folder)
    report(name, score, length, *made)
