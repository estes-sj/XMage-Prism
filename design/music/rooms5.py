"""rooms5.py <room>-3 <outdir>: a third piece for seven rooms, each something that happens there."""
from rooms import LOWER, STRINGS, Room, run
from tunes import chords, tune

HIGHER = (('violins', 60, 72), ('viola', 55, 66), ('deep', 31, 31))
NO_CELLO = STRINGS[:2] + STRINGS[3:]
VIOLA = (-.34, .9, .48)


def scale(*steps):
    return set(steps)


def manor3(out):
    """The Portrait Turns Its Head: a waltz for one dancer and several paintings."""
    s = Room(.25, size=6, beat=2, sway=.03, slow=(84, .9))
    s.scale = scale(0, 2, 3, 5, 7, 8, 11)
    C = lambda t: chords(t, 3)
    A = tune('g4:2 c5:2 eb5:2 | d5:3 c5 b4:2 | c5:2 ab4:2 f4:2 | g4:6 | g4:2 c5:2 eb5:2 | f5:3 eb5 c5:2 | d5:2 b4:2 g4:2 | c5:6')
    B = tune('eb5:4 bb4:2 | c5:3 bb4 ab4:2 | f4:2 ab4:2 c5:2 | bb4:6 | g4:2 bb4:2 eb5:2 | d5:4 g4:2 | ab4:2 f4:2 d4:2 | g4:6')
    M = tune('ab4:4 c5:2 | eb5:4 c5:2 | db5:4 ab4:2 | f4:6 | g4:4 bb4:2 | eb5:3 db5 bb4:2 | c5:4 ab4:2 | g4:6')
    HA, HB, HM = C('Cm G Fm Cm Cm Fm G Cm'), C('Eb Ab Fm Eb Eb Gm Bb G'), C('Ab Ab Db Db Eb Eb Fm G')
    dance = dict(who='harpsi', vel=.46, lo=43, hi=75, ring=2, shape=[[(0, 0), (2, 2), (2, 3), (4, 3), (4, 4)], [(0, 0), (2, 3), (2, 4), (4, 2), (5, 3)]])
    turn = dict(who='harpsi', vel=.44, lo=43, hi=82, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4)]])
    toe = dict(who='pizz', vel=.46, lo=36, hi=58, ring=2, shape=[[(0, 0), (4, 2)], [(0, 0), (2, 1), (4, 2)]])
    b = s.play(0, C('Cm G Cm G'), figure=[dance])
    b = s.play(b, HA, ('clarinet', A, .6, 0), figure=[dance])
    b = s.play(b, HA, ('fiddle', A, .6, 0), figure=[dance, toe], bed=(.24, LOWER[:2]), answer=('clarinet', .42, 55, 67))
    b = s.play(b, HB, ('oboe', B, .54, 0), figure=[dance, toe], bed=(.3, LOWER), answer=('bassoon', .42, 46, 58))
    b = s.play(b, HA, ('viola', A, .9, 0), figure=[turn, toe], bed=(.3, (('violins', 60, 72), ('cello', 45, 56), ('deep', 31, 31))), answer=('oboe', .34, 63, 75))
    b = s.play(b, HM, ('cello', M, .88, -1), figure=[turn], bed=(.32, HIGHER, .2), bass=(.4, (0,)))
    b = s.play(b, HM, ('violins', M, .8, 0), ('cello', M, .6, -1), figure=[turn], bed=(.38, (('viola', 55, 66), ('trem', 44, 56), ('deep', 31, 31)), .2), bass=(.44, (0,)), answer=('horn', .4, 51, 63))
    b = s.play(b, HB, ('fiddle', B, .7, 0), figure=[dance, toe], bed=(.34, LOWER), bass=(.46, (0, 4)), answer=('clarinet', .46, 56, 68))
    b = s.play(b, HA, ('fiddle', A, .76, 0), ('bassoon', A, .5, -1), figure=[turn, toe], bed=(.38, LOWER), bass=(.48, (0, 4)), answer=('oboe', .38, 63, 75))
    b = s.play(b, HB, ('violins', B, .82, 0), ('clarinet', B, .5, -1), figure=[turn, toe], bed=(.38, LOWER), bass=(.48, (0, 4)))
    b = s.play(b, HA, ('clarinet', A, .58, 0), figure=[dance], bed=(.26, LOWER, -.3))
    s.ring_out(b, [48, 55, 60, 63, 67, 72], .44, who='harpsi', roll=.06)
    s.bed(b, C('Cm Cm'), .22)
    b += 3
    return s, b, s.finish('manor-3', b * 6 * s.eighth + 4, out, room=(1.8, .8), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45), viola=VIOLA))


