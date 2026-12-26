"""rooms.py <room>-<1|2> <outdir>: the music of the rooms, composed for XMage Prism. Quiet enough to think over.

The first piece of a room is its theme, the second one is calmer and belongs to it."""
import sys
import numpy as np
from band import rng
from tunes import Score, chords, low, report, tune

STRINGS = (('violins', 62, 74), ('viola', 57, 67), ('cello', 46, 57), ('deep', 31, 31))
LOWER = (('viola', 55, 66), ('cello', 45, 56), ('deep', 31, 31))


class Room(Score):
    def __init__(self, eighth, drift=.012, **meter):
        super().__init__(eighth, **meter)
        # the band leans forward and back together, slowly, as people do
        steps = rng.normal(0, 1, 4000)
        for k in range(1, len(steps)):
            steps[k] += .93 * steps[k - 1]
        self.drift = np.clip(steps * drift / 2.7, -2 * drift, 2 * drift)

    def time(self, at):
        return super().time(at) + float(np.interp(at, np.arange(len(self.drift)), self.drift))

    def finish(self, name, seconds, out, stage={}, **desk):
        return super().finish(name, seconds, out, stage={'cello': (.16, 1.15, .42), 'pizz': (.14, .8, .4), **stage}, **desk)

    def sing(self, who, bar, bars, vel, up=0, phrase=4, late=0.):
        """A line as one breath or bow: notes run into each other, long ones swell, the top of the phrase is its goal."""
        size = self.size
        flat = [[b * size + at, m + up, long] for b, row in enumerate(bars) for at, m, long in row if m is not None]
        mean = np.mean([m for _, m, _ in flat])
        for k, (at, m, long) in enumerate(flat):
            before = flat[k - 1] if k else None
            after = flat[k + 1] if k + 1 < len(flat) else None
            joined = before and abs(before[0] + before[2] - at) < .01 and at % (phrase * size) and before[1] != m
            ends = not after or after[0] - at - long > .01 or after[0] % (phrase * size) == 0
            v = vel * (1.06 if at % size == 0 else .97) * (1 + .013 * (m - mean)) * (1 + .1 * np.sin(np.pi * (at % (phrase * size)) / (phrase * size)))
            seconds = long * self.eighth
            extra = dict(curve=(.72, 1.05, .6 if ends else .85)) if seconds > .75 else dict(curve=(.9, 1.02, .85))
            if joined:
                extra.update(attack=.07, bend=float(np.clip(before[1] - m, -1, 1)) * .55, skip=.3 if who in ('fiddle', 'cello', 'viola', 'violins') else .12)
            lap = 0 if ends else .07 / self.eighth
            self.add(who, at + bar * size + late, m, long * .94 if ends else long + lap, v, loose=.006, release=.35 if ends else .13, **extra)

    def bed(self, bar, harmony, vel, voices=LOWER, rise=0.):
        """Slow chords that breathe; every voice moves to the nearest note and stays when it can."""
        part = self.size / len(harmony[0])
        flat = [(b * self.size + h * part, *harmony[b][h]) for b in range(len(harmony)) for h in range(len(harmony[0]))]
        for i, (who, lo, hi) in enumerate(voices):
            # behind the one who has the tune
            soft = dict(violins=.55, cello=.68).get(who, 1)
            k = 0
            while k < len(flat):
                at, root, notes = flat[k]
                m = low(root, lo) if hi == lo else self.near((who, lo), notes, lo, hi)
                long = part
                while k + 1 < len(flat) and long * self.eighth < 3.6 and m % 12 in flat[k + 1][2] and (hi != lo or flat[k + 1][1] == root):
                    k += 1
                    long += part
                v = vel * soft * (1 + rise * at / (len(harmony) * self.size))
                self.add(who, bar * self.size + at + rng.uniform(0, .12), m, long + .12 / self.eighth, v, loose=.015, attack=.3, release=.45, curve=(.7, 1.05, .75))
                k += 1

    def broken(self, bar, harmony, vel, shape, who='harp', lo=40, hi=84, ring=3.):
        """Broken chords: `shape` lists (eighth, step of the chord) for one bar, or for several in turn."""
        for b, row in enumerate(harmony):
            for at, k in shape[b % len(shape)]:
                root, notes = row[int(at * len(row) // self.size)]
                pool = [m for m in range(low(root, lo), hi) if m % 12 in notes]
                left = self.size - at if len(row) == 1 or row[0] == row[-1] else self.size / len(row) - at % (self.size / len(row))
                self.add(who, (bar + b) * self.size + at, pool[min(k, len(pool) - 1)], min(ring, left), vel * (1.12 if at == 0 else .85), loose=.013)

    def bass(self, bar, harmony, vel, who='bass', beats=(0,)):
        for b, row in enumerate(harmony):
            part = self.size / len(row)
            for h, (root, _) in enumerate(row):
                if h == 0 or row[h] != row[h - 1]:
                    self.add(who, (bar + b) * self.size + h * part, low(root), min(part * 2, self.size) if len(set(map(str, row))) == 1 else part, vel, loose=.01)
            for e in beats[1:]:
                root = row[int(e * len(row) // self.size)][0]
                self.add(who, (bar + b) * self.size + e, low((root + 7) % 12) if row[0] == row[-1] else low(root), 2, vel * .7, loose=.01)

    def hits(self, bar, bars, vel, *places, rise=0.):
        """places: (who, eighth, how hard[, only every n bars, starting with])."""
        for b in range(bars):
            for who, e, w, *when in places:
                if not when or b % when[0] == when[1]:
                    self.add(who, (bar + b) * self.size + e, 0, 4, vel * w * (1 + rise * b / bars) * rng.uniform(.85, 1.1), loose=.01)

    def bells(self, bar, bars, vel, who='chime', ring=3):
        for b, row in enumerate(bars):
            for at, m, long in row:
                if m is not None:
                    self.add(who, (bar + b) * self.size + at, m, min(long, ring), vel * rng.uniform(.85, 1.1), loose=.015)

    def ring_out(self, bar, notes, vel, who='harp', roll=.09):
        self.strum(who, bar * self.size, notes, vel, long=14, roll=roll)

    def answer(self, who, bar, harmony, line, vel, lo, hi):
        """A second singer: long notes of the chord that the tune leaves free, by the smallest step."""
        rows, was = [], (lo + hi) / 2
        for b, row in enumerate(harmony):
            part = self.size / len(row)
            groups = [[0, 1]]
            for h in range(1, len(row)):
                if row[h] == row[h - 1] and (len(row) > 2 or b % 2):
                    groups[-1][1] += 1
                else:
                    groups.append([h, h + 1])
            new = []
            for a, z in groups:
                taken = {m % 12 for at, m, long in line[b] if m is not None and at < z * part and at + long > a * part}
                notes = row[a][1]
                free = [n for n in notes if n not in taken] or notes
                m = min((x for x in range(lo, hi + 1) if x % 12 in free), key=lambda x: (abs(x - was) + (1.5 if x == was else 0), x))
                was = m
                new.append((a * part, m, (z - a) * part))
            rows.append(new)
        self.sing(who, bar, rows, vel)

    def play(self, bar, harmony, *leads, bed=None, figure=(), bass=None, hits=(), answer=None):
        """One part of a piece. leads: (who, line, vel, octaves up); figure: dicts for `broken`; returns the next bar."""
        for who, line, vel, up in leads:
            self.sing(who, bar, line, vel, up=12 * up)
        if answer:
            who, vel, lo, hi = answer
            self.answer(who, bar, harmony, leads[0][1], vel, lo, hi)
        if bed:
            self.bed(bar, harmony, *bed)
        for f in figure:
            self.broken(bar, harmony, **f)
        if bass:
            self.bass(bar, harmony, bass[0], beats=bass[1])
        for vel, *places in hits:
            self.hits(bar, len(harmony), vel, *places)
        return bar + len(harmony)


def run(pieces):
    name, folder = sys.argv[1:3]
    score, length, made = pieces[name](folder)
    report(name, score, length, *made)


# ---------------------------------------------------------------- graveyard: B minor, in three
GA = '''f#4:4 b4:2 | d5:3 c#5 b4:2 | c#5:4 a4:2 | f#4:6 | g4:4 b4:2 | e5:3 d5 b4:2 | d5:2 b4:2 a#4:2 | b4:6'''
GA2 = '''f#4:4 b4:2 | d5:3 c#5 b4:2 | e5:4 c#5:2 | a4:6 | b4:2 d5:2 g5:2 | f#5:3 e5 d5:2 | c#5:3 b4 a#4:2 | b4:6'''
GB = '''a4:2 d5:2 f#5:2 | e5:3 d5 c#5:2 | b4:2 d5:2 g5:2 | f#5:6 | e5:2 g5:2 e5:2 | a5:3 f#5 d5:2 | e5:3 f#5 g5:2 | c#5:4 a#4:2'''
GB2 = '''a4:2 d5:2 f#5:2 | e5:3 d5 c#5:2 | b4:2 d5:2 g5:2 | f#5:6 | g5:3 f#5 e5:2 | d5:3 c#5 b4:2 | c#5:3 b4 a#4:2 | b4:6'''
GHA, GHA2 = 'Bm Bm A F#m G Em Bm/F# Bm', 'Bm Bm A A G Bm F# Bm'
GHB, GHB2 = 'D A G D Em D Em F#', 'D A G D Em Bm F# Bm'
# another voice against the tune: it moves where the tune stands still
GD = '''b3:6 | f#3:2 b3:2 d4:2 | c#4:2 e4:4 | c#4:3 b3 a3:2 | b3:4 d4:2 | g3:4 b3:2 | f#3:4 e3:2 | d3:3 f#3 b3:2'''


def graveyard1(out):
    """The Names Worn Smooth: a slow waltz that nobody dances any more. A violin, a small organ, strings from below."""
    s = Room(.335, size=6, beat=2, sway=.05, slow=(76, 1.3))
    s.scale = {11, 1, 2, 4, 6, 7, 9}
    H = lambda text: chords(text, 3)
    waltz = [[(0, 0), (2, 2), (3, 3), (4, 4)], [(0, 0), (2, 3), (4, 2)], [(0, 0), (1, 2), (2, 3), (4, 4)], [(0, 0), (2, 3), (3, 4), (4, 3), (5, 2)]]
    organ = (('organ', 54, 64), ('organ', 47, 53), ('organ', 38, 46))

    s.broken(0, H('Bm Bm G F# Bm Bm G F#'), .42, waltz)
    s.bed(0, H('Bm Bm G F# Bm Bm G F#'), .3, organ)
    s.bells(2, tune('-:2 f#5:2 d5:2 | c#5:6 | -:6 | -:6 | -:2 b4:2 d5:2 | c#5:4 a#4:2'), .5)
    b = 8
    s.sing('fiddle', b, tune(GA), .58)
    s.broken(b, H(GHA), .4, waltz)
    s.bed(b, H(GHA), .28, organ)
    b += 8
    s.sing('fiddle', b, tune(GA2), .64)
    s.sing('cello', b, tune(GD)[:4] + tune('d4:4 b3:2 | d4:4 f#3:2 | e3:4 f#3:2 | b3:6'), .56)
    s.broken(b, H(GHA2), .42, waltz)
    s.bed(b, H(GHA2), .3, organ + (('viola', 57, 66),), rise=.2)
    s.bass(b, H(GHA2), .4)
    b += 8
    # the gate stands open: warmer, in the major
    s.sing('fiddle', b, tune(GB), .7)
    s.broken(b, H(GHB), .44, waltz)
    s.bed(b, H(GHB), .38, STRINGS)
    s.bass(b, H(GHB), .46, beats=(0, 4))
    b += 8
    s.sing('fiddle', b, tune(GB2), .74)
    s.sing('clarinet', b, tune('f#4:4 a4:2 | c#5:4 a4:2 | g4:4 b4:2 | a4:4 f#4:2 | b4:4 g4:2 | f#4:4 d4:2 | e4:4 f#4:2 | d4:6'), .46)
    s.broken(b, H(GHB2), .44, waltz)
    s.bed(b, H(GHB2), .42, STRINGS, rise=.1)
    s.bass(b, H(GHB2), .48, beats=(0, 4))
    s.hits(b, 8, .24, ('boom', 0, 1, 2, 0))
    b += 8
    # below: the cello has the tune, bells above
    s.sing('cello', b, tune(GA), .84, up=-12)
    s.bed(b, H(GHA), .28, organ[:1] + (('violins', 62, 73), ('deep', 31, 31)))
    s.broken(b, H(GHA), .36, waltz)
    s.bells(b, tune('-:6 | -:6 | -:2 e5:2 c#5:2 | a4:6 | -:6 | -:6 | -:2 f#5:2 c#5:2 | b4:6'), .46)
    b += 8
    s.sing('fiddle', b, tune(GA2), .76)
    s.sing('cello', b, tune(GA2), .6, up=-12)
    s.sing('clarinet', b, tune(GD)[:4] + tune('d4:4 b3:2 | d4:4 f#4:2 | e4:4 c#4:2 | d4:6'), .4)
    s.broken(b, H(GHA2), .46, waltz)
    s.bed(b, H(GHA2), .42, STRINGS + organ[1:2], rise=.2)
    s.bass(b, H(GHA2), .5, beats=(0, 4))
    s.hits(b, 8, .26, ('boom', 0, 1, 2, 0))
    b += 8
    for line, harmony, k in ((GB, GHB, 0), (GB2, GHB2, 8)):
        s.sing('fiddle', b + k, tune(line), .84)
        s.sing('violins', b + k, tune(line), .5)
        s.sing('cello', b + k, tune('d4:6 | c#4:4 a3:2 | b3:4 d4:2 | a3:2 b3:2 d4:2 | e4:6 | d4:4 f#3:2 | g3:4 b3:2 | f#3:4 e3:2') if not k else tune('d4:6 | c#4:4 a3:2 | b3:4 d4:2 | a3:2 b3:2 d4:2 | b3:4 e4:2 | d4:4 f#3:2 | f#3:4 e3:2 | d3:6'), .6)
        s.broken(b + k, H(harmony), .5, waltz)
        s.bed(b + k, H(harmony), .46, STRINGS[1:] + organ[:2])
        s.bass(b + k, H(harmony), .54, beats=(0, 4))
        s.hits(b + k, 8, .3, ('boom', 0, 1, 2, 0), ('roll', 0, .5, 8, 6))
    b += 16
    s.sing('fiddle', b, tune('f#4:4 b4:2 | d5:3 c#5 b4:2 | c#5:4 a4:2 | f#4:6 | g4:4 e4:2 | d4:4 c#4:2 | b3:6 | -:6'), .52)
    s.broken(b, H('Bm Bm A F#m Em Bm/F# Bm'), .38, waltz)
    s.bed(b, H('Bm Bm A F#m Em Bm/F# Bm Bm'), .3, organ, rise=-.3)
    s.ring_out(b + 7, [47, 54, 59, 62, 66, 71], .4)
    s.bells(b + 7, tune('b4:6'), .4, ring=6)
    b += 8
    return s, b, s.finish('graveyard-1', b * 6 * s.eighth + 5, out, room=(2.2, .85), loud=-20., air=3.)


NA = '''a4:2 d5:3 e5 f5:2 | e5:3 d5 a4:4 | bb4:2 d5:3 f5 a5:2 | g5:3 f5 e5:4 | f5:2 a5:3 g5 f5:2 | e5:3 f5 d5:4 | g4:2 bb4:2 c#5:2 e5:2 | d5:8'''
NB = '''f5:4 e5:2 d5:2 | c5:3 d5 a4:4 | bb4:4 c5:2 d5:2 | a4:8 | f5:4 e5:2 d5:2 | c5:3 d5 f5:4 | e5:3 d5 c#5:4 | d5:8'''
NHA, NHB = 'Dm Am Bb C F C/Dm Gm/A Dm', 'Dm F Bb F Dm F A Dm'


def graveyard2(out):
    """No Hand on the Lantern: harp and bells walk between the stones, the cello says who lies there."""
    s = Room(.41, size=8, beat=2, sway=.07, slow=(40, 1.3))
    s.scale = {2, 4, 5, 7, 9, 10, 0}
    T = lambda text: tune(text, 8)
    walk = [[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 2)], [(0, 0), (1, 2), (2, 3), (3, 4), (5, 3), (6, 4)]]
    soft = [[(0, 0), (2, 2), (3, 3), (4, 4), (6, 3)], [(0, 0), (1, 2), (3, 3), (5, 4)]]
    bell = T('-:2 a5:2 f5:2 d5:2 | e5:8 | -:2 f5:2 d5:2 bb4:2 | c#5:8')
    s.broken(0, chords('Dm Am Bb A'), .4, soft)
    s.bells(0, bell, .46)
    s.bed(0, chords('Dm Am Bb A'), .24)
    b = 4
    s.sing('cello', b, T(NA), .82, up=-12)
    s.broken(b, chords(NHA), .4, soft)
    s.bed(b, chords(NHA), .24, (('violins', 60, 70), ('viola', 55, 64), ('deep', 31, 31)))
    b += 8
    s.sing('clarinet', b, T(NB), .6)
    s.broken(b, chords(NHB), .42, walk)
    s.bed(b, chords(NHB), .3)
    s.bells(b, T('-:8 | -:6 c5:2 | -:8 | -:2 f5:2 c5:2 a4:2 | -:8 | -:8 | -:8 | -:2 a5:2 f5:2 d5:2'), .4)
    b += 8
    s.sing('cello', b, T(NA), .86, up=-12)
    s.sing('fiddle', b, T('-:4 a4:4 | c5:4 e4:4 | f4:4 d4:4 | e4:4 g4:4 | a4:4 c5:4 | g4:4 a4:4 | bb4:4 g4:4 | f4:8'), .33)
    s.broken(b, chords(NHA), .44, walk)
    s.bed(b, chords(NHA), .32, (('violins', 60, 70), ('viola', 55, 64), ('deep', 31, 31)), rise=.15)
    s.bass(b, chords(NHA), .4)
    b += 8
    s.sing('fiddle', b, T(NB), .64)
    s.sing('clarinet', b, T('a4:4 g4:2 f4:2 | a4:4 f4:4 | d4:4 f4:4 | c4:3 d4 f4:4 | a4:4 g4:2 f4:2 | a4:4 c5:4 | g4:4 e4:4 | f4:8'), .44)
    s.broken(b, chords(NHB), .46, walk)
    s.bed(b, chords(NHB), .36, LOWER)
    s.bass(b, chords(NHB), .44)
    b += 8
    s.sing('cello', b, T('a3:2 d4:3 e4 f4:2 | e4:3 d4 a3:4 | bb3:4 g3:4 | a3:4 g3:2 e3:2 | d3:8'), .66)
    s.broken(b, chords('Dm Am Gm A'), .38, soft)
    s.bed(b, chords('Dm Am Gm A Dm Dm'), .26, rise=-.3)
    s.bells(b + 3, T('-:8 | -:2 a5:2 f5:2 d5:2 | -:8'), .38)
    s.ring_out(b + 5, [38, 50, 57, 62, 65, 69], .36)
    b += 6
    return s, b, s.finish('graveyard-2', b * 8 * s.eighth + 5, out, room=(2.6, .8), loud=-20., air=3., stage=dict(fiddle=(-.4, .95, .7)))


# ---------------------------------------------------------------- lavahall: G minor, threes and a two
FA = '''g3:3 d4:3 c4:2 | bb3:3 c4:3 d4:2 | eb4:3 d4:3 c4:2 | d4:8 | g3:3 d4:3 c4:2 | bb3:3 g3:3 f3:2 | g3:3 g3 a3:2 f#3:2 | g3:8'''
FA2 = '''g3:3 d4:3 c4:2 | bb3:3 c4:3 d4:2 | eb4:3 f4:3 g4:2 | f4:8 | eb4:3 d4:3 c4:2 | d4:3 bb3:3 g3:2 | a3:3 d4:3 f#3:2 | g3:8'''
FB = '''bb3:2 eb4:2 g4:4 | f4:3 eb4 d4:4 | c4:2 eb4:2 ab4:4 | g4:8 | bb3:2 eb4:2 g4:4 | f4:3 g4 bb4:4 | ab4:3 g4 f4:2 eb4:2 | d4:8'''
FC = '''g3:6 a3:2 | bb3:8 | c4:6 bb3:2 | a3:8 | bb3:6 c4:2 | eb4:6 d4:2 | c4:4 a3:4 | d4:8'''
FHA, FHA2 = 'Gm Gm C5 Gm Gm Bb/F Gm/D Gm', 'Gm Gm Eb Bb C5 Gm D Gm'
FHB, FHC = 'Eb Bb Ab Eb Eb Bb Ab/Fm D', 'Gm Eb Cm D Gm Eb Cm/D D'


def lavahall1(out):
    """Where the Mountain Works: the drums, the bellows and the low brass all pull in threes and a two."""
    s = Room(.275, size=8, beat=2, lilt=(0, .03), slow=(76, .9))
    s.scale = {7, 9, 10, 0, 2, 3, 5}
    T = lambda text: tune(text, 8)
    bellows = [[(0, 0), (1, 2), (2, 1), (3, 2), (4, 1), (5, 3), (6, 1), (7, 2)], [(0, 0), (1, 2), (3, 2), (4, 1), (6, 3), (7, 2)]]
    work = (('mallet', 0, 1), ('mallet', 3, .6), ('mallet', 6, .7), ('giant', 1, .3), ('giant', 2, .45), ('giant', 4, .4), ('giant', 5, .5), ('giant', 7, .5),
            ('boom', 0, .9, 2, 0), ('giant', 6.5, .4, 4, 3), ('giant', 7.5, .45, 4, 3))
    hammer = (('anvil', 6, .9, 4, 1), ('anvil', 6, 1, 4, 3), ('anvil', 7, .6, 8, 7))

    s.hits(0, 8, .3, *work, rise=.3)
    s.broken(0, chords('G5 G5 G5 G5 Gm Gm Eb D'), .5, bellows, who='pizz', lo=36, hi=62, ring=1.2)
    s.bed(0, chords('G5 G5 G5 G5 Gm Gm Eb D'), .3, LOWER[1:], rise=.3)
    s.hits(4, 4, .4, *hammer)
    b = 8
    for line, harmony, k in ((FA, FHA, 0), (FA2, FHA2, 8)):
        s.sing('bone', b + k, T(line), .56 + .02 * k / 8)
        if k:
            s.sing('horn', b + k, T('-:4 bb3:4 | d4:4 g3:4 | bb3:4 eb4:4 | d4:8 | g3:4 c4:4 | bb3:4 d4:4 | d4:4 a3:4 | bb3:8'), .4)
        s.broken(b + k, chords(harmony), .5, bellows, who='pizz', lo=36, hi=62, ring=1.2)
        s.bed(b + k, chords(harmony), .3, LOWER)
        s.bass(b + k, chords(harmony), .5, beats=(0, 6))
        s.hits(b + k, 8, .4, *work)
        s.hits(b + k, 8, .4, *hammer)
    b += 16
    # the horns look up
    s.sing('horn', b, T(FB), .64)
    s.bed(b, chords(FHB), .36, STRINGS + (('bone', 46, 57),))
    s.broken(b, chords(FHB), .44, bellows, who='pizz', lo=36, hi=62, ring=1.2)
    s.bass(b, chords(FHB), .5, beats=(0, 4))
    s.hits(b, 8, .36, *work)
    b += 8
    s.sing('bone', b, T(FA2), .64)
    s.sing('horn', b, T(FA2), .56)
    s.sing('cello', b, T(FA2), .5)
    s.bed(b, chords(FHA2), .38, (('violins', 62, 74), ('viola', 57, 67), ('tuba', 32, 43)))
    s.broken(b, chords(FHA2), .5, bellows, who='pizz', lo=36, hi=62, ring=1.2)
    s.bass(b, chords(FHA2), .52, beats=(0, 6))
    s.hits(b, 8, .46, *work)
    s.hits(b, 8, .44, *hammer)
    b += 8
    # the shift sits down for a while, the fire does not
    s.sing('cello', b, T(FC), .84)
    s.bed(b, chords(FHC), .32, (('violins', 60, 72), ('viola', 55, 65), ('deep', 31, 31)), rise=.2)
    s.broken(b, chords(FHC), .38, [[(0, 0), (3, 2), (6, 3)], [(0, 0), (3, 3), (5, 2)]], ring=4)
    s.hits(b, 8, .3, ('boom', 0, 1, 2, 0), ('mallet', 6, .5, 2, 1), ('roll', 0, .6, 8, 6))
    s.hits(b, 8, .34, ('anvil', 6, .8, 4, 3))
    b += 8
    s.sing('horn', b, T(FB), .72)
    s.sing('violins', b, T(FB), .56)
    s.sing('bone', b, T('g3:4 bb3:4 | bb3:4 f3:4 | ab3:4 c4:4 | bb3:4 g3:4 | g3:4 bb3:4 | bb3:4 d4:4 | c4:4 ab3:4 | a3:8'), .48)
    s.bed(b, chords(FHB), .42, LOWER + (('tuba', 32, 43),))
    s.broken(b, chords(FHB), .5, bellows, who='pizz', lo=36, hi=62, ring=1.2)
    s.bass(b, chords(FHB), .54, beats=(0, 4))
    s.hits(b, 8, .46, *work)
    s.hits(b, 8, .44, *hammer)
    b += 8
    for line, harmony, k in ((FA, FHA, 0), (FA2, FHA2, 8)):
        s.sing('bone', b + k, T(line), .68)
        s.sing('horn', b + k, T(line), .6)
        s.sing('violins', b + k, T('g4:4 bb4:4 | d5:4 bb4:4 | c5:4 g4:4 | d5:8 | bb4:4 d5:4 | f4:4 c5:4 | bb4:4 a4:4 | bb4:8') if not k else T('g4:4 bb4:4 | d5:4 bb4:4 | g4:4 bb4:4 | d5:4 f5:4 | c5:8 | d5:4 bb4:4 | a4:4 f#4:4 | g4:8'), .5)
        s.bed(b + k, chords(harmony), .42, LOWER + (('tuba', 32, 43),))
        s.broken(b + k, chords(harmony), .54, bellows, who='pizz', lo=36, hi=62, ring=1.2)
        s.bass(b + k, chords(harmony), .56, beats=(0, 6))
        s.hits(b + k, 8, .5, *work)
        s.hits(b + k, 8, .46, *hammer)
    b += 16
    s.sing('horn', b, T('g3:3 d4:3 c4:2 | bb3:3 c4:3 d4:2 | eb4:3 d4:3 c4:2 | d4:8 | c4:4 a3:4 | g3:8 | -:8 | -:8'), .5)
    s.bed(b, chords('Gm Gm C5 Gm Cm/D G5 G5 G5'), .36, LOWER, rise=-.4)
    s.broken(b, chords('Gm Gm C5 Gm Cm/D G5'), .42, bellows, who='pizz', lo=36, hi=62, ring=1.2)
    s.hits(b, 6, .38, *work, rise=-.5)
    s.hits(b, 8, .4, ('anvil', 6, .8, 4, 1), ('boom', 0, .6, 8, 7))
    b += 8
    return s, b, s.finish('lavahall-1', b * 8 * s.eighth + 5, out, room=(1.7, .75), loud=-20., air=3.)


CA = '''g4:2 c5:2 eb5:4 | d5:3 c5 bb4:4 | ab4:2 c5:2 f5:4 | eb5:8 | g5:3 f5 eb5:4 | f5:3 eb5 c5:4 | d5:4 b4:4 | c5:8'''
CB = '''eb5:4 d5:2 c5:2 | bb4:3 c5 g4:4 | ab4:4 bb4:2 c5:2 | g4:8 | ab4:4 g4:2 f4:2 | eb4:3 f4 g4:4 | f4:4 d4:4 | g4:8'''
CHA, CHB = 'Cm Gm Fm Cm Eb Fm G Cm', 'Cm/Gm Gm Ab Eb Fm/Eb Cm G G'


def lavahall2(out):
    """The Slag Cools: the same people, later, sitting around the last of the heat."""
    s = Room(.42, size=8, beat=2, sway=.06, slow=(40, 1.2))
    s.scale = {0, 2, 3, 5, 7, 8, 10}
    T = lambda text: tune(text, 8)
    glow = [[(0, 0), (1, 2), (2, 3), (4, 4), (5, 3), (6, 2)], [(0, 0), (2, 2), (3, 3), (4, 4), (6, 3)]]
    ember = (('boom', 0, 1, 2, 0), ('mallet', 6, .45, 2, 1), ('mallet', 7, .35, 4, 3))
    s.broken(0, chords('Cm Ab Fm G'), .42, glow)
    s.bed(0, chords('Cm Ab Fm G'), .3)
    s.hits(0, 4, .3, *ember, ('anvil', 4, .9, 4, 2))
    b = 4
    s.sing('horn', b, T(CA), .56, up=-12)
    s.broken(b, chords(CHA), .42, glow)
    s.bed(b, chords(CHA), .28, (('violins', 60, 70), ('viola', 55, 65), ('deep', 31, 31)))
    s.hits(b, 8, .3, *ember)
    b += 8
    s.sing('cello', b, T(CB), .84, up=-12)
    s.broken(b, chords(CHB), .42, glow)
    s.bed(b, chords(CHB), .3, (('violins', 60, 70), ('viola', 55, 65), ('deep', 31, 31)))
    s.bass(b, chords(CHB), .42)
    s.hits(b, 8, .28, *ember, ('anvil', 4, .8, 8, 3))
    b += 8
    s.sing('horn', b, T(CA), .62, up=-12)
    s.bed(b, chords(CHA), .24, (('bone', 46, 57), ('bone', 41, 47), ('tuba', 31, 42)), rise=.15)
    s.bed(b, chords(CHA), .34, (('violins', 62, 72), ('viola', 57, 66)))
    s.broken(b, chords(CHA), .44, glow)
    s.hits(b, 8, .32, *ember)
    b += 8
    s.sing('violins', b, T(CB), .66)
    s.sing('cello', b, T(CB), .66, up=-12)
    s.sing('horn', b, T('g3:4 d4:4 | d4:4 bb3:4 | c4:4 eb4:4 | bb3:8 | c4:4 bb3:4 | g3:4 c4:4 | b3:4 g3:4 | d4:8'), .44)
    s.bed(b, chords(CHB), .36, (('viola', 55, 65), ('deep', 31, 31)))
    s.broken(b, chords(CHB), .46, glow)
    s.bass(b, chords(CHB), .46)
    s.hits(b, 8, .3, *ember, ('anvil', 4, .8, 8, 3))
    b += 8
    s.sing('horn', b, T('g4:2 c5:2 eb5:4 | d5:3 c5 bb4:4 | ab4:4 g4:2 f4:2 | d4:4 b3:4 | c4:8'), .48, up=-12)
    s.broken(b, chords('Cm Gm Fm/Eb G'), .38, glow)
    s.bed(b, chords('Cm Gm Fm/Eb G Cm Cm'), .28, rise=-.3)
    s.hits(b, 5, .26, *ember)
    s.ring_out(b + 5, [36, 48, 55, 60, 63, 67], .34)
    b += 6
    return s, b, s.finish('lavahall-2', b * 8 * s.eighth + 5, out, room=(2.4, .75), loud=-20., air=3.)


# ---------------------------------------------------------------- hoard: E minor, on tiptoe
DA = '''e3:3 g3 b3:2 g3:2 | a#3 b3:3 e3:4 | c4:3 b3 a3:2 g3:2 | f#3:7 - | e3:3 g3 b3:2 g3:2 | a#3 b3:3 e4:4 | c4:2 a3:2 f#3:2 d#3:2 | e3:7 -'''
DA2 = '''e3:3 g3 b3:2 g3:2 | a#3 b3:3 e3:4 | c4:3 b3 a3:2 g3:2 | f#3:4 b3:4 | g3:3 a3 b3:2 e4:2 | d4 c4:3 a3:4 | b3:2 g3:2 f#3:2 d#3:2 | e3:7 -'''
DB = '''d5:2 g5:2 b5:4 | a5:3 g5 f#5:4 | e5:2 g5:2 c6:4 | b5:8 | c6:3 b5 a5:4 | b5:3 a5 g5:4 | a5:2 g5:2 f#5:2 e5:2 | d#5:4 f#5:4'''
DHA, DHA2 = 'Em Em Am B Em Em Am/B Em', 'Em Em Am B Em Am Em/B Em'
DHB = 'G D C G Am Em Am/D B'


def hoard1(out):
    """Every Coin Has Its Place: the owner goes round at night and counts. In the middle he remembers why he likes gold."""
    s = Room(.285, size=8, beat=2, lilt=(0, .05), slow=(68, .9))
    s.scale = {4, 6, 7, 9, 11, 0, 2}
    T = lambda text: tune(text, 8)
    creep = [[(0, 0), (2, 2), (3, 3), (4, 1), (6, 3)], [(0, 0), (2, 3), (4, 1), (5, 2), (6, 3)], [(0, 0), (2, 2), (3, 3), (4, 1), (6, 2), (7, 3)], [(0, 0), (2, 3), (4, 1), (6, 2)]]
    shine = [[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 5), (7, 4)], [(0, 0), (1, 2), (2, 4), (3, 5), (4, 7), (5, 5), (6, 4), (7, 3)]]
    steps = (('giant', 0, .7), ('giant', 4, .5), ('giant', 6, .3, 2, 1), ('boom', 0, .8, 4, 0), ('giant', 7, .35, 4, 3))

    def coins(bar, harmony, v, every=2):
        """A few high notes that run down a heap."""
        for b in range(0, len(harmony), every):
            root, notes = harmony[b][-1]
            pool = [m for m in range(67, 86) if m % 12 in notes]
            top, at = int(rng.integers(3, len(pool))), float(rng.integers(3, 6))
            for k in range(4):
                s.add('chime', (bar + b) * 8 + at + k * .5, pool[max(0, top - k)], 1.5, v * (1 - .13 * k), loose=.01)

    s.broken(0, chords('Em Em Em Em Em Em Am B'), .5, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.hits(0, 8, .34, *steps, rise=.3)
    s.bed(4, chords('Em Em Am B'), .28, LOWER[1:])
    coins(2, chords('Em Em Em Em Am B'), .34)
    b = 8
    s.sing('bassoon', b, T(DA), .62)
    s.broken(b, chords(DHA), .5, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.bed(b, chords(DHA), .26, (('viola', 55, 65), ('deep', 31, 31)))
    s.hits(b, 8, .38, *steps)
    b += 8
    s.sing('bassoon', b, T(DA2), .66)
    s.sing('clarinet', b, T('-:4 e4:4 | g4:4 b3:4 | -:4 e4:4 | d#4:8 | b3:4 e4:4 | e4:4 c4:4 | g4:4 a4:4 | g4:8'), .42)
    s.broken(b, chords(DHA2), .52, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.bed(b, chords(DHA2), .3, LOWER)
    s.bass(b, chords(DHA2), .44)
    s.hits(b, 8, .4, *steps)
    coins(b, chords(DHA2), .3, 4)
    b += 8
    # gold: everything in the major, with light on it
    s.sing('violins', b, T(DB), .66, up=-12)
    s.sing('cello', b, T(DB), .66, up=-24)
    s.broken(b, chords(DHB), .5, shine)
    s.bed(b, chords(DHB), .34, (('viola', 55, 65), ('horn', 50, 60), ('deep', 31, 31)))
    s.bass(b, chords(DHB), .5, beats=(0, 4))
    coins(b, chords(DHB), .38)
    b += 8
    # something moved: he stands still and listens
    low_h = chords('Em Em C C Am Am B B')
    s.bed(b, low_h, .4, (('trem', 47, 58), ('trem', 40, 46), ('deep', 31, 31)), rise=.2)
    s.sing('bassoon', b, T('e3:3 g3 b3:4 | a#3 b3:6 - | -:8 | c4:3 b3 g3:4 | -:8 | e3:3 a3 c4:4 | d#4:4 b3:2 a3:2 | f#3:7 -'), .56)
    s.sing('clarinet', b, T('-:8 | -:8 | e4:3 g4 c5:4 | -:8 | c5:3 b4 a4:4 | -:8 | -:8 | -:8'), .44)
    s.hits(b, 8, .32, ('boom', 0, 1, 2, 0), ('roll', 0, .8, 4, 2))
    s.broken(b, low_h, .36, [[(4, 3), (6, 2)], [(0, 0), (6, 3)]], who='pizz', lo=36, hi=64, ring=1.4)
    b += 8
    s.sing('bassoon', b, T(DA), .68)
    s.sing('clarinet', b, T(DA), .5, up=12)
    s.sing('fiddle', b, T('-:8 | -:4 b4 g4 e4:2 | -:8 | -:2 f#4 b4 d#5:4 | -:8 | -:4 e5 b4 g4:2 | -:8 | -:2 e4 g4 b4:4'), .4)
    s.broken(b, chords(DHA), .54, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.bed(b, chords(DHA), .34, LOWER)
    s.bass(b, chords(DHA), .5, beats=(0, 4))
    s.hits(b, 8, .44, *steps)
    b += 8
    s.sing('violins', b, T(DB), .76, up=-12)
    s.sing('fiddle', b, T(DB), .6, up=-12)
    s.sing('cello', b, T(DB), .74, up=-24)
    s.sing('horn', b, T('b3:4 d4:4 | d4:4 a3:4 | c4:4 e4:4 | d4:8 | e4:4 c4:4 | e4:4 b3:4 | c4:4 a3:4 | b3:8'), .5)
    s.broken(b, chords(DHB), .56, shine)
    s.bed(b, chords(DHB), .42, (('viola', 55, 65), ('bone', 43, 54), ('tuba', 32, 43)))
    s.bass(b, chords(DHB), .56, beats=(0, 4))
    s.hits(b, 8, .42, *steps)
    coins(b, chords(DHB), .4)
    b += 8
    s.sing('bassoon', b, T(DA2), .7)
    s.sing('cello', b, T(DA2), .52)
    s.sing('clarinet', b, T('-:4 e4:4 | g4:4 b3:4 | -:4 e4:4 | d#4:8 | b3:4 e4:4 | e4:4 c4:4 | g4:4 a4:4 | g4:8'), .46)
    s.broken(b, chords(DHA2), .54, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.bed(b, chords(DHA2), .34, (('violins', 60, 71), ('viola', 55, 65), ('deep', 31, 31)))
    s.bass(b, chords(DHA2), .5, beats=(0, 4))
    s.hits(b, 8, .44, *steps)
    b += 8
    s.sing('bassoon', b, T('e3:3 g3 b3:2 g3:2 | a#3 b3:3 e3:4 | -:8 | c4:2 a3:2 f#3:2 d#3:2 | e3:8 | -:8 | -:8 | -:8'), .54)
    s.broken(b, chords('Em Em Em Am/B Em Em'), .46, creep, who='pizz', lo=36, hi=64, ring=1.4)
    s.bed(b, chords('Em Em Em Am/B Em Em Em Em'), .3, LOWER, rise=-.3)
    s.hits(b, 6, .36, *steps, rise=-.5)
    coins(b + 2, chords('Em Em Em Em'), .34)
    s.ring_out(b + 6, [40, 52, 55, 59, 64, 71], .34)
    b += 8
    return s, b, s.finish('hoard-1', b * 8 * s.eighth + 5, out, room=(1.8, .85), loud=-20., air=3.)


LA = '''e4:3 f4 e4:2 | a3:4 c4:2 | b3:3 c4 d4:2 | e4:6 | f4:3 e4 d4:2 | c4:4 a3:2 | b3:2 d4:2 g#3:2 | a3:6'''
LB = '''c4:3 d4 e4:2 | g4:4 e4:2 | f4:3 e4 d4:2 | c4:6 | d4:3 e4 f4:2 | e4:4 c4:2 | b3:3 c4 d4:2 | e4:6'''
LHA, LHB = 'Am Am G C Dm Am E Am', 'C C Dm F Dm Am G E'


def hoard2(out):
    """Asleep, Mostly: a cradle song for something very large. The low strings are its breath."""
    s = Room(.43, size=6, beat=2, sway=.06, slow=(52, 1.3))
    s.scale = {9, 11, 0, 2, 4, 5, 7}
    H = lambda text: chords(text, 3)
    rock = [[(0, 0), (1, 2), (2, 3), (3, 4), (4, 3), (5, 2)], [(0, 0), (2, 2), (3, 3), (4, 4)]]

    def breath(bar, harmony, v):
        """In over a bar, out over the next."""
        for b, row in enumerate(harmony):
            root, notes = row[0]
            curve = (.35, .8, 1.1) if b % 2 == 0 else (1.1, .7, .3)
            for who, m, w in (('deep', low(root), 1), ('trem', s.near('breath', notes, 45, 56), .7), ('cello', s.near('under', notes, 40, 50), .8)):
                s.add(who, (bar + b) * 6, m, 6.2, v * w, loose=.02, attack=.3, release=.5, curve=curve)
            if b % 4 == 0:
                s.add('roll', (bar + b) * 6 + 1, 0, 9, v * .5, loose=.05)

    def coin(bar, at, *notes, v=.36):
        for k, m in enumerate(notes):
            s.add('chime', bar * 6 + at + k * .75, m, 2, v * .85 ** k, loose=.015)

    intro = H('Am Am Dm E Am Am Dm E')
    breath(0, intro, .44)
    s.broken(2, intro[2:], .4, rock)
    coin(3, 2, 80, 76, 71)
    coin(7, 1, 83, 80, 76)
    b = 8
    s.sing('bassoon', b, tune(LA), .58)
    breath(b, H(LHA), .36)
    s.broken(b, H(LHA), .4, rock)
    s.bed(b, H(LHA), .22, (('viola', 57, 67),))
    coin(b + 3, 3, 79, 76, 72)
    b += 8
    s.sing('clarinet', b, tune(LB), .6)
    s.broken(b, H(LHB), .42, rock)
    s.bed(b, H(LHB), .3, STRINGS)
    s.bass(b, H(LHB), .4)
    coin(b + 7, 2, 80, 76, 71)
    b += 8
    s.sing('cello', b, tune(LA), .84)
    s.sing('clarinet', b, tune('c5:6 | e4:4 a4:2 | g4:6 | g4:4 c5:2 | a4:6 | e4:4 e5:2 | g#4:4 b4:2 | a4:6'), .4)
    breath(b, H(LHA), .36)
    s.broken(b, H(LHA), .42, rock)
    s.bed(b, H(LHA), .28, (('violins', 64, 76), ('viola', 57, 67)))
    b += 8
    s.sing('violins', b, tune(LB), .66, up=12)
    s.sing('horn', b, tune('g3:4 c4:2 | e4:4 c4:2 | a3:4 f3:2 | a3:6 | f3:4 a3:2 | c4:4 a3:2 | d4:4 b3:2 | b3:6'), .46)
    s.broken(b, H(LHB), .46, rock)
    s.bed(b, H(LHB), .36, LOWER)
    s.bass(b, H(LHB), .46)
    s.hits(b, 8, .24, ('boom', 0, 1, 2, 0))
    coin(b + 3, 2, 81, 77, 72)
    b += 8
    s.sing('bassoon', b, tune(LA), .6)
    s.sing('violins', b, tune('c5:6 | c5:4 a4:2 | b4:6 | g4:4 c5:2 | d5:6 | c5:4 e5:2 | b4:4 g#4:2 | a4:6'), .42)
    breath(b, H(LHA), .36)
    s.broken(b, H(LHA), .42, rock)
    s.bed(b, H(LHA), .26, (('viola', 57, 67),))
    b += 8
    s.sing('bassoon', b, tune('e4:3 f4 e4:2 | a3:4 c4:2 | b3:3 a3 g#3:2 | a3:6'), .46)
    breath(b, H('Am Am E Am Am Am Am Am'), .36)
    s.broken(b, H('Am Am E Am Am'), .36, rock)
    coin(b + 4, 3, 81, 76, 72, v=.3)
    s.ring_out(b + 6, [45, 52, 57, 60, 64, 69], .32)
    b += 8
    return s, b, s.finish('hoard-2', b * 6 * s.eighth + 5, out, room=(2.3, .8), loud=-20., air=3.)


ROOMS = {'graveyard-1': graveyard1, 'graveyard-2': graveyard2, 'lavahall-1': lavahall1, 'lavahall-2': lavahall2, 'hoard-1': hoard1, 'hoard-2': hoard2}

if __name__ == '__main__':
    run(ROOMS)
