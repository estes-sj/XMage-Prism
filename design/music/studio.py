"""studio.py <book> <piece>… <outdir>: songs written short. A book (books/*.py) holds the tunes, the chords, the patterns of the
band and the form of each piece; this file has the players read them, and evens every layer against the tune.

A piece: piece('grove-5', 'Title', 'what it is about', speed=seconds of an eighth, size=eighths a bar, beat=eighths a beat, key='G', …)
  A='d4:2 f4 | …'        a tune, in capitals                a='Dm C/G …'   its chords, one name a bar, 'C/G' for halves
  w='arp harp 40-80 r3 | 0:0 1:2 2:3 | 0:1 3:2'             broken chords: eighth:step of the chord[:weight], a bar in each |
  r='riff cello c3:2 eb3 …|…'                               a figure of its own notes, over and over
  s='stab bstac:43-55 hstac:51-62 | 3:1 6:.8 | -'           short chords of a section
  h='hand lute | 0b 2s 3s.5 4f 6s'                          a strumming hand: b bass, f fifth, s chord
  k='kit cajon 0:1 5:.5 ; slap 2:.6 6:.8 | …'               drums, a bar in each |
  form: a line for each part, '<tune or chords>[+steps] : <players of the tune> / <patterns> / <words>'
    players: 'oboe', 'cello-1' an octave down, '~horn' sung in one breath; 'a+b' together, 'a>b>c' two bars each
    words: bass[=who:0,4]  walk[=who]  pad=low|high|wide|trem|organ|glass|brass|choir|hum, 'low+choir'  ans=cello:48-60  2nd=clarinet[-1]
           with=C@cello-1+~women (another tune against it)  gliss=concert  swell  sea  wind  orn=.4  dyn=.8  every=4  fill=k2  drone=d2
           dyn=.4>1.1 grows or fades through the part  tempo=1.2 a faster part  rit=.3 its last bar broadens by a third
           hold=3 the band waits three eighths' worth of time after it
  film=True              the big stage of film.py: sections, deep drums (war tenors clack sub), a deep hall
  levels=dict(kit=-3)     decibels of a layer against the tune, where a piece wants others
  end='vibes'            who rings the last chord, or the chord of a whole band: end='kettle:d2 horn:d3,a3 harp:d2,a2,f4'
"""
import collections, importlib, re, sys
import numpy as np
import band
import film
from band import SR, rng
from rooms import LOWER, Room
from tunes import chords, lifted, low, pitch, tune

BOOK = {}
PADS = dict(low=LOWER, high=(('violins', 64, 76), ('viola', 57, 67), ('deep', 31, 31)), wide=(('violins', 62, 74), ('viola', 57, 67), ('cello', 46, 57), ('deep', 31, 31)),
            trem=(('vtrem', 65, 77), ('atrem', 55, 66), ('deep', 31, 31)), dark=(('atrem', 53, 64), ('cello', 43, 54), ('btrem', 31, 31)), organ=(('organ', 57, 69), ('organ', 48, 58), ('pedal', 36, 36)),
            pipes=(('pipes', 60, 71), ('pipes', 52, 62), ('pipes', 43, 53)), glass=(('bowed', 64, 78), ('glass', 70, 84), ('cello', 45, 56)), brass=(('horn', 53, 64), ('bone', 45, 56), ('tuba', 33, 33)),
            reeds=(('clarinet', 57, 68), ('bassoon', 45, 57)), soft=(('viola', 55, 66), ('cello', 45, 56)),
            choir=(('women', 60, 72), ('men', 48, 59)), hum=(('maids', 60, 71), ('monks', 48, 59)))
