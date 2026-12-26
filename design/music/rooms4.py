"""rooms4.py <room>-<1|2> <outdir>: the music of the sunken temple, the black tower and the mage's sanctum."""
from rooms import LOWER, STRINGS, Room, run
from tunes import chords, tune

HIGHER = (('violins', 60, 72), ('viola', 55, 66), ('deep', 31, 31))
NO_CELLO = STRINGS[:2] + STRINGS[3:]

# ---------------------------------------------------------------- sunken temple: D flat major
UA = 'ab4:4 f4:2 db4:2 | gb4:3 f4 eb4:4 | f4:2 ab4:2 bb4:4 | ab4:8 | gb4:4 bb4:2 gb4:2 | f4:3 eb4 db4:4 | eb4:2 gb4:2 c4:2 eb4:2 | db4:8'
UB = 'db5:4 ab4:2 f4:2 | bb4:3 ab4 gb4:4 | ab4:4 f4:4 | eb4:8 | f4:4 gb4 ab4:3 | bb4:3 c5 db5:4 | c5:2 bb4:2 ab4:2 eb4:2 | ab4:8'
UHA, UHB = 'Db Ebm Bbm Db Gb Bbm Ab Db', 'Db Gb Db Ab Db Gb Ab Db'


def sunken1(out):
    """The Bell Below the Tide: soft wood rocks like water, a horn calls from another room and comes back late."""
    s = Room(.375, size=8, beat=2, sway=.09, slow=(48, 1.3))
    s.scale = {1, 3, 5, 6, 8, 10, 0}
    T, C = lambda t: tune(t, 8), chords
    tide = dict(who='marimba', vel=.42, lo=49, hi=77, ring=3, shape=[[(0, 0), (1, 1), (2, 2), (3, 3), (4, 4), (5, 3), (6, 2), (7, 1)], [(0, 0), (1, 2), (2, 1), (3, 3), (4, 2), (5, 4), (6, 3), (7, 2)]])
    light = dict(who='vibes', vel=.32, lo=61, hi=85, ring=6, shape=[[(3, 2), (7, 4)], [(5, 3)], [(2, 1), (6, 3)], [(5, 2)]])
    deep = (.3, ('boom', 0, 1, 2, 0), ('gong', 0, .45, 8, 0))
    b = s.play(0, C('Db Gb Bbm Ab'), figure=[tide], bed=(.24, LOWER, .3), hits=[deep])
    b = s.play(b, C(UHA), ('cello', T(UA), .84, -1), figure=[tide], bed=(.26, HIGHER))
    b = s.play(b, C(UHB), ('horn', T(UB), .52, -1), figure=[tide, light], bed=(.32, LOWER), bass=(.38, (0,)), answer=('clarinet', .42, 58, 70), hits=[deep])
    b = s.play(b, C(UHA), ('clarinet', T(UA), .6, 0), figure=[tide, light], bed=(.32, LOWER), bass=(.38, (0,)), answer=('cello', .54, 46, 58))
    # the current turns
    b = s.play(b, C('Bbm Gb Ebm Bbm Gb Db Fm Ab'), ('viola', T('f4:4 db5:4 | bb4:8 | gb4:4 bb4:4 | f4:8 | db5:4 bb4:4 | ab4:8 | c5:4 ab4:4 | eb5:8'), .9, 0), figure=[{**tide, 'vel': .32}, light], bed=(.32, (('violins', 63, 75), ('trem', 44, 56), ('deep', 31, 31)), .2), hits=[deep])
    b = s.play(b, C(UHB), ('violins', T(UB), .86, 0), ('horn', T(UB), .46, -1), figure=[tide, light], bed=(.38, LOWER), bass=(.42, (0, 4)), answer=('clarinet', .44, 57, 69), hits=[deep])
    b = s.play(b, C(UHA), ('cello', T(UA), .9, -1), ('clarinet', T(UA), .42, 0), figure=[tide, light], bed=(.34, HIGHER, -.4), bass=(.4, (0,)), hits=[deep])
    s.play(b, C('Db Gb Ab'), ('horn', T('ab4:4 f4:4 | gb4:4 bb4:4 | eb4:8'), .42, -1), figure=[{**tide, 'vel': .3}], bed=(.24, LOWER, -.3))
    s.ring_out(b + 3, [37, 49, 56, 61, 65, 68], .5, who='marimba', roll=.12)
    s.bed(b + 3, C('Db Db'), .24)
    b += 5
    return s, b, s.finish('sunken-1', b * 8 * s.eighth + 6, out, room=(3., .7), loud=-20., air=1., stage=dict(viola=(-.34, .95, .48)))


