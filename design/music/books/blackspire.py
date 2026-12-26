"""Blackspire: low brass, dark strings, a drum on the stair, an organ in the wall; grim people with a sense of occasion."""
from studio import piece

piece('blackspire-4', 'The Hangman’s Day Off', 'he waters his roses; he is good with knots',
  speed=.235, size=6, beat=2, key='F harm', hall=(1.6, .85), orn=.3, sway=.03,
  A='c5:2 f5:2 ab5:2 | g5:3 f5 e5:2 | f5:2 c5:2 ab4:2 | g4:6 | bb4:2 db5:2 f5:2 | e5:3 f5 g5:2 | ab5 g5 f5 e5 db5 e5 | f5:6',
  B='ab4:4 c5:2 | bb4:3 ab4 f4:2 | db5:4 f5:2 | e5:4 c5:2 | ab5:4 f5:2 | f5:3 eb5 db5:2 | c5:2 bb4:2 g4:2 | f4:6',
  a='Fm C Fm C Bbm C Db/Db/C Fm', b='Fm Bbm Bbm C Fm Bbm C Fm', i='Fm Fm C Fm',
  o='arp gstac 41-58 r1 | 0:0 | 0:1', p='stab apizz:56-67 kstac:60-71 | 2:.7 4:.7', o2='arp pizz 36-53 r1.5 | 0:0 2:1 4:1 | 0:0 4:2', h='arp harpsi 53-80 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:4 1:3 2:2 3:1 4:2 5:3', bl='arp glock 80-99 r2 | 5:1 | - | 3:2 | -',
  k='kit tap 2:.4 4:.5 ; frame 0:.6', k2='kit rope 0:.6 2:.4 4:.4 5:.3 ; mallet 0:.4 ; tamb 2:.4 4:.5 ; block 5:.25',
  form='''
  i : - / o p / dyn=.6
  A : bassoon-1 / o p k / 
  A : clarinet+bassoon-1 / o p bl k / bass
  B : ~viola / o2 h k / bass pad=soft
  A : pluck>gstac-1>glock>kstac / o p / orn=0 dyn=.85
  B : ~horn-1 / o2 / pad=dark dyn=.75
  A : fiddle / o2 p h k2 / bass=bass:0,4 pad=soft
  B : violins+oboe / o p h k2 / bass=bass:0,4 pad=low ans=bone:46-58
  A+2 : violins+recorder+bassoon-1 / o o2 p h k2 / bass=bass:0,4 pad=low 2nd=clarinet
  B+2 : ~trumpet+violins / o2 p h bl k2 / bass=bass:0,4 pad=brass
  A : bassoon-1 / o p k / dyn=.65''', end='harpsi', roll=.04)

piece('blackspire-5', 'Banners Without Names', 'a slow march past an empty chair; the drum still salutes',
  speed=.3, size=8, beat=2, key='C minor', hall=(2.6, .8), sway=.04, orn=0., air=1.,
  A='c4:3 c4 eb4:2 g4:2 | f4:3 eb4 d4:4 | eb4:3 f4 g4:2 c5:2 | g4:8 | ab4:3 g4 f4:2 c4:2 | eb4:3 d4 c4:4 | f4:2 eb4:2 d4:2 b3:2 | c4:8',
  B='g4:4 c5:4 | bb4:3 ab4 g4:4 | ab4:4 eb5:4 | d5:8 | c5:4 f5:4 | eb5:3 d5 c5:4 | ab4:2 c5:2 f#4:2 a4:2 | g4:8',
  a='Cm Bb Cm Cm Fm Cm Fm/G Cm', b='Cm Eb Ab Gm Fm Cm Ab/D G', i='Cm Ab Fm G',
  dr='riff kettle c3:3 c3 g2:4 | c3:4 g2:4', cs='arp cspic 36-55 r1 | 0:0 2:0 3:0 4:1 6:0 7:1 | 0:0 2:1 4:0 6:2', tr='arp bstac 43-58 r1 | - | 4:1 6:2 7:2', hp='arp harp 43-77 r5 | 0:0 2:2 4:4 | 0:0 3:3',
  k='kit mallet 0:.6 ; rope 0:.3 3:.25 4:.35 6:.2 7:.2', k2='kit mallet 0:.8 4:.5 ; rope 0:.4 2:.25 3:.35 4:.5 6:.3 7:.3 ; sticks 0:.5 4:.4 ; cabasa 2:.4 6:.4',
  form='''
  i : - / k / pad=dark dyn=.55
  A : ~bone / cs k / 
  A : ~horn+bone / cs k / pad=soft bass
  B : ~violins / hp cs k / pad=low bass
  A : ~clarinet+bassoon / hp / pad=trem dyn=.7
  B : ~cello / hp cs k / pad=high ans=mute:51-63 swell
  A+12 : ~trumpet-1+viola-1 / cs tr k2 / pad=brass bass=bass:0,4
  B : ~violins+horn-1 / cs tr k2 / pad=brass bass=bass:0,4 swell
  A+12 : ~violins+trumpet-1+bone-1 / cs tr hp k2 / pad=wide bass=bass:0,4
  A : ~bone / k / pad=dark dyn=.6''', end='pizz', roll=.05)

