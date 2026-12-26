"""rooms6.py <room>-3 <outdir>: a third piece for the other seven rooms."""
from rooms import LOWER, STRINGS, Room, run
from rooms5 import HIGHER, NO_CELLO, VIOLA, scale
from tunes import chords, tune


def skytemple3(out):
    """Bells for the Lower World: four bells that go round, a hymn that somebody down there may hear."""
    s = Room(.33, size=8, beat=2, sway=.06, slow=(56, 1.2))
    s.scale = scale(2, 4, 6, 7, 9, 11, 1)
    T, C = lambda t: tune(t, 8), chords
    A = T('a4:4 d5:4 | f#5:3 e5 d5:4 | b4:4 d5:2 e5:2 | a4:8 | g4:4 b4:4 | d5:3 c#5 b4:4 | c#5:4 e5:4 | d5:8')
    B = T('f#5:4 a5:4 | g5:3 f#5 e5:4 | e5:4 c#5:4 | d5:8 | b4:4 e5:4 | d5:3 c#5 b4:4 | a4:4 b4:2 c#5:2 | d5:8')
    M = T('b4:8 | a4:4 f#4:4 | g4:4 b4:4 | a4:8 | f#4:4 b4:4 | d5:8 | e5:4 c#5:4 | c#5:4 e5:4')
    HA, HB, HM = C('D D G D G Bm A D'), C('D Em A Bm Em G A D'), C('G D Em D Bm G A A')
    peal = dict(who='chime', vel=.42, lo=62, hi=86, ring=4, shape=[[(0, 3), (2, 2), (4, 1), (6, 0)], [(0, 2), (2, 3), (4, 0), (6, 1)]])
    stair = dict(who='harp', vel=.44, lo=43, hi=79, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 4)], [(0, 0), (2, 2), (3, 3), (4, 4), (6, 5)]])
    nave = (('organ', 57, 68), ('organ', 47, 56), ('organ', 36, 46))
    b = s.play(0, C('D G D A'), figure=[peal], bed=(.26, nave, .3))
    b = s.play(b, HA, ('horn', A, .56, -1), figure=[peal], bed=(.3, nave))
    b = s.play(b, HA, ('violins', A, .82, 0), figure=[peal, stair], bed=(.32, LOWER), bass=(.38, (0,)), answer=('horn', .38, 54, 66))
    b = s.play(b, HB, ('flute', B, .74, 0), figure=[stair], bed=(.34, nave[1:] + LOWER[:1]), bass=(.38, (0, 4)), answer=('clarinet', .44, 57, 69))
    # nobody answers; the bells go on
    b = s.play(b, HM, ('cello', M, .9, -1), figure=[peal], bed=(.32, HIGHER, .2))
    b = s.play(b, HB, ('violins', B, .92, 0), ('oboe', B, .4, 0), figure=[stair], bed=(.4, LOWER + nave[1:2]), bass=(.44, (0, 4)), answer=('horn', .44, 54, 66))
    b = s.play(b, HA, ('violins', A, .95, 0), ('cello', A, .74, -1), ('flute', A, .5, 0), figure=[peal, stair], bed=(.42, NO_CELLO[1:] + nave[:2]), bass=(.48, (0, 4)), answer=('clarinet', .48, 57, 69))
    b = s.play(b, HA, ('clarinet', A, .52, 0), figure=[{**peal, 'vel': .34}], bed=(.28, nave, -.4))
    s.ring_out(b, [50, 57, 62, 66, 69, 74], .5, roll=.13)
    s.bed(b, C('D D'), .24, nave)
    b += 2
    return s, b, s.finish('skytemple-3', b * 8 * s.eighth + 5, out, room=(2.6, .95), loud=-20., air=3., stage=dict(chime=(.36, .85, .7), flute=(.3, 1.05, .45)))


