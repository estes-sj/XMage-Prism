"""rooms2.py <room>-<1|2> <outdir>: the music of the manor, the library, the grove and the northern throne hall."""
from rooms import LOWER, STRINGS, Room, run
from tunes import chords, tune

HIGHER = (('violins', 60, 72), ('viola', 55, 66), ('deep', 31, 31))
UP = [(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 2)]


def key(*steps):
    return set(steps)


# ---------------------------------------------------------------- manor: F minor
MA = 'c5:2 f5:3 g5 ab5:2 | g5:3 f5 e5:4 | f5:2 db5:3 c5 bb4:2 | c5:8 | ab4:2 db5:3 eb5 f5:2 | eb5:3 db5 c5:4 | bb4:2 g4:2 e4:2 g4:2 | f4:8'
MA2 = 'c5:2 f5:3 g5 ab5:2 | g5:3 f5 e5:4 | f5:2 db5:3 c5 bb4:2 | c5:8 | ab4:2 db5:3 eb5 f5:2 | g5:3 f5 eb5:4 | db5:2 bb4:2 g4:2 e4:2 | f4:8'
MB = 'eb5:4 ab5:3 g5 | f5:3 eb5 db5:4 | c5:2 eb5:2 ab5:4 | g5:8 | f5:4 bb5:3 ab5 | g5:3 f5 eb5:4 | db5:2 f5:2 e5:2 g5:2 | c5:8'
MHA, MHA2, MHB = 'Fm C Bbm C Db Ab C7 Fm', 'Fm C Bbm C Db Eb Bbm/C7 Fm', 'Ab Db Ab Eb Bbm Eb Bbm/C C'


def manor1(out):
    """The Clock Upstairs: a harpsichord that never stops running, a violin that would like it to."""
    s = Room(.29, size=8, beat=2, slow=(68, .9))
    s.scale = key(5, 7, 8, 10, 0, 1, 3)
    T, C = lambda t: tune(t, 8), chords
    run_ = dict(who='harpsi', vel=.46, lo=41, hi=80, ring=2, shape=[UP, [(0, 0), (1, 2), (2, 3), (3, 2), (4, 4), (5, 3), (6, 2), (7, 3)]])
    walk = dict(who='harpsi', vel=.42, lo=41, hi=77, ring=3, shape=[[(0, 0), (2, 2), (3, 3), (4, 4), (6, 3)], [(0, 0), (2, 3), (4, 2), (5, 3), (6, 4)]])
    tick = (.3, ('rim', 0, 1), ('rim', 4, .6))
    b = s.play(0, C('Fm Fm Bbm C Fm Db Bbm C'), figure=[walk], hits=[tick])
    s.bed(4, C('Fm Db Bbm C'), .26, LOWER, rise=.3)
    b = s.play(b, C(MHA), ('fiddle', T(MA), .62, 0), figure=[run_], bed=(.26, LOWER), hits=[tick])
    b = s.play(b, C(MHA2), ('fiddle', T(MA2), .68, 0), figure=[run_], bed=(.34, LOWER), bass=(.42, (0, 4)), answer=('clarinet', .42, 55, 67), hits=[tick])
    b = s.play(b, C(MHB), ('cello', T(MB), .84, -1), figure=[walk], bed=(.34, HIGHER), bass=(.42, (0,)), answer=('oboe', .34, 63, 75))
    # the stairs: only strings, and the clock
    b = s.play(b, C('Fm Db Gm Cm Ab Bbm C C'), ('violins', T('ab4:4 c5:4 | f4:8 | bb4:4 d5:4 | c5:4 g4:4 | eb5:4 c5:4 | db5:4 bb4:4 | g4:4 bb4:4 | c5:8'), .6, 0),
               bed=(.4, LOWER + (('trem', 48, 58),)), hits=[tick, (.3, ('boom', 0, 1, 2, 0))])
    b = s.play(b, C(MHA), ('cello', T(MA), .86, -1), figure=[run_], bed=(.32, HIGHER), bass=(.46, (0, 4)), answer=('oboe', .4, 63, 76), hits=[tick])
    b = s.play(b, C(MHB), ('violins', T(MB), .72, -1), ('cello', T(MB), .7, -1), figure=[run_], bed=(.4, LOWER), bass=(.5, (0, 4)), answer=('clarinet', .46, 58, 70), hits=[(.3, ('boom', 0, 1, 2, 0))])
    b = s.play(b, C(MHA2), ('fiddle', T(MA2), .78, 0), ('cello', T(MA2), .58, -1), figure=[run_], bed=(.44, STRINGS[1:]), bass=(.52, (0, 4)), answer=('clarinet', .44, 55, 68), hits=[tick, (.34, ('boom', 0, 1, 2, 0))])
    s.play(b, C('Fm C Bbm Bbm/C7 Fm Fm'), ('fiddle', T('c5:2 f5:3 g5 ab5:2 | g5:3 f5 e5:4 | f5:4 db5:4 | bb4:4 g4:2 e4:2 | f4:8 | -:8'), .52, 0), figure=[walk], bed=(.28, LOWER, -.3), hits=[tick])
    s.ring_out(b + 6, [41, 53, 60, 65, 68, 72], .36, who='harpsi', roll=.07)
    s.bed(b + 6, C('Fm Fm'), .2)
    b += 8
    return s, b, s.finish('manor-1', b * 8 * s.eighth + 5, out, room=(1.9, .8), loud=-20., air=2.)


