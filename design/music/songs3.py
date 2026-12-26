"""songs3.py <song> <outdir>: the last four songs of the tavern's bard, composed for XMage Prism."""
from rooms import LOWER, run
from songs import ending, key
from songs2 import Tavern
from tunes import chords, tune

HIGH = (('viola', 55, 66), ('deep', 31, 31))


# ---------------------------------------------------------------- in five, sly: "The Widow's Dice"
DA = 'd4:3 g4:3 bb4:2 a4:2 | a4:3 f#4:3 d4:4 | eb4:3 g4:3 c5:2 bb4:2 | a4:3 d5:3 f#4:4 | d5:3 c5:3 bb4:2 a4:2 | bb4:3 g4:3 eb4:4 | c5:2 bb4 a4:2 g4 f#4:2 a4:2 | g4:10'
DB = 'g5:3 f5:3 d5:4 | eb5:3 g5:3 bb4:4 | c5:3 eb5:3 g5:2 f5:2 | d5:10 | bb4:3 d5:3 f5:4 | eb5:3 c5:3 g4:4 | c5:2 d5 c5:2 a4 f#4:2 a4:2 | g4:10'
DC = 'g4:6 bb4:4 | f4:10 | eb4:6 g4:4 | d4:10 | c5:6 eb5:4 | d5:6 bb4:4 | c5:6 a4:4 | f#4:6 a4:4'
DHA, DHB, DHC = 'Gm D Cm D Gm Eb D Gm', 'Gm Eb Cm Gm Bb Cm D Gm', 'Eb Bb Cm Gm Cm Gm Am D'


def dice(out):
    """The Widow's Dice: five uneven steps, a clarinet with a straight face, and nobody sees her other hand."""
    s = Tavern(.2, size=10, beat=10, drift=.008, slow=(63, .6))
    s.scale = {7, 9, 10, 0, 2, 3, 5}
    T, C = lambda t: tune(t, 10), lambda t: chords(t, 1)
    limp = ((0, 'b', 1.1), (3, 's', .9), (6, 'f', .85), (8, 's', .8))
    dice_ = (.46, ('frame', 0, 1), ('tap', 3, .8), ('frame', 6, .6), ('tap', 8, .7), ('rim', 1, .4), ('rim', 2, .5), ('rim', 4, .4), ('rim', 5, .5), ('rim', 7, .5), ('rim', 9, .5))
    creep = dict(who='pizz', vel=.5, lo=43, hi=64, ring=2, shape=[[(0, 0), (3, 2), (6, 1), (8, 2)], [(0, 0), (3, 1), (5, 2), (6, 3), (8, 1)]])
    spin = dict(who='harp', vel=.42, lo=50, hi=82, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (5, 3), (6, 5), (7, 4), (8, 3), (9, 2)]])
    s.broken(0, C('Gm D Gm D'), **creep)
    b = s.dance(2, C('Gm D'), vel=.42, pattern=limp, hits=[(.34, *dice_[1:])])
    b = s.dance(b, C(DHA), ('clarinet', T(DA), .62, 0, .12), vel=.44, pattern=limp, hits=[dice_], figure=[creep])
    b = s.dance(b, C(DHA), ('lead', T(DA), .84, 0, .1), ('clarinet', T(DA), .42, 0, 0), vel=.46, pattern=limp, bass=(.5, (0, 6)), hits=[dice_], figure=[creep], pad=(.26, HIGH[:1]))
    b = s.dance(b, C(DHB), ('fiddle', T(DB), .68, 0, .15), vel=.48, pattern=limp, second=('clarinet', .44), bass=(.54, (0, 6)), hits=[dice_], figure=[spin], pad=(.34, LOWER))
    # she looks up
    s.sing('cello', b, T(DC), .9)
    b = s.dance(b, C(DHC), vel=.3, pattern=((0, 'b', 1), (6, 's', .7)), figure=[spin], pad=(.34, HIGH, .3), bass=(.42, (0,)), hits=[(.2, ('frame', 0, 1), ('rim', 6, .7), ('rim', 8, .7))])
    b = s.dance(b, C(DHA), ('bassoon', T(DA), .62, 0, .1), ('viola', T(DA), .8, 0, 0), vel=.46, pattern=limp, bass=(.52, (0, 6)), hits=[dice_], figure=[creep])
    b = s.dance(b, C(DHB), ('fiddle', T(DB), .76, 0, .2), ('clarinet', T(DB), .56, -1, 0), vel=.52, pattern=limp, bass=(.6, (0, 6)), hits=[dice_, (.34, ('tamb', 3, 1), ('tamb', 8, .7))], figure=[spin], pad=(.42, LOWER), gut=.5)
    b = s.dance(b, C(DHA), ('fiddle', T(DA), .82, 1, .2), ('lead', T(DA), .8, 0, 0), ('clarinet', T(DA), .6, 0, 0), vel=.56, pattern=limp, bass=(.64, (0, 6)), hits=[(.54, *dice_[1:]), (.4, ('tamb', 3, 1), ('tamb', 8, .7), ('clap', 3, .4))], figure=[creep], pad=(.44, LOWER), gut=.5)
    s.dance(b, C('Gm D'), ('clarinet', T('d4:3 g4:3 bb4:2 a4:2 | a4:3 f#4:3 d4:4'), .5, 0, 0), vel=.36, pattern=limp, hits=[(.3, *dice_[1:])])
    s.hits(b + 2, 1, .5, ('rim', 0, 1), ('rim', 1.5, .8), ('rim', 2.5, .6), ('rim', 3, .4))
    ending(s, b + 2, [43, 55, 62, 67, 70, 74], .5, roll=.05)
    b += 4
    return s, b, s.finish('dice', b * 10 * s.eighth + 3, out, room=(1.15, .95), loud=-18., air=2.5, stage=dict(lute=(-.38, .9, .24), viola=(-.34, .8, .48)))