# decibels against the tune, for the whole of a layer
LEVEL = dict(lead=0, end=-13, more=-5, second=-7.5, answer=-7.5, arp=-9, riff=-7, stab=-11, hand=-8.5, kit=-9.5, pad=-12, bass=-8, drone=-12)
# on the big stage the drums and the low end stand beside the tune
BIG = {**LEVEL, 'kit': -5.5, 'bass': -6, 'stab': -8.5, 'drone': -10}
STEPS = dict(major=(0, 2, 4, 5, 7, 9, 11), minor=(0, 2, 3, 5, 7, 8, 10), dorian=(0, 2, 3, 5, 7, 9, 10), phrygian=(0, 1, 3, 5, 7, 8, 10), lydian=(0, 2, 4, 6, 7, 9, 11), mixo=(0, 2, 4, 5, 7, 9, 10), harm=(0, 2, 3, 5, 7, 8, 11), hijaz=(0, 1, 4, 5, 7, 8, 10), ukrainian=(0, 2, 3, 6, 7, 9, 10))


def piece(name, title, about, **score):
    BOOK[name] = dict(title=title, about=about, **score)


class Studio(Room):
    part_, role, big = 0, 'fx', False
    pace = None

    def time(self, at):
        """`pace`: how many eighths of time each eighth of the score really takes, summed up."""
        t = super().time(at)
        if self.pace is not None:
            n = len(self.pace) - 1
            t += self.eighth * (float(np.interp(at, np.arange(n + 1), self.pace)) + max(0, at - n) - at)
        return t

    def add(self, who, at, midi, long, vel, loose=.007, **extra):
        super().add(who, at, midi, long, vel, loose, **extra)
        self.tags.append((self.part_, self.role, who, len(self.parts[who]) - 1))

    def finish(self, name, seconds, out, **desk):
        small, band.mix = band.mix, film.mix if self.big else band.mix
        try:
            return super().finish(name, seconds, out, **desk)
        finally:
            band.mix = small

    def riff(self, who, bar, bars, line, vel):
        for b in range(bars):
            for at, m, long in line[b % len(line)]:
                if m is not None:
                    self.add(who, (bar + b) * self.size + at, m, long * .92, vel * (1.1 if at == 0 else .95), loose=.008)

    def walk(self, bar, harmony, who):
        """A bass that goes somewhere: the root on every new chord, steps towards the next one between."""
        beats = [e for e in range(0, self.size, self.beat)]
        flat = [(b * self.size + e, harmony[b][int(e * len(harmony[b]) // self.size)]) for b in range(len(harmony)) for e in beats]
        now, goal = low(flat[0][1][0], 33), None
        for i, (at, (root, notes)) in enumerate(flat):
            if i == 0 or flat[i - 1][1][0] != root or at % self.size == 0:
                now = min((m for m in range(28, 49) if m % 12 == root), key=lambda m: (abs(m - now), m))
            else:
                ahead = next((k for k in range(i + 1, len(flat)) if flat[k][1][0] != root), None)
                goal = now + 12 if ahead is None else min((m for m in range(28, 49) if m % 12 == flat[ahead][1][0]), key=lambda m: abs(m - now))
                up = 1 if goal >= now else -1
                pool = [m for m in range(28, 49) if m != now and (m - now) * up > 0 and (m % 12 in notes if ahead is None or ahead > i + 1 else m % 12 in self.scale)]
                now = min(pool, key=lambda m: abs(m - now) if ahead is None or ahead > i + 1 else (abs(abs(goal - m) - 1.5), abs(m - now))) if pool else low(root, 33)
            self.add(who, at + bar * self.size, now, self.beat * .95, .5 * (1.12 if at % self.size == 0 else .95), loose=.009)

    def stabs(self, bar, harmony, players, shape):
        for b, row in enumerate(harmony):
            for e, w in shape[b % len(shape)]:
                for who, lo, hi in players:
                    self.add(who, (bar + b) * self.size + e, self.near((who, lo, 'stab'), row[int(e * len(row) // self.size)][1], lo, hi), 1.2, .5 * w, loose=.008)

    def hand(self, bar, harmony, who, shape):
        for b, row in enumerate(harmony):
            for e, what, w in shape[b % len(shape)]:
                root, notes = row[int(e * len(row) // self.size)]
                at = (bar + b) * self.size + e
                if what == 's':
                    self.strum(who, at, self.voicing(notes, 53, 70)[1:], .32 * w, down=e % 2 == 0)
                else:
                    self.add(who, at, low((root + 7) % 12 if what == 'f' and (root + 7) % 12 in notes else root, 45), 2, .5 * w)


def weights(text, bars_only=False):
    """'0:0 2:1:.6 | …' as lists for each bar."""
    out = []
    for bar in text.split('|'):
        row = []
        for word in bar.split():
            if word != '-':
                row.append(tuple(float(x) if '.' in x else int(x) for x in word.split(':')))
        out.append(row)
    return out


def who_(word):
    """'~cello-1' gives (cello, -1, sung)."""
    sung = word.startswith('~')
    word = word.lstrip('~')
    for sign in '-+':
        if sign in word:
            name, n = word.split(sign)
            return name, int(sign + n), sung
    return word, 0, sung


def read(name):
    """The score of a piece, and what looks wrong in it."""
    p = BOOK[name]
    size = p['size']
    tonic, _, mode = p['key'].partition(' ')
    root = (dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)[tonic[0].lower()] + {'#': 1, 'b': -1}.get(tonic[1:2], 0)) % 12
    s = Studio(p['speed'], size=size, beat=p['beat'], lilt=p.get('lilt', (0, 0)), sway=p.get('sway', .03), drift=p.get('drift', .009))
    s.tags, warn, s.big = [], [], p.get('film', False)
    s.levels = {**(BIG if s.big else LEVEL), **p.get('levels', {})}
    s.scale = {(root + n) % 12 for n in STEPS[mode or 'major']}
    cut = p.get('cut', 3 if size in (6, 9) else 2)
    lines = [x.strip() for x in p['form'].strip().split('\n') if x.strip()]
    s.pace = paced(p, lines, size)
    scale0, bar, plan = s.scale, 0, []
    for n, text in enumerate(lines):
        what, _, rest = text.partition(':')
        what, _, up = what.strip().partition('+')
        up = int(up or 0)
        tune_, _, own = what.partition('=')
        players, layers, words = ([x.strip() for x in (rest + ' ').split(' / ')] + ['', ''])[:3]
        players = '' if players == '-' else players
        words = dict(w.partition('=')[::2] for w in words.split())
        line = tune(p[tune_], size) if tune_[0].isupper() else None
        line = line and [[(at, None if m is None else m + up, long) for at, m, long in row] for row in line]
        harmony = lifted(chords(p[own or tune_[0].lower() + tune_[1:]], cut), up)
        assert not line or len(line) == len(harmony), (name, text, len(line), len(harmony))
        bars = len(harmony)
        s.scale = {(m + up) % 12 for m in scale0}
        s.part_ = n
        dyn = tuple(float(x) for x in words.get('dyn', '1').split('>'))
        plan.append((bar, bars, dyn))
        orn = float(words.get('orn', p.get('orn', .3)))

        def play(word, rows, at, role, vel, first=True):
            who, octave, sung = who_(word)
            s.role = role
            if sung:
                s.sing(who, at, rows, vel, up=12 * octave)
            else:
                s.melody(who, at, rows, vel, up=12 * octave, ornaments=orn if first else 0)
        if line and players:
            groups = players.split('>')
            every = int(words.get('every', 2)) if len(groups) > 1 else bars
            for k in range(0, bars, every):
                for j, w in enumerate(re.split(r'\+(?!\d)', groups[k // every % len(groups)])):
                    play(w, line[k:k + every], bar + k, 'lead' if j == 0 else 'more', .66, j == 0)
            for b, row in enumerate(line):
                for at, m, long in row:
                    if m is not None and long >= 3 and m % 12 not in harmony[b][int(at * len(harmony[b]) // size)][1]:
                        warn.append(f'{tune_}{b + 1}@{at} {"c c# d d# e f f# g g# a a# b".split()[m % 12]}')
        for layer in layers.replace('-', '').split():
            kind, _, spec = p[layer].partition(' ')
            s.role = kind + ' ' + layer
            head, _, body = spec.partition('|')
            if kind == 'arp':
                who, span, *ring = head.split()
                lo, hi = map(int, span.split('-'))
                shape = weights(body)
                for b, row in enumerate(harmony):
                    s.broken(bar + b, [row], .5, [[x[:2] for x in shape[b % len(shape)]]], who=who, lo=lo, hi=hi, ring=float(ring[0][1:]) if ring else 3.)
            elif kind == 'riff':
                who, _, notes = spec.partition(' ')
                s.riff(who, bar, bars, [[(at, None if m is None else m + up, long) for at, m, long in row] for row in tune(notes, size)], .55)
            elif kind == 'stab':
                s.stabs(bar, harmony, [(w.split(':')[0], *map(int, w.split(':')[1].split('-'))) for w in head.split()], weights(body))
            elif kind == 'hand':
                s.hand(bar, harmony, head.strip(), [[(int(e), what, float(w or 1)) for e, what, w in re.findall(r'(\d+)([bfs])([\d.]*)', one)] for one in body.split('|')])
            elif kind == 'kit':
                rows = spec.split('|')
                for b in range(bars):
                    text_ = p[words['fill']].partition(' ')[2] if 'fill' in words and b == bars - 1 else rows[b % len(rows)]
                    if layer == words.get('fill', '') or ('fill' in words and b == bars - 1 and layer != layers.split()[[p[x].startswith('kit') for x in layers.split()].index(True)]):
                        continue
                    for drum in text_.split(';'):
                        d, *places = drum.split()
                        for e, w in weights(' '.join(places))[0] if places != ['-'] else ():
                            s.add(d, (bar + b) * size + e, 0, 4, .5 * w * rng.uniform(.86, 1.1), loose=.009)
            else:
                raise ValueError(text)
        if 'bass' in words:
            who, _, beats = (words['bass'] or 'bass').partition(':')
            s.role = 'bass'
            s.bass(bar, harmony, .5, who=who, beats=tuple(int(x) for x in beats.split(',')) if beats else (0,))
        if 'walk' in words:
            s.role = 'bass'
            s.walk(bar, harmony, words['walk'] or 'bass')
        if 'pad' in words:
            s.role = 'pad'
            s.bed(bar, harmony, .4, sum((PADS[x] for x in words['pad'].split('+')), ()))
        if 'ans' in words:
            who, _, span = words['ans'].partition(':')
            s.role = 'answer'
            s.answer(who, bar, harmony, line or [[] for _ in range(bars)], .5, *map(int, span.split('-')))
        if '2nd' in words:
            who, octave, _ = who_(words['2nd'])
            s.role = 'second'
            s.second(who, bar, line, harmony, .55, up=12 * octave)
        if 'with' in words:
            t, _, w = words['with'].partition('@')
            other = tune(p[t], size)
            for one in re.split(r'\+(?!\d)', w):
                play(one, [[(at, None if m is None else m + up, long) for at, m, long in row] for row in other], bar, 'second', .6, False)
        if 'drone' in words:
            s.role = 'drone'
            who, _, notes = (words['drone'] if ':' in words['drone'] else 'cello:' + words['drone']).partition(':')
            for b in range(0, bars, 2):
                for m in notes.split(','):
                    s.add(who, (bar + b) * size, pitch(m) + up, min(2, bars - b) * size * 1.03, .5, attack=.5, release=.8, curve=(.8, 1.05, .8))
        s.role = 'fx'
        if 'gliss' in words:
            # up the scale into the next part
            run_ = [m for m in range(55, 91) if m % 12 in s.scale and m % 12 in {n for c in harmony[-1] for n in c[1]} | ({(root + up) % 12, (root + up + 7) % 12})]
            for k, m in enumerate(run_):
                s.add(words['gliss'] or 'concert', (bar + bars) * size - 2.5 + 2.4 * k / len(run_), m, 2.5, .2 + .15 * k / len(run_), loose=.002)
        if 'swell' in words:
            s.add(words['swell'] or 'cymbal', (bar + bars - 2) * size, 0, 2.3 * size, .5)
        if 'sea' in words:
            for b in range(0, bars, 4):
                s.add('sea', (bar + b) * size, 0, 5 * size, .5)
        if 'wind' in words:
            s.add('wind', bar * size, 0, 8, .4)
        bar += bars
    s.scale, s.part_ = scale0, len(lines)
    first, notes = harmony[-1][-1]
    s.role = 'end'
    ring = [m for m in range(low(first, 36), 76) if m % 12 in notes]
    ring = [ring[0]] + [m for m in ring[1:] if m > ring[0] + 6][:6]
    close = p.get('end', 'harp')
    if ':' in close:
        for word in close.split():
            who, _, names = word.partition(':')
            for k, m in enumerate(names.split(',')):
                s.add(who, bar * size + k * p.get('roll', .02) / s.eighth, pitch(m) if m else 0, 1.6 * size, .5, loose=.01)
    else:
        s.strum(close, bar * size, ring, .5, long=14, roll=p.get('roll', .07))
        s.role = 'bass'
        s.add('bass', bar * size, low(first, 33), 8, .5)
        s.role = 'pad'
        s.bed(bar, [harmony[-1][-1:] * cut] * 2, .3, PADS['soft'])
    plan.append((bar, 2, (max(.6, plan[-1][2][-1]),)))
    bar += 2
    s.slow = (bar - 7, p.get('slow', .9))
    clean(s)
    return s, bar, plan, warn


def paced(p, lines, size):
    """The seconds of the form, in eighths: a part may go faster, broaden at its end, or be waited after."""
    took = []
    for text in lines:
        what = text.partition(':')[0].strip().partition('+')[0]
        own = what.partition('=')[2] or what[0].lower() + what.partition('=')[0][1:]
        words = dict(w.partition('=')[::2] for w in text.split(' / ')[-1].split())
        part = np.full(len(p[own].split()) * size, 1 / float(words.get('tempo', 1)))
        part[-size:] *= 1 + float(words.get('rit', 0)) * np.linspace(.3, 1.7, size)
        part[-1] += float(words.get('hold', 0))
        took.append(part)
    took = np.concatenate(took)
    return None if (took == 1).all() else np.concatenate([[0], np.cumsum(took)])


def clean(s):
    """Takes out the notes of the patterns that would rub a half step against a note the tune holds."""
    held = [s.parts[w][k] + (r == 'pad',) for n, r, w, k in s.tags if r in ('lead', 'more', 'answer', 'second', 'pad') and s.parts[w][k][2] > .35]
    starts = np.array([x[0] for x in held])
    gone = collections.defaultdict(set)
    for n, r, w, k in s.tags:
        if r.split()[0] in ('arp', 'stab', 'hand') and w not in band.UNPITCHED:
            t, m, long, *_ = s.parts[w][k]
            for i in np.nonzero((starts < t + min(long, 1.) - .12) & (starts > t - 4))[0]:
                # over a bed a major seventh may ring, but not as a half step
                if abs(held[i][1] - m) in ((1,) if held[i][-1] else (1, 13)) and held[i][0] + held[i][2] > t + .15:
                    gone[w].add(k)
    # a long note under the tune makes room for it
    tunes_ = {}
    for n, r, w, k in s.tags:
        if r in ('pad', 'answer', 'second'):
            over = ('lead', 'more', 'second', 'answer') if r == 'pad' else ('lead', 'more')
            if over not in tunes_:
                tunes_[over] = [s.parts[v][j] for _, q, v, j in s.tags if q in over and s.parts[v][j][2] > .3]
            lead = tunes_[over]
            starts = np.array([x[0] for x in lead])
            t, m, long, *rest = s.parts[w][k]
            for i in np.nonzero((starts < t + long) & (starts > t - 4))[0] if lead else ():
                a, z = lead[i][0], lead[i][0] + lead[i][2]
                if abs(lead[i][1] - m) in (1, 13) and min(z, t + long) - max(a, t) > .25:
                    if a - t >= t + long - z:
                        long = a - t + .04
                    else:
                        t, long = z, t + long - z
                    if long < .35:
                        gone[w].add(k)
                        break
            s.parts[w][k] = (t, m, long, *rest)
    if gone:
        new = {}
        for w, notes in s.parts.items():
            kept = [k for k in range(len(notes)) if k not in gone[w]]
            new[w] = {k: i for i, k in enumerate(kept)}
            s.parts[w] = [notes[k] for k in kept]
        s.tags = [(n, r, w, new[w][k]) for n, r, w, k in s.tags if k in new[w]]


_heard = {}


def energy(players, who, midi, long, vel):
    """How loud one note is to the ear, times its length."""
    key = (who, midi // 2, round(min(long, 2.), 1), vel > .62)
    if key not in _heard:
        y = players[who].play(midi, min(long, 2.), .65 if vel > .62 else .5)
        y = np.pad(y.mean(1) * 1.41 if y.ndim == 2 else y, (0, 2048))
        if who in band.EQ:
            y = band.shape(y, band.EQ[who])
        y = band.shape(y, lambda f: 4 / (1 + (1500 / f) ** 4) - 10 * np.log10(1 + (110 / f) ** 4))
        _heard[key] = float((y ** 2).sum()) / SR / (.65 if vel > .62 else .5) ** 2
    return _heard[key] * vel ** 2


def even(s, plan, own):
    """Gives every layer of every part its level against the tune."""
    players = band.band()
    stage = {**band.STAGE, **own}
    size = s.size
    total = {}

    def grown(n, t):
        """A part that swells or fades: how loud it is at a moment, against its own middle."""
        bar, bars, dyn = plan[n]
        a, z = s.time(bar * size), s.time((bar + bars) * size)
        return float(np.interp((t - a) / (z - a), (0, 1), (dyn[0], dyn[-1]))) / (sum(dyn) / len(dyn))
    for n, role, who, k in s.tags:
        if who not in players:
            players[who] = band.GUESTS[who]()
        t, midi, long, vel, extra = s.parts[who][k]
        if role != 'fx':
            total.setdefault((n, role), [0., []])
            total[n, role][0] += energy(players, who, midi, long, vel) * stage[who][1] ** 2
            total[n, role][1].append((who, k))
    sung = {n for n, role in total if role == 'lead'}
    for (n, role), (sum_, notes) in total.items():
        bar, bars, dyn = plan[n]
        dyn = sum(dyn) / len(dyn)
        # without a tune the patterns are what one listens to
        last = n == len(plan) - 1
        dyn *= 1 if n in sung or last else 1.7
        seconds = s.time((bar + bars) * size) - s.time(bar * size)
        want = 10 ** (s.levels[role.split()[0]] / 10) * (.05 * dyn) ** 2
        if role in ('lead', 'more', 'second', 'answer'):
            # a tune with rests is not made louder for them
            seconds *= min(1., sum(s.parts[w][k][2] for w, k in notes) / seconds)
        if s.big and role.startswith('kit'):
            # a lonely stroke is not as loud as a whole pattern
            seconds *= min(1., len(notes) / (6 * bars))
        if last and role in ('end', 'bass'):
            # one chord: a slow song's long bars do not make it louder
            seconds = min(seconds, 2.)
        gain = float(np.clip(np.sqrt(want * seconds / (sum_ + 1e-12)), .08, 9))
        for who, k in notes:
            t, midi, long, vel, extra = s.parts[who][k]
            s.parts[who][k] = (t, midi, long, vel, {**extra, 'gain': gain * grown(n, t) * extra.get('gain', 1.), **(dict(push=.55 + .5 * grown(n, t) * sum(plan[n][2]) / len(plan[n][2])) if s.big else {})})


def length(s, bars):
    n = bars * s.size
    return s.eighth * (n if s.pace is None else n + s.pace[-1] - (len(s.pace) - 1))


def clashes(s):
    held = [(x[0], x[0] + min(x[2], 1.5), x[1], w) for w, p in s.parts.items() if w not in band.UNPITCHED for x in p if x[2] > 1.4 * s.eighth]
    bad = {}
    for k, (a, z, m, w) in enumerate(held):
        for c, d, q, o in held[k + 1:]:
            if abs(m - q) in (1, 13) and w != o and min(z, d) - max(a, c) > .3:
                bad[int(max(a, c) / s.eighth / s.size), w, o, m, q] = 1
    return sorted(bad)


if __name__ == '__main__':
    book, *names, out = sys.argv[1:]
    sys.modules['studio'] = sys.modules['__main__']
    importlib.import_module('books.' + book)
    look = out == '-'
    if out == 'ts':
        # the rows for webclient/src/lib/sound/bard.ts
        for name, p in BOOK.items():
            s, bars, *_ = read(name)
            eighth = round(length(s, bars) / bars / s.size, 4)
            print(f"    {{ file: '/music/{name}.mp3', title: '{p['title'].replace(chr(39), chr(8217))}', eighth: {eighth}, bars: {bars}, size: {p['size']} }},")
        sys.exit()
    for name in names or BOOK:
        rng.bit_generator.state = np.random.default_rng(sum(map(ord, name)) * 7919).bit_generator.state
        p = BOOK[name]
        try:
            s, bars, plan, warn = read(name)
        except Exception as e:
            if not look:
                raise
            print(name, 'ERROR', type(e).__name__, str(e)[:300])
            continue
        long = length(s, bars)
        if look:
            t = np.arange(4, long - 8, 1.)
            act = [len({w for w, q in s.parts.items() for x in q if x[0] <= u < x[0] + x[2]}) for u in t]
            bad = clashes(s)
            print(f'{name:13s} {bars:3d} bars {int(long // 60)}:{int(long % 60):02d} {sum(map(len, s.parts.values())) / long:4.1f} notes/s {np.mean(act):4.1f} at once, {len(s.parts)} players; clashes {len(bad)}', bad[:6], '; long notes outside the chord:', ' '.join(dict.fromkeys(warn)))
        else:
            even(s, plan, p.get('stage', {}))
            made = s.finish(name, long + p.get('tail', 4), out, room=p.get('hall', (1.6, .9)), loud=p.get('loud', -18. if name.startswith('bard') else -20.), air=p.get('air', 1.5), stage=p.get('stage', {}), **({'bite': p['bite']} if 'bite' in p else {}))
            sound, stems = made
            level = [20 * np.log10(np.sqrt((sound[i:i + SR] ** 2).mean()) + 1e-6) for i in range(0, len(sound) - 7 * SR, SR)]
            if s.big:
                print(name, film.balance(sound))
            print(f'{name:13s} {len(sound) / SR:.0f} s, {band.loudness(sound):.1f} LUFS, peak {np.abs(sound).max():.2f}, a second is {min(level[2:]):.0f} to {max(level):.0f} dB, jumps up to {max(np.diff(level[2:])):.0f}, clashes {len(clashes(s))}', '; last seconds', *(f'{20 * np.log10(np.sqrt((sound[len(sound) - (k + 1) * SR:len(sound) - k * SR] ** 2).mean()) + 1e-6):.0f}' for k in (4, 3, 2, 1, 0)), flush=True)