UC = 'c5:4 ab4:2 | bb4:3 ab4 g4:2 | ab4:4 f4:2 | eb4:6 | db5:4 ab4:2 | c5:3 bb4 ab4:2 | f4:2 ab4:2 bb4:2 | ab4:6'
UD = 'f4:4 c5:2 | bb4:3 ab4 f4:2 | db4:4 f4:2 | eb4:6 | ab4:4 c5:2 | eb5:3 db5 bb4:2 | g4:4 bb4:2 | c5:6'
UHC, UHD = 'Ab Eb Fm Ab Db Ab Bbm Ab', 'Fm Bbm Db Ab Ab Eb Eb Ab'


def sunken2(out):
    """Light Through Forty Feet: slow vibraphone, long bows, and a great deal of water between the notes."""
    s = Room(.44, size=6, beat=3, sway=.1, slow=(48, 1.4))
    s.scale = {8, 10, 0, 1, 3, 5, 7}
    C = lambda t: chords(t, 3)
    drift = dict(who='vibes', vel=.44, lo=53, hi=82, ring=6, shape=[[(0, 0), (1, 2), (2, 3), (4, 4)], [(0, 1), (2, 3), (3, 5), (5, 4)], [(0, 0), (1, 1), (3, 3), (4, 2)], [(0, 2), (2, 4), (4, 3)]])
    floor = dict(who='harp', vel=.36, lo=41, hi=60, ring=6, shape=[[(0, 0), (3, 2)], [(0, 0), (4, 2)]])
    b = s.play(0, C('Ab Db Fm Eb'), figure=[drift], bed=(.24, LOWER, .3))
    b = s.play(b, C(UHC), ('clarinet', tune(UC), .54, -1), figure=[drift], bed=(.26, LOWER))
    b = s.play(b, C(UHD), ('cello', tune(UD), .84, -1), figure=[drift, floor], bed=(.32, HIGHER), answer=('clarinet', .42, 58, 70))
    b = s.play(b, C(UHC), ('viola', tune(UC), .9, 0), figure=[drift, floor], bed=(.26, (('bowed', 65, 76), ('cello', 45, 56), ('deep', 31, 31))), answer=('horn', .36, 50, 62))
    b = s.play(b, C('Db Ab Bbm Fm Db Eb Fm Eb'), ('horn', tune('f4:4 ab4:2 | eb4:6 | db4:4 f4:2 | c4:6 | db4:4 ab4:2 | g4:4 eb4:2 | f4:4 ab4:2 | bb4:6'), .6, 0), figure=[drift, floor], bed=(.32, LOWER, .2))
    b = s.play(b, C(UHD), ('violins', tune(UD), .78, 0), ('cello', tune(UD), .66, -1), figure=[drift, floor], bed=(.36, NO_CELLO[1:]), bass=(.34, (0,)), answer=('clarinet', .44, 56, 68))
    b = s.play(b, C(UHC), ('clarinet', tune(UC), .5, -1), figure=[{**drift, 'vel': .36}], bed=(.28, LOWER, -.3))
    s.ring_out(b, [44, 56, 60, 63, 68, 75], .5, who='vibes', roll=.16)
    s.bed(b, C('Ab Ab'), .22)
    b += 2
    return s, b, s.finish('sunken-2', b * 6 * s.eighth + 7, out, room=(3.2, .7), loud=-20., air=1., stage=dict(viola=(-.34, .95, .48)))