MC = 'f4:4 bb4:2 | a4:4 f4:2 | gb4:3 f4 eb4:2 | f4:6 | db5:4 bb4:2 | gb4:4 bb4:2 | c5:3 bb4 a4:2 | bb4:6'
MD = 'db5:4 ab4:2 | c5:3 bb4 ab4:2 | bb4:4 gb4:2 | f4:6 | gb4:4 bb4:2 | ab4:3 gb4 f4:2 | gb4:2 eb4:2 c4:2 | f4:6'
MHC, MHD = 'Bbm F Ebm F Bbm Gb F Bbm', 'Db Ab Gb Db Gb Db Ebm/F F'


def manor2(out):
    """Dust Sheets: the muted strings of the same harpsichord, played by somebody who thinks the house is empty."""
    s = Room(.42, size=6, beat=2, sway=.07, slow=(52, 1.2))
    s.scale = key(10, 0, 1, 3, 5, 6, 8)
    C = lambda t: chords(t, 3)
    hand = dict(who='gut', vel=.62, lo=41, hi=77, ring=4, shape=[[(0, 0), (2, 2), (3, 3), (4, 4)], [(0, 0), (1, 2), (2, 3), (4, 4), (5, 3)], [(0, 0), (2, 3), (4, 2)], [(0, 0), (2, 2), (3, 3), (4, 4), (5, 3)]])
    b = s.play(0, C('Bbm F Gb F'), figure=[hand], bed=(.22, LOWER))
    b = s.play(b, C(MHC), ('viola', tune(MC), .74, 0), figure=[hand], bed=(.2, (('cello', 45, 56), ('deep', 31, 31))))
    b = s.play(b, C(MHD), ('viola', tune(MD), .76, 0), figure=[hand], bed=(.28, LOWER), bass=(.36, (0,)), answer=('cello', .48, 46, 57))
    b = s.play(b, C(MHC), ('oboe', tune(MC), .56, 0), figure=[hand], bed=(.32, STRINGS[1:]), answer=('cello', .5, 46, 58))
    b = s.play(b, C('Gb Db Ebm Bbm Gb Ab F F'), ('violins', tune('bb4:4 db5:2 | ab4:6 | gb4:4 bb4:2 | f4:6 | bb4:3 ab4 gb4:2 | eb5:4 c5:2 | a4:4 c5:2 | f5:6'), .62, 0), figure=[hand], bed=(.36, LOWER, .2), bass=(.42, (0,)))
    b = s.play(b, C(MHD), ('fiddle', tune(MD), .62, 0), ('cello', tune(MD), .56, -1), figure=[hand], bed=(.38, LOWER), bass=(.44, (0,)), answer=('oboe', .36, 60, 72))
    b = s.play(b, C(MHC), ('viola', tune(MC), .74, 0), figure=[hand], bed=(.28, (('violins', 60, 72), ('cello', 45, 56), ('deep', 31, 31)), -.3))
    s.play(b, C('Gb F Bbm'), ('viola', tune('gb4:4 bb4:2 | c5:3 bb4 a4:2 | bb4:6'), .54, 0), figure=[{**hand, 'vel': .5}], bed=(.22, LOWER))
    s.ring_out(b + 3, [46, 53, 58, 61, 65], .42, who='gut')
    b += 4
    return s, b, s.finish('manor-2', b * 6 * s.eighth + 5, out, room=(2., .8), loud=-20., air=2., stage=dict(viola=(-.1, 1.1, .45)))