def foundry3(out):
    """The Bellows Breathe: air goes in for a bar and out for a bar, and low brass sings a hymn to the coal."""
    s = Room(.315, size=8, beat=2, sway=.04, slow=(56, 1.))
    s.scale = scale(5, 7, 8, 10, 0, 1, 3)
    T, C = lambda t: tune(t, 8), chords
    A = T('c4:4 ab3:2 bb3:2 | c4:3 db4 eb4:4 | db4:4 bb3:2 ab3:2 | c4:8 | f4:4 eb4:2 c4:2 | db4:4 bb3:4 | ab3:2 bb3:2 c4:2 e3:2 | f3:8')
    B = T('ab4:4 eb4:4 | f4:3 eb4 db4:4 | eb4:4 g4:2 bb4:2 | ab4:8 | ab4:4 c5:4 | bb4:3 ab4 f4:4 | g4:4 e4:4 | c4:8')
    M = T('f4:8 | ab4:4 g4:4 | f4:4 db4:4 | c4:8 | bb3:4 db4:4 | f4:4 ab4:4 | g4:8 | e4:8')
    HA, HB, HM = C('Fm Ab Bbm Fm Fm Bbm Fm/C Fm'), C('Ab Db Eb Ab Fm Bbm C C'), C('Db Fm/C Db Fm Bbm Db C C')
    air = (('organ', 53, 64), ('organ', 44, 52), ('organ', 33, 43))
    chain = dict(who='marimba', vel=.46, lo=41, hi=65, ring=2, shape=[[(0, 0), (3, 2), (4, 1), (6, 2), (7, 3)], [(0, 0), (2, 1), (3, 2), (6, 3)]])
    coal = dict(who='pizz', vel=.42, lo=36, hi=60, ring=2, shape=[[(0, 0), (4, 2)], [(0, 0), (4, 1), (6, 2)]])
    lift = (.4, ('mallet', 0, 1, 2, 0), ('mallet', 4, .5, 2, 1), ('roll', 0, .5, 4, 3), ('brake', 6, .4, 2, 1))
    b = s.play(0, C('Fm Bbm Fm C'), figure=[chain], bed=(.34, air), hits=[lift])
    b = s.play(b, HA, ('bone', A, .52, 0), figure=[chain], bed=(.3, air), hits=[lift])
    b = s.play(b, HB, ('horn', B, .6, 0), figure=[chain, coal], bed=(.32, LOWER), hits=[lift], answer=('bassoon', .44, 44, 56))
    b = s.play(b, HA, ('cello', A, .9, 0), ('bassoon', A, .5, 0), figure=[chain, coal], bed=(.34, NO_CELLO), bass=(.4, (0,)), hits=[lift], answer=('horn', .36, 53, 65))
    b = s.play(b, HM, ('clarinet', M, .6, 0), figure=[coal], bed=(.34, air, .2), hits=[(.26, ('boom', 0, 1, 2, 0))])
    b = s.play(b, HM, ('violins', M, .85, 1), ('cello', M, .7, 0), figure=[coal], bed=(.38, (('viola', 53, 64), ('trem', 41, 53), ('deep', 31, 31)), .3), bass=(.44, (0,)), hits=[(.32, ('boom', 0, 1, 2, 0), ('roll', 0, .5, 4, 3))])
    b = s.play(b, HB, ('horn', B, .68, 0), ('viola', B, .8, 0), figure=[chain, coal], bed=(.38, LOWER[1:] + (('bone', 41, 53),)), bass=(.48, (0, 4)), hits=[(.46, *lift[1:]), (.24, ('anvil', 4, 1.4, 4, 1))])
    b = s.play(b, HA, ('bone', A, .6, 0), ('violins', A, .7, 1), ('cello', A, .7, 0), figure=[chain, coal], bed=(.38, NO_CELLO[1:] + air[1:2]), bass=(.48, (0, 4)), hits=[(.46, *lift[1:])])
    s.play(b, HA[4:], ('bassoon', A[4:], .54, 0), figure=[{**chain, 'vel': .36}], bed=(.28, air, -.4), hits=[(.28, *lift[1:])])
    b += 4
    s.ring_out(b, [41, 48, 53, 56, 60], .4, who='marimba', roll=.1)
    s.bed(b, C('Fm Fm'), .24, air)
    b += 2
    return s, b, s.finish('foundry-3', b * 8 * s.eighth + 5, out, room=(2., .7), loud=-20., air=2., stage=dict(viola=VIOLA))


