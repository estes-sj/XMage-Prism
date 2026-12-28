"""New songs in place of the plainest early ones: ten plans that share no shape with rides.py. A song brings its tunes, its chords,
its players and its three drums; the plan says who comes in when, where the music steps up a key, and where it stops to breathe."""
from books.finale2 import hold, over, row
from books.styles import LEVELS, SAME
from studio import piece
from tunes import pitch

FORMS = dict(
    # a journey: something small runs, a theme grows over it, it gets quiet once, and comes back a step higher
    quest='''
  i : - / os / drone={dr} dyn=.5>.7
  A : ~{lo} / os k0 / bass=bass:0 dyn=.8
  A : ~{lo}+~{hi} / os pl k0 / bass=bass:0 dyn=.9 fill=f0
  B : ~{hi}+~violins / pl k1 / pad=low bass=bass:0 dyn=1 fill=f0
  i : - / os ob k1 sp / dyn=.8>1.05 swell=cymbal fill=f0
  A : ~violins+~{lo} / os ob k2 / with=H@~men-1 pad=low dyn=1.15 fill=fl
  B : ~women+~violins+~men-1 / pl os k2 sp / pad=wide dyn=1.2 fill=fl
  A : {hi} / pl / pad=soft ans=cello:48-60 dyn=.7 rit=.2 hold=1
  i+{u} : - / os ob k1 / drone={dr} dyn=.7>1.2 swell=cymbal fill=fl
  A+{u} : ~women+~men-1+~violins+~{lo} / os ob k3 / pad=low+choir dyn=1.35 fill=fl
  B+{u} : ~violins+~women+~men-1+~{hi} / pl os k3 sp / with=H2@~{lo} pad=low dyn=1.4 fill=fl
  i+{u} : - / pl sp / pad=soft dyn=.75>.4 rit=.3''',
    # one drum that never stops, and at every turn somebody else joins
    bolero='''
  i : - / bo / dyn=.35>.45
  A : {hi} / bo / bass=pizz:0 dyn=.55
  B : {lo} / bo pl / bass=pizz:0 dyn=.65
  A : {c3} / bo pl / bass=pizz:0 with=H@~cello-1 dyn=.75
  B : ~violins / bo b2 pl / pad=soft bass=bass:0 dyn=.88
  A : {hi}+{lo} / bo b2 ob sp / pad=soft bass=bass:0 dyn=1
  B : ~violins+~women / bo b2 ob pl / with=H2@~men-1 pad=low dyn=1.1 fill=f0
  A : ~violins+{hi}+{c3} / bo b2 os ob k1 / with=H@~women pad=low dyn=1.22 fill=f0
  B+{u} : ~women+~men-1+~violins / bo b2 k2 ob os / pad=low+choir dyn=1.38 fill=fl
  A+{u} : ~violins+~women+~men-1+{hi}+{lo} / bo b2 k3 ob os sp / pad=low+choir dyn=1.5 fill=fl''',
    # one player and the night; the strings come and go again
    nocturne='''
  i : - / pl / dyn=.5
  A : {hi} / pl / dyn=.7 rit=.12
  A : ~{lo} / pl sp / pad=soft dyn=.8 rit=.12
  B : ~{hi} / p2 / pad=high bass=bass:0 dyn=.9 rit=.2
  A : {c3} / pl sp / with=H@~maids ans=cello:48-60 bass=bass:0 dyn=.85 swell=cymbal
  B : ~violins+~women / p2 kn / pad=low with=H2@~cello-1 bass=bass:0 dyn=1.1 swell=cymbal
  A+{u} : ~violins+~women+~men-1 / p2 kn sp / pad=low bass=bass:0 dyn=1.3 rit=.25 hold=2
  A : {hi} / pl / with=H@~maids dyn=.65 rit=.15
  i : - / pl sp / dyn=.5>.35 rit=.35''',
    # drums in front, a tune to whistle, a soft trio in another key
    march='''
  i : - / sn / dyn=.4>.7
  A : {hi} / sn mb / dyn=.85 fill=f0
  A : {hi}+{lo} / sn mb pl / dyn=.95 fill=f0
  B : ~{lo} / sn mb sp / ans={ans} dyn=.95 fill=fl
  A : violins+{hi} / sn k1 mb pl / with=H@~cello-1 dyn=1.1 fill=fl
  B+5 : ~{c3} / pl / pad=soft bass=pizz:0,4 dyn=.75
  B+5 : ~women+~{c3} / pl sn sp / pad=low bass=bass:0 dyn=.95 swell=cymbal
  i : - / sn k1 mb / drone={dr} dyn=.7>1.2 swell=cymbal fill=fl
  A : ~men-1+~women+{hi} / sn k2 mb pl / pad=low dyn=1.25 fill=fl
  B : ~violins+~women+~{lo} / sn k2 ob mb / pad=low dyn=1.3 fill=fl
  A+{u} : ~violins+~men-1+~women+{hi} / sn k3 mb pl sp / pad=low+choir dyn=1.4 fill=fl''',
    # voices and drums, and hardly anybody else
    chant='''
  i : - / k0 / drone={dr} dyn=.5
  A : ~monks-1 / k0 / drone={dr} dyn=.75
  A : ~men-1 / k0 cl / drone={dr} dyn=.9 fill=f0
  B : ~women / k0 pl / pad=hum bass=bass:0 dyn=.9 fill=f0
  A : men-1>women / k1 cl / bass=bass:0 dyn=1 fill=f0
  B : ~women+~men-1 / k1 pl sp / pad=low with=H2@~cello-1 dyn=1.12 fill=fl
  i : - / k2 cl / drone={dr} dyn=.85>1.05 fill=fl
  A : ~{lo} / k0 pl / with=H@~maids bass=bass:0 dyn=.8 swell=cymbal
  B+{u} : ~women+~men-1+~violins / k2 pl sp / pad=low dyn=1.25 fill=fl
  A+{u} : ~men-1+~women+~{hi} / k3 cl ob / pad=low+choir dyn=1.4 fill=fl
  i+{u} : - / k0 / drone={dr} dyn=.75>.4''',
    # quicker and quicker, and everybody gets a turn
    dance='''
  i : - / hy k0 / dyn=.6
  A : {hi} / hy k0 / bass=bass:0 dyn=.85 fill=f0
  A : {hi}+{lo} / hy k1 / bass=bass:0 dyn=.95 fill=f0
  B : {lo}>{hi} / hy k1 cl / bass=bass:0 dyn=.95 fill=f0
  A : {c3} / pl k0 / walk dyn=.88 fill=f0
  B : {hi}+{c3} / hy pl k1 cl / bass=bass:0 with=H2@~cello-1 dyn=1.05 fill=fl
  A : {lo}>{c3}>{hi} / hy pl k1 / walk every=1 dyn=1 fill=f0
  B+5 : ~violins+~{lo} / pl k1 / pad=low bass=bass:0 dyn=1.05 fill=fl
  a : - / hy k2 cl sp / drone={dr} dyn=.8>1.1 tempo=1.03 fill=fl
  A+{u} : {hi}+{lo}+violins / hy pl k2 cl / bass=bass:0 dyn=1.2 tempo=1.06 fill=fl
  B+{u} : {hi}+{c3}+~women / hy pl k2 cl sp / bass=bass:0 pad=low dyn=1.25 tempo=1.1 fill=fl
  A+{u} : {hi}+{lo}+violins+{c3} / hy pl k3 cl ob / with=H@~women+~men-1 bass=bass:0 dyn=1.35 tempo=1.16 fill=fl''',
    # a slow beat with a crackle in it, for late hours
    lofi='''
  i : - / pl / pad=soft dyn=.6
  i : - / pl lf bl / dyn=.75
  A : {hi} / pl lf bl / dyn=.88
  A : {hi} / pl lf bl sp / with=H@~maids dyn=.95
  B : ~{lo} / hc lf bl / pad=glass dyn=.95
  A : {c3} / hc pl l2 bl / ans=viola:55-67 dyn=1
  B : ~{lo}+~violins / hc l2 bl sp / with=H2@~maids pad=soft dyn=1.08
  i : - / pl sp / pad=glass dyn=.7 rit=.15
  A : {hi}+{c3} / hc pl l2 bl / with=H@~maids dyn=1.08
  B : ~{lo}+~violins+~{hi} / hc l2 bl sp / with=H2@~maids pad=soft dyn=1.15
  A : {hi} / pl lf bl / with=H@~cello-1 dyn=.9
  i : - / pl / pad=soft dyn=.65>.4 rit=.25''',
    # it stops on one leg, looks at you, and goes on
    tango='''
  i : - / tb / dyn=.6
  A : ~{hi} / tb k0 / dyn=.85
  A : ~{hi} / tb ts k0 / ans=viola:55-67 dyn=.95 rit=.15 hold=1
  B : ~{lo} / tb pl k1 / pad=soft dyn=.95 fill=f0
  A : {c3}+~violins / tb ts pl k1 / dyn=1.08 fill=f0
  B : ~violins+~{lo} / tb ts ob k1 / pad=low dyn=1.12 rit=.25 hold=2
  A : {hi} / pl / with=H@~cello-1 dyn=.7 rit=.15
  i+{u} : - / tb ts ob k1 / dyn=.8>1.15 swell=cymbal fill=fl
  A+{u} : ~violins+~{hi} / tb ts pl k2 / with=H@~{lo} dyn=1.25 fill=fl
  B+{u} : ~violins+~women+~{lo} / tb ts ob k2 sp / pad=low dyn=1.3 rit=.12
  A+{u} : ~{hi}+~violins+{c3} / tb ts pl k3 / with=H@~men-1 pad=low dyn=1.4 tempo=1.07 fill=fl''',
    # on tiptoe, with one bad fright
    sneak='''
  i : - / wk / dyn=.6
  A : {lo} / wk bk / dyn=.8
  A : {hi} / wk bk sp / dyn=.88 hold=1
  B : {lo}>{hi} / st bk pl / every=1 dyn=.9 hold=2
  A : {c3}+{lo} / wk bk k0 / bass=pizz:0 dyn=.95 fill=f0
  B : ~violins+{hi} / wk st k1 / pad=soft dyn=1.05 fill=fl
  A+{u} : violins+{hi}+{lo} / os ob st k2 / tempo=1.18 dyn=1.3 fill=fl
  i : - / wk bk / dyn=.55 hold=2
  A : {lo} / wk bk / ans=viola:55-67 dyn=.75
  B : {hi}+{c3} / wk st bk pl / pad=soft dyn=1 fill=fl
  A+{u} : violins+{hi}+{c3} / os ob st k2 pl / with=H@~men-1 tempo=1.12 dyn=1.3 fill=fl''',
    # small wheels that turn against each other
    clockwork='''
  i : - / m0 / dyn=.5
  i : - / m0 m1 / dyn=.65
  A : ~{lo} / m0 m1 / bass=bass:0 dyn=.85
  A : ~{lo}+~{hi} / m0 m1 m2 / bass=bass:0 dyn=.95 swell=cymbal
  B : ~{hi} / m1 m2 k0 / pad=high bass=bass:0 dyn=1 fill=f0
  i+{u} : - / m0 m1 m2 k1 / dyn=.8>1.05 swell=cymbal
  A+{u} : ~violins+~{c3} / m0 m2 k1 os / bass=bass:0 with=H@~women dyn=1.12 fill=f0
  B+{u} : ~women+~violins+~men-1 / m0 m1 m2 k2 / pad=low dyn=1.22 fill=f0
  A : ~{c3} / m1 sp / pad=glass dyn=.75 hold=1
  i : - / m0 m1 m2 k1 / dyn=.75>1.1 swell=cymbal
  B : ~women+~men-1+~violins+~{hi} / m0 m1 m2 k2 os / pad=low dyn=1.28 fill=fl
  A : ~violins+~{lo}+~women / m0 m2 k2 sp / with=H@~men-1 pad=low dyn=1.2
  i : - / m0 / dyn=.7>.4 rit=.35''')

# strokes of these are loud or shrill by nature
HUSH = dict(anvil=.28, brake=.33, glint=.3, shack=.4, tamb=.42, rim=.5, shake=.5, block=.4, sleigh=.4, triangle=.3, slit=.6, slot=.55, clap=.9, clack=.7, conga=.6, quinto=.6, hat=.45, cabasa=.35)
TURN = ((0, 1, 2, 3, 4, 3, 2, 1, 3, 2), (0, 2, 1, 3, 2, 4, 3, 1, 2, 3))
KIT = dict(quest=-5, bolero=-6, nocturne=-9, march=-4.5, chant=-3, dance=-5, lofi=-4, tango=-6.5, sneak=-7, clockwork=-7)


