"""songs4.py <song> <outdir>: more songs for the tavern's bard, composed for XMage Prism."""
from rooms import LOWER, run
from songs import ending, key
from songs2 import Tavern
from tunes import chords, lifted, tune

HIGH = (('viola', 55, 66), ('deep', 31, 31))


def higher(line, by):
    return [[(at, None if m is None else m + by, long) for at, m, long in row] for row in line]


# ---------------------------------------------------------------- a round in four voices: "Once Around the Table"
P = ['e4:4 g4:2 | a4:4 c5:2 | a4:2 g4:2 f4:2 | d4:4 g4:2', 'c5:3 d5 e5:2 | e5:4 c5:2 | f5:4 c5:2 | b4:4 d5:2',
     'g4 e4 g4 c5 g4 e4 | a4 e4 a4 c5 e5 c5 | a4 c5 f5 c5 a4 f4 | g4 b4 d5 b4 g4 b4', 'c4:6 | c4:2 e4:4 | f4:4 a4:2 | g4:6']
PC = 'a4:4 c5:2 | b4:3 a4 g4:2 | f4:4 a4:2 | g4:6 | a4:4 c5:2 | d5:3 e5 f5:2 | e5:4 c5:2 | d5:6'


def around(out):
    """Once Around the Table: one starts, the next comes in four bars later with the same tune, until the whole table sings."""
    s = Tavern(.225, size=6, beat=2, drift=.008, slow=(88, .8))
    s.scale = key(0)
    C = chords
    lines = [tune(p) for p in P]
    waltz = ((0, 'b', 1.1), (2, 's', .8), (4, 's', .7), (5, 's', .35))
    beat = (.4, ('frame', 0, 1), ('tap', 2, .5), ('tap', 4, .6), ('rim', 1, .3), ('rim', 3, .3), ('rim', 5, .4))
    loop = 'C Am F G '
    harp = dict(who='harp', vel=.4, lo=43, hi=79, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4)]])

    def sung(b, blocks, voices, up=0):
        """voices: (who, how hard, octaves up, blocks late)."""
        for k in range(blocks):
            for who, v, o, late in voices:
                if k >= late:
                    s.melody(who, b + 4 * k, higher(lines[(k - late) % 4], up), v, up=12 * o, ornaments=.1)
        return b + 4 * blocks

    s.hand(0, C(loop), .8, waltz)
    b = 4
    # seven turns: the lute, then the recorder, the fiddle and the cello
    n = sung(b, 7, (('lead', .86, 0, 0), ('tenor', .66, 0, 1), ('fiddle', .56, 0, 2), ('cello', .9, -1, 3)))
    s.dance(b, C(loop * 7), vel=.36, pattern=waltz)
    s.hits(b + 8, 20, .36, *beat[1:])
    s.bass(b + 12, C(loop * 4), .46)
    b = n
    # someone at the window has a tune of his own
    s.sing('clarinet', b, tune(PC), .62)
    b = s.dance(b, C('Am Em F C Am Dm Am G'), vel=.32, pattern=((0, 'b', 1), (2, 's', .6), (4, 's', .6)), pad=(.3, LOWER), figure=[harp])
    s.sing('fiddle', b, tune(PC), .7)
    s.sing('cello', b, tune('e4:6 | g4:4 e4:2 | a4:4 f4:2 | e4:6 | c4:4 e4:2 | f4:4 a4:2 | c5:4 a4:2 | b4:6'), .74, up=-12)
    b = s.dance(b, C('Am Em F C Am Dm Am G'), vel=.38, pattern=waltz, pad=(.36, HIGH, .3), figure=[harp], bass=(.48, (0,)), hits=[(.3, *beat[1:])])
    # again, a step higher, and closer together
    s.scale = key(2)
    n = sung(b, 9, (('fiddle', .76, 0, 0), ('lead', .82, 0, 1), ('recorder', .56, 0, 2), ('cello', .9, -1, 3)), up=2)
    s.dance(b, lifted(C(loop * 9), 2), vel=.48, pattern=waltz, pad=(.34, HIGH, .3), bass=(.58, (0, 4)), hits=[(.48, *beat[1:])], gut=.4)
    s.hits(b + 16, 20, .4, ('drum', 0, .8), ('tamb', 2, .6), ('tamb', 4, .8))
    b = n
    for who, v, o in (('fiddle', .8, 0), ('lead', .8, 0), ('tenor', .6, 0), ('cello', .86, -1)):
        s.melody(who, b, higher(tune('e4:4 g4:2 | a4:4 c5:2 | a4:2 g4:2 f4:2 | g4:2 e4:2 d4:2'), 2), v, up=12 * o)
    s.dance(b, lifted(C('C Am F G'), 2), vel=.44, pattern=waltz, pad=(.36, HIGH), bass=(.56, (0,)), hits=[(.42, *beat[1:])])
    ending(s, b + 4, [38, 50, 57, 62, 66, 74], .58, roll=.06)
    s.sing('fiddle', b + 4, tune('d4:6'), .5)
    s.sing('cello', b + 4, tune('d3:6'), .6)
    b += 7
    return s, b, s.finish('around', b * 6 * s.eighth + 3, out, room=(1.3, .95), loud=-18., air=2.5, stage=dict(lute=(-.38, .85, .24)))