def grove3(out):
    """Rain Comes Through in Four Places: drops on wood, on leaves, on a drum somebody forgot; two reeds discuss it."""
    s = Room(.235, size=8, beat=2, lilt=(0, .05), slow=(68, .9))
    s.scale = scale(7, 9, 11, 0, 2, 4, 6)
    T, C = lambda t: tune(t, 8), chords
    A = T('b4:2 d5 b4 g4:2 a4:2 | b4:3 a4 g4:4 | e4:2 g4 a4 c5:4 | a4:6 -:2 | b4:2 d5 b4 g4:2 b4:2 | e5:3 d5 b4:4 | c5:2 a4:2 f#4:2 a4:2 | g4:6 -:2')
    B = T('e5:2 b4:2 g4:2 b4:2 | d5:3 c5 b4:4 | c5:2 e5:2 g5:2 e5:2 | d5:6 -:2 | e5:2 b4:2 g4:2 b4:2 | a4:3 b4 c5:4 | b4:2 g4:2 a4:2 f#4:2 | g4:6 -:2')
    M = T('g4:4 e4:4 | f#4:4 d4:4 | e4:4 c5:4 | b4:8 | a4:4 c5:4 | b4:4 e5:4 | c5:4 a4:4 | d5:8')
    HA, HB, HM = C('G Em C D G Em D G'), C('Em G C G Em Am G/D G'), C('C D Am Em Am Em C D')
    drops = dict(who='marimba', vel=.5, lo=50, hi=84, ring=2, shape=[[(0, 3), (3, 5), (4, 1), (6, 4)], [(1, 2), (2, 4), (5, 6), (7, 3)], [(0, 5), (2, 2), (5, 4), (6, 3)], [(1, 4), (4, 3), (6, 6), (7, 5)]])
    leaves = dict(who='harp', vel=.4, lo=43, hi=79, ring=4, shape=[[(0, 0), (2, 3), (5, 4), (7, 5)], [(0, 0), (3, 2), (4, 4), (6, 3)]])
    twig = dict(who='pizz', vel=.42, lo=38, hi=62, ring=2, shape=[[(0, 0), (4, 2)], [(0, 0), (4, 1), (7, 2)]])
    drum = (.24, ('tap', 3, .8, 2, 0), ('tap', 6, .5, 2, 1), ('giant', 0, .7, 2, 0))
    b = s.play(0, C('G C G D'), figure=[{**drops, 'vel': .66}, leaves], bed=(.26, LOWER, .3))
    b = s.play(b, HA, ('oboe', A, .54, 0), figure=[drops, leaves])
    b = s.play(b, HA, ('clarinet', A, .62, 0), figure=[drops, leaves, twig], bed=(.24, LOWER[:2]), answer=('flute', .36, 71, 83), hits=[drum])
    b = s.play(b, HB, ('oboe', B, .56, 0), figure=[drops, leaves, twig], bed=(.3, LOWER), answer=('clarinet', .46, 55, 67), hits=[drum])
    b = s.play(b, HM, ('cello', M, .86, 0), figure=[leaves], bed=(.3, HIGHER, .2), answer=('flute', .36, 67, 79))
    b = s.play(b, HM, ('fiddle', M, .64, 1), ('cello', M, .56, 0), figure=[drops, leaves], bed=(.34, LOWER, .2), bass=(.4, (0,)), hits=[drum])
    b = s.play(b, HB, ('flute', B, .74, 0), ('clarinet', B, .44, -1), figure=[drops, leaves, twig], bed=(.32, LOWER), bass=(.42, (0, 4)), hits=[drum])
    b = s.play(b, HA, ('oboe', A, .6, 0), ('fiddle', A, .4, 0), figure=[drops, leaves, twig], bed=(.34, LOWER), bass=(.42, (0, 4)), answer=('clarinet', .5, 55, 67), hits=[drum])
    s.play(b, HA, ('clarinet', A, .54, 0), figure=[{**drops, 'vel': .38}, leaves], bed=(.24, LOWER, -.4))
    b += 8
    s.ring_out(b, [43, 50, 55, 59, 62, 67], .42)
    s.bed(b, C('G'), .2)
    b += 3
    return s, b, s.finish('grove-3', b * 8 * s.eighth + 3, out, room=(1.5, .95), loud=-20., air=3., stage=dict(oboe=(.12, 1.45, .45), marimba=(-.25, .85, .5), flute=(.3, 1.05, .45)))


