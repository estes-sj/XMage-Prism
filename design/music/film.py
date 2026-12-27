"""The big stage, for pieces with film=True: sections of several desks across the stage, a tone that opens as the music grows,
a crew of deep drums, a deeper hall, and a desk that leaves loud and soft further apart."""
import numpy as np
import band
from band import GUESTS, SR, Hit, Swell, Voice, bell, rng, shape, smooth, under
from voices import Choir, Pipes

V1, VC = 'VSCO-2-CE/VSCO 1 Percussion/', 'VCSL/Membranophones/Struck Membranophones/'
MET = 'VCSL/Idiophones/Struck Idiophones/'


class Crew:
    """Several drummers on several drums, never quite together. layers: (folder, soft names, loud names, speed, how loud)."""

    def __init__(self, players, apart, *layers, dark=None):
        self.players, self.apart, self.dark = players, apart, dark
        self.layers = [(Hit(d, *soft), Hit(d, *loud), speed, gain) for d, soft, loud, speed, gain in layers]

    def play(self, _, seconds, vel, push=1., **__):
        out = np.zeros((int(6 * SR), 2), np.float32)
        hard = vel * push > .5
        for k in range(self.players):
            pan = (k / max(1, self.players - 1) - .5) * 1.3
            for soft, loud, speed, gain in self.layers:
                x = (loud if hard else soft).play(0, 9, 1.)
                step = speed * rng.uniform(.97, 1.03)
                x = np.interp(np.arange(min(int(len(x) / step), len(out) - 4000)) * step, np.arange(len(x)), x) * gain * rng.uniform(.8, 1)
                at = int(rng.uniform(0, self.apart) * SR) if k else 0
                a = (np.clip(pan + rng.uniform(-.1, .1), -1, 1) + 1) * np.pi / 4
                out[at:at + len(x)] += np.stack([x * np.cos(a), x * np.sin(a)], 1).astype(np.float32)
        out = out * vel / self.players ** .6
        return shape(out, self.dark) if self.dark else out


GUESTS.update(
    war=lambda: Crew(4, .016, (VC + 'Tom 2/Mallet', ('HitM_v2', 'HitM_v3'), ('HitM_v3', 'HitM_v4'), .7, 1.), (V1 + 'drums/bass', ('bdrum_mf', 'bdrum_mp'), ('bdrum_f_', 'bdrum_ff_'), .85, .8), (band.GI + 'mallet', ('hit_mf',), ('hit_mf',), .78, .7), dark=lambda f: bell(f, 65, 3, .7) - np.maximum(0, np.log2(f / 2500)) * 4),
    tenors=lambda: Crew(3, .012, (VC + 'Legacy Toms/tenor_lower', ('_mf_', '_mp_'), ('_ff_', '_f_'), .8, 1.), (band.GI + 'hand', ('hit_mp_',), ('hit_mf', 'hit_f'), .9, .7), dark=lambda f: under(f, 60) - np.maximum(0, np.log2(f / 3500)) * 4),
    clack=lambda: Crew(3, .01, (band.GI + 'sticks', ('hit_mp_',), ('hit_mp_', 'hit_mf'), 1., 1.), (V1 + 'varWood/log_drum', ('drum2_mp', 'drum3_mp'), ('drum2_ff', 'drum3_ff'), .9, .4), dark=lambda f: under(f, 120) - np.maximum(0, np.log2(f / 4000)) * 4),
    sub=lambda: Crew(1, 0, (V1 + 'drums/bass', ('bdrum_mf', 'bdrum_mp'), ('bdrum_ff_', 'bdrum_fff'), .55, 1.), dark=lambda f: under(f, 26) - np.maximum(0, np.log2(f / 110)) * 14),
    crash=lambda: Hit(MET + 'Clash Cymbals 1', 'crash1_mf', 'crash1_f', 'crash1_ff'), tamtam=lambda: Hit(V1 + 'varMetal/Gong', 'gong_hit_mf', 'gong_hit_f'),
    scrape=lambda: Swell(MET + 'Suspended Cymbal 2', 'bowed'), thunder=lambda: Swell(V1 + 'drums/bass', 'bdrum_roll'), dread=lambda: Swell(V1 + 'varMetal/Gong', 'gong_roll_long'),
    toll=lambda: Voice(MET + 'Tubular Bells 2', ('_v1_', '_v2_'), attack=.003, release=2.5),
    tstac=lambda: Voice(band.BR + 'Tuba/stac', ('_v1_',), ('_v2_',), release=.2), blare=lambda: Voice(band.BR + 'Trumpet/susvib', skip=.04, attack=.06, release=.3), bray=lambda: Voice(band.BR + 'Tenor Trombone/vib', skip=.04, attack=.07, release=.3),
    ground=lambda: Voice(band.S + 'Solo Contrabass/SusNV', skip=.1, attack=.3, release=.6),
    # the choir (voices.py), which asks for credit: women and men on open vowels, maids and monks on a closed one
    women=lambda: Choir('female', 'ao'), men=lambda: Choir('male', 'ao'), chanter=Pipes, bag=lambda: Pipes(True), maids=lambda: Choir('female', 'u', attack=.3, release=.7), monks=lambda: Choir('male', 'u', attack=.3, release=.7),
    # the same people, shouting short notes
    chant=lambda: Choir('male', 'ao', attack=.02, release=.13), shout=lambda: Choir('female', 'ao', attack=.02, release=.13),
)
band.UNPITCHED.update(('war', 'tenors', 'clack', 'sub', 'crash', 'tamtam', 'scrape', 'thunder', 'dread'))
band.STAGE.update(war=(0, 2., .5), tenors=(0, 1.2, .5), clack=(0, 1., .45), sub=(0, 2., .1), crash=(.2, .5, .6), tamtam=(-.2, 1., .6), scrape=(.4, .5, .9), thunder=(0, 1.2, .4), dread=(-.2, .8, .6), toll=(-.25, .8, .8),
                  tstac=(.12, 1., .4), blare=(.3, .8, .6), bray=(.26, 1.1, .5), ground=(.05, .6, .35),
                  women=(0, .8, .8), men=(0, .95, .7), maids=(0, .8, .95), monks=(0, .95, .85), chant=(0, 1., .55), shout=(0, .85, .6), chanter=(.12, .5, .75), bag=(.05, .42, .6))