# ---------------------------------------------------------------- fast, in seven and seven: "The Magpie Has a Spoon"
GA = '''e4:2 g4:2 b4:3 a4:2 g4:2 f#4:3 | e4:2 g4:2 b4 d5 b4 a4:2 f#4:2 d4:3 |
        c5:2 b4:2 a4:3 b4:2 a4:2 g4:3 | f#4:2 a4:2 f#4:3 e4:7'''
GB = '''b4:2 e5:2 g5:3 f#5:2 e5:2 d5:3 | e5:2 d5:2 b4:3 d5:2 b4:2 a4:3 |
        c5:2 e5:2 g5:3 f#5:2 d5:2 a4:3 | b4:2 a4:2 g4 f#4 d4 e4:7'''
GC = 'e4:7 g4:7 | f#4:7 d4:7 | c4:7 e4:7 | d4:7 b3:7 | e4:7 g4:7 | a4:7 f#4:7 | g4:7 e4:7 | f#4:7 b4:7'
GHA, GHB, GHC = 'Em/D Em/D Am/Em D/Em', 'Em/D Em/D C/D Em', 'C/Em D/Bm Am/C G/Em C/Em D Em/C D/B'


def magpie(out):
    """The Magpie Has a Spoon: a chase in sevens through the kitchen, over the table and out; the bird wins."""
    s = Tavern(.152, size=14, beat=14, drift=.007, slow=(56, .5))
    s.scale = key(2)
    T, C = lambda t: tune(t, 14), chords
    hop = ((0, 'b', 1.1), (2, 's', .7), (4, 's', .95), (7, 'b', 1), (9, 's', .7), (11, 's', .95), (13, 's', .4))
    wing = (.5, ('frame', 0, 1), ('tap', 2, .6), ('tap', 4, .9), ('tap', 6, .4), ('frame', 7, .75), ('tap', 9, .6), ('tap', 11, .9), ('tap', 13, .5), ('rim', 1, .4), ('rim', 3, .4), ('rim', 5, .4), ('rim', 8, .4), ('rim', 10, .4), ('rim', 12, .4))
    big = (.5, ('drum', 0, .9), ('drum', 7, .5), ('tamb', 4, .8), ('tamb', 11, 1), ('clap', 11, .5))
    trot = dict(who='pizz', vel=.5, lo=40, hi=62, ring=2, shape=[[(0, 0), (2, 2), (4, 1), (7, 0), (9, 2), (11, 1)]])
    air_ = dict(who='harp', vel=.42, lo=47, hi=81, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 0), (8, 2), (9, 3), (10, 4), (11, 5), (12, 4), (13, 3)]])
    A, B = T(GA), T(GB)
    b = s.dance(0, C('Em/D Em/D'), vel=.46, pattern=hop, hits=[(.38, *wing[1:])], figure=[trot])
    b = s.dance(b, C(GHA), ('lead', A, .86, 0, 0), vel=.44, pattern=hop, hits=[wing], figure=[trot])
    b = s.dance(b, C(GHA), ('recorder', A, .7, 1, .2), ('lead', A, .7, 0, 0), vel=.46, pattern=hop, hits=[wing], figure=[trot], bass=(.54, (0,)))
    for _ in range(2):
        b = s.dance(b, C(GHB), ('fiddle', B, .72, 0, .2), vel=.5, pattern=hop, second=('clarinet', .46), hits=[wing], figure=[trot], bass=(.58, (0,)), pad=(.34, LOWER), gut=.45)
    b = s.dance(b, C(GHA), ('recorder', A, .95, 1, .2), ('bassoon', A, .62, -1, 0), vel=.46, pattern=hop, hits=[wing], bass=(.54, (0,)))
    # the bird sits on the beam; everybody looks up
    s.sing('cello', b, T(GC), .95)
    b = s.dance(b, C(GHC), vel=.3, pattern=((0, 'b', 1), (7, 's', .7)), figure=[air_], pad=(.32, HIGH), hits=[(.22, ('frame', 0, 1), ('tap', 11, .6))])
    s.sing('fiddle', b, T(GC), .74, up=12)
    s.sing('cello', b, T(GC), .8)
    b = s.dance(b, C(GHC), vel=.38, pattern=hop, figure=[air_], pad=(.4, HIGH, .3), bass=(.52, (0,)), hits=[(.4, *wing[1:])])
    b = s.dance(b, C(GHA), ('lead', A, .9, 0, 0), ('fiddle', A, .5, 0, .2), vel=.48, pattern=hop, hits=[wing], figure=[trot], bass=(.58, (0,)))
    for k in range(2):
        b = s.dance(b, C(GHB), ('fiddle', B, .8, 0, .2), ('recorder', B, .6, 0, .1), vel=.54, pattern=hop, second=('clarinet', .5), hits=[(.56, *wing[1:]), big], figure=[trot], bass=(.64, (0,)), pad=(.42, LOWER), gut=.45)
    for k in range(2):
        b = s.dance(b, C(GHA), ('fiddle', A, .86, 1, .2), ('lead', A, .86, 0, 0), ('clarinet', A, .56, 0, 0), vel=.56, pattern=hop, hits=[(.6, *wing[1:]), big], figure=[trot], bass=(.68, (0,)), pad=(.46, LOWER), gut=.45)
    s.strum('lead', b * 14, [52, 59, 64, 67, 71, 76], .84, long=12)
    s.hits(b, 1, .6, ('frame', 0, 1), ('drum', 0, .9))
    # and the spoon falls
    s.add('glint', b * 14 + 9, 0, 6, .3)
    ending(s, b, [40, 52, 59, 64, 67, 76], .6, roll=.03)
    b += 2
    return s, b, s.finish('magpie', b * 14 * s.eighth + 3, out, room=(1.15, 1.), loud=-18., air=2., stage=dict(lute=(-.38, .85, .24), recorder=(.24, 1.35, .36)))