piece('blackspire-6', 'The Cook of the Dark Lord', 'has opinions about garlic and, for reasons of employment, keeps them warm',
  speed=.17, size=8, beat=2, key='E minor', lilt=(0, .1), hall=(1.2, .95), orn=.35,
  A='e5 e5 b4 e5 g5:2 f#5 e5 | d5 d5 a4 d5 f#5:4 | c5 c5 g4 c5 e5:2 d5 c5 | b4:2 d#5 f#5 b5:4 | e5 e5 b4 e5 g5:2 a5 b5 | c6:2 b5 a5 g5:2 e5:2 | f#5 a5 f#5 d#5 b4:2 d#5:2 | e5:6 -:2',
  B='g5:2 g5 a5 b5:2 g5:2 | f#5:2 f#5 g5 a5:2 f#5:2 | e5:2 e5 f#5 g5:2 c5:2 | b4:3 c5 b4:4 | a5:2 a5 g5 e5:2 c5:2 | b4:2 e5 g5 f#5:2 e5:2 | c5 e5 a4 c5 b4 d#5 f#5 a5 | g5:3 f#5 e5:4',
  a='Em D C B Em C B Em', b='Em D C B Am Em Am/B Em', i='Em Em C B',
  sp='arp cspic 40-59 r1 | 0:0 2:1 4:0 6:2 | 0:0 1:0 2:1 4:0 5:0 6:1', pz='arp vpizz 62-80 r1 | 1:1 3:2 5:1 7:3', l='hand lute | 0b 2s 3s.5 4f 6s 7s.5', xy='arp xylo 74-95 r1 | - | 4:3 5:2 6:1', bn='arp gstac 40-57 r1 | 0:0 3:1 4:0 7:2',
  s='stab hstac:52-63 kstac:59-71 | 2:.6 6:.8 | 2:.6 5:.5 6:.8',
  k='kit slap 2:.6 6:.7 ; cajon 0:.8 3:.5 ; block 0:.3 4:.3 7:.3', k2='kit cajon 0:1 3:.6 4:.6 ; slap 2:.6 6:.8 7:.4 ; brake 1:.3 5:.35 ; shake 0:.5 1:.3 2:.6 3:.3 4:.5 5:.3 6:.6 7:.3 ; tamb 2:.4 6:.5', f='kit slap 0:.7 1:.6 2:.8 3:.5 4:.8 5:.7 6:.9 7:.9 ; cajon 0:1 4:.9 ; brake 7:.6',
  form='''
  i : - / bn k / dyn=.65
  A : clarinet / bn k / 
  A : clarinet+pluck / bn pz k / bass fill=f
  B : bassoon-1 / l pz k2 / bass=bass:0,4
  A : fiddle / l sp s k2 / bass=bass:0,4 fill=f
  B : oboe+bassoon-1 / l bn pz xy k2 / bass=bass:0,4 pad=soft
  A : ~cello-1 / pz / pad=high dyn=.7
  A : fstac>gstac-1>xylo>pluck / l k / walk orn=0
  B : violins / l sp s k2 / bass=bass:0,4 pad=soft ans=horn:50-62 fill=f
  A : recorder+fiddle / l sp xy s k2 / bass=bass:0,4 pad=soft
  B : violins+oboe+bassoon-1 / l bn pz s k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : violins+tin / l sp bn pz s k2 / bass=bass:0,4 pad=low fill=f
  A : clarinet / bn k / dyn=.65''', end='gut', roll=.02)