# ---------------------------------------------------------------- library: D major
LA = 'f#4:3 g4 a4:4 | d5:3 c#5 b4:4 | g4:3 a4 b4:2 d5:2 | a4:8 | f#4:3 g4 a4:4 | b4:3 a4 f#4:4 | e4:2 g4:2 f#4:2 e4:2 | d4:8'
LB = 'b4:3 c#5 d5:4 | c#5:3 b4 a4:4 | b4:2 a4:2 g4:2 b4:2 | f#4:8 | g4:3 a4 b4:4 | a4:3 f#4 d4:4 | e4:2 g4:2 a4:2 b4:2 | a4:8'
LHA, LHB = 'D Bm G D D Bm Em/A D', 'Bm A G F#m G D Em A'


def library1(out):
    """Marginalia: a cello reads aloud, the piano writes small remarks beside it."""
    s = Room(.355, size=8, beat=2, sway=.06, slow=(52, 1.1))
    s.scale = key(2, 4, 6, 7, 9, 11, 1)
    T, C = lambda t: tune(t, 8), chords
    page = dict(who='piano', vel=.42, lo=38, hi=79, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (4, 4), (5, 3), (6, 5)], [(0, 0), (2, 2), (3, 3), (4, 4), (6, 3)], [(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (6, 4)], [(0, 0), (2, 3), (4, 2), (5, 3)]])
    b = s.play(0, C('D Bm G A'), figure=[page])
    b = s.play(b, C(LHA), ('cello', T(LA), .82, -1), figure=[page])
    b = s.play(b, C(LHB), ('cello', T(LB), .86, -1), figure=[page], bed=(.26, HIGHER, .2))
    b = s.play(b, C(LHA), ('piano', T(LA), .6, 1), ('cello', T('d4:8 | b3:4 d4:4 | b3:8 | a3:4 f#3:4 | a3:8 | d4:4 b3:4 | g3:4 a3:4 | f#3:8'), .5, 0), figure=[{**page, 'hi': 67, 'vel': .38}], bed=(.28, LOWER))
    # another book, an older one
    b = s.play(b, C('Bm F#m G D Em Bm G F#'), ('fiddle', T('f#5:4 d5:4 | c#5:3 b4 a4:4 | b4:4 d5:4 | a4:8 | g4:3 a4 b4:4 | d5:3 c#5 b4:4 | b4:4 g4:4 | a#4:8'), .56, 0), figure=[page], bed=(.34, LOWER), bass=(.4, (0,)), answer=('clarinet', .4, 55, 68))
    b = s.play(b, C(LHB), ('cello', T(LB), .9, -1), figure=[page], bed=(.36, STRINGS[:2] + STRINGS[3:], .15), bass=(.44, (0, 4)), answer=('oboe', .34, 64, 76))
    b = s.play(b, C(LHA), ('violins', T(LA), .66, 0), ('cello', T(LA), .8, -1), figure=[{**page, 'vel': .48}], bed=(.38, LOWER), bass=(.46, (0, 4)), answer=('clarinet', .42, 57, 69))
    s.play(b, C('D Bm Em/A'), ('cello', T('f#4:3 g4 a4:4 | d5:3 c#5 b4:4 | g4:4 e4:4'), .66, -1), figure=[page], bed=(.24, HIGHER, -.3))
    s.ring_out(b + 3, [38, 50, 57, 62, 66, 74], .85, who='piano')
    s.bed(b + 3, C('D'), .3)
    s.sing('cello', b + 3, T('d4:8'), .56, up=-12)
    b += 4
    return s, b, s.finish('library-1', b * 8 * s.eighth + 6, out, room=(1.4, .85), loud=-20., air=3.)


