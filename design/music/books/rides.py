"""Two more regular songs for every room, in the styles of finale2.py but with room to breathe: clean guitars on the road, slow machines,
a small jazz band, songs to sing along with, hand drums, and ballads that grow into guitars."""
from books.finale import NAMES, rise
from books.finale2 import OPEN, club, hold, over, rock, row
from books.styles import LEVELS, SAME
from studio import piece

FORMS = dict(
    road='''
  i : - / tw k0 / dyn=.55 swell=cymbal
  A : ~{hi} / tw hy k0 / bass=bass:0,4 dyn=.85
  A : ~{hi}+~{lo} / tw hy k1 c1 / bass=bass:0,4 dyn=.95 fill=f0
  B : ~violins+~{lo} / hy k1 c2 / bass=bass:0,4 pad=low dyn=1 fill=f0
  A : ~{hi}>~{lo} / tw hy k1 c1 / bass=bass:0,4 dyn=1 fill=fl
  A : ~solo / ga gr hy k2 / pad=low dyn=1.15 fill=fl
  B : ~women+~men-1+~violins / gb gs k2 c2 / pad=low dyn=1.2 fill=fl
  A : ~{lo} / tw hy k0 c1 / bass=bass:0,4 with=H@~{hi} dyn=.85 fill=f0
  B : ~{hi}+~women+~violins / gb gs k2 c2 / pad=low dyn=1.2 fill=fl
  A : ~{hi}+~solo / ga gr hy k2 c1 / with=H@~women+~men-1 pad=low dyn=1.3 fill=fl
  i : - / tw hy k0 / dyn=.7>.45''',
    neon='''
  i : - / bl a0 / pad=soft dyn=.5>.7 swell=cymbal
  A : ~{hi} / bl a0 k0 / pad=soft dyn=.85
  A : ~{hi} / bl a0 k1 c1 / with=H@~cello-1 dyn=.95 fill=f0
  B : ~{lo}+~violins / bl a1 k1 c2 / pad=wide dyn=1 fill=f0
  A : ~laser / bl a1 st k2 / with=H@~women pad=soft dyn=1.1 fill=fl
  B : ~women+~men-1+~{hi} / bl a1 st k2 c2 / pad=wide dyn=1.15 fill=fl
  H=a : ~{lo} / a0 c1 k0 / pad=glass bass=pulse:0 dyn=.8 fill=f0 swell=cymbal
  A : ~{hi}+~violins / bl a1 st k2 c1 / with=H@~men-1 dyn=1.15 fill=fl
  B : ~laser+~women+~{hi} / bl a1 st k2 c2 / pad=wide with=H2@~men-1 dyn=1.25 fill=fl
  i : - / bl a0 c1 / pad=soft dyn=.75>.4''',
    lounge='''
  i : - / jz pn / walk dyn=.55
  A : {hi} / jz pn / walk dyn=.85
  A : {hi}+{lo} / jz pn c1 / walk dyn=.95
  B : ~{lo} / jz pn c2 / walk pad=soft dyn=.95
  A : {hi} / jz pn bb c1 / walk with=H@~violins dyn=1.05
  A : {lo}>{hi} / jz pn c1 / walk dyn=1 every=1
  B : ~violins+~{lo} / jy pn bb c2 / walk pad=high dyn=1.1
  A : solo+{hi} / jy pn bb / walk pad=soft dyn=1.15
  B : ~trumpet+~violins+~{hi} / jy pn bb c2 / walk pad=high dyn=1.2
  A : {hi}+{lo}+trumpet / jy pn bb c1 / walk with=H@~women dyn=1.25
  i : - / jz pn / walk dyn=.8>.5''',
    # C is what everybody sings
    shanty='''
  i : - / hy k0 / dyn=.6
  A : ~men-1 / hy k0 / bass=bass:0 dyn=.85
  C : ~men-1+~women / hy k0 cl / bass=bass:0 dyn=1
  A : {hi} / hy k1 c1 / bass=bass:0 dyn=.95 fill=f0
  A : ~men-1+{lo} / hy k1 c1 / bass=bass:0 with=H@~cello-1 dyn=1 fill=f0
  C : ~men-1+~women+~violins / hy k1 cl c2 / bass=tuba:0 pad=low dyn=1.15 fill=fl
  B : {hi}+{lo} / hy k1 c2 / bass=bass:0 dyn=1.05 fill=f0
  A : ~men-1+{hi} / ga gr hy k2 c1 / dyn=1.15 fill=fl
  C : ~men-1+~women+~violins+~solo / gc gx hy k2 cl / pad=low dyn=1.25 fill=fl
  C : ~men-1+~women / hy cl k0 / bass=bass:0 dyn=1 fill=fl
  C : ~women+~men-1+~violins+{hi} / gc gx hy k2 cl c2 / pad=low+choir dyn=1.35 fill=fl''',
    caravan='''
  i : - / c1 k0 / drone={dr} dyn=.55
  A : ~{hi} / c1 k0 / drone={dr} dyn=.85
  A : {hi}+{lo} / c1 k1 / drone={dr} bass=bass:0,4 dyn=.95
  B : ~{lo} / c2 k1 / bass=bass:0,4 pad=low dyn=.95
  i : - / c1 c2 kw / bass=bass:0,4 dyn=.8>1
  A : ~{hi}+~violins / c1 k1 kw / with=H@~men-1 bass=bass:0,4 dyn=1.1
  B : ~women+~{lo} / c2 k1 kw / pad=low bass=bass:0,4 dyn=1.1
  A : {lo}>{hi} / c1 k0 / drone={dr} dyn=.85
  B : ~women+~men-1+~violins / c2 k1 kw gb gs / pad=low dyn=1.2
  A : ~{hi}+~violins+~{lo} / c1 k1 kw ga gr / with=H@~women+~men-1 pad=low dyn=1.3
  i : - / c1 k0 / drone={dr} dyn=.75>.4''',
    power='''
  i : - / c1 / pad=soft dyn=.5
  A : ~{hi} / c1 / bass=bass:0 dyn=.8
  A : ~{hi}+~{lo} / c1 k0 / pad=soft bass=bass:0 dyn=.9 swell=cymbal
  B : ~women+~{lo} / c1b k1 / pad=low bass=bass:0,4 dyn=1.05 fill=fl
  A : ~solo / ga gr c1 k1 / pad=low dyn=1.15 fill=fl
  B : ~women+~men-1+~violins / gb gs c1b k2 / pad=low dyn=1.25 fill=fl
  A : ~{lo} / c1 c2 / pad=glass bass=bass:0 dyn=.75 swell=cymbal
  H=a : ~women+~men-1 / so ga gr k2 / pad=low dyn=1.2 fill=fl
  B : ~women+~men-1+~violins+~solo / gb gs c1b k2 / pad=low+choir dyn=1.35 fill=fl
  A : ~{hi}+~solo+~violins / ga gr c1 k2 / 2nd=solo with=H@~women+~men-1 pad=low dyn=1.35 fill=fl
  i : - / c1 / pad=soft dyn=.7>.4 rit=.1''')
HAND = {8: ('0b 2s 3s.6 4f 6s 7s.6', '0b 1s.4 2s 3s.6 4f 5s.4 6s 7s.6'), 6: ('0b 1s.5 2s 3f 4s.5 5s',) * 2, 7: ('0b 1s.4 2s 3s.5 4f 5s 6s.5',) * 2, 9: ('0b 2s 3s 5s.5 6f 7s.5 8s',) * 2}


