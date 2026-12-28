"""Last-fight songs in other styles than the orchestra of finale.py: metal, synthesizers, a western, a dance on deck.
The guitars are the strumstick through a made-up amplifier, the synthesizers are computed; the kit and the harmonica are recordings (VCSL)."""
import numpy as np
import band
import film
from band import GUESTS, SR, Hit, Voice, bell, rng, shape, under
from books.finale import drive, hit
from studio import piece

STICK, KIT, RIM = band.CH + 'Composite Chordophones/Strumstick/Finger', band.MB, band.ID


class Amp:
    """A string, or a chord of `notes` half steps, driven until it sings, through a speaker. A chord is played twice, left and right."""

    def __init__(self, notes, drive, twice):
        self.notes, self.drive, self.twice = notes, drive, twice
        self.string = Voice(STICK, ('_vl3_', '_vl2_'), release=.05)

    def play(self, midi, seconds, vel, bend=0., **_):
        sides = []
        for side in range(1 + self.twice):
            takes = [self.string.play(midi + n + rng.uniform(-.04, .04), seconds, 1., lean=2 * side, bend=bend) for n in self.notes]
            x = np.zeros(max(map(len, takes)), np.float32)
            for y in takes:
                x[:len(y)] += y
            # the side of the hand rests on the strings for a short stroke
            soft = 9 if self.twice and seconds < .12 else 0
            x = shape(x, lambda f: under(f, 110, 12) + bell(f, 900, 6, 1) - np.maximum(0, np.log2(f / 700)) * soft - np.maximum(0, np.log2(f / 3500)) * 18)
            x = np.tanh(x * self.drive + .12) - np.tanh(.12)
            if not self.twice and seconds > .3:
                t = np.arange(len(x)) / SR
                at = np.clip(np.arange(len(x)) + np.clip((t - .18) * 5, 0, 1) * 26 * np.sin(2 * np.pi * 5.6 * t), 0, len(x) - 1)
                x = np.interp(at, np.arange(len(x)), x)
            x = shape(x, lambda f: under(f, 80) + bell(f, 125, 3, .5) + bell(f, 420, -4, .8) + bell(f, 2300, 4, .8) - np.maximum(0, np.log2(f / 4300)) * 26)
            k = min(len(x), int(.03 * SR))
            x[-k:] *= np.linspace(1, 0, k)
            sides.append(x * .08 / (np.sqrt((x[:int(.4 * SR)] ** 2).mean()) + 1e-6))
        n = max(map(len, sides))
        sides = [np.pad(x, (0, n - len(x))) for x in sides]
        return np.stack([sides[0] + .15 * sides[1], sides[1] + .15 * sides[0]], 1).astype(np.float32) * vel if self.twice else sides[0].astype(np.float32) * vel


class Synth:
    """Saw waves a little apart. `open_`: hertz where the filter stands, `close`: seconds in which it shuts, `sub`: a sine an octave below."""

    def __init__(self, apart, open_, close=0., sub=0., attack=.004, release=.08, vibrato=0.):
        self.apart, self.open, self.close, self.sub, self.attack, self.release, self.vibrato = apart, open_, close, sub, attack, release, vibrato
        self.waves = {}

    def wave(self, midi):
        if midi not in self.waves:
            k = np.arange(1, max(2, int(15000 / (440 * 2 ** ((midi - 69) / 12)))))[:900]
            self.waves[midi] = np.fft.irfft(np.concatenate([[0], -1j / k, np.zeros(1024 - len(k))]) if len(k) < 1024 else 0, 2048) * 1024
        return self.waves[midi]

    def play(self, midi, seconds, vel, bend=0., **_):
        n = int((seconds + self.release) * SR)
        t = np.arange(n) / SR
        slide = bend * np.exp(-t / .04) + self.vibrato * np.clip((t - .2) * 4, 0, 1) * np.sin(2 * np.pi * 5.5 * t)
        turn = np.cumsum(440 * 2 ** ((midi + slide - 69) / 12)) / SR
        table = np.append(self.wave(round(midi)), self.wave(round(midi))[0])
        x = sum(np.interp((turn * 2 ** (a / 12) + rng.random()) % 1 * 2048, np.arange(2049), table) for a in self.apart)
        far = lambda hz: shape(x.astype(np.float32), lambda f: -np.maximum(0, np.log2(f / hz)) * 14)
        x = far(self.open)
        if self.close:
            shut = far(self.open / 7)
            x = shut + (x - shut) * np.exp(-t / self.close)
        if self.sub:
            x = np.tanh(x * .8 + self.sub * np.sin(np.pi * turn))
        x = x * .08 / (np.sqrt((x[:int(.4 * SR)] ** 2).mean()) + 1e-6)
        for k, edge in ((self.attack, 1), (self.release, -1)):
            k = min(n, max(1, int(k * SR)))
            x[::edge][:k] *= np.linspace(0, 1, k)
        return x.astype(np.float32) * vel