LC = 'c5:4 a4:2 | bb4:3 a4 g4:2 | a4:4 f4:2 | c4:6 | d4:3 e4 f4:2 | a4:4 g4:2 | f4:2 d4:2 e4:2 | f4:6'
LD = 'f4:3 g4 a4:2 | d5:4 c5:2 | bb4:3 a4 g4:2 | a4:6 | bb4:3 c5 d5:2 | c5:4 a4:2 | g4:3 a4 bb4:2 | g4:6'
LHC, LHD = 'F Gm Dm Am Bb F Bb/C F', 'Dm Bb Gm Dm Bb F Gm C'


def library2(out):
    """The Reader Falls Asleep: mostly one piano, and a book that slides from a knee."""
    s = Room(.405, size=6, beat=2, sway=.09, slow=(48, 1.4))
    s.scale = key(5, 7, 9, 10, 0, 2, 4)
    C = lambda t: chords(t, 3)
    left = dict(who='piano', vel=.36, lo=41, hi=68, ring=5, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 3)], [(0, 0), (2, 2), (4, 3)], [(0, 0), (1, 2), (2, 3), (4, 4), (5, 3)], [(0, 0), (2, 3), (3, 2), (4, 3)]])
    b = s.play(0, C('F Dm Bb C'), figure=[left])
    b = s.play(b, C(LHC), ('piano', tune(LC), .56, 1), figure=[left])
    b = s.play(b, C(LHD), ('piano', tune(LD), .6, 1), figure=[left], bed=(.24, HIGHER, .3))
    b = s.play(b, C(LHC), ('clarinet', tune(LC), .54, 0), figure=[left], bed=(.28, LOWER), answer=('piano', .36, 65, 79))
    b = s.play(b, C(LHD), ('cello', tune(LD), .84, -1), figure=[left], bed=(.32, HIGHER), bass=(.36, (0,)), answer=('piano', .4, 67, 81))
    b = s.play(b, C(LHC), ('piano', tune(LC), .62, 1), ('violins', tune(LC), .4, 0), figure=[left], bed=(.32, LOWER), bass=(.38, (0,)))
    b = s.play(b, C('Dm Bb Gm C'), ('piano', tune('f4:3 g4 a4:2 | d5:4 bb4:2 | g4:4 bb4:2 | g4:6'), .48, 1), figure=[left], bed=(.24, LOWER, -.3))
    s.play(b, C('Bb F/C F'), ('piano', tune('d5:4 c5:2 | a4:4 g4:2 | f4:6'), .4, 1), figure=[{**left, 'vel': .3}], bed=(.18, LOWER))
    s.ring_out(b + 3, [41, 53, 60, 65, 69, 77], .7, who='piano')
    s.bed(b + 3, C('F'), .24)
    b += 4
    return s, b, s.finish('library-2', b * 6 * s.eighth + 6, out, room=(1.5, .85), loud=-20., air=3.)