def sunken3(out):
    """The Drowned Kings Walk: one slow step to a bar, low brass under a great weight of water, no malice in it."""
    s = Room(.36, size=8, beat=2, sway=.06, slow=(48, 1.3))
    s.scale = scale(11, 1, 2, 4, 6, 7, 9)
    T, C = lambda t: tune(t, 8), chords
    A = T('f#4:4 b4:4 | a4:3 g4 f#4:4 | e4:4 g4:4 | f#4:8 | d4:4 f#4:4 | b4:3 c#5 d5:4 | c#5:4 a#4:4 | b4:8')
    B = T('d5:6 b4:2 | a4:4 f#4:4 | g4:4 b4:4 | a4:8 | g4:4 e4:4 | f#4:4 d4:4 | e4:4 c#4:4 | f#4:8')
    HA, HB = C('Bm D Em Bm Bm Bm F# Bm'), C('Bm D G D Em Bm A F#')
    walk = dict(who='pizz', vel=.5, lo=35, hi=57, ring=3, shape=[[(0, 0), (4, 2)], [(0, 0), (4, 1), (7, 2)]])
    weed = dict(who='marimba', vel=.4, lo=47, hi=74, ring=3, shape=[[(0, 1), (1, 2), (3, 3), (4, 4), (6, 3), (7, 2)], [(1, 2), (2, 3), (4, 5), (5, 4), (7, 2)]])
    lamp = dict(who='vibes', vel=.36, lo=59, hi=86, ring=6, shape=[[(2, 3), (6, 5)], [(4, 4)], [(1, 2), (5, 4)], [(6, 3)]])
    step = (.42, ('mallet', 0, 1), ('mallet', 4, .45), ('boom', 0, .8, 2, 0), ('gong', 0, .4, 8, 0))
    tomb = (('bone', 47, 59), ('tuba', 30, 41))
    b = s.play(0, C('Bm Em Bm F#'), figure=[walk, lamp], hits=[step], bed=(.24, LOWER, .3))
    b = s.play(b, HA, ('horn', A, .56, -1), figure=[walk, lamp], bed=(.28, LOWER), hits=[step])
    b = s.play(b, HA, ('cello', A, .9, -1), figure=[walk, weed], bed=(.32, HIGHER), hits=[step], answer=('bassoon', .44, 47, 59))
    b = s.play(b, HB, ('clarinet', B, .62, 0), figure=[weed, lamp], bed=(.32, LOWER), bass=(.38, (0,)), answer=('horn', .4, 50, 62))
    b = s.play(b, HB, ('violins', B, .88, 0), ('cello', B, .7, -1), figure=[weed, lamp], bed=(.38, NO_CELLO[1:], .2), bass=(.42, (0, 4)), answer=('horn', .42, 50, 62))
    b = s.play(b, HA, ('horn', A, .64, -1), ('violins', A, .7, 0), figure=[walk, weed], bed=(.38, LOWER + tomb[:1]), bass=(.46, (0, 4)), hits=[(.48, *step[1:])])
    b = s.play(b, HA, ('bassoon', A, .58, -1), figure=[walk, lamp], bed=(.3, LOWER, -.4), hits=[(.3, *step[1:])])
    s.ring_out(b, [35, 47, 54, 59, 62, 66], .5, who='marimba', roll=.14)
    s.bed(b, C('Bm Bm'), .24)
    b += 2
    return s, b, s.finish('sunken-3', b * 8 * s.eighth + 7, out, room=(3., .65), loud=-20., air=1.)