def scene(name, title, about, form, key, speed, groups, hi, lo, c3, pl, sp, drums=('frame', 'tamb', 'shake'), u=2, wheels=('marimba 57-79', 'vibes 60-84', 'piano 48-72'), **own):
    root, mode = key.split()
    size = sum(groups)
    starts = [sum(groups[:k]) for k in range(len(groups))]
    halves = [k / 2 for k in range(2 * size)]
    back = starts[1::2] or [starts[-1]]
    low, mid, high = drums
    hit = lambda who, places: row(who, [(e, w * HUSH.get(who, 1.)) for e, w in places])
    soft = [(e, .8 if e in starts else .45) for e in range(size)]
    steady = [(e, 1. if e == 0 else .7) for e in starts]
    push = steady + [(size - 1.5, .5)]
    war = [(0, .8), (starts[-1], .5)]
    full = lambda bar: f"{hit(low, push if bar else steady)} ; {hit(mid, [(e, .9) for e in back])} ; {hit(high, soft)}"
    wave = lambda k, step=1: ' '.join(f'{e:g}:{TURN[k][i % 10]}' for i, e in enumerate(e for e in halves if e % step == 0))
    a, b = own['a'], own['b']
    i = own.pop('i', ' '.join(x.split('/')[0] for x in a.split()[:4]))
    ring = 'r1.2' if form in ('dance', 'march', 'sneak') else 'r4' if form in ('nocturne', 'lofi') else 'r2.5'
    who, span = pl.split()
    lo_, hi_ = map(int, span.split('-'))
    parts = dict(
        i=i, H=hold(a, size, 60), H2=hold(b, size, 60),
        k0=f"kit {hit(low, steady)} ; {hit(high, soft)}", k1=f"kit {full(0)} | {full(1)}",
        k2=f"kit {full(0)} ; {row('war', war)} ; sub 0:.6 | {full(1)} ; {row('war', war)} ; {row('tenors', [(e, .35) for e in halves[-4:]])}",
        k3=f"kit {full(0)} ; {row('war', [(e, .8) for e in starts])} ; sub 0:.8 ; crash 0:.5 ; {row('tenors', [(e, .4) for e in halves if e % 1])} | {full(1)} ; {row('war', [(e, .8) for e in starts])} ; {row('tenors', [(e, .4) for e in halves if e % 1 or e > size - 2])}",
        f0=f"kit {hit(low, steady)} ; {row('tenors', [(e, .25 + .4 * e / size) for e in halves[size:]])} ; {hit(high, soft)}",
        fl=f"kit {row('tenors', [(e, .4 + .55 * e / size) for e in halves[2:]])} ; {row('war', [(0, .8), (size // 2, .7), (size - 1, .9)])} ; {hit(mid, [(e, .9) for e in back])}",
        kn='kit cymbal 0:.15 ; boom 0:.4 | -', cl=f"kit {row('clap', [(e, .9) for e in back])} ; {row('clack', [(e, .5) for e in back])}",
        pl=f'arp {pl} {ring} | {wave(0)} | {wave(1)}', p2=f'arp {who} {max(24, lo_ - 5)}-{hi_} {ring} | {wave(0, .5)} | {wave(1, .5)}' if speed > .27 else f'arp {who} {max(24, lo_ - 5)}-{hi_} {ring} | {wave(1)} | {wave(0)}',
        sp=f'arp {sp} r5 | 0:1 {starts[-1]}:3 | - | {starts[-1]}:2 | 0:3',
        os=f"arp vspic 62-79 r.6 | {' '.join(f'{e}:{0 if e in starts else 1 + (e % 3)}' for e in range(size))} | {' '.join(f'{e}:{3 if e in starts else e % 3}' for e in range(size))}",
        ob='arp cspic 36-52 r.8 | ' + ' '.join(f'{e}:{0 if e in starts else 1}' for e in range(size) if e in starts or e + 1 in starts or e == size - 1),
        bo={6: 'kit rope 0:.8 1:.4 1.33:.35 1.67:.35 2:.6 3:.7 3.33:.35 3.67:.35 4:.55 5:.5 | rope 0:.8 1:.4 1.33:.35 1.67:.35 2:.6 3:.5 3.33:.4 3.67:.4 4:.5 4.33:.4 4.67:.4 5:.6 5.33:.45 5.67:.45',
            8: 'kit rope 0:.8 1:.4 1.5:.4 2:.6 3:.35 3.5:.4 4:.75 5:.4 6:.6 7:.45 | rope 0:.8 1:.4 1.5:.4 2:.6 3:.4 4:.7 4.5:.4 5:.45 5.5:.4 6:.6 6.5:.45 7:.5 7.5:.5'}.get(size, f"kit {row('rope', [(e, .8 if e in starts else .4) for e in range(size)])}"),
        b2=f"kit {hit(low, steady)} ; {hit(mid, [(e, .6) for e in back])}",
        sn=('kit rope 0:.8 1:.3 1.5:.4 2:.6 3:.3 3.5:.4 4:.8 5:.35 5.5:.4 6:.65 7:.4 | rope 0:.8 1:.3 1.5:.4 2:.6 3:.3 3.5:.4 4:.7 4.5:.4 5:.5 5.5:.45 6:.7 6.5:.5 7:.6 7.5:.5' if size == 8 else 'kit rope 0:.8 1:.3 2:.45 3:.7 4:.35 4.5:.35 5:.5 | rope 0:.8 1:.3 2:.45 3:.6 3.5:.4 4:.5 4.5:.45 5:.6 5.5:.5') + f' ; {hit(low, steady)}',
        mb='stab bstac:43-55 gstac:36-48 | ' + ' '.join(f'{e}:{1 if e == 0 else .7}' for e in starts),
        hy='hand lute | ' + ' '.join(f'{e}{"b" if e == 0 else "f" if e in starts else "s"}{"" if e in starts else ".7"}' for e in range(size) if e in starts or e - 1 in starts or e + 1 in starts),
        bl='arp pulse 33-45 r.8 | ' + (' '.join(['0:0', f'{size // 2 - .5:g}:0', f'{size // 2 + 1}:0'])) + f' | 0:0 {size - 2}:1 {size - 1}:0',
        lf=f"kit thump 0:.9 {size // 2 + 1}:.6 ; {row('rim', [(size // 2, .7)])} ; {hit(high, soft)} | thump 0:.9 {size // 2 - .5:g}:.5 ; {row('rim', [(size // 2, .7)])} ; {hit(high, soft)}",
        l2=f"kit thump 0:1 {size // 2 + 1}:.7 ; {row('snare', [(size // 2, .55)])} ; {hit(high, soft)} ; {hit(mid, [(size - 1, .5)])} | thump 0:1 {size // 2 - .5:g}:.6 ; {row('snare', [(size // 2, .55), (size - .5, .2)])} ; {hit(high, soft)}",
        hc=f'stab {who}:52-64 {who}:59-71 | 0:.7 {size // 2 + .5:g}:.5 | 1:.6 {size // 2}:.6',
        tb='arp cspic 33-52 r1 | 0:0 3:0 4:2 6:1 | 0:0 3:2 4:1 6:0' if size == 8 else f"arp cspic 33-52 r1 | {' '.join(f'{e}:{0 if e == 0 else 1}' for e in starts)}",
        ts='stab vpizz:62-74 apizz:55-66 | - | ' + f'{size - 2}:.6 {size - 1}:.9' + ' | 0:1 | ' + f'{size - 2}:.7 {size - 1}:.7',
        wk='arp pizz 36-55 r1 | ' + ' '.join(f'{e}:{k}' for k, e in enumerate(e for e in range(size) if e % 2 == 0 or e in starts)) + ' | ' + ' '.join(f'{e}:{3 - k % 4}' for k, e in enumerate(e for e in range(size) if e % 2 == 0 or e in starts)),
        bk=f"kit {hit(mid, [(1, .5), (starts[-1], .6)])} ; {hit(high, soft[::2])} | {hit(mid, [(1, .5), (size - 1, .8)])} ; {hit(low, [(0, .4)])}",
        st=f'stab vpizz:62-74 apizz:55-66 kstac:45-57 | {starts[-1]}:.8 | 1:.6 {size - 1}:1',
        m0=f"arp {wheels[0]} r1.5 | {' '.join(f'{e}:{TURN[1][e % 10]}' for e in range(size))}", m1=f"arp {wheels[1]} r2.5 | {' '.join(f'{e:g}:{k % 4}' for k, e in enumerate(x * 1.5 for x in range(int(size / 1.5))))}",
        m2=f"arp {wheels[2]} r1.5 | {' '.join(f'{e:g}:{(0, 2, 3, 1)[int(e * 2) % 4]}' for e in halves if e % 1 or e in starts)}")
    parts.update(own)
    r = pitch(root.lower() + '2')
    text = FORMS[form].format(hi=hi, lo=lo, c3=c3, u=u, dr=f'cello:{root.lower()}2', ans=own.get('ans', 'cello:48-60'))
    parts.pop('ans', None)
    # the last chord stands in the key the song has reached
    from books.finale import NAMES
    up = u if text.strip().split('\n')[-1].split(':')[0].strip().partition('+')[2] else 0
    n = lambda m: f'{NAMES[m % 12]}{m // 12 - 1}'
    third = 4 if mode in ('major', 'mixo', 'lydian', 'hijaz') else 3
    big = form in ('bolero', 'march', 'dance', 'tango', 'sneak')
    close = f"{who}:{n(r + up)},{n(r + up + 12)},{n(r + up + 19)},{n(r + up + 24 + third)} deep:{n(r + up)}" + (f' women:{n(r + up + 36)} men:{n(r + up + 19)} violins:{n(r + up + 24 + third)} war: crash:' if big and form != 'sneak' else '')
    tavern = name.startswith('bard')
    if tavern:
        import re
        text = re.sub(r' (rit|hold|tempo)=[\d.]+', '', text)
    piece(name, title, about, key=key, speed=speed, **{**SAME, 'loud': -18. if tavern else -20., 'size': size, 'hall': (2., .92), 'bite': 2., 'air': 2.5, 'slow': 0. if big else .8, 'sway': 0 if form in ('lofi', 'clockwork', 'march', 'bolero') else .015,
          'levels': {**LEVELS, 'kit': KIT[form], 'bass': -5.5, 'arp': -5.5 if form in ('nocturne', 'clockwork') else -8, 'stab': -9, 'riff': -5.5, 'hand': -7.5}, 'end': close, 'form': text, **parts})


FOUR, JIG, LONG, SEVEN, FIVE = dict(groups=(4, 4)), dict(groups=(3, 3)), dict(groups=(3, 3, 2)), dict(groups=(2, 2, 3)), dict(groups=(3, 2))
# --- tavern
scene('bard-scene-1', 'Three Cheers for the Dishwasher', 'he is hiding; they are louder', 'dance', 'D major', .19, **JIG, hi='fiddle', lo='tenor', c3='harmonica', pl='gut 50-74', sp='glock 80-96', drums=('frame', 'clap', 'shake'), hall=(1.2, .95),
  A='d5 f#5 a5 a5:2 f#5 | g5 e5 b4 b4:2 e5 | c#5 e5 a5 g5:2 e5 | f#5:2 d5 a4:3 | d5 f#5 a5 d6:2 a5 | b5 g5 d5 g5:2 b5 | a5 g5 e5 c#5:2 e5 | d5:3 d5:3', a='D Em A D D G A D',
  B='f#5:2 g5 a5:3 | b5:2 a5 f#5:3 | g5:2 a5 b5:2 g5 | a5:6 | b5:2 c#6 d6:2 b5 | a5:2 f#5 d5:3 | e5:2 g5 f#5:2 e5 | a4:3 c#5:3', b='D Bm G D G D Em A')
scene('bard-scene-2', 'The Landlady Counts the Spoons', 'one is missing, and she is looking at you', 'sneak', 'A minor', .2, **FOUR, hi='tin', lo='tenor-1', c3='fiddle', pl='gut 45-69', sp='glock 80-96', drums=('frame', 'block', 'shake'), hall=(1.2, .95),
  A='a4 -:1 c5 -:1 e5 d#5 e5:2 | f5 -:1 d5 -:1 a4:4 | b4 -:1 d5 -:1 f5 e5 d5:2 | c5:2 e5:2 a4:4 | a4 -:1 c5 -:1 e5 g5 c6:2 | b5 -:1 g5 -:1 d5:4 | f5 e5 d5 b4 g#4 b4 d5:2 | c5:2 b4:2 a4:4', a='Am Dm Bdim Am Am G Bdim Am',
  B='c5:3 d5 e5:2 g5:2 | f5:3 e5 d5:4 | b4:3 c5 d5:2 g5:2 | e5:6 -:2 | a5:3 g5 f5:2 d5:2 | e5:3 d5 c5:2 a4:2 | b4 d5 f5 a5 g#5:2 e5:2 | e5:4 -:4', b='C Dm G C Dm Am E7 E')
