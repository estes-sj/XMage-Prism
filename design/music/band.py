"""The band: plays notes on recorded instruments, sets them on a stage in a wooden hall, and evens the level.

Needs raw/ (fetch.py) and index.json (index.py) in /m, or in every folder that MUSIC names ("/m:/more")."""
import collections, json, os
import numpy as np
from index import load

SR = 44100
rng = np.random.default_rng(7)
INDEX, HOME = {}, {}
for _base in os.environ.get('MUSIC', '/m').split(':'):
    for _p, _r in json.load(open(_base + '/index.json')).items():
        INDEX[_p], HOME[_p] = _r, _base + '/raw/'
_cache = {}


def _sound(path):
    if path not in _cache:
        a, sr = load(HOME[path] + path)
        x = a.mean(1)
        r = INDEX[path]
        _cache[path] = (x[max(0, int((r['on'] - .004) * sr)):], sr)
    return _cache[path]


class Voice:
    """One instrument. `skip` starts inside the recording, past a slow bow or breath; `level` evens its notes."""

    def __init__(self, folder, soft=(), loud=(), skip=0., attack=.003, release=.12, pick=''):
        self.skip, self.attack, self.release = skip, attack, release
        self.notes = {0: collections.defaultdict(list), 1: collections.defaultdict(list)}
        for p, r in INDEX.items():
            name = os.path.basename(p)
            # a recording that was heard as another octave or badly off pitch is left out
            if os.path.dirname(p) != folder or 'midi' not in r or r['on'] > 2 or abs(r['cents']) > 40 or pick not in name:
                continue
            for k, marks in ((0, soft), (1, loud)):
                if not marks or any(m in name for m in marks):
                    self.notes[k][r['midi']].append(p)
        shifts = collections.Counter(INDEX[p]['midi'] - INDEX[p]['name'] for l in self.notes.values() for q in l.values() for p in q)
        usual = shifts.most_common(1)[0][0]
        for l in self.notes.values():
            for m in list(l):
                l[m] = [p for p in l[m] if INDEX[p]['midi'] - INDEX[p]['name'] == usual]
                if not l[m]:
                    del l[m]
        self.turn = collections.Counter()

    def play(self, midi, seconds, vel, skip=None, attack=None, release=None, curve=None, bend=0., lean=0):
        """`curve`: how loud at the start, in the middle and at the end; a softer place is darker too.
        `lean`: takes the recording of a neighbor note, so that two desks do not sound alike.
        `bend`: half steps away from which the note slides into its pitch, as a finger or a lip does."""
        layer = self.notes[int(vel > .62)] or self.notes[0]
        near = min(layer, key=lambda m: (abs(m - midi - lean), m))
        self.turn[near] += 1
        path = layer[near][self.turn[near] % len(layer[near])]
        x, sr = _sound(path)
        skip = self.skip if skip is None else skip
        attack = self.attack if attack is None else attack
        release = self.release if release is None else release
        step = 2 ** ((midi - near - INDEX[path]['cents'] / 100) / 12) * sr / SR
        n = min(int((seconds + release) * SR), int((len(x) - skip * sr - 4) / step))
        at = skip * sr + np.arange(n) * step
        if bend:
            slide = bend * np.exp(-np.arange(n) / (.035 * SR))
            at = np.minimum(skip * sr + np.cumsum(step * 2 ** (slide / 12)), len(x) - 3)
        i = at.astype(int)
        f = (at - i).astype(np.float32)
        a, b, c, d = x[np.maximum(i - 1, 0)], x[i], x[i + 1], x[i + 2]
        y = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
        # every recording is brought to one loudness, measured where the note stands
        body = x[int(skip * sr):int(skip * sr) + int(.6 * sr)]
        y = y * (.08 / (np.sqrt((body ** 2).mean()) + 1e-6))
        if curve:
            c = np.interp(np.linspace(0, 1, n), (0, .45, 1), curve).astype(np.float32)
            dark = shape(y, lambda f: -np.maximum(0, np.log2(f / 700)) * 5)
            y = (dark + (y - dark) * np.minimum(1, c)) * c
        env = np.ones(n, np.float32)
        k = max(1, min(n, int(attack * SR)))
        env[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
        k = max(1, min(n, int(release * SR)))
        env[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        return y * env * vel


class Hit(Voice):
    """A drum: one of several recordings, all at one loudness."""

    def __init__(self, folder, *names):
        self.paths = [p for p in sorted(INDEX) if os.path.dirname(p) == folder and any(n in os.path.basename(p) for n in names)]
        assert self.paths, names
        self.n = 0

    def play(self, _, seconds, vel, **__):
        self.n += 1
        path = self.paths[self.n % len(self.paths)]
        x, sr = _sound(path)
        step = sr / SR * rng.uniform(.985, 1.015)
        at = np.arange(int((len(x) - 2) / step)) * step
        y = np.interp(at, np.arange(len(x)), x).astype(np.float32)
        return y * vel * .5 / (np.abs(x).max() + 1e-6)


class Swell(Hit):
    """A drum roll: comes and goes over its length."""

    def play(self, _, seconds, vel, **__):
        y = super().play(_, seconds, vel)[:int(seconds * SR)]
        return y * np.sin(np.linspace(0, np.pi, len(y))) ** 1.5


V, S = 'VCSL/', 'VSCO-2-CE/Strings/'
CH, MB, ID = V + 'Chordophones/', V + 'Membranophones/Struck Membranophones/', V + 'Idiophones/Struck Idiophones/'
RE = V + 'Aerophones/Edge-blown Aerophones/'


def band():
    return dict(
        lute=Voice(CH + 'Composite Chordophones/Strumstick/Finger', ('_vl1_', '_vl2_'), ('_vl3_', '_vl2_'), release=.25),
        lead=Voice(CH + 'Composite Chordophones/Strumstick/Finger', ('_vl2_',), ('_vl3_', '_vl2_'), release=.25),
        gut=Voice(CH + 'Zithers/Harpsichord, English/Sustains/Lute', release=.2),
        harp=Voice(CH + 'Composite Chordophones/Folk Harp', ('_v2_',), ('_v3_',), release=.45),
        fiddle=Voice(S + 'Solo Violin/Arco Vib', ('_p.',), ('_f.',), skip=.16, attack=.03, release=.09),
        bow=Voice(S + 'Solo Violin/spic', ('_v1_',), ('_v2_',), release=.1),
        recorder=Voice(RE + 'Baroque Alto Recorder/SusVib', skip=.02, attack=.018, release=.07),
        tenor=Voice(RE + 'Baroque Tenor Recorder/SusVib', skip=.02, attack=.03, release=.12),
        flute=Voice('VSCO-2-CE/Woodwinds/Flute/susvib', skip=.05, attack=.04, release=.12),
        cello=Voice(S + 'Cello Section/susvib', ('_v1_',), ('_v3_', 'A2_v1'), skip=.12, attack=.09, release=.25),
        viola=Voice(S + 'Viola Section/susvib', ('_v1_',), ('_v2_',), skip=.12, attack=.12, release=.3),
        bass=Voice(S + 'Solo Contrabass/Pizz', ('_v1_',), ('_v3_', '_v1_'), release=.2),
        deep=Voice(S + 'Solo Contrabass/SusVib', ('_v1_',), ('_v3_', '_v1_'), skip=.05, attack=.12, release=.35),
        frame=Hit(MB + 'Frame Drum', 'HDrumL_Hit_v3'),
        tap=Hit(MB + 'Frame Drum', 'HDrumS_HitMuted_v3', 'HDrumL_HitMuted_v3'),
        rim=Hit(MB + 'Darbuka', 'Darbuka_3_hit_vl1', 'Darbuka_4_hit_vl1'),
        drum=Hit(MB + 'Bass Drum 1', 'v3', 'v5'),
        tamb=Hit(ID + 'Tambourine 1', 'Hit_v2', 'Shake'),
        clap=Hit(ID + 'Claps', 'Clap_rr'),
    )


BR, WW, GI = 'VSCO-2-CE/Brass/', 'VSCO-2-CE/Woodwinds/', 'VSCO-2-CE/VSCO 1 Percussion/drums/other/ethnic/giant/'

# the players of the other rooms (fetch.py rooms): each is called in only where a piece asks for him
GUESTS = dict(
    horn=lambda: Voice(BR + 'F Horn/sus', ('_v1_',), ('_v2_', '_v1_'), skip=.05, attack=.1, release=.4),
    bone=lambda: Voice(BR + 'Tenor Trombone/sus', ('_v1_',), ('_v2_',), skip=.04, attack=.09, release=.35),
    tuba=lambda: Voice(BR + 'Tuba/sus', ('A#0_v1_', 'A#1_v1_', 'A#2_v1_', 'D#1_v1_', 'D2_v1_', 'F1_v1_', 'F2_v1_'), skip=.04, attack=.1, release=.35),
    bassoon=lambda: Voice(WW + 'Bassoon/vib', ('_v1_',), ('_v2_',), skip=.05, attack=.07, release=.25),
    trem=lambda: Voice(S + 'Cello Section/trem', ('_v1_',), skip=.1, attack=.5, release=.6),
    pizz=lambda: Voice(S + 'Cello Section/pizzT', release=.4),
    chime=lambda: Voice(ID + 'Hand Chimes', attack=.03, release=1.6),
    violins=lambda: Voice(S + 'Violin Section/susVib', ('_v1',), ('_v2', '_v1'), skip=.15, attack=.12, release=.35),
    organ=lambda: Voice(RE + 'Pipe Organ/Quiet', skip=.03, attack=.12, release=.6),
    clarinet=lambda: Voice(WW + 'Clarinet/susLong', ('_v1_',), ('_v2_',), skip=.06, attack=.06, release=.2),
    oboe=lambda: Voice(WW + 'Oboe/Vib', ('_v1_',), ('_v3_',), skip=.04, attack=.05, release=.18),
    harpsi=lambda: Voice(CH + 'Zithers/Harpsichord, English/Sustains/Normal', release=.25),
    piano=lambda: Voice(CH + 'Zithers/Grand Piano, Kawai - Legacy/Sustains', ('_v1_',), ('_v2_',), release=.5),
    zither=lambda: Voice(CH + 'Zithers/Dan Tranh/Normal', ('_mf_',), ('_f_', '_mf_'), release=.5),
    vibes=lambda: Voice(ID + 'Vibraphone/Soft Mallets', ('_v1_',), attack=.006, release=.9),
    bowed=lambda: Voice(ID + 'Vibraphone/Bowed', attack=.5, release=1.2),
    glass=lambda: Voice('VCSL/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', skip=.4, attack=.6, release=1.),
    marimba=lambda: Voice(ID + 'Marimba', ('soft',), ('med',), attack=.004, release=.5),
    glock=lambda: Voice(ID + 'Glockenspiel', ('soft',), attack=.006, release=1.),
    brake=lambda: Hit(ID + 'Brake Drum', 'YarnM_v1', 'Susp_v1'),
    giant=lambda: Hit(GI + 'hand', 'hit_p_', 'hit_mp_'),
    mallet=lambda: Hit(GI + 'mallet', 'hit_pp', 'hit_mf'),
    boom=lambda: Hit(MB + 'Bass Drum 2', 'hit_pp', 'hit_mp'),
    roll=lambda: Swell(MB + 'Bass Drum 2', 'roll_pp.', 'roll_mp.'),
    anvil=lambda: Hit(ID + 'Anvil', 'Hit1_v2', 'Hit2_v2', 'Hit3_v1'),
    gong=lambda: Hit(ID + 'Gong 1', 'gong_p', 'gong_2_mp'),
    glint=lambda: Hit(ID + 'Finger Cymbals', 'Fing_Cymb'),
    # colors of one room (fetch.py colors)
    vspic=lambda: Voice(S + 'Violin Section/Spic', ('_v1_',), release=.15), aspic=lambda: Voice(S + 'Viola Section/spic', ('_v1_',), ('_v2_',), release=.15),
    cspic=lambda: Voice(S + 'Cello Section/spic', ('_v1_',), ('_v2_',), release=.15), bspic=lambda: Voice(S + 'Solo Contrabass/Spic', ('_v1_',), ('_v3_', '_v1_'), release=.15),
    vpizz=lambda: Voice(S + 'Violin Section/Pizz', ('_v1_',), release=.3), apizz=lambda: Voice(S + 'Viola Section/pizz', ('_v1_',), ('_v2_',), release=.3), pluck=lambda: Voice(S + 'Solo Violin/Pizz', ('_p_',), ('_f_',), release=.3),
    vtrem=lambda: Voice(S + 'Violin Section/Trem', ('_v1',), skip=.1, attack=.5, release=.6), atrem=lambda: Voice(S + 'Viola Section/trem', ('_v1_',), skip=.1, attack=.5, release=.6), btrem=lambda: Voice(S + 'Solo Contrabass/Trem', ('_v1_',), skip=.1, attack=.4, release=.6),
    mute=lambda: Voice(BR + 'F Horn/mute', ('_v1_', '_v2_'), skip=.05, attack=.07, release=.35), hstac=lambda: Voice(BR + 'F Horn/stac', ('_v1_',), ('_v2_',), release=.2), bstac=lambda: Voice(BR + 'Tenor Trombone/stac', ('_v1_', '_v2_'), ('_v3_', '_v2_'), release=.2),
    trumpet=lambda: Voice(BR + 'Trumpet/sus', ('_v1_',), skip=.04, attack=.06, release=.25), tin=lambda: Voice(BR + 'Trumpet/straightM-sus', ('_v1_',), ('_v3_', '_v1_'), skip=.04, attack=.05, release=.2),
    fstac=lambda: Voice(WW + 'Flute/stac', ('_v1_',), ('_v2_',), release=.12), ostac=lambda: Voice(WW + 'Oboe/Stacc', ('_v1_', '_v2_'), ('_v3_', '_v2_'), release=.12), kstac=lambda: Voice(WW + 'Clarinet/stac', ('_v1_',), ('_v2_',), release=.12), gstac=lambda: Voice(WW + 'Bassoon/stac', ('_v1_',), ('_v2_',), release=.12),
    warm=lambda: Voice(WW + 'Flute/expvib', skip=.05, attack=.05, release=.2), piccolo=lambda: Voice(WW + 'Piccolo/Sus', skip=.05, attack=.04, release=.15),
    ocarina=lambda: Voice(RE + 'Ocarina, Typical/Sustains/SusVib', skip=.02, attack=.025, release=.12), low_rec=lambda: Voice(RE + 'Baroque Bass Recorder/SusVib', skip=.02, attack=.03, release=.15),
    pipes=lambda: Voice(RE + "Renaissance Organ/8'", skip=.03, attack=.06, release=.4), pedal=lambda: Voice(RE + 'Pipe Organ/Quiet Pedal', skip=.03, attack=.12, release=.6),
    concert=lambda: Voice(CH + 'Composite Chordophones/Concert Harp', ('_mf',), ('_f', '_mf'), release=.8), french=lambda: Voice(CH + 'Zithers/Harpsichord, French/Sustains', release=.25), psaltery=lambda: Voice(CH + 'Zithers/Psaltery, Bowed and Plucked/Pluck', release=.6),
    shiver=lambda: Voice(CH + 'Zithers/Dan Tranh/Tremolo', skip=.1, attack=.2, release=.6), wail=lambda: Voice(CH + 'Zithers/Dan Tranh/Vibrato', release=.6),
    kalimba=lambda: Voice('VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya', release=.5), mbira=lambda: Voice('VCSL/Idiophones/Plucked Idiophones/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B', release=.5),
    balafon=lambda: Voice(ID + 'Balafon/Traditional Mallet', release=.3), xylo=lambda: Voice(ID + 'Xylophone/Soft Mallets', ('_pp_',), ('_ff_', '_pp_'), release=.3),
    kettle=lambda: Voice(MB + 'Timpani 1/Hit', ('_v2_', '_v3_'), ('_v3_', '_v4_'), release=.5), drone=lambda: Voice('VCSL/Aerophones/Lip Aerophones/Didgeridoo', skip=.3, attack=.6, release=1., pick='_Sus'),
    conga=lambda: Hit(MB + 'Conga', 'Conga_HitN_v2', 'Conga_HitN_v3'), tumba=lambda: Hit(MB + 'Conga', 'Tumba_HitN_v3', 'Tumba_HitN_v4'), quinto=lambda: Hit(MB + 'Conga', 'Quinto_HitN_v2', 'Quinto_HitFM1_v2'),
    cajon=lambda: Hit(ID + 'Cajon', 'hit3_p_', 'hit3_mp'), slap=lambda: Hit(ID + 'Cajon', 'hit1_mp', 'hit1_f_'), slit=lambda: Hit(ID + 'Slit Drum', 'Lo_MedM_v2', 'Lo_MedM_v1'), slot=lambda: Hit(ID + 'Slit Drum', 'Hi_MedM_v2', 'Hi_MedM_v1'),
    shake=lambda: Hit(ID + 'Shaker, Small', 'LowFaster_Down', 'HighFaster_Down'), shack=lambda: Hit(ID + 'Shaker, Large', 'Shake1D'), cabasa=lambda: Hit(ID + 'Cabasa', 'Rub_v2', 'Rub_v1'), block=lambda: Hit(ID + 'Woodblock', 'click_mp', 'click2_mp', 'click_f_rr1'),
    sticks=lambda: Hit(GI + 'sticks', 'hit_p_', 'hit_mp_'), rope=lambda: Hit(MB + 'Snare Drum, Rope Tension/Low', 'tsn_Main_vl2', 'tsn_Main_vl1'), sleigh=lambda: Hit(ID + 'Sleigh Bells', 'Sleighbells_Hit'), triangle=lambda: Hit(ID + 'Triangles', 'Triangle1_Hit_v2', 'Triangle3_Hit_v1'),
    cymbal=lambda: Swell(ID + 'Suspended Cymbal 1', 'roll_mp1_nloop'), sea=lambda: Swell('VCSL/Membranophones/Other Membranophones/Ocean Drum', 'OceanDrum'), wind=lambda: Hit(ID + 'Mark Trees/Legacy', 'slowDesc', '_desc1', '_asc1'),
)
UNPITCHED = {'frame', 'tap', 'rim', 'drum', 'tamb', 'clap', 'giant', 'mallet', 'boom', 'roll', 'anvil', 'gong', 'glint', 'brake', 'conga', 'tumba', 'quinto', 'cajon', 'slap', 'slit', 'slot', 'shake', 'shack', 'cabasa', 'block',
             'sticks', 'rope', 'sleigh', 'triangle', 'cymbal', 'sea', 'wind'}
# drums and a wooden horn that have a pitch, but not in their names
for _part, _midi, _cents in (('Timpani1_Hit', 42, -31), ('Timpani2_Hit', 47, -19), ('Timpani3_Hit', 49, 31), ('Timpani4_Hit', 52, 25), ('Timpani5_Hit', 55, -40), ('Didgeridoo1_Sus2', 37, -2), ('Didgeridoo1_Sus3', 37, -8)):
    for _p, _r in INDEX.items():
        if _part in _p:
            _r.update(name=_midi, midi=_midi, cents=_cents)

# where each one sits: left to right, how loud, how much of the hall
STAGE = dict(
    lead=(-.08, 1.15, .24), lute=(-.38, .56, .24), gut=(.4, .5, .24), harp=(.34, .8, .34), fiddle=(-.22, 1.22, .34), bow=(-.34, .62, .3),
    recorder=(.24, .96, .36), tenor=(.16, .95, .4), flute=(.42, .72, .42), cello=(.22, .8, .42),
    viola=(-.34, .46, .48), bass=(.04, .82, .16), deep=(.06, .6, .3), frame=(-.06, 1.5, .28), tap=(-.24, .85, .28),
    oboe=(.12, 1., .45), harpsi=(.24, .76, .35), piano=(.12, .95, .35), zither=(-.2, .9, .35), vibes=(.3, .62, .55), bowed=(-.35, .6, .7), glass=(.4, .9, .8),
    marimba=(-.25, .68, .5), glock=(.4, .8, .8), brake=(-.35, 1.1, .6),
    violins=(-.42, .7, .5), organ=(.1, .5, .7), clarinet=(.2, 1., .45),
    horn=(-.3, 1.3, .6), bone=(.26, 1.35, .5), tuba=(.1, 1.1, .4), bassoon=(-.06, 1.4, .45), trem=(.2, .6, .5), pizz=(.14, 1.7, .4),
    chime=(.36, 1.5, .7), giant=(-.12, 2.2, .4), mallet=(0, 2.1, .45), boom=(.05, 1.3, .45), roll=(0, .9, .5), anvil=(.55, 2.2, 1.3), gong=(-.4, .8, .9),
    glint=(-.5, 1.8, 1.1),
    vspic=(-.4, .5, .4), aspic=(-.25, .5, .4), cspic=(.2, .4, .36), bspic=(.05, .8, .3), vpizz=(-.4, .5, .45), apizz=(-.2, .5, .4), pluck=(-.22, .7, .4),
    vtrem=(-.42, .5, .6), atrem=(-.25, .45, .6), btrem=(.05, .5, .5), mute=(-.3, 1., .65), hstac=(-.3, .95, .5), bstac=(.28, .95, .45), trumpet=(.3, .8, .6), tin=(.3, 1.05, .5),
    fstac=(.42, .7, .45), ostac=(.12, .5, .45), kstac=(.24, .8, .4), gstac=(-.1, .52, .4), warm=(.3, .9, .5), piccolo=(.4, .5, .6), ocarina=(.14, .8, .45), low_rec=(-.1, .95, .4),
    pipes=(.1, .5, .55), pedal=(0, .6, .5), concert=(.34, .8, .4), french=(.24, .6, .35), psaltery=(-.3, .6, .5), shiver=(-.2, .5, .5), wail=(-.2, .7, .4),
    kalimba=(-.24, .5, .35), mbira=(-.24, .58, .4), balafon=(.3, .55, .4), xylo=(.36, .58, .5), kettle=(-.1, .8, .5), drone=(0, .7, .35),
    conga=(-.2, .8, .3), tumba=(-.1, .95, .3), quinto=(-.3, .6, .3), cajon=(0, 1.1, .28), slap=(.06, 1., .3), slit=(.2, .9, .35), slot=(.3, .75, .35), shake=(.42, .62, .25), shack=(.42, .75, .3), cabasa=(-.42, .9, .3), block=(-.3, .95, .4),
    sticks=(-.1, 1.1, .4), rope=(-.14, .7, .4), sleigh=(.45, .65, .5), triangle=(-.5, .7, .7), cymbal=(-.3, .3, .7), sea=(.2, .4, .5), wind=(-.4, .3, .9),
    rim=(.3, .42, .3), drum=(0, 1.3, .34), tamb=(.5, .4, .34), clap=(-.5, .5, .5),
)


def quick(n):
    """The next length that a Fourier transform is fast at."""
    return min(m << k for m in (1, 3, 5, 9, 15) for k in range(28) if m << k >= n)


def shape(x, gain):
    """Weighs the spectrum with `gain(hz)`, in decibels."""
    n = quick(len(x))
    g = (10 ** (gain(np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)) / 20)).astype(np.float32)
    one = lambda y: np.fft.irfft(np.fft.rfft(y, n) * g, n)[:len(x)].astype(np.float32)
    return one(x) if x.ndim == 1 else np.stack([one(y) for y in x.T], 1)


def bell(hz, at, db, octaves):
    return db * np.exp(-(np.log2(hz / at) / octaves) ** 2)


def under(hz, at, db=24):
    """Takes away below `at`."""
    return -np.maximum(0, np.log2(at / hz)) * db / 2


EQ = dict(
    lead=lambda f: under(f, 90) + bell(f, 260, -2, .7) + bell(f, 3000, 2, 1),
    lute=lambda f: under(f, 90) + bell(f, 260, -3, .7) + bell(f, 1800, -2, .8),
    gut=lambda f: under(f, 90) + bell(f, 5000, -5, 1.2),
    harp=lambda f: under(f, 70) + bell(f, 300, -2, .8),
    fiddle=lambda f: under(f, 180) + bell(f, 3000, -3.5, .8) + bell(f, 9000, -4, 1),
    bow=lambda f: under(f, 180) + bell(f, 3000, -3, .8),
    recorder=lambda f: under(f, 280) + bell(f, 2600, -2, .8),
    tenor=lambda f: under(f, 200),
    viola=lambda f: under(f, 120) + bell(f, 400, -2, .8),
    cello=lambda f: under(f, 60) + bell(f, 250, -2, .7),
    bass=lambda f: under(f, 38) + bell(f, 90, 1.5, .6) + bell(f, 900, 2, .8),
    frame=lambda f: under(f, 45) + bell(f, 85, 2, .6) + bell(f, 350, -3, .7),
    drum=lambda f: under(f, 35) + bell(f, 300, -4, .8),
    oboe=lambda f: under(f, 200) + bell(f, 3000, -4, .9), harpsi=lambda f: under(f, 70) + bell(f, 5000, -7, 1.3), piano=lambda f: under(f, 45) + bell(f, 3500, -2, 1), zither=lambda f: under(f, 80) + bell(f, 4000, -4, 1),
    glock=lambda f: bell(f, 6000, -5, 1), brake=lambda f: under(f, 90) + bell(f, 5000, -8, 1.3),
    violins=lambda f: under(f, 170) + bell(f, 3200, -4, 1), organ=lambda f: under(f, 60) + bell(f, 3000, -4, 1.2), clarinet=lambda f: under(f, 120) + bell(f, 2500, -2, .8),
    horn=lambda f: under(f, 70) + bell(f, 2500, -4, 1), bone=lambda f: under(f, 60) + bell(f, 2500, -5, 1), tuba=lambda f: under(f, 40) + bell(f, 250, -2, .7),
    bassoon=lambda f: under(f, 60) + bell(f, 3000, -3, .8), trem=lambda f: under(f, 60) + bell(f, 3500, -5, 1.2), anvil=lambda f: under(f, 500) + bell(f, 5000, -8, 1.2),
    mbira=lambda f: under(f, 60) + bell(f, 5000, -6, 1.2), kalimba=lambda f: under(f, 90) + bell(f, 5000, -5, 1.2), concert=lambda f: under(f, 60) + bell(f, 5000, -4, 1.2), cspic=lambda f: under(f, 60) + bell(f, 3500, -4, 1), tin=lambda f: under(f, 150) + bell(f, 3500, -5, 1),
    chime=lambda f: bell(f, 4000, -4, 1), glint=lambda f: bell(f, 7000, -6, 1),
)


def hall(length, bright):
    """A wooden hall: some early walls, then a tail that loses its highs first. Left and right are not alike."""
    n = int(length * 1.5 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2), np.float32)
    for side in (0, 1):
        F = np.fft.rfft(rng.standard_normal(n))
        hz = np.fft.rfftfreq(n, 1 / SR)
        tail = np.zeros(n)
        for low, high, last in ((120, 400, 1.05), (400, 1200, 1), (1200, 3500, .8 * bright), (3500, 9000, .45 * bright)):
            band_ = np.fft.irfft(F * ((hz >= low) & (hz < high)), n)
            tail += band_ * np.exp(-6.9 * t / (length * last))
        tail *= np.minimum(1, t / .025)
        out[:, side] = tail / np.sqrt((tail ** 2).sum()) * .9
        for k in range(9):
            at = .007 + .009 * k + rng.uniform(0, .006)
            out[int(at * SR), side] += .34 * .8 ** k * rng.choice((-1, 1))
    return out