def graveyard3(out):
    """The Lamplighter's Shortcut: he whistles because he is not afraid, and he is a little faster than last night."""
    s = Room(.205, size=6, beat=3, lilt=(0, .07, .03), slow=(104, .8))
    s.scale = scale(7, 9, 10, 0, 2, 3, 5)
    C = chords
    A = tune('d4:2 g4 bb4:2 a4 | g4:2 d4 d4:3 | eb4:2 g4 c5:2 bb4 | a4:6 | d4:2 g4 bb4:2 d5 | c5:2 bb4 g4:3 | a4:2 g4 f#4:2 a4 | g4:6')
    B = tune('d5:3 bb4:2 d5 | c5:2 bb4 a4:3 | bb4:2 a4 g4:2 bb4 | f4:6 | eb4:2 g4 bb4:2 g4 | c5:3 eb5:3 | d5:2 c5 a4:2 f#4 | g4:6')
    M = tune('g4:6 | bb4:3 g4:3 | f4:6 | d4:6 | eb4:3 g4:3 | c5:6 | bb4:3 g4:3 | a4:6')
    HA, HB, HM = C('Gm Gm Cm D Gm Cm D Gm'), C('Bb F Gm Bb Eb Cm D Gm'), C('Eb Eb Bb Bb Cm Cm Gm D')
    foot = dict(who='pizz', vel=.52, lo=36, hi=60, ring=1.5, shape=[[(0, 0), (2, 2), (3, 1), (5, 2)], [(0, 0), (3, 2), (5, 1)]])
    gate = dict(who='harp', vel=.44, lo=43, hi=79, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 3), (5, 5)], [(0, 0), (1, 2), (2, 4), (3, 3), (5, 4)]])
    lamp = (.24, ('rim', 0, .8), ('rim', 2, .4), ('rim', 3, .7), ('rim', 5, .5), ('tap', 3, .6, 2, 1))
    b = s.play(0, C('Gm Gm Cm D'), figure=[foot], hits=[lamp])
    b = s.play(b, HA, ('recorder', A, .74, 1), figure=[foot], hits=[lamp])
    b = s.play(b, HA, ('bassoon', A, .62, 0), figure=[foot, gate], bed=(.24, LOWER[:2]), hits=[lamp], answer=('clarinet', .4, 58, 70))
    b = s.play(b, HB, ('fiddle', B, .62, 0), figure=[foot, gate], bed=(.3, LOWER), hits=[lamp], answer=('clarinet', .44, 55, 67))
    b = s.play(b, HA, ('recorder', A, .76, 1), ('bassoon', A, .5, 0), figure=[foot, gate], bed=(.3, LOWER), bass=(.4, (0, 3)), hits=[lamp])
    # something behind the yew; it is only the church
    b = s.play(b, HM, ('cello', M, .9, 0), figure=[{**gate, 'vel': .34}], bed=(.3, (('organ', 58, 69), ('organ', 49, 57), ('organ', 36, 48))))
    b = s.play(b, HM, ('fiddle', M, .66, 1), ('cello', M, .64, 0), figure=[gate], bed=(.36, NO_CELLO[1:] + (('trem', 43, 55),), .3), bass=(.42, (0,)), hits=[(.24, ('boom', 0, 1, 2, 0))])
    b = s.play(b, HB, ('clarinet', B, .62, 0), figure=[foot, gate], bed=(.32, LOWER), bass=(.42, (0, 3)), hits=[lamp], answer=('oboe', .36, 65, 77))
    b = s.play(b, HB, ('fiddle', B, .72, 0), ('violins', B, .6, 0), figure=[foot, gate], bed=(.38, LOWER), bass=(.46, (0, 3)), hits=[lamp], answer=('clarinet', .5, 55, 67))
    b = s.play(b, HA, ('fiddle', A, .72, 1), ('bassoon', A, .56, 0), ('cello', A, .7, 0), figure=[foot, gate], bed=(.38, NO_CELLO[1:]), bass=(.48, (0, 3)), hits=[(.3, *lamp[1:])], answer=('clarinet', .44, 58, 70))
    b = s.play(b, HA, ('fiddle', A, .7, 1), ('recorder', A, .66, 1), ('clarinet', A, .46, 0), figure=[foot, gate], bed=(.38, LOWER), bass=(.48, (0, 3)), hits=[(.3, *lamp[1:])])
    b = s.play(b, HB, ('oboe', B, .54, 0), figure=[foot, gate], bed=(.32, LOWER), bass=(.42, (0, 3)), hits=[lamp], answer=('clarinet', .42, 55, 67))
    b = s.play(b, HA, ('recorder', A, .62, 1), figure=[{**foot, 'vel': .4}], hits=[(.16, *lamp[1:])], bed=(.2, LOWER[:2], -.4))
    s.ring_out(b, [43, 50, 55, 58, 62, 67], .46)
    s.bed(b, C('Gm Gm'), .2)
    b += 3
    return s, b, s.finish('graveyard-3', b * 6 * s.eighth + 4, out, room=(1.6, .85), loud=-20., air=3., stage=dict(oboe=(.12, 1.45, .45), recorder=(.24, 1.15, .4)))