scene('bard-scene-3', 'He Only Dances This One', 'and only with her, and only after midnight', 'tango', 'D minor', .215, **LONG, hi='fiddle', lo='cello', c3='harmonica', pl='gut 45-74', sp='glock 80-96', drums=('frame', 'rim', 'shake'), hall=(1.3, .95),
  A='a4:3 d5:3 f5:2 | e5:3 f5 e5 d5 a4:2 | bb4:3 d5:3 g5:2 | f5:6 e5:2 | d5:3 f5:3 a5:2 | g5:3 a5 g5 f5 d5:2 | c#5:3 e5:3 g5:2 | f5:4 d5:4', a='Dm A7 Gm Dm Dm Gm A7 Dm',
  B='f5:3 a5:3 c6:2 | d6:3 bb5:3 g5:2 | e5:3 g5:3 c6:2 | a5:6 f5:2 | bb5:3 g5:3 d5:2 | a5:3 f5:3 d5:2 | g#5:3 e5:3 b4:2 | a4:3 c#5:3 e5:2', b='F Gm C F Gm Dm E7 A')
scene('bard-scene-4', 'Chairs on the Tables', 'the fire is nearly out, and nobody wants to be first', 'nocturne', 'G major', .3, **JIG, hi='tenor', lo='cello', c3='harmonica', pl='gut 43-74', sp='glock 78-93', hall=(1.6, .95),
  A='d5:2 g5 b5:3 | a5:2 g5 e5:3 | d5:2 e5 g5:3 | a5:6 | b5:2 c6 b5:2 g5 | e5:2 g5 c6:3 | b5:2 a5 f#5:2 d5 | g5:6', a='G C G D G C D G',
  B='e5:3 g5:2 b5 | a5:3 f#5:3 | g5:2 e5 c5:3 | d5:6 | c6:3 b5:2 a5 | b5:3 g5:3 | a5:2 g5 e5:2 c#5 | d5:6', b='Em D C G Am G A D')
# --- graveyard
scene('graveyard-scene-1', 'Late for My Own Funeral', 'sorry, sorry, excuse me, is this seat taken', 'sneak', 'C minor', .2, **FOUR, hi='xylo', lo='bassoon-1', c3='clarinet', pl='harpsi 48-72', sp='toll 72-84', drums=('frame', 'block', 'shake'), hall=(1.6, .94),
  A='c5 -:1 eb5 -:1 g5 f#5 g5:2 | ab5 -:1 f5 -:1 c5:4 | b4 -:1 d5 -:1 g5 f5 d5:2 | eb5:2 g5:2 c5:4 | c5 -:1 g5 -:1 c6 b5 c6:2 | ab5 -:1 f5 -:1 c5:4 | d5 f5 ab5 f5 d5 b4 g4:2 | c5:4 -:4', a='Cm Fm G Cm Cm Fm G7 Cm',
  B='eb5:3 f5 g5:4 | bb5:3 ab5 f5:4 | g5:3 f5 eb5:2 c5:2 | d5:6 -:2 | ab5:3 g5 f5:2 c5:2 | g5:3 f5 eb5:2 bb4:2 | a4 c5 eb5 f#5 a5:2 f#5:2 | g5:4 -:4', b='Eb Bb Cm G Fm Eb D7 G')
scene('graveyard-scene-2', 'The Procession Has Lost Its Way', 'it has passed the same oak four times, a little louder each time', 'bolero', 'F# minor', .275, **JIG, hi='clarinet', lo='oboe', c3='tenor', pl='harp 45-76', sp='toll 66-81', drums=('frame', 'rim', 'shake'), hall=(2.4, .9),
  A='c#5:3 f#5:2 g#5 | a5:2 g#5 f#5:3 | b4:2 d5 f#5:2 a5 | g#5:6 | a5:2 b5 c#6:2 a5 | g#5:2 e5 b4:3 | d5:2 c#5 b4:2 g#4 | f#4:6', a='F#m D Bm C# F#m E G#dim F#m',
  B='a5:3 e5:3 | f#5:2 g#5 a5:3 | b5:2 a5 g#5:2 e5 | c#5:6 | d5:2 f#5 b5:3 | a5:2 f#5 c#5:3 | b4:2 d5 g#5:2 f#5 | f5:6', b='A D E A Bm F#m G#dim C#')
scene('graveyard-scene-3', 'Low Voices under the Lawn', 'they have been practising since the war; nobody remembers which war', 'chant', 'D minor', .235, **FOUR, hi='violins', lo='bassoon-1', c3='cello', pl='organ 50-74', sp='toll 62-81', drums=('giant', 'clack', 'shake'), hall=(3., .86), air=2.,
  A='d5:3 e5 f5:4 | e5:2 d5:2 a4:4 | bb4:3 c5 d5:2 f5:2 | e5:8 | f5:3 g5 a5:4 | g5:2 f5:2 d5:4 | e5:2 f5 e5 c#5:4 | d5:8', a='Dm Am Bb A Dm Gm A Dm',
  B='a5:4 f5:4 | g5:4 e5:4 | f5:3 e5 d5:4 | a4:8 | bb4:4 g5:4 | a5:4 f5:4 | g5:2 f5:2 e5:2 bb4:2 | c#5:4 e5:4', b='F C Dm Am Gm Dm Edim A')
scene('graveyard-scene-4', 'The Widow Leads', 'her partner has been cold for years and still counts out loud', 'tango', 'G minor', .22, **LONG, hi='fiddle', lo='clarinet-1', c3='xylo', pl='harpsi 50-74', sp='glock 80-96', drums=('frame', 'clack', 'shake'), hall=(1.7, .93),
  A='d5:3 g5:3 bb5:2 | a5:3 g5 f#5 g5 d5:2 | eb5:3 g5:3 c6:2 | bb5:6 a5:2 | g5:3 bb5:3 d6:2 | c6:3 bb5 a5 g5 eb5:2 | f#5:3 a5:3 c6:2 | bb5:4 g5:4', a='Gm D7 Cm Gm Gm Cm D7 Gm',
  B='bb5:3 f5:3 d5:2 | c5:3 f5:3 a5:2 | bb5:3 g5:3 eb5:2 | d5:6 f5:2 | eb5:3 c5:3 g5:2 | d5:3 bb4:3 g5:2 | bb4:3 e5:3 g5:2 | a5:3 f#5:3 d5:2', b='Bb F Eb Bb Cm Gm Edim D')
# --- lavahall
scene('lavahall-scene-1', 'Left, Left, Left Again', 'giants have trouble with the other one', 'march', 'C minor', .235, **FOUR, hi='bone', lo='bassoon', c3='clarinet', pl='harp 41-72', sp='toll 60-79', drums=('giant', 'anvil', 'shack'), u=1, hall=(2.4, .84), air=1.7,
  A='c5:2 g4 c5 eb5:2 d5 c5 | f5:3 eb5 d5:2 c5:2 | bb4:2 d5 f5 bb5:2 ab5 f5 | g5:8 | c5:2 g4 c5 eb5:2 f5 g5 | ab5:3 g5 f5:2 eb5:2 | d5:2 f5 d5 b4:2 d5:2 | c5:6 -:2', a='Cm Fm Bb Eb Cm Fm G Cm',
  B='g5:4 eb5:3 f5 | g5:2 ab5:2 bb5:4 | c6:4 ab5:3 g5 | f5:8 | eb5:4 c5:3 d5 | eb5:2 g5:2 f5:4 | d5:3 eb5 f5:2 ab5:2 | g5:8', b='Eb Eb Ab Bb Cm Bb Ddim G')
scene('lavahall-scene-2', 'Song for a Hammer with a Name', 'the name is Gerda', 'chant', 'E minor', .25, **LONG, hi='bone', lo='bassoon', c3='cello', pl='concert 40-66', sp='toll 64-76', drums=('giant', 'anvil', 'shack'), u=1, hall=(2.6, .82), air=1.5,
  A='e5:3 g5:3 e5:2 | d5:3 b4:3 d5:2 | c5:3 e5:3 g5:2 | f#5:6 d5:2 | e5:3 b5:3 a5:2 | g5:3 e5:3 b4:2 | c5:3 e5:3 a4:2 | e5:8', a='Em G C D Em Em Am Em',
  B='g5:3 b5:3 g5:2 | a5:3 f#5:3 d5:2 | e5:3 g5:3 c5:2 | b4:8 | c5:3 a5:3 e5:2 | b4:3 g5:3 e5:2 | a4:3 c5:3 f#5:2 | d#5:8', b='G D C G Am Em F#dim B')
scene('lavahall-scene-3', 'The Mountain Turns Over in Its Sleep', 'it takes about an hour, and then it is comfortable', 'bolero', 'D phrygian', .245, **FOUR, hi='bassoon', lo='horn-1', c3='oboe', pl='harp 43-74', sp='toll 62-78', drums=('giant', 'anvil', 'shack'), u=1, hall=(2.7, .82), air=1.7,
  A='d5:3 eb5 f5:2 eb5:2 | d5:2 c5:2 a4:4 | bb4:3 c5 d5:2 g5:2 | f5:4 d5:4 | g5:3 a5 bb5:2 g5:2 | f5:2 eb5:2 c5:4 | bb4:2 g4:2 c5:2 eb5:2 | d5:8', a='Dm Am Gm Bb Gm F Cm Dm',
  B='a5:4 f5:3 g5 | a5:2 bb5:2 c6:4 | bb5:4 g5:3 f5 | eb5:8 | g5:4 bb5:3 a5 | f5:2 d5:2 a4:4 | c5:3 d5 eb5:2 g5:2 | f5:8', b='F F Gm Cm Eb Dm Cm Bb')
scene('lavahall-scene-4', 'All the Bellows Breathe In', 'and out, and in, and somebody small keeps the time', 'clockwork', 'A minor', .21, **LONG, hi='clarinet', lo='bassoon', c3='cello', pl='marimba 50-74', sp='toll 64-81', drums=('giant', 'anvil', 'shack'), u=3, wheels=('balafon 50-72', 'marimba 45-69', 'harp 45-69'), hall=(2.2, .86), air=1.8,
  A='e5:6 c5:2 | d5:6 f5:2 | e5:3 c5:3 g4:2 | a4:8 | c5:6 e5:2 | a5:6 f5:2 | e5:3 b4:3 d5:2 | a4:8', a='Am Dm C Am Am F Em Am',
  B='a5:6 g5:2 | f5:6 c5:2 | g5:6 e5:2 | d5:8 | f5:6 a5:2 | e5:6 c5:2 | d5:3 f5:3 b4:2 | e5:8', b='Am F C G Dm Am Bdim E')
# --- hoard
scene('hoard-scene-1', 'Do Not Touch the Cup', 'he touched the cup', 'sneak', 'D harm', .195, **FOUR, hi='clarinet', lo='bassoon-1', c3='oboe', pl='harp 45-72', sp='glock 80-98', drums=('frame', 'block', 'glint'), hall=(1.9, .92),
  A='d5 -:1 f5 -:1 a5 g#5 a5:2 | bb5 -:1 g5 -:1 d5:4 | c#5 -:1 e5 -:1 g5 f5 e5:2 | f5:2 a5:2 d5:4 | d5 -:1 a4 -:1 f5 e5 d5:2 | g5 -:1 bb5 -:1 g5:4 | e5 g5 bb5 g5 e5 c#5 a4:2 | d5:4 -:4', a='Dm Gm A7 Dm Dm Gm A7 Dm',
  B='f5:3 g5 a5:4 | c6:3 bb5 g5:4 | a5:3 g5 f5:2 d5:2 | e5:6 -:2 | bb5:3 a5 g5:2 e5:2 | a5:3 g5 f5:2 d5:2 | g#5 b5 d6 b5 g#5:2 e5:2 | a5:4 -:4', b='F C Dm A Gm Dm E7 A')
scene('hoard-scene-2', 'The Oldest Coin Remembers', 'a harbor, a king with a cold, and a hand that would not let go', 'quest', 'G minor', .2, **FOUR, hi='oboe', lo='cello', c3='clarinet', pl='harp 45-77', sp='glock 80-96', drums=('frame', 'tamb', 'glint'), hall=(2.4, .9),
  A='g4:3 a4 bb4:2 d5:2 | c5:3 bb4 g4:4 | eb5:3 d5 c5:2 g4:2 | a4:8 | g4:3 bb4 d5:2 g5:2 | f5:3 eb5 bb4:4 | c5:3 d5 eb5:2 a4:2 | g4:8', a='Gm Cm Cm D Gm Bb Cm Gm',
  B='bb5:4 g5:3 a5 | bb5:2 c6:2 d6:4 | c6:4 a5:3 bb5 | f5:8 | g5:4 eb5:3 f5 | g5:2 a5:2 bb5:4 | g5:3 a5 eb5:2 c5:2 | d5:8', b='Gm Bb F Bb Eb Gm Cm D')