def icehall3(out):
    """The Skaters Nobody Saw: only the lines they left; quick bells, and strings that lean into each turn."""
    s = Room(.225, size=6, beat=2, sway=.04, slow=(92, .9))
    s.scale = scale(10, 0, 2, 3, 5, 7, 9)
    C = lambda t: chords(t, 3)
    A = tune('f4:2 bb4:2 d5:2 | f5:4 d5:2 | eb5:3 d5 c5:2 | d5:6 | g4:2 bb4:2 d5:2 | c5:4 a4:2 | bb4:2 g4:2 a4:2 | f4:6')
    A2 = tune('f4:2 bb4:2 d5:2 | f5:4 d5:2 | eb5:3 f5 g5:2 | d5:6 | eb5:2 c5:2 g4:2 | bb4:4 d5:2 | c5:2 a4:2 f4:2 | bb4:6')
    B = tune('g5:4 d5:2 | f5:3 eb5 d5:2 | eb5:4 c5:2 | d5:6 | bb4:4 g4:2 | c5:3 d5 eb5:2 | d5:4 bb4:2 | c5:6')
    HA, HA2, HB = C('Bb Bb Cm Bb Gm F Gm/F Bb'), C('Bb Bb Eb Bb Cm Bb F Bb'), C('Gm Bb Cm Gm Eb Cm Bb F')
    glide = dict(who='vibes', vel=.44, lo=53, hi=84, ring=3, shape=[[(0, 0), (1, 2), (2, 4), (3, 5), (4, 4), (5, 3)], [(0, 0), (1, 3), (2, 5), (3, 4), (4, 6), (5, 5)]])
    edge = dict(who='pizz', vel=.42, lo=41, hi=63, ring=2, shape=[[(0, 0), (2, 2), (4, 3)], [(0, 0), (4, 2)]])
    star = dict(who='glock', vel=.32, lo=79, hi=97, ring=4, shape=[[(2, 2)], [], [(4, 3), (5, 2)], [(0, 1)]])
    b = s.play(0, C('Bb Eb Bb F'), figure=[glide])
    b = s.play(b, HA, ('flute', A, .72, 0), figure=[glide])
    b = s.play(b, HA2, ('violins', A2, .82, 0), figure=[glide, edge, star], bed=(.28, LOWER), answer=('clarinet', .42, 55, 67))
    b = s.play(b, HB, ('oboe', B, .54, 0), figure=[glide, edge], bed=(.32, LOWER), answer=('horn', .36, 53, 65))
    b = s.play(b, HA2, ('violins', A2, .88, 0), ('flute', A2, .5, 0), figure=[glide, edge, star], bed=(.36, LOWER), bass=(.42, (0, 4)), answer=('clarinet', .46, 55, 67))
    # the ice sings by itself
    b = s.play(b, C('Gm Gm Cm Cm Eb Eb F F'), ('chime', tune('d5:6 | bb4:6 | g4:6 | c5:6 | bb4:4 g4:2 | eb5:6 | c5:6 | a4:6'), .6, 0), figure=[{**glide, 'vel': .3}], bed=(.28, LOWER + (('bowed', 65, 77),)))
    b = s.play(b, C('Gm Gm Cm Cm Eb Eb F F'), ('cello', tune('d5:6 | bb4:6 | g4:6 | c5:6 | bb4:4 g4:2 | eb5:6 | c5:6 | a4:6'), .9, -1), figure=[glide], bed=(.32, HIGHER, .3), bass=(.38, (0,)))
    b = s.play(b, HB, ('violins', B, .9, 0), ('clarinet', B, .5, -1), figure=[glide, edge], bed=(.38, LOWER), bass=(.46, (0, 4)), answer=('horn', .42, 53, 65))
    b = s.play(b, HA, ('flute', A, .8, 0), ('fiddle', A, .5, 0), figure=[glide, edge, star], bed=(.34, LOWER), bass=(.44, (0, 4)))
    b = s.play(b, HA2, ('violins', A2, .92, 0), ('flute', A2, .56, 0), ('cello', A2, .6, -1), figure=[glide, edge, star], bed=(.38, NO_CELLO[1:]), bass=(.46, (0, 4)), answer=('horn', .4, 53, 65))
    b = s.play(b, C('Bb Bb Cm Bb Eb Bb F Bb'), ('chime', tune('f4:2 bb4:2 d5:2 | f5:6 | eb5:4 c5:2 | d5:6 | g4:6 | f4:6 | a4:6 | bb4:6'), .46, 0), figure=[{**glide, 'vel': .34}], bed=(.24, LOWER, -.4))
    s.ring_out(b, [58, 65, 70, 74, 77], .5, who='vibes', roll=.12)
    s.bed(b, C('Bb Bb'), .2)
    b += 3
    return s, b, s.finish('icehall-3', b * 6 * s.eighth + 4, out, room=(2.2, 1.), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45), flute=(.3, 1.05, .45), chime=(.36, 1.2, .7)))