def desert3(out):
    """A Caravan at the Edge of Hearing: it comes near, it passes, and the dust takes its time."""
    s = Room(.24, size=8, beat=2, lilt=(0, .05), slow=(68, 1.))
    s.scale = scale(9, 11, 0, 2, 4, 6, 7)
    T, C = lambda t: tune(t, 8), chords
    A = T('a4:4 c5 b4 a4:2 | g4:3 a4 e4:4 | d4:2 f#4:2 a4:2 c5:2 | b4:8 | a4:4 c5 b4 a4:2 | d5:3 c5 b4:4 | c5:2 a4:2 g4:2 b4:2 | a4:8')
    B = T('e5:4 d5 c5 d5:2 | e5:3 g5 e5:4 | d5:2 b4:2 g4:2 b4:2 | a4:8 | c5:4 e5:4 | d5:3 c5 a4:4 | b4:2 g4:2 e4:2 g4:2 | a4:8')
    HA, HB = C('Am Em D Em Am G Am/G Am'), C('Am C G Am C D Em Am')
    camel = dict(who='gut', vel=.5, lo=45, hi=64, ring=2, shape=[[(0, 0), (2, 2), (3, 1), (4, 0), (6, 2), (7, 3)], [(0, 0), (2, 1), (3, 2), (4, 0), (6, 3)]])
    string = dict(who='zither', vel=.46, lo=52, hi=79, ring=3, shape=[[(0, 1), (1, 2), (3, 3), (4, 4), (6, 3), (7, 2)], [(0, 2), (2, 3), (3, 4), (5, 3), (6, 2)]])
    drum = (.34, ('frame', 0, 1), ('tap', 3, .5), ('frame', 4, .55), ('tap', 6, .7), ('tap', 7, .4, 2, 1), ('glint', 0, .3, 4, 0))
    far = lambda k: [(.34 * k, *drum[1:])]
    b = s.play(0, C('Am Am G Am'), figure=[{**camel, 'vel': .36}], hits=far(.6))
    b = s.play(b, HA, ('clarinet', A, .56, 0), figure=[{**camel, 'vel': .42}], hits=far(.75), bed=(.2, LOWER[1:]))
    b = s.play(b, HA, ('oboe', A, .56, 0), figure=[camel, string], hits=far(.9), bed=(.26, LOWER), answer=('clarinet', .4, 52, 64))
    b = s.play(b, HB, ('fiddle', B, .64, 0), figure=[camel, string], hits=far(1), bed=(.32, LOWER), bass=(.42, (0, 4)), answer=('clarinet', .44, 55, 67))
    b = s.play(b, HA, ('viola', A, .9, 0), ('cello', A, .7, -1), figure=[camel, string], hits=far(1.1), bed=(.32, (('violins', 60, 72), ('deep', 31, 31))), bass=(.44, (0, 4)), answer=('oboe', .36, 64, 76))
    b = s.play(b, HB, ('violins', B, .9, 0), ('oboe', B, .56, 0), figure=[camel, string], hits=far(1.25) + [(.24, ('tamb', 2, .7), ('tamb', 6, 1))], bed=(.4, LOWER), bass=(.5, (0, 4)), answer=('horn', .4, 52, 64))
    b = s.play(b, HA, ('fiddle', A, .72, 0), ('clarinet', A, .5, 0), figure=[camel, string], hits=far(1.1), bed=(.36, LOWER), bass=(.46, (0, 4)))
    # past
    b = s.play(b, HB, ('tenor', B, .66, 0), figure=[camel, {**string, 'vel': .36}], hits=far(.8), bed=(.28, LOWER, -.3))
    b = s.play(b, HA, ('clarinet', A, .5, 0), figure=[{**camel, 'vel': .36}], hits=far(.6), bed=(.2, LOWER[1:], -.4))
    s.ring_out(b, [45, 52, 57, 60, 64], .42, who='gut')
    s.bed(b, C('Am'), .18)
    b += 2
    return s, b, s.finish('desert-3', b * 8 * s.eighth + 4, out, room=(1.5, .85), loud=-20., air=2., stage=dict(viola=VIOLA, oboe=(.12, 1.35, .45), zither=(-.2, .6, .35), gut=(.4, .8, .3)))


