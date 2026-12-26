"""rooms3.py <room>-<1|2> <outdir>: the music of the foundry, the ice hall, the sky temple and the desert ruin."""
from rooms import LOWER, STRINGS, Room, run
from tunes import chords, tune

SKY = (('organ', 57, 69), ('viola', 55, 66), ('cello', 45, 56), ('deep', 31, 31))


# ---------------------------------------------------------------- foundry: A dorian, five beats a turn of the wheel
OA = 'a3:3 c4 e4:2 d4:4 | c4:3 b3 a3:6 | g3:3 b3 d4:4 c4 d4 | b3:4 e3:6 | a3:3 c4 e4:2 g4:4 | f#4:3 e4 d4:6 | e4:2 b3:2 g3:2 b3:4 | a3:10'
OB = 'e4:4 g4:2 a4:4 | g4:3 e4 d4:6 | c4:4 e4:2 d4:4 | b3:10 | c4:3 d4 e4:2 g4:4 | a4:4 f#4:2 d4:4 | e4:2 g4:2 e4:2 c4:4 | b3:10'
OHA, OHB = 'Am Am G Em Am D Em Am', 'C G Am Em C D C Em'


def foundry1(out):
    """Five Teeth on the Wheel: something large turns, evenly, and low brass has made its peace with that."""
    s = Room(.265, size=10, beat=2, drift=.006, slow=(56, .9))
    s.scale = {9, 11, 0, 2, 4, 6, 7}
    T, C = lambda t: tune(t, 10), lambda t: chords(t, 1)
    gears = dict(who='marimba', vel=.5, lo=45, hi=76, ring=2, shape=[[(0, 0), (1, 2), (2, 3), (3, 2), (4, 4), (5, 3), (6, 1), (7, 2), (8, 3), (9, 2)], [(0, 0), (1, 2), (2, 3), (3, 2), (4, 5), (5, 4), (6, 1), (7, 3), (8, 4), (9, 3)]])
    belt = dict(who='pizz', vel=.46, lo=45, hi=66, ring=2, shape=[[(0, 0), (4, 2), (6, 1), (8, 2)]])
    wheel = (.42, ('mallet', 0, 1), ('mallet', 6, .55), ('brake', 4, .5), ('brake', 8, .4))
    iron = (.24, ('anvil', 4, 1.6, 2, 1), ('boom', 0, 1))
    b = s.play(0, C('Am Am G Em'), figure=[gears], hits=[wheel])
    b = s.play(b, C(OHA), ('bassoon', T(OA), .66, 0), figure=[gears, belt], bed=(.24, LOWER, .2), hits=[wheel])
    b = s.play(b, C(OHB), ('horn', T(OB), .7, 0), figure=[gears, belt], bed=(.32, LOWER), bass=(.42, (0, 6)), hits=[wheel], answer=('bassoon', .44, 45, 57))
    b = s.play(b, C(OHA), ('bone', T(OA), .56, 0), ('cello', T(OA), .6, 0), figure=[gears, belt], bed=(.34, STRINGS[:2] + STRINGS[3:]), bass=(.46, (0, 6)), hits=[wheel, iron], answer=('clarinet', .44, 59, 71))
    # the belt slips off: strings only, the wheel runs down and is caught again
    b = s.play(b, C('Am Bm G D Em Bm C Em'), ('viola', T('e4:6 c4:4 | d4:6 f#4:4 | g4:4 d4:6 | a4:10 | g4:6 e4:4 | f#4:6 d4:4 | e4:4 g4:6 | b4:10'), .9, 0), bed=(.34, (('violins', 60, 72), ('trem', 46, 57), ('deep', 31, 31)), .3), figure=[belt], hits=[(.3, ('mallet', 0, 1))])
    b = s.play(b, C(OHB), ('clarinet', T(OB), .6, 1), ('bassoon', T(OB), .5, 0), figure=[gears, belt], bed=(.36, LOWER), bass=(.46, (0, 6)), hits=[wheel], answer=('horn', .4, 52, 64))
    b = s.play(b, C(OHA), ('bone', T(OA), .62, 0), ('horn', T(OA), .5, 0), ('violins', T(OA), .56, 1), figure=[{**gears, 'vel': .56}, belt], bed=(.4, LOWER), bass=(.52, (0, 6)), hits=[(.5, *wheel[1:]), iron], answer=('tuba', .46, 33, 45))
    b = s.play(b, C('Am Am G Em Am D Em Am'), ('bassoon', T(OA), .6, 0), figure=[{**gears, 'vel': .42}], bed=(.3, LOWER, -.4), hits=[(.32, *wheel[1:])])
    s.ring_out(b, [33, 45, 52, 57, 60], .4, who='marimba', roll=.05)
    s.bed(b, C('Am Am'), .2, LOWER)
    b += 2
    return s, b, s.finish('foundry-1', b * 10 * s.eighth + 5, out, room=(1.7, .75), loud=-20., air=2., stage=dict(viola=(-.34, .95, .48)))