# ---------------------------------------------------------------- a lullaby: "Put the Fire to Bed"
FA = 'g4:3 ab4 bb4:4 | eb5:3 d5 bb4:4 | c5:2 ab4:2 f4:2 ab4:2 | g4:8 | g4:3 ab4 bb4:4 | eb5:3 f5 g5:4 | f5:2 d5:2 c5:2 d5:2 | eb5:8'
FB = 'bb4:2 c5:2 bb4:2 g4:2 | ab4:3 g4 f4:4 | g4:2 bb4:2 g4:2 eb4:2 | f4:8 | c5:3 d5 eb5:4 | d5:3 c5 bb4:4 | ab4:2 c5:2 bb4:2 f4:2 | g4:8'
FHA, FHB = 'Eb Eb Fm Eb Eb Cm Bb Eb', 'Eb Fm Eb Bb Ab Gm Fm/Bb Eb'


def fire(out):
    """Put the Fire to Bed: the last song of the night; chairs are on the tables and he plays for whoever is left."""
    s = Tavern(.35, size=8, beat=2, sway=.07, slow=(46, 1.3))
    s.scale = key(3)
    T, C = lambda t: tune(t, 8), chords
    rock = dict(who='harp', vel=.5, lo=39, hi=80, ring=5, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 4)], [(0, 0), (1, 2), (2, 4), (3, 3), (4, 5), (6, 4), (7, 3)]])
    ease = ((0, 'b', 1), (3, 's', .6), (4, 'f', .7), (6, 's', .6))
    b = s.dance(0, C('Eb Cm Ab Bb'), vel=.34, pattern=ease, figure=[rock])
    s.sing('tenor', b, T(FA), .74)
    b = s.dance(b, C(FHA), vel=.34, pattern=ease, figure=[rock], pad=(.22, LOWER[:2], .3))
    s.sing('fiddle', b, T(FB), .6)
    s.answer('clarinet', b, C(FHB), T(FB), .4, 55, 67)
    b = s.dance(b, C(FHB), vel=.38, pattern=ease, figure=[rock], pad=(.32, LOWER), bass=(.42, (0,)))
    s.sing('cello', b, T(FA), .9, up=-12)
    s.answer('flute', b, C(FHA), T(FA), .44, 67, 79)
    b = s.dance(b, C(FHA), vel=.4, pattern=ease, figure=[rock], pad=(.34, HIGH), bass=(.46, (0, 4)))
    s.sing('lead', b, T(FB), .8)
    s.sing('viola', b, T('g4:8 | c4:4 ab3:4 | bb3:4 g3:4 | d4:4 bb3:4 | eb4:4 c4:4 | bb3:4 d4:4 | c4:4 d4:4 | eb4:8'), .7, up=0)
    b = s.dance(b, C(FHB), vel=.28, pattern=ease, figure=[rock], pad=(.26, (('cello', 45, 56), ('deep', 31, 31))))
    s.sing('fiddle', b, T(FA), .8)
    s.sing('cello', b, T(FA), .8, up=-12)
    s.sing('tenor', b, T('eb4:8 | g4:4 eb4:4 | f4:8 | eb4:4 bb4:4 | eb4:8 | g4:4 c5:4 | bb4:4 f4:4 | g4:8'), .5)
    b = s.dance(b, C(FHA), vel=.46, pattern=ease, figure=[{**rock, 'vel': .56}], pad=(.44, HIGH), bass=(.54, (0, 4)))
    s.sing('tenor', b, T('bb4:2 c5:2 bb4:2 g4:2 | ab4:3 g4 f4:4 | ab4:2 c5:2 bb4:2 f4:2 | eb4:8'), .56)
    s.dance(b, C('Eb Fm Fm/Bb'), vel=.28, pattern=ease, figure=[{**rock, 'vel': .4}], pad=(.24, LOWER, -.3))
    s.bed(b + 3, C('Eb'), .24)
    ending(s, b + 3, [39, 51, 58, 63, 67, 75], .46, roll=.1)
    b += 5
    return s, b, s.finish('fire', b * 8 * s.eighth + 3, out, room=(1.7, .9), loud=-18., air=3., stage=dict(lute=(-.38, .9, .24), viola=(-.34, .8, .48)))