# ---------------------------------------------------------------- grove: E major, six light eighths
FA = 'b4:2 e5 g#5:2 f#5 | e5:3 b4:3 | c#5:2 e5 f#5:2 e5 | b4:6 | b4:2 e5 g#5:2 a5 | g#5:2 e5 f#5:3 | c#5:2 e5 g#4:2 f#4 | e4:6'
FA2 = 'b4:2 e5 g#5:2 f#5 | e5:3 b4:3 | c#5:2 e5 f#5:2 e5 | b4:3 g#4:3 | a4:2 c#5 e5:2 f#5 | g#5:2 f#5 e5:3 | c#5:2 a4 f#4:2 b4 | e4:6'
FB = 'c#5:3 g#5:3 | f#5:2 e5 c#5:3 | a4:2 c#5 e5:2 c#5 | b4:6 | c#5:3 g#5:3 | a5:2 g#5 f#5:3 | e5:2 c#5 a4:3 | f#4:3 b4:3'
FHA, FHA2, FHB = 'E E A E E E/B A/B E', 'E E A E A C#m A/B E', 'C#m F#m A E C#m F#m A B'


def grove1(out):
    """Where the Deer Look Up: a flute that walks lightly, harp for the water, and everybody stops once to listen."""
    s = Room(.265, size=6, beat=3, lilt=(0, .06, .02), slow=(96, .9))
    s.scale = key(4, 6, 8, 9, 11, 1, 3)
    T, C = tune, chords
    brook = dict(who='harp', vel=.46, lo=40, hi=84, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4)], [(0, 0), (1, 2), (2, 3), (3, 5), (4, 4), (5, 3)], [(0, 0), (2, 3), (3, 4), (5, 5)], [(0, 0), (1, 2), (2, 4), (3, 3), (4, 5)]])
    step = dict(who='lute', vel=.36, lo=45, hi=70, ring=2, shape=[[(0, 0), (2, 3), (3, 2), (5, 3)], [(0, 0), (3, 2), (4, 3)]])
    foot = (.26, ('tap', 0, .8), ('tap', 5, .5, 2, 1), ('giant', 0, .8, 2, 0), ('giant', 3, .5, 2, 1))
    soft = LOWER[:2]
    b = s.play(0, C('E A E B'), figure=[brook])
    b = s.play(b, C(FHA), ('flute', T(FA), .66, 0), figure=[brook])
    b = s.play(b, C(FHA2), ('flute', T(FA2), .7, 0), figure=[brook, step], bed=(.24, soft, .3))
    b = s.play(b, C(FHB), ('clarinet', T(FB), .62, 0), figure=[brook, step], bed=(.3, LOWER), answer=('flute', .4, 71, 83), hits=[foot])
    b = s.play(b, C(FHA2), ('flute', T(FA2), .72, 0), figure=[brook, step], bed=(.32, LOWER), bass=(.4, (0, 3)), answer=('clarinet', .42, 59, 70), hits=[foot])
    b = s.play(b, C(FHB), ('fiddle', T(FB), .6, 0), figure=[brook, step], bed=(.34, LOWER), bass=(.42, (0, 3)), answer=('clarinet', .42, 59, 71), hits=[foot])
    # they have heard something
    b = s.play(b, C('A E F#m C#m A E F#m B'), ('tenor', T('c#5:6 | b4:6 | a4:3 c#5:3 | g#4:6 | c#5:3 e5:3 | b4:6 | a4:3 f#4:3 | b4:6'), .66, 0), figure=[{**brook, 'vel': .32, 'shape': [[(0, 0), (3, 3)], [(0, 0), (2, 3), (4, 5)]]}], bed=(.32, STRINGS))
    b = s.play(b, C('A E F#m C#m A E F#m B'), ('cello', T('c#5:6 | b4:6 | a4:3 c#5:3 | g#4:6 | c#5:3 e5:3 | b4:6 | a4:3 f#4:3 | b4:6'), .84, -1), figure=[brook], bed=(.32, HIGHER, .3), answer=('flute', .42, 71, 83))
    b = s.play(b, C(FHA), ('flute', T(FA), .76, 0), ('violins', T(FA), .4, 0), figure=[{**brook, 'vel': .52}, step], bed=(.36, LOWER), bass=(.46, (0, 3)), answer=('clarinet', .46, 59, 70), hits=[foot])
    b = s.play(b, C(FHB), ('fiddle', T(FB), .72, 0), ('flute', T(FB), .5, 0), figure=[{**brook, 'vel': .52}, step], bed=(.4, LOWER), bass=(.48, (0, 3)), answer=('clarinet', .5, 59, 71), hits=[foot])
    b = s.play(b, C(FHA2), ('flute', T(FA2), .78, 0), ('fiddle', T(FA2), .44, 0), figure=[{**brook, 'vel': .5}, step], bed=(.36, LOWER), bass=(.46, (0, 3)), answer=('clarinet', .46, 59, 70), hits=[foot])
    b = s.play(b, C('E E A E A C#m A/B E'), ('tenor', T(FA2), .62, 0), figure=[brook], bed=(.3, LOWER, -.4))
    s.play(b, C('E A E E'), ('flute', T('b4:2 e5 g#5:2 f#5 | e5:3 c#5:3 | b4:6 | -:6'), .5, 0), figure=[{**brook, 'vel': .36}])
    s.ring_out(b + 4, [40, 52, 59, 64, 68, 76], .4)
    b += 8
    return s, b, s.finish('grove-1', b * 6 * s.eighth + 4, out, room=(1.6, .95), loud=-20., air=3., stage=dict(flute=(.1, 1.05, .45)))