OC = 'eb4:4 gb4:2 | f4:3 eb4 bb3:2 | b3:4 eb4:2 | bb3:6 | ab3:4 b3:2 | eb4:3 db4 bb3:2 | b3:2 ab3:2 eb4:2 | bb3:6'
OD = 'gb4:4 ab4:2 | bb4:3 ab4 gb4:2 | eb4:4 ab4:2 | f4:6 | gb4:4 eb4:2 | db4:3 eb4 f4:2 | gb4:2 eb4:2 b3:2 | eb4:6'
OHC, OHD = 'Ebm Bbm B Ebm Abm Ebm Abm Ebm', 'B Ebm Abm Db B Db B Ebm'


def foundry2(out):
    """Cooling Metal: the shift is over, the pipes tick, a clarinet has stayed behind."""
    s = Room(.4, size=6, beat=3, sway=.06, slow=(56, 1.2))
    s.scale = {3, 5, 6, 8, 10, 11, 1}
    C = lambda t: chords(t, 3)
    pipes = dict(who='vibes', vel=.4, lo=53, hi=78, ring=4, shape=[[(0, 0), (1, 1), (2, 2), (3, 3), (5, 2)], [(0, 0), (2, 2), (3, 1), (4, 3)], [(0, 1), (1, 2), (3, 3), (4, 2)], [(0, 0), (3, 2), (5, 3)]])
    low_ = dict(who='pizz', vel=.4, lo=39, hi=60, ring=3, shape=[[(0, 0), (3, 2)], [(0, 0), (3, 1), (5, 2)]])
    tick = (.24, ('brake', 2, .7, 2, 0), ('brake', 5, .5, 4, 3), ('boom', 0, 1, 2, 0))
    b = s.play(0, C('Ebm B Abm Bbm'), figure=[pipes], hits=[tick])
    b = s.play(b, C(OHC), ('clarinet', tune(OC), .6, 0), figure=[pipes], bed=(.24, LOWER), hits=[tick])
    b = s.play(b, C(OHD), ('cello', tune(OD), .84, 0), figure=[pipes, low_], bed=(.3, (('violins', 59, 70), ('viola', 54, 65), ('deep', 31, 31))), answer=('clarinet', .42, 53, 65), hits=[tick])
    b = s.play(b, C(OHC), ('horn', tune(OC), .5, 0), figure=[pipes, low_], bed=(.32, LOWER), bass=(.38, (0,)), answer=('clarinet', .42, 58, 70), hits=[tick])
    b = s.play(b, C('B Gb Abm Ebm B Db Bbm Bbm'), ('violins', tune('eb5:4 gb5:2 | db5:6 | b4:4 eb5:2 | bb4:6 | gb4:3 ab4 b4:2 | ab4:4 f4:2 | bb4:4 db5:2 | f5:6'), .76, 0), figure=[pipes, low_], bed=(.34, LOWER, .2), bass=(.4, (0,)))
    b = s.play(b, C(OHD), ('clarinet', tune(OD), .64, 0), ('cello', tune(OD), .6, 0), figure=[pipes, low_], bed=(.36, STRINGS[:2] + STRINGS[3:]), bass=(.42, (0,)), answer=('bassoon', .4, 46, 58), hits=[tick])
    b = s.play(b, C(OHC), ('bassoon', tune(OC), .56, 0), figure=[pipes], bed=(.3, LOWER, -.3), answer=('clarinet', .36, 58, 70), hits=[tick])
    b = s.play(b, C('Abm B Bbm Ebm'), ('clarinet', tune('ab3:4 b3:2 | eb4:3 db4 b3:2 | bb3:6 | eb3:6'), .46, 0), figure=[{**pipes, 'vel': .3}], bed=(.22, LOWER, -.3))
    s.ring_out(b, [51, 58, 63, 66, 70], .5, who='vibes')
    s.bed(b, C('Ebm Ebm'), .18)
    b += 2
    return s, b, s.finish('foundry-2', b * 6 * s.eighth + 5, out, room=(1.9, .75), loud=-20., air=2.)