def library3(out):
    """An Index of Lost Things: a small machine of a piano, in five, going through the cards one by one."""
    s = Room(.225, size=10, beat=10, drift=.006, slow=(56, .9))
    s.scale = scale(7, 9, 10, 0, 2, 3, 5)
    T, C = lambda t: tune(t, 10), lambda t: chords(t, 1)
    A = T('g4:3 bb4:3 d5:4 | c5:3 a4:3 f4:4 | g4:3 eb4:3 g4:2 bb4:2 | a4:10 | bb4:3 d5:3 f5:4 | eb5:3 c5:3 g4:4 | a4:3 c5:3 f#4:4 | g4:10')
    B = T('d5:6 bb4:4 | c5:6 g4:4 | a4:3 f4:3 c5:4 | d5:10 | eb5:6 d5 c5 bb4:2 | c5:6 a4:4 | bb4:3 g4:3 a4:4 | d4:10')
    HA, HB = C('Gm F Eb F Bb Cm D Gm'), C('Gm C F Bb Eb F Gm D')
    B[6] = T('bb4:3 g4:3 d4:4')[0]
    cards = dict(who='piano', vel=.42, lo=43, hi=79, ring=2.5, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 3), (5, 2), (6, 5), (7, 4), (8, 3), (9, 2)], [(0, 0), (1, 2), (2, 4), (3, 3), (5, 2), (6, 4), (8, 5), (9, 3)]])
    drawer = dict(who='pizz', vel=.46, lo=36, hi=60, ring=2, shape=[[(0, 0), (3, 2), (6, 1), (8, 2)], [(0, 0), (3, 1), (6, 2)]])
    stamp = (.26, ('rim', 0, 1), ('rim', 3, .6), ('rim', 6, .8), ('rim', 8, .5))
    b = s.play(0, C('Gm F Eb D'), figure=[cards])
    b = s.play(b, HA, ('clarinet', A, .56, 0), figure=[cards], hits=[stamp])
    b = s.play(b, HA, ('piano', A, .62, 1), ('cello', T('d4:10 | c4:6 a3:4 | bb3:10 | c4:10 | d4:6 bb3:4 | c4:6 eb4:4 | d4:6 a3:4 | bb3:10'), .5, 0), figure=[{**cards, 'hi': 67, 'vel': .36}, drawer], bed=(.24, HIGHER[1:]), hits=[stamp])
    b = s.play(b, HB, ('fiddle', B, .62, 0), figure=[cards, drawer], bed=(.32, LOWER), bass=(.4, (0, 6)), hits=[stamp], answer=('clarinet', .44, 55, 67))
    # a card with a familiar hand on it
    b = s.play(b, C('Eb Bb Cm Gm Eb F D D'), ('cello', T('g4:6 bb4:4 | f4:10 | eb4:6 g4:4 | d4:10 | bb4:6 g4:4 | a4:6 c5:4 | d5:6 a4:4 | f#4:10'), .9, 0), figure=[{**cards, 'vel': .32, 'shape': [[(0, 0), (3, 3), (6, 4)], [(0, 0), (3, 2), (6, 5), (8, 4)]]}], bed=(.32, HIGHER, .2))
    b = s.play(b, HA, ('clarinet', A, .62, 0), ('viola', A, .7, 0), figure=[cards, drawer], bed=(.32, LOWER[1:]), bass=(.44, (0, 6)), hits=[stamp])
    b = s.play(b, HB, ('violins', B, .82, 0), ('cello', B, .7, -1), figure=[cards, drawer], bed=(.38, NO_CELLO[1:]), bass=(.46, (0, 6)), hits=[stamp], answer=('clarinet', .46, 55, 67))
    b = s.play(b, HA, ('piano', A, .6, 1), ('violins', A, .5, 0), figure=[{**cards, 'hi': 67, 'vel': .36}, drawer], bed=(.3, LOWER, -.3), hits=[stamp])
    s.ring_out(b, [43, 50, 55, 58, 62, 67], .7, who='piano', roll=.1)
    s.bed(b, C('Gm'), .22)
    b += 2
    return s, b, s.finish('library-3', b * 10 * s.eighth + 4, out, room=(1.3, .85), loud=-20., air=3.)