scene('hoard-scene-3', 'A Cup for Every King', 'they come in one by one; the last one had to be melted', 'bolero', 'A harm', .27, **JIG, hi='oboe', lo='clarinet', c3='horn-1', pl='zither 52-76', sp='glock 80-96', drums=('frame', 'tamb', 'glint'), u=3, hall=(2.3, .9),
  A='e5:3 a5:2 b5 | c6:2 b5 a5:3 | f5:2 e5 d5:2 f5 | e5:6 | a5:2 g#5 a5:2 e5 | f5:2 a5 d6:3 | b5:2 a5 g#5:2 e5 | a5:6', a='Am Am Dm E Am Dm E Am',
  B='c6:3 g5:3 | b5:2 a5 g5:3 | a5:2 f5 c5:3 | e5:6 | f5:2 g5 a5:2 f5 | e5:2 c5 a4:3 | d5:2 f5 b5:2 a5 | g#5:6', b='C G F C Dm Am Bdim E')
scene('hoard-scene-4', 'What the Dragon Dreams', 'of a small blue egg, and a field, and no gold at all', 'nocturne', 'E minor', .3, **FOUR, hi='clarinet', lo='cello', c3='oboe', pl='harp 40-76', sp='glock 78-95', hall=(2.7, .9),
  A='b4:3 e5 g5:4 | f#5:3 g5 a5:4 | g5:3 e5 c5:4 | b4:8 | c5:3 e5 a5:4 | g5:3 f#5 e5:4 | f#5:3 a5 c6:2 f#5:2 | g5:8', a='Em D C Em Am Em D G',
  B='b5:4 d6:4 | c6:4 g5:4 | a5:4 c6:4 | b5:8 | e5:4 g5:4 | f#5:4 a5:4 | c6:3 b5 a5:2 f#5:2 | b5:8', b='G C Am Em C D F#dim B')
# --- manor
scene('manor-scene-1', 'The Portrait Asks for This Dance', 'mind the frame', 'tango', 'E minor', .215, **LONG, hi='fiddle', lo='cello', c3='oboe', pl='harpsi 47-71', sp='glock 80-96', drums=('frame', 'rim', 'shake'), hall=(1.8, .94),
  A='b4:3 e5:3 g5:2 | f#5:3 g5 f#5 e5 b4:2 | c5:3 e5:3 a5:2 | g5:6 f#5:2 | e5:3 g5:3 b5:2 | a5:3 b5 a5 g5 e5:2 | d#5:3 f#5:3 a5:2 | g5:4 e5:4', a='Em B7 Am Em Em Am B7 Em',
  B='g5:3 b5:3 d6:2 | d6:3 a5:3 f#5:2 | b5:3 g5:3 d5:2 | e5:6 g5:2 | c6:3 a5:3 e5:2 | b5:3 g5:3 e5:2 | a#5:3 e5:3 c#5:2 | b4:3 d#5:3 f#5:2', b='G D G C Am Em A#dim B')
scene('manor-scene-2', 'Letters Tied with Black Ribbon', 'read by one candle, put back in the same order', 'nocturne', 'F minor', .3, **FOUR, hi='viola', lo='cello', c3='clarinet', pl='piano 41-77', sp='glock 80-96', u=3, hall=(2.3, .92),
  A='c5:3 f5 ab5:4 | g5:3 f5 c5:4 | db5:3 f5 bb5:2 ab5:2 | g5:8 | ab5:3 bb5 c6:4 | bb5:3 ab5 eb5:4 | f5:3 g5 ab5:2 db5:2 | c5:8', a='Fm C Bbm C Fm Eb Bbm C',
  B='ab5:4 c6:4 | bb5:4 eb5:4 | db5:4 ab5:4 | c5:8 | f5:4 db6:4 | c6:4 ab5:4 | g5:3 ab5 bb5:2 e5:2 | f5:8', b='Ab Eb Db Ab Bbm Fm C7 Fm')
scene('manor-scene-3', 'The Butler Did Nothing', 'he saw everything, dusted it, and went to bed', 'sneak', 'B minor', .205, **FOUR, hi='oboe', lo='bassoon-1', c3='clarinet', pl='harpsi 47-71', sp='glock 80-96', drums=('frame', 'block', 'shake'), hall=(1.7, .94),
  A='b4 -:1 d5 -:1 f#5 f5 f#5:2 | g5 -:1 e5 -:1 b4:4 | a#4 -:1 c#5 -:1 f#5 e5 c#5:2 | d5:2 f#5:2 b4:4 | b4 -:1 f#5 -:1 b5 a5 f#5:2 | g5 -:1 b5 -:1 e5:4 | c#5 e5 g5 e5 a#4 c#5 e5:2 | d5:4 -:4', a='Bm Em F# Bm Bm Em F#7 Bm',
  B='d5:3 e5 f#5:4 | a5:3 g5 e5:4 | f#5:3 e5 d5:2 b4:2 | c#5:6 -:2 | g5:3 f#5 e5:2 b4:2 | f#5:3 e5 d5:2 b4:2 | c#5 f5 g#5 b5 g#5:2 f5:2 | f#5:4 -:4', b='D A Bm F# Em Bm C#7 F#')
scene('manor-scene-4', 'Every Clock Disagrees', 'the one on the stairs is winning', 'clockwork', 'D minor', .23, **JIG, hi='oboe', lo='viola', c3='clarinet', pl='harpsi 50-74', sp='toll 69-81', drums=('frame', 'block', 'triangle'), u=3, wheels=('harpsi 57-79', 'piano 50-74', 'xylo 69-88'), hall=(1.7, .94),
  A='a5:5 f5 | g5:5 e5 | f5:3 d5:3 | e5:6 | a5:5 bb5 | g5:5 d5 | e5:3 c#5:3 | d5:6', a='Dm C Dm A Dm Gm A Dm',
  B='f5:3 a5:3 | c6:5 bb5 | a5:3 f5:3 | g5:6 | bb5:3 d5:3 | a5:5 f5 | e5:3 bb4:3 | a4:3 c#5:3', b='F F Dm C Gm Dm Edim A')
# --- foundry
scene('foundry-scene-1', 'Shift Whistle', 'six hundred boots, one opinion', 'march', 'G minor', .215, **FOUR, hi='clarinet', lo='bone', c3='bassoon', pl='marimba 50-74', sp='toll 67-79', drums=('war', 'anvil', 'brake'), hall=(1.7, .9),
  A='g4:2 bb4 d5 g5:2 f5 d5 | eb5:2 c5 eb5 g5:4 | f5:2 d5 bb4 f4:2 bb4:2 | d5:6 -:2 | g4:2 bb4 d5 g5:2 a5 bb5 | c6:2 bb5 g5 eb5:4 | d5:2 c5 a4 f#4:2 a4:2 | g4:6 -:2', a='Gm Cm Bb Gm Gm Cm D Gm',
  B='bb5:3 a5 g5:2 d5:2 | f5:3 g5 a5:4 | g5:3 f5 eb5:2 bb4:2 | d5:8 | c5:3 d5 eb5:2 g5:2 | bb4:3 c5 d5:2 g5:2 | bb4:3 e5 g5:2 bb5:2 | a5:4 f#5:4', b='Gm F Eb Bb Cm Gm Edim D')
scene('foundry-scene-2', 'Eleven Thousand Parts, All Moving', 'one of them is a mouse', 'clockwork', 'E minor', .18, **FOUR, hi='clarinet', lo='bassoon', c3='violins', pl='marimba 50-74', sp='glock 80-96', drums=('war', 'anvil', 'hat'), u=3, wheels=('marimba 52-76', 'xylo 65-88', 'balafon 52-72'), hall=(1.6, .9),
  A='e5:6 g5:2 | f#5:6 d5:2 | e5:4 c5:4 | b4:8 | g5:6 b5:2 | a5:6 f#5:2 | f#5:4 b5:2 d#5:2 | e5:8', a='Em D C G Em D B Em',
  B='b5:4 g5:4 | a5:6 e5:2 | c6:4 a5:4 | b5:8 | g5:4 e5:4 | f#5:6 a5:2 | g5:4 c5:4 | f#5:4 d#5:4', b='G Am Am Em C D C B')
scene('foundry-scene-3', 'Night Shift Radio', 'the signal comes from somewhere under the furnace', 'lofi', 'D dorian', .235, **FOUR, hi='sax-1', lo='clarinet', c3='bone', pl='piano 50-74', sp='vibes 65-84', drums=('kick', 'anvil', 'hat'), lilt=(0, .18), hall=(1.4, .92),
  A='a5:3 g5 f5:2 d5:2 | d5:3 g5 b4:4 | f5:3 e5 c5:2 a4:2 | d5:6 -:2 | d5 f5 a5:2 c6:3 a5 | b5:3 g5 d5:4 | e5:3 g5 f5 e5 c5:2 | d5:6 -:2', a='Dm7 G Fmaj7 Dm7 Dm7 G Am7 Dm7',
  B='c6:4 a5:3 g5 | f5:4 a5:4 | b5:4 g5:3 e5 | d5:8 | a5:4 f5:3 c5 | g5:4 e5:4 | f5:3 g5 a5:2 e5:2 | e5:4 c#5:4', b='Fmaj7 Dm7 Em7 G Fmaj7 C Dm7 A7')
scene('foundry-scene-4', 'Pull on the Word Iron', 'old song, new chain', 'chant', 'B minor', .225, **FOUR, hi='bone', lo='bassoon', c3='cello', pl='marimba 47-71', sp='toll 66-78', drums=('war', 'anvil', 'brake'), hall=(2., .87),
  A='b4:2 b4 d5 f#5:4 | e5:2 e5 d5 b4:4 | d5:2 d5 e5 f#5:2 a5:2 | f#5:8 | b5:2 a5 f#5 d5:4 | e5:2 g5 f#5 e5:4 | d5:2 c#5 b4 a4:2 c#5:2 | b4:8', a='Bm Em D Bm Bm Em A Bm',
  B='d5:4 f#5:4 | a5:4 e5:4 | g5:3 f#5 d5:4 | f#5:8 | g5:4 b5:4 | a5:4 f#5:4 | e5:3 g5 b4:4 | a#4:4 c#5:4', b='D A G D G D Em F#')
# --- grove
scene('grove-scene-1', 'The Mushrooms Have Formed a Circle', 'you are standing in it', 'dance', 'E dorian', .195, **SEVEN, hi='recorder', lo='low_rec', c3='fiddle', pl='kalimba 57-81', sp='glock 80-96', drums=('cajon', 'block', 'shake'), hall=(1.8, .95),
  A='e5:2 g5:2 b5:3 | a5 g5 f#5:2 d5:3 | e5:2 c#5:2 a4:3 | b4:7 | e5:2 g5:2 b5:2 d6 | c#6 b5 a5:2 e5:3 | g5 f#5 d5:2 a4:3 | e5:7', a='Em D A Em Em A D Em',
  B='g5:2 d5:2 b5:3 | a5:2 f#5:2 d5:3 | b5:2 g5:2 e5:3 | f#5:7 | g5:2 b5:2 d6:3 | c#6:2 a5:2 e5:3 | d5 e5 f#5:2 a5:3 | b5:7', b='G D Em D G A D Em')
scene('grove-scene-2', 'An Owl Reads the Clearing', 'slowly, from left to right, and then again', 'nocturne', 'B minor', .3, **JIG, hi='low_rec', lo='viola', c3='recorder', pl='harp 42-74', sp='kalimba 71-86', u=3, hall=(2.5, .92),
  A='f#5:3 d5:2 e5 | f#5:2 g5 a5:3 | b5:2 a5 g5:2 e5 | f#5:6 | d5:3 b4:2 c#5 | d5:2 e5 g5:3 | f#5:2 e5 c#5:2 a#4 | b4:6', a='Bm D G Bm Bm G F# Bm',
  B='a5:3 f#5:3 | g5:2 a5 b5:3 | c#6:2 b5 a5:2 e5 | f#5:6 | b5:3 g5:3 | a5:2 g5 f#5:3 | e5:2 g5 b5:2 e5 | f#5:6', b='D G A D G D Em F#')
scene('grove-scene-3', 'Older Than the First Axe', 'and it has been counting', 'quest', 'D dorian', .205, **LONG, hi='recorder', lo='cello', c3='viola', pl='gut 45-74', sp='kalimba 69-86', drums=('cajon', 'slit', 'shake'), hall=(2.3, .92),
  A='d5:3 f5:3 a5:2 | g5:3 e5:3 c5:2 | d5:3 e5 f5 g5 d5:2 | a4:8 | d5:3 f5:3 c6:2 | b5:3 g5:3 d5:2 | f5 e5 d5 c5:3 e5:2 | d5:8', a='Dm C G Am Dm G C Dm',
  B='f5:3 a5:3 c6:2 | g5:3 b5:3 d6:2 | c6:3 a5:3 f5:2 | e5:8 | f5:3 c6:3 a5:2 | g5:3 e5:3 c5:2 | d5:3 g5:3 b5:2 | a5:8', b='F G F C F C G Dm')