# ---------------------------------------------------------------- ice hall: E flat, with the bright fourth
IA = 'bb4:4 g4:2 | a4:3 bb4 c5:2 | d5:4 bb4:2 | g4:6 | c5:4 eb5:2 | d5:3 c5 a4:2 | bb4:2 g4:2 f4:2 | g4:6'
IB = 'd5:4 f5:2 | eb5:3 d5 bb4:2 | c5:4 a4:2 | bb4:6 | g4:2 c5:2 eb5:2 | d5:4 bb4:2 | a4:3 g4 f4:2 | a4:6'
IHA, IHB = 'Eb F Gm Eb Cm F Bb Eb', 'Bb Eb F Gm Cm Gm F F'


def icehall1(out):
    """Blue Glass: bells under the ice, turning; the strings above are thin on purpose."""
    s = Room(.36, size=6, beat=2, sway=.05, slow=(68, 1.2))
    s.scale = {3, 5, 7, 9, 10, 0, 2}
    C = lambda t: chords(t, 3)
    turn = dict(who='vibes', vel=.42, lo=55, hi=84, ring=4, shape=[[(0, 0), (1, 2), (2, 4), (3, 3), (4, 5), (5, 4)], [(0, 0), (1, 2), (2, 3), (3, 5), (4, 4)], [(0, 1), (1, 3), (2, 4), (3, 2), (5, 4)]])
    chime = dict(who='chime', vel=.36, lo=60, hi=82, ring=5, shape=[[(0, 2), (4, 4)], [(2, 3)], [(0, 1), (3, 4)], [(4, 3)]])
    drop = dict(who='glock', vel=.3, lo=79, hi=96, ring=4, shape=[[(3, 1)], [], [(1, 2), (5, 1)], []])
    b = s.play(0, C('Eb F Eb Gm'), figure=[turn])
    b = s.play(b, C(IHA), ('chime', tune(IA), .6, 0), figure=[turn], bed=(.24, LOWER))
    b = s.play(b, C(IHA), ('violins', tune(IA), .84, 0), figure=[turn, drop], bed=(.28, LOWER), answer=('clarinet', .42, 58, 70))
    b = s.play(b, C(IHB), ('violins', tune(IB), .89, 0), figure=[turn, chime], bed=(.32, LOWER + (('bowed', 65, 77),)), bass=(.36, (0,)), answer=('cello', .36, 48, 60))
    # deep under the floor
    b = s.play(b, C('Cm Gm F Dm Eb Bb F Gm'), ('cello', tune('g4:4 eb4:2 | d4:6 | a4:4 f4:2 | f4:3 g4 d4:2 | bb4:4 g4:2 | f4:6 | c4:4 a4:2 | g4:6'), .86, -1), figure=[{**turn, 'vel': .34}, drop], bed=(.3, (('violins', 63, 74), ('viola', 55, 66), ('deep', 31, 31))))
    b = s.play(b, C(IHA), ('flute', tune(IA), .62, 0), figure=[turn, chime], bed=(.32, STRINGS), bass=(.38, (0,)), answer=('cello', .36, 48, 60))
    b = s.play(b, C(IHB), ('fiddle', tune(IB), .62, 0), ('violins', tune(IB), .5, 0), figure=[turn, chime, drop], bed=(.38, LOWER), bass=(.42, (0,)), answer=('clarinet', .46, 58, 70))
    b = s.play(b, C(IHA), ('violins', tune(IA), .89, 0), ('chime', tune(IA), .5, 0), figure=[turn, drop], bed=(.36, LOWER), bass=(.4, (0,)), answer=('cello', .38, 48, 60))
    s.play(b, C('Eb F Gm Cm F Eb'), ('chime', tune('bb4:4 g4:2 | a4:3 bb4 c5:2 | d5:4 bb4:2 | g4:6 | a4:6 | g4:6'), .44, 0), figure=[{**turn, 'vel': .3}], bed=(.24, LOWER, -.3))
    s.ring_out(b + 6, [51, 58, 67, 70, 75], .55, who='vibes', roll=.14)
    s.bed(b + 6, C('Eb Eb'), .18)
    b += 8
    return s, b, s.finish('icehall-1', b * 6 * s.eighth + 5, out, room=(2.3, 1.), loud=-20., air=2., stage=dict(flute=(.3, 1.05, .45)))