def winterhold3(out):
    """Sledges Before Dawn: runners on hard snow, breath in the lamplight, a horn from the next valley."""
    s = Room(.215, size=8, beat=2, lilt=(0, .04), slow=(76, .9))
    s.scale = scale(11, 1, 2, 4, 6, 8, 9)
    T, C = lambda t: tune(t, 8), chords
    A = T('b4:3 c#5 d5:2 f#5:2 | e5:3 d5 c#5:4 | d5:2 b4:2 g#4:2 b4:2 | a4:4 f#4:4 | b4:3 c#5 d5:2 f#5:2 | a5:3 f#5 e5:4 | d5:2 c#5:2 a4:2 c#5:2 | b4:8')
    B = T('f#5:4 d5:4 | e5:4 a4:4 | d5:3 e5 f#5:2 d5:2 | c#5:8 | b4:4 d5:4 | g#4:4 b4:4 | a4:3 b4 c#5:4 | f#4:8')
    M = T('b3:4 f#4:4 | e4:6 d4:2 | c#4:4 e4:4 | f#4:8 | d4:4 f#4:4 | b4:6 a4:2 | g#4:4 e4:4 | f#4:8')
    HA, HB, HM = C('Bm A E D Bm A A Bm'), C('D A Bm A Bm E A F#m'), C('Bm E A Bm D Bm E F#m')
    A[6] = T('e5:2 c#5:2 a4:2 c#5:2')[0]
    snow = dict(who='harp', vel=.46, lo=42, hi=78, ring=2.5, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 2), (5, 3), (6, 4), (7, 3)], [(0, 0), (1, 2), (2, 4), (3, 3), (4, 5), (5, 3), (6, 4), (7, 2)]])
    dogs = dict(who='pizz', vel=.5, lo=35, hi=59, ring=1.5, shape=[[(0, 0), (2, 2), (3, 2), (4, 1), (6, 2)], [(0, 0), (2, 1), (4, 2), (6, 1), (7, 2)]])
    run_ = (.34, ('mallet', 0, .8, 2, 0), ('giant', 4, .6), ('tap', 2, .6), ('tap', 6, .7), ('tap', 7, .4))
    b = s.play(0, C('Bm A E Bm'), figure=[dogs], hits=[run_])
    b = s.play(b, HA, ('viola', A, .9, 0), figure=[dogs, snow], hits=[run_])
    b = s.play(b, HA, ('fiddle', A, .66, 0), figure=[dogs, snow], bed=(.28, LOWER), bass=(.42, (0, 4)), hits=[run_], answer=('horn', .36, 54, 66))
    b = s.play(b, HB, ('violins', B, .85, 0), figure=[dogs, snow], bed=(.34, LOWER), bass=(.44, (0, 4)), hits=[run_], answer=('clarinet', .46, 54, 66))
    # they stop to listen
    b = s.play(b, HM, ('horn', M, .58, 0), figure=[{**snow, 'vel': .32, 'shape': [[(0, 0), (2, 3), (4, 4), (6, 5)], [(0, 0), (3, 4), (6, 3)]]}], bed=(.32, LOWER, .2))
    b = s.play(b, HM, ('cello', M, .92, 0), ('violins', M, .6, 1), figure=[snow], bed=(.36, NO_CELLO[1:]), bass=(.42, (0,)), hits=[(.24, ('mallet', 0, 1, 2, 0), ('tap', 6, .6))], answer=('horn', .4, 54, 66))
    b = s.play(b, HA, ('fiddle', A, .74, 0), ('viola', A, .7, 0), figure=[dogs, snow], bed=(.34, LOWER[1:]), bass=(.46, (0, 4)), hits=[run_])
    b = s.play(b, HB, ('violins', B, .95, 0), ('horn', B, .5, -1), figure=[dogs, snow], bed=(.4, LOWER), bass=(.5, (0, 4)), hits=[(.4, *run_[1:])], answer=('clarinet', .5, 54, 66))
    b = s.play(b, HA, ('violins', A, .95, 0), ('fiddle', A, .6, 0), ('cello', A, .76, -1), figure=[dogs, snow], bed=(.4, NO_CELLO[1:]), bass=(.5, (0, 4)), hits=[(.4, *run_[1:])], answer=('horn', .44, 54, 66))
    b = s.play(b, HA, ('viola', A, .8, 0), figure=[dogs, {**snow, 'vel': .36}], bed=(.26, LOWER[1:], -.4), hits=[(.24, *run_[1:])])
    s.ring_out(b, [47, 54, 59, 62, 66], .42)
    s.bed(b, C('Bm Bm'), .2)
    b += 3
    return s, b, s.finish('winterhold-3', b * 8 * s.eighth + 3, out, room=(2., .8), loud=-20., air=3., stage=dict(viola=VIOLA))