def blackspire3(out):
    """The Forty Steps: the same eight bars of stair, again and again, and each time somebody else comes down it."""
    s = Room(.345, size=6, beat=2, sway=.03, slow=(60, 1.2))
    s.scale = scale(2, 4, 5, 7, 9, 10, 0)
    C = lambda t: chords(t, 3)
    G = C('Dm C Bb F Gm Dm A A')
    V1 = tune('d4:4 f4:2 | e4:4 c4:2 | d4:4 bb3:2 | c4:6 | bb3:4 d4:2 | f4:4 d4:2 | e4:4 c#4:2 | e4:6')
    V2 = tune('a4:4 d5:2 | c5:4 g4:2 | f4:2 bb4:2 d5:2 | c5:6 | bb4:4 g4:2 | a4:3 g4 f4:2 | e4:2 a4:2 c#5:2 | a4:6')
    V3 = tune('f5:3 e5 d5:2 | e5:4 c5:2 | d5:3 c5 bb4:2 | a4:6 | g4:2 bb4:2 d5:2 | f5:4 a4:2 | c#5:4 e5:2 | c#5:6')
    stair = dict(who='pizz', vel=.54, lo=33, hi=57, ring=2, shape=[[(0, 0), (2, 1), (4, 2)]])
    torch = dict(who='harp', vel=.44, lo=45, hi=81, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4)], [(0, 0), (1, 2), (2, 4), (3, 5), (4, 4), (5, 3)]])
    boot = (.4, ('mallet', 0, 1), ('mallet', 4, .45), ('boom', 0, .7, 2, 0))
    wall = (('bone', 45, 57), ('tuba', 29, 40))
    b = s.play(0, G, figure=[stair], hits=[(.32, *boot[1:])], bed=(.2, LOWER[1:], .4))
    b = s.play(b, G, ('cello', V1, .88, 0), figure=[stair], hits=[boot], bed=(.26, HIGHER))
    b = s.play(b, G, ('bassoon', V2, .6, -1), figure=[stair, torch], hits=[boot], bed=(.3, LOWER))
    b = s.play(b, G, ('violins', V2, .84, 0), ('cello', V1, .7, 0), figure=[stair, torch], hits=[boot], bed=(.34, NO_CELLO[1:]), bass=(.42, (0,)))
    # the window half way: only air
    b = s.play(b, G, ('oboe', V3, .5, 0), figure=[torch], bed=(.3, LOWER, .2), answer=('clarinet', .4, 55, 67))
    b = s.play(b, G, ('fiddle', V3, .72, 0), ('horn', V1, .52, 0), figure=[stair, torch], hits=[boot], bed=(.38, LOWER), bass=(.46, (0,)))
    b = s.play(b, G, ('violins', V3, .95, 0), ('horn', V2, .58, -1), ('cello', V1, .8, 0), figure=[stair, torch], hits=[(.46, *boot[1:])], bed=(.4, NO_CELLO[1:] + wall), bass=(.5, (0,)))
    b = s.play(b, G, ('clarinet', V2, .54, 0), figure=[stair], hits=[(.3, *boot[1:])], bed=(.3, LOWER, -.4))
    s.ring_out(b, [38, 50, 57, 62, 65, 69], .52)
    s.bed(b, C('Dm Dm'), .26)
    s.sing('cello', b, tune('d3:6'), .5)
    b += 3
    return s, b, s.finish('blackspire-3', b * 6 * s.eighth + 5, out, room=(2.4, .65), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45)))