piece('blackspire-7', 'Moths Around the Eye', 'the great red window does not mind them; it has so little company',
  speed=.36, size=7, beat=2, key='G# minor', hall=(2.8, .85), sway=.07, orn=.05, air=1.,
  A='d#5:4 b4:3 | c#5:2 d#5:2 g#4:3 | b4:4 a#4:3 | f#4:7 | e4:4 g#4:3 | b4:2 c#5:2 d#5:3 | c#5:4 a#4:3 | g#4:7',
  B='g#5:4 e5:3 | d#5:2 e5:2 b4:3 | c#5:4 f#5:3 | d#5:7 | e5:4 g#5:3 | f#5:2 d#5:2 b4:3 | c#5:4 a#4:3 | d#5:7',
  a='G#m C#m B/F# F# E G#m F# G#m', b='E B F# B/G#m E B F# D#m', i='G#m E C#m D#m',
  mo='arp vtrem 64-79 r2 | 0:1 4:2 | 2:3', fl='arp fstac 73-91 r1 | 1:2 2:3 | - | 4:1 5:2 6:3 | 3:3', hp='arp concert 44-83 r5 | 0:0 1:2 3:3 4:4 6:5 | 0:0 2:3 4:5', vb='arp vibes 59-82 r5 | 0:1 | 4:3 | - | 2:2', lo='arp pizz 32-51 r3 | 0:0 4:1',
  k='kit frame 0:.5 4:.3 ; triangle 2:.12', k2='kit mallet 0:.5 4:.3 ; frame 2:.3 6:.3 ; cabasa 0:.3 2:.3 4:.4 6:.3',
  form='''
  i : - / mo / dyn=.5
  A : ~clarinet / hp lo k / 
  A : ~clarinet+viola / hp mo lo k / pad=soft
  B : ~oboe / hp fl vb k2 / bass pad=low ans=cello:46-58
  A : ~mute-1 / vb lo / pad=dark dyn=.75 with=A@~low_rec
  B : ~violins / hp fl lo k2 / bass=bass:0,4 pad=low ans=horn:52-64 swell
  A : ~cello+warm / hp vb mo k2 / bass=bass:0,4 pad=high
  A : ~fiddle / hp lo / pad=trem dyn=.7
  i : - / mo vb / dyn=.45''', end='concert', roll=.15)

piece('blackspire-8', 'Oath of the Seven Doors', 'each door asks for a word; the seventh is only a curtain',
  speed=.26, size=7, beat=2, key='D minor', hall=(2.2, .8), sway=.03, orn=.05, air=1.,
  a='Dm Bb Gm A Dm F Gm/A Dm', b='F C Gm Dm Bb F Gm A', i='Dm Bb Dm A',
  A='a4:4 d5:3 | f5:2 e5:2 d5:3 | bb4:4 g4:3 | a4:7 | d5:4 f5:3 | a5:2 g5:2 f5:3 | g5:2 d5:2 c#5:3 | d5:7',
  B='c5:4 a5:3 | g5:2 f5:2 e5:3 | d5:4 bb4:3 | a4:7 | f5:4 d5:3 | c5:2 a4:2 f5:3 | g5:2 d5:2 bb4:3 | c#5:7',
  r1='arp cspic 38-57 r1 | 0:0 2:0 4:1 6:0 | 0:0 2:1 4:2 5:1 6:0', r2='arp bstac 41-57 r1 | 0:0 4:1 | 0:0 2:0 4:2', r3='arp aspic 57-74 r1 | 1:1 3:2 5:1 6:3 | 0:2 2:1 4:3', r4='arp hstac 53-68 r1 | - | 4:1 5:1 6:2', hp='arp harp 50-82 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6',
  k='kit giant 0:.6 4:.4', k2='kit giant 0:.7 4:.5 ; mallet 0:.4 ; sticks 2:.4 6:.4', k3='kit giant 0:.8 2:.4 4:.6 6:.4 ; mallet 0:.5 ; sticks 1:.3 2:.4 4:.5 6:.5 ; shack 0:.5 2:.4 4:.5 6:.4 ; brake 6:.3',
  form='''
  i : - / k / dyn=.5 pad=dark
  A : ~bassoon-1 / r1 k / dyn=.65
  A : ~clarinet-1+bassoon-1 / r1 r2 k / dyn=.75
  B : ~horn-1 / r1 r2 k2 / pad=soft bass dyn=.85
  A : ~viola+horn-1 / r1 r2 r3 k2 / pad=soft bass dyn=.92
  B : ~violins / r1 r3 hp k3 / pad=low bass=bass:0,4 ans=bone:46-58
  A : ~trumpet+violins / r1 r2 r3 r4 k3 / pad=brass bass=bass:0,4 swell
  B : ~oboe / hp / pad=high dyn=.65
  A : ~violins+horn-1+trumpet / r1 r2 r3 r4 hp k3 / pad=wide bass=bass:0,4
  A : ~low_rec / r1 k / dyn=.6
  i : - / k / pad=dark dyn=.45''', end='harp', roll=.1)