GC = 'g4:3 a4 c5:4 | b4:2 g4:2 e4:4 | a4:3 g4 e4:2 g4:2 | d4:8 | g4:3 a4 c5:4 | d5:3 c5 a4:4 | g4:2 e4:2 d4:2 e4:2 | c4:8'
GD = 'e5:4 d5:2 c5:2 | a4:3 c5 g4:4 | f4:2 a4:2 c5:4 | b4:8 | e5:4 d5:2 c5:2 | a4:3 c5 d5:4 | c5:2 a4:2 g4:2 d4:2 | e4:8'
GHC, GHD = 'C Em Am G C F C/G C', 'Am F/C F G Am F/G F/G C'


def grove2(out):
    """Moss: a wooden recorder close by, a harp that drips, nothing in a hurry."""
    s = Room(.41, size=8, beat=2, sway=.08, slow=(40, 1.2))
    s.scale = key(0, 2, 4, 5, 7, 9, 11)
    T, C = lambda t: tune(t, 8), chords
    drip = dict(who='harp', vel=.42, lo=43, hi=84, ring=5, shape=[[(0, 0), (1, 2), (2, 3), (3, 5), (5, 4), (6, 6)], [(0, 0), (2, 3), (3, 4), (6, 5)], [(0, 0), (1, 2), (3, 4), (4, 6), (6, 5), (7, 3)], [(0, 0), (2, 2), (4, 5), (5, 4)]])
    b = s.play(0, C('C Am F G'), figure=[drip], bed=(.26, LOWER, .3))
    b = s.play(b, C(GHC), ('tenor', T(GC), .68, 0), figure=[drip], bed=(.2, LOWER[:2], .3))
    b = s.play(b, C(GHD), ('clarinet', T(GD), .58, 0), figure=[drip], bed=(.28, LOWER), answer=('tenor', .4, 60, 71))
    leaf = dict(who='lute', vel=.34, lo=48, hi=70, ring=3, shape=[[(0, 0), (3, 3), (4, 2), (7, 3)], [(0, 0), (2, 2), (5, 3), (6, 4)]])
    b = s.play(b, C(GHC), ('cello', T(GC), .84, -1), figure=[drip, leaf], bed=(.3, HIGHER), bass=(.36, (0,)), answer=('flute', .42, 67, 79))
    b = s.play(b, C(GHD), ('fiddle', T(GD), .58, 0), ('cello', T(GD), .5, -1), figure=[{**drip, 'vel': .46}, leaf], bed=(.34, LOWER), bass=(.4, (0, 4)), answer=('clarinet', .4, 59, 71))
    s.play(b, C('C Em F/G C'), ('tenor', T('g4:3 a4 c5:4 | b4:2 g4:2 e4:4 | a4:4 g4:2 d4:2 | e4:8'), .54, 0), figure=[{**drip, 'vel': .36}], bed=(.22, LOWER, -.3))
    s.ring_out(b + 4, [36, 48, 55, 60, 64, 72], .6)
    s.bed(b + 4, C('C'), .26)
    b += 6
    return s, b, s.finish('grove-2', b * 8 * s.eighth + 5, out, room=(1.9, .9), loud=-20., air=3.)