def spread(x, room):
    n = quick(len(x) + len(room))
    return np.stack([np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(b, n), n)[:len(x)] for a, b in zip(x.T, room.T)], 1).astype(np.float32)


def mix(parts, seconds, room=(1.1, 1.), loud=-17., air=2., stage={}):
    """parts: {instrument: [(at, midi, seconds, vel, extra)]}. Gives stereo, `loud` LUFS or close to it."""
    players = band()
    n = int(seconds * SR)
    dry, wet, stems = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32), {}
    for name, notes in parts.items():
        if name not in players:
            players[name] = GUESTS[name]()
        x = np.zeros(n + SR * 12, np.float32)
        for at, midi, long, vel, extra in notes:
            y = players[name].play(midi, long, vel, **{k: v for k, v in extra.items() if k != 'gain'}) * extra.get('gain', 1.)
            i = max(0, int(at * SR))
            y = y[:len(x) - i]
            x[i:i + len(y)] += y
        x = x[:n]
        # only the stretch where it plays, with a little room for what the filter rings
        first, last = (int(min(o[0] for o in notes) * SR), int(max(o[0] + o[2] for o in notes) * SR) + 13 * SR) if notes else (0, 1)
        first, last = max(0, first - SR // 2), min(n, last)
        x = x[first:last]
        if name in EQ:
            x = shape(x, EQ[name])
        pan, gain, send = {**STAGE, **stage}[name]
        angle = (pan + 1) * np.pi / 4
        two = np.stack([x * np.cos(angle), x * np.sin(angle)], 1) * gain * 1.41
        stems[name] = (first, two)
        dry[first:last] += two
        wet[first:last] += two * send
    out = dry + spread(wet, hall(*room))
    out = shape(out, lambda f: under(f, 32) + bell(f, 280, -1.2, .8) + bell(f, 9000, air, 1.3))
    # the desk: leans on the loud places slowly, then a ceiling
    level = np.sqrt(np.maximum(0, smooth((out ** 2).mean(1), 4096))) + 1e-6
    level = 20 * np.log10(level / np.percentile(level, 90))
    cut = np.maximum(0, level + 5) * -.33
    cut = smooth(smooth(cut, 2600), 2600)
    out *= 10 ** (cut[:, None] / 20)
    out *= 10 ** ((loud - loudness(out)) / 20)
    # looks 5 ms ahead, in blocks, so that no peak goes over
    k = 220
    top = np.abs(out).max(1)
    peaks = np.pad(top, (0, -len(top) % k)).reshape(-1, k).max(1)
    need = np.minimum(1, .84 / np.maximum(peaks, 1e-6))
    need = np.minimum(np.minimum(need, np.roll(need, 1)), np.roll(need, -1))
    out *= np.interp(np.arange(n), (np.arange(len(need)) + .5) * k, need)[:, None]
    fade = int(1.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
    return out, stems


def smooth(x, n):
    """A running mean over n samples."""
    c = np.cumsum(np.pad(x.astype(np.float64), (n // 2 + 1, n - n // 2 - 1), mode='edge'))
    return (c[n:] - c[:-n]) / n


def loudness(x):
    """Near enough to LUFS: weighted like the ear, silence left out."""
    y = shape(x, lambda f: 4 / (1 + (1500 / f) ** 4) - 10 * np.log10(1 + (60 / f) ** 4))
    p = np.array([(y[i:i + 17640] ** 2).mean(0).sum() for i in range(0, len(y) - 17640, 4410)])
    db = -.7 + 10 * np.log10(p + 1e-12)
    db = db[db > -70]
    return float(-.7 + 10 * np.log10((10 ** ((db[db > db.mean() - 10] + .7) / 10)).mean()))