class Twang(Voice):
    """The strumstick with a trembling amplifier."""

    def play(self, *a, **k):
        y = super().play(*a, **k)
        return np.tanh(y * 5).astype(np.float32) / 5 * (1 - .35 * (.5 + .5 * np.sin(np.arange(len(y)) / SR * 2 * np.pi * 7)).astype(np.float32))


class Thump:
    """The bass drum of a machine: a tone that falls."""

    def play(self, _, seconds, vel, **__):
        t = np.arange(int(.34 * SR)) / SR
        x = np.sin(2 * np.pi * (47 * t + 5.5 * (1 - np.exp(-t / .03)))) * np.exp(-t / .13) + .25 * np.exp(-t / .002) * rng.standard_normal(len(t))
        return (x * vel * .5 * np.clip((.34 - t) / .05, 0, 1)).astype(np.float32)


GUESTS.update(
    axe=lambda: Amp((0, 7, 12), 11, True), solo=lambda: Amp((0,), 34, False), growl=lambda: Amp((0,), 8, False),
    twang=lambda: Twang(STICK, ('_vl3_', '_vl2_'), release=.3),
    laser=lambda: Synth((-.09, 0, .08), 4200, vibrato=.18, release=.14), blip=lambda: Synth((-.05, .06), 5200, close=.07), pulse=lambda: Synth((-.04, .05), 1300, close=.1, sub=1.4, release=.03),
    supers=lambda: Synth((-.17, -.08, 0, .09, .16), 5000, close=.25, release=.06),
    harmonica=lambda: Voice(band.V + 'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib', skip=.06, attack=.03, release=.12),
    thump=Thump, kick=lambda: Hit(KIT + 'Bass Drum 3 - Legacy', 'muted_ff', 'muted_mf'), snare=lambda: Hit(KIT + 'Snare Drum, Modern 1', 'SN_v7', 'SN_v9'),
    hat=lambda: Hit(RIM + 'Hi-Hat Cymbal', 'HitC_v3', 'HitC_v4'), open=lambda: Hit(RIM + 'Hi-Hat Cymbal', 'HitLoose'), ride=lambda: Hit(RIM + 'Suspended Cymbal 1', 'bell_mf', 'stick_f1'),
    tomh=lambda: Hit(KIT + 'Tom 1/Stick', 'HitS_v4', 'HitS_v3'), toml=lambda: Hit(KIT + 'Tom 2/Stick', 'HitS_v4', 'HitS_v3'), whip=lambda: Hit(RIM + 'Slapstick', 'slapstick_rr'),
)
band.UNPITCHED.update(('thump', 'kick', 'snare', 'hat', 'open', 'ride', 'tomh', 'toml', 'whip'))
band.STAGE.update(axe=(0, 1., .16), solo=(.12, 1., .4), growl=(0, 1., .1), twang=(-.25, 1., .5), laser=(0, .9, .4), blip=(.3, .6, .4), pulse=(0, 1., .08), supers=(-.2, .7, .3), harmonica=(.08, 1., .5),
                  thump=(0, 2.4, .05), kick=(0, 2.6, .12), snare=(.05, 1.5, .28), hat=(.35, .4, .12), open=(.35, .4, .2), ride=(-.35, .5, .25), tomh=(-.3, 1.4, .3), toml=(.3, 1.6, .3), whip=(-.4, 1.3, .8))
band.EQ.update(kick=lambda f: bell(f, 62, 5, .5) + bell(f, 350, -7, .9) + bell(f, 3500, 7, .8), snare=lambda f: under(f, 110) + bell(f, 200, 3, .5), growl=lambda f: under(f, 34) + bell(f, 80, 5, .8),
               hat=lambda f: under(f, 500), twang=lambda f: under(f, 70) + bell(f, 2600, 4, .9))
film.DESKS.update(axe=(1, 0, 0))