def ride(name, title, about, form, key, speed, groups, back, hi, lo, riff=('0 0 7 0 12 7 5 7',), push=(3, 5), machine=False, kit='', **own):
    root, mode = key.lower().split()
    size, a, b = sum(groups), own['a'], own.get('b', own['a'])
    starts = [sum(groups[:k]) for k in range(len(groups))]
    halves = [k / 2 for k in range(2 * size)]
    i = own.pop('i', ' '.join(x.split('/')[0] for x in a.split()[:4]))
    drums = (club if machine else rock)(groups, back, *(() if machine else (push,)))
    wave = lambda *s: ' '.join(f'{e:g}:{s[k % len(s)]}' for k, e in enumerate(halves))
    parts = dict(k1=drums['k1'], k2=drums['k2'], fl=drums['fl'], i=i, H=hold(a, size, 60), H2=hold(b, size, 60),
                 k0=(f"kit {row('thump', [(e, .8) for e in starts])} ; {row('hat', [(e, .35) for e in range(size)])}" if machine else f"kit {row('kick', [(0, .7), (starts[-1], .5)])} ; {row('rim', [(e, .4) for e in back])} ; {row('shake', [(e, .45 if e in starts else .25) for e in range(size)])}"),
                 f0=f"kit kick 0:.8 ; {row('snare', [(e, .3 + .4 * e / size) for e in halves[size:]])} ; {row('tomh', [(e, .5) for e in range(size // 2)])}",
                 tw=over('twang', a, riff, 40), hy='hand lute | ' + HAND[size][form == 'shanty'],
                 ga=over('axe', a, (OPEN.get(size, f'0:{size}'),)), gr=over('growl', a, (' '.join(['0'] * size),)), gb=over('axe', b, (OPEN.get(size, f'0:{size}'),)), gs=over('growl', b, (' '.join(['0'] * size),)),
                 so=f'arp solo 62-85 r.6 | {wave(0, 1, 2, 3, 2, 1, 2, 3)} | {wave(4, 3, 2, 3, 2, 1, 2, 0)}',
                 bl='arp pulse 33-45 r.6 | ' + ' '.join(f'{e:g}:0' for e in halves if e not in starts and (e % 1 == 0 or e % 2 == 1.5)), a0=f'arp blip 60-84 r1 | {wave(0, 2, 1, 3)}'.replace('.5:', '.5:') if size < 7 else f"arp blip 60-84 r1.5 | {' '.join(f'{e}:{(0, 2, 1, 3, 2, 4, 1, 3)[e % 8]}' for e in range(size))}",
                 a1=f'arp blip 60-88 r.5 | {wave(0, 1, 2, 3, 4, 3, 2, 1)} | {wave(0, 2, 1, 3, 2, 4, 3, 1)}', st='stab supers:55-67 supers:60-72 supers:43-55 | 0:1 | 1.5:.7 3:.9',
                 cl=f"kit {row('clap', [(e, 1) for e in back])} ; {row('clack', [(e, .5) for e in back])}",
                 kw=f"kit {row('war', [(e, .8) for e in starts])} ; sub 0:.6 ; {row('tenors', [(e, .3) for e in halves[size:]])}",
                 jz='kit ride 0:.6 2:.7 3:.4 4:.6 6:.7 7:.4 ; hat 2:.6 6:.6 ; kick 0:.4 4:.35 | ride 0:.6 2:.7 3:.4 4:.6 6:.7 7:.4 ; hat 2:.6 6:.6 ; kick 0:.4 5:.3 ; snare 3:.15 7:.2' if size == 8 else f"kit {row('ride', [(0, .6), (2, .5), (3, .35), (4, .5), (5, .35)])} ; hat 2:.5 4:.5 ; kick 0:.5",
                 jy='kit ride 0:.7 2:.8 3:.5 4:.7 6:.8 7:.5 ; kick 0:.8 4:.7 ; snare 2:.7 6:.7 | ride 0:.7 2:.8 3:.5 4:.7 6:.8 7:.5 ; kick 0:.8 3:.5 4:.7 ; snare 2:.7 6:.7 7:.4' if size == 8 else f"kit {row('ride', [(0, .7), (2, .6), (3, .4), (4, .6), (5, .4)])} ; snare 2:.5 4:.5 ; kick 0:.8 ; war 0:.4",
                 pn='hand piano | 1s.5 3s 6s.6 | 0s.6 3s 5s.5 7s' if size == 8 else 'hand piano | 0b 2s.6 4s.6', bb='stab hstac:53-65 bstac:46-58 tenors_:58-70 | - | 1:.7 3:.6 | - | 5:.7 6:.8' if size == 8 else 'stab hstac:53-65 bstac:46-58 tenors_:58-70 | - | 2:.7 4:.6')
    if 'c' in own:
        parts.update(gc=over('axe', own['c'], (OPEN.get(size, f'0:{size}'),)), gx=over('growl', own['c'], (' '.join(['0'] * size),)))
    if 'c1' in own:
        parts['c1b'] = own['c1']
    if kit:
        parts['k0'], parts['k1'] = kit.split(' & ')
    parts.update(own)
    text = FORMS[form].format(hi=hi, lo=lo, dr=f'cello:{root}2')
    text = '\n'.join(' / '.join((' '.join(w for w in p.split() if w not in ('c1', 'c2') or w in parts) if k == 1 else p) for k, p in enumerate(x.split(' / '))) for x in text.split('\n'))
    if name.startswith('bard'):
        text = text.replace(' rit=.1', '')
    close = f'{root}2,{NAMES[(NAMES.index(root) + 7) % 12]}3,{root}4'
    piece(name, title, about, key=key, speed=speed, **{**SAME, 'loud': -18. if name.startswith('bard') else -20., 'size': size, 'hall': (2., .92), 'bite': 2., 'air': 2.5, 'slow': .8, 'sway': 0 if machine else .01,
          'levels': {**LEVELS, 'kit': -4.5, 'bass': -5.5, 'arp': -8, 'stab': -8.5, 'riff': -5.5, 'hand': -7.5}, 'end': f'{"vibes" if machine else "piano"}:{close} deep:{root}2', 'form': text, **parts})


ROCK8 = dict(groups=(4, 4), back=(2, 6))
JIG = dict(groups=(3, 3), back=(3,))
HANDS = 'kit frame 0:.7 3:.4 ; rim 2:.3 6:.35 7:.2 ; shake 0:.4 1:.2 2:.3 3:.4 4:.2 5:.3 6:.4 7:.2 & kit frame 0:.9 3:.5 6:.6 ; conga 1:.4 2.5:.35 4:.5 5:.3 7:.4 7.5:.3 ; tamb 4:.35 ; shake 0:.5 1:.25 2:.35 3:.5 4:.25 5:.35 6:.5 7:.25'
ride('bard-ride-1', 'Two More for the Road, and the Road', 'the road is thirsty as well', 'shanty', 'G major', .2, **JIG, hi='harmonica', lo='fiddle', hall=(1.2, .95),
  A='d5:2 d5 g5:2 a5 | b5:2 g5 d5:3 | e5:2 e5 c5:2 e5 | d5:3 b4:3 | g5:2 g5 b5:2 a5 | g5:2 e5 c5:3 | d5 e5 f#5 a5:2 f#5 | g5:6', a='G G C G G C D G',
  B='b5:3 g5:3 | a5:3 f#5:3 | g5:2 f#5 e5:3 | d5:6 | c5 e5 g5 c6:3 | b5:2 g5 d5:3 | e5:2 a5 c#5:3 | d5:6', b='G D Em G C G A D',
  C='g5:3 d5:3 | e5:2 g5 c6:3 | b5:3 g5:3 | a5:6 | b5:2 b5 g5:3 | c6:2 b5 g5:3 | a5:2 f#5 d5:3 | g5:6', c='G C G D G C D G', c1='arp gut 47-71 r1.5 | 0:0 1:2 2:3 3:4 4:3 5:2', c2='kit tamb 0:.3 2:.2 3:.4 5:.2')