# ---------------------------------------------------------------- winterhold: F sharp minor
WA = 'c#4:3 f#3 a3:4 | b3:3 a3 f#3:4 | e3:3 a3 c#4:4 | b3:8 | c#4:3 d4 e4:4 | d4:3 c#4 a3:4 | b3:3 a3 g#3:2 e3:2 | f#3:8'
WB = 'a3:2 e4:2 e4:4 | d4:3 c#4 b3:4 | c#4:2 a3:2 d4:4 | c#4:8 | f#4:4 e4:2 d4:2 | c#4:3 b3 a3:4 | b3:3 c#4 d4:4 | c#4:4 g#3:4'
WHA, WHB = 'F#m Bm A E A D E F#m', 'A Bm A/D F#m D A Bm C#'


def winterhold1(out):
    """The Long Table: low strings and a horn, for a hall with more chairs than people."""
    s = Room(.365, size=8, beat=2, sway=.05, slow=(52, 1.1))
    s.scale = key(6, 8, 9, 11, 1, 2, 4)
    T, C = lambda t: tune(t, 8), chords
    fire = dict(who='harp', vel=.42, lo=42, hi=73, ring=4, shape=[[(0, 0), (2, 2), (3, 3), (4, 4), (6, 3)], [(0, 0), (3, 2), (4, 3), (6, 2)]])
    step = (.38, ('boom', 0, 1, 2, 0), ('mallet', 0, .5), ('mallet', 6, .4, 2, 1), ('mallet', 7, .5, 4, 3))
    b = s.play(0, C('F#m D Bm C#'), bed=(.36, LOWER, .2), hits=[step], figure=[fire])
    b = s.play(b, C(WHA), ('cello', T(WA), .86, 0), bed=(.28, (('viola', 53, 64), ('deep', 31, 31))), figure=[fire])
    b = s.play(b, C(WHB), ('horn', T(WB), .58, 0), bed=(.34, STRINGS), figure=[fire], bass=(.42, (0,)), hits=[step])
    b = s.play(b, C(WHA), ('cello', T(WA), .88, 0), ('viola', T(WA), .54, 1), bed=(.34, (('violins', 61, 73), ('deep', 31, 31))), figure=[fire], bass=(.44, (0, 4)), answer=('horn', .4, 54, 66), hits=[step])
    # the wind has the hall for a moment
    b = s.play(b, C('D A Bm F#m D E C# C#'), ('fiddle', T('a4:4 f#4:4 | e4:8 | d5:3 c#5 b4:4 | a4:8 | f#4:4 a4:4 | b4:3 a4 g#4:4 | f4:4 g#4:4 | c#5:8'), .54, 0), bed=(.32, LOWER, .2), figure=[{**fire, 'vel': .34}])
    b = s.play(b, C(WHB), ('violins', T(WB), .74, 1), ('horn', T(WB), .62, 0), bed=(.44, LOWER + (('bone', 42, 54),)), figure=[fire], bass=(.52, (0, 4)), answer=('cello', .6, 49, 61), hits=[(.46, *step[1:])])
    b = s.play(b, C(WHA), ('cello', T(WA), .95, 0), ('violins', T(WA), .6, 1), bed=(.42, (('viola', 56, 66), ('bone', 42, 54), ('deep', 31, 31))), figure=[fire], bass=(.52, (0, 4)), answer=('horn', .5, 54, 66), hits=[(.46, *step[1:])])
    s.play(b, C('F#m Bm C# F#m'), ('horn', T('c#4:3 f#3 a3:4 | b3:3 a3 f#3:4 | g#3:8 | f#3:8'), .46, 0), bed=(.3, LOWER, -.4), figure=[{**fire, 'vel': .34}], hits=[(.24, ('boom', 0, 1, 2, 0))])
    b += 4
    return s, b, s.finish('winterhold-1', b * 8 * s.eighth + 5, out, room=(2.2, .75), loud=-20., air=3.)