def every(step, size, w=1., skip=()):
    return ' '.join(f'{k * step:g}:{w}' for k in range(int(size / step)) if k * step not in skip)


LEVELS = dict(kit=-1, bass=-4.5, stab=-5, arp=-6.5, riff=-2, pad=-13)
SAME = dict(film=True, loud=-16.5, size=8, beat=2, cut=2, orn=0, sway=0, slow=.3, tail=4)

# --- metal
gal = lambda n: f'{n}:1 {n}:0.5 {n}:0.5 {n}:1 {n}:0.5 {n}:0.5 '
riff1 = ' | '.join((gal('e2') + 'g2:1.5 f#2:1.5 e2:1', gal('c2') + 'e2:1.5 d2:1.5 c2:1', gal('a1') + 'c2:1.5 b1:1.5 a1:1', gal('b1') + 'c2:1.5 a1:1.5 b1:1',
                    gal('e2') + 'a#2:2 a2:2', gal('g2') + 'f#2:1.5 d2:1.5 g2:1', gal('a1') + 'e2:1.5 d2:1.5 c2:1', 'b1 c2 d2 d#2 b1 f#2 d#2 b1'))
open1 = ' | '.join(f'{n}:3 {n}:3 {n}:2' for n in 'e2 d2 c2 g2 a1 e2 c2'.split()) + ' | b1:4 b1:4'
drop1 = 'e2:1.5 e2:0.5 -:2 e2:0.5 e2:0.5 -:1 f2:2 | e2:1.5 e2:0.5 -:2 a#2:1 a2:1 g2:2 | f2:1.5 f2:0.5 -:2 f2:0.5 f2:0.5 -:1 g2:2 | e2:4 a#2:4 | e2:1.5 e2:0.5 -:2 e2:0.5 e2:0.5 -:1 f2:2 | e2:1.5 e2:0.5 -:2 a#2:1 a2:1 g2:2 | c2:1.5 c2:0.5 c2:2 d2:1.5 d2:0.5 d2:2 | b1:2 b1:2 b1:1 b1:1 b1:1 b1:1'
piece('foundry-fight-6', 'Time and a Half', 'the hammers have found a guitar', key='E minor', speed=.17, hall=(1.5, .9), bite=3., air=2.5, levels={**LEVELS, 'riff': -1.5, 'kit': 0}, **SAME, end=hit('e') + ' axe:e2 crash:',
  form='''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  a : - / g1 gb ch k2 / dyn=1.1 fill=fl
  A : ~men-1+~cello-1 / g1 gb k1 / dyn=1.3 fill=fl
  A : ~solo / g1 gb k1 / 2nd=solo dyn=1.4 fill=fl
  B : ~women+~violins+~men-1 / g2 gc k2 / pad=low dyn=1.5 fill=fl
  d : - / g3 gd kd ch / dyn=1.1>1.2 fill=fl
  H=a : ~women+~men-1 / so g1 gb k3 / dyn=1.45 fill=fl
  A+2 : ~solo+~violins / g1 gb k3 / 2nd=solo dyn=1.5 fill=fl
  B+2 : ~women+~violins+~men-1+solo / g2 gc k3 ch / pad=low dyn=1.6 fill=fl
  B+3 : ~women+~violins+~men-1+solo / g2 gc k3 ch br / pad=low+choir dyn=1.7 fill=fl''',
  A='e5:3 b4:3 g5:2 | e5:3 f#5 g5:4 | c5:3 e5:3 a5:2 | f#5:4 d#5:4 | e5:3 g5:3 b5:2 | b5:3 a5 g5:4 | e5:3 c5:3 a4:2 | b4:8', a='Em C Am B Em G Am B',
  B='b5:6 g5:2 | a5:6 f#5:2 | g5:6 e5:2 | d5:8 | c5:3 e5:3 a5:2 | g5:3 e5:3 b4:2 | c5:3 e5:3 g5:2 | f#5:4 d#5:4', b='Em D C G Am Em C B',
  H='b4:8 | c5:8 | c5:8 | d#5:8 | e5:8 | d5:8 | e5:8 | f#5:8', l='E5 E5', d='Em Em F Em Em Em C B',
  g1='riff axe ' + riff1, gb='riff growl ' + riff1, g2='riff axe ' + open1, gc='riff growl ' + open1, g3='riff axe ' + drop1, gd='riff growl ' + drop1,
  so='arp solo 64-88 r.6 | ' + ' '.join(f'{k / 2:g}:{s}' for k, s in enumerate((0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 5))) + ' | ' + ' '.join(f'{k / 2:g}:{s}' for k, s in enumerate((5, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1, 3, 2, 1, 0, 1))),
  k1=f'kit kick 0:1 1:.7 1.5:.7 3:.7 4:1 5:.7 5.5:.7 ; snare 2:1 6:1 ; hat {every(1, 8, .7)} ; crash 0:.5 | kick 0:1 1:.7 1.5:.7 3:.7 4:1 5:.7 5.5:.7 7:.7 ; snare 2:1 6:1 7.5:.4 ; hat {every(1, 8, .7)}',
  k2='kit kick 0:1 1.5:.7 3:.8 4:.9 5.5:.7 ; snare 2:1 6:1 ; open 0:.7 2:.6 4:.7 6:.6 ; crash 0:.7 ; war 0:.6 | kick 0:1 1.5:.7 3:.8 4:.9 5:.7 7:.8 ; snare 2:1 6:1 ; open 0:.7 2:.6 4:.7 6:.6',
  k3=f'kit kick {every(.5, 8, .75)} ; snare 2:1 6:1 ; ride {every(1, 8, .6)} ; crash 0:.7 ; war 0:.6 | kick {every(.5, 8, .75)} ; snare 2:1 6:1 7.5:.5 ; ride {every(1, 8, .6)} ; crash 0:.4',
  kd='kit kick 0:1 1.5:.9 4:.7 4.5:.8 6:.8 ; snare 4:1 ; crash 0:.7 4:.5 ; war 0:.9 4:.5 ; sub 0:.8 ; anvil 6:.4 | kick 0:1 1.5:.9 4:.6 5:.7 6:.8 ; snare 4:1 ; open 0:.6 2:.6 4:.6 6:.6 ; war 0:.8 6:.5',
  fl='kit snare 0:.9 0.5:.5 1:.6 1.5:.8 ; tomh 2:.9 2.5:.6 3:.8 3.5:.7 4:.9 ; toml 4.5:.7 5:.9 5.5:.7 6:1 6.5:.8 7:1 7.5:.9 ; kick 0:1 2:.8 4:.8 6:1 7:.9',
  lr=f'kit hat {every(1, 8, .5)} ; tomh {every(1, 8, .3)} | snare {" ".join(f"{k / 2:g}:{.3 + .045 * k:.2f}" for k in range(16))} ; kick 4:.8 5:.8 6:.9 7:1',
  ch='stab chant:48-60 shout:60-72 | 0:1 3:.9 6:.9 | 0:1 3:.9', br='stab hstac:50-62 bstac:43-55 tstac:31-43 | 0:1 3:.9 6:.8')

