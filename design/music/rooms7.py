"""rooms7.py <room>-4 <outdir>: fourth pieces. Each room has a band and a groove that no other room has."""
from rooms import LOWER, Room, run
from songs import key
from tunes import chords, tune


class House(Room):
    def trade(self, bar, line, *players, every=2, ornaments=.3):
        """The tune goes round: `every` bars to each. players: (who, vel, octaves up)."""
        for k in range(0, len(line), every):
            who, vel, up = players[k // every % len(players)]
            self.melody(who, bar + k, line[k:k + every], vel, up=12 * up, ornaments=ornaments)

    def lead(self, bar, line, *players, ornaments=.3):
        """Together. players: (who, vel, octaves up); the first one plays the ornaments."""
        for k, (who, vel, up) in enumerate(players):
            self.melody(who, bar, line, vel, up=12 * up, ornaments=0 if k else ornaments)

    def stabs(self, bar, harmony, vel, players, places, every=(1, 0)):
        """Short chords of a section. players: (who, lo, hi); places: (eighth, how hard)."""
        for b, row in enumerate(harmony):
            if b % every[0] != every[1]:
                continue
            for e, w in places:
                for who, lo, hi in players:
                    self.add(who, (bar + b) * self.size + e, self.near((who, lo, 'stab'), row[int(e * len(row) // self.size)][1], lo, hi), 1.2, vel * w, loose=.008)

    def wash(self, who, bar, bars, vel, every=2):
        for b in range(0, bars, every):
            self.add(who, (bar + b) * self.size, 0, every * self.size * 1.25, vel)


# ---------------------------------------------------------------- foundry: C minor, in eight, swung
FA = '''c5:3 eb5 d5:2 c5:2 | g4:4 -:2 g4 bb4 | c5:3 d5 eb5:2 c5:2 | d5:6 -:2 | eb5:3 f5 eb5:2 c5:2 | ab4:3 g4 ab4:2 c5:2 | bb4:2 ab4 bb4 f4:2 d4:2 | g4:6 -:2'''
FA2 = '''c5:3 eb5 d5:2 c5:2 | g4:4 -:2 g4 bb4 | c5:3 d5 eb5:2 c5:2 | d5:6 -:2 | eb5:3 f5 g5:2 eb5:2 | f5:3 eb5 c5:2 ab4:2 | g4:2 ab4 g4 b4:2 d5:2 | c5:6 -:2'''
FB = '''g4:3 bb4 eb5:4 | d5:3 c5 bb4:4 | c5:3 d5 eb5:2 c5:2 | bb4:6 -:2 | ab4:3 c5 f5:4 | eb5:3 d5 c5:4 | d5:2 c5 d5 b4:2 g4:2 | d5:6 -:2'''
FC = 'c5:6 bb4:2 | g4:8 | ab4:6 g4:2 | eb4:8 | c4:4 eb4:4 | f4:4 d4:4 | b3:4 d4:4 | g4:8'
FHA, FHA2 = 'Cm Gm Ab Bb Cm Fm Bb Gm', 'Cm Gm Ab Bb Cm Fm G Cm'
FHB, FHC = 'Eb Bb Ab Eb Fm Cm G G', 'Ab Eb Fm Cm Ab Bb G G'


def foundry4(out):
    """The Machine Learns to Dance: night shift, nobody looks, and the big press has found out that it can swing."""
    s = House(.205, size=8, beat=2, lilt=(0, .2), drift=.007, slow=(76, .8))
    s.scale = key(3)
    T, C = lambda t: tune(t, 8), chords
    wheel = dict(who='cspic', vel=.5, lo=36, hi=60, ring=1, shape=[[(0, 0), (2, 1), (3, 2), (4, 0), (6, 2), (7, 1)], [(0, 0), (1, 0), (2, 1), (4, 2), (5, 1), (6, 0)]])
    pump = dict(who='gstac', vel=.55, lo=36, hi=57, ring=1, shape=[[(0, 0), (3, 1), (4, 2), (6, 1)], [(0, 0), (3, 2), (6, 1), (7, 1)]])
    cogs = dict(who='vpizz', vel=.42, lo=60, hi=82, ring=1.5, shape=[[(1, 1), (3, 2), (5, 3), (7, 2)], [(1, 2), (2, 3), (5, 2), (7, 1)]])
    spark = dict(who='xylo', vel=.34, lo=72, hi=92, ring=1.5, shape=[[(5, 2), (6, 1), (7, 3)], [], [(3, 1), (4, 2), (5, 3)], [(6, 2)]])
    hammer = (.42, ('cajon', 0, 1), ('cajon', 5, .55, 2, 1), ('slap', 2, .5), ('slap', 6, .7), ('slap', 7, .3))
    metal = (.34, ('brake', 2, .7), ('brake', 6, 1), ('brake', 7, .4, 2, 1), ('anvil', 4, .4, 4, 3))
    steam = (.3, *(('shake', e, w) for e, w in enumerate((1, .5, .8, .5, .9, .5, .8, .6))))
    clock = (.26, ('block', 0, 1), ('block', 3, .7), ('block', 6, .8))
    crew = (('bstac', 43, 55), ('hstac', 51, 62), ('kstac', 58, 70))

    # one wheel after the other
    h = C('Cm Cm Cm Cm Cm/Bb Cm Ab G')
    s.broken(0, h, **wheel)
    s.hits(0, 8, *steam)
    s.hits(2, 6, *clock)
    s.broken(2, h[2:], **{**pump, 'vel': .48})
    s.hits(4, 4, *hammer)
    s.broken(4, h[4:], **{**cogs, 'vel': .36})
    s.wash('cymbal', 6, 2, .5)
    b = 8

    def works(b, harmony, *layers, bass=.5, press=0., pad=0.):
        for who in layers:
            (s.broken(b, harmony, **who) if isinstance(who, dict) else s.hits(b, len(harmony), *who))
        if bass:
            s.bass(b, harmony, bass, beats=(0, 4))
        if press:
            s.stabs(b, harmony, press, crew, ((3, 1), (6, .8)), every=(2, 1))
        if pad:
            s.bed(b, harmony, pad)
        return b + len(harmony)

    s.lead(b, T(FA), ('clarinet', .62, 0))
    b = works(b, C(FHA), wheel, pump, hammer, clock, steam)
    s.lead(b, T(FA2), ('clarinet', .66, 0), ('bassoon', .46, -1))
    b = works(b, C(FHA2), wheel, pump, cogs, hammer, metal, steam, press=.4)
    # the foreman's radio
    s.trade(b, T(FB), ('tin', .56, 0), ('tin', .56, 0), ('clarinet', .62, 0), ('tin', .58, 0), ornaments=.2)
    s.answer('cello', b, C(FHB), T(FB), .5, 48, 60)
    b = works(b, C(FHB), wheel, cogs, spark, hammer, metal, steam, press=.44, pad=.24)
    s.lead(b, T(FA2), ('violins', .74, 0), ('clarinet', .5, 0))
    s.second('kstac', b, T(FA2), C(FHA2), .44)
    b = works(b, C(FHA2), wheel, pump, cogs, spark, hammer, metal, steam, press=.46, pad=.26)
    # the furnace door: everything stops but one wheel, and a horn looks into the light
    s.sing('horn', b, T(FC), .56, up=-12)
    s.broken(b, C(FHC), who='vibes', vel=.4, lo=60, hi=84, ring=5, shape=[[(0, 1), (3, 2), (6, 3)], [(1, 3), (4, 2)]])
    s.broken(b, C(FHC), **{**wheel, 'vel': .34, 'shape': [[(0, 0), (3, 0), (6, 0)], [(0, 0), (4, 0)]]})
    s.bed(b, C(FHC), .32, (('violins', 62, 74), ('atrem', 55, 66), ('deep', 31, 31)))
    s.hits(b, 8, .24, ('block', 0, 1), ('block', 6, .6), ('brake', 4, .8, 2, 1))
    s.sing('clarinet', b + 4, T('eb5:8 | d5:6 c5:2 | d5:8 | b4:8'), .46)
    s.hits(b + 6, 2, .34, ('cajon', 0, .7), ('cajon', 3, .6), ('cajon', 6, .8), ('slap', 4, .6), ('slap', 7, .7), rise=.3)
    s.wash('cymbal', b + 6, 2, .6)
    b += 8
    # two bars each, and nobody lets the other finish
    s.trade(b, T(FA), ('pluck', .72, 0), ('gstac', .74, -1), ('kstac', .72, 0), ('tin', .52, 0), ornaments=0)
    b = works(b, C(FHA), wheel, spark, hammer, clock, steam)
    s.trade(b, T(FB), ('violins', .74, 0), ('horn', .56, -1), ornaments=.2)
    s.answer('clarinet', b, C(FHB), T(FB), .44, 55, 67)
    b = works(b, C(FHB), wheel, pump, cogs, hammer, metal, steam, press=.46, pad=.3)
    s.lead(b, T(FA2), ('violins', .8, 0), ('tin', .5, 0), ('bassoon', .56, -1))
    s.second('clarinet', b, T(FA2), C(FHA2), .5)
    b = works(b, C(FHA2), wheel, pump, cogs, spark, hammer, metal, clock, steam, bass=.56, press=.5, pad=.34)
    # and the wheels stop, one after the other
    s.lead(b, T('c5:3 eb5 d5:2 c5:2 | g4:6 -:2 | c5:3 eb5 d5:2 c5:2 | g4:6 -:2'), ('clarinet', .56, 0), ornaments=0)
    s.broken(b, C('Cm Gm Cm Gm'), **wheel)
    s.broken(b, C('Cm Gm'), **pump)
    s.hits(b, 4, *clock)
    s.hits(b, 2, *steam)
    s.broken(b + 4, C('Cm Cm'), who='cspic', vel=.36, lo=36, hi=60, ring=1, shape=[[(0, 0), (4, 1)], [(0, 0)]])
    s.hits(b + 4, 2, .2, ('block', 0, 1))
    s.stabs(b + 6, C('Cm'), .44, crew, ((0, 1),))
    s.ring_out(b + 6, [48, 55, 60, 63, 67, 72], .46, who='vibes', roll=.05)
    s.add('bass', (b + 6) * 8, 36, 8, .5)
    b += 8
    return s, b, s.finish('foundry-4', b * 8 * s.eighth + 3, out, room=(1.7, .9), loud=-20., air=2., stage=dict(anvil=(.55, 6., 1.)))


# ---------------------------------------------------------------- grove: G major, in nine
GA = '''d5:2 e5 g5:2 e5 d5:3 | b4:2 d5 e5:2 d5 b4:3 | c5:2 e5 g5:2 e5 c5:3 | e5:3 d5:3 -:3 | d5:2 e5 g5:2 a5 b5:3 | a5:2 g5 e5:2 g5 d5:3 | c5:2 d5 e5:2 c5 a4:2 b4 | g4:6 -:3'''
GB = '''e5:3 g5:2 f#5 e5:3 | d5:2 b4 d5:2 e5 b4:3 | c5:3 e5:2 d5 c5:3 | b4:6 -:3 | e5:3 g5:2 f#5 g5:2 a5 | b5:2 a5 g5:2 f#5 e5:3 | c5:2 e5 d5:2 c5 a4:2 b4 | d5:6 -:3'''
GC = 'g4:6 a4:3 | b4:9 | c5:6 b4:3 | a4:9 | e5:6 d5:3 | c5:6 b4:3 | a4:3 f#4:6 | g4:9'
GHA, GHB, GHC = 'G Em C C/G/D G C/C/G Am/Am/D G', 'Em G C Em Em Em/Em/C Am/D/D D', 'C Em Am D Am Am/Am/Em D G'


def grove4(out):
    """Mushrooms Keep Their Own Hours: small wooden sounds under the ferns, and a dance in nine that no grown-up was told about."""
    s = House(.215, size=9, beat=3, lilt=(0, .05, .02), drift=.009, slow=(74, .8))
    s.scale = key(7)
    T, C = lambda t: tune(t, 9), lambda t: chords(t, 3)
    thumb = dict(who='kalimba', vel=.56, lo=59, hi=82, ring=4, shape=[[(0, 0), (2, 2), (3, 3), (5, 1), (6, 2), (8, 4)], [(0, 1), (2, 3), (3, 2), (4, 4), (6, 0), (8, 2)]])
    iron = dict(who='mbira', vel=.5, lo=46, hi=66, ring=4, shape=[[(0, 0), (3, 2), (5, 1), (6, 3)], [(0, 0), (2, 1), (4, 2), (6, 2), (8, 1)]])
    logs = dict(who='balafon', vel=.42, lo=64, hi=86, ring=1.5, shape=[[(1, 1), (2, 2), (4, 3), (5, 2), (7, 1), (8, 2)], [(1, 2), (4, 1), (5, 3), (7, 2)]])
    lute = dict(who='lute', vel=.5, lo=43, hi=67, ring=2.5, shape=[[(0, 0), (2, 3), (3, 1), (5, 3), (6, 2), (8, 3)]])
    dew = dict(who='concert', vel=.4, lo=55, hi=91, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 5), (8, 4)], [(0, 1), (3, 5), (4, 4), (5, 3), (6, 2)]])
    log = (.4, ('slit', 0, 1), ('slot', 3, .7), ('slit', 5, .5, 2, 1), ('slot', 6, .8), ('slot', 8, .4))
    feet = (.36, ('frame', 0, 1), ('tap', 3, .5), ('frame', 6, .6), ('tap', 8, .4, 2, 1))
    seeds = (.3, *(('shake', e, w) for e, w in enumerate((1, .4, .6) * 3)))
    twig = (.22, ('block', 2, .8), ('block', 5, .7, 2, 0), ('block', 8, 1))

    s.broken(0, C('G G C D'), **thumb)
    s.broken(2, C('C D'), **iron)
    s.hits(2, 2, *log)
    b = 4

    def under(b, harmony, *layers, bass=.46, pad=0.):
        for x in layers:
            (s.broken(b, harmony, **x) if isinstance(x, dict) else s.hits(b, len(harmony), *x))
        if bass:
            s.bass(b, harmony, bass, beats=(0, 6))
        if pad:
            s.bed(b, harmony, pad)
        return b + len(harmony)

    s.lead(b, T(GA), ('ocarina', .6, 0), ornaments=.4)
    b = under(b, C(GHA), thumb, iron, log, seeds)
    s.lead(b, T(GA), ('ocarina', .62, 0), ('low_rec', .56, -1), ornaments=.45)
    b = under(b, C(GHA), thumb, lute, log, feet, seeds, twig)
    # a frog with opinions, and a wren
    s.trade(b, T(GB), ('bassoon', .6, -1), ('flute', .62, 0), ornaments=.35)
    b = under(b, C(GHB), thumb, iron, logs, log, seeds, twig, pad=.22)
    s.trade(b, T(GB), ('clarinet', .6, 0), ('ocarina', .62, 0), ornaments=.4)
    s.answer('cello', b, C(GHB), T(GB), .5, 47, 59)
    b = under(b, C(GHB), thumb, lute, logs, log, feet, seeds, twig, pad=.26)
    s.lead(b, T(GA), ('fiddle', .64, 0), ('ocarina', .46, 0), ornaments=.5)
    s.second('clarinet', b, T(GA), C(GHA), .44)
    b = under(b, C(GHA), lute, logs, iron, log, feet, seeds, pad=.28)
    # a cloud goes over the moon: nobody moves
    s.sing('low_rec', b, T(GC), .66)
    s.sing('cello', b, T('e4:9 | g4:6 f#4:3 | e4:9 | f#4:6 d4:3 | e4:9 | e4:6 g4:3 | f#4:3 d4:6 | b3:9'), .5, up=-12)
    s.broken(b, C(GHC), **dew)
    s.broken(b, C(GHC), **{**thumb, 'vel': .36, 'shape': [[(2, 3), (5, 2)], [(4, 4)]]})
    s.bed(b, C(GHC), .26, (('vtrem', 67, 78), ('viola', 57, 67), ('deep', 31, 31)))
    s.hits(b, 8, .2, ('slit', 0, 1, 2, 0), ('block', 7, .9, 4, 3))
    s.add('wind', b * 9, 0, 9, .5)
    b += 8
    s.trade(b, T(GA), ('pluck', .7, 0), ('kstac', .68, 0), ('fstac', .7, 0), ('gstac', .72, -1), ornaments=0)
    b = under(b, C(GHA), thumb, iron, log, seeds, twig, bass=.42)
    s.lead(b, T(GB), ('flute', .64, 0), ('fiddle', .5, 0), ornaments=.4)
    s.second('clarinet', b, T(GB), C(GHB), .46)
    b = under(b, C(GHB), lute, logs, dew, log, feet, seeds, twig, bass=.5, pad=.32)
    s.lead(b, T(GA), ('ocarina', .7, 0), ('fiddle', .56, 0), ('low_rec', .54, -1), ornaments=.5)
    s.answer('horn', b, C(GHA), T(GA), .34, 52, 64)
    b = under(b, C(GHA), thumb, lute, logs, log, feet, seeds, twig, (.2, ('tamb', 3, .7), ('tamb', 6, 1)), bass=.54, pad=.34)
    s.lead(b, T('c5:2 d5 e5:2 c5 a4:2 b4 | g4:6 -:3 | c5:2 d5 e5:2 c5 a4:2 b4'), ('ocarina', .52, 0), ornaments=.2)
    s.broken(b, C('Am/Am/D G Am/Am/D'), **thumb)
    s.broken(b, C('Am/Am/D G Am/Am/D'), **iron)
    s.hits(b, 3, .3, *log[1:])
    s.lead(b + 3, T('g4:9'), ('low_rec', .5, 0), ornaments=0)
    s.ring_out(b + 3, [43, 50, 55, 59, 62, 67, 71], .42, who='concert', roll=.08)
    s.hits(b + 3, 1, .3, ('slit', 0, 1), ('block', 7, .7), ('block', 8, .9))
    b += 5
    return s, b, s.finish('grove-4', b * 9 * s.eighth + 3, out, room=(1.35, .95), loud=-20., air=2.5, stage=dict(flute=(.42, 1.05, .42), tamb=(.5, .9, .4)))


# ---------------------------------------------------------------- sunken temple: F sharp dorian, three and three and two
SA = '''c#5:3 e5:3 f#5:2 | d#5:3 c#5:3 b4:2 | c#5:3 a4:3 f#4:2 | f#4:6 -:2 | a4:3 c#5:3 e5:2 | d#5:3 b4:3 f#4:2 | g#4:3 b4:3 e5:2 | c#5:6 -:2'''
SA2 = '''c#5:3 e5:3 f#5:2 | d#5:3 c#5:3 b4:2 | c#5:3 a4:3 f#4:2 | f#4:6 -:2 | a4:3 c#5:3 e5:2 | f#5:3 d#5:3 b4:2 | g#4:3 b4:3 g#4:2 | f#4:6 -:2'''
SB = '''f#5:4 e5:4 | c#5:3 b4:3 a4:2 | b4:3 c#5:3 e5:2 | f#5:6 -:2 | d5:4 f#5:4 | e5:3 c#5:3 a4:2 | b4:3 d#5:3 f#5:2 | g#5:6 -:2'''
SC = 'f#4:5 a4:3 | b4:5 g#4:3 | a4:8 | c#5:8 | f#4:5 a4:3 | b4:5 e5:3 | c#5:8 | b4:4 g#4:4'
SHA, SHA2 = 'F#m B F#m B A B E F#m', 'F#m B F#m B A B E F#m'
SHB, SHC = 'D A E F#m D A B C#m', 'D E F#m F#m D E A E'


def sunken4(out):
    """The Market Under the Water: lamps in jars, a drum with sand in it, and stalls that sell what ships have dropped."""
    s = House(.232, size=8, beat=3, sway=.03, drift=.009, slow=(80, .9))
    s.scale = key(4)
    T, C = lambda t: tune(t, 8), chords
    thumb = dict(who='mbira', vel=.56, lo=47, hi=78, ring=5, shape=[[(0, 0), (1, 3), (2, 5), (3, 1), (4, 4), (5, 6), (6, 2), (7, 5)], [(0, 0), (1, 4), (3, 2), (4, 5), (6, 3), (7, 4)]])
    jars = dict(who='marimba', vel=.46, lo=42, hi=66, ring=2, shape=[[(0, 0), (3, 2), (5, 1), (6, 3)], [(0, 0), (2, 1), (3, 2), (6, 1), (7, 2)]])
    lamps = dict(who='vibes', vel=.36, lo=66, hi=88, ring=4, shape=[[(3, 2), (6, 3)], [(1, 3), (4, 1)], [(3, 1), (5, 2), (7, 3)], []])
    nets = dict(who='concert', vel=.4, lo=45, hi=88, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 5), (7, 4)], [(0, 1), (3, 4), (4, 5), (6, 3)]])
    coins = dict(who='vpizz', vel=.36, lo=62, hi=83, ring=1.5, shape=[[(2, 2), (5, 3), (7, 1)], [(2, 1), (4, 3), (5, 2)]])
    hand = (.44, ('tumba', 0, 1), ('conga', 3, .75), ('quinto', 5, .4), ('conga', 6, .85), ('quinto', 7, .5, 2, 1), ('quinto', 2, .3))
    sand = (.3, ('shack', 0, 1), ('shack', 3, .7), ('shack', 6, .8), ('cabasa', 2, .6), ('cabasa', 5, .6))
    wood = (.26, ('slot', 0, .8), ('slot', 3, 1), ('slit', 6, .9))

    s.wash('sea', 0, 8, .5, every=4)
    s.add('wind', 4, 0, 9, .5)
    s.broken(1, C('F#m B F#m F#m B F#m B'), **thumb)
    s.hits(4, 4, *hand)
    s.broken(4, C('F#m B F#m B'), **jars)
    s.bells(2, T('-:3 c#6:5 | -:8 | -:3 b5:5 | -:8 | -:3 c#6:5 | -:8'), .3, who='vibes')
    b = 8

    def under(b, harmony, *layers, bass=.46, pad=0., voices=LOWER):
        for x in layers:
            (s.broken(b, harmony, **x) if isinstance(x, dict) else s.hits(b, len(harmony), *x))
        if bass:
            s.bass(b, harmony, bass, beats=(0, 6))
        if pad:
            s.bed(b, harmony, pad, voices)
        return b + len(harmony)

    deepsea = (('atrem', 55, 66), ('cello', 45, 56), ('deep', 31, 31))
    s.lead(b, T(SA), ('warm', .62, 0), ornaments=.25)
    b = under(b, C(SHA), thumb, jars, hand, sand)
    s.lead(b, T(SA2), ('warm', .66, 0), ('low_rec', .52, -1), ornaments=.3)
    b = under(b, C(SHA2), thumb, jars, lamps, hand, sand, wood, pad=.22, voices=deepsea)
    s.sing('cello', b, T(SB), .84, up=-12)
    s.answer('violins', b, C(SHB), T(SB), .4, 68, 80)
    b = under(b, C(SHB), thumb, nets, coins, hand, sand, bass=.5, pad=.24, voices=deepsea[:1] + deepsea[2:])
    s.lead(b, T(SA2), ('oboe', .54, 0), ('clarinet', .44, -1), ornaments=.35)
    b = under(b, C(SHA2), thumb, jars, coins, lamps, hand, sand, wood, bass=.5, pad=.26)
    # below the last lamp
    s.sing('mute', b, T(SC), .62, up=-12)
    s.broken(b, C(SHC), **{**nets, 'vel': .36})
    s.broken(b, C(SHC), who='glass', vel=.3, lo=73, hi=88, ring=8, shape=[[(0, 1)], []])
    s.bed(b, C(SHC), .3, (('vtrem', 66, 77), ('viola', 56, 67), ('deep', 31, 31)))
    s.wash('sea', b, 8, .5, every=4)
    s.hits(b, 8, .24, ('tumba', 0, 1), ('slit', 6, .7, 2, 1))
    s.sing('warm', b + 4, T('d5:8 | b4:5 g#4:3 | c#5:8 | e5:8'), .4)
    s.add('wind', (b + 7) * 8, 0, 9, .45)
    b += 8
    s.trade(b, T(SA), ('kalimba', .74, 0), ('pluck', .72, 0), ('marimba', .74, 0), ('kalimba', .74, 0), ornaments=0)
    b = under(b, C(SHA), {**thumb, 'vel': .44, 'hi': 66}, hand, sand, wood, bass=.46, pad=.2)
    s.sing('violins', b, T(SB), .84)
    s.sing('cello', b, T(SB), .6, up=-12)
    s.answer('mute', b, C(SHB), T(SB), .42, 52, 64)
    b = under(b, C(SHB), thumb, nets, jars, coins, hand, sand, wood, bass=.54, pad=.3, voices=deepsea[:1] + deepsea[2:])
    s.lead(b, T(SA), ('warm', .7, 0), ('oboe', .42, 0), ornaments=.35)
    s.second('clarinet', b, T(SA), C(SHA), .44)
    b = under(b, C(SHA), thumb, jars, lamps, coins, hand, sand, wood, bass=.54, pad=.32)
    s.lead(b, T(SA2), ('warm', .72, 0), ('violins', .5, 0), ('low_rec', .52, -1), ornaments=.3)
    b = under(b, C(SHA2), thumb, jars, nets, coins, hand, sand, wood, bass=.54, pad=.32)
    s.lead(b, T('g#4:3 b4:3 g#4:2 | f#4:6 -:2'), ('low_rec', .54, 0), ornaments=0)
    s.wash('sea', b, 6, .5, every=6)
    s.broken(b, C('E F#m B F#m'), **thumb)
    s.hits(b, 3, .32, *hand[1:])
    s.ring_out(b + 4, [42, 49, 54, 57, 61, 66, 69], .44, who='concert', roll=.1)
    s.add('wind', (b + 4) * 8, 0, 9, .4)
    b += 6
    return s, b, s.finish('sunken-4', b * 8 * s.eighth + 4, out, room=(2., .85), loud=-20., air=1., stage=dict(kalimba=(-.24, 1.15, .4), warm=(.3, 1.05, .5)))


ROOMS = {'foundry-4': foundry4, 'grove-4': grove4, 'sunken-4': sunken4}

if __name__ == '__main__':
    run(ROOMS)
