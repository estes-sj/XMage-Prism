"""More last-fight songs in the styles of styles.py: guitars, machines, surf, reels, waltzes, great drums and a big band.
A song brings its tunes, its chords and its riffs; the kit and the form come from the style."""
from band import GUESTS, Voice, under, bell
import band
from books.finale import NAMES, alarm, drive, hit, rise
from books.styles import LEVELS, SAME
from studio import piece
from tunes import chords, low

SAX = band.V + 'Aerophones/Reed Aerophones/Tenor Saxophone/'
GUESTS.update(sax=lambda: Voice(SAX + 'Vibrato', skip=.03, attack=.03, release=.12), tenors_=lambda: Voice(SAX + 'Staccato', ('_vl2_',), release=.1))
band.STAGE.update(sax=(.1, 1.1, .4), tenors_=(.3, .8, .35))
band.EQ.update(sax=lambda f: under(f, 110) + bell(f, 1200, 2, 1))

at = lambda e: f'{e:g}'
row = lambda who, places: f'{who} ' + ' '.join(f'{e:g}:{w:.2f}' for e, w in places)


def over(who, harmony, bars, lo=33):
    """A riff on every chord: a bar is 'half steps above the root:length', and the bars take turns."""
    out = []
    for k, r in enumerate(chords(harmony)):
        root = low(r[0][0], lo)
        words = []
        for w in bars[k % len(bars)].split():
            step, _, long = w.partition(':')
            m = None if step == '-' else root + int(step)
            words.append(('-' if m is None else NAMES[m % 12] + str(m // 12 - 1)) + ':' + (long or '1'))
        out.append(' '.join(words))
    return f'riff {who} ' + ' | '.join(out)


def rock(groups, back, push):
    """A drummer: k1 steady, k2 open, k3 with both feet, kd slow and heavy, fl round the drums, lr into the song."""
    size = sum(groups)
    starts = [sum(groups[:k]) for k in range(len(groups))]
    halves = [k / 2 for k in range(2 * size)]
    kicks = sorted({(e, .7) for e in push if e not in starts} | {(e, 1) for e in starts if e not in back})
    snare = [(e, 1) for e in back]
    steps = [(e, .75 if e in starts else .55) for e in range(size)]
    half = max(starts, key=lambda s: -abs(s - size / 2))
    n = len(halves)
    fill = [(e, .6 + .4 * k / n) for k, e in enumerate(halves)]
    cut = n // 4
    return dict(
        k1=f"kit {row('kick', kicks)} ; {row('snare', snare)} ; {row('hat', steps)} ; crash 0:.5 | {row('kick', kicks + [(size - 1, .7)])} ; {row('snare', snare + [(size - .5, .4)])} ; {row('hat', steps)}",
        k2=f"kit {row('kick', kicks)} ; {row('snare', snare)} ; {row('open', [(e, .65) for e in range(0, size, 2)])} ; crash 0:.7 ; war 0:.6 | {row('kick', kicks + [(size - 1, .8)])} ; {row('snare', snare)} ; {row('open', [(e, .65) for e in range(0, size, 2)])}",
        k3=f"kit {row('kick', [(e, .75) for e in halves])} ; {row('snare', snare)} ; {row('ride', steps)} ; crash 0:.7 ; war 0:.6 | {row('kick', [(e, .75) for e in halves])} ; {row('snare', snare + [(size - .5, .5)])} ; {row('ride', steps)} ; crash 0:.4",
        kd=f"kit kick 0:1 1.5:.9 {size - 2}:.8 ; snare {half}:1 ; crash 0:.7 {half}:.5 ; war 0:.9 {half}:.5 ; sub 0:.8 | kick 0:1 1.5:.9 {size - 1}:.8 ; snare {half}:1 ; {row('open', [(e, .6) for e in range(0, size, 2)])} ; war 0:.8",
        fl=f"kit {row('snare', fill[:cut])} ; {row('tomh', fill[cut:2 * cut])} ; {row('toml', fill[2 * cut:])} ; kick 0:1 {size // 2}:.8 {size - 1}:.9",
        lr=f"kit {row('hat', [(e, .5) for e in range(size)])} ; {row('tomh', [(e, .3) for e in range(size)])} | {row('snare', [(e, .3 + .7 * k / n) for k, e in enumerate(halves)])} ; {row('kick', [(e, .8) for e in range(size // 2, size)])}")


def club(groups, back):
    """The same for a machine: a thump on every beat."""
    size = sum(groups)
    beats = list(range(0, size, 2)) if size % 2 == 0 and groups != (3, 3) else [sum(groups[:k]) for k in range(len(groups))]
    halves = [k / 2 for k in range(2 * size)]
    off = [e for e in range(size) if e not in beats]
    thump, snare = [(e, 1) for e in beats], [(e, .9) for e in back]
    roll = [(e, .3 + .65 * e / size) for e in halves]
    return dict(
        k1=f"kit {row('thump', thump)} ; {row('snare', [(e, .7) for e in back])} ; {row('clap', [(e, .6) for e in back])} ; {row('hat', [(e, .7) for e in off])}",
        k2=f"kit {row('thump', thump)} ; {row('snare', snare)} ; {row('clap', snare)} ; {row('open', [(e, .7) for e in off])} ; {row('hat', [(e, .4) for e in halves])} ; crash 0:.6 ; war 0:.5 | {row('thump', thump + [(size - .5, .6)])} ; {row('snare', snare)} ; {row('clap', snare)} ; {row('open', [(e, .7) for e in off])} ; {row('hat', [(e, .4) for e in halves])}",
        k3=f"kit {row('thump', thump)} ; {row('snare', snare)} ; {row('clap', snare)} ; {row('open', [(e, .7) for e in off])} ; {row('hat', [(e, .45) for e in halves])} ; crash 0:.7 ; {row('war', [(beats[0], .7), (beats[-1], .5)])} ; {row('tenors', [(e, .3 + .3 * e / size) for e in halves if e % 1])}",
        kd=f"kit {row('war', [(0, .9), (beats[-1], .8)])} ; {row('thump', [(0, 1), (1.5, .8), (beats[-1], .9)])} ; {row('tenors', roll[size:])} ; clap {back[-1]}:.8",
        fl=f"kit {row('thump', thump)} ; {row('snare', roll)} ; {row('toml', [(e, .8) for e in halves[-4:]])}",
        lr=f"kit {row('thump', thump)} | {row('thump', [(e, 1) for e in range(size)])} ; {row('snare', roll)}",
        bl='arp pulse 33-45 r.45 | ' + ' '.join(f'{e:g}:0' for e in halves if e not in beats))


FORMS = dict(
    metal='''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  a : - / g1 gb ch k2 / dyn=1.1 fill=fl
  A : ~{lo} / g1 gb k1 c1 / dyn=1.3 fill=fl
  A : ~solo / g1 gb k1 c1 / 2nd=solo dyn=1.4 fill=fl
  B : ~women+~violins+~men-1 / g2 gc k2 / pad=low dyn=1.5 fill=fl
  a : - / g3 gd kd co c2 / dyn=1.1>1.2 fill=fl
  H=a : ~women+~men-1 / so g1 gb k3 / dyn=1.45 fill=fl
  A+{m} : ~solo+~{hi} / g1 gb k3 c1 / 2nd=solo dyn=1.5 fill=fl
  B+{m} : ~women+~violins+~men-1+~{hi} / g2 gc k3 ch / pad=low dyn=1.6 fill=fl
  B+{u} : ~women+~violins+~men-1+solo / g2 gc k3 ch br c2 / pad=low+choir dyn=1.7 fill=fl''',
    # the room's own player leads, the guitars carry
    folk='''
  l : - / lr c1 / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~{hi}+~violins+~women / g2 gc k2 ch / pad=low dyn=1.5 fill=fl
  A : {hi} / g1 gb k1 c1 / dyn=1.35 fill=fl
  A : {hi}+violins / g1 gb k1 c1 cl / with=H@~men-1 dyn=1.4 fill=fl
  B : ~men-1+~{lo} / g2 gc k2 c2 / dyn=1.45 fill=fl
  a : - / g3 gd d1 co cl c1 / dyn=1>1.2 fill=fl
  B : ~women+~men-1+~{hi} / g2 gc k3 c2 / pad=low dyn=1.5 fill=fl
  A+{m} : {hi}+solo / g1 gb k3 c1 cl / with=H@~women dyn=1.55 fill=fl
  A+{m} : solo+{hi} / g1 gb k3 c1 / 2nd=solo with=H@~women dyn=1.6 fill=fl
  B+{u} : ~women+~men-1+~violins+~{hi} / g2 gc k3 ch br c2 / pad=low+choir dyn=1.65 fill=fl
  A+{u} : {hi}+solo+violins / g1 gb k3 ch c1 cl / with=H@~women+~men-1 dyn=1.7 fill=fl''',
    synth='''
  l : - / lr a1 / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~violins+~women+~{hi} / bl a1 st k1 / pad=low dyn=1.5 fill=fl
  A : ~{hi} / bl a1 k1 c1 / pad=soft dyn=1.35 fill=fl
  A : ~laser+~{hi} / bl a2 st k2 / with=H@~cello-1 dyn=1.45 fill=fl
  B : ~women+~men-1+~violins / bl a2 st k2 c1 / pad=wide dyn=1.5 fill=fl
  H=a : ~men-1+~{lo} / bl a1 ch kd c2 / dyn=1.3>1.5 fill=fl swell=cymbal
  A+{m} : ~laser+~{hi}+~violins-1 / bl a2 st k2 cs / with=H@~women dyn=1.5 fill=fl
  B+{m} : ~women+~men-1+~laser / bl a2 st k3 ch cs c1 / pad=wide dyn=1.6 fill=fl
  A+{u} : ~laser+~violins+~{hi} / bl a2 a1 st k3 ch cs c2 / with=H@~men-1 pad=low dyn=1.7 fill=fl''',
    # colder: the bass alone first, guitars at the end
    dark='''
  l : - / lr bl / pad=trem dyn=.15>1.3 swell=cymbal
  a : - / bl a1 st k2 co / pad=dark dyn=1.05 fill=fl
  A : ~{lo} / bl a1 k1 c1 / pad=low dyn=1.35 fill=fl
  B : ~{hi} / bl a2 k2 c2 / pad=glass with=H2@~men-1 dyn=1.4 fill=fl
  A : ~women+~violins / bl a1 st k2 cs c1 / dyn=1.5 fill=fl
  a : - / g3 gd kd co a1 / dyn=1.1>1.25 fill=fl swell=cymbal
  B+{m} : ~laser+~{hi} / bl a2 st k3 cs c2 / with=H2@~women dyn=1.5 fill=fl
  A+{m} : ~women+~men-1+~violins / g1 bl a2 k3 c1 / pad=low dyn=1.6 fill=fl
  B+{u} : ~violins+~women+~laser / g2 bl a2 k3 ch c2 / pad=low+choir with=H2@~men-1 dyn=1.7 fill=fl
  A+{u} : ~laser+~women+~men-1+~violins / g1 bl a2 st k3 ch br c1 / dyn=1.7 fill=fl''',
    surf='''
  l : - / lr tw / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~women+~violins+~{hi} / tw gb k2 ch / pad=low dyn=1.5 fill=fl
  A : twang / hy gb ks c1 / dyn=1.35 fill=fl
  A : twang+{hi} / hy gb ks c1 / dyn=1.4 fill=fl
  B : ~{hi} / tw gb k2 c2 / pad=high dyn=1.45 fill=fl
  a : - / tw gb d1 co c1 / dyn=1>1.15 fill=fl
  A+{m} : twang+solo / hy gb ks g2 c1 / with=H@~women dyn=1.5 fill=fl
  B+{m} : ~women+~{hi}+~men-1 / tw gb k2 g2 c2 ch / pad=low dyn=1.6 fill=fl
  A+{u} : twang+solo+violins / hy gb k3 g2 c1 br / with=H@~women+~men-1 pad=low dyn=1.7 fill=fl''',
    reel='''
  l : - / lr st / pad=trem dyn=.15>1.3 swell=cymbal
  C : ~men-1+~women+~violins / re st hy ch / pad=low bass=tuba:0 dyn=1.55 fill=fl
  A : {hi} / re hy st / bass=bass:0,4 dyn=1.3 fill=fl
  A : {hi}+{lo} / re hy st cl / bass=bass:0,4 dyn=1.4 fill=fl
  B : {lo}+{hi} / re hy st cs c1 / bass=bass:0,4 dyn=1.4 fill=fl
  C : ~men-1+~women+~cello-1 / re st hy cs vs ch / with=A@{hi} bass=tuba:0 dyn=1.5 fill=fl
  c : - / d1 st cl co / dyn=1>1.15 fill=fl
  A : {hi}+violins / re hy k1 cs bs cl / bass=tuba:0 dyn=1.5 fill=fl
  B : {hi}+{lo}+violins / re hy k1 cs bs cl br / bass=tuba:0 dyn=1.55 fill=fl
  C : ~women+~men-1+~violins / re hy k2 cs bs vi ch / with=A@{hi} bass=tuba:0 pad=low dyn=1.6 fill=fl
  A+{u} : {hi}+violins+solo / re hy k3 cs bs ch br cl / with=H@~women bass=tuba:0 pad=low+choir dyn=1.7 fill=fl''',
    # round and round, a little faster at every turn
    waltz='''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~violins+~women+~{hi} / oo wz ch / pad=low bass=tuba:0 dyn=1.5 fill=fl
  A : {hi} / oo wz c1 / bass=tuba:0 dyn=1.3 fill=fl
  A : {hi}+violins / oo wz c1 / bass=tuba:0 with=H@~cello-1 dyn=1.4 fill=fl
  B : ~violins+~viola-1 / oo wz c2 vs / bass=tuba:0 dyn=1.4 fill=fl
  B : ~women+~men-1 / oo w2 c2 cs / bass=tuba:0 pad=organ tempo=1.05 dyn=1.5 fill=fl
  a : - / g3 gd kd co c1 / tempo=1.05 dyn=1>1.2 fill=fl
  A+{m} : {hi}+solo / oo w2 g2 c1 / bass=tuba:0 tempo=1.1 dyn=1.5 fill=fl
  B+{m} : ~violins+~women+~{lo} / oo w2 g2 c2 cs / bass=tuba:0 pad=organ tempo=1.15 dyn=1.55 fill=fl
  A+{m} : violins+{hi}+solo / oo k3 g2 c1 vi / bass=tuba:0 with=H@~women+~men-1 tempo=1.2 dyn=1.6 fill=fl
  B+{u} : ~women+~violins+~men-1+solo / oo k3 g2 c2 ch cs / bass=tuba:0 pad=low+organ tempo=1.27 dyn=1.65 fill=fl
  A+{u} : violins+{hi}+solo+~violins-1 / oo k3 g2 c1 ch br / bass=tuba:0 pad=organ with=H@~women+~men-1 tempo=1.34 dyn=1.7 fill=fl''',
    taiko='''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~{hi}+~women+~men-1 / tk ch c1 / pad=low bass=tuba:0 dyn=1.55 fill=fl
  i : - / dr ch / dyn=1.1>1.25 fill=fl
  A : {hi} / tk c1 / drone={dr} dyn=1.35 fill=fl
  A : {hi}+{lo} / tk c1 cs ch / drone={dr} dyn=1.45 fill=fl
  B : ~men-1+~women / dr c2 bs / pad=low bass=tuba:0 dyn=1.5 fill=fl
  i : - / dr co g3 gd / dyn=1.15>1.3 fill=fl swell=thunder
  A+{m} : {hi}+~violins / dr g1 gb c1 cs / with=H@~men-1 dyn=1.55 fill=fl
  B+{m} : ~women+~men-1+~violins / dr g2 gc c2 cs vs / pad=low dyn=1.6 fill=fl
  i+{u} : - / dr ch br g1 gb / dyn=1.3>1.5 fill=fl swell=thunder
  A+{u} : {hi}+~violins+solo / dr k2 g1 gb c1 cs ch / with=H@~women+~men-1 pad=low dyn=1.7 fill=fl''',
    swing='''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~trumpet+~{hi}+~violins / sw bb / pad=brass walk dyn=1.5 fill=fl
  A : {hi} / sw c1 / walk dyn=1.35 fill=fl
  A : {hi}+{lo} / sw bb c1 / walk dyn=1.4 fill=fl
  B : trumpet+tenors_-1 / sw bb c2 / walk dyn=1.45 fill=fl
  A : {hi}+trumpet / sw bb c1 / walk with=H@~violins dyn=1.5 fill=fl
  a : - / g3 gd kd bb co / dyn=1>1.2 fill=fl
  B+{m} : ~violins+~women+{hi} / sw s2 bb c2 / walk pad=high dyn=1.55 fill=fl
  A+{m} : {hi}+solo / sw s2 bb g2 c1 / walk with=H@~women dyn=1.6 fill=fl
  B+{u} : trumpet+~women+~violins+~men-1 / sw s2 bb g2 c2 ch / walk pad=brass dyn=1.65 fill=fl
  A+{u} : {hi}+trumpet+solo / sw s2 bb g2 c1 ch / walk with=H@~women+~men-1 pad=high dyn=1.7 fill=fl''',
    # two stamps and a clap, and everybody in the stands knows the words
    stomp='''
  l : - / sc / dyn=.6>1.2 swell=cymbal
  A : ~men-1+~men / sc ch / bass=tuba:0 dyn=1.5 fill=sf
  A : ~men-1+~women+~{lo} / sc c1 / bass=tuba:0 dyn=1.5 fill=sf
  B : ~women+~men-1+~violins / g2 gc sc k2 / pad=low dyn=1.5 fill=fl
  A : ~solo / g1 gb sc c1 / with=H@~men-1 dyn=1.45 fill=sf
  a : - / sc co d1 c2 / dyn=1>1.15 fill=sf
  H=a : ~women+~men-1 / so g1 gb k1 / dyn=1.45 fill=fl
  B+{m} : ~women+~men-1+~{hi} / g2 gc sc k2 c2 / pad=low+brass dyn=1.6 fill=fl
  A+{m} : ~men-1+~women+~violins+~solo / g1 gb sc k2 ch br / pad=low dyn=1.65 fill=fl
  A+{u} : ~men-1+~women+~violins+~{hi} / g1 gb sc k3 ch br c1 / 2nd=solo pad=low+choir dyn=1.7 fill=fl''')

# how the guitars ring, slow and open, and how they stop
OPEN = {8: '0:3 0:3 0:2', 6: '0:3 0:3', 7: '0:2 0:2 0:3'}
STOP = {8: ('0:1.5 0:0.5 -:2 0:0.5 0:0.5 -:1 1:2', '0:1.5 0:0.5 -:2 6:1 5:1 3:2'), 6: ('0:1.5 0:0.5 -:1 0:1 1:2', '0:1.5 0:0.5 -:1 6:1 5:1 3:1'), 7: ('0:1.5 0:0.5 -:2 0:0.5 0:0.5 1:2', '0:1.5 0:0.5 -:1 6:1 5:1 3:2')}
RUN = ((0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 5), (5, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1, 3, 2, 1, 0, 1))


def hold(harmony, size, lo):
    """A slow second voice: the nearest tone of each chord that is not its root."""
    out, now = [], lo + 5
    for r in chords(harmony):
        root, notes = r[0]
        now = min((m for m in range(lo, lo + 13) if m % 12 in notes and m % 12 != root), key=lambda m: (abs(m - now), m))
        out.append(f'{NAMES[now % 12]}{now // 12 - 1}:{size}')
    return ' | '.join(out)


def styled(name, title, about, form, key, speed, groups, back, hi, lo, riff=('0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 3:1.5 2:1.5 0:1',), push=(1, 1.5, 3, 5.5), u=3, machine=False, more={}, **own):
    root, mode = key.lower().split()
    size = sum(groups)
    first = own['c' if form == 'reel' else 'a'].split()
    i = own.pop('i', ' '.join(x.split('/')[0] for x in own['a'].split()[:4]))
    five = NAMES[NAMES.index(root)].capitalize() + '5'
    a, b = own['a'], own['b']
    run = lambda k: ' '.join(f'{e / 2:g}:{RUN[k][e]}' for e in range(2 * size))
    parts = {**drive(groups), **(club if machine else rock)(groups, back, *(() if machine else (push,))),
             'g1': over('axe', a, riff), 'gb': over('growl', a, riff), 'g2': over('axe', b, (OPEN[size],)), 'gc': over('growl', b, (OPEN[size],)), 'g3': over('axe', a, STOP[size]), 'gd': over('growl', a, STOP[size]),
             'so': f'arp solo 64-88 r.6 | {run(0)} | {run(1)}', 'l': f'{five} {five}', 'H': hold(a, size, 60), 'i': i, 'J': rise(i, size),
             'a1': f'arp blip 60-88 r.5 | {run(0)} | {run(1)}', 'a2': 'arp blip 67-94 r.5 | ' + ' '.join(f'{e / 2:g}:{(0, 3, 1, 3, 2, 3, 1, 4)[e % 8]}' for e in range(2 * size)) + ' | ' + ' '.join(f'{e / 2:g}:{(4, 1, 3, 1, 2, 1, 3, 0)[e % 8]}' for e in range(2 * size)),
             'st': 'stab supers:55-67 supers:60-72 supers:43-55 | 0:1 1.5:.8 3:.9 4.5:.8' + (' 6:.9' if size > 6 else ''),
             'cl': f"kit {row('clap', [(e, 1) for e in back])} ; {row('clack', [(e, .7) for e in back])}", 'hy': 'hand lute | 0b 2s 3s.6 4f 6s 7s.6' if size == 8 else 'hand lute | 0b 1s.5 2s 3f 4s.5 5s'}
    if form == 'waltz':
        parts.update(oo='stab hstac:50-62 bstac:45-57 | 2:.8 4:.7', wz='kit frame 0:.8 ; snare 2:.35 4:.3 ; tamb 2:.4 4:.4 ; triangle 0:.2 | frame 0:.8 5:.4 ; snare 2:.35 4:.3 5:.25 ; tamb 2:.4 4:.4',
                     w2='kit war 0:.9 ; snare 2:.6 4:.5 ; open 2:.5 4:.5 ; tamb 2:.4 4:.4 ; crash 0:.4 | war 0:.9 5:.5 ; snare 2:.6 4:.5 5:.4 ; open 2:.5 4:.5 ; tamb 2:.4 4:.4')
    if form == 'reel':
        parts.update(re='kit frame 0:1 1:.4 1.5:.35 2:.7 3:.5 4:.9 5:.4 5.5:.35 6:.7 7:.5 ; tamb 2:.35 6:.35 | frame 0:1 1:.4 2:.7 2.5:.4 3:.5 4:.9 5:.5 6:.7 6.5:.45 7:.6 7.5:.45 ; tamb 2:.35 6:.35', st='kit war 0:.9 4:.7 ; sub 0:.5')
    if form == 'surf':
        parts.update(ks='kit kick 0:1 3:.7 4:1 ; snare 2:1 3:.7 6:1 ; ride 0:.6 1:.4 2:.6 3:.4 4:.6 5:.4 6:.6 7:.4 ; tomh 4:.4 5:.4 | kick 0:1 3:.7 4:1 ; snare 2:1 3:.7 6:1 7:.5 7.5:.6 ; ride 0:.6 1:.4 2:.6 3:.4 4:.6 5:.4 6:.6 7:.4', tw=over('twang', a, riff, 40))
        parts['g2'], parts['gb'] = over('axe', a, (OPEN[size],)), over('growl', a, ('0 0 0 0 0 0 0 0',))
    if form == 'taiko':
        j = i + ' ' + i
        parts.update(tk='kit giant 0:1 1.5:.5 3:.8 6:.7 ; tenors 2:.4 4:.5 5:.4 7:.5 7.5:.4 ; block 0:.3 4:.25 ; sub 0:.6 | giant 0:1 3:.8 4.5:.5 6:.8 7:.6 ; tenors 1:.4 2:.4 5:.5 ; block 2:.25 6:.3')
    if form == 'swing':
        parts.update(sw='kit ride 0:.7 2:.8 3:.5 4:.7 6:.8 7:.5 ; hat 2:.7 6:.7 ; kick 0:.6 4:.5 ; snare 3:.25 7:.3 | ride 0:.7 2:.8 3:.5 4:.7 6:.8 7:.5 ; hat 2:.7 6:.7 ; kick 0:.6 5:.5 ; snare 1:.25 6:.4', s2='kit kick 0:1 4:.9 ; snare 2:.9 6:.9 ; crash 0:.5 ; war 0:.5 | kick 0:1 3:.7 4:.9 ; snare 2:.9 6:.9 7:.5',
                     bb='stab hstac:53-65 bstac:46-58 tenors_:58-70 | 0:1 3:.9 | 1:.8 3:.7 7:1 | 0:1 3:.9 | 2:.8 5:.9 6:.9')
        parts['g2'] = over('axe', a, ('0:3 -:3 0:2',))
    if form == 'stomp':
        parts.update(sc='kit war 0:1 2:1 ; giant 0:.9 2:.9 ; sub 0:.7 2:.6 ; clap 4:1 ; snare 4:.9 ; clack 4:.7 | war 0:1 2:1 ; giant 0:.9 2:.9 ; sub 0:.7 2:.6 ; clap 4:1 ; snare 4:.9 ; clack 4:.7 ; hat 6:.4 7:.4', sf='kit war 0:1 2:1 4:.8 5:.8 6:1 7:1 ; tenors 4:.6 4.5:.6 5:.7 5.5:.7 6:.8 6.5:.8 7:.9 7.5:1 ; clap 4:1 6:1')
    if 'B' in own and form == 'dark':
        parts['H2'] = hold(b, size, 60)
    parts.update(own)
    text = FORMS[form].format(hi=hi, lo=lo, m=u - 1, u=u, dr=f'cello:{root}2')
    if name.startswith('bard'):
        text = __import__('re').sub(r' tempo=[\d.]+', '', text)
    # a part that has no color of the room does without
    text = '\n'.join(' / '.join((' '.join(w for w in p.split() if w not in ('c1', 'c2') or w in parts) if k == 1 else p) for k, p in enumerate(x.split(' / '))) for x in text.split('\n'))
    piece(name, title, about, key=key, speed=speed, **{**SAME, 'size': size, 'cut': 2, 'hall': (1.8, .92), 'bite': 3.5, 'air': 2.8, 'levels': {**LEVELS, 'kit': 0, 'riff': -2.2, 'hand': -5, **more}, 'end': hit(root, mode not in ('hijaz', 'mixo', 'major')) + (' supers:' if machine else ' axe:') + f'{root}2 crash:', 'form': text, **parts})


ROCK8 = dict(groups=(4, 4), back=(2, 6))
styled('bard-fight-6', 'Last Stool Standing', 'the landlord has given up and is taking bets', 'reel', 'D mixo', .155, **ROCK8, hi='fiddle', lo='tenor', u=2, hall=(1.3, .95),
  A='d5 d5 f#5 a5 g5 f#5 g5 e5 | c5 c5 e5 g5 f#5 e5 d5:2 | d5 f#5 a5 d6 b5 a5 f#5 d5 | e5 d5 c5 b4 a4:4 | b4 d5 g5 b5 a5 g5 f#5 g5 | a5 f#5 d5 f#5 e5 c5 a4:2 | c5 e5 g5 e5 b4 d5 g5 d5 | d5:2 d5 c5 d5:4', a='D C D Am G D/Am C/G D',
  B='a5:3 f#5 a5:2 d6:2 | c6:3 g5 e5:4 | b5:3 g5 b5:2 d6:2 | a5:4 f#5:4 | g5 a5 b5 g5 d5:2 b4:2 | f#5 g5 a5 f#5 d5:2 a4:2 | e5 g5 c6 g5 e5 g5 e5 c5 | d5:4 a4:4', b='D C G D G D C D',
  C='d5:2 d5:2 f#5:4 | e5:2 e5:2 g5:4 | a5:4 f#5:2 d5:2 | e5:8 | g5:2 g5:2 b5:4 | a5:4 f#5:4 | g5:2 e5:2 c5:4 | d5:8', c='D C D Am G D C D', c1='arp gut 50-76 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
styled('manor-fight-6', 'The Ballroom Will Not Let Go', 'everyone who ever danced here is dancing here', 'waltz', 'D harm', .16, (3, 3), (2, 4), hi='clarinet', lo='cello-1', u=2, push=(0, 1.5), hall=(2.4, .9),
  A='d5:2 a5:2 f5:2 | e5 f5 e5 d5 c#5:2 | d5:2 bb5:2 g5:2 | f5 g5 f5 e5 d5:2 | bb4:2 g5:2 e5:2 | d5 e5 d5 c#5 a4:2 | e5:2 g5:2 bb5:2 | a5:4 c#5:2', a='Dm A Gm Dm Gm A Edim A',
  B='f5:4 a5:2 | c6:4 a5:2 | bb5:4 g5:2 | d5:6 | e5:4 g5:2 | bb5:4 g5:2 | f5:2 e5:2 d5:2 | c#5:4 e5:2', b='F F Gm Gm C Edim Dm A',
  c1='arp harpsi 50-77 r1 | 0:0 1:1 2:2 3:3 4:4 5:3', c2='arp organ 48-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:1')
styled('grove-fight-6', 'Antlers Down', 'the oldest stag has taken it personally', 'folk', 'E dorian', .172, (3, 3), (3,), hi='recorder', lo='cello-1', u=2, push=(0, 1, 2, 4.5), riff=('0:1 0:0.5 0:0.5 0:1 3:1 2:1 0:1', '0:1 0:0.5 0:0.5 0:1 0:1 5:1 3:1'),
  A='e5 g5 b5 a5 g5 f#5 | g5:2 e5 b4:3 | d5 f#5 a5 g5 f#5 e5 | f#5:2 d5 a4:3 | e5 g5 b5 c#6 b5 a5 | b5:2 g5 e5:3 | c5 e5 g5 f#5 e5 d5 | e5:6', a='Em Em D D A Em C Em',
  B='b5:3 g5:3 | a5:3 f#5:3 | g5:3 e5:3 | b4:6 | c5:3 e5:3 | d5:3 f#5:3 | f#5:2 d#5:2 b4:2 | e5:3 b4:3', b='Em D C Bm C D B Em',
  c1='arp kalimba 57-81 r2 | 0:0 1:2 2:3 3:1 4:3 5:4', c2='kit shack 0:.3 1:.15 2:.2 3:.3 4:.15 5:.2 ; frame 0:.7 3:.5')
styled('icehall-fight-6', 'Heartbeat Under the Glacier', 'very slow for ten thousand years, and now not slow', 'dark', 'F# minor', .205, **ROCK8, hi='laser', lo='cello', u=3, machine=True, hall=(2.6, .95), air=3.5,
  A='f#5:6 g#5 a5 | g#5:4 e5:4 | f#5:6 d5 e5 | c#5:8 | a5:6 b5 c#6 | b5:4 g#5:4 | b5:3 f#5:3 d5:2 | c#5:4 f5:4', a='F#m E D C#m F#m E Bm C#',
  B='d5:4 f#5:4 | e5:4 g#5:4 | a5:6 c#5:2 | f#5:8 | d5:4 a5:4 | g#5:4 b5:4 | c#6:4 g#5:4 | f5:8', b='D E A F#m D E C# C#',
  c1='arp glock 78-98 r2 | 0:0 1.5:2 3:1 4.5:3 6:2 | 0:3 1.5:1 3:2 4.5:0 6:1', c2='arp bowed 64-83 r7 | 0:2 | 0:1')
styled('lavahall-fight-6', 'Molten and in Four Four', 'the mountain has found its foot', 'metal', 'D phrygian', .185, **ROCK8, hi='bone', lo='men-1+~cello-1', u=2, riff=('0:1.5 0:0.5 1:1 0:1 0:1.5 0:0.5 3:1 1:1', '0:1.5 0:0.5 1:1 0:1 6:1 5:1 3:1 1:1'), push=(1.5, 3, 5.5), hall=(2., .85), air=1.8,
  A='d5:3 eb5 d5:2 c5:2 | bb4:3 c5 d5:4 | eb5:3 f5 g5:2 eb5:2 | d5:8 | f5:3 g5 a5:2 f5:2 | g5:3 f5 eb5:4 | c5:3 eb5 g5:2 f5:2 | d5:8', a='Dm Bb Eb Dm F Eb Cm D5',
  B='a5:6 f5:2 | g5:6 eb5:2 | f5:6 d5:2 | c5:8 | bb4:3 d5:3 f5:2 | eb5:3 g5:3 bb5:2 | g5:3 eb5:3 c5:2 | d5:4 a5:4', b='Dm Eb Bb Cm Bb Eb Cm D5',
  c1='kit anvil 2:.4 6:.4 7:.2 ; giant 0:.6 3:.5', c2='arp tstac 33-46 r1 | 0:0 3:0 6:1')
styled('skytemple-fight-6', 'Nine Thousand Steps, Taken at a Run', 'the bell at the top is already ringing', 'synth', 'E minor', .198, **ROCK8, hi='warm', lo='cello-1', u=3, machine=True, hall=(2.6, .95), air=3.4,
  A='e5:3 b5:3 a5:2 | g5 a5 g5 e5 d5:4 | e5:3 g5:3 b5:2 | a5:8 | c6:3 g5:3 e5:2 | a5 b5 a5 g5 e5:4 | d5:3 g5:3 b4:2 | e5:8', a='Em G Em D C Am G Em',
  B='b5:4 g5:4 | a5:4 f#5:4 | g5:4 e5:4 | f#5:8 | e5:4 c6:4 | d6:4 b5:4 | a5:4 e5:4 | b5:8', b='Em D C Bm Am G Am Em',
  c1='arp zither 50-81 r2 | 0:0 1:2 1.5:3 2:4 4:3 5:2 5.5:4 6:5', c2='arp chime 64-83 r6 | 0:2 | 4:3')
styled('library-fight-6', 'Fugue in a Burning Hurry', 'every voice comes in early', 'metal', 'A harm', .168, **ROCK8, hi='violins', lo='viola+~cello-1', u=2, riff=('0:0.5 0:0.5 0:1 0:0.5 0:0.5 0:1 7:1 5:1 3:1 2:1', '0:0.5 0:0.5 0:1 0:0.5 0:0.5 0:1 3:1 2:1 0:2'),
  A='a5 g#5 a5 b5 c6 b5 a5 g5 | f5 e5 f5 g5 a5:2 d5:2 | g5 f5 g5 a5 b5 a5 g5 f5 | e5 d5 e5 f5 g5:2 c5:2 | f5 e5 f5 g5 a5 g5 f5 e5 | d5 c5 d5 e5 f5:2 b4:2 | e5 c5 a4 e5 g#5 e5 b4 g#5 | a5:8', a='Am Dm G C F Bdim Am/E Am',
  B='c6:4 a5:4 | b5:4 g#5:4 | a5:4 f5:4 | e5:8 | d5:3 f5:3 a5:2 | c5:3 e5:3 a5:2 | b4:3 d5:3 f5:2 | e5:4 g#5:4', b='Am E F Am Dm Am Bdim E',
  c1='arp harpsi 52-81 r1 | 0:0 0.5:1 1:2 1.5:3 2:4 2.5:3 3:2 3.5:1 4:0 4.5:1 5:2 5.5:3 6:4 6.5:5 7:4 7.5:3', c2='arp organ 45-69 r2 | 0:0 2:1 4:2 6:3')
styled('sunken-fight-6', 'Pressure at the Seventh Bell', 'the walls were built to keep it out, not in', 'dark', 'G minor', .21, (3, 3), (3,), hi='glass+~laser', lo='cello', u=3, riff=('0:1 0:0.5 0:0.5 0:1 0:1 3:1 2:1', '0:1 0:0.5 0:0.5 0:1 7:1 5:1 3:1'), machine=True, hall=(3., .85), air=2.6,
  A='g5:3 bb5:3 | a5:3 f#5:3 | eb5:3 g5:3 | d5:6 | c5:3 eb5:3 | d5:3 g5:3 | f5:3 a5:3 | f#5:6', a='Gm D Eb Gm Cm Gm F D',
  B='d5 g5 bb5 a5 g5 d5 | c5 eb5 g5 f5 eb5 c5 | bb4 d5 f5 eb5 d5 bb4 | a4:3 f#5:3 | g5:3 bb5:3 | f5:3 c6:3 | eb5:3 g5:3 | d5:6', b='Gm Cm Bb D Gm F Eb D',
  c1='arp toll 67-79 r6 | 0:0 | -', c2='arp bowed 62-81 r5 | 0:1 3:2')
styled('graveyard-fight-6', 'Surf’s Up on the River Styx', 'the ferryman has waxed the boat', 'surf', 'E harm', .152, **ROCK8, hi='sax-1', lo='cello-1', u=2, riff=('0 0 7 0 8 7 6 7', '0 0 7 0 3 2 0:2'),
  A='e5:2 e5 f5 e5 d#5 e5:2 | b4:2 b4 c5 b4 a4 g4:2 | a4 b4 c5 d#5 e5:2 c5:2 | b4:8 | g5:2 g5 a5 g5 f#5 g5:2 | e5:2 e5 f#5 e5 d5 c5:2 | a4 c5 e5 a5 b5 a5 f#5 d#5 | e5:8', a='Em Em Am B Em C Am/B Em',
  B='b5:6 a5:2 | g5:6 e5:2 | a5:6 g5:2 | f#5:4 d#5:4 | g5:6 f#5:2 | e5:6 c5:2 | d#5:3 f#5:3 a5:2 | b5:8', b='Em Em Am B Em C B7 B',
  c1='arp xylo 71-91 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1', c2='arp organ 55-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:1 6:2 7:1')
styled('blackspire-fight-6', 'Full Organ, No Brakes', 'whoever built it left the top octave for emergencies', 'metal', 'C harm', .176, (3, 3, 2), (3, 6), hi='violins', lo='men-1+~bone-1', u=2, riff=('0:0.5 0:0.5 0:1 0:1 3:1 2:1 0:1 0:1 -1:1', '0:0.5 0:0.5 0:1 0:1 7:1 6:1 5:1 3:1 2:1'), push=(1, 2, 4, 5, 7), hall=(2.4, .85),
  A='c5:3 eb5:3 g5:2 | ab5:3 c6:3 ab5:2 | f5:3 d5:3 b4:2 | c5:8 | eb5:3 g5:3 c6:2 | ab5:3 f5:3 c5:2 | g5:3 f5:3 d5:2 | b4:4 g5:4', a='Cm Ab Bdim Cm Cm Fm G7 G',
  B='c6:6 g5:2 | ab5:6 eb5:2 | f5:6 ab5:2 | g5:8 | eb5:4 c5:4 | db5:4 f5:4 | d5:3 g5:3 b5:2 | g5:8', b='Cm Ab Fm G Cm Db G G',
  c1='arp organ 48-79 r1 | 0:0 0.5:1 1:2 1.5:3 2:4 2.5:3 3:2 4:1 5:2 6:3 7:4', c2='arp pipes 55-79 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
styled('winterhold-fight-6', 'Shields Up, Voices Up', 'a song for people who row toward trouble', 'folk', 'D dorian', .163, **ROCK8, hi='fiddle', lo='cello-1', u=2, riff=('0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 3:1 2:1', '0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 7:1 5:1 3:1 5:1'), hall=(2.2, .9),
  A='d5:2 a5:2 g5 f5 e5:2 | f5 e5 d5 c5 a4:4 | d5:2 f5:2 g5 a5 c6:2 | a5:8 | bb5:2 g5:2 a5 g5 f5:2 | g5 f5 e5 c5 g4:4 | a4 c5 d5 e5 f5 e5 d5 c5 | d5:8', a='Dm F Dm F Gm C Am Dm',
  B='a5:4 d5:4 | c6:4 g5:4 | bb5:4 f5:4 | a5:4 e5:4 | g5:4 d5:4 | f5:4 c5:4 | e5:2 g5:2 c5:4 | d5:8', b='Dm C Bb Am Gm F C Dm',
  c1='arp psaltery 57-76 r1 | 0:0 1:2 2:3 4:2 5:3 6:4', c2='kit rope 0:.6 1:.3 1.5:.3 2:.5 3:.3 3.5:.3 4:.6 5:.3 5.5:.3 6:.5 7:.4 7.5:.4')
styled('shrine-fight-6', 'The Great Drum Has Two Sides', 'and so does the bridge', 'taiko', 'A minor', .172, (3, 3, 2), (3, 6), hi='flute', lo='zither', u=2, riff=('0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1 1:1 0:1',), hall=(2.4, .92), air=3.2,
  A='a5:3 e5:3 f5:2 | e5 f5 e5 b4 c5:4 | a4:3 c5:3 e5:2 | f5:4 c5:4 | a5:3 c6:3 b5:2 | c6 b5 a5 f5 c5:4 | b4:3 e5:3 b4:2 | a4:8', a='Am Am Am F Am F Em Am',
  B='e5:6 f5:2 | e5:6 c5:2 | f5:6 a5:2 | e5:8 | c6:6 b5:2 | a5:6 f5:2 | e5:3 b4:3 c5:2 | e5:8', b='Am Am F Em Am F Em E5', i='Am F Em Am',
  c1='arp zither 52-81 r1.5 | 0:0 1:1 2:3 3:2 4:4 5:3 6:5 7:3 | 0:4 1:3 2:1 3:3 4:2 5:1 6:2 7:0', c2='arp shiver 57-74 r7 | 0:1 | 0:2')
styled('colosseum-fight-6', 'Stamp, Stamp, Clap', 'eighty thousand people and one idea', 'stomp', 'E minor', .2, **ROCK8, hi='trumpet', lo='bone-1', u=2, riff=('0:1.5 0:0.5 0:1 3:1 0:1.5 0:0.5 5:1 3:1', '0:1.5 0:0.5 0:1 7:1 5:1 3:1 0:2'), hall=(3., .85),
  A='e5:2 e5:2 g5:3 e5 | d5:2 d5:2 b4:4 | e5:2 e5:2 g5:2 a5:2 | b5:8 | c6:2 b5:2 a5:3 g5 | a5:2 g5:2 e5:4 | f#5:2 f#5:2 d5:2 b4:2 | e5:8', a='Em G Em Em Am C Bm Em',
  B='g5:6 a5:2 | b5:6 g5:2 | a5:6 f#5:2 | d5:8 | e5:4 g5:4 | c6:4 g5:4 | a5:4 c5:4 | b4:4 d#5:4', b='C G D Bm Em C Am B',
  c1='arp hstac 52-69 r1 | 0:0 2:1 4:2 6:1 | 0:2 2:1 4:3 4.5:3 5:3 6:2', c2='kit rope 0:.6 0.5:.3 1:.4 1.5:.3 2:.6 2.5:.3 3:.4 3.5:.3 4:.6 5:.4 6:.5 6.5:.4 7:.5 7.5:.4')
styled('sanctum-fight-6', 'Seven Runes, Rapidly', 'pronounce them wrong and you get a frog; there is no time to pronounce them right', 'synth', 'A minor', .2, (2, 2, 3), (2, 5), hi='vibes+~clarinet', lo='viola-1', u=3, machine=True, hall=(2.4, .95), air=3.4,
  A='a5:2 e5:2 c5:3 | b4:2 d5:2 g5:3 | a5:2 c6:2 e5:3 | f5:4 a5:3 | d5:2 f5:2 a5:3 | g5:2 e5:2 c5:3 | b4:2 e5:2 g#5:3 | a5:7', a='Am G Am F Dm C E Am',
  B='c6:4 a5:3 | b5:4 g5:3 | a5:4 f5:3 | e5:7 | d5:4 f5:3 | e5:4 c5:3 | b4:4 d5:3 | e5:4 g#5:3', b='Am G F C Dm Am G E',
  c1='arp harpsi 57-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3', c2='arp glock 79-98 r3 | 0:0 2:2 4:1 5:3')
styled('hoard-fight-6', 'She Has a Band', 'eleven kobolds, matching waistcoats, no mercy', 'swing', 'C minor', .158, **ROCK8, hi='sax-1', lo='clarinet', u=2, lilt=(0, .3), hall=(1.7, .92),
  A='c5 eb5 g5:2 gb5 f5 eb5:2 | c5:3 bb4 c5:4 | c5 eb5 g5:2 ab5 g5 f5:2 | g5:8 | f5 ab5 c6:2 b5 bb5 ab5:2 | g5:3 f5 eb5:4 | d5 f5 ab5:2 g5 f5 d5:2 | c5:2 -:2 g5 g5 c6:2', a='Cm Cm Fm Cm Fm Cm G7 Cm',
  B='ab5:3 g5 f5:4 | g5:3 f5 eb5:4 | f5:3 eb5 d5:4 | eb5:6 g5:2 | ab5:3 g5 f5:4 | c6:3 bb5 g5:4 | f#5:3 a5 c6:4 | b5:4 g5:4', b='Fm Cm G7 Cm Fm Cm D7 G7',
  c1='hand piano | 1s.5 3s 6s.6 | 0s.6 3s 5s.5 7s', c2='kit glint 0:.4 2:.3 4:.4 6:.3 7:.2')
styled('skyline-fight-6', 'Rooftop to Rooftop', 'no cape; there was no time for the cape', 'synth', 'A minor', .225, **ROCK8, hi='sax-1', lo='cello-1', u=3, machine=True, hall=(2.3, .95), air=3.2,
  A='e5:3 a5:3 c6:2 | b5:3 g5 e5:4 | f5:3 a5:3 c6:2 | b5:6 g5:2 | e5:3 a5:3 e6:2 | d6:3 b5 g5:4 | f5:3 e5 d5:4 | e5:4 g#5:4', a='Am Em F G Am G Dm E',
  B='a5:4 c6:4 | g5:4 b5:4 | f5:4 a5:4 | e5:8 | d5:3 f5:3 a5:2 | g5:3 b5:3 d6:2 | c6:4 a5:4 | b5:8', b='F G Dm Am Dm G Am E',
  c1='arp piano 52-79 r2 | 0:0 1.5:2 3:3 4.5:1 6:2', c2='kit conga 0:.5 1.5:.3 3:.4 4:.5 5.5:.3 6:.4 7:.4')

# the second one of each room, in another style than its first
styled('bard-fight-7', 'The Chairs Are Also Weapons', 'and the tables, and the soup', 'folk', 'A dorian', .178, (3, 3), (3,), hi='fiddle', lo='cello-1', u=2, push=(0, 1, 2, 4.5), hall=(1.4, .95), riff=('0:1 0:0.5 0:0.5 0:1 0:1 3:1 5:1', '0:1 0:0.5 0:0.5 0:1 7:1 5:1 3:1'),
  A='a4 c5 e5 a5:2 g5 | f#5 g5 f#5 d5:3 | g5 e5 c5 g4:2 c5 | b4:3 e5:3 | a5:2 b5 c6 b5 a5 | f#5:2 a5 d5:3 | e5 g5 e5 d5 c5 b4 | a4:6', a='Am D C Em Am D Em Am',
  B='e5:3 a5:3 | g5:3 c6:3 | f#5:3 a5:3 | e5:6 | c5:3 e5:3 | b4:3 g5:3 | a4:3 f#5:3 | e5:6', b='Am C D Em C G D Am', c1='arp gut 45-69 r1.5 | 0:0 1:2 2:3 3:4 4:3 5:2', c2='kit tamb 0:.4 2:.25 3:.5 5:.25 ; clack 3:.6')
styled('manor-fight-7', 'The Chandelier Comes Down', 'it had been thinking about it since 1743', 'metal', 'B harm', .172, **ROCK8, hi='violins', lo='bassoon+~cello-1', u=2, hall=(2.2, .88), riff=('0:0.5 0:0.5 0:1 1:1 0:1 0:0.5 0:0.5 3:1 2:1 0:1', '0:0.5 0:0.5 0:1 1:1 0:1 8:1 7:1 5:1 2:1'),
  A='f#5:3 g5 f#5:2 d5:2 | e5:3 f#5 e5:2 c#5:2 | d5:3 e5 d5:2 b4:2 | c#5:4 a#4:4 | b5:3 a#5 b5:2 f#5:2 | g5:3 f#5 e5:4 | c#5:2 e5:2 g5:2 a#5:2 | b5:8', a='Bm A G F# Bm Em F#7 Bm',
  B='b5:4 d6:4 | c#6:4 a5:4 | b5:4 g5:4 | f#5:8 | e5:4 g5:4 | d5:4 f#5:4 | c#5:3 e5:3 g5:2 | f#5:4 a#5:4', b='Bm A G Bm Em Bm C#dim F#',
  c1='arp harpsi 54-81 r1 | 0:0 0.5:2 1:1 1.5:3 2:2 2.5:4 3:3 3.5:1 4:0 4.5:2 5:1 5.5:3 6:2 6.5:4 7:3 7.5:5', c2='arp toll 66-79 r7 | 0:0 | 4:1')
styled('foundry-fight-7', 'The Night Shift Is Made of Iron', 'and it does not take breaks', 'dark', 'D minor', .205, **ROCK8, hi='bone', lo='bassoon', u=3, machine=True, hall=(1.8, .85), air=2.4, riff=('0:1.5 0:0.5 0:1 1:1 0:1.5 0:0.5 3:1 1:1',),
  A='d5:2 d5 e5 f5:2 d5:2 | c5:2 c5 d5 e5:4 | bb4:2 bb4 c5 d5:2 f5:2 | e5:4 c#5:4 | f5:2 f5 g5 a5:2 f5:2 | g5:2 e5 f5 g5:4 | f5:2 d5 e5 f5:2 bb5:2 | a5:8', a='Dm C Bb A Dm C Bb A',
  B='a5:6 g5:2 | f5:6 d5:2 | bb5:6 a5:2 | g5:8 | c6:6 g5:2 | a5:6 f5:2 | e5:6 g5:2 | a5:4 c#5:4', b='Dm Bb Gm Gm C F A A',
  c1='kit anvil 0:.5 3:.4 6:.5 7:.3 ; brake 1.5:.3 4.5:.35 | anvil 0:.5 3:.4 5:.4 ; brake 1.5:.3 6:.35 7:.4', c2='arp marimba 48-72 r1 | 0:0 1:2 2:1 3:3 4:2 5:1 6:3 7:2')
styled('grove-fight-7', 'Every Hollow Log at Once', 'the squirrels started it', 'taiko', 'G minor', .165, (3, 3, 2), (3, 6), hi='tenor', lo='low_rec', u=2, hall=(2., .92), riff=('0:1 0:0.5 0:0.5 0:1 3:1 0:1 0:1 5:1 3:1',),
  A='g5:3 d5:3 f5:2 | d5 f5 d5 c5 bb4:4 | c5:3 eb5:3 g5:2 | f5:4 d5:4 | g5:3 bb5:3 a5:2 | f5 g5 f5 d5 c5:4 | d5:3 f5:3 c5:2 | g4:8', a='Gm Gm Cm Bb Gm F Bb Gm',
  B='bb5:6 g5:2 | a5:6 f5:2 | g5:6 eb5:2 | d5:8 | eb5:6 g5:2 | f5:6 a5:2 | bb5:3 d5:3 f5:2 | d5:8', b='Gm F Eb Gm Eb F Bb D5', i='Gm Eb F Gm',
  c1='arp mbira 48-72 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:1 7:3', c2='arp balafon 50-74 r1 | 0:0 0.5:1 1:2 2:3 3:1 3.5:2 4:3 5:4 6:2 7:1')
styled('icehall-fight-7', 'White, White, White, Red', 'the storm came inside to finish the argument', 'metal', 'E minor', .152, **ROCK8, hi='psaltery', lo='men', u=2, hall=(3., .92), air=3.5, push=(1, 3, 5, 7), riff=(' '.join(['0:0.5'] * 16), ' '.join(['0:0.5'] * 12 + ['3:0.5'] * 2 + ['2:0.5'] * 2)),
  A='b5:6 g5:2 | f#5:6 d5:2 | e5:6 c5:2 | b4:8 | g5:6 b5:2 | a5:6 c6:2 | b5:4 g5:4 | d#5:4 f#5:4', a='Em D C Em G Am Em B',
  B='e5:4 g5:4 | c6:4 g5:4 | a5:4 e5:4 | f#5:8 | g5:4 b5:4 | c6:4 e5:4 | a5:3 c6:3 e5:2 | b5:8', b='Em C Am B Em C Am B', c1='arp glock 76-98 r3 | 0:0 3:2 6:1 | 0:3 3:1')
styled('lavahall-fight-7', 'The Giants Are Beating the Floor', 'the floor is beating back', 'taiko', 'C phrygian', .182, (3, 3, 2), (3, 6), hi='bone', lo='bassoon', u=2, hall=(2.6, .82), air=1.8, riff=('0:1.5 0:0.5 1:1 0:1 0:1 1:1 3:1 1:1',),
  A='c5:3 eb5:3 c5:2 | g4:3 bb4:3 c5:2 | ab4:3 c5:3 eb5:2 | c5:8 | eb5:3 c5:3 eb5:2 | db5:3 f5:3 ab5:2 | g5:3 eb5:3 db5:2 | c5:8', a='Cm Eb Ab Cm Ab Db Eb Cm',
  B='g5:6 f5:2 | ab5:6 f5:2 | eb5:6 db5:2 | c5:8 | bb4:6 db5:2 | c5:6 eb5:2 | f5:6 ab5:2 | g5:8', b='Cm Db Ab Cm Bbm Ab Db C5', i='Cm Db Bbm Cm', c1='kit anvil 0:.4 3:.35 6:.4 ; mallet 0:.7 4:.5', c2='arp tstac 33-46 r1 | 0:0 1.5:0 3:0 6:1')
styled('skytemple-fight-7', 'The Kite Has Cut Its Own String', 'somebody small is still holding on', 'folk', 'D mixo', .16, (3, 3, 2), (3, 6), hi='flute', lo='cello-1', u=2, push=(1.5, 4.5), hall=(2.7, .95), air=3.3, riff=('0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1 7:1 5:1', '0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1 5:1 2:1'),
  A='d5 f#5 a5 b5 a5 f#5 e5:2 | g5 a5 b5 d6:3 b5:2 | c6 b5 g5 e5 g5 e5 c5:2 | d5:8 | f#5 a5 d6 c6 a5 f#5 d5:2 | e5 g5 c6 b5 g5 e5 c5:2 | b4 d5 g5 a5 b5 g5 d5:2 | a5:8', a='D G C D D C G D',
  B='a5:6 f#5:2 | g5:6 b5:2 | e5:6 g5:2 | f#5:8 | c6:6 g5:2 | b5:6 d5:2 | e5:3 g5:3 b5:2 | a5:8', b='D G C D C G Em A', c1='arp zither 50-78 r1.5 | 0:0 1:2 2:3 3:1 4:3 5:4 6:2 7:5', c2='kit conga 0:.5 1.5:.3 3:.4 4.5:.3 6:.5 ; triangle 0:.2')
styled('library-fight-7', 'The Index Fights Back', 'see also: knives, flying', 'swing', 'D harm', .15, **ROCK8, hi='clarinet', lo='pluck', u=2, lilt=(0, .12), hall=(1.4, .95), riff=('0:1 7:1 0:1 7:1 0:1 7:1 3:1 2:1',),
  A='d5 e5 f5 g5 a5:2 a5:2 | bb5 a5 g#5 a5 f5:4 | g5 f5 e5 f5 g5:2 bb5:2 | a5:4 c#5:4 | d5 f5 a5 d6 c#6 d6 a5:2 | bb5 g5 d5 g5 bb5:4 | a5 g5 f5 e5 c#5 e5 g5 bb5 | a5:2 f5 e5 d5:4', a='Dm Dm Gm A Dm Gm A7 Dm',
  B='f5:3 e5 f5:2 a5:2 | c6:3 bb5 a5:4 | g5:3 f5 g5:2 bb5:2 | d6:8 | bb5:3 a5 g5:4 | a5:3 g5 f5:4 | e5:2 g5:2 bb5:2 g5:2 | a5:4 e5:4', b='Dm F Gm Gm Gm Dm Edim A', c1='hand piano | 2s.6 6s.6 | 2s.6 5s.4 6s.6', c2='arp vpizz 57-81 r1 | 1:1 3:2 5:3 7:2')
styled('sunken-fight-7', 'The Deep Has Teeth', 'rows of them, in tune', 'metal', 'C# minor', .195, (3, 3), (3,), hi='bone', lo='men+~cello-1', u=2, push=(0, 1.5, 2, 4.5), hall=(3., .8), air=2., riff=('0:1.5 0:0.5 0:1 1:1 0:1 -:1', '0:1.5 0:0.5 0:1 7:1 6:1 5:1'),
  A='c#5:3 e5:3 | g#5:4 f#5:2 | a5:3 e5:3 | g#5:6 | f#5:3 a5:3 | e5:4 c#5:2 | d#5:3 f#5:3 | g#5:6', a='C#m C#m A C#m F#m C#m B G#',
  B='c#6:3 g#5:3 | b5:3 f#5:3 | a5:3 c#5:3 | g#5:6 | a5:3 f#5:3 | g#5:3 e5:3 | f#5:3 d#5:3 | c5:6', b='C#m B A E F#m C#m B G#', c1='arp trem 37-56 r3 | 0:1 3:2', c2='arp toll 68-80 r6 | 0:0 | -')
styled('graveyard-fight-7', 'The Wake Got Out of Hand', 'the guest of honor is leading the dance', 'reel', 'G harm', .15, **ROCK8, hi='clarinet', lo='fiddle', u=2, hall=(1.8, .92),
  A='g4 bb4 d5 g5 f#5 g5 d5:2 | eb5 d5 c5 d5 eb5 g5 c5:2 | a4 c5 eb5 d5 c5 bb4 a4 f#4 | g4 a4 bb4 c5 d5:4 | g5 f#5 g5 a5 bb5 a5 g5:2 | f5 eb5 d5 eb5 c5:4 | a4 c5 f#5 a5 eb5 d5 c5 a4 | g4:2 d5:2 g5:4', a='Gm Cm D7 Gm Gm Cm D7 Gm',
  B='bb5:2 a5 g5 f5 eb5 d5:2 | c6:2 bb5 a5 g5 f5 eb5:2 | a5 g5 f#5 a5 d5:4 | bb4 d5 g5 d5 bb5:4 | eb5 g5 c6 g5 eb5 g5 c5:2 | d5 g5 bb5 g5 d5 g5 bb4:2 | c#5 e5 g5 bb5 a5 g5 e5 c#5 | d5:4 f#5:4', b='Bb Cm D Gm Cm Gm C#dim D',
  C='g5:3 g5 bb5:4 | eb5:3 eb5 g5:4 | d5:2 f#5:2 a5:4 | g5:8 | c6:3 bb5 g5:4 | bb5:3 a5 g5:4 | a5:2 f#5:2 eb5:4 | d5:8', c='Gm Eb D Gm Cm Gm D7 Gm', c1='arp xylo 70-91 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
styled('blackspire-fight-7', 'Something Is Counting Down in Latin', 'it skipped three', 'dark', 'F minor', .2, **ROCK8, hi='organ+~laser', lo='men', u=3, machine=True, hall=(3., .82), air=2.2, riff=('0:1 0:0.5 0:0.5 1:1 0:1 0:1 0:0.5 0:0.5 3:1 1:1',),
  A='f5:4 ab5:4 | g5:4 c5:4 | db5:4 f5:4 | e5:8 | ab5:4 c6:4 | bb5:4 f5:4 | db5:4 g5:4 | c5:4 e5:4', a='Fm C5 Db C Fm Bbm Gdim C',
  B='c6:6 ab5:2 | bb5:6 gb5:2 | ab5:6 f5:2 | g5:8 | f5:6 db5:2 | eb5:6 c5:2 | db5:3 bb4:3 g5:2 | e5:8', b='Fm Gb Db C Db Ab Bbm C', c1='arp pipes 55-79 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:5', c2='arp toll 67-79 r7 | 0:0 | -')
styled('winterhold-fight-7', 'Nobody Leaves the Table', 'it is a long table, and it is on fire', 'stomp', 'G dorian', .19, **ROCK8, hi='fiddle', lo='horn-1', u=2, hall=(2.5, .88), riff=('0:1 0:0.5 0:0.5 0:1 3:1 0:1 0:0.5 0:0.5 5:1 3:1',),
  A='g5:2 g5:2 bb5:3 g5 | f5:2 f5:2 d5:4 | g5:2 g5:2 a5:2 bb5:2 | c6:8 | bb5:2 bb5:2 g5:3 d5 | c5:2 e5:2 g5:4 | f5:2 a5:2 c6:2 f5:2 | g5:8', a='Gm Bb Gm C Gm C F Gm',
  B='d5:6 g5:2 | bb5:6 f5:2 | a5:6 c6:2 | g5:8 | eb5:4 g5:4 | d5:4 bb5:4 | c5:4 a5:4 | d5:4 f#5:4', b='Gm Bb F C Eb Gm F D', c1='arp psaltery 57-79 r1 | 0:0 2:2 4:3 6:2', c2='kit rope 0:.6 1:.3 2:.6 3:.3 4:.6 5:.3 5.5:.3 6:.6 6.5:.4 7:.5 7.5:.4 ; sleigh 4:.4')
styled('galleon-fight-7', 'Ram Speed, If You Please', 'the captain has very good manners and very bad eyesight', 'folk', 'D minor', .17, (3, 3), (3,), hi='harmonica', lo='bassoon', u=2, push=(0, 1, 2, 4.5), hall=(1.8, .92), riff=('0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1', '0:1 0:0.5 0:0.5 0:1 5:1 3:1 2:1'),
  A='a4 d5 d5 d5 e5 f5 | e5 c5 g4 c5:3 | d5 f5 f5 f5 g5 a5 | g5:3 e5:3 | bb5:2 a5 g5 f5 d5 | c6:2 a5 f5:3 | e5 f5 g5 a5 g5 e5 | d5:6', a='Dm C Dm C Gm F A Dm',
  B='a5:3 f5:3 | g5:3 bb5:3 | c6:3 a5:3 | a5:6 | d5:3 f5:3 | g5:3 d5:3 | e5:2 g5:2 a5:2 | c#5:6', b='Dm Gm F Am Bb Gm A A', c1='arp gut 45-69 r1.5 | 0:0 1:2 2:3 3:4 4:3 5:2', c2='kit tamb 0:.4 2:.25 3:.5 5:.25 ; triangle 0:.3 3:.3')
styled('shrine-fight-7', 'The Quiet One Has Finished Her Tea', 'she put the cup down very gently', 'folk', 'E phrygian', .165, **ROCK8, hi='zither', lo='flute-1', u=2, hall=(2., .93), air=3.2, riff=('0:1 0:0.5 0:0.5 0:1 1:1 0:1 0:0.5 0:0.5 -2:1 0:1', '0:1 0:0.5 0:0.5 0:1 5:1 7:1 5:1 1:1 0:1'),
  A='e5 f5 e5 b4 e5:2 a5:2 | g5 a5 g5 e5 c5:4 | a4 b4 c5 e5 f5 e5 c5:2 | e5:8 | b5 c6 b5 a5 e5:2 g5:2 | a5 g5 f5 e5 c5:4 | d5 f5 a5 f5 e5 d5 a4:2 | b4:8', a='Em C Am Em Em F Dm Em',
  B='b5:4 e5:4 | c6:4 a5:4 | g5:4 e5:4 | f5:8 | a5:4 c5:4 | g5:4 b4:4 | f5:2 a5:2 d5:4 | e5:8', b='Em Am C F Am Em Dm E5', c1='arp shiver 57-74 r7 | 0:1 | -', c2='kit slit 0:.5 3:.4 6:.5 ; slot 1.5:.3 4.5:.3 7:.3')
styled('colosseum-fight-7', 'The Emperor Has Stood Up', 'and so has everybody else', 'metal', 'G phrygian', .178, (3, 3, 2), (3, 6), hi='trumpet', lo='bone', u=2, hall=(3., .85), push=(1, 2, 4, 5, 7), riff=('0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1 1:1 3:1', '0:1 0:0.5 0:0.5 0:1 0:1 0:0.5 0:0.5 0:1 5:1 3:1'),
  A='g5:3 d5:3 g5:2 | ab5:3 eb5:3 c5:2 | f5:3 d5:3 bb4:2 | g5:8 | bb5:3 g5:3 eb5:2 | c6:3 ab5:3 f5:2 | d5:3 f5:3 bb5:2 | g5:8', a='Gm Ab Bb Gm Eb Fm Bb Gm',
  B='d5:6 g5:2 | c5:6 eb5:2 | f5:6 ab5:2 | bb5:8 | ab5:4 c6:4 | g5:4 bb5:4 | f5:4 ab5:4 | d5:8', b='Gm Cm Fm Bb Ab Eb Fm G5', c1='arp hstac 50-67 r1 | 0:0 3:1 6:2 | 0:2 3:1 6:3 7:3', c2='kit rope 0:.6 1:.4 1.5:.3 2:.4 3:.6 4:.4 4.5:.3 5:.4 6:.6 7:.5 7.5:.4')
styled('sanctum-fight-7', 'The Tower Is Writing Its Own Ending', 'in a very hurried hand', 'metal', 'E harm', .178, (2, 2, 3), (2, 5), hi='vibes+~violins', lo='viola', u=2, hall=(2.2, .92), air=3., push=(1, 3, 4.5, 6), riff=('0:1 0:0.5 0:0.5 3:1 2:1 0:1 0:0.5 0:0.5 7:1', '0:1 0:0.5 0:0.5 7:1 6:1 5:1 3:1 2:1'),
  A='e5:2 g5:2 b5:3 | a5:2 f#5:2 d#5:3 | c5:2 e5:2 g5:3 | f#5:7 | b5:2 g5:2 e5:3 | c6:2 a5:2 e5:3 | a5:2 f#5:2 b4:3 | e5:7', a='Em B C B Em Am B7 Em',
  B='g5:4 b5:3 | f#5:4 a5:3 | e5:4 g5:3 | d#5:7 | e5:4 c6:3 | b5:4 g5:3 | a5:4 f#5:3 | b5:7', b='G D Em B Am Em F#dim B', c1='arp harpsi 52-79 r1 | 0:0 0.5:1 1:2 1.5:3 2:4 3:3 4:2 5:1 6:3', c2='arp chime 64-83 r5 | 0:2 | 4:1')
styled('hoard-fight-7', 'Every Coin Heard That', 'and every coin is hers', 'metal', 'D harm', .188, **ROCK8, hi='bone', lo='bassoon+~cello-1', u=2, hall=(2.8, .85), push=(1.5, 3, 5.5), riff=('0:1.5 0:0.5 0:1 0:1 1:1.5 0:1.5 -1:1', '0:1.5 0:0.5 0:1 0:1 8:1 7:1 5:1 2:1'),
  A='d5:4 a5:2 g5 f5 | e5:3 f5 g5:4 | f5:4 bb5:2 a5 g5 | a5:8 | d6:4 a5:2 f5:2 | bb5:3 a5 g5:4 | e5:2 g5:2 bb5:2 c#6:2 | d6:8', a='Dm C Bb A Dm Gm A7 Dm',
  B='f5:6 a5:2 | e5:6 g5:2 | d5:6 g5:2 | c#5:8 | f5:4 d5:4 | g5:4 bb5:4 | a5:4 f5:4 | e5:4 a5:4', b='F C Gm A Bb Gm Dm A', c1='kit glint 0:.5 1:.2 2:.3 3:.2 4:.5 5:.2 6:.3 7:.4 ; tamb 2:.3 6:.3', c2='arp concert 42-78 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
styled('stardeck-fight-7', 'Shields at Four Percent', 'three percent; the computer apologizes', 'dark', 'B minor', .195, (3, 3, 2), (3, 6), hi='laser', lo='cello', u=3, machine=True, hall=(2.4, .95), air=3.2, riff=('0:1 0:0.5 0:0.5 0:1 3:1 0:1 2:1 0:1 5:1',),
  A='b4:3 f#5:3 e5:2 | d5:3 g5:3 b5:2 | a5:3 f#5:3 d5:2 | c#5:8 | b4:3 d5:3 f#5:2 | g5:3 e5:3 b5:2 | a5:3 g5:3 e5:2 | f#5:4 a#5:4', a='Bm G D A Bm Em A7 F#',
  B='f#5:6 b5:2 | e5:6 a5:2 | d5:6 g5:2 | f#5:8 | g5:3 b5:3 d6:2 | a5:3 c#6:3 e5:2 | f#5:3 b5:3 d5:2 | c#5:8', b='Bm A G D G A Bm F#', c1='arp vibes 60-83 r2 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3', c2='arp glock 80-98 r3 | 0:1 3:3 6:2')
styled('skyline-fight-7', 'Every Light in the City, On', 'the villain asked for an audience', 'swing', 'G minor', .162, **ROCK8, hi='trumpet', lo='sax-1', u=2, lilt=(0, .26), hall=(2.1, .92), riff=('0:1 0:1 3:1 5:1 6:1 5:1 3:1 0:1',),
  A='d5:3 g5 bb5:4 | a5:2 g5 f5 c5:4 | eb5:3 g5 c6:4 | bb5:3 a5 g5:4 | d6:3 c6 bb5:2 g5:2 | f5:3 g5 a5:2 c6:2 | bb5 a5 g5 eb5 c5:2 eb5:2 | d5:4 f#5:4', a='Gm F Cm Gm Gm F Cm D',
  B='bb5:6 g5:2 | c6:6 a5:2 | d6:6 bb5:2 | a5:8 | g5:3 eb5 c5:4 | bb4:3 d5 g5:4 | a5:3 g5 eb5:4 | d5:8', b='Eb F Bb D Cm Gm Adim D', c1='hand piano | 1s.5 3s 6s.6 | 0s.6 3s 5s.5 7s', c2='kit conga 0:.5 1.5:.3 3:.4 4:.5 5.5:.3 6:.4 7:.4')
styled('desert-fight-7', 'The Dune Was a Door', 'and it was not locked', 'folk', 'D hijaz', .165, (3, 3, 2), (3, 6), hi='oboe', lo='cello-1', u=2, push=(1, 4, 5.5, 7), hall=(2.4, .9), air=3., riff=('0:1 0:0.5 0:0.5 0:1 1:1 0:1 0:1 4:1 1:1', '0:1 0:0.5 0:0.5 0:1 7:1 5:1 4:1 1:1 0:1'),
  A='d5 eb5 f#5 g5 a5 g5 f#5:2 | g5 f#5 eb5 f#5:3 d5:2 | eb5 g5 bb5 a5 g5 f#5 eb5:2 | d5:8 | a5 bb5 c6 bb5 a5 g5 f#5:2 | g5 a5 bb5 a5 g5 d5 bb4:2 | c5 eb5 g5 f#5 eb5 c5 eb5:2 | d5:8', a='D D Eb D D Gm Cm D',
  B='a5:6 g5:2 | bb5:6 g5:2 | c6:6 g5:2 | a5:8 | g5:3 eb5:3 bb4:2 | f#5:3 d5:3 a5:2 | eb5:3 c5:3 g5:2 | f#5:8', b='D Gm Cm D Eb D Cm D', c1='arp zither 50-78 r1.5 | 0:0 1:2 2:3 3:1 4:3 5:4 6:2 7:3', c2='kit rim 0:.6 1.5:.3 2:.4 3:.6 4.5:.3 5:.4 6:.6 7:.4 7.5:.4 ; tamb 3:.4 6:.4')