# ---------------------------------------------------------------- black tower: C with a flat second
BA = 'c4:4 eb4:4 | db4:3 c4 bb3:4 | c4:2 eb4:2 g4:4 | f4:8 | ab4:4 f4:4 | eb4:3 db4 bb3:4 | ab3:4 db4:4 | c4:8'
BB = 'g4:4 c5:4 | bb4:3 ab4 g4:4 | ab4:4 f4:4 | g4:8 | eb4:3 f4 ab4:4 | db5:4 bb4:4 | ab4:2 f4:2 db4:2 f4:2 | g4:8'
BHA, BHB = 'Cm Bbm Cm Fm Fm Eb Db Cm', 'Cm Eb Db Cm Ab Bbm Db Cm'


def blackspire1(out):
    """A Window Facing the Lava: horns low in the wall, a slow drum on the stair; nobody is in a hurry to be feared."""
    s = Room(.35, size=8, beat=2, sway=.05, slow=(56, 1.1))
    s.scale = {0, 1, 3, 5, 7, 8, 10}
    T, C = lambda t: tune(t, 8), chords
    pulse = dict(who='pizz', vel=.5, lo=36, hi=60, ring=2, shape=[[(0, 0), (3, 1), (4, 2), (6, 1)], [(0, 0), (2, 2), (4, 1), (7, 2)]])
    ember = dict(who='harp', vel=.36, lo=48, hi=75, ring=3, shape=[[(1, 1), (2, 2), (3, 3), (5, 4), (6, 3), (7, 2)], [(1, 2), (3, 3), (4, 4), (6, 3)]])
    stair = (.42, ('mallet', 0, 1), ('mallet', 5, .5), ('mallet', 6, .65), ('boom', 0, .8, 2, 0))
    brass = (('bone', 43, 55), ('tuba', 29, 40))
    b = s.play(0, C('Cm Db Cm Bbm'), figure=[pulse], bed=(.28, LOWER, .3), hits=[stair])
    b = s.play(b, C(BHA), ('horn', T(BA), .54, 0), figure=[pulse], bed=(.3, LOWER), hits=[stair])
    b = s.play(b, C(BHB), ('cello', T(BB), .88, 0), figure=[pulse, ember], bed=(.34, HIGHER), bass=(.42, (0, 4)), hits=[stair], answer=('bassoon', .48, 46, 58))
    b = s.play(b, C(BHA), ('bone', T(BA), .56, 0), ('viola', T(BA), .6, 1), figure=[pulse, ember], bed=(.36, LOWER), bass=(.44, (0, 4)), hits=[stair], answer=('horn', .42, 53, 65))
    # high up, only air
    b = s.play(b, C('Ab Eb Fm Cm Db Ab Bbm G'), ('fiddle', T('c5:4 eb5:4 | bb4:8 | ab4:4 c5:4 | g4:8 | f4:4 ab4:4 | c5:3 bb4 ab4:4 | db5:4 bb4:4 | d5:8'), .56, 0), figure=[ember], bed=(.34, LOWER + (('trem', 48, 60),), .2), hits=[(.26, ('boom', 0, 1, 2, 0))])
    b = s.play(b, C(BHB), ('horn', T(BB), .6, 0), ('violins', T(BB), .64, 0), figure=[pulse, ember], bed=(.4, LOWER + brass[:1]), bass=(.5, (0, 4)), hits=[(.5, *stair[1:])], answer=('clarinet', .5, 56, 68))
    b = s.play(b, C(BHA), ('horn', T(BA), .64, 0), ('cello', T(BA), .8, 0), ('violins', T(BA), .54, 1), figure=[pulse, ember], bed=(.42, NO_CELLO[1:] + brass), bass=(.52, (0, 4)), hits=[(.5, *stair[1:])])
    b = s.play(b, C('Cm Bbm Cm Fm Fm Eb Db Cm'), ('bassoon', T(BA), .58, 0), figure=[pulse], bed=(.3, LOWER, -.4), hits=[(.32, *stair[1:])])
    s.ring_out(b, [36, 48, 55, 60, 63, 67], .56)
    s.bed(b, C('Cm Cm'), .24)
    b += 2
    return s, b, s.finish('blackspire-1', b * 8 * s.eighth + 5, out, room=(2.4, .65), loud=-20., air=2.)