def hoard3(out):
    """Someone Has Moved the Crown: he counts again. He is very calm. He counts again."""
    s = Room(.225, size=8, beat=2, lilt=(0, .06), slow=(72, .9))
    s.scale = scale(5, 7, 8, 10, 0, 1, 3)
    T, C = lambda t: tune(t, 8), chords
    A = T('f4:2 ab4 f4 c5:4 | db5:2 c5 bb4 ab4:4 | g4:2 bb4 g4 e4:4 | f4:6 -:2 | f4:2 ab4 f4 c5:4 | eb5:2 db5 c5 ab4:4 | bb4:2 g4:2 e4:2 g4:2 | f4:6 -:2')
    B = T('ab4:3 bb4 c5:4 | eb5:3 db5 c5:4 | db5:2 bb4:2 f4:2 bb4:2 | c5:8 | ab4:4 f4:4 | bb4:3 c5 db5:4 | c5:2 bb4:2 g4:2 e4:2 | f4:8')
    M = T('db4:4 f4:4 | ab4:8 | c4:4 eb4:4 | ab4:8 | db5:4 ab4:4 | f4:8 | e4:4 g4:4 | c5:8')
    HA, HB, HM = C('Fm Db C Fm Fm Ab C Fm'), C('Ab Ab Bbm Ab Fm Bbm C Fm'), C('Db Db Ab Ab Db Bbm C C')
    claw = dict(who='pizz', vel=.54, lo=33, hi=60, ring=1.5, shape=[[(0, 0), (2, 2), (4, 1), (6, 2)], [(0, 0), (2, 1), (4, 2), (5, 3), (6, 2)]])
    heap = dict(who='harp', vel=.42, lo=48, hi=84, ring=3, shape=[[(0, 5), (1, 4), (2, 3), (3, 2), (4, 0), (6, 3)], [(0, 0), (1, 2), (2, 3), (3, 4), (5, 5), (7, 3)]])
    coin = dict(who='glock', vel=.28, lo=79, hi=96, ring=3, shape=[[], [(3, 2), (5, 1)], [], [(6, 3), (7, 2)]])
    tail = (.3, ('mallet', 0, .8, 2, 0), ('tap', 2, .5), ('tap', 6, .6), ('rim', 4, .5), ('rim', 7, .4, 2, 1))
    b = s.play(0, C('Fm Db C Fm'), figure=[claw], hits=[tail])
    b = s.play(b, HA, ('bassoon', A, .64, -1), figure=[claw, coin], hits=[tail])
    b = s.play(b, HA, ('clarinet', A, .6, 0), figure=[claw, coin], bed=(.24, LOWER[:2]), hits=[tail], answer=('bassoon', .4, 44, 56))
    b = s.play(b, HB, ('horn', B, .56, -1), figure=[claw, heap], bed=(.32, LOWER), hits=[tail], answer=('clarinet', .42, 56, 68))
    # one eye open
    b = s.play(b, HM, ('cello', M, .9, 0), figure=[{**heap, 'vel': .32}, coin], bed=(.3, HIGHER, .2), hits=[(.2, ('boom', 0, 1, 2, 0))])
    b = s.play(b, HM, ('violins', M, .85, 1), ('horn', M, .46, 0), figure=[heap], bed=(.36, LOWER[:1] + (('trem', 41, 53), ('deep', 31, 31)), .3), bass=(.42, (0,)), hits=[(.28, ('boom', 0, 1, 2, 0), ('roll', 0, .5, 8, 7))])
    b = s.play(b, HA, ('fiddle', A, .7, 0), ('bassoon', A, .52, -1), figure=[claw, coin], bed=(.34, LOWER), bass=(.46, (0, 4)), hits=[(.36, *tail[1:])], answer=('clarinet', .46, 55, 67))
    b = s.play(b, HB, ('violins', B, .92, 0), ('horn', B, .54, -1), figure=[claw, heap], bed=(.4, LOWER + (('tuba', 29, 40),)), bass=(.5, (0, 4)), hits=[(.4, *tail[1:])], answer=('clarinet', .5, 55, 67))
    b = s.play(b, HA, ('clarinet', A, .6, 0), ('viola', A, .75, 0), figure=[claw, coin], bed=(.32, LOWER[1:]), bass=(.44, (0, 4)), hits=[tail])
    # ah. He is lying on it
    b = s.play(b, HA[4:], ('bassoon', A[4:], .54, -1), figure=[{**claw, 'vel': .4}, coin], bed=(.24, LOWER, -.4), hits=[(.2, *tail[1:])])
    s.ring_out(b, [41, 53, 57, 60, 65, 69], .46)
    s.bed(b, C('F F'), .24)
    b += 3
    return s, b, s.finish('hoard-3', b * 8 * s.eighth + 3, out, room=(1.8, .75), loud=-20., air=2., stage=dict(viola=VIOLA))