def lavahall3(out):
    """Sparks Go Up: one long line that climbs, falls and climbs again over a floor that never quite stands still."""
    s = Room(.28, size=6, beat=3, sway=.03, slow=(76, .9))
    s.scale = scale(4, 6, 7, 9, 11, 0, 2)
    C = lambda t: chords(t, 2)
    A = tune('e4:3 g4:3 | b4:4 a4:2 | g4:3 c5:3 | b4:6 | a4:3 c5:3 | e5:4 d5:2 | b4:3 f#4:3 | g4:6')
    B = tune('g4:3 b4:3 | d5:4 b4:2 | b4:3 g4:3 | a4:6 | c5:3 e5:3 | g5:4 e5:2 | f#5:3 d#5:3 | b4:6')
    M = tune('c5:6 | b4:6 | a4:3 e4:3 | g4:6 | f#4:3 a4:3 | d5:6 | c5:3 a4:3 | b4:6')
    HA, HB, HM = C('Em Em C Em Am Am B Em'), C('Em G Em D C C B B'), C('C Em Am C D D Am B')
    A[6] = tune('b4:3 f#4:3')[0]
    HA[7] = C('Em')[0]
    floor = dict(who='pizz', vel=.5, lo=33, hi=57, ring=1.5, shape=[[(0, 0), (2, 2), (3, 1), (5, 2)], [(0, 0), (1, 1), (3, 2), (5, 1)]])
    spark = dict(who='harp', vel=.44, lo=47, hi=86, ring=3, shape=[[(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6)], [(0, 1), (1, 3), (2, 4), (3, 6), (4, 5), (5, 4)]])
    beat = (.4, ('mallet', 0, 1), ('mallet', 3, .5), ('mallet', 5, .4, 2, 1), ('boom', 0, .7, 2, 0))
    b = s.play(0, C('Em Em C B'), figure=[floor], bed=(.28, (('trem', 45, 57), ('deep', 31, 31)), .3), hits=[beat])
    b = s.play(b, HA, ('horn', A, .58, 0), figure=[floor], bed=(.28, LOWER), hits=[beat])
    b = s.play(b, HA, ('cello', A, .9, 0), figure=[floor, spark], bed=(.32, HIGHER), hits=[beat], answer=('bassoon', .46, 47, 59))
    b = s.play(b, HB, ('violins', B, .86, 0), figure=[floor, spark], bed=(.36, LOWER), bass=(.42, (0,)), hits=[beat], answer=('horn', .42, 52, 64))
    # the glow alone
    b = s.play(b, HM, ('clarinet', M, .6, 0), figure=[{**spark, 'vel': .32}], bed=(.32, LOWER, .2), hits=[(.22, ('boom', 0, 1, 2, 0))])
    b = s.play(b, HM, ('fiddle', M, .66, 0), ('cello', M, .7, -1), figure=[spark], bed=(.36, (('viola', 55, 66), ('trem', 45, 57), ('deep', 31, 31)), .3), bass=(.42, (0,)), hits=[(.3, *beat[1:])], answer=('horn', .4, 52, 64))
    b = s.play(b, HB, ('horn', B, .66, 0), ('viola', B, .8, 0), figure=[floor, spark], bed=(.38, LOWER[1:] + (('bone', 43, 55),)), bass=(.48, (0, 3)), hits=[(.46, *beat[1:])])
    b = s.play(b, HA, ('violins', A, .92, 1), ('cello', A, .85, 0), figure=[floor, spark], bed=(.4, NO_CELLO[1:] + (('bone', 43, 55),)), bass=(.5, (0, 3)), hits=[(.46, *beat[1:])], answer=('horn', .5, 52, 64))
    b = s.play(b, HB, ('violins', B, .95, 0), ('horn', B, .56, 0), figure=[floor, spark], bed=(.42, LOWER + (('tuba', 28, 39),)), bass=(.52, (0, 3)), hits=[(.48, *beat[1:]), (.3, ('roll', 0, .6, 8, 7))])
    b = s.play(b, HA, ('bassoon', A, .56, 0), figure=[floor], bed=(.28, LOWER, -.4), hits=[(.28, *beat[1:])])
    s.ring_out(b, [40, 52, 59, 64, 67, 71], .46)
    s.bed(b, C('Em Em'), .24)
    b += 3
    return s, b, s.finish('lavahall-3', b * 6 * s.eighth + 4, out, room=(1.9, .7), loud=-20., air=2., stage=dict(viola=VIOLA))


ROOMS = {'manor-3': manor3, 'foundry-3': foundry3, 'grove-3': grove3, 'icehall-3': icehall3, 'library-3': library3, 'winterhold-3': winterhold3, 'lavahall-3': lavahall3}

if __name__ == '__main__':
    run(ROOMS)