BC = 'd4:4 bb3:2 | c4:3 bb3 ab3:2 | eb4:4 c4:2 | d4:6 | bb3:4 eb4:2 | g4:3 f4 eb4:2 | ab3:2 c4:2 eb4:2 | d4:6'
BD = 'g4:4 d4:2 | f4:3 eb4 c4:2 | eb4:4 ab4:2 | g4:6 | bb4:4 g4:2 | ab4:3 g4 f4:2 | eb4:2 c4:2 ab3:2 | d4:6'
BHC, BHD = 'Gm Fm Ab Gm Eb Cm Ab Gm', 'Gm Cm Ab Eb Eb Fm Ab Gm'


def blackspire2(out):
    """The Guard Who Hums: one low reed on the night watch, strings in the stone."""
    s = Room(.43, size=6, beat=2, sway=.08, slow=(48, 1.3))
    s.scale = {7, 8, 10, 0, 2, 3, 5}
    C = lambda t: chords(t, 3)
    watch = dict(who='harp', vel=.42, lo=43, hi=70, ring=4, shape=[[(0, 0), (1, 2), (2, 3), (4, 2)], [(0, 0), (2, 1), (3, 3), (5, 2)], [(0, 0), (1, 1), (3, 2), (4, 3)]])
    step = (.32, ('mallet', 0, 1, 2, 0), ('mallet', 4, .5, 4, 3), ('boom', 0, .7, 4, 0))
    b = s.play(0, C('Gm Ab Fm Gm'), figure=[watch], bed=(.24, LOWER, .3), hits=[step])
    b = s.play(b, C(BHC), ('bassoon', tune(BC), .62, 0), figure=[watch], bed=(.24, LOWER), hits=[step])
    b = s.play(b, C(BHD), ('viola', tune(BD), .9, 0), figure=[watch], bed=(.32, (('violins', 60, 72), ('cello', 43, 54), ('deep', 31, 31))), hits=[step], answer=('bassoon', .32, 46, 58))
    b = s.play(b, C(BHC), ('cello', tune(BC), .86, 0), figure=[watch], bed=(.32, HIGHER), bass=(.38, (0,)), hits=[step], answer=('clarinet', .44, 57, 69))
    b = s.play(b, C('Eb Bb Cm Gm Ab Eb Fm D'), ('violins', tune('g4:4 bb4:2 | d5:6 | eb5:4 c5:2 | bb4:6 | c5:4 ab4:2 | g4:4 bb4:2 | ab4:4 f4:2 | a4:6'), .81, 0), figure=[watch], bed=(.36, LOWER, .2), bass=(.38, (0,)), answer=('horn', .4, 50, 62))
    b = s.play(b, C(BHD), ('horn', tune(BD), .5, 0), ('cello', tune(BD), .6, 0), figure=[watch], bed=(.38, NO_CELLO), bass=(.4, (0,)), hits=[step], answer=('clarinet', .44, 56, 68))
    b = s.play(b, C(BHC), ('bassoon', tune(BC), .56, 0), figure=[watch], bed=(.28, LOWER, -.3), hits=[(.22, *step[1:])])
    s.ring_out(b, [43, 50, 55, 58, 62, 67], .5)
    s.bed(b, C('Gm Gm'), .22)
    b += 2
    return s, b, s.finish('blackspire-2', b * 6 * s.eighth + 5, out, room=(2.5, .65), loud=-20., air=2., stage=dict(viola=(-.34, .95, .48)))