IC = 'd#5:6 b4:2 | c#5:4 a#4:4 | b4:3 a#4 g#4:4 | d#4:8 | e4:4 g#4:4 | f#4:3 g#4 b4:4 | a#4:4 f#4:4 | g#4:8'
ID = 'b4:4 d#5:4 | e5:3 d#5 b4:4 | c#5:4 f#5:4 | d#5:8 | b4:4 g#4:4 | c#5:3 b4 g#4:4 | a#4:4 c#5:4 | b4:8'
IHC, IHD = 'G#m F# E G#m E B F# G#m', 'B E F# B E C#m F# G#m'


def icehall2(out):
    """Breath on the Window: bowed metal and rubbed glass, a cello that keeps its coat on."""
    s = Room(.42, size=8, beat=2, sway=.08, slow=(38, 1.3))
    s.scale = {8, 10, 11, 1, 3, 4, 6}
    T, C = lambda t: tune(t, 8), chords
    slow = dict(who='chime', vel=.42, lo=56, hi=80, ring=6, shape=[[(0, 0), (2, 2), (4, 3), (6, 4)], [(0, 1), (2, 2), (3, 3), (5, 2)], [(0, 0), (2, 3), (3, 4), (5, 3), (6, 2)], [(0, 0), (2, 1), (4, 2), (6, 3)]])
    under_ = dict(who='harp', vel=.34, lo=44, hi=71, ring=5, shape=[[(0, 0), (1, 2), (3, 3), (5, 2)], [(0, 0), (2, 2), (4, 3), (7, 2)]])
    ice = (('bowed', 64, 76), ('viola', 56, 67), ('cello', 44, 55), ('deep', 31, 31))
    b = s.play(0, C('G#m E B F#'), figure=[slow], bed=(.26, ice, .3))
    b = s.play(b, C(IHC), ('cello', T(IC), .84, -1), figure=[slow], bed=(.26, (('bowed', 64, 76), ('viola', 56, 67), ('deep', 31, 31))))
    b = s.play(b, C(IHD), ('violins', T(ID), .81, 0), figure=[slow, under_], bed=(.32, ice[1:]), answer=('cello', .5, 44, 56))
    b = s.play(b, C(IHC), ('clarinet', T(IC), .56, 0), figure=[slow, under_], bed=(.32, ice), bass=(.34, (0,)), answer=('violins', .3, 66, 78))
    b = s.play(b, C(IHD), ('cello', T(ID), .88, -1), ('violins', T(ID), .44, 0), figure=[slow, under_], bed=(.36, ice[:2] + ice[3:]), bass=(.36, (0,)), answer=('clarinet', .4, 58, 70))
    s.play(b, C('G#m F# E G#m'), ('chime', T('d#5:6 b4:2 | c#5:4 a#4:4 | b4:4 g#4:4 | d#4:8'), .46, 0), figure=[{**under_, 'vel': .28}], bed=(.24, ice, -.3))
    s.ring_out(b + 4, [44, 56, 63, 68, 71, 75], .55, roll=.16)
    s.bed(b + 4, C('G#m G#m'), .18, ice[1:])
    b += 6
    return s, b, s.finish('icehall-2', b * 8 * s.eighth + 6, out, room=(2.5, .95), loud=-20., air=2., stage=dict(chime=(.36, .75, .7)))