scene('grove-scene-4', 'Ants, Seen from Above', 'they all know something', 'clockwork', 'G major', .215, **JIG, hi='recorder', lo='clarinet', c3='viola', pl='kalimba 57-81', sp='glock 80-96', drums=('cajon', 'block', 'shake'), u=2, wheels=('kalimba 60-84', 'marimba 50-74', 'vpizz 62-79'), hall=(1.8, .95),
  A='d5:5 g5 | b5:5 a5 | g5:3 e5:3 | d5:6 | c5:5 e5 | g5:5 b5 | a5:3 f#5:3 | g5:6', a='G Em C G C Em D G',
  B='e5:3 g5:3 | b5:5 g5 | a5:3 f#5:3 | d5:6 | c6:3 g5:3 | b5:5 d5 | a5:3 e5:3 | f#5:6', b='C Em D G C G Am D')
# --- icehall
scene('icehall-scene-1', 'The Second Expedition', 'they found the first one, smiling', 'quest', 'C# minor', .215, **FOUR, hi='oboe', lo='cello', c3='flute', pl='concert 45-76', sp='glock 80-98', drums=('war', 'sleigh', 'glint'), u=3, hall=(3., .9), air=3.,
  A='c#5:3 d#5 e5:4 | g#5:3 f#5 e5:2 b4:2 | a4:3 c#5 e5:2 f#5:2 | g#5:8 | c#5:3 e5 g#5:4 | c#6:3 b5 e5:4 | f#5:3 e5 d#5:2 b4:2 | c#5:8', a='C#m E A C#m C#m A B C#m',
  B='g#5:4 c#6:4 | b5:4 g#5:4 | a5:4 c#6:4 | b5:8 | e5:4 a5:4 | g#5:4 e5:4 | f#5:3 g#5 a5:2 f#5:2 | g#5:8', b='C#m E A E A E F#m G#')
scene('icehall-scene-2', 'Breath on the Window', 'you draw a ship; it sails', 'nocturne', 'A major', .29, **FOUR, hi='flute', lo='violins', c3='oboe', pl='piano 45-81', sp='glock 80-98', u=3, hall=(2.9, .94), air=3.2,
  A='c#5:3 e5 a5:4 | g#5:3 a5 b5:4 | a5:3 f#5 c#5:4 | d5:4 e5:4 | c#5:3 e5 c#6:4 | c#6:3 b5 e5:4 | f#5:3 a5 d5:2 b4:2 | a4:8', a='A E F#m D/A A A D A',
  B='f#5:4 a5:4 | e5:4 c#6:4 | b5:4 g#5:4 | a5:8 | d6:4 a5:4 | c#6:4 e5:4 | b4:3 d5 f#5:2 a5:2 | g#5:8', b='F#m A E F#m D A Bm E')
scene('icehall-scene-3', 'Names Cut in the Ice', 'read aloud once a year, so they stay', 'chant', 'G minor', .25, **JIG, hi='violins', lo='cello', c3='oboe', pl='concert 45-74', sp='toll 67-79', drums=('war', 'sleigh', 'glint'), hall=(3.1, .88), air=2.8,
  A='d5:3 g5:3 | f5:2 eb5 d5:3 | eb5:3 c5:2 g4 | d5:6 | bb5:3 a5:2 g5 | f5:2 d5 bb4:3 | c5:2 eb5 d5:2 a4 | g4:6', a='Gm Bb Cm Gm Gm Bb D Gm',
  B='bb5:3 g5:3 | c6:3 a5:3 | bb5:2 a5 f5:3 | g5:6 | eb5:3 g5:3 | d5:3 bb5:3 | a5:2 g5 eb5:3 | f#5:6', b='Eb F Bb Gm Eb Gm Cm D')
scene('icehall-scene-4', 'Aurora, Channel Four', 'no sound, so somebody hums', 'lofi', 'E minor', .24, **FOUR, hi='flute', lo='cello', c3='vibes', pl='piano 52-76', sp='glock 80-98', drums=('kick', 'rim', 'sleigh'), lilt=(0, .12), hall=(2.4, .94), air=3.,
  A='b4:3 e5 g5:4 | g5:3 f#5 e5:4 | a5:3 g5 e5:2 c5:2 | b4:6 -:2 | b4:3 e5 b5:4 | b5:3 a5 d5:4 | c5:3 e5 f#5:2 a5:2 | g5:6 -:2', a='Em7 Cmaj7 Am7 Em7 Em7 G Am7 Em7',
  B='g5:4 b5:4 | f#5:4 a5:4 | e5:4 g5:4 | d5:8 | c5:4 e5:4 | b4:4 g5:4 | a5:3 g5 e5:4 | f#5:8', b='Cmaj7 D Cmaj7 G Am7 Em7 Am7 D')
# --- skytemple
scene('skytemple-scene-1', 'The Bell Has Not Moved Since Spring', 'the air around it has', 'nocturne', 'E major', .3, **JIG, hi='warm', lo='violins', c3='oboe', pl='concert 47-80', sp='chime 68-87', u=2, hall=(2.9, .95), air=3.4,
  A='b4:2 e5 g#5:3 | f#5:2 g#5 b5:3 | c#6:2 b5 g#5:2 e5 | f#5:6 | g#5:2 b5 e6:3 | c#6:2 b5 a5:3 | g#5:2 f#5 d#5:2 b4 | e5:6', a='E B C#m B E A B E',
  B='c#5:3 e5:2 a5 | g#5:3 b5:3 | a5:2 g#5 f#5:3 | b5:6 | c#6:3 a5:2 e5 | b5:3 g#5:2 e5 | f#5:2 a5 c#6:2 a5 | b5:6', b='A E F#m E A E F#m B')
scene('skytemple-scene-2', 'Ten Thousand Steps, Counted Aloud', 'at nine thousand there is a bench', 'bolero', 'G mixo', .235, **FOUR, hi='flute', lo='warm', c3='oboe', pl='zither 50-79', sp='chime 67-86', drums=('frame', 'triangle', 'shake'), hall=(2.6, .95), air=3.2,
  A='g4:2 b4 d5 g5:3 a5 | e5:3 d5 c5:4 | d5:2 e5 f5 a5:2 f5:2 | d5:8 | g5:2 a5 b5 d6:3 b5 | c6:3 a5 f5:4 | e5:2 d5 c5 e5:2 g5:2 | g5:8', a='G C F G G F C G',
  B='b5:4 g5:3 a5 | c6:4 g5:4 | a5:3 g5 f5:2 c5:2 | d5:8 | e5:3 g5 c6:4 | b5:3 a5 g5:2 d5:2 | f5:3 g5 a5:2 c6:2 | b5:4 d5:4', b='G C F G C G F G')
scene('skytemple-scene-3', 'Prayer Wheels, Left to the Wind', 'it is devout, on windy days', 'clockwork', 'D lydian', .195, **FOUR, hi='flute', lo='warm', c3='violins', pl='zither 52-76', sp='chime 69-86', drums=('frame', 'triangle', 'glint'), u=3, wheels=('zither 57-81', 'glock 74-93', 'vibes 60-81'), hall=(2.5, .95), air=3.4,
  A='a5:6 f#5:2 | g#5:6 e5:2 | f#5:4 d5:4 | e5:8 | a5:6 b5:2 | c#6:6 a5:2 | b5:4 g#5:4 | a5:8', a='D E D A D A E D',
  B='b5:4 d6:4 | c#6:6 a5:2 | b5:4 g#5:4 | f#5:8 | d5:4 f#5:4 | e5:6 c#6:2 | b5:4 e5:4 | a5:4 e5:4', b='Bm A E Bm D A E A')
scene('skytemple-scene-4', 'The Kite That Pulled the Mountain', 'only a little, but it was a big mountain', 'quest', 'F# minor', .235, **JIG, hi='oboe', lo='violins', c3='flute', pl='zither 50-79', sp='chime 68-85', drums=('war', 'triangle', 'shake'), u=3, hall=(2.7, .92), air=3.,
  A='c#5:2 f#5 a5:3 | g#5:2 f#5 e5:3 | d5:2 f#5 b5:3 | c#6:6 | a5:2 b5 c#6:3 | b5:2 a5 e5:3 | f#5:2 g#5 a5:2 d5 | f#5:6', a='F#m E Bm F#m F#m E D F#m',
  B='a5:3 c#6:3 | b5:3 g#5:3 | f#5:3 a5:3 | e5:6 | d5:3 a5:3 | c#5:3 a5:3 | b4:2 d5 f#5:2 b5 | g#5:6', b='A E D A D A Bm C#')
# --- library
scene('library-scene-1', 'Rain on the Reading Room Roof', 'chapter nine again; you have read it twice and not noticed', 'lofi', 'A minor', .235, **FOUR, hi='clarinet', lo='cello', c3='vibes', pl='piano 50-76', sp='glock 80-96', drums=('kick', 'rim', 'shake'), lilt=(0, .2), hall=(1.3, .94),
  A='e5:3 g5 a5:2 c5:2 | d5:3 f5 a4:4 | b4:3 d5 g5:2 f5:2 | e5:6 -:2 | a5:3 g5 e5:2 c5:2 | f5:3 a5 e5:4 | d5:3 c5 b4:2 g#4:2 | a4:6 -:2', a='Am7 Dm7 G7 Cmaj7 Am7 Fmaj7 E7 Am7',
  B='a5:4 f5:3 e5 | g5:4 e5:4 | f5:4 d5:3 a4 | c5:8 | a5:4 c6:4 | b5:4 g5:4 | f5:3 e5 d5:2 a5:2 | g#5:8', b='Fmaj7 Cmaj7 Dm7 Am7 Fmaj7 Em7 Dm7 E7')
scene('library-scene-2', 'Somebody Has Moved the Ladder', 'the ladder denies it', 'sneak', 'G minor', .19, **FOUR, hi='clarinet', lo='bassoon-1', c3='oboe', pl='piano 50-74', sp='glock 80-96', drums=('frame', 'block', 'shake'), hall=(1.3, .95),
  A='g4 -:1 bb4 -:1 d5 c#5 d5:2 | eb5 -:1 c5 -:1 g4:4 | f#4 -:1 a4 -:1 d5 c5 a4:2 | bb4:2 d5:2 g4:4 | g5 -:1 d5 -:1 bb4 a4 bb4:2 | c5 -:1 eb5 -:1 g5:4 | f#5 d5 a4 c5 f#4 a4 c5:2 | bb4:2 a4:2 g4:4', a='Gm Cm D7 Gm Gm Cm D7 Gm',
  B='bb4:3 c5 d5:4 | f5:3 eb5 c5:4 | d5:3 c5 bb4:2 g4:2 | a4:6 -:2 | eb5:3 d5 c5:2 g4:2 | d5:3 c5 bb4:2 g4:2 | a4 c#5 e5 g5 e5:2 c#5:2 | d5:4 -:4', b='Bb F Gm D Cm Gm A7 D')
scene('library-scene-3', 'The Card Catalog, in B Flat', 'drawer by drawer, and no drawer sticks', 'clockwork', 'Bb major', .19, **LONG, hi='clarinet', lo='viola', c3='cello', pl='harpsi 53-77', sp='glock 80-96', drums=('frame', 'block', 'shake'), u=2, wheels=('harpsi 58-79', 'vibes 58-82', 'piano 46-70'), hall=(1.4, .95),
  A='d5:6 f5:2 | g5:6 d5:2 | eb5:3 g5:3 bb5:2 | f5:8 | d5:6 bb5:2 | a5:6 f5:2 | g5:3 eb5:3 c5:2 | bb4:8', a='Bb Gm Eb Bb Bb F Cm Bb',
  B='g5:6 bb5:2 | f5:6 d5:2 | eb5:6 c5:2 | d5:8 | bb5:6 g5:2 | a5:6 c6:2 | bb5:3 g5:3 e5:2 | a5:3 f5:3 c5:2', b='Eb Bb Cm Gm Gm F Edim F')
scene('library-scene-4', 'The Long Shelf', 'it goes on; so do you', 'bolero', 'E minor', .27, **JIG, hi='clarinet', lo='viola', c3='oboe', pl='harp 45-76', sp='glock 80-96', drums=('frame', 'block', 'shake'), u=3, hall=(1.7, .94),
  A='b4:3 e5:2 f#5 | g5:2 f#5 e5:3 | a5:2 g5 e5:2 c5 | b4:6 | e5:2 f#5 g5:2 b5 | a5:2 f#5 d5:3 | c5:2 e5 d#5:2 f#5 | e5:6', a='Em Em Am Em Em D B Em',
  B='g5:3 d5:3 | b5:2 a5 g5:3 | c6:2 b5 g5:2 e5 | d5:6 | a5:3 e5:3 | g5:2 b5 e5:3 | f#5:2 e5 c#5:2 a#4 | b4:6', b='G G C G Am Em F# B')