# ---------------------------------------------------------------- sanctum: C with a sharp fourth
NA = 'g4:4 b4:2 | d5:3 c5 b4:2 | a4:4 f#4:2 | e4:6 | g4:2 c5:2 e5:2 | f#5:3 e5 d5:2 | b4:2 a4:2 g4:2 | a4:6'
NB = 'e5:4 b4:2 | c5:3 b4 a4:2 | f#4:4 a4:2 | b4:6 | e5:4 c5:2 | d5:3 e5 f#5:2 | d5:2 b4:2 g4:2 | e4:6'
NHA, NHB = 'Em G D C C D Em D', 'Em Am D G C D G C'


def sanctum1(out):
    """The Orrery: small bells keep different hours and agree once every four bars."""
    s = Room(.33, size=6, beat=2, drift=.007, slow=(76, 1.1))
    s.scale = {0, 2, 4, 6, 7, 9, 11}
    C = lambda t: chords(t, 3)
    orbit = dict(who='piano', vel=.4, lo=48, hi=84, ring=3, shape=[[(0, 0), (1, 2), (2, 4), (3, 3), (4, 5), (5, 4)], [(0, 0), (1, 3), (2, 2), (3, 4), (4, 3), (5, 5)], [(0, 0), (1, 2), (2, 3), (3, 5), (4, 4), (5, 3)]])
    moon = dict(who='glock', vel=.34, lo=79, hi=96, ring=5, shape=[[(0, 1)], [(3, 2)], [(1, 0), (5, 2)], [(2, 1)], [(4, 3)]])
    planet = dict(who='vibes', vel=.34, lo=55, hi=79, ring=5, shape=[[(0, 1), (4, 3)], [(2, 2)], [(0, 3), (3, 1)]])
    b = s.play(0, C('C D Em D'), figure=[orbit])
    b = s.play(b, C(NHA), ('chime', tune(NA), .58, 0), figure=[orbit], bed=(.22, LOWER))
    b = s.play(b, C(NHB), ('clarinet', tune(NB), .56, 0), figure=[orbit, moon], bed=(.28, LOWER), answer=('chime', .32, 60, 72))
    b = s.play(b, C(NHA), ('violins', tune(NA), .84, 0), figure=[orbit, planet], bed=(.32, LOWER), bass=(.36, (0,)), answer=('clarinet', .44, 57, 69))
    # one of them stops, and is wound again
    b = s.play(b, C('Am Em C G Am Bm C D'), ('cello', tune('e4:4 c4:2 | b3:6 | g4:4 e4:2 | d4:6 | c4:4 e4:2 | f#4:4 d4:2 | e4:4 g4:2 | a4:6'), .86, 0), figure=[planet, moon], bed=(.32, HIGHER, .2))
    b = s.play(b, C('Am Em C G Am Bm C D'), ('flute', tune('c5:4 a4:2 | b4:3 a4 g4:2 | e5:4 g4:2 | d5:6 | c5:3 d5 e5:2 | f#5:4 d5:2 | e5:4 c5:2 | d5:6'), .56, 0), figure=[{**orbit, 'vel': .34}, planet], bed=(.34, LOWER), bass=(.36, (0,)), answer=('horn', .36, 52, 64))
    b = s.play(b, C(NHB), ('violins', tune(NB), .92, 0), ('chime', tune(NB), .42, 0), figure=[orbit, moon], bed=(.36, LOWER), bass=(.42, (0,)), answer=('clarinet', .46, 57, 69))
    b = s.play(b, C(NHA), ('fiddle', tune(NA), .6, 0), ('cello', tune(NA), .62, -1), figure=[orbit, planet, moon], bed=(.38, NO_CELLO), bass=(.42, (0,)), answer=('clarinet', .44, 57, 69))
    b = s.play(b, C(NHB), ('violins', tune(NB), .84, 0), ('flute', tune(NB), .42, 0), figure=[orbit, planet], bed=(.36, LOWER, -.3), bass=(.4, (0,)), answer=('horn', .36, 52, 64))
    s.play(b, C('Em Am D C'), ('chime', tune('g4:4 b4:2 | c5:3 b4 a4:2 | f#4:6 | e4:6'), .44, 0), figure=[{**orbit, 'vel': .28}], bed=(.22, LOWER, -.3))
    s.ring_out(b + 4, [48, 55, 64, 67, 71, 76], .55, who='piano', roll=.14)
    s.bed(b + 4, C('C C'), .22)
    b += 6
    return s, b, s.finish('sanctum-1', b * 6 * s.eighth + 6, out, room=(1.9, .95), loud=-20., air=2., stage=dict(flute=(.3, 1.05, .45)))