# ---------------------------------------------------------------- sky temple: A major
YA = 'e5:4 c#5:2 a4:2 | b4:3 c#5 b4:4 | a4:2 c#5:2 f#5:4 | e5:8 | d5:4 a4:2 f#4:2 | c#5:3 b4 a4:4 | f#4:2 a4:2 b4:2 d5:2 | b4:8'
YA2 = 'e5:4 c#5:2 a4:2 | b4:3 c#5 b4:4 | a4:2 c#5:2 f#5:4 | e5:8 | f#5:4 d5:2 a4:2 | c#5:3 b4 a4:4 | b4:2 g#4:2 e4:2 b4:2 | a4:8'
YB = 'f#5:4 c#5:2 a4:2 | d5:3 c#5 a4:4 | b4:2 d5:2 f#5:4 | e5:8 | c#5:4 e5:2 a5:2 | g#5:3 e5 b4:4 | d5:2 b4:2 f#4:2 b4:2 | c#5:4 b4:4'
YHA, YHA2, YHB = 'A E F#m A D A Bm E', 'A E F#m A D A E A', 'F#m D Bm A A E Bm A/E'


def skytemple1(out):
    """Stairs of Air: harp upwards, always upwards; the flute is already there."""
    s = Room(.32, size=8, beat=2, sway=.06, slow=(64, 1.1))
    s.scale = {9, 11, 1, 2, 4, 6, 8}
    T, C = lambda t: tune(t, 8), chords
    stairs = dict(who='harp', vel=.46, lo=45, hi=88, ring=4, shape=[[(0, 0), (1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), (7, 7)], [(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (6, 7)]])
    b = s.play(0, C('A D F#m E'), figure=[stairs], bed=(.24, SKY, .3))
    b = s.play(b, C(YHA), ('flute', T(YA), .66, 0), figure=[stairs], bed=(.28, SKY))
    b = s.play(b, C(YHA2), ('violins', T(YA2), .89, 0), figure=[stairs], bed=(.32, SKY), bass=(.36, (0,)), answer=('clarinet', .42, 57, 69))
    b = s.play(b, C(YHB), ('oboe', T(YB), .54, 0), figure=[stairs], bed=(.34, SKY), bass=(.38, (0, 4)), answer=('cello', .56, 49, 61))
    # above the last cloud there is less of everything
    b = s.play(b, C('D A E F#m D C#m Bm E'), ('cello', T('f#4:4 a4:4 | e4:8 | b4:4 g#4:4 | a4:8 | a4:4 d4:4 | g#4:4 e4:4 | f#4:4 d4:4 | b4:8'), .84, 0), figure=[{**stairs, 'vel': .3, 'shape': [[(0, 0), (2, 3), (4, 5)], [(0, 0), (3, 4)]]}], bed=(.28, (('organ', 62, 74), ('organ', 50, 61), ('violins', 64, 76))))
    b = s.play(b, C(YHB), ('violins', T(YB), 1., 0), ('flute', T(YB), .44, 0), figure=[stairs], bed=(.38, SKY), bass=(.42, (0, 4)), answer=('horn', .4, 54, 66))
    b = s.play(b, C(YHA), ('flute', T(YA), .72, 0), ('fiddle', T(YA), .5, 0), figure=[stairs], bed=(.38, SKY), bass=(.42, (0, 4)), answer=('horn', .42, 54, 66))
    b = s.play(b, C(YHA2), ('violins', T(YA2), 1.05, 0), ('cello', T(YA2), .66, -1), figure=[{**stairs, 'vel': .52}], bed=(.42, SKY[:2] + SKY[3:]), bass=(.46, (0, 4)), answer=('clarinet', .46, 57, 69))
    s.play(b, C('D A E A'), ('flute', T('f#5:4 d5:2 a4:2 | c#5:3 b4 a4:4 | b4:4 g#4:4 | a4:8'), .5, 0), figure=[{**stairs, 'vel': .34}], bed=(.28, SKY, -.4))
    s.ring_out(b + 4, [45, 52, 57, 61, 64, 69, 76], .55, roll=.12)
    s.bed(b + 4, C('A A'), .2, SKY)
    b += 6
    return s, b, s.finish('skytemple-1', b * 8 * s.eighth + 5, out, room=(2.4, 1.), loud=-20., air=4., stage=dict(flute=(.3, 1.05, .45), harp=(.34, .66, .4)))


YC = 'd5:4 b4:2 | c5:3 b4 g4:2 | a4:4 e4:2 | g4:6 | b4:4 d5:2 | e5:3 d5 b4:2 | a4:2 f#4:2 d4:2 | a4:6'
YD = 'g4:4 e4:2 | c5:3 b4 g4:2 | a4:4 c5:2 | b4:6 | e5:4 c5:2 | b4:3 a4 g4:2 | a4:4 f#4:2 | g4:6'
YHC, YHD = 'G C Am Em G Em D D', 'Em C Am Em C G D G'


def skytemple2(out):
    """What the Cloud Keeps: a small organ breathes, one voice at a time speaks over it."""
    s = Room(.44, size=6, beat=2, sway=.1, slow=(52, 1.4))
    s.scale = {7, 9, 11, 0, 2, 4, 6}
    C = lambda t: chords(t, 3)
    air = dict(who='harp', vel=.38, lo=43, hi=84, ring=5, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 6)], [(0, 0), (1, 2), (3, 5), (4, 4)], [(0, 0), (2, 4), (3, 3), (4, 5), (5, 3)], [(0, 1), (1, 2), (3, 4), (5, 3)]])
    pipes = (('organ', 59, 71), ('organ', 50, 60), ('organ', 38, 49))
    b = s.play(0, C('G C Em D'), bed=(.32, pipes), figure=[air])
    b = s.play(b, C(YHC), ('clarinet', tune(YC), .54, 0), bed=(.3, pipes), figure=[air])
    b = s.play(b, C(YHD), ('viola', tune(YD), .9, 0), bed=(.32, pipes + (('deep', 31, 31),)), figure=[air], answer=('flute', .4, 67, 79))
    b = s.play(b, C(YHC), ('violins', tune(YC), .81, 0), bed=(.34, pipes[1:] + LOWER), figure=[air], bass=(.32, (0,)), answer=('cello', .5, 47, 59))
    b = s.play(b, C('Am Em C G Am Bm C D'), ('horn', tune('e4:4 c4:2 | b3:6 | g4:4 e4:2 | d4:6 | c4:4 e4:2 | f#4:4 d4:2 | e4:4 g4:2 | a4:6'), .46, 0), bed=(.34, pipes[:2] + (('violins', 64, 76), ('deep', 31, 31)), .2), figure=[air])
    b = s.play(b, C(YHD), ('fiddle', tune(YD), .6, 0), ('cello', tune(YD), .56, -1), bed=(.38, pipes[:1] + LOWER), figure=[{**air, 'vel': .44}], bass=(.36, (0,)), answer=('clarinet', .4, 57, 69))
    b = s.play(b, C(YHC[:-1] + 'G'), ('flute', tune(YC.rsplit('|', 1)[0] + '| g4:6'), .52, 0), bed=(.28, pipes, -.3), figure=[{**air, 'vel': .32}])
    s.ring_out(b, [43, 50, 55, 59, 62, 67, 74], .52, roll=.15)
    s.bed(b, C('G G'), .22, pipes)
    b += 2
    return s, b, s.finish('skytemple-2', b * 6 * s.eighth + 6, out, room=(2.7, .95), loud=-20., air=3., stage=dict(viola=(-.34, .95, .48), flute=(.3, 1.05, .45)))