piece('blackspire-9', 'Ash Wednesday Fair', 'coconut shy, three tries; the coconuts are helmets',
  speed=.2, size=6, beat=3, key='Bb minor', lilt=(0, .1, .03), hall=(1.4, .95), orn=.4,
  A='f5:2 f5 db5:2 bb4 | f5 gb5 f5 eb5:3 | eb5:2 eb5 c5:2 a4 | eb5 f5 eb5 db5:3 | db5:2 f5 bb5:2 ab5 | gb5:2 eb5 bb4:3 | a4 c5 eb5 f5 eb5 c5 | bb4:3 -:3',
  B='db5:2 eb5 f5:3 | gb5:2 f5 eb5:3 | ab5:2 gb5 f5:2 db5 | eb5:3 c5:3 | gb5:2 f5 eb5:2 bb4 | db5:2 c5 bb4:3 | c5 db5 eb5 c5:2 a4 | bb4:3 -:3',
  a='Bbm F7 F7 Bbm Bbm Ebm F Bbm', b='Bbm Ebm Db Ab Ebm Bbm F Bbm', i='Bbm F Bbm F',
  w='arp pipes 53-77 r1 | 0:0 1:2 2:3 3:1 4:2 5:3', om='arp gstac 41-58 r1 | 0:0 3:1', pa='stab kstac:58-69 ostac:63-75 | 2:.6 5:.7 | 1:.5 2:.7 4:.5 5:.7', gl='arp glock 79-99 r1.5 | 0:2 3:1 | 0:1 2:2 3:3', cs='arp cspic 46-63 r1 | 0:0 1:0 2:1 3:0 4:0 5:2',
  k='kit frame 0:.8 3:.5 ; tap 2:.4 5:.5', k2='kit mallet 0:.5 3:.4 ; rope 0:.4 2:.3 3:.5 5:.4 ; tamb 2:.4 3:.6 5:.4 ; clap 3:.3', f='kit rope 0:.6 1:.4 2:.6 3:.7 4:.5 5:.8 ; mallet 0:.6 3:.7',
  form='''
  i : - / w / dyn=.6
  A : pipes+piccolo-1 / om pa k / orn=.2
  A : clarinet / w om k / bass=bass:0,3 fill=f
  B : recorder / w om pa k2 / bass=bass:0,3
  A : fiddle+glock / om pa cs k2 / bass=bass:0,3 pad=soft fill=f
  B : ~trumpet / w cs k2 / bass=bass:0,3 pad=soft
  A : ~low_rec / gl / pad=dark dyn=.7 wind
  B : ~cello / w / pad=trem dyn=.75 with=B@~mute-1 swell
  A : gstac-1>glock>ostac>pipes / om k / orn=0
  B : violins+piccolo-1 / w om pa cs k2 / bass=bass:0,3 pad=low fill=f
  A+2 : violins+fiddle+clarinet-1 / om pa gl cs k2 / bass=bass:0,3 pad=low 2nd=oboe
  B+2 : trumpet+violins+recorder / w om pa gl cs k2 / bass=bass:0,3 pad=low ans=horn:51-63 fill=f
  A : pipes / om k / dyn=.6''', end='pipes', roll=.03)