# --- sunken
scene('sunken-scene-1', 'Slow Elevator, Last Stop Kelp', 'mind the current', 'lofi', 'C minor', .245, **FOUR, hi='sax-1', lo='cello', c3='vibes', pl='vibes 53-77', sp='glass 72-86', drums=('kick', 'rim', 'cabasa'), lilt=(0, .16), hall=(2.6, .9), air=2.2,
  A='g5:3 f5 eb5:2 c5:2 | d5:3 f5 bb4:4 | c5:3 eb5 g5:2 ab5:2 | g5:6 -:2 | c6:3 bb5 g5:2 eb5:2 | f5:3 ab5 c5:4 | d5:3 eb5 f5:2 b4:2 | c5:6 -:2', a='Cm7 Bb Abmaj7 Cm7 Cm7 Fm7 G7 Cm7',
  B='ab5:4 g5:3 eb5 | bb5:4 g5:4 | f5:4 ab5:3 c5 | eb5:8 | ab5:4 c6:4 | g5:4 bb5:4 | f5:3 eb5 c5:2 ab4:2 | b4:4 d5:4', b='Abmaj7 Eb Fm7 Cm7 Abmaj7 Eb Fm7 G7')
scene('sunken-scene-2', 'The Lamp That Kept Burning', 'four hundred years under water; nobody has told it', 'nocturne', 'D minor', .31, **JIG, hi='oboe', lo='cello', c3='flute', pl='harp 41-74', sp='glass 72-86', u=3, hall=(3., .9), air=2.2,
  A='a4:2 d5 f5:3 | e5:2 f5 c5:3 | d5:2 bb4 g5:3 | a5:6 | f5:2 g5 a5:3 | c6:2 a5 g5:3 | e5:2 g5 bb5:2 c#5 | d5:6', a='Dm F Gm F Dm C Edim Dm',
  B='c5:3 f5:2 a5 | bb5:3 f5:3 | g5:2 a5 bb5:3 | a5:6 | d6:3 bb5:2 g5 | c6:3 a5:2 f5 | bb5:2 g5 e5:3 | c#5:6', b='F Bb Gm Dm Gm F Edim A')
scene('sunken-scene-3', 'Tide Bell, Tide Bell', 'they sing it so the sea remembers to leave', 'chant', 'A minor', .24, **LONG, hi='violins', lo='cello', c3='oboe', pl='concert 45-74', sp='toll 64-81', drums=('giant', 'cabasa', 'shake'), u=2, hall=(3.1, .86), air=2.,
  A='a4:3 c5:3 e5:2 | d5:3 b4:3 g4:2 | a4:3 c5:3 f5:2 | e5:8 | a5:3 c6:3 e5:2 | f5:3 d5:3 a4:2 | b4:3 d5:3 g#4:2 | a4:8', a='Am G F Am Am Dm E7 Am',
  B='c5:3 e5:3 g5:2 | a5:3 f5:3 c5:2 | g5:3 e5:3 b4:2 | c5:8 | d5:3 f5:3 a5:2 | c5:3 e5:3 a5:2 | b5:3 f5:3 d5:2 | e5:8', b='C F Em C Dm Am Bdim E')
scene('sunken-scene-4', 'The Wreck Comes In on Tuesdays', 'first the bell, then the bow, then everybody', 'bolero', 'G minor', .27, **JIG, hi='oboe', lo='bassoon', c3='clarinet', pl='harp 43-74', sp='glass 72-86', drums=('giant', 'rim', 'cabasa'), u=1, hall=(2.7, .88), air=2.2,
  A='g4:3 bb4:2 c5 | d5:2 eb5 d5:3 | c5:2 bb4 a4:2 f#4 | g4:6 | bb4:2 c5 d5:2 g5 | f5:2 d5 bb4:3 | eb5:2 c5 a4:2 d5 | g4:6', a='Gm Gm D7 Gm Gm Bb D7 Gm',
  B='d5:3 f5:3 | eb5:2 f5 g5:3 | a5:2 g5 f5:2 c5 | d5:6 | eb5:3 bb5:3 | g5:2 f5 eb5:2 c5 | c#5:2 e5 g5:2 bb5 | a5:6', b='Bb Eb F Bb Eb Cm Edim D')
# --- desert
scene('desert-scene-1', 'Caravan of One Thousand Bells', 'you hear it on Monday; it arrives on Thursday', 'bolero', 'D hijaz', .24, **FOUR, hi='oboe', lo='clarinet', c3='zither', pl='zither 50-76', sp='toll 69-81', drums=('frame', 'rim', 'tamb'), u=2, hall=(2.3, .92), air=2.8,
  A='d5:3 eb5 f#5:2 eb5 d5 | g5:3 f#5 eb5:2 bb4:2 | d5 eb5 f#5 g5 a5:2 f#5:2 | d5:8 | g5:3 a5 bb5:2 a5 g5 | f#5:3 eb5 c5:4 | eb5 f5 g5 eb5 c5:2 g5:2 | f#5:8', a='D Gm D D Gm D7 Cm D',
  B='a5:3 bb5 a5:2 f#5:2 | g5:3 a5 bb5:4 | c6:3 bb5 g5:2 eb5:2 | d5:8 | bb5:3 a5 g5:2 d5:2 | a5:3 g5 f#5:4 | g5 f5 eb5 g5 c5:2 eb5:2 | d5:8', b='D Gm Cm D Gm D Cm D')
scene('desert-scene-2', 'Wedding Behind the Third Dune', 'follow the noise, bring a plate', 'dance', 'E hijaz', .19, **SEVEN, hi='oboe', lo='fiddle-1', c3='tin', pl='gut 52-76', sp='glock 80-96', drums=('frame', 'rim', 'tamb'), u=2, hall=(1.7, .94), air=2.6,
  A='e5:2 f5 g#5 a5:2 g#5 | f5 g#5 a5 f5 c5:3 | b4:2 d5 f5 a5:2 f5 | e5:4 g#5:3 | a5:2 b5 c6 b5:2 a5 | g5 a5 b5 g5 d5:3 | f5 e5 d5:2 b4:2 d5 | e5:7', a='E F Bdim E Am G Bdim E',
  B='c6:2 b5 a5 e5:3 | b5:2 a5 g5 d5:3 | a5:2 g5 f5 c5:3 | g#5:4 e5:3 | a5 b5 c6 a5 e5:3 | g5 a5 b5 g5 d5:3 | f5 a5 f5 d5 b4:3 | e5:7', b='Am G F E Am G Bdim E')
scene('desert-scene-3', 'The City Is Only There at Noon', 'they left the gate open, and somebody has poured the tea', 'quest', 'G phrygian', .205, **FOUR, hi='oboe', lo='cello', c3='flute', pl='zither 50-79', sp='glock 80-96', drums=('frame', 'rim', 'tamb'), u=3, hall=(2.7, .92), air=2.8,
  A='g4:3 ab4 bb4:2 d5:2 | eb5:3 d5 c5:4 | ab4:3 c5 eb5:2 ab5:2 | g5:8 | d5:3 eb5 f5:2 bb5:2 | ab5:3 g5 eb5:4 | f5:3 eb5 c5:2 f4:2 | g4:8', a='Gm Cm Ab Eb Bb Ab Fm Gm',
  B='bb5:4 g5:3 ab5 | bb5:4 f5:4 | c6:4 ab5:3 g5 | f5:8 | eb5:4 g5:4 | f5:4 d5:4 | ab5:3 g5 f5:2 c5:2 | d5:8', b='Eb Bb Ab Fm Eb Bb Fm Gm')
scene('desert-scene-4', 'Night Prayer of the Salt Miners', 'the salt answers', 'chant', 'A phrygian', .245, **LONG, hi='violins', lo='cello', c3='oboe', pl='zither 45-69', sp='toll 64-81', drums=('frame', 'rim', 'tamb'), u=1, hall=(3., .88), air=2.4,
  A='a4:3 bb4 c5:2 e5:2 | f5:3 e5 d5:2 bb4:2 | c5:3 d5 e5:2 g5:2 | e5:8 | a5:3 g5 e5:2 c5:2 | d5:3 f5 bb5:2 f5:2 | e5 d5 c5 bb4 g4:2 bb4:2 | a4:8', a='Am Bb C Am Am Bb Gm Am',
  B='c6:4 a5:4 | bb5:4 f5:4 | g5:4 e5:4 | f5:8 | d5:4 a5:4 | c5:4 g5:4 | bb4:3 d5 g5:2 bb5:2 | a5:4 e5:4', b='F Bb C F Dm C Gm Am')
# --- blackspire
scene('blackspire-scene-1', 'Vespers for Something Else', 'the candles lean away from the altar', 'chant', 'B minor', .245, **FOUR, hi='violins', lo='cello', c3='bassoon', pl='organ 47-71', sp='toll 66-78', drums=('giant', 'clack', 'shack'), u=1, hall=(3.4, .84), air=1.8,
  A='b4:4 d5:2 c#5:2 | b4:3 g4 e5:4 | f#5:3 e5 d5:2 b4:2 | c#5:8 | d5:4 f#5:2 e5:2 | g5:3 f#5 d5:4 | c#5:3 e5 g5:2 a#4:2 | b4:8', a='Bm Em Bm F# Bm G C#dim Bm',
  B='f#5:4 b5:4 | a5:4 e5:4 | g5:3 f#5 d5:4 | f#5:8 | g5:4 e5:4 | f#5:4 d5:4 | e5:3 g5 c#5:4 | a#4:8', b='Bm A G D Em Bm C#dim F#')
scene('blackspire-scene-2', 'She Rode Up the Outside', 'there is a perfectly good staircase', 'quest', 'C minor', .195, **FOUR, hi='oboe', lo='cello', c3='clarinet', pl='harpsi 48-75', sp='toll 72-84', drums=('war', 'clack', 'shack'), u=2, hall=(2.8, .86), air=2.,
  A='c5:3 d5 eb5:2 g5:2 | ab5:3 g5 f5:2 c5:2 | d5:3 f5 g5:2 b4:2 | c5:8 | g5:3 ab5 bb5:2 eb5:2 | ab5:3 g5 eb5:2 c5:2 | f5:3 eb5 d5:2 b4:2 | c5:8', a='Cm Fm G Cm Eb Ab G7 Cm',
  B='g5:4 c6:4 | bb5:4 g5:4 | ab5:4 eb5:3 f5 | g5:8 | ab5:4 f5:4 | g5:4 eb5:4 | c5:3 eb5 f#5:2 a5:2 | g5:4 b5:4', b='Cm Eb Ab Cm Fm Cm Adim G')
scene('blackspire-scene-3', 'Changing of the Gargoyles', 'at midnight; do not blink, they are shy', 'march', 'D minor', .225, **FOUR, hi='bassoon', lo='bone', c3='clarinet', pl='harpsi 47-71', sp='toll 69-81', drums=('giant', 'clack', 'shack'), u=1, hall=(2.7, .86), air=1.9,
  A='d5:2 a4 d5 f5:2 e5 d5 | bb4:2 d5 f5 bb5:4 | a5:2 g5 e5 c#5:2 e5:2 | f5:6 -:2 | d5:2 a4 d5 a5:2 g5 f5 | g5:2 bb5 g5 d5:4 | c#5:2 e5 g5 bb5:2 e5:2 | d5:6 -:2', a='Dm Bb A Dm Dm Gm Edim Dm',
  B='a5:4 f5:3 g5 | a5:2 bb5:2 c6:4 | bb5:4 g5:3 f5 | e5:8 | f5:4 d5:3 e5 | f5:2 g5:2 bb5:4 | f5:3 g5 f5:2 b4:2 | a4:4 c#5:4', b='F F Gm C Dm Bb Bdim A')
scene('blackspire-scene-4', 'A Dance Before the Verdict', 'the judge has asked for the slow one', 'tango', 'F# minor', .22, **LONG, hi='fiddle', lo='cello', c3='bassoon', pl='harpsi 49-73', sp='toll 66-81', drums=('frame', 'clack', 'shack'), u=1, hall=(2.3, .88), air=2.,
  A='c#5:3 f#5:3 a5:2 | g#5:3 a5 g#5 f5 c#5:2 | d5:3 f#5:3 b5:2 | a5:6 g#5:2 | f#5:3 a5:3 c#6:2 | b5:3 c#6 b5 a5 f#5:2 | f5:3 g#5:3 b5:2 | a5:4 f#5:4', a='F#m C# Bm F#m F#m Bm C#7 F#m',
  B='a5:3 c#6:3 e5:2 | b5:3 g#5:3 e5:2 | a5:3 f#5:3 d5:2 | c#5:6 e5:2 | d5:3 b5:3 f#5:2 | c#5:3 a5:3 f#5:2 | c5:3 d#5:3 f#5:2 | g#5:3 f5:3 c#5:2', b='A E D A Bm F#m G#7 C#')