# ---------------------------------------------------------------- desert: D with a flat second and a sharp third, in seven
DA = 'd5:4 eb5 d5:2 | c5:2 d5:2 a4:3 | bb4:2 g4:2 bb4:3 | a4:7 | g4:2 a4:2 bb4:3 | c5:2 bb4 c5 g4:3 | g4:2 eb4:2 g4:3 | d4:7'
DA2 = 'd5:4 eb5 d5:2 | c5:2 d5:2 a4:3 | bb4:2 g4:2 bb4:3 | a4:7 | bb4:2 c5:2 d5:3 | eb5:2 d5 eb5 c5:3 | a4:2 f#4 g4 a4:3 | d4:7'
DB = 'f#5:4 g5 f#5:2 | eb5:3 d5 c5:3 | d5:2 c5:2 bb4:3 | a4:7 | bb4:2 d5:2 g5:3 | f#5:3 d5 a4:3 | c5:2 eb5:2 c5:3 | d5:7'
DHA, DHA2, DHB = 'D D Gm D Gm Cm Cm D', 'D D Gm D Gm Cm D D', 'D Cm Gm D Gm D Cm D'


def desert1(out):
    """The Well at Noon: seven steps between two bits of shade, plucked strings, a hand drum, a reed."""
    s = Room(.25, size=7, beat=2, lilt=(0,), slow=(92, .8))
    s.scale = {2, 3, 6, 7, 9, 10, 0}
    T, C = lambda t: tune(t, 7), lambda t: chords(t, 1)
    pluck = dict(who='zither', vel=.5, lo=50, hi=80, ring=2.5, shape=[[(0, 0), (1, 2), (2, 3), (3, 2), (4, 4), (5, 3), (6, 2)], [(0, 0), (2, 3), (3, 2), (4, 4), (6, 3)]])
    lute = dict(who='gut', vel=.44, lo=43, hi=67, ring=2, shape=[[(0, 0), (2, 2), (4, 3), (6, 2)], [(0, 0), (2, 2), (4, 1), (5, 2)]])
    hand = (.4, ('frame', 0, 1), ('frame', 4, .7), ('tap', 2, .6), ('tap', 5, .4, 2, 1), ('tap', 6, .5))
    b = s.play(0, C('D D Cm D'), figure=[pluck])
    b = s.play(b, C('D D Cm D'), figure=[pluck, lute], hits=[hand])
    b = s.play(b, C(DHA), ('oboe', T(DA), .56, 0), figure=[pluck, lute], hits=[hand])
    b = s.play(b, C(DHA2), ('oboe', T(DA2), .6, 0), figure=[pluck, lute], bed=(.24, LOWER, .2), hits=[hand], bass=(.38, (0, 4)))
    b = s.play(b, C(DHB), ('fiddle', T(DB), .62, 0), figure=[pluck, lute], bed=(.3, LOWER), hits=[hand], bass=(.42, (0, 4)), answer=('clarinet', .44, 58, 70))
    b = s.play(b, C(DHA2), ('clarinet', T(DA2), .64, 0), figure=[pluck, lute], bed=(.3, LOWER), hits=[hand], bass=(.42, (0, 4)), answer=('cello', .5, 45, 57))
    # noon: nobody walks
    b = s.play(b, C('Gm Gm D D Cm Cm D D Gm Gm Cm Cm D D D D'), ('cello', T('d4:7 | g4:4 bb4:3 | a4:7 | f#4:7 | g4:4 eb4:3 | c4:7 | d4:4 f#4:3 | a4:7 | bb4:4 g4:3 | d4:7 | eb4:4 g4:3 | c5:7 | a4:4 f#4:3 | d4:7 | a3:7 | d4:7'), .84, 0), figure=[{**pluck, 'vel': .38, 'shape': [[(0, 0), (2, 2), (4, 4)], [(0, 1), (4, 3)]]}], bed=(.3, (('violins', 62, 74), ('viola', 55, 66), ('deep', 31, 31))), hits=[(.26, ('frame', 0, 1, 2, 0))])
    b = s.play(b, C(DHB), ('oboe', T(DB), .6, 0), figure=[pluck, lute], bed=(.32, LOWER), hits=[hand], bass=(.42, (0, 4)), answer=('cello', .54, 45, 57))
    b = s.play(b, C(DHA), ('fiddle', T(DA), .7, 0), ('oboe', T(DA), .44, 0), figure=[pluck, lute], bed=(.36, LOWER), hits=[hand, (.24, ('tamb', 4, .8, 2, 1))], bass=(.46, (0, 4)), answer=('clarinet', .48, 55, 67))
    b = s.play(b, C(DHB), ('violins', T(DB), .89, 0), ('oboe', T(DB), .5, 0), figure=[{**pluck, 'vel': .54}, lute], bed=(.38, LOWER), hits=[hand, (.24, ('tamb', 4, .8, 2, 1))], bass=(.48, (0, 4)), answer=('clarinet', .5, 55, 67))
    b = s.play(b, C(DHA2), ('oboe', T(DA2), .54, 0), figure=[pluck, lute], bed=(.28, LOWER, -.4), hits=[(.3, *hand[1:])])
    s.play(b, C('D D Cm D'), figure=[{**pluck, 'vel': .36}], hits=[(.22, *hand[1:])])
    s.ring_out(b + 4, [38, 45, 50, 54, 57, 62], .44, who='gut')
    b += 6
    return s, b, s.finish('desert-1', b * 7 * s.eighth + 4, out, room=(1.3, .85), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45), zither=(-.2, .6, .35), tamb=(.5, 1.6, .5)))