def sanctum3(out):
    """Seven Drawers, One Key: a lock with seven steps; piano, small bells and patience."""
    s = Room(.225, size=14, beat=14, drift=.006, slow=(38, .8))
    s.scale = scale(3, 5, 7, 8, 10, 0, 2)
    T, C = lambda t: tune(t, 14), chords
    A = T('bb4:4 g4:3 eb4:4 g4:3 | ab4:4 c5:3 bb4:7 | c5:4 eb5:3 d5:4 bb4:3 | g4:7 f4:7 | bb4:4 g4:3 eb4:4 g4:3 | ab4:4 c5:3 eb5:7 | d5:4 bb4:3 c5:4 ab4:3 | g4:7 eb4:7')
    B = T('g5:4 eb5:3 c5:4 eb5:3 | d5:4 f5:3 bb4:7 | c5:4 ab4:3 f4:4 ab4:3 | bb4:7 d5:7')
    M = T('eb4:7 ab4:7 | g4:14 | f4:7 ab4:7 | c5:7 bb4:7')
    HA, HB, HM = C('Eb Ab/Eb Cm/Bb Eb/Bb Eb Ab Bb/Fm Eb'), C('Cm Bb Fm Bb'), C('Ab Eb Fm Ab/Eb')
    lock = dict(who='piano', vel=.4, lo=44, hi=80, ring=3, shape=[[(0, 0), (2, 2), (4, 3), (5, 4), (7, 0), (9, 2), (11, 4), (12, 3)], [(0, 0), (1, 2), (2, 3), (4, 4), (6, 3), (7, 0), (8, 2), (9, 3), (11, 5), (13, 3)]])
    tumbler = dict(who='vibes', vel=.36, lo=58, hi=82, ring=4, shape=[[(2, 2), (6, 3), (9, 1), (13, 4)], [(4, 3), (11, 2)]])
    key_ = dict(who='glock', vel=.32, lo=79, hi=97, ring=5, shape=[[(4, 1), (11, 2)], [], [(0, 2), (7, 1)], [(12, 3)]])
    click = (.2, ('rim', 0, .9), ('rim', 2, .4), ('rim', 4, .6), ('rim', 7, .8), ('rim', 9, .4), ('rim', 11, .6))
    b = s.play(0, C('Eb Bb'), figure=[lock])
    b = s.play(b, HA, ('chime', A, .58, 0), figure=[lock], bed=(.22, LOWER), hits=[click])
    b = s.play(b, HB, ('clarinet', B, .56, 0), figure=[lock, tumbler], bed=(.3, LOWER), hits=[click], answer=('cello', .5, 48, 60))
    b = s.play(b, HA, ('violins', A, .84, 0), figure=[lock, tumbler, key_], bed=(.34, LOWER), bass=(.4, (0, 7)), hits=[click], answer=('clarinet', .44, 56, 68))
    b = s.play(b, HM, ('cello', M, .9, 0), figure=[tumbler, key_], bed=(.32, HIGHER, .2))
    b = s.play(b, HM, ('oboe', M, .5, 1), ('cello', M, .7, 0), figure=[{**lock, 'vel': .32}, key_], bed=(.34, NO_CELLO[1:] + (('bowed', 65, 77),), .2), bass=(.38, (0,)))
    b = s.play(b, HB, ('violins', B, .9, 0), ('clarinet', B, .5, -1), figure=[lock, tumbler], bed=(.38, LOWER), bass=(.44, (0, 7)), hits=[click], answer=('horn', .4, 53, 65))
    b = s.play(b, HA, ('fiddle', A, .64, 0), ('chime', A, .44, 0), figure=[lock, tumbler, key_], bed=(.36, LOWER, -.3), bass=(.42, (0, 7)), hits=[click], answer=('clarinet', .44, 56, 68))
    s.ring_out(b, [39, 51, 58, 63, 67, 75], .7, who='piano', roll=.12)
    s.bed(b, C('Eb'), .24)
    b += 1
    return s, b, s.finish('sanctum-3', b * 14 * s.eighth + 5, out, room=(1.8, .95), loud=-20., air=2., stage=dict(oboe=(.12, 1.45, .45)))


ROOMS = {'skytemple-3': skytemple3, 'sunken-3': sunken3, 'graveyard-3': graveyard3, 'desert-3': desert3, 'blackspire-3': blackspire3, 'hoard-3': hoard3, 'sanctum-3': sanctum3}

if __name__ == '__main__':
    run(ROOMS)