# ---------------------------------------------------------------- sunny, three and three and two: "Barefoot in the Barley"
BA = 'e5:3 c#5:3 a4:2 | b4:3 c#5:3 e5:2 | f#5:3 e5:3 d5:2 | b4:8 | e5:3 c#5:3 a4:2 | b4:3 a4:3 f#4:2 | e4:2 a4:2 c#5:2 b4:2 | a4:8'
BB = 'c#5:3 e5:3 a5:2 | g#5:3 f#5:3 e5:2 | f#5:3 d5:3 b4:2 | c#5:3 e5:5 | d5:3 f#5:3 a5:2 | g#5:3 e5:3 b4:2 | d5:2 b4:2 g#4:2 b4:2 | a4:8'
BC = 'f#4:4 a4:4 | c#5:6 b4:2 | a4:4 f#4:4 | e4:8 | d4:4 f#4:4 | a4:4 c#5:4 | b4:4 d5:4 | c#5:4 g#4:4'
BHA, BHB, BHC = 'A E D E A D A/E A', 'F#m E Bm A D E Bm/E A', 'F#m F#m D A D F#m Bm C#'


def barley(out):
    """Barefoot in the Barley: a flute, a warm field, no work until Monday."""
    s = Tavern(.205, size=8, beat=8, sway=.02, slow=(76, .8))
    s.scale = key(9)
    T, C = lambda t: tune(t, 8), chords
    sway = ((0, 'b', 1.05), (2, 's', .4), (3, 's', .9), (5, 's', .4), (6, 'f', .8), (7, 's', .35))
    field = (.4, ('frame', 0, 1), ('tap', 3, .8), ('tap', 6, .7), ('rim', 1, .3), ('rim', 2, .4), ('rim', 4, .4), ('rim', 5, .3), ('rim', 7, .4))
    wind = dict(who='harp', vel=.46, lo=45, hi=81, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 3), (5, 5), (6, 4), (7, 3)], [(0, 0), (1, 2), (2, 4), (3, 5), (5, 4), (6, 3), (7, 2)]])
    step = dict(who='pizz', vel=.46, lo=45, hi=66, ring=2, shape=[[(0, 0), (3, 2), (6, 1)], [(0, 0), (3, 1), (6, 2), (7, 1)]])
    b = s.dance(0, C('A E D E'), vel=.42, pattern=sway, figure=[wind])
    b = s.dance(b, C(BHA), ('flute', T(BA), .78, 0, .15), vel=.4, pattern=sway, figure=[wind], hits=[(.3, *field[1:])])
    b = s.dance(b, C(BHA), ('flute', T(BA), .8, 0, .2), ('lead', T(BA), .6, -1, 0), vel=.42, pattern=sway, figure=[wind, step], bass=(.48, (0, 6)), hits=[field], pad=(.26, LOWER[:2]))
    b = s.dance(b, C(BHB), ('fiddle', T(BB), .66, 0, .2), vel=.44, pattern=sway, second=('tenor', .46), figure=[wind, step], bass=(.52, (0, 6)), hits=[field], pad=(.34, LOWER))
    # a cloud, a small one
    s.sing('clarinet', b, T(BC), .64)
    s.answer('cello', b, C(BHC), T(BC), .6, 45, 57)
    b = s.dance(b, C(BHC), vel=.32, pattern=((0, 'b', 1), (3, 's', .7), (6, 's', .5)), figure=[wind], pad=(.32, HIGH, .2), hits=[(.2, ('frame', 0, 1), ('tap', 6, .6))])
    b = s.dance(b, C(BHB), ('flute', T(BB), .82, 0, .15), ('clarinet', T(BB), .46, -1, 0), vel=.44, pattern=sway, figure=[wind, step], bass=(.54, (0, 6)), hits=[field], pad=(.34, LOWER))
    s.sing('cello', b, T(BA), .92, up=-12)
    s.sing('flute', b, T('- a5:3 g#5:4 | e5:8 | a5:4 f#5:4 | g#5:8 | - a5:3 e5:4 | f#5:8 | e5:4 g#5:4 | a5:8'), .5)
    b = s.dance(b, C(BHA), vel=.42, pattern=sway, figure=[wind, step], bass=(.52, (0, 6)), hits=[field], pad=(.32, HIGH))
    b = s.dance(b, C(BHB), ('fiddle', T(BB), .78, 0, .2), ('flute', T(BB), .7, 0, .1), vel=.5, pattern=sway, second=('tenor', .5), figure=[wind, step], bass=(.6, (0, 6)), hits=[(.48, *field[1:]), (.36, ('tamb', 3, .8), ('tamb', 6, 1), ('drum', 0, .8))], pad=(.42, LOWER), gut=.4)
    b = s.dance(b, C(BHA), ('flute', T(BA), .86, 0, .15), ('fiddle', T(BA), .74, 0, .15), ('lead', T(BA), .7, -1, 0), vel=.52, pattern=sway, figure=[wind, step], bass=(.62, (0, 6)), hits=[(.5, *field[1:]), (.38, ('tamb', 3, .8), ('tamb', 6, 1), ('drum', 0, .8))], pad=(.44, LOWER), gut=.4)
    s.dance(b, C('A D A/E'), ('flute', T('e5:3 c#5:3 a4:2 | b4:3 a4:3 f#4:2 | e4:2 a4:2 c#5:2 b4:2'), .66, 0, 0), vel=.36, pattern=sway, figure=[wind], hits=[(.26, *field[1:])], pad=(.26, LOWER[:2]))
    ending(s, b + 3, [45, 52, 57, 61, 64, 69, 76], .52, roll=.07)
    s.sing('flute', b + 3, T('a4:8'), .5)
    b += 5
    return s, b, s.finish('barley', b * 8 * s.eighth + 3, out, room=(1.35, 1.), loud=-18., air=3., stage=dict(lute=(-.38, .85, .24), flute=(.1, 1.25, .4)))


ROOMS = SONGS = dict(around=around, magpie=magpie, barley=barley)

if __name__ == '__main__':
    run(SONGS)