# ---------------------------------------------------------------- the lute shows off: "Ten Fingers and a Thumb"
TA = '''e4 b4 g4 b4 e5 d5 b4 g4 | c4 g4 e4 g4 c5 b4 g4 e4 | d4 a4 f#4 a4 d5 c5 a4 f#4 | b3 f#4 d4 f#4 b4:4 |
        e4 b4 g4 b4 e5 f#5 g5 e5 | c5 e5 a5 e5 c5 a4 e4 a4 | b4 d#5 f#5 d#5 b4 a4 f#4 d#4 | e4:2 g4 b4 e5:4'''
TB = '''g5:2 d5 b4 g4 b4 d5:2 | f#5:2 d5 a4 f#4 a4 d5:2 | e5:2 c5 g4 e4 g4 c5:2 | b4 d5 g5 d5 b4:4 |
        a4 c5 e5 a5 g5 e5 c5 a4 | b4 e5 g5 b5 a5 g5 e5 b4 | c5 b4 a4 g4 f#4 a4 d#4 f#4 | e4:6 -:2'''
TC = 'g4:4 e4:4 | c5:4 e5:4 | a4:4 f#4:4 | b4:8 | c5:4 a4:4 | g4:4 b4:4 | a4:4 c5:4 | b4:8'
THA, THB, THC = 'Em C D Bm Em Am B Em', 'G D C G Am Em Am/B Em', 'C Am D G Am Em Am B'