# --- synthesizers
run16 = lambda *s: ' '.join(f'{k / 2:g}:{x}' for k, x in enumerate(s))
piece('stardeck-fight-6', 'Autopilot Is Enjoying This', 'a chase down a tunnel of lights that has no other end', key='C minor', speed=.2143, hall=(2., 1.), bite=3., air=3., levels={**LEVELS, 'arp': -5.5, 'bass': -4}, **SAME, end=hit('c') + ' supers:c3,g3,c4,eb4 thump:',
  form='''
  l : - / lr a1 / pad=trem dyn=.15>1.3 swell=cymbal
  J=a : ~violins+~women+~laser / bl a1 st k1 / pad=low dyn=1.5 fill=fl
  A : ~laser / bl a1 k1 / pad=soft dyn=1.35 fill=fl
  A : ~laser+~violins / bl a2 st k2 / with=H@~cello-1 dyn=1.45 fill=fl
  B : ~women+~men-1+~violins / bl a2 st k2 / pad=wide dyn=1.5 fill=fl
  H=a : ~men-1+~cello-1 / bl a1 ch dr / dyn=1.3>1.5 fill=ro swell=cymbal
  A+2 : ~laser+~violins+~violins-1 / bl a2 st k2 cs / with=H@~women dyn=1.5 fill=fl
  B+2 : ~women+~men-1+~laser / bl a2 st k2 ch cs / pad=wide dyn=1.6 fill=fl
  A+3 : ~laser+~violins+~women / bl a2 a1 st k2 ch cs / with=H@~men-1 pad=low dyn=1.7 fill=fl''',
  A='c5:3 g5:3 eb5:2 | c5:3 ab5:3 g5:2 | g5:3 bb5:3 g5:2 | f5:6 d5:2 | c5:3 g5:3 c6:2 | ab5:3 g5 eb5:4 | f5:3 ab5:3 c6:2 | b5:4 g5:4', a='Cm Ab Eb Bb Cm Ab Fm G',
  B='eb5:4 c5:4 | f5:4 d5:4 | g5:6 eb5:2 | bb5:8 | ab5:4 eb5:4 | bb5:4 f5:4 | b5:4 d5:4 | g5:8', b='Ab Bb Cm Eb Ab Bb G G',
  H='g4:8 | ab4:8 | bb4:8 | bb4:8 | c5:8 | c5:8 | c5:8 | d5:8', J='c5:8 | eb5:8 | g5:8 | f5:4 bb5:4 | g5:8 | ab5:8 | c6:8 | b5:8', l='C5 C5',
  bl='arp pulse 36-48 r.45 | 0.5:0 1:0 1.5:0 2.5:0 3:0 3.5:0 4.5:0 5:0 5.5:0 6.5:0 7:0 7.5:0',
  a1='arp blip 60-88 r.5 | ' + run16(0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 5, 4, 3, 2), a2='arp blip 67-94 r.5 | ' + run16(0, 3, 1, 3, 2, 3, 1, 3, 0, 4, 1, 4, 2, 4, 3, 1) + ' | ' + run16(4, 1, 3, 1, 2, 1, 3, 1, 5, 2, 4, 2, 3, 2, 4, 2),
  st='stab supers:55-67 supers:60-72 supers:43-55 | 0:1 1.5:.8 3:.9 4.5:.8 6:.9 | 0:1 1.5:.8 3:.9 6:.9 7:.7', cs='arp cspic 36-52 r.6 | ' + every(1, 8, 0),
  k1='kit thump 0:1 2:1 4:1 6:1 ; snare 2:.7 6:.7 ; clap 2:.6 6:.6 ; hat 1:.7 3:.7 5:.7 7:.7',
  k2=f'kit thump 0:1 2:1 4:1 6:1 ; snare 2:.9 6:.9 ; clap 2:.8 6:.8 ; open 1:.7 3:.7 5:.7 7:.7 ; hat {every(.5, 8, .4)} ; crash 0:.6 ; war 0:.5 | thump 0:1 2:1 4:1 6:1 7.5:.6 ; snare 2:.9 6:.9 7:.4 ; clap 2:.8 6:.8 ; open 1:.7 3:.7 5:.7 7:.7 ; hat {every(.5, 8, .4)}',
  dr='kit thump 0:1 3:.9 6:.9 ; war 0:.9 3:.7 6:.8 ; tenors 4:.5 4.5:.4 5:.5 7:.6 7.5:.5 ; clap 4:.8', ro='kit snare ' + ' '.join(f'{k / 2:g}:{.35 + .04 * k:.2f}' for k in range(16)) + ' ; thump 0:1 2:1 4:1 5:1 6:1 7:1',
  fl='kit thump 0:1 2:1 4:1 6:1 ; tomh 3:.8 3.5:.7 4:.9 4.5:.7 ; toml 5:.9 5.5:.8 6:1 6.5:.8 7:1 7.5:.9 ; snare 2:.9 6:.8 7:.8',
  lr='kit thump 0:.7 2:.8 4:.9 6:1 | thump 0:1 2:1 4:1 5:1 6:1 7:1 ; snare ' + ' '.join(f'{k / 2:g}:{.3 + .04 * k:.2f}' for k in range(16)), ch='stab chant:48-60 shout:60-72 | 0:1 3:.9 6:.9')