DC = 'b3:4 d4:2 b3:2 | d4:3 c4 b3:4 | e4:4 c4:2 a3:2 | b3:8 | g3:3 a3 b3:2 d4:2 | e4:3 d4 c4:4 | a3:2 c4:2 e4:2 a3:2 | b3:8'
DD = 'f#4:4 d4:2 f#4:2 | e4:3 d4 c4:4 | d4:2 g4:2 b4:4 | a4:8 | g4:4 e4:2 c4:2 | d4:3 c4 b3:4 | c4:2 a3:2 e4:2 c4:2 | b3:8'
DHC, DHD = 'Bm G Am Bm G Am Am Bm', 'Bm Am G D C G Am Bm'


def desert2(out):
    """Footprints, Then None: evening, the stones give the heat back, a low reed talks to a plucked string."""
    s = Room(.4, size=8, beat=2, sway=.08, slow=(42, 1.2))
    s.scale = {11, 0, 2, 4, 6, 7, 9}
    T, C = lambda t: tune(t, 8), chords
    string = dict(who='zither', vel=.46, lo=47, hi=76, ring=5, shape=[[(0, 0), (3, 2), (4, 3), (6, 4)], [(0, 0), (1, 2), (2, 3), (5, 4), (6, 3)], [(0, 0), (2, 2), (3, 3), (4, 5), (7, 3)], [(0, 0), (4, 3), (5, 2)]])
    gut = dict(who='gut', vel=.42, lo=40, hi=62, ring=4, shape=[[(0, 0), (4, 2)], [(0, 0), (3, 2), (6, 1)]])
    dusk = (.3, ('frame', 0, 1), ('frame', 5, .5, 2, 1), ('tap', 6, .5, 2, 0))
    b = s.play(0, C('Bm Am G Bm'), figure=[string])
    b = s.play(b, C(DHC), ('clarinet', T(DC), .6, 0), figure=[string], bed=(.22, LOWER))
    b = s.play(b, C(DHD), ('oboe', T(DD), .52, 0), figure=[string, gut], bed=(.28, LOWER), hits=[dusk], answer=('clarinet', .42, 52, 64))
    b = s.play(b, C(DHC), ('cello', T(DC), .84, 0), figure=[string, gut], bed=(.3, (('violins', 62, 73), ('viola', 55, 66), ('deep', 31, 31))), hits=[dusk], answer=('oboe', .34, 62, 74))
    b = s.play(b, C(DHD), ('tenor', T(DD), .66, 1), ('clarinet', T(DD), .46, 0), figure=[string, gut], bed=(.34, LOWER), hits=[dusk], bass=(.36, (0, 4)))
    b = s.play(b, C(DHC), ('clarinet', T(DC), .56, 0), figure=[string], bed=(.26, LOWER, -.3), answer=('cello', .44, 47, 59))
    s.ring_out(b, [35, 47, 54, 59, 62, 66], .4, who='gut')
    s.bed(b, C('Bm Bm'), .18)
    b += 2
    return s, b, s.finish('desert-2', b * 8 * s.eighth + 5, out, room=(1.6, .85), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45), zither=(-.2, .6, .35), tamb=(.5, 1.6, .5)))


ROOMS = {'foundry-1': foundry1, 'foundry-2': foundry2, 'icehall-1': icehall1, 'icehall-2': icehall2,
         'skytemple-1': skytemple1, 'skytemple-2': skytemple2, 'desert-1': desert1, 'desert-2': desert2}

if __name__ == '__main__':
    run(ROOMS)