NC = 'd5:4 a4:2 c5:4 | b4:3 a4 g4:6 | a4:4 e4:2 g4:4 | f4:10 | e4:4 g4:2 c5:4 | d5:3 c5 a4:6 | b4:2 g4:2 d4:2 g4:4 | a4:10'
ND = 'f4:4 a4:2 c5:4 | d5:3 c5 b4:6 | c5:4 a4:2 e4:4 | g4:10 | f4:4 c5:2 a4:4 | g4:3 a4 b4:6 | d5:2 c5:2 a4:2 f4:4 | a4:10'
NHC, NHD = 'Dm G Am Dm C Dm G Am', 'F G Am C F G Dm Am'


def sanctum2(out):
    """Ink Drying: rubbed glass and a few piano notes, in five, so that it never quite sits down."""
    s = Room(.345, size=10, beat=2, sway=.07, slow=(34, 1.3))
    s.scale = {2, 4, 5, 7, 9, 11, 0}
    T, C = lambda t: tune(t, 10), lambda t: chords(t, 1)
    ink = dict(who='piano', vel=.38, lo=45, hi=79, ring=5, shape=[[(0, 0), (1, 2), (3, 3), (4, 4), (6, 2), (8, 5)], [(0, 0), (2, 2), (3, 4), (6, 3), (7, 5)], [(0, 0), (1, 1), (2, 3), (5, 4), (6, 2), (9, 3)]])
    shelf = dict(who='vibes', vel=.32, lo=55, hi=79, ring=6, shape=[[(2, 1), (6, 3)], [(4, 2), (9, 3)], [(6, 2)]])
    glass = (('glass', 76, 84),)
    b = s.play(0, C('Dm C G Am'), figure=[ink], bed=(.22, glass + LOWER[1:]))
    b = s.play(b, C(NHC), ('chime', T(NC), .5, 0), figure=[ink], bed=(.24, LOWER))
    b = s.play(b, C(NHD), ('cello', T(ND), .84, -1), figure=[ink, shelf], bed=(.3, glass + HIGHER), answer=('clarinet', .4, 57, 69))
    b = s.play(b, C(NHC), ('clarinet', T(NC), .56, 0), figure=[ink, shelf], bed=(.3, LOWER + (('bowed', 65, 77),)), bass=(.34, (0,)), answer=('cello', .48, 47, 59))
    b = s.play(b, C(NHD), ('violins', T(ND), .78, 0), ('cello', T(ND), .6, -1), figure=[ink, shelf], bed=(.34, glass + NO_CELLO[1:]), bass=(.36, (0,)), answer=('clarinet', .42, 57, 69))
    s.play(b, C('Dm G Am Dm'), ('chime', T('d5:4 a4:2 c5:4 | b4:3 a4 g4:6 | a4:4 e4:6 | d4:10'), .42, 0), figure=[{**ink, 'vel': .3}], bed=(.24, LOWER, -.3))
    s.ring_out(b + 4, [38, 50, 57, 62, 65, 69], .5, who='piano', roll=.16)
    s.bed(b + 4, C('Dm Dm'), .2)
    b += 6
    return s, b, s.finish('sanctum-2', b * 10 * s.eighth + 5, out, room=(2., .95), loud=-20., air=2.)


ROOMS = {'sunken-1': sunken1, 'sunken-2': sunken2, 'blackspire-1': blackspire1, 'blackspire-2': blackspire2,
         'sanctum-1': sanctum1, 'sanctum-2': sanctum2}

if __name__ == '__main__':
    run(ROOMS)