band.EQ.update(chanter=lambda f: under(f, 300) + bell(f, 2300, -9, 1.3) - np.maximum(0, np.log2(f / 3500)) * 11, bag=lambda f: under(f, 70) + bell(f, 2500, -4, 1.2) - np.maximum(0, np.log2(f / 3000)) * 6)
band.EQ.update({w: lambda f: under(f, 170) + bell(f, 3200, -3, 1) for w in ('women', 'maids', 'shout')}, **{m: lambda f: under(f, 80) + bell(f, 300, -2, .8) + bell(f, 3000, -2, 1) for m in ('men', 'monks', 'chant')})
# desks of a section: how many, how far apart on the stage, how many seconds apart
DESKS = dict(violins=(3, .62, .02), viola=(3, .5, .02), cello=(3, .45, .018), deep=(2, .25, .012), ground=(2, .3, .012), vtrem=(3, .6, .02), atrem=(3, .5, .02), btrem=(2, .3, .015), trem=(3, .45, .02),
             vspic=(3, .6, .011), aspic=(3, .5, .011), cspic=(3, .45, .01), bspic=(2, .3, .008), vpizz=(2, .55, .012), apizz=(2, .5, .012), pizz=(2, .4, .01),
             horn=(3, .4, .015), hstac=(3, .4, .01), bone=(2, .35, .013), bray=(2, .35, .013), bstac=(2, .35, .009), tuba=(2, .15, .01), tstac=(2, .15, .008), trumpet=(2, .3, .012), blare=(2, .3, .012), mute=(2, .4, .015))
SUNG = {'violins', 'viola', 'cello', 'horn', 'bone', 'tuba', 'trumpet', 'fiddle', 'clarinet', 'oboe', 'bassoon', 'deep'}


def one(voice, who, midi, long, vel, push, **extra):
    """A note that crosses from the soft recording to the loud one as it grows."""
    if who not in SUNG or voice.notes[0] == voice.notes[1] or not voice.notes[1]:
        return voice.play(midi, long, float(np.clip(vel * push, .05, 1)) if who not in SUNG else vel, **extra) / (np.clip(push, .05 / vel, 1 / vel) if who not in SUNG else 1)
    soft, loud = voice.play(midi, long, .5, **extra) / .5, voice.play(midi, long, .7, **extra) / .7
    n = min(len(soft), len(loud))
    c = np.interp(np.linspace(0, 1, n), (0, .45, 1), extra['curve']) if extra.get('curve') else np.ones(n)
    w = np.clip((vel * push * c - .36) / .42, 0, 1).astype(np.float32)
    return (soft[:n] * np.sqrt(1 - w) + loud[:n] * np.sqrt(w)) * vel