WC = 'g#3:3 a3 g#3:2 | e3:4 g#3:2 | c#4:3 b3 a3:2 | g#3:6 | f#3:3 g#3 a3:2 | c#4:4 a3:2 | g#3:3 f#3 d#3:2 | c#3:6'
WD = 'e4:4 b3:2 | d#4:3 c#4 b3:2 | c#4:4 a3:2 | g#3:6 | a3:3 b3 c#4:2 | e4:4 c#4:2 | d#4:4 c4:2 | g#3:6'
WHC, WHD = 'C#m C#m A C#m F#m F#m G#m C#m', 'E B A E A C#m G# G#'


def winterhold2(out):
    """Snow Against the Door: two low strings keep each other company until the fire is down."""
    s = Room(.425, size=6, beat=2, sway=.08, slow=(52, 1.2))
    s.scale = key(1, 3, 4, 6, 8, 9, 11)
    C = lambda t: chords(t, 3)
    fall = dict(who='harp', vel=.42, lo=44, hi=80, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (4, 5), (5, 4)], [(0, 0), (2, 3), (3, 4), (4, 3)], [(0, 0), (2, 2), (4, 4)], [(0, 0), (1, 2), (2, 3), (3, 4), (4, 5)]])
    b = s.play(0, C('C#m A F#m G#'), figure=[fall], bed=(.24, LOWER))
    b = s.play(b, C(WHC), ('cello', tune(WC), .84, 0), figure=[fall], bed=(.22, (('viola', 54, 64), ('deep', 31, 31))))
    b = s.play(b, C(WHD), ('viola', tune(WD), .76, 0), figure=[fall], bed=(.28, (('violins', 59, 71), ('deep', 31, 31))), answer=('cello', .56, 44, 56))
    b = s.play(b, C(WHC), ('horn', tune(WC), .5, 0), figure=[fall], bed=(.32, STRINGS), bass=(.38, (0,)), answer=('viola', .5, 56, 67))
    b = s.play(b, C('A E F#m C#m D A G# G#'), ('fiddle', tune('c#5:4 e5:2 | b4:6 | a4:3 g#4 f#4:2 | e4:6 | f#4:4 a4:2 | c#5:4 a4:2 | g#4:4 c5:2 | d#5:6'), .54, 0), figure=[fall], bed=(.34, LOWER, .2), bass=(.4, (0,)))
    b = s.play(b, C(WHD), ('cello', tune(WD), .9, 0), ('violins', tune(WD), .46, 1), figure=[{**fall, 'vel': .46}], bed=(.38, (('viola', 54, 65), ('deep', 31, 31))), bass=(.42, (0,)), answer=('horn', .42, 52, 64))
    b = s.play(b, C(WHC), ('cello', tune(WC), .84, 0), figure=[fall], bed=(.28, (('viola', 54, 64), ('deep', 31, 31)), -.3), answer=('violins', .34, 61, 73))
    s.ring_out(b, [37, 49, 56, 61, 64, 68], .36)
    s.bed(b, C('C#m C#m C#m'), .22, LOWER)
    s.sing('viola', b + 1, tune('g#3:3 a3 g#3:2 | e3:6'), .44, up=12)
    b += 4
    return s, b, s.finish('winterhold-2', b * 6 * s.eighth + 5, out, room=(2.2, .8), loud=-20., air=3., stage=dict(viola=(-.2, .85, .45)))


ROOMS = {'manor-1': manor1, 'manor-2': manor2, 'library-1': library1, 'library-2': library2, 'grove-1': grove1, 'grove-2': grove2,
         'winterhold-1': winterhold1, 'winterhold-2': winterhold2}

if __name__ == '__main__':
    run(ROOMS)