# --- winterhold
scene('winterhold-scene-1', 'The Long Table Is Empty', 'they took their shields; it will be a cold walk', 'quest', 'B minor', .21, **FOUR, hi='tenor', lo='cello', c3='fiddle', pl='psaltery 59-83', sp='toll 66-78', drums=('war', 'clack', 'shake'), u=3, hall=(2.4, .9),
  A='b4:3 c#5 d5:2 f#5:2 | e5:3 d5 a4:4 | g4:3 b4 d5:2 g5:2 | f#5:8 | b5:3 a5 f#5:2 d5:2 | e5:3 f#5 a5:4 | g5:3 f#5 e5:2 c#5:2 | b4:8', a='Bm A G Bm Bm A Em Bm',
  B='d6:4 a5:3 b5 | c#6:4 a5:4 | b5:4 g5:3 a5 | f#5:8 | g5:4 b5:3 a5 | f#5:4 d5:4 | e5:3 f#5 g5:2 b5:2 | a#5:4 f#5:4', b='D A G D G Bm Em F#')
scene('winterhold-scene-2', 'Who Can Drink and Jump', 'nobody can, but the list of names is long', 'dance', 'G mixo', .185, **JIG, hi='fiddle', lo='tenor', c3='chanter', pl='psaltery 55-79', sp='glock 80-96', drums=('frame', 'clap', 'shake'), u=2, hall=(1.6, .94),
  A='g5:2 d5 b4:2 d5 | g5 a5 b5 g5:2 d5 | f5:2 c5 a4:2 c5 | f5 g5 a5 f5:3 | g5:2 b5 d6:2 b5 | c6 b5 a5 g5:2 e5 | f5 e5 d5 c5:2 a4 | g4:3 g5:3', a='G G F F G C F G',
  B='b5:2 c6 d6:2 b5 | c6:2 a5 f5:3 | b5:2 g5 d5:2 g5 | a5:3 c5:3 | e5:2 g5 c6:2 g5 | b5:2 g5 d5:3 | f5 g5 a5 c6:2 a5 | g5:6', b='G F G F C G F G')
scene('winterhold-scene-3', 'Row Her to the Pyre', 'she would have complained about the weather', 'chant', 'E dorian', .25, **FOUR, hi='tenor', lo='cello', c3='fiddle', pl='psaltery 55-79', sp='toll 64-76', drums=('war', 'clack', 'shake'), u=2, hall=(2.8, .88),
  A='e5:3 d5 b4:4 | d5:3 e5 f#5:2 a4:2 | g4:3 b4 e5:2 g5:2 | f#5:4 d5:4 | b5:3 a5 g5:2 e5:2 | e5:3 d5 c#5:4 | d5:2 b4:2 a4:2 f#4:2 | e4:8', a='Em D Em D Em A Bm Em',
  B='g5:4 b5:4 | a5:4 f#5:4 | e5:3 f#5 g5:4 | b4:8 | c#5:4 e5:4 | d5:4 b5:4 | a5:3 g5 f#5:2 d5:2 | b4:8', b='G D C Em A G D Em')
scene('winterhold-scene-4', 'The Wolves Keep Step', 'on both sides of the road, very politely', 'march', 'A dorian', .22, **JIG, hi='tenor', lo='bone', c3='fiddle', pl='psaltery 57-81', sp='glock 80-96', drums=('war', 'clack', 'shake'), u=2, hall=(2., .9),
  A='a4:2 c5 e5:2 d5 | c5:2 b4 g4:3 | a4:2 b4 c5:2 e5 | d5:6 | e5:2 g5 a5:2 g5 | f#5:2 d5 a4:3 | c5:2 b4 g4:2 b4 | a4:6', a='Am G Am D Am D G Am',
  B='c6:3 g5:2 a5 | b5:2 a5 g5:3 | a5:2 f#5 d5:3 | e5:6 | g5:2 e5 c5:3 | b4:2 d5 g5:3 | c5:2 e5 a5:2 e5 | b4:6', b='C G D Em C G Am Em')
# --- sanctum
scene('sanctum-scene-1', 'Seven Planets on Seven Strings', 'the eighth is somewhere behind the couch', 'clockwork', 'A lydian', .2, **SEVEN, hi='clarinet', lo='viola', c3='flute', pl='concert 45-74', sp='glock 80-98', drums=('frame', 'triangle', 'glint'), u=3, wheels=('glock 73-91', 'harp 57-79', 'vibes 57-79'), hall=(2.3, .93), air=3.,
  A='e5:4 c#5:3 | d#5:4 f#5:3 | e5:2 g#5:2 a5:3 | c#5:7 | a5:4 c#6:3 | f#5:4 d#5:3 | e5:2 g#5:2 b4:3 | a4:7', a='A B A F#m A B E A',
  B='c#6:4 a5:3 | b5:4 g#5:3 | a5:4 f#5:3 | e5:7 | f#5:4 a5:3 | b5:4 d#5:3 | c#5:2 e5:2 g#5:3 | b5:7', b='F#m E D A F#m B C#m E')
scene('sanctum-scene-2', 'The Cat Knows a Better Spell', 'it only opens doors, but it opens all of them', 'lofi', 'F# minor', .235, **FOUR, hi='clarinet', lo='vibes', c3='flute', pl='piano 54-78', sp='glock 80-98', drums=('kick', 'rim', 'shake'), lilt=(0, .2), u=2, hall=(1.7, .94), air=2.8,
  A='c#5:3 e5 f#5:2 a5:2 | f#5:3 e5 d5:4 | b4:3 d5 g#5:2 e5:2 | c#5:6 -:2 | a5:3 g#5 f#5:2 c#5:2 | f#5:3 a5 d5:4 | b4:3 d5 g#4:2 b4:2 | f#4:6 -:2', a='F#m7 Dmaj7 E A F#m7 Dmaj7 C#7 F#m7',
  B='f#5:4 a5:3 c#6 | b5:4 g#5:4 | a5:4 c#5:3 e5 | f#5:8 | d5:4 f#5:4 | e5:4 g#5:4 | b4:3 d5 f#5:2 a5:2 | f5:8', b='Dmaj7 E A F#m7 Dmaj7 E Bm7 C#7')
scene('sanctum-scene-3', 'The Broom Has Other Plans', 'and so do the forty buckets', 'sneak', 'C harm', .185, **FOUR, hi='clarinet', lo='bassoon-1', c3='xylo', pl='harp 48-72', sp='glock 80-98', drums=('frame', 'block', 'glint'), u=1, hall=(1.7, .94), air=2.6,
  A='g4 -:1 c5 -:1 eb5 d5 eb5:2 | f5 -:1 ab5 -:1 f5:4 | d5 -:1 b4 -:1 g4 ab4 b4:2 | c5:2 eb5:2 g5:4 | g5 -:1 eb5 -:1 c5 b4 c5:2 | ab5 -:1 f5 -:1 c5:4 | b4 d5 f5 ab5 g5 f5 d5:2 | c5:4 -:4', a='Cm Fm G Cm Cm Fm G7 Cm',
  B='eb5:3 d5 eb5:2 g5:2 | f5:3 eb5 d5:2 bb4:2 | c5:3 b4 c5:2 eb5:2 | d5:6 -:2 | ab5:3 g5 ab5:2 c6:2 | g5:3 f#5 g5:2 eb5:2 | f#5 a5 c6 a5 f#5:2 d5:2 | g5:4 -:4', b='Eb Bb Cm G Ab Cm D7 G')
scene('sanctum-scene-4', 'The Tower Between Two Seconds', 'climb quickly; no, more quickly than that', 'quest', 'D dorian', .2, **LONG, hi='flute', lo='viola', c3='clarinet', pl='concert 47-77', sp='glock 80-98', drums=('war', 'triangle', 'glint'), u=3, hall=(2.5, .92), air=3.,
  A='d5:3 e5 f5:2 a5:2 | g5:3 b5 a5 g5 d5:2 | e5:3 c5:3 g5:2 | a5:8 | f5:3 a5 c6:2 a5:2 | b5:3 a5 g5:2 d5:2 | e5:3 g5 e5 c5 g4:2 | d5:8', a='Dm G C Am F G C Dm',
  B='a5:3 d6:3 a5:2 | c6:3 g5:3 e5:2 | bb5:3 f5:3 d5:2 | a5:8 | g5:3 bb5:3 d6:2 | a5:3 f5:3 d5:2 | e5:3 g5:3 bb5:2 | a5:4 c#5:4', b='Dm C Bb Dm Gm Dm Edim A')
# --- colosseum
scene('colosseum-scene-1', 'The Governor Arrives Late', 'everyone has been standing since Tuesday', 'march', 'Bb major', .215, **FOUR, hi='trumpet', lo='bone', c3='clarinet', pl='harp 46-74', sp='glock 80-96', drums=('war', 'tamb', 'shake'), u=2, hall=(2.3, .88),
  A='f5:2 d5 f5 bb5:2 a5 bb5 | g5:2 eb5 g5 c6:4 | a5:2 f5 a5 c6:2 a5:2 | bb5:6 -:2 | f5:2 d5 f5 bb5:2 c6 d6 | c6:2 bb5 g5 eb5:4 | f5:2 g5 a5 c5:2 eb5:2 | d5:6 -:2', a='Bb Cm F Bb Bb Eb F Bb',
  B='d6:4 bb5:3 a5 | g5:2 bb5:2 d5:4 | eb5:4 g5:3 bb5 | a5:8 | g5:4 bb5:3 c6 | d6:2 bb5:2 f5:4 | e5:3 g5 bb5:2 g5:2 | a5:4 c6:4', b='Gm Gm Eb F Eb Bb Edim F')
scene('colosseum-scene-2', 'Sand Falls on the Names', 'one hand sweeps them clear again, every morning', 'bolero', 'D phrygian', .28, **JIG, hi='oboe', lo='mute', c3='clarinet', pl='gut 45-74', sp='toll 69-81', drums=('frame', 'rim', 'tamb'), u=2, hall=(2.7, .88),
  A='a4:3 d5:2 eb5 | f5:2 eb5 d5:3 | g5:2 f5 eb5:2 bb4 | d5:6 | a5:2 bb5 a5:2 f5 | g5:2 f5 d5:3 | c5:2 eb5 g5:2 eb5 | d5:6', a='Dm Bb Eb Dm Dm Gm Cm Dm',
  B='f5:3 a5:3 | bb5:2 a5 f5:3 | g5:2 a5 bb5:2 g5 | a5:6 | c6:2 bb5 g5:3 | bb5:2 a5 f5:3 | eb5:2 g5 bb5:2 g5 | f5:6', b='F Bb Gm F Cm Bb Eb Dm')
scene('colosseum-scene-3', 'A Wooden Sword and a Name', 'in the end that is all you can carry out', 'quest', 'E minor', .205, **FOUR, hi='mute', lo='cello', c3='oboe', pl='gut 45-76', sp='glock 80-96', drums=('war', 'tamb', 'shake'), u=3, hall=(2.6, .88),
  A='e5:3 f#5 g5:2 b4:2 | c5:3 d5 e5:4 | d5:3 e5 f#5:2 a5:2 | g5:8 | b5:3 a5 g5:2 e5:2 | c6:3 b5 g5:4 | f#5:3 g5 f#5:2 d#5:2 | e5:8', a='Em C D G Em C B Em',
  B='b5:4 d6:3 c6 | b5:4 g5:4 | a5:4 c6:3 b5 | a5:4 f#5:4 | g5:4 b5:3 a5 | g5:4 e5:4 | f#5:3 g5 a5:2 c5:2 | b4:8', b='G Em Am D G C F#dim B')
scene('colosseum-scene-4', 'The Cheap Seats Know Every Step', 'and every insult', 'dance', 'A mixo', .185, **LONG, hi='tin', lo='clarinet', c3='trumpet', pl='gut 50-76', sp='glock 80-96', drums=('frame', 'clap', 'tamb'), u=2, hall=(1.9, .92),
  A='a5 g5 e5 c#5:2 e5 a5:2 | g5 f#5 d5 b4:2 d5 g5:2 | f#5 a5 f#5 d5:2 f#5 a5:2 | e5:3 c#5:3 a4:2 | a5 b5 c#6 a5:2 e5 a5:2 | b5 a5 g5 d5:2 g5 b5:2 | a5 f#5 d5 g5:2 e5 b4:2 | a4:6 a5:2', a='A G D A A G D/G A',
  B='c#6:3 a5:3 e5:2 | b5:3 g5:3 d5:2 | a5:3 f#5:3 d5:2 | e5:6 c#5:2 | f#5:3 a5:3 d6:2 | c#6:3 a5:3 e5:2 | b4:3 d5:3 g5:2 | e5:8', b='A G D A D A G A')
# --- galleon
scene('galleon-scene-1', 'Hornpipe for a Borrowed Leg', 'its owner would like it back by Sunday', 'dance', 'A major', .18, **FOUR, hi='fiddle', lo='tin', c3='harmonica', pl='gut 50-76', sp='glock 80-96', drums=('frame', 'clap', 'shake'), u=2, hall=(1.4, .95),
  A='e5 a5 c#6 a5 b5 a5 e5:2 | f#5 a5 d6 a5 f#5:2 a5:2 | e5 c#5 e5 a5 g#5 f#5 e5 c#5 | b4:2 e5:2 b4:4 | e5 a5 c#6 a5 b5 c#6 a5:2 | d6 c#6 b5 a5 f#5:2 d5:2 | e5 g#5 b5 g#5 e5 d5 b4 g#4 | a4:2 c#5:2 a4:4', a='A D A E A D E A',
  B='c#6:2 a5 c#6 e5:4 | b5:2 g#5 b5 e5:4 | a5:2 f#5 a5 c#5:4 | d5 f#5 a5 f#5 d5:4 | c#5 e5 a5 e5 c#6:2 a5:2 | b5 d6 b5 f#5 d5:4 | e5 f#5 g#5 a5 b5 g#5 e5 d5 | c#5:4 a5:4', b='A E F#m D A Bm E A')