# --- a western
piece('desert-fight-6', 'One of Us Is Early', 'noon, two shadows, and a horse that has seen this before', key='D harm', speed=.16, hall=(2.8, .9), bite=5., air=3., levels={**LEVELS, 'hand': -5, 'riff': -2.5}, **SAME, end=hit('d') + ' whip: toll:d5 twang:d3',
  **drive((3, 3, 2)), form='''
  l : - / lr to / pad=trem dyn=.15>1.3 swell=cymbal
  J=a : ~harmonica+~women+~violins / tw e2 ch hy / pad=low bass=tuba:0 dyn=1.55 tempo=.9 fill=fl
  A : ~harmonica / tw hy ga to / bass=bass:0,4 dyn=1.3 fill=fl
  A : ~harmonica+~men-1 / tw hy cs ga wh / with=H@~cello-1 bass=bass:0,4 dyn=1.4 fill=fl
  B : ~trumpet+~women / tb hy cs gb wh to / pad=low bass=tuba:0 dyn=1.5 fill=fl
  a : - / tw co ga d1 to / tempo=1.03 dyn=.95>1.1 fill=fl
  A : ~violins+~men-1 / tw hy cs bs gb wh ch / with=H@~harmonica bass=tuba:0 dyn=1.5 tempo=1.05 fill=fl
  B : ~trumpet+~women+~violins / tb hy cs bs vi gb wh / bass=tuba:0 pad=low dyn=1.55 tempo=1.08 fill=fl
  A+2 : ~harmonica+~violins+~men-1 / tw hy cs bs vs d2 ch wh / with=H@~women bass=tuba:0 dyn=1.6 tempo=1.12 fill=fl
  B+2 : ~trumpet+~women+~violins+~men-1 / tb hy cs bs vi br d2 gb wh / bass=tuba:0 pad=low+choir dyn=1.7 tempo=1.12 fill=fl''',
  A='d5 e5 f5:4 e5:2 | d5:2 a4:6 | e5 f5 g5:4 f5:2 | e5:2 c5:6 | d5 e5 f5:4 a5:2 | g5:2 f5:2 d5:4 | e5:3 f5 e5:2 d5:2 | c#5:8', a='Dm Dm C C Bb Bb A A',
  B='a5:6 f5:2 | c6:6 a5:2 | g5:6 e5:2 | d5:8 | bb5:4 a5:2 g5:2 | a5:4 f5:4 | e5:3 f5:3 g5:2 | a5:8', b='Dm F C Gm Bb F A A',
  H='a4:8 | d5:8 | g4:8 | c5:8 | bb4:8 | d5:8 | c#5:8 | e5:8', J='d5:8 | f5:4 a5:4 | g5:8 | e5:4 g5:4 | f5:8 | bb5:8 | a5:8 | e5:4 a5:4', l='D5 D5',
  tw='riff twang d3 d3 a3 d3 f3:2 e3:2 | d3 d3 a3 d3 c3:2 d3:2 | c3 c3 g3 c3 e3:2 d3:2 | c3 c3 g3 c3 bb2:2 c3:2 | bb2 bb2 f3 bb2 d3:2 c3:2 | bb2 bb2 f3 bb2 a2:2 bb2:2 | a2 a2 e3 a2 c#3:2 e3:2 | a2 a2 e3 a2 g3:2 e3:2',
  tb='arp twang 45-66 r2 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', hy='hand lute | 0b 2s 3s.6 4f 6s 7s.6',
  e2='kit war 0:1 3:.6 6:.7 ; sub 0:1 ; crash 0:1 ; whip 0:1 ; rope 2:.4 2.5:.5 3:.6 6:.6 6.5:.5 7:.7 | war 0:1 3:.7 6:.8 ; rope 4:.5 4.5:.5 5:.6 5.5:.6 6:.7 6.5:.7 7:.8 7.5:.8',
  ga='kit rope 0:.8 1:.4 1.5:.5 2:.8 3:.4 3.5:.5 4:.8 5:.4 5.5:.5 6:.8 7:.4 7.5:.5 ; giant 0:.7 4:.6 ; tamb 2:.4 6:.4 ; block 0:.4 1:.2 1.5:.3 4:.4 5:.2 5.5:.3',
  gb='kit rope 0:.8 1:.4 1.5:.5 2:1 3:.4 3.5:.5 4:.8 5:.4 5.5:.5 6:1 7:.4 7.5:.5 ; war 0:1 4:.8 ; sub 0:.7 ; tamb 2:.5 6:.5 ; crash 0:.4',
  wh='kit whip 6:1 | tamb 0:.1 | whip 2:.9 ; anvil 6:.3 | tamb 0:.1', to='arp toll 62-74 r7 | 0:0 | - | 0:0 | -',
  lr='kit rope 0:.3 1:.2 1.5:.3 2:.4 3:.2 3.5:.3 4:.5 5:.3 5.5:.4 6:.6 7:.4 7.5:.5 | rope 0:.6 1:.5 1.5:.6 2:.7 3:.6 3.5:.7 4:.8 5:.7 5.5:.8 6:.9 ; whip 7:1')