ride('bard-ride-2', 'The Horse Knows the Way, the Rider Hums', 'neither of them is in a hurry', 'road', 'E dorian', .215, **ROCK8, hi='harmonica', lo='cello-1', hall=(1.3, .95), riff=('0 7 12 7 10 7 5 7', '0 7 12 7 15 14 12 7'),
  A='e5:3 g5 b5:2 a5:2 | g5:3 e5 d5:4 | c#5:3 e5 a5:4 | b4:8 | e5:3 g5 b5:2 d6:2 | c#6:3 a5 e5:4 | g5:2 f#5:2 d5:2 a4:2 | e5:8', a='Em G A Em Em A D Em',
  B='g5:4 b5:4 | a5:4 f#5:4 | g5:4 e5:4 | b5:8 | c6:4 g5:4 | b5:4 g5:4 | a5:3 f#5 d5:4 | b4:8', b='G D C Em C G D Em', i='Em G A Em', c1='arp gut 45-69 r2 | 0:0 1.5:2 3:3 4:4 6:2')
ride('manor-ride-1', 'Dust Dances Better Than You', 'it has had the ballroom to itself for eighty years', 'lounge', 'G minor', .25, groups=(3, 3), back=(3,), hi='clarinet', lo='viola', hall=(1.8, .95),
  A='d5:2 g5:2 bb5:2 | a5:4 g5:2 | eb5:2 g5:2 c6:2 | bb5:4 a5:2 | g5:2 eb5:2 c5:2 | f5:4 d5:2 | c5:2 eb5:2 a4:2 | d5:6', a='Gm D7 Cm Gm Cm Bb Adim D',
  B='bb5:4 f5:2 | g5:4 eb5:2 | c6:4 a5:2 | bb5:6 | ab5:4 eb5:2 | g5:4 d5:2 | eb5:2 c#5:2 g5:2 | f#5:6', b='Bb Eb F Bb Ab Gm Edim D', c1='arp harpsi 55-79 r1.5 | 0:0 2:2 3:3 4:4 | 1:1 2:2 4:3', c2='arp glock 77-94 r4 | 0:1 | 4:2')
ride('manor-ride-2', 'She Left the Piano Open', 'in case he should ever come back and be rude about it', 'power', 'C# minor', .24, **ROCK8, hi='oboe', lo='cello', hall=(2.4, .92),
  A='g#4:3 c#5 e5:4 | d#5:3 b4 g#4:4 | a4:3 c#5 e5:2 a5:2 | g#5:8 | e5:3 g#5 b5:4 | a5:3 f#5 c#5:4 | d#5:3 e5 f#5:2 a5:2 | g#5:4 d#5:4', a='C#m G#m A E E F#m D#dim G#',
  B='c#6:4 g#5:4 | b5:4 e5:4 | a5:4 c#5:4 | g#5:8 | a5:3 b5 c#6:4 | b5:3 a5 g#5:4 | f#5:3 g#5 a5:2 f#5:2 | g#5:8', b='C#m E A E A E F#m G#', c1='arp piano 49-78 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2 | 0:0 1:1 2:3 3:5 4:4 5:3 6:2 7:1', c2='arp glock 80-98 r5 | 0:1 4:3')
ride('foundry-ride-1', 'Oil Is a Slow River', 'it gets everywhere in the end', 'neon', 'D dorian', .24, **ROCK8, hi='bassoon', lo='bone', machine=True, hall=(1.6, .9),
  A='d5:3 f5 a5:2 g5:2 | f5:2 e5:2 c5:4 | d5:3 e5 g5:4 | a4:8 | d5:3 f5 a5:2 c6:2 | b5:2 g5:2 d5:4 | e5:3 f5 c5:2 g4:2 | d5:8', a='Dm C G Am Dm G C Dm',
  B='a5:4 c6:4 | g5:4 b5:4 | f5:4 a5:4 | e5:8 | f5:3 g5 a5:4 | g5:3 e5 c5:4 | d5:3 e5 f5:2 b4:2 | a4:8', b='F G Dm Am F C Bdim Am', c1='kit anvil 3:.3 6:.2 ; brake 1:.2 4.5:.25 7:.2', c2='arp marimba 50-74 r1.5 | 0:0 1.5:2 3:3 4:1 5.5:2 7:4')
ride('foundry-ride-2', 'Payday at the Smelter', 'boots, beer, and a very loud guitar', 'road', 'A mixo', .205, **ROCK8, hi='bone', lo='clarinet', hall=(1.5, .92), riff=('0:1.5 0:0.5 4 5 7:1.5 7:0.5 5 4', '0:1.5 0:0.5 4 5 7 10 7 4'),
  A='a4:2 c#5 e5 a5:3 g5 | f#5:2 d5 f#5 a5:4 | g5:2 e5 c5 g4:4 | a4:4 e5:4 | c#5:2 e5 a5 c#6:3 a5 | b5:2 g5 d5 b4:4 | c5:2 e5 g5 f#5:2 d5:2 | a4:8', a='A D G/C A A G C/D A',
  B='f#5:4 a5:4 | e5:4 c#5:4 | g5:4 b5:4 | a5:8 | d6:4 a5:4 | c#6:4 e5:4 | b5:3 a5 g5:4 | e5:8', b='D A G D D A G A', c1='kit anvil 2:.3 6:.3 ; tamb 1:.2 3:.2 5:.2 7:.2', c2='arp xylo 69-88 r1 | 0:0 1:2 3:1 4:3 6:2')