def mix(parts, seconds, room=(2.6, 1.), loud=-20., air=1.5, stage={}, bite=0.):
    players = band.band()
    n = int(seconds * SR)
    dry, wet, stems = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32), {}
    for name, notes in parts.items():
        if not notes:
            continue
        if name not in players:
            players[name] = GUESTS[name]()
        voice = players[name]
        pan, gain, send = {**band.STAGE, **stage}[name]
        many, wide, late = DESKS.get(name, (1, 0, 0))
        first = max(0, int(min(o[0] for o in notes) * SR) - SR // 2)
        last = min(n, int(max(o[0] + o[2] for o in notes) * SR) + 13 * SR)
        x = np.zeros((last - first + 13 * SR, 2), np.float32)
        # every desk has its own place, its own tuning and its own sense of time
        desks = [(float(np.clip(pan + wide * (k / max(1, many - 1) - .5) * 2 * .8, -1, 1)) if many > 1 else pan, 0 if k == many // 2 else rng.uniform(-.055, .055), (0, 2, -2)[(k - many // 2) % 3]) for k in range(many)]
        for at, midi, long, vel, extra in notes:
            extra = dict(extra)
            push, level = extra.pop('push', 1.), extra.pop('gain', 1.)
            for k, (where, off, lean) in enumerate(desks):
                if name in band.UNPITCHED:
                    y = voice.play(midi, long, vel, push=push)
                else:
                    y = one(voice, name, midi + off, long, vel, push, lean=lean, **extra)
                if y.ndim == 1:
                    a = (where + 1) * np.pi / 4
                    y = np.stack([y * np.cos(a), y * np.sin(a)], 1) * 1.41
                y = y * level * many ** -.5
                i = max(0, int((at + (rng.uniform(0, late) if many > 1 else 0)) * SR) - first)
                y = y[:max(0, len(x) - i)]
                x[i:i + len(y)] += y
        x = x[:last - first]
        if name in band.EQ:
            x = shape(x, band.EQ[name])
        x *= gain
        stems[name] = (first, x)
        dry[first:last] += x
        wet[first:last] += x * send
    # far walls answer later than near ones, without the rumble and the hiss
    ir = np.pad(band.hall(*room), ((int(.024 * SR), 0), (0, 0)))
    far = shape(band.spread(wet, ir), lambda f: under(f, 150) + bell(f, 400, -2, .8) - np.maximum(0, np.log2(f / 5000)) * 4)
    out = shape(dry + far * 1.05, lambda f: under(f, 28) + bell(f, 48, 3, .8) + bell(f, 300, -2, .9) + bell(f, 9000, air, 1.3) + bell(f, 3300, bite, 1.1))
    level = np.sqrt(np.maximum(0, smooth((out ** 2).mean(1), 8192))) + 1e-6
    level = 20 * np.log10(level / np.percentile(level, 92))
    cut = smooth(smooth(np.maximum(0, level + 3) * -.25, 6000), 6000)
    out *= 10 ** (cut[:, None] / 20)
    out *= 10 ** ((loud - band.loudness(out)) / 20)
    # warmth: the tops of the waves lean over a little, before the ceiling
    out = np.where(np.abs(out) > .35, np.sign(out) * (.35 + .5 * np.tanh((np.abs(out) - .35) / .5)), out).astype(np.float32)
    k = 220
    top = np.abs(out).max(1)
    peaks = np.pad(top, (0, -len(top) % k)).reshape(-1, k).max(1)
    need = np.minimum(1, .84 / np.maximum(peaks, 1e-6))
    need = np.minimum(np.minimum(need, np.roll(need, 1)), np.roll(need, -1))
    out *= np.interp(np.arange(n), (np.arange(len(need)) + .5) * k, need)[:, None]
    fade = int(1.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
    return out, stems


def balance(x):
    """How the sound is spread over the octaves, in decibels against 250 Hz, and how wide it is."""
    F = np.abs(np.fft.rfft(x.mean(1))) ** 2
    hz = np.fft.rfftfreq(len(x), 1 / SR)
    b = {c: 10 * np.log10(F[(hz >= c / 1.41) & (hz < c * 1.41)].sum() + 1e-9) for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000)}
    side = 10 * np.log10(((x[:, 0] - x[:, 1]) ** 2).mean() / ((x[:, 0] + x[:, 1]) ** 2).mean())
    return ' '.join(f'{c}:{v - b[250]:+.0f}' for c, v in b.items()) + f' width {side:.0f} dB'