scene('galleon-scene-2', 'Port with a Red Lantern', 'she stole his hat, then his boat, then the evening', 'tango', 'C minor', .21, **LONG, hi='harmonica', lo='cello', c3='fiddle', pl='gut 48-75', sp='glock 80-96', drums=('frame', 'rim', 'shake'), u=2, hall=(1.5, .95),
  A='g4:3 c5:3 eb5:2 | d5:3 eb5 d5 b4 g4:2 | ab4:3 c5:3 f5:2 | eb5:6 d5:2 | c5:3 eb5:3 g5:2 | f5:3 g5 f5 eb5 c5:2 | b4:3 d5:3 ab5:2 | g5:4 c5:4', a='Cm G Fm Cm Cm Fm G7 Cm',
  B='eb5:3 g5:3 bb5:2 | bb5:3 f5:3 d5:2 | g5:3 eb5:3 bb4:2 | c5:6 eb5:2 | f5:3 ab5:3 c6:2 | g5:3 eb5:3 c5:2 | a4:3 c5:3 f#5:2 | g5:3 d5:3 b4:2', b='Eb Bb Eb Ab Fm Cm D7 G')
scene('galleon-scene-3', 'The Map Was Drawn by a Whale', 'it is accurate, but only from below', 'quest', 'D minor', .235, **JIG, hi='oboe', lo='cello', c3='flute', pl='concert 45-77', sp='glock 80-96', drums=('war', 'tamb', 'shake'), u=3, hall=(2.3, .92),
  A='d5:2 e5 f5:3 | a5:2 g5 e5:3 | f5:2 d5 bb4:3 | a4:6 | d5:2 f5 a5:3 | c6:2 bb5 g5:3 | a5:2 f5 e5:2 c#5 | d5:6', a='Dm C Bb F Dm C A Dm',
  B='a5:3 c6:2 a5 | bb5:3 f5:3 | g5:3 bb5:2 g5 | a5:6 | f5:3 a5:2 f5 | g5:3 d5:3 | e5:2 f5 g5:2 bb5 | a5:3 c#5:3', b='F Bb Gm F Dm Gm Edim A')
scene('galleon-scene-4', 'Stowaway in the Cheese', 'the cook suspects the cheese', 'sneak', 'E minor', .19, **FOUR, hi='tin', lo='bassoon-1', c3='fiddle', pl='gut 47-71', sp='glock 80-96', drums=('frame', 'block', 'shake'), u=2, hall=(1.4, .95),
  A='e5 -:1 g5 -:1 b5 a#5 b5:2 | c6 -:1 a5 -:1 e5:4 | d#5 -:1 f#5 -:1 a5 g5 f#5:2 | g5:2 b4:2 e5:4 | e5 -:1 b4 -:1 g5 f#5 e5:2 | a5 -:1 c6 -:1 a5:4 | f#5 a5 b5 a5 f#5 d#5 b4:2 | e5:4 -:4', a='Em Am B7 Em Em Am B7 Em',
  B='g5:3 a5 b5:4 | d5:3 e5 f#5:4 | e5:3 f#5 g5:2 e5:2 | b4:6 -:2 | c5:3 e5 a5:2 e5:2 | b4:3 e5 g5:2 e5:2 | f#5 a#5 c#6 a#5 f#5:2 e5:2 | d#5:4 -:4', b='G D Em B Am Em F#7 B')
# --- shrine
scene('shrine-scene-1', 'Vending Machine at the End of the Path', 'hot tea, cold tea, one wish', 'lofi', 'D major', .24, **FOUR, hi='flute', lo='zither', c3='vibes', pl='piano 50-78', sp='glock 80-96', drums=('kick', 'rim', 'shake'), lilt=(0, .18), u=2, hall=(1.9, .95), air=2.8,
  A='a4 b4 d5 f#5 e5:2 d5:2 | f#5:3 a5 b5:4 | b5 a5 f#5 e5 b4:2 e5:2 | f#5:6 -:2 | a5 b5 d6 b5 a5:2 f#5:2 | d5:3 f#5 b5:4 | e5 f#5 a5 f#5 e5:2 b4:2 | d5:6 -:2', a='Dmaj7 Bm7 Em7 Bm7 Dmaj7 Gmaj7 Em7 Dmaj7',
  B='b5:4 d6:3 b5 | a5:4 f#5:4 | g5:4 b5:3 a5 | f#5:8 | b5:4 g5:4 | a5:4 d5:4 | e5:3 g5 b5:2 g5:2 | a5:4 e5:4', b='Gmaj7 Dmaj7 Em7 Bm7 Gmaj7 Dmaj7 Em7 A')
scene('shrine-scene-2', 'Lantern Boats, Let Go One by One', 'yours turns once to look back', 'nocturne', 'A minor', .32, **FOUR, hi='flute', lo='cello', c3='zither', pl='concert 45-76', sp='glock 78-93', u=2, hall=(2.7, .94), air=3.,
  A='a4:2 b4:2 c5:2 e5:2 | f5:3 e5 c5:4 | b4:2 c5 e5 a5:4 | e5:8 | a5:2 b5:2 c6:2 b5 a5 | f5:3 a5 c5:4 | c5:2 b4 a4 f4:2 b4:2 | a4:8', a='Am F Am Em Am F Bdim Am',
  B='c6:4 b5:2 g5:2 | a5:3 b5 e5:4 | f5:2 a5:2 c6:4 | b5:8 | a5:4 f5:2 e5:2 | c5:3 e5 g5:4 | f5:2 e5 c5 a4:2 d5:2 | e5:8', b='C Am F Em Dm C Dm E')
scene('shrine-scene-3', 'Festival Drums, Two Streets Over', 'you were going to bed; you are not going to bed', 'dance', 'B minor', .19, **FOUR, hi='flute', lo='fiddle', c3='zither', pl='zither 52-76', sp='glock 80-96', drums=('giant', 'clack', 'shake'), u=3, hall=(1.9, .94), air=2.6,
  A='b4 d5 e5 f#5 f#5:2 e5 d5 | e5 f#5 a5 b5 a5:2 f#5:2 | b5 a5 f#5 e5 d5:2 b4:2 | f#5:4 c#5:4 | d5 f#5 a5 b5 d6:2 b5 a5 | g5 b5 a5 g5 d5:2 g5:2 | f#5 e5 c#5 a4 e5:2 c#5:2 | b4:4 b5:4', a='Bm A Bm F#m D G A Bm',
  B='f#5:2 a5:2 b5:4 | a5:2 f#5:2 d5:4 | e5:2 g5:2 b5:4 | f#5:8 | b5:2 d6:2 g5:4 | a5:2 b5:2 f#5:4 | e5 f#5 g5 e5 c#5:2 e5:2 | f#5:4 a#4:4', b='Bm D Em Bm G D Em F#')
scene('shrine-scene-4', 'The Fox Walks in Front', 'it does not look back; it knows you are lost', 'quest', 'F# minor', .21, **FOUR, hi='flute', lo='cello', c3='zither', pl='zither 49-78', sp='chime 66-85', drums=('giant', 'slit', 'shake'), u=2, hall=(2.5, .93), air=2.8,
  A='f#5 e5 c#5 b4 c#5:4 | d5:2 e5 f#5 a5:4 | b5 a5 f#5 e5 b4:2 e5:2 | c#5:8 | f#5:2 a5 b5 c#6:4 | b5 a5 f#5 a5 d5:4 | e5:2 c#5 b4 g#4:2 b4:2 | f#5:8', a='F#m D E A F#m D C#m F#m',
  B='c#6:4 a5:4 | b5:4 g#5:3 e5 | f#5:4 a5:3 b5 | c#6:8 | a5:4 f#5:4 | g#5:4 e5:3 c#5 | d5:3 e5 f#5:2 a5:2 | g#5:8', b='F#m E D A D E Bm C#')
# --- star deck, city rooftop
scene('stardeck-scene-1', 'Observation Lounge, Second Shift', 'tea, two chairs, and a nebula nobody has named', 'lofi', 'B minor', .24, **FOUR, hi='flute', lo='viola', c3='laser', pl='vibes 57-81', sp='glock 80-98', drums=('kick', 'rim', 'hat'), lilt=(0, .14), u=2, hall=(2.3, .94), air=3.,
  A='f#5:3 a5 b5:2 d5:2 | b4:3 d5 g5:4 | a5:3 g5 e5:2 c#5:2 | f#5:6 -:2 | b5:3 a5 f#5:2 d5:2 | g5:3 b5 d5:4 | e5:3 f#5 c#5:2 a#4:2 | b4:6 -:2', a='Bm7 Gmaj7 A Bm7 Bm7 Gmaj7 F#7 Bm7',
  B='b5:4 d6:3 a5 | c#6:4 a5:4 | f#5:4 a5:3 c#5 | d5:8 | g5:4 b5:4 | a5:4 e5:4 | d5:3 e5 g5:2 b5:2 | a#5:4 f#5:4', b='Gmaj7 A F#m7 Bm7 Gmaj7 A Em7 F#7')
scene('stardeck-scene-2', 'Dress Uniforms, Main Bay, Ten Hundred', 'somebody has polished the shuttle', 'march', 'Eb major', .22, **FOUR, hi='trumpet', lo='horn', c3='oboe', pl='harp 51-79', sp='glock 80-98', drums=('war', 'triangle', 'hat'), u=2, hall=(2.3, .92), air=2.8,
  A='bb4:3 eb5 g5:2 bb5:2 | ab5:3 g5 eb5:4 | f5:3 g5 ab5:2 c6:2 | bb5:8 | g5:3 bb5 eb5:2 g5:2 | ab5:3 c6 f5:4 | d5:3 f5 bb5:2 ab5:2 | g5:6 -:2', a='Eb Ab Fm Eb Eb Fm Bb7 Eb',
  B='g5:4 c6:3 bb5 | ab5:4 f5:4 | bb5:4 g5:3 ab5 | bb5:8 | c6:4 ab5:3 g5 | f5:4 d5:4 | c5:3 eb5 f5:2 a5:2 | bb5:4 d5:4', b='Cm Fm Eb Eb Ab Bb F7 Bb')
scene('skyline-scene-1', 'Last Train, Window Seat', 'the city goes by with its lights on, thinking', 'lofi', 'G minor', .23, **FOUR, hi='sax-1', lo='cello', c3='vibes', pl='piano 50-77', sp='glock 80-96', drums=('kick', 'rim', 'hat'), lilt=(0, .2), u=2, hall=(1.7, .93), air=2.6,
  A='bb5:3 a5 g5:2 d5:2 | eb5:3 g5 bb4:4 | g5:3 f5 eb5:2 c5:2 | d5:6 -:2 | g5:3 bb5 d6:2 bb5:2 | bb5:3 c6 g5:4 | f#5:3 a5 c5:2 eb5:2 | d5:6 -:2', a='Gm7 Ebmaj7 Cm7 Gm7 Gm7 Ebmaj7 D7 Gm7',
  B='g5:4 bb5:3 d6 | c6:4 a5:4 | bb5:4 f5:3 d5 | g5:8 | eb5:4 g5:4 | d5:4 bb5:4 | a5:3 g5 e5:2 c#5:2 | d5:4 f#5:4', b='Ebmaj7 F Bb Gm7 Cm7 Gm7 A7 D7')
scene('skyline-scene-2', 'Two Strangers and a Water Tower', 'neither of them came up here for the view', 'tango', 'A minor', .215, **LONG, hi='sax-1', lo='cello', c3='fiddle', pl='piano 48-74', sp='glock 80-96', drums=('kick', 'rim', 'hat'), u=2, hall=(1.8, .92), air=2.4,
  A='e5:3 a5:3 c6:2 | b5:3 c6 b5 g#5 e5:2 | f5:3 a5:3 d6:2 | c6:6 b5:2 | a5:3 c6:3 e5:2 | d5:3 e5 f5 a5 d5:2 | g#5:3 b5:3 d5:2 | c5:4 a4:4', a='Am E Dm Am Am Dm E7 Am',
  B='c6:3 g5:3 e5:2 | d5:3 g5:3 b5:2 | a5:3 f5:3 c5:2 | e5:6 g5:2 | f5:3 d5:3 a5:2 | e5:3 c5:3 a5:2 | f#5:3 a5:3 d#5:2 | e5:3 g#5:3 b5:2', b='C G F C Dm Am B7 E')