# --- a dance on deck
piece('galleon-fight-6', 'Swords First, Then Partners', 'the band was told to keep playing, whatever happens', key='B minor', speed=.15, hall=(1.7, .95), bite=4., air=2.5, levels={**LEVELS, 'hand': -5}, **SAME, end=hit('b') + ' bag:b2 fiddle:b4',
  **drive((4, 4)), form='''
  l : - / lr / pad=trem drone=bag:b2 dyn=.15>1.3 swell=cymbal
  C : ~men-1+~women+~violins / re st hl ch / pad=low bass=tuba:0 drone=bag:b2 dyn=1.55 tempo=.92 fill=fl
  A : fiddle / re hl st / bass=bass:0,4 dyn=1.3 fill=fl
  A : fiddle+chanter / re hl st cs / drone=bag:b2 bass=bass:0,4 dyn=1.4 fill=fl
  B : fiddle+tenor / re hl st cs cl / bass=bass:0,4 dyn=1.4 fill=fl
  C : ~men-1+~women+~cello-1 / re st hl cs vs ch / with=A@fiddle bass=tuba:0 dyn=1.5 fill=fl
  c : - / dr st cl co / drone=bag:b2 dyn=1>1.15 tempo=1.03 fill=fl
  A : chanter+fiddle+violins / re hl st cs bs cl d1 / drone=bag:b2 bass=tuba:0 dyn=1.5 tempo=1.05 fill=fl
  B : fiddle+chanter+violins / re hl st cs bs cl d2 br / bass=tuba:0 dyn=1.55 tempo=1.08 fill=fl
  C : ~women+~men-1+~violins / re hl st cs bs vi ch d2 / with=A@fiddle+chanter bass=tuba:0 pad=low dyn=1.6 tempo=1.1 fill=fl
  A+2 : fiddle+chanter+violins+tenor / re hl st cs bs vs ch d2 br / bass=tuba:0 pad=low+choir dyn=1.7 tempo=1.15 fill=fl''',
  A='b4 f#5 f#5 e5 f#5:2 d5 b4 | a4 e5 e5 d5 e5 c#5 a4:2 | b4 c#5 d5 e5 f#5 g5 a5 f#5 | e5 d5 c#5 e5 d5 b4 b4:2 | g5:2 f#5 g5 a5 g5 f#5 e5 | f#5:2 e5 f#5 d5 c#5 b4:2 | d5 b4 d5 g5 f#5 d5 e5 c#5 | b4:2 b4 a4 b4:4', a='Bm A D Bm G Bm G/A Bm',
  B='f#5 a5 a5 f#5 a5:2 f#5 d5 | e5 g5 g5 e5 g5:2 e5 c#5 | d5 f#5 f#5 d5 f#5:2 d5 b4 | c#5 e5 a4 c#5 e5:2 c#5 a4 | b4 d5 g5 d5 b4:2 d5 g5 | f#5 d5 b4 d5 f#5:2 a5:2 | g5 f#5 e5 d5 c#5 d5 e5 c#5 | b4:2 f#5:2 b4:4', b='D Em Bm A G Bm A Bm',
  C='b4:4 f#5:4 | e5:4 a4:4 | d5:2 e5:2 f#5:4 | b4:8 | g5:4 d5:4 | f#5:4 d5:4 | b4:2 d5:2 c#5:4 | b4:8', c='Bm A D Bm G Bm G/A Bm', l='B5 B5',
  re='kit frame 0:1 1:.4 1.5:.35 2:.7 3:.5 4:.9 5:.4 5.5:.35 6:.7 7:.5 ; tamb 2:.35 6:.35 | frame 0:1 1:.4 2:.7 2.5:.4 3:.5 4:.9 5:.5 6:.7 6.5:.45 7:.6 7.5:.45 ; tamb 2:.35 6:.35',
  st='kit war 0:.9 4:.7 ; sub 0:.5', cl='kit clap 2:1 6:1 ; clack 2:.7 6:.7 | clap 2:1 6:1 7:.7 ; clack 2:.7 6:.7', hl='hand lute | 0b 1s.4 2s 3s.6 4f 5s.4 6s 7s.6',
  lr='kit frame ' + ' '.join(f'{k / 2:g}:{.2 + .02 * k:.2f}' for k in range(16)) + ' | frame ' + ' '.join(f'{k / 2:g}:{.5 + .03 * k:.2f}' for k in range(16)) + ' ; war 4:.7 6:.8 7:.9 ; clap 4:.7 5:.7 6:.9 7:1')