def fingers(out):
    """Ten Fingers and a Thumb: the lute shows off, the band is allowed to be impressed."""
    s = Tavern(.186, size=8, beat=2, lilt=(0, .04), sway=.02, slow=(76, .7))
    s.scale = key(7)
    T, C = lambda t: tune(t, 8), chords
    ground = ((0, 'b', 1.1), (4, 'f', .8), (6, 's', .6))
    skip = (.44, ('frame', 0, 1), ('tap', 3, .6), ('frame', 4, .5), ('tap', 6, .8), ('tap', 7, .4, 2, 1), ('rim', 2, .4), ('rim', 5, .4))
    run_ = dict(who='harp', vel=.44, lo=47, hi=79, ring=3, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 2)]])
    s.melody('lead', 0, T(TA)[:4], .7)
    s.melody('lead', 4, T(TA), .8)
    s.hand(4, C(THA), .34, ((0, 'b', 1), (4, 'f', .7)))
    b = 12
    b = s.dance(b, C(THB), ('lead', T(TB), .88, 0, 0), vel=.42, pattern=ground, bass=(.48, (0, 4)), hits=[skip], pad=(.24, HIGH[:1]))
    b = s.dance(b, C(THA), ('lead', T(TA), .88, 0, 0), ('bow', T(TA), .4, 0, 0), vel=.44, pattern=ground, bass=(.52, (0, 4)), hits=[skip], pad=(.32, LOWER))
    # they join hands under him: a slow tune, the lute keeps running
    s.sing('cello', b, T(TC), .95)
    b = s.dance(b, C(THC), vel=.3, pattern=ground, figure=[{**run_, 'who': 'lute', 'vel': .6, 'lo': 52}], bass=(.44, (0,)), pad=(.32, HIGH), hits=[(.26, ('frame', 0, 1), ('tap', 6, .6))])
    s.sing('fiddle', b, T(TC), .74)
    s.sing('cello', b, T('e4:8 | a3:4 c4:4 | d4:4 a3:4 | g3:8 | e4:4 c4:4 | b3:4 g3:4 | c4:4 a3:4 | d#4:8'), .8)
    b = s.dance(b, C(THC), vel=.34, pattern=ground, figure=[{**run_, 'who': 'lute', 'vel': .6, 'lo': 52}, run_], bass=(.52, (0, 4)), pad=(.38, HIGH, .3), hits=[(.36, *skip[1:])])
    b = s.dance(b, C(THB), ('lead', T(TB), .92, 0, 0), ('recorder', T(TB), .5, 0, 0), vel=.46, pattern=ground, bass=(.56, (0, 4)), hits=[skip], pad=(.34, LOWER), gut=.4)
    b = s.dance(b, C(THA), ('lead', T(TA), .95, 0, 0), ('fiddle', T(TA), .5, 0, 0), vel=.48, pattern=ground, bass=(.6, (0, 4)), hits=[(.5, *skip[1:]), (.3, ('tamb', 2, .7), ('tamb', 6, 1))], pad=(.4, LOWER), gut=.4)
    s.sing('fiddle', b, T('d5:8 | a4:4 d5:4 | c5:4 e5:4 | d5:8 | e5:4 c5:4 | g4:4 b4:4 | a4:4 f#4:4 | g4:8'), .66)
    b = s.dance(b, C(THB), ('lead', T(TB), 1., 0, 0), ('recorder', T(TB), .56, 0, 0), vel=.5, pattern=ground, figure=[run_], bass=(.62, (0, 4)), hits=[(.54, *skip[1:]), (.36, ('tamb', 2, .7), ('tamb', 6, 1), ('drum', 0, .8))], pad=(.44, LOWER), gut=.4)
    s.melody('lead', b, T('e4 b4 g4 b4 e5 f#5 g5 e5 | c5 e5 a5 e5 c5 a4 e4 a4 | b4 d#5 f#5 d#5 b4 a4 f#4 d#4'), .84)
    s.hand(b, C('Em Am B'), .34, ((0, 'b', 1),))
    s.strum('lead', (b + 3) * 8, [52, 59, 64, 67, 71, 76], .76, long=12, roll=.03)
    ending(s, b + 3, [40, 52, 59, 64, 67, 76], .44, roll=.05)
    b += 5
    return s, b, s.finish('fingers', b * 8 * s.eighth + 3, out, room=(1.2, 1.), loud=-18., air=2.5, stage=dict(lute=(-.3, .9, .24), lead=(-.05, .85, .3)))


# ---------------------------------------------------------------- a march: "The King Who Lost His Hat"
HA = '''f4:2 bb4:2 bb4 c5 d5:2 | c5:2 a4:2 f4:4 | g4:2 bb4:2 eb5:2 d5 c5 | d5:3 c5 bb4:4 |
        f4:2 bb4:2 bb4 c5 d5:2 | eb5:2 g5:2 eb5:2 c5:2 | d5 c5 bb4:2 c5:2 a4:2 | bb4:4 -:4'''
HB = '''d5:3 eb5 f5:2 d5:2 | c5:3 d5 eb5:2 c5:2 | a4 bb4 c5 d5 eb5:2 a4:2 | bb4 d5 f5:2 d5:4 |
        g5:2 f5 eb5 d5:2 g4:2 | c5:2 eb5:2 g4:4 | a4:2 c5:2 f5:2 eb5 c5 | d5:4 bb4:4'''
HC = 'g4:4 bb4:4 | ab4:4 f4:4 | g4:4 eb4:4 | f4:8 | g4:4 bb4:4 | c5:4 eb5:4 | d5:4 bb4:4 | eb5:8'
HHA, HHB, HHC = 'Bb F Eb Bb Bb Cm Bb/F Bb', 'Bb Cm F Bb Gm Cm F Bb', 'Eb Fm Cm Bb Eb Ab Bb Eb'