ride('grove-ride-1', 'The Path Moved Again', 'it does that when it likes you', 'caravan', 'A dorian', .22, groups=(3, 3, 2), back=(3, 6), hi='low_rec', lo='recorder', hall=(1.9, .95), kit=HANDS,
  A='a4:3 b4 c5 e5:3 | d5:3 b4 g4:4 | a4:3 c5 e5 g5:3 | f#5:4 d5:4 | e5:3 g5 a5 g5:3 | e5:3 c5 g4:4 | f#4:3 a4 d5 c5:3 | a4:8', a='Am G Am D Am C D Am',
  B='c5:3 e5:3 g5:2 | b4:3 d5:3 g5:2 | a4:3 d5:3 f#5:2 | e5:8 | g5:3 e5:3 c5:2 | f#5:3 d5:3 a4:2 | b4:3 e5:3 g5:2 | e5:8', b='C G D Am C D Em Am', c1='arp kalimba 57-81 r2.5 | 0:0 1:2 3:3 4:1 6:4 7:2 | 0:1 2:3 3:2 5:4 6:3', c2='arp harp 45-76 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
ride('grove-ride-2', 'Rain Taught the Leaves This One', 'they still get the ending wrong', 'power', 'D major', .245, **JIG, hi='recorder', lo='viola', hall=(2.1, .95),
  A='f#5:3 a5:2 f#5 | e5:3 c#5:3 | d5:3 f#5:2 b5 | a5:6 | g5:3 b5:2 a5 | f#5:3 d5:3 | e5:2 f#5 g5:2 b4 | a4:6', a='D A Bm A G D Em A',
  B='d6:3 a5:3 | b5:3 g5:3 | a5:3 f#5:3 | e5:6 | g5:3 b5:3 | a5:3 d5:3 | g5:2 f#5 e5:3 | d5:6', b='D G D A G D A D', c1='arp gut 50-78 r3 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 1:1 2:3 3:5 4:3 5:1', c2='arp kalimba 62-86 r2 | 0:3 1:4 3:5 4:3')
ride('icehall-ride-1', 'Skating Alone on the Lake of Kings', 'they are down there; they are very good listeners', 'neon', 'B minor', .23, **ROCK8, hi='bowed+~laser', lo='cello', machine=True, hall=(2.8, .95), air=3.2,
  A='f#5:6 e5 d5 | c#5:6 a4:2 | b4:4 d5:4 | f#5:8 | g5:6 f#5 e5 | f#5:6 d5:2 | e5:4 g5:4 | f#5:8', a='Bm A G D G D Em F#',
  B='b5:4 f#5:4 | a5:4 e5:4 | g5:4 d5:4 | f#5:8 | e5:4 b5:4 | d5:4 a5:4 | c#5:4 e5:4 | a#5:8', b='Bm A G Bm Em D A F#', c1='arp glock 78-98 r4 | 0:0 1.5:2 3:1 6:3 | 1:2 4:0', c2='arp chime 66-85 r7 | 0:1 | 0:2')
ride('icehall-ride-2', 'The Last Warm Stone', 'pass it on', 'power', 'E minor', .255, **ROCK8, hi='cello', lo='violins', hall=(2.8, .92), air=3.,
  A='e5:3 f#5 g5:4 | d5:3 e5 b4:4 | c5:3 d5 e5:2 g5:2 | f#5:8 | g5:3 a5 b5:4 | a5:3 g5 e5:4 | c5:3 e5 a5:2 g5:2 | f#5:4 d#5:4', a='Em G C D G Am Am B',
  B='b5:4 g5:4 | a5:4 f#5:4 | g5:4 c5:4 | d5:8 | c6:4 g5:4 | b5:4 d5:4 | a5:3 b5 c6:4 | b5:8', b='Em D C G C G Am B', c1='arp piano 47-79 r5 | 0:0 1:2 2:3 3:5 4:4 5:3 6:2 7:3', c2='arp glock 80-98 r6 | 0:0 | 2:2')
ride('lavahall-ride-1', 'Anything Can Be a Drum If You Are Big Enough', 'they are big enough', 'caravan', 'E phrygian', .235, groups=(3, 3, 2), back=(3, 6), hi='bone', lo='bassoon', hall=(2.4, .84), air=1.6,
  kit='kit giant 0:.8 3:.5 6:.6 ; anvil 6:.2 ; shack 1:.2 4:.2 7:.25 & kit giant 0:1 1.5:.4 3:.7 4.5:.4 6:.8 ; mallet 0:.7 ; anvil 3:.25 6:.3 ; tenors 2:.3 5:.35 7:.4 7.5:.35',
  A='e5:3 f5 e5:4 | c5:3 b4 a4:4 | g4:3 a4 b4:2 d5:2 | e5:8 | g5:3 a5 g5:2 e5:2 | f5:3 e5 c5:4 | d5:3 f5 a5:4 | e5:8', a='Em Am G Em Em F Dm Em',
  B='b5:6 g5:2 | a5:6 f5:2 | g5:6 e5:2 | f5:8 | c5:4 a5:4 | b4:4 g5:4 | d5:3 e5 f5:4 | e5:8', b='Em F C F Am G Dm E5', c1=over('cspic', 'Em Am G Em Em F Dm Em', ('0 - 0 0 - 0 7 5', '0 - 0 0 - 7 5:2'), 36), c2='arp tstac 33-46 r1 | 0:0 3:0 6:1')
ride('lavahall-ride-2', 'Low and Slow, Like Lunch', 'the mountain is cooking something', 'road', 'D minor', .255, **ROCK8, hi='bassoon', lo='horn-1', hall=(2., .85), air=1.8, riff=('0:1.5 0:0.5 7 0 10 7 5 0', '0:1.5 0:0.5 7 0 -2 0 5:2'),
  A='d5:3 f5 e5 d5:3 | c5:3 a4 f4:4 | g4:3 bb4 d5:2 f5:2 | e5:4 a4:4 | d5:3 f5 g5 a5:3 | f5:3 d5 bb4:4 | e5:3 f5 g5:2 c#5:2 | d5:8', a='Dm F Gm A Dm Bb A7 Dm',
  B='a5:6 f5:2 | bb5:6 g5:2 | c6:6 a5:2 | g5:8 | f5:4 d5:4 | e5:4 c5:4 | bb4:3 d5 g5:4 | c#5:4 e5:4', b='Dm Gm F C Bb C Gm A', c1='kit anvil 2:.25 6:.25 ; giant 0:.5', c2='arp concert 40-66 r3 | 0:0 2:2 4:3 6:1')
ride('skytemple-ride-1', 'Above the Weather, Under the Moon', 'the clouds have closed for the night', 'neon', 'G major', .235, **ROCK8, hi='flute', lo='violins', machine=True, hall=(2.8, .96), air=3.4,
  A='d5:3 g5 b5:4 | a5:3 f#5 d5:4 | e5:3 g5 b5:2 c6:2 | b5:8 | c6:3 b5 g5:4 | b5:3 a5 e5:4 | c5:3 e5 g5:2 a5:2 | a5:8', a='G D Em G C Em C D',
  B='e5:4 g5:4 | f#5:4 a5:4 | g5:4 b5:4 | d6:8 | c6:4 g5:4 | b5:4 d5:4 | a5:3 g5 e5:4 | f#5:8', b='C D Em G C G Am D', c1='arp zither 55-81 r3 | 0:0 1.5:2 3:3 4:4 6:5 | 1:1 2.5:3 4:5', c2='arp chime 64-83 r6 | 0:1 4:3')
ride('skytemple-ride-2', 'The Porter Sings on the Steep Part', 'and rests on the flat part, out of principle', 'caravan', 'D mixo', .2, groups=(2, 2, 3), back=(2, 4), hi='warm', lo='zither', hall=(2.3, .95), air=3.,
  kit='kit frame 0:.7 4:.5 ; rim 2:.35 6:.25 ; shake 0:.4 1:.2 2:.4 3:.2 4:.4 5:.2 6:.3 & kit frame 0:.9 2:.5 4:.7 ; conga 1:.4 3:.4 5:.45 6:.35 6.5:.3 ; tamb 4:.35 ; triangle 0:.2',
  A='d5:2 f#5:2 a5:3 | g5:2 e5:2 c5:3 | d5:2 e5:2 f#5:3 | a4:7 | b4:2 d5:2 g5:3 | f#5:2 a5:2 d5:3 | e5:2 g5:2 c5:3 | d5:7', a='D C D Am G D C D',
  B='a5:4 d6:3 | c6:4 g5:3 | b5:4 g5:3 | a5:7 | g5:4 b5:3 | a5:4 f#5:3 | e5:4 g5:3 | a5:7', b='D C G D G D Em A', c1='arp zither 50-78 r2 | 0:0 1:2 2:3 4:4 5:3 6:2 | 0:0 2:3 3:2 4:5 6:3', c2='arp concert 45-74 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2')
ride('library-ride-1', 'Overdue Since the Renaissance', 'the fine is now larger than the building', 'lounge', 'F major', .175, **ROCK8, hi='clarinet', lo='vibes', lilt=(0, .28), hall=(1.2, .95),
  A='c5:2 f5 a5 g5:2 f5:2 | e5:3 c5 g5:4 | f5:2 a5 c6 bb5:2 a5:2 | g5:6 -:2 | a5:2 f5 d5 a5:4 | bb5:2 g5 d5 g5:4 | e5:2 g5 bb5 a5 g5 e5:2 | f5:6 -:2', a='F C F C Dm Gm C7 F',
  B='d5:3 f5 a5:4 | c6:3 a5 f5:4 | bb5:3 a5 g5:4 | a5:4 c#5:4 | d5:3 e5 f5:2 a5:2 | g5:3 b5 d6:4 | c6:2 bb5:2 g5:2 e5:2 | c5:8', b='Dm F Gm A Dm G7 C7 C', c1='arp vpizz 60-81 r1 | 2:1 6:2 | 1:3 3:2 7:1', c2='arp glock 80-96 r3 | 0:1 | 3:2 6:0')
ride('library-ride-2', 'The Clockwork Librarian Dreams in Order', 'aardvark, abacus, abandoned', 'neon', 'A minor', .215, **ROCK8, hi='viola', lo='clarinet', machine=True, hall=(1.8, .94),
  A='a4:2 c5 e5 a5:4 | g5:2 e5 c5 g4:4 | f4:2 a4 c5 f5:2 a5:2 | e5:4 g#4:4 | a4:2 c5 e5 c6:4 | b5:2 g5 d5 b4:4 | f5:2 e5 d5 a4:2 d5:2 | e5:8', a='Am C F E Am G Dm E',
  B='c5:4 g5:4 | b4:4 g5:4 | a4:4 f5:4 | e5:8 | d5:3 e5 f5:2 a5:2 | c5:3 d5 e5:2 a5:2 | b4:3 d5 f5:2 b5:2 | g#5:8', b='C G F Am Dm Am Bdim E', c1='arp harpsi 57-81 r1 | 0:0 1:2 1.5:1 2:3 3:2 4:4 5:3 5.5:2 6:1 7:2', c2='arp piano 50-76 r3 | 0:0 1.5:2 3:4 4.5:3 6:5')
ride('sunken-ride-1', 'Jellyfish Traffic', 'nobody has the right of way; everybody glows', 'neon', 'E minor', .235, **JIG, hi='glass+~laser', lo='cello', machine=True, hall=(3., .92), air=2.8,
  A='e5:3 b5:3 | g5:4 f#5:2 | c5:3 g5:3 | b4:6 | a4:3 e5:3 | d5:4 b4:2 | c5:2 e5:2 g5:2 | f#5:6', a='Em G C Em Am G C D',
  B='g5:3 e5:3 | a5:3 f#5:3 | b5:3 d5:3 | e5:6 | c6:3 a5:3 | b5:3 g5:3 | a5:3 e5:3 | d#5:6', b='C D G Em Am Em Am B', c1='arp vibes 59-83 r4 | 0:0 1:2 2:3 4:1 | 0:1 1.5:3 3:4 5:2', c2='arp bowed 62-81 r5 | 0:1 | 3:2')
ride('sunken-ride-2', 'The Bar at Forty Fathoms', 'the drinks are salty and so is the singer', 'lounge', 'B minor', .235, **ROCK8, hi='sax-1', lo='vibes', lilt=(0, .22), hall=(2.2, .9), air=2.,
  A='f#5:3 e5 d5:2 b4:2 | g5:3 f#5 e5:4 | a5:3 g5 e5:2 c#5:2 | f#5:6 -:2 | b5:3 a5 g5:2 d5:2 | c#5:3 e5 g5:4 | f#5:2 e5:2 c#5:2 a#4:2 | b4:6 -:2', a='Bm Em A D G C#dim F#7 Bm',
  B='d6:3 b5 g5:4 | d6:3 a5 f#5:4 | b5:3 g5 e5:4 | d5:6 f#5:2 | e5:3 g5 b5:4 | d5:3 f#5 b5:4 | g#5:3 b5 d6:4 | c#6:4 a#5:4', b='G D Em Bm Em Bm E7 F#', c1='arp harp 47-78 r3 | 0:0 1:2 2:3 | 4:4 5:3 6:1', c2='arp glass 72-84 r7 | 0:1 | 0:2')
ride('graveyard-ride-1', 'Moonlight Drive, One Passenger', 'he sits in the back and says nothing', 'road', 'A harm', .195, **ROCK8, hi='sax-1', lo='clarinet-1', hall=(2.1, .92), riff=('0 0 7 0 12 0 7 5', '0 0 7 0 12 7 5 0'),
  A='e5:3 f5 e5:2 c5:2 | d5:3 e5 f5:4 | b4:3 d5 e5:2 g#5:2 | a5:8 | c6:3 b5 a5:2 e5:2 | f5:3 g5 a5:4 | b5:2 a5:2 f5:2 d5:2 | e5:4 g#4:4', a='Am Dm E Am Am F Bdim E',
  B='a5:4 f5:4 | g5:4 e5:4 | f5:4 d5:4 | e5:8 | f5:3 e5 d5:4 | e5:3 d5 c5:4 | b4:3 c5 d5:2 f5:2 | e5:8', b='F C Dm Am Dm Am Bdim E', c1='arp organ 52-72 r1 | 1:1 3:2 5:3 7:2', c2='arp xylo 69-88 r1 | 0:0 1:2 2:1 4:3 5:2 6:1')
ride('graveyard-ride-2', 'Bones in the Rhythm Section', 'technically every section', 'lounge', 'D harm', .18, **ROCK8, hi='xylo', lo='clarinet-1', lilt=(0, .28), hall=(1.4, .94),
  A='d5 f5 a5 f5 d5:2 a4:2 | bb4 d5 g5 d5 bb4:4 | c#5 e5 g5 e5 bb5:2 a5:2 | f5:4 -:2 a4:2 | d5 f5 a5 d6 c6:2 a5:2 | bb5 g5 d5 g5 bb5:4 | a5 g5 e5 c#5 g5 e5 c#5 a4 | d5:4 -:4', a='Dm Gm A7 Dm Dm Gm A7 Dm',
  B='f5:3 g5 a5:4 | e5:3 f5 g5:4 | d5:3 f5 bb5:4 | a5:6 e5:2 | bb5:3 a5 g5:4 | a5:3 g5 f5:4 | e5:3 f5 g#5:2 b5:2 | a5:4 c#5:4', b='F C Bb A Gm Dm E7 A', c1='kit clack 1:.3 3:.4 7:.3 ; block 2:.2 6:.25', c2='arp vpizz 57-79 r1 | 1:1 3:2 5:3 7:2')
ride('desert-ride-1', 'Forty Days, Mostly Tuesdays', 'the horizon has not moved, but it has waved', 'road', 'E hijaz', .22, **ROCK8, hi='harmonica', lo='oboe', hall=(2.4, .92), air=2.8, riff=('0 0 7 0 12 7 5 7', '0 0 7 0 5 7 0:2'),
  A='e5:3 f5 g#5:4 | a5:3 g#5 f5:2 c5:2 | e5:3 g#5 b5:2 g#5:2 | e5:8 | a5:3 b5 c6:4 | b5:3 a5 g5:2 d5:2 | f5:3 a5 c6:2 a5:2 | g#5:8', a='E F E E Am G F E',
  B='c6:4 a5:4 | b5:4 g5:4 | a5:4 f5:4 | e5:8 | d5:3 f5 a5:4 | c5:3 e5 a5:4 | f5:3 g#5 b5:4 | e5:8', b='Am G F E Dm Am Fdim E', c1='arp zither 52-76 r2 | 0:0 1:2 2:3 4:1 6:4', c2='kit rim 0:.4 3:.3 6:.4 7:.2 ; tamb 2:.3 6:.3')
ride('desert-ride-2', 'The Well Tells Jokes', 'they are very dry', 'caravan', 'A hijaz', .205, groups=(3, 2, 2), back=(3, 5), hi='oboe', lo='cello', hall=(2., .93), air=2.8,
  kit='kit frame 0:.8 3:.4 5:.5 ; rim 1.5:.25 2:.3 4:.25 6:.35 ; tamb 3:.25 & kit frame 0:1 3:.5 5:.6 ; rim 1:.3 1.5:.25 2:.4 4:.35 6:.4 6.5:.3 ; tamb 3:.35 5:.3 ; shake 0:.4 1:.2 2:.2 3:.4 4:.2 5:.4 6:.2',
  A='a4:3 bb4:2 c#5:2 | d5 c#5 bb4 c#5:2 a4:2 | e5:3 f5:2 e5:2 | c#5:7 | d5:3 f5:2 a5:2 | g5 f5 d5 g5:2 bb4:2 | d5 bb4 g4 bb4:2 d5:2 | a4:7', a='A A A A Dm Gm Gm A',
  B='a5:3 f5:2 d5:2 | bb5:3 g5:2 d5:2 | a5:3 e5:2 c#5:2 | f5:7 | d5:3 bb4:2 g5:2 | c#5:3 a4:2 e5:2 | bb4:3 d5:2 f5:2 | e5:7', b='Dm Gm A Dm Gm A Bb A', c1='arp zither 52-81 r1.5 | 0:0 1:2 2:3 3:1 4:4 5:3 6:2 | 0:1 1.5:3 3:4 5:2 6:0', c2='arp harp 45-73 r3 | 0:0 1:1 2:2 3:4 5:3')
ride('blackspire-ride-1', 'A Candle for Every Window', 'there are nine hundred windows; it is nearly morning', 'power', 'A minor', .25, **JIG, hi='viola', lo='men', hall=(3., .86), air=2.,
  A='e5:3 a5:2 g5 | f5:3 c5:3 | d5:3 f5:2 a5 | g#5:6 | c6:3 a5:2 e5 | g5:3 e5:3 | f5:2 e5 d5:2 b4 | e5:6', a='Am F Dm E Am C Bdim E',
  B='a5:3 c6:3 | b5:3 g5:3 | a5:3 f5:3 | e5:6 | f5:3 a5:3 | e5:3 c6:3 | b5:2 a5 f5:3 | g#5:6', b='Am G F C Dm Am Bdim E', c1='arp organ 45-76 r2 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 1:1 2:3 3:5 4:3 5:1', c2='arp toll 69-81 r6 | 0:0 | -')
ride('blackspire-ride-2', 'The Elevator Was a Later Addition', 'it only goes down, but it plays something nice', 'neon', 'C minor', .225, **ROCK8, hi='oboe', lo='bassoon', machine=True, hall=(2.6, .86), air=2.2,
  A='g5:3 f5 eb5:4 | ab5:3 g5 c5:4 | f5:3 eb5 d5:2 b4:2 | c5:8 | eb5:3 f5 g5:2 c6:2 | ab5:3 bb5 f5:4 | eb5:3 d5 c5:2 ab4:2 | b4:4 d5:4', a='Cm Ab G7 Cm Cm Fm Ab G',
  B='ab5:4 eb5:4 | g5:4 bb5:4 | f5:4 ab5:4 | g5:8 | c6:4 ab5:4 | bb5:4 g5:4 | f5:3 g5 ab5:2 f5:2 | g5:8', b='Ab Eb Fm Cm Ab Eb Fm G', c1='arp pipes 55-76 r1 | 0:0 1:2 2:1 3:3 4:2 5:1 6:3 7:2', c2='arp harpsi 55-79 r1 | 0:0 1.5:2 3:3 4.5:4 6:2')
ride('winterhold-ride-1', 'Who Left the Boat Unlocked', 'a confession in six verses', 'shanty', 'E dorian', .2, **ROCK8, hi='fiddle', lo='tenor', hall=(1.8, .93),
  A='e5:2 e5 g5 b5:2 b5:2 | a5:2 f#5 d5 a4:4 | e5:2 e5 f#5 g5:2 b4:2 | c#5:4 a4:4 | e5:2 g5 a5 b5:2 g5:2 | a5:2 g5 f#5 d5:4 | g5:2 f#5 e5 d5:2 b4:2 | e5:8', a='Em D Em A Em D G Em',
  B='g5 a5 b5 g5 d5:4 | f#5 g5 a5 f#5 d5:4 | e5 f#5 g5 e5 c5:4 | b4:8 | c5 e5 g5 c6 b5:2 g5:2 | a5 f#5 d5 f#5 a5:4 | g5 f#5 e5 d5 b4:2 d5:2 | e5:8', b='G D C Em C D G Em',
  C='b5:4 g5:2 e5:2 | a5:4 f#5:4 | g5:4 e5:2 c5:2 | d5:8 | b5:4 g5:2 b5:2 | a5:4 c#6:4 | b5:3 a5 f#5:4 | e5:8', c='Em D C G Em A Bm Em', c1='arp psaltery 56-79 r1 | 0:0 2:2 3:1 4:3 6:2', c2='kit rope 0:.4 1:.2 2:.4 3:.2 4:.4 5:.2 5.5:.2 6:.4 7:.3')
ride('winterhold-ride-2', 'Home by the Long Fjord', 'the short one has opinions', 'road', 'G major', .225, **JIG, hi='tenor', lo='fiddle', hall=(2.2, .94), riff=('0 7 12 7 12 7', '0 7 12 16 12 7'),
  A='d5:2 g5 b5:3 | a5:2 f#5 d5:3 | e5:2 g5 c6:3 | b5:6 | g5:2 b5 d6:3 | c6:2 b5 g5:3 | a5:2 g5 e5:2 c5 | d5:6', a='G D C G G C Am D', i='G D C G',
  B='e5:3 g5:3 | d5:3 b5:3 | c5:3 e5:3 | f#5:6 | g5:3 e5:3 | b5:3 g5:3 | a5:2 b5 c6:3 | a5:6', b='Em G C D Em G Am D', c1='arp psaltery 55-79 r1.5 | 0:0 2:2 3:3 5:1', c2='kit frame 0:.5 3:.35 5:.2 ; triangle 0:.2')
ride('galleon-ride-1', 'The Cook Was a Pirate First', 'you can tell by the soup', 'shanty', 'A minor', .19, **ROCK8, hi='harmonica', lo='fiddle', hall=(1.4, .94),
  A='a4:2 a4 b4 c5:2 a4:2 | e5:2 e5 d5 c5:4 | d5:2 d5 e5 f5:2 a5:2 | e5:8 | a5:2 a5 g5 f5:2 c5:2 | g5:2 g5 f5 e5:4 | d5:2 e5 f5 e5 d5 b4:2 | a4:8', a='Am C Dm Am F C E7 Am',
  B='c5 d5 e5 g5 e5:4 | b4 c5 d5 g5 d5:4 | a4 b4 c5 f5 c5:4 | g#4:4 b4:4 | a4 c5 e5 a5 e5:4 | f5 a5 c6 a5 f5:4 | e5 f5 e5 d5 b4:2 g#4:2 | a4:8', b='C G F E Am F E7 Am',
  C='c6:3 b5 a5:4 | g5:3 f5 e5:4 | f5:2 a5:2 c6:4 | b5:8 | c6:3 b5 a5:4 | g5:3 a5 e5:4 | f5:2 e5:2 d5:2 b4:2 | a4:8', c='Am C F G Am C E7 Am', c1='arp gut 45-69 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:3 6:1', c2='kit tamb 2:.35 6:.35 ; block 1:.2 5:.2')
ride('galleon-ride-2', 'Dolphins Have Joined the Convoy', 'they keep changing the formation', 'road', 'D major', .19, **ROCK8, hi='fiddle', lo='flute-1', hall=(1.6, .95), air=2.8, riff=('0 7 12 7 16 12 7 12', '0 7 12 7 14 12 7 5'),
  A='a4:2 d5 f#5 a5:3 b5 | a5:2 f#5 d5 e5:4 | g5:2 b5 a5 g5:2 d5:2 | a5:8 | b5:2 d6 b5 g5:3 b5 | a5:2 f#5 a5 d5:4 | e5:2 g5 f#5 e5:2 b4:2 | c#5:4 e5:4', a='D A G D G D Em A',
  B='f#5:4 b5:4 | e5:4 a5:4 | d5:4 g5:4 | f#5:8 | g5:3 a5 b5:4 | f#5:3 g5 a5:4 | e5:3 f#5 g5:2 b5:2 | a5:8', b='Bm A G D G D Em A', c1='arp gut 50-76 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', c2='kit shake 0:.4 1:.2 2:.3 3:.2 4:.4 5:.2 6:.3 7:.2 ; triangle 0:.25 4:.2')
ride('shrine-ride-1', 'Seven Hundred Red Gates', 'and somebody has hung a bell on each', 'caravan', 'E minor', .205, **ROCK8, hi='zither', lo='flute', hall=(2.2, .95), air=3.,
  kit='kit slit 0:.5 3:.35 6:.4 ; block 2:.2 5:.2 ; glint 0:.2 & kit frame 0:.9 3:.5 6:.6 ; slit 1.5:.35 4:.4 ; slot 2:.3 5:.3 7:.35 ; block 4:.25 ; shake 0:.4 1:.2 2:.3 3:.2 4:.4 5:.2 6:.3 7:.2',
  A='e5 g5 a5 b5 a5:2 g5:2 | e5 d5 b4 d5 g5:4 | a4 c5 e5 g5 e5:2 c5:2 | b4:8 | e5 g5 b5 d6 b5:2 g5:2 | a5 g5 e5 a5 c5:4 | d5 f#5 a5 f#5 d5:2 a4:2 | e5:8', a='Em G Am Em Em Am D Em',
  B='b5:4 g5:4 | a5:4 e5:4 | g5:4 d5:4 | e5:8 | c6:4 g5:4 | b5:4 d5:4 | a5:3 g5 e5:4 | b4:8', b='Em Am G Em C G Am Em', c1='arp shiver 57-72 r7 | 0:1 | 0:2', c2='arp zither 52-81 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
ride('shrine-ride-2', 'Neon on the Temple Steps', 'the monks voted; it was closer than you think', 'neon', 'F# minor', .21, **ROCK8, hi='flute', lo='zither', machine=True, hall=(2.2, .95), air=3.2,
  A='c#5:3 e5 f#5:4 | b5:3 g#5 e5:4 | f#5:3 a5 b5:2 d5:2 | c#5:8 | f#5:3 a5 c#6:4 | b5:3 a5 e5:4 | d5:3 f#5 a5:2 f#5:2 | g#5:8', a='F#m E D C#m F#m E D C#',
  B='a5:4 c#6:4 | g#5:4 b5:4 | f#5:4 a5:4 | e5:8 | d5:4 f#5:4 | e5:4 g#5:4 | b4:3 d5 f#5:4 | f5:8', b='A E F#m A D E Bm C#', c1='arp zither 54-78 r1.5 | 0:0 1:2 1.5:3 3:4 4:2 5.5:3 6:5', c2='arp glock 78-97 r4 | 0:1 3:2 | 1:0 5:3')
ride('colosseum-ride-1', 'The Barracks at Midnight', 'nobody sleeps; somebody sharpens', 'power', 'D minor', .25, **ROCK8, hi='mute', lo='cello', hall=(2.7, .86), air=2.,
  A='d5:3 e5 f5:4 | c5:3 d5 a4:4 | bb4:3 d5 f5:2 g5:2 | a5:8 | f5:3 g5 a5:4 | g5:3 e5 c5:4 | bb4:3 c5 d5:2 g5:2 | e5:4 c#5:4', a='Dm F Bb F Dm C Gm A',
  B='a5:4 d6:4 | c6:4 a5:4 | bb5:4 f5:4 | g5:8 | f5:4 a5:4 | e5:4 g5:4 | d5:3 e5 f5:2 bb5:2 | a5:8', b='Dm F Bb C Dm C Bb A', c1='arp gut 45-74 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2', c2='arp harp 50-79 r4 | 0:0 2:2 4:4 6:3')
ride('colosseum-ride-2', 'Parade of the Undefeated', 'it is a very short parade', 'road', 'C mixo', .215, **ROCK8, hi='trumpet', lo='bone', hall=(2.4, .88), riff=('0:1.5 0:0.5 7 0 12 7 5 4', '0:1.5 0:0.5 7 0 10 7 5 4'),
  A='g4:2 c5 e5 g5:4 | f5:2 d5 bb4 f5:4 | a5:2 g5 f5 c5:4 | g5:8 | e5:2 g5 c6 e5:4 | d5:2 f5 bb5 d5:4 | c5:2 f5 a5 g5 f5 c5:2 | c5:8', a='C Bb F C C Bb F C',
  B='a5:4 e5:4 | g5:4 d5:4 | f5:4 a5:4 | e5:8 | bb5:4 f5:4 | c6:4 a5:4 | d5:3 e5 f5:2 a5:2 | g5:4 b4:4', b='Am G F C Bb F Dm G', c1='kit rope 0:.5 1:.2 1.5:.2 2:.4 3:.2 3.5:.2 4:.5 5:.2 5.5:.2 6:.4 7:.3 7.5:.3', c2='arp hstac 50-67 r1 | 0:0 3:1 6:2')
ride('sanctum-ride-1', 'A Spell for Finding Lost Socks', 'it has found eleven; none of them are ours', 'neon', 'D lydian', .22, **ROCK8, hi='clarinet', lo='vibes', machine=True, hall=(2.3, .96), air=3.2,
  A='a4:2 d5 f#5 a5:3 g#5 | b5:2 g#5 e5 b4:4 | c#5:2 e5 a5 c#6:4 | a5:8 | f#5:2 a5 d6 f#5:3 a5 | e5:2 g#5 b5 e5:4 | d5:2 f#5 b5 a5 f#5 d5:2 | e5:8', a='D E A D D E Bm A',
  B='b5:4 f#5:4 | c#6:4 a5:4 | g#5:4 e5:4 | f#5:8 | a5:4 d5:4 | b5:4 g#5:4 | c#5:4 e5:4 | a5:8', b='Bm F#m E D D E A A', c1='arp glock 78-98 r2.5 | 0:0 1.5:2 3:3 4:1 5.5:4 7:2', c2='arp harpsi 57-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
ride('sanctum-ride-2', 'What the Stars Said about Tuesday', 'cloudy, with a chance of destiny', 'power', 'B dorian', .245, groups=(2, 2, 3), back=(2, 4), hi='warm', lo='viola', hall=(2.8, .95), air=3.,
  A='b4:2 d5:2 f#5:3 | e5:2 g#5:2 b5:3 | a5:2 f#5:2 d5:3 | c#5:7 | d5:2 g5:2 b5:3 | a5:2 f#5:2 d5:3 | e5:2 c#5:2 a4:3 | f#5:7', a='Bm E D A G D A Bm',
  B='d6:4 b5:3 | c#6:4 a5:3 | b5:4 g#5:3 | f#5:7 | g5:4 b5:3 | f#5:4 d5:3 | e5:4 c#5:3 | b4:7', b='Bm A E D G D A Bm', c1='arp piano 47-78 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:2 | 0:0 1:1 2:3 3:5 4:4 5:3 6:1', c2='arp vibes 62-83 r5 | 0:1 4:3')
ride('hoard-ride-1', 'The Dragon’s Accountant', 'has a desk, a lamp, and no intention of rounding down', 'lounge', 'E minor', .17, **ROCK8, hi='bassoon', lo='sax-1', lilt=(0, .28), hall=(1.5, .93),
  A='e4 g4 b4:2 bb4 a4 g4:2 | e4:3 d4 e4:4 | a4 c5 e5:2 eb5 d5 c5:2 | b4:6 -:2 | c5 e5 g5:2 f#5 e5 c5:2 | b4:3 g4 e4:4 | f#4 a4 c5:2 b4 a4 d#4:2 | e4:4 -:4', a='Em Em Am Em C Em B7 Em',
  B='c5:3 b4 a4:4 | b4:3 a4 g4:4 | a4:3 g4 f#4:4 | g4:6 b4:2 | c5:3 e5 a5:4 | g5:3 e5 b4:4 | c#5:3 e5 g5:4 | f#5:4 d#5:4', b='Am Em B7 Em Am Em A7 B', c1='kit glint 0:.3 2:.2 4:.3 6:.2 7:.15', c2='arp vpizz 59-81 r1 | 1:1 3:2 5:3 7:2')
ride('hoard-ride-2', 'Walk Softly on the Silver', 'and not at all on the gold', 'caravan', 'G harm', .22, groups=(3, 3, 2), back=(3, 6), hi='bassoon', lo='oboe', hall=(2.4, .9), air=2.4,
  kit='kit frame 0:.7 3:.4 6:.5 ; glint 0:.3 2:.15 5:.2 ; shake 1:.2 4:.2 7:.25 & kit frame 0:.9 3:.6 6:.7 ; glint 0:.4 2:.2 3:.3 5:.25 6:.3 ; tamb 3:.3 6:.3 ; giant 0:.5 7:.3 ; shake 1:.25 2:.2 4:.25 5:.2 7:.3',
  A='g4:3 bb4 d5 g5:3 | f#5:3 d5 a4 c5:3 | bb4:3 d5 f5 bb5:3 | a5:4 f5:4 | g5:3 eb5 c5 g5:3 | d5:3 bb4 g4 d5:3 | c5:3 a4 eb5 d5:3 | d5:8', a='Gm D7 Bb F Cm Gm D7 Gm',
  B='eb5:3 g5:3 bb5:2 | d5:3 f5:3 bb5:2 | c5:3 eb5:3 g5:2 | d5:8 | eb5:3 c6:3 g5:2 | d5:3 bb5:3 g5:2 | e5:3 g5:3 bb5:2 | a5:4 f#5:4', b='Eb Bb Cm Gm Cm Gm Edim D', c1='arp concert 43-76 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', c2='arp zither 50-78 r2 | 0:0 1.5:2 3:3 4.5:4 6:5')
ride('stardeck-ride-1', 'Cruise Control Past Saturn', 'the rings look closer in the mirror', 'neon', 'E minor', .23, **ROCK8, hi='laser', lo='viola', machine=True, hall=(2.4, .97), air=3.2,
  A='b4:3 e5 g5:4 | g5:3 f#5 d5:4 | e5:3 g5 c6:4 | b5:8 | a5:3 b5 c6:2 e5:2 | b5:3 a5 g5:4 | a5:3 g5 e5:2 c5:2 | f#5:8', a='Em G C Em Am G Am D',
  B='g5:4 e5:4 | d5:4 b5:4 | a5:4 f#5:4 | g5:8 | c6:4 a5:4 | b5:4 g5:4 | a5:3 g5 f#5:2 a5:2 | b5:8', b='C G D Em Am Em D Em', c1='arp vibes 59-83 r3 | 0:0 1.5:2 3:3 4.5:1 6:4', c2='arp glock 79-98 r4 | 0:1 3:2 6:0')
ride('stardeck-ride-2', 'Letter to a Small Blue Dot', 'expected delivery: four thousand years', 'power', 'G major', .26, **ROCK8, hi='violins', lo='cello', hall=(3., .95), air=3.2,
  A='d5:3 e5 g5:4 | f#5:3 e5 d5:4 | e5:3 g5 b5:2 g5:2 | c5:4 e5:4 | d5:3 g5 b5:4 | a5:3 f#5 d5:4 | c5:3 e5 g5:2 c6:2 | a5:8', a='G D Em C G D C D',
  B='b5:4 g5:4 | a5:4 f#5:4 | g5:4 b4:4 | e5:8 | c6:4 g5:4 | b5:4 d5:4 | a5:3 b5 c6:4 | d6:8', b='Em D G C C G Am D', c1='arp piano 50-81 r5 | 0:0 1:2 2:4 3:3 4:5 5:4 6:3 7:2 | 0:0 1:1 2:3 3:5 4:4 5:3 6:2 7:1', c2='arp vibes 67-86 r5 | 0:1 | 2:3')
ride('skyline-ride-1', 'Taxi at Quarter to Rain', 'the driver has known you all your life, and says nothing', 'lounge', 'D minor', .23, **ROCK8, hi='sax-1', lo='trumpet-1', lilt=(0, .24), hall=(1.9, .93),
  A='a5:3 g5 f5:2 d5:2 | bb5:3 a5 g5:4 | e5:3 g5 bb5:2 c6:2 | a5:6 -:2 | d6:3 c6 bb5:2 f5:2 | g5:3 bb5 e5:4 | c#5:2 e5:2 g5:2 e5:2 | d5:6 -:2', a='Dm Gm C7 F Bb Edim A7 Dm',
  B='g5:3 a5 bb5:4 | f5:3 g5 a5:4 | e5:3 f5 g5:4 | f5:6 d5:2 | bb5:3 d6 g5:4 | a5:3 c6 f5:4 | g#5:3 b5 d6:4 | c#6:4 a5:4', b='Gm F C Dm Gm F E7 A', c1='arp vibes 57-79 r3 | 2:1 5:3 | 1:2 6:1', c2='arp harp 45-74 r3 | 0:0 1:2 2:3 4:4')
ride('skyline-ride-2', 'Windows Down on the Harbor Bridge', 'every light turns green, just this once', 'neon', 'B minor', .215, **ROCK8, hi='sax-1', lo='cello', machine=True, hall=(2.1, .96), air=3.2,
  A='f#5:3 b5 d6:4 | c#6:3 b5 a5:4 | g5:3 b5 d6:2 b5:2 | a5:6 f#5:2 | b5:3 a5 f#5:4 | e5:3 f#5 a5:4 | g5:3 f#5 d5:2 g5:2 | f#5:8', a='Bm A G D Bm A G F#',
  B='d5:4 g5:4 | e5:4 a5:4 | f#5:4 b5:4 | a5:8 | g5:4 b5:4 | a5:4 c#6:4 | d6:3 c#6 b5:4 | a#5:8', b='G A Bm D G A Bm F#', c1='arp piano 50-78 r2 | 0:0 1.5:2 3:3 4.5:4 6:3', c2='kit conga 0:.4 1.5:.25 3:.35 4:.4 5.5:.25 6:.35 7:.35')