def hat(out):
    """The King Who Lost His Hat: a very grand march for a very small matter; in the middle everybody is sorry for the hat."""
    s = Tavern(.212, size=8, beat=2, drift=.007, slow=(72, .7))
    s.scale = key(10)
    T, C = lambda t: tune(t, 8), chords
    oom = ((0, 'b', 1.1), (2, 's', .9), (4, 'f', .95), (6, 's', .9), (7, 's', .4))
    parade = (.5, ('drum', 0, .8), ('frame', 0, .7), ('tap', 2, .7), ('drum', 4, .5), ('tap', 6, .8), ('tap', 7, .6), ('rim', 0, .5), ('rim', 1, .3), ('rim', 2, .6), ('rim', 4, .5), ('rim', 5, .3), ('rim', 6, .6), ('rim', 7, .4))
    soft = dict(who='harp', vel=.46, lo=43, hi=80, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (3, 4), (4, 5), (5, 4), (6, 3), (7, 2)]])
    s.hits(0, 4, .85, *parade[1:], rise=-.3)
    s.melody('horn', 2, T('f3:3 f3 bb3:4 | f3:2 a3:2 c4:4'), .6)
    b = s.dance(2, C('Bb F'), vel=.4, pattern=oom)
    b = s.dance(b, C(HHA), ('bassoon', T(HA), .68, -1, .1), vel=.44, pattern=oom, hits=[parade])
    b = s.dance(b, C(HHA), ('horn', T(HA), .66, -1, 0), ('recorder', T(HA), .5, 0, .2), vel=.46, pattern=oom, bass=(.54, (0, 4)), hits=[parade], pad=(.3, HIGH[:1]))
    b = s.dance(b, C(HHB), ('fiddle', T(HB), .7, 0, .25), vel=.48, pattern=oom, second=('clarinet', .5), bass=(.56, (0, 4)), hits=[parade], pad=(.34, LOWER), gut=.5)
    # a moment of silence for the hat
    s.sing('cello', b, T(HC), .92)
    b = s.dance(b, C(HHC), vel=.3, pattern=((0, 'b', 1), (4, 's', .7)), figure=[soft], pad=(.34, HIGH), bass=(.44, (0,)), hits=[(.22, ('drum', 0, 1, 2, 0))])
    s.sing('fiddle', b, T(HC), .72)
    s.sing('horn', b, T('eb4:8 | f4:4 c4:4 | eb4:4 g3:4 | d4:8 | bb3:4 g3:4 | eb4:4 c4:4 | f4:4 d4:4 | bb3:8'), .5)
    b = s.dance(b, C(HHC), vel=.36, pattern=((0, 'b', 1), (4, 's', .7), (6, 's', .5)), figure=[soft], pad=(.4, LOWER, .3), bass=(.52, (0, 4)), hits=[(.34, ('drum', 0, 1), ('tap', 4, .5), ('tap', 6, .6), ('tap', 7, .5))])
    b = s.dance(b, C(HHA), ('lead', T(HA), .86, 0, .1), ('bassoon', T(HA), .56, -1, 0), vel=.48, pattern=oom, bass=(.56, (0, 4)), hits=[parade])
    b = s.dance(b, C(HHB), ('fiddle', T(HB), .8, 0, .25), ('recorder', T(HB), .5, 0, .2), vel=.52, pattern=oom, second=('horn', .5, -12), bass=(.62, (0, 4)), hits=[(.56, *parade[1:]), (.4, ('tamb', 2, .8), ('tamb', 6, 1))], pad=(.42, LOWER), gut=.5)
    b = s.dance(b, C(HHA), ('fiddle', T(HA), .84, 1, .2), ('horn', T(HA), .7, -1, 0), ('clarinet', T(HA), .56, 0, 0), vel=.56, pattern=oom, bass=(.66, (0, 4)), hits=[(.6, *parade[1:]), (.42, ('tamb', 2, .8), ('tamb', 6, 1), ('clap', 6, .4))], pad=(.46, LOWER), gut=.5)
    s.dance(b, C('Bb/F'), ('bassoon', T('d5 c5 bb4:2 c5:2 a4:2'), .56, -1, 0), vel=.34, pattern=oom, hits=[(.32, *parade[1:])])
    for who, m, v in (('horn', 58, .5), ('bassoon', 46, .56), ('viola', 65, .7)):
        s.add(who, (b + 1) * 8, m, 5, v)
    s.hits(b + 1, 1, .5, ('drum', 0, 1), ('frame', 0, .8))
    ending(s, b + 1, [46, 53, 58, 62, 65, 70], .56, roll=.03)
    b += 3
    return s, b, s.finish('hat', b * 8 * s.eighth + 3, out, room=(1.3, .95), loud=-18., air=2., stage=dict(lute=(-.38, .9, .24)))


ROOMS = SONGS = dict(dice=dice, fire=fire, fingers=fingers, hat=hat)

if __name__ == '__main__':
    run(SONGS)
