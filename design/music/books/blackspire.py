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

piece('blackspire-10', 'The Ravens Vote', 'motion carried; so was the sausage',
  speed=.18, size=8, beat=2, key='D minor', lilt=(0, .08), hall=(1.4, .9), orn=.2,
  A='d5 d5 a4 d5 f5:2 e5:2 | d5 d5 a4 d5 bb4:2 a4:2 | g4 g4 d4 g4 bb4 a4 g4 bb4 | a4 c#5 e5 c#5 a4:4 | d5 d5 a4 d5 f5:2 a5:2 | g5 f5 e5 d5 c5:2 f5:2 | bb4 d5 g5 f5 e5 c#5 a4 c#5 | d5:4 d4:4',
  B='a5:3 g5 f5:2 d5:2 | c5:3 d5 e5:4 | f5:3 e5 d5:2 bb4:2 | a4:6 c5:2 | d5:3 e5 f5:2 bb5:2 | a5:3 f5 d5:4 | g5:2 e5:2 c#5:2 e5:2 | d5:8',
  a='Dm Dm/Bb Gm A Dm C/F Gm/A Dm', b='Dm C Bb F Bb Dm A Dm', i='Dm Bb Gm A',
  cw='stab ostac:66-78 kstac:58-70 | 3:.6 7:.5 | - | 2:.5 3:.6 | -', dr='arp bspic 33-48 r1 | 0:0 2:0 4:1 6:0', cs='arp cspic 43-58 r1 | 0:0 1:0 3:1 4:0 5:0 7:2', gb='arp gstac 40-58 r1 | 0:0 2:1 4:2 6:1', br='stab bstac:45-57 hstac:52-64 | 2:.5 6:.7', og='arp pipes 55-71 r1 | 2:1 6:2',
  k='kit rope 0:.4 1:.2 2:.3 4:.4 5:.2 6:.35', k2='kit rope 0:.45 1:.25 2:.35 3:.2 4:.45 5:.25 6:.4 7:.3 ; mallet 0:.5 4:.4 ; tamb 2:.3 6:.45', k3='kit giant 0:.7 4:.55 ; rope 0:.45 1:.25 2:.4 3:.25 4:.5 5:.3 6:.45 7:.35 ; brake 2:.25 6:.3 ; tamb 2:.4 6:.5', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.7 ; giant 0:.7 6:.7',
  form='''
  i : - / dr k / dyn=.6
  A : bassoon-1 / dr k / 
  A : bassoon-1 / dr cw k / fill=f
  B : ~cello / dr gb k2 / pad=soft bass
  A : clarinet+viola-1 / cs cw k2 / bass=bass:0,4 fill=f
  B : ~bone / cs og k2 / bass=bass:0,4 pad=soft
  A : ostac>kstac>gstac>hstac / k / walk orn=0
  A : fiddle / cs gb br k3 / bass=bass:0,4 pad=soft fill=f
  B : ~violins+horn-1 / cs dr k3 / bass=bass:0,4 pad=low
  A : ~low_rec / og / pad=dark dyn=.7
  B+2 : ~violins+trumpet-1 / cs dr br k3 / bass=bass:0,4 pad=brass fill=f
  A+2 : violins+clarinet / cs gb cw br k3 / bass=bass:0,4 pad=low fill=f
  A : bassoon-1 / dr k / dyn=.6''', end='pizz', roll=.02)

piece('blackspire-11', 'Lady of the East Stair', 'she has one candle, one regret, and very good posture',
  speed=.36, size=6, beat=2, key='B harm', hall=(2.5, .85), sway=.08, orn=.15, air=1., slow=1.4,
  A='f#5:4 d5:2 | e5:3 d5 c#5:2 | b4:4 g4:2 | f#4:6 | g4:2 b4:2 e5:2 | d5:3 c#5 b4:2 | c#5:2 e5:2 a#4:2 | b4:6',
  B='b5:4 a#5:2 | b5:3 g5 e5:2 | a5:4 g5:2 | f#5:6 | g5:4 e5:2 | f#5:3 d5 b4:2 | e5:2 c#5:2 g5:2 | f#5:6',
  a='Bm Em Em F# Em Bm F# Bm', b='Bm Em A D Em Bm F#7 F#', i='Bm G Em F#',
  hs='arp harpsi 47-74 r2 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:2 4:4', hp='arp harp 42-79 r5 | 0:0 1:2 2:3 3:5 4:4 | 0:0 2:3 4:5', gl='arp bowed 66-83 r6 | - | 0:2 | - | 2:1', lo='arp pizz 35-52 r2 | 0:0 4:1', cs='arp mute 54-67 r3 | 2:1 | -',
  k='kit frame 0:.3', k2='kit frame 0:.45 4:.25 ; mallet 0:.3 ; tap 2:.2 5:.2',
  form='''
  i : - / hs / dyn=.55
  A : ~viola / hs / 
  A : ~viola+oboe / hs lo k / pad=soft
  B : ~violins / hp lo k2 / pad=low bass ans=cello:47-59
  A : ~cello-1 / hp gl / pad=trem dyn=.75
  B : ~horn-1+violins / hp hs k2 / pad=wide bass swell
  A : ~clarinet / hs cs lo k / pad=soft bass
  A : ~fiddle / hp gl / pad=glass dyn=.75
  i : - / hs / dyn=.5''', end='harpsi', roll=.1)

piece('blackspire-12', 'Company of the Broken Wheel', 'they pull the cart; the cart is empty; nobody has told them to stop',
  speed=.26, size=10, beat=2, key='A minor', cut=2, hall=(1.9, .8), sway=.02, orn=.05, air=1.,
  A='a3:4 e4:2 d4:2 c4:2 | b3:4 c4:2 a3:4 | a3:4 e4:2 g4:2 e4:2 | d4:6 b3:4 | c4:4 g4:2 f4:2 e4:2 | f4:4 d4:2 a4:4 | g#4:4 e4:2 d4:2 b3:2 | a3:6 -:4',
  B='e4:4 a4:2 c5:4 | b4:4 g4:2 d5:4 | c5:4 a4:2 e5:4 | d5:6 b4:4 | f5:4 e5:2 c5:4 | d5:4 a4:2 f4:4 | e4:4 g#4:2 b4:4 | a4:6 -:4',
  a='Am G/Am Am G C Dm E Am', b='Am G Am G F Dm E Am', i='Am G F E',
  wh='riff bassoon a2:2 a2 e2 a2:2 e2:2 g2:2 | a2:2 a2 e2 a2:2 c3:2 b2:2', cs='arp cspic 40-57 r1 | 0:0 1:0 2:1 4:0 6:0 7:1 8:2', bs='arp bspic 28-45 r1 | 0:0 4:0 6:1', hn='stab hstac:52-64 | - | 6:.5 8:.6', hp='arp harp 43-79 r3 | 0:0 2:2 4:3 6:4 8:3',
  k='kit giant 0:.5 6:.3 ; brake 4:.15', k2='kit giant 0:.7 6:.5 ; rope 2:.25 4:.35 8:.35 9:.25 ; brake 4:.2 8:.15', k3='kit giant 0:.8 4:.4 6:.65 ; mallet 2:.35 8:.4 ; rope 0:.4 1:.2 2:.3 4:.4 5:.2 6:.45 8:.4 9:.3 ; brake 4:.25 8:.25 ; tamb 4:.35 8:.4',
  form='''
  A : ~bone / k / dyn=.65
  A : ~bone+cello / bs k / 
  B : ~horn / bs cs k2 / pad=soft
  A : ~cello+bassoon / bs hp k2 / bass pad=soft
  B : ~violins / cs hp k2 / pad=low bass=bass:0,6 ans=bone:44-56
  A : ~tuba / k / pad=dark dyn=.7
  A+12 : ~viola+trumpet-1 / bs cs hn k3 / pad=brass bass=bass:0,6
  B : ~violins+horn / cs bs hp hn k3 / pad=wide bass=bass:0,6 swell
  B+12 : ~warm-1 / hp / pad=high dyn=.7
  A : ~bone / k / dyn=.55''', end='harp', roll=.08)

piece('blackspire-13', 'Gargoyle, Off Duty', 'he stretches, cracks in eleven places, and does the crossword',
  speed=.215, size=8, beat=2, key='C minor', lilt=(0, .13), hall=(1.3, .95), orn=.25,
  A='c4 eb4 g4:2 f4 eb4 c4:2 | d4 f4 ab4:2 g4:4 | c4 eb4 g4 c5 bb4:2 g4:2 | f#4:3 a4 c5:4 | eb5:2 c5 ab4 f4:2 ab4:2 | g4:2 eb4 c4 g3:4 | ab3 c4 f4 ab4 g4 f4 d4 b3 | c4:6 -:2',
  B='g4:3 c5 eb5:2 d5:2 | c5:3 bb4 ab4:4 | f4:3 bb4 d5:2 c5:2 | bb4:3 ab4 g4:4 | ab4:2 c5:2 f5:2 eb5:2 | d5:2 c5:2 g4:4 | f#4 a4 c5 eb5 d5:2 b4:2 | c5:6 -:2',
  a='Cm Bb/G Cm D7 Ab/Fm Cm Fm/G Cm', b='Cm Ab Bb Eb Fm Cm D7/G Cm', i='Cm Ab Fm G',
  bs='arp pizz 33-52 r1.5 | 0:0 3:1 4:0 6:2 | 0:0 4:1 7:2', ck='arp gstac 43-60 r1 | 2:1 6:2 | 2:2 3:1 6:1', pn='arp piano 48-70 r1.5 | - | 2:2 3:3 6:4 | 5:3 6:2 | 2:1 6:3 7:2', xy='arp marimba 52-75 r1.5 | 0:0 1:1 3:2 4:3 6:4 7:2', hp='arp vibes 58-80 r4 | 0:1 | 4:2',
  k='kit tap 2:.35 6:.4 7:.2 ; frame 0:.5', k2='kit cajon 0:.8 3:.4 4:.5 ; slap 2:.5 6:.55 ; shake 0:.3 1:.15 2:.35 3:.2 4:.3 5:.15 6:.35 7:.25', k3='kit cajon 0:.9 3:.5 4:.6 7:.4 ; slap 2:.55 6:.6 ; block 1:.2 5:.25 ; tamb 2:.35 6:.45 ; shake 0:.35 1:.2 2:.35 3:.2 4:.35 5:.2 6:.4 7:.3',
  form='''
  i : - / bs k / dyn=.6
  A : bassoon / bs k / 
  A+12 : clarinet-1 / bs ck k / 
  B : ~horn / bs pn k2 / pad=soft
  A+12 : pluck / bs xy k2 / orn=0
  B : clarinet+bassoon / ck bs k2 / pad=soft
  A : ~cello / hp / pad=trem dyn=.75
  A+12 : gstac-1>ostac>xylo>kstac / k / walk orn=0
  B+12 : fiddle-0 / bs ck pn k3 / pad=soft
  A+12 : violins+bassoon-1 / bs ck xy k3 / pad=low
  B+12 : violins+trumpet-1 / bs pn xy k3 / pad=low 2nd=clarinet
  A : bassoon / bs k / dyn=.65''', end='pizz', roll=.03)

piece('blackspire-14', 'Red Dawn, No Birds', 'the lava makes its own morning',
  speed=.33, size=8, beat=2, key='E minor', hall=(2.7, .85), sway=.05, orn=0., air=1.,
  A='b4:4 e5:4 | d5:3 c5 b4:4 | a4:4 c5:2 f#5:2 | e5:8 | g5:4 f#5:4 | e5:3 d5 b4:4 | c5:2 b4:2 a4:2 d#5:2 | e5:8',
  B='g5:4 b5:4 | a5:3 g5 e5:4 | f#5:4 d5:2 a5:2 | g5:8 | c6:4 b5:4 | a5:3 f#5 d5:4 | e5:2 g5:2 f#5:2 d#5:2 | b4:8',
  a='Em G Am/D Em Em G/Em Am/B Em', b='Em Am D G Am D Em/B B', i='Em C Am B',
  rs='arp concert 40-88 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 | 0:0 2:2 4:4 6:6', em='arp glock 80-100 r3 | - | 3:1 | - | 6:2', tr='arp btrem 28-42 r7 | 0:0 | -', ch='arp chime 60-75 r6 | 0:0 | - | - | -', cs='arp cspic 40-57 r1 | 0:0 2:1 3:0 4:0 6:2 7:0',
  k='kit mallet 0:.4', k2='kit mallet 0:.5 4:.3 ; shack 0:.25 4:.3 ; frame 2:.25 6:.3', k3='kit giant 0:.7 4:.5 ; mallet 2:.25 6:.35 ; shack 0:.35 2:.3 4:.4 6:.35 ; rope 4:.25 5:.2 6:.3 7:.35',
  form='''
  i : - / tr / pad=dark wind dyn=.45
  A : ~cello / tr k / dyn=.7
  A : ~horn / rs k2 / pad=soft dyn=.85
  B : ~violins / rs k2 / pad=low bass
  A : ~oboe / em ch / pad=glass dyn=.7
  B : ~cello+clarinet-1 / rs em k2 / pad=high bass swell
  A : ~trumpet-1+horn / rs cs k3 / pad=brass bass=bass:0,4
  B : ~violins+trumpet-1 / rs cs ch k3 / pad=wide bass=bass:0,4 ans=bone:46-58
  A : ~low_rec / tr ch / pad=dark dyn=.6 wind''', end='concert', roll=.16)

piece('blackspire-15', 'The Seneschal Dusts the Throne', 'every day at four, and once he sat on it, for a moment, in the war',
  speed=.258, size=6, beat=2, key='C minor', lilt=(.03, 0), hall=(2., .9), sway=.05, orn=.2,
  A='g4:2 c5:3 d5 | eb5:2 d5:2 c5:2 | ab4:2 c5:3 bb4 | g4:6 | f4:2 ab4:3 c5 | eb5:2 d5:2 g4:2 | ab4:2 g4:2 b3:2 | c4:6',
  B='eb5:4 f5:2 | g5:3 f5 eb5:2 | d5:4 bb4:2 | c5:6 | ab5:4 g5:2 | f5:3 eb5 c5:2 | d5:2 eb5:2 b4:2 | c5:6',
  a='Cm Cm Fm Cm Fm Cm/G/G Fm/G/G Cm', b='Cm Eb Bb Ab Fm Ab G Cm', i='Cm Ab G Cm',
  hs='arp harpsi 48-75 r1 | 2:1 4:2 | 2:2 3:1 4:3', bn='arp tuba 31-43 r1.5 | 0:0', ps='arp pizz 43-60 r1 | 0:0 2:1 4:1', og='arp organ 60-76 r2.5 | - | 3:1 4:2 5:3 | - | -', hp='arp concert 48-80 r4 | 0:0 1:1 2:2 3:3 4:4 5:3',
  k='kit tap 2:.18 4:.22 | tap 2:.18 4:.22 5:.15', k2='kit mallet 0:.4 ; rope 2:.22 4:.28 5:.15 ; triangle 0:.12',
  form='''
  i : - / bn hs / dyn=.55
  A : bassoon / bn hs k / 
  A : ~viola / ps hs k / bass
  B : ~clarinet+cello-1 / hp k2 / bass pad=soft
  A : ~mute-1 / ps og k / bass dyn=.85
  B : ~violins / hp hs k2 / bass pad=low
  A : harpsi>bassoon-1>pizz>oboe-1 / bn k / orn=.1 dyn=.85
  A+2 : ~horn+cello / hs ps k2 / bass pad=trem with=B@~violins
  B+2 : ~violins+trumpet-1 / hp hs og k2 / bass pad=wide ans=bone:46-58
  A : bassoon / bn hs / dyn=.65''', end='harpsi', roll=.08)

piece('blackspire-16', 'Wolves Hired by the Hour', 'they howl professionally, and take a short break at nine',
  speed=.175, size=10, beat=2, key='F# minor', cut=2, hall=(1.9, .9), orn=.1,
  A='f#4:2 a4 b4 c#5:4 a4:2 | b4:2 a4 g#4 f#4:4 -:2 | f#4:2 a4 b4 d5:4 c#5:2 | c#5:8 -:2 | e5:2 d5 c#5 b4:4 d5:2 | c#5:2 b4 a4 f#4:4 a4:2 | g#4 a4 b4 a4 g#4:2 f4:2 c#4:2 | f#4:8 -:2',
  B='c#5:6 f#5:4 | e5:4 c#5:6 | d5:6 b4:4 | c#5:10 | a5:6 g#5:4 | f#5:4 d5:6 | b4:4 d5:2 g#4:4 | c#5:10',
  a='F#m F#m/D D F#m Bm F#m C# F#m', b='F#m A Bm F#m F#m Bm Bm/C# C#', i='F#m D Bm C#',
  o='arp cspic 42-58 r1 | 0:0 2:1 3:0 4:2 6:0 8:1 | 0:0 2:0 3:1 6:0 8:2 9:1', bp='arp bspic 30-43 r1 | 0:0 4:0 | 0:0 6:1', br='stab hstac:54-66 bstac:46-58 | - | 6:.7 8:.6', vs='arp vspic 61-78 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:3 8:2 9:1', hp='arp harp 42-78 r4 | 0:0 2:2 3:3 5:4 6:5 8:3',
  k='kit giant 0:.5 6:.3 ; rim 2:.25 4:.3 8:.35 9:.2', k2='kit giant 0:.75 4:.4 6:.5 ; rope 0:.45 1:.2 2:.4 3:.25 4:.45 5:.2 6:.45 7:.25 8:.5 9:.35 ; tamb 4:.3 8:.4', f='kit rope 0:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.7 8:.85 9:.85 ; giant 0:.8 4:.7 8:.8',
  form='''
  i : - / o k / dyn=.65 wind
  A : bassoon / o k / 
  A : horn / o bp k / fill=f
  B : ~cello / hp o k2 / bass=bass:0,4 pad=high
  A : clarinet+viola / o br k2 / bass=bass:0,4
  B : ~violins / vs o k2 / bass=bass:0,4 pad=low ans=horn:54-66 fill=f
  A : gstac>pizz>ostac>cello / k / drone=cello:f#2,c#3 orn=0 dyn=.8
  A+3 : violins+horn / o vs br k2 / bass=bass:0,4 pad=low
  B+3 : ~violins+trumpet-1 / vs o br hp k2 / bass=bass:0,4 pad=brass
  A : bassoon / o k / dyn=.65 wind''', end='concert', roll=.09)

piece('blackspire-17', 'A Lamp in the Deserted Wing', 'nobody lights it; everybody has stopped mentioning it',
  speed=.39, size=8, beat=2, key='D harm', hall=(2.8, .85), sway=.09, orn=.05, slow=1.6, air=1.,
  A='a4:4 bb4:4 | g4:3 f4 e4:4 | f4:4 a4:2 d5:2 | c#5:8 | d5:4 bb4:4 | g4:2 bb4:2 a4:4 | e4:3 f4 c#4:4 | d4:8',
  B='f5:6 e5:2 | d5:4 bb4:4 | c5:6 bb4:2 | a4:8 | bb4:4 g5:4 | f5:3 e5 d5:4 | e5:4 c#5:4 | a4:8',
  a='Dm C/C Dm A Bb Gm/Dm A Dm', b='Bb Gm F F Gm Dm A A', i='Dm Bb Gm A',
  pn='arp piano 38-69 r6 | 0:0 2:2 4:3 | 0:0 3:2 6:4', gl='arp glass 72-88 r8 | 0:1 | - | 4:2 | -', hp='arp concert 38-77 r6 | 0:0 1:1 2:2 3:3 4:5 | 0:0 2:2 5:4', cl='arp chime 62-74 r8 | - | - | - | 4:0', ps='arp psaltery 65-83 r5 | 4:2 | - | 6:1 | 2:3',
  k='kit mallet 0:.2 | - | - | -', k2='kit mallet 0:.4 5:.2 | gong 0:.08 | mallet 0:.35 | -',
  form='''
  i : - / pn gl / dyn=.5
  A : ~viola / pn / 
  A : ~oboe-1 / pn ps k / bass
  B : ~cello / hp gl / pad=high bass
  A : ~clarinet / pn cl k / pad=organ dyn=.8
  B : ~violins / hp ps k2 / pad=low bass ans=bassoon:46-58 swell
  A : ~horn-1+cello / hp pn gl k2 / pad=trem bass
  A : ~viola / pn / dyn=.6''', end='piano', roll=.2)

piece('blackspire-18', 'Inventory of the Dungeon Orchestra', 'one viola, no strings; one drum, one skin; eleven tubas, nobody knows why',
  speed=.21, size=8, beat=2, key='G minor', lilt=(0, .12), hall=(1.7, .95), orn=.1,
  A='g3:2 bb3 d4 g4:2 f#4:2 | eb4 d4 c4 a3 d4:4 | g3:2 bb3 d4 a4:2 g4:2 | f#4 g4 a4 f#4 d4:4 | bb4:2 a4 g4 eb4:2 g4:2 | f4 eb4 d4 c4 bb3:4 | a3 c4 eb4 c4 f#3 a3 d4 a3 | g3:4 -:4',
  B='d4:3 eb4 f4:2 bb4:2 | a4:3 g4 f4:4 | c4:3 d4 eb4:2 ab4:2 | g4:3 f4 eb4:4 | f4:3 g4 ab4:2 c5:2 | b4:3 a4 g4:4 | eb4 g4 c5 eb5 d5 c5 a4 f#4 | g4:4 g3:4',
  a='Gm Cm/D Gm D Gm/Cm Bb D Gm', b='Bb F Cm/Ab Eb Fm G Cm/D Gm', i='Gm Eb Cm D',
  bs='arp bspic 31-46 r1 | 0:0 4:1 6:0', hs='arp harpsi 55-79 r1 | 2:1 3:2 6:3 | 2:2 5:3 6:1', st='stab vspic:62-74 aspic:55-67 | 2:.6 6:.6 | 2:.6 5:.4 6:.6', og='arp organ 62-79 r1.5 | - | - | - | 4:1 5:2 6:3 7:1', hp='arp concert 43-79 r3 | 0:0 1:1 2:2 3:3 4:4 6:5',
  k='kit tap 2:.2 6:.25 7:.12 ; mallet 0:.3', k2='kit giant 0:.5 4:.35 ; rope 0:.25 2:.3 3:.18 4:.25 6:.35 7:.2 ; tamb 2:.2 6:.25', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.75 7:.75 ; giant 0:.6 4:.6',
  form='''
  i : - / bs k / dyn=.6
  A : tuba / bs k / 
  A : bassoon+tuba / bs hs k / fill=f
  B : ~cello / hp k2 / bass pad=high
  A : horn / bs st k2 / bass=bass:0,4
  B : ~clarinet+bassoon / hs hp k / bass pad=soft
  A : pizz+1 / bs og k / orn=0 fill=f
  A+12 : ~viola+oboe / bs st hs k2 / bass=bass:0,4
  B+12 : ~violins / hp st k2 / bass=bass:0,4 pad=low ans=bone:46-58
  A+12 : violins+trumpet-1 / bs st og k2 / bass=bass:0,4 pad=low fill=f
  A : tuba / bs k / dyn=.7''', end='harpsi', roll=.05)

piece('blackspire-19', 'Beacon to Beacon', 'nobody remembers the message; the fires go on asking',
  speed=.185, size=12, beat=3, key='E minor', cut=2, hall=(2.3, .9), orn=0.,
  A='e4:6 b4:6 | a4:3 g4:3 f#4:6 | g4:6 d5:6 | b4:12 | e5:6 d5:3 b4:3 | c5:3 b4:3 a4:6 | g4:3 a4:3 f#4:3 d#4:3 | e4:12',
  B='b4:3 e5:3 g5:6 | f#5:3 e5:3 d5:6 | c5:3 e5:3 a5:6 | f#5:12 | g5:3 f#5:3 e5:6 | d5:3 c5:3 b4:6 | a4:3 c5:3 b4:3 f#4:3 | b4:12',
  a='Em Am/D G Em/B Em Am C/B Em', b='Em D Am B Em G Am/B Em', i='Em C D B',
  gl='arp cspic 40-57 r1 | 0:0 1:0 3:1 4:0 6:0 7:0 9:2 10:1', vs='arp aspic 55-72 r1 | 2:1 5:2 8:1 11:3', bp='arp bspic 28-42 r1 | 0:0 6:0 9:1', br='stab horn:54-66 bone:46-58 | 0:.7 | - | 0:.7 9:.4 | -', hp='arp harp 40-79 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 8:5 9:4',
  k='kit giant 0:.55 6:.35 ; rim 3:.2 9:.25', k2='kit giant 0:.75 3:.3 6:.5 9:.35 ; rope 0:.4 1:.18 2:.22 3:.35 4:.18 5:.22 6:.4 7:.18 8:.22 9:.38 10:.22 11:.3', k3='kit giant 0:.9 3:.4 6:.65 9:.45 ; rope 0:.5 1:.25 2:.3 3:.45 4:.25 5:.3 6:.5 7:.25 8:.3 9:.5 10:.3 11:.4 ; tamb 3:.25 9:.35 ; anvil 6:.1',
  form='''
  i : - / gl k / dyn=.6 wind
  A : ~horn-1 / gl k / 
  A : ~cello / gl bp k / pad=soft
  B : ~viola / gl hp k2 / bass=bass:0,6
  A : ~bone / gl vs bp k2 / bass=bass:0,6
  B : ~clarinet / hp k / pad=dark bass=bass:0,6 dyn=.8
  A : ~horn+viola / gl br vs k3 / bass=bass:0,6 pad=low
  B : ~violins+horn / gl vs hp k3 / bass=bass:0,6 pad=low
  A : ~trumpet-1+horn / gl br bp k3 / bass=bass:0,6 pad=brass with=B@~violins swell
  A : ~horn-1 / gl k / dyn=.6 wind''', end='concert', roll=.1)

piece('blackspire-20', 'The Little Prince of the North Tower', 'he has a wooden horse, a view of three wars, and nobody his own age',
  speed=.31, size=6, beat=2, key='Eb major', hall=(2.4, .9), sway=.08, orn=.15, slow=1.5, air=1.,
  A='bb4:2 eb5:2 d5:2 | c5:3 bb4 g4:2 | ab4:2 c5:2 bb4:2 | f4:6 | g4:2 c5:2 eb5:2 | d5:3 c5 ab4:2 | g4:2 bb4:2 f4:2 | eb4:6',
  B='g5:4 f5:2 | eb5:3 d5 c5:2 | b4:4 g4:2 | ab4:6 | c5:4 eb5:2 | d5:3 eb5 f5:2 | ab4:2 c5:2 d5:2 | eb5:6',
  a='Eb Cm Ab Bb Cm Fm/Fm/Bb Eb/Eb/Bb Eb', b='Eb Cm G Ab Ab Bb Bb Eb', i='Eb Ab Cm Bb',
  mb='arp glock 75-94 r3 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:1 1:2 2:3 3:4 4:3 5:2', hp='arp harp 39-75 r4 | 0:0 2:2 4:3 | 0:0 1:1 2:2 4:4', pn='arp piano 51-75 r3 | 1:1 2:2 3:3 5:2', cb='arp psaltery 67-87 r4 | - | 2:1 4:2 | - | 1:2 3:3',
  k='kit triangle 0:.07 | -', k2='kit mallet 0:.25 ; tap 2:.1 4:.12 ; triangle 0:.08',
  form='''
  i : - / mb / dyn=.5
  A : ~flute-1 / hp / 
  A : ~clarinet / hp cb k / bass
  B : ~cello / pn hp k / bass pad=high
  A : ~mute-1 / mb hp / bass dyn=.8
  B : ~violins / hp pn k2 / bass pad=low ans=bassoon:49-61
  A : ~oboe+viola / hp mb cb k2 / bass pad=soft
  B : ~horn-1+cello-1 / hp pn k2 / bass pad=trem dyn=.85
  A : ~flute-1 / mb / dyn=.55''', end='harp', roll=.16)

piece('blackspire-21', 'The Headsman Knits', 'a scarf, with room for a very tall collar',
  speed=.25, size=9, beat=3, key='D minor', cut=3, hall=(2., .9), sway=.03, orn=.1,
  A='d4:2 f4 a4:3 g4:2 e4 | f4:2 g4 e4:3 d4:3 | bb3:2 d4 f4:3 bb4:2 a4 | a4:6 -:3 | d5:2 c5 bb4:3 a4:2 g4 | a4:2 bb4 f4:3 d4:3 | g4:2 a4 bb4:2 g4 e4:2 c#4 | d4:6 -:3',
  B='a4:3 d5:3 f5:3 | e5:2 d5 c5:6 | bb4:3 d5:3 g5:3 | f5:6 d5:3 | g4:3 bb4:3 eb5:3 | d5:2 c5 a4:6 | bb4:2 g4 a4:3 c#5:3 | d5:9',
  a='Dm C Bb Dm Gm Dm Gm/Gm/A Dm', b='Dm C Gm Bb Cm F Gm/A/A Dm', i='Dm Bb Gm A',
  bs='arp cspic 36-50 r1 | 0:0 3:0 6:1', hp='arp concert 38-70 r4 | 0:0 1:1 2:2 3:3 5:4 6:5 | 0:0 3:3 5:2 6:1', nd='arp apizz 56-72 r1 | 2:1 5:2 8:1 | 1:1 2:2 5:1 7:2 8:3', bn='arp bone 38-53 r3 | 0:0 | 0:0 6:1',
  k='kit block 2:.09 5:.09 8:.11 ; mallet 0:.3', k2='kit giant 0:.5 6:.3 ; block 2:.1 5:.1 8:.13 ; rope 3:.2 5:.12 6:.22 8:.18',
  form='''
  i : - / bs k / dyn=.6
  A : bassoon / bs k / 
  A : ~viola / bs nd k / 
  B : ~horn-1 / hp k / bass=bass:0,6 pad=dark
  A : clarinet-1 / bs nd bn k2 / 
  B : ~cello / hp bs k2 / bass=bass:0,6 pad=soft
  A : gstac>oboe>tuba>pizz / nd k / orn=.05 dyn=.85
  B+3 : ~violins / hp bs k2 / bass=bass:0,6 pad=low ans=bone:46-58
  A+3 : ~violins+horn-1 / hp bn nd k2 / bass=bass:0,6 pad=low
  A : bassoon / bs k / dyn=.7''', end='concert', roll=.1)

piece('blackspire-22', 'Bats Leave at Seven, Sharp', 'and are never late, whatever they are elsewhere',
  speed=.153, size=8, beat=2, key='A harm', hall=(1.6, .95), orn=.15,
  A='a4 b4 c5 e5 d5 c5 b4 d5 | c5:2 a4 e4 a4:4 | a4 b4 c5 e5 f5 e5 d5 f5 | e5:4 -:4 | e5 f5 e5 d5 c5 d5 e5 c5 | d5 e5 d5 c5 b4 c5 d5 b4 | c5 b4 a4 g#4 b4 a4 g#4 f4 | a4:4 -:4',
  B='e5:3 c5 a5:4 | g#5:3 b5 e5:4 | f5:3 d5 a5:4 | e5:6 -:2 | c5:3 e5 a5:2 c6:2 | b5:3 a5 g#5:4 | f5:2 e5:2 d5:2 b4:2 | a4:6 -:2',
  a='Am Am Dm E Am E Am/E Am', b='Am E Dm Am Am E Dm/E Am', i='Am Dm E Am',
  vs='arp vspic 57-76 r1 | 0:0 1:1 2:2 3:1 4:0 5:1 6:2 7:1 | 0:1 1:2 2:3 3:2 4:1 5:2 6:3 7:2', cs='arp cspic 40-56 r1 | 0:0 3:1 4:0 6:1', hd='arp harpsi 52-76 r1.5 | 0:0 2:1 4:2 6:3 | 0:3 2:2 4:1 6:0', fl='arp piccolo 80-93 r1 | - | - | - | 4:2 5:1 6:2 7:1', br='stab hstac:52-64 bstac:45-57 | - | 6:.6 | - | 4:.8',
  k='kit tap 0:.2 2:.15 3:.12 4:.2 6:.18 7:.13', k2='kit giant 0:.65 4:.45 ; rope 1:.12 2:.3 3:.15 5:.14 6:.35 7:.2 ; tamb 2:.17 6:.2', f='kit rope 0:.3 1:.3 2:.4 3:.45 4:.5 5:.6 6:.7 7:.75 ; giant 0:.6 4:.7',
  form='''
  i : - / vs k / dyn=.55
  A : flute-1 / cs k / 
  A : clarinet+pizz / cs vs k / fill=f
  B : ~horn / vs cs k2 / bass=bass:0,4
  A : harpsi+oboe / cs k / 
  B : ~cello / hd vs k / bass=bass:0,4 pad=high fill=f
  A : violins / cs fl k2 / bass=bass:0,4
  A : tuba>gstac>bone>xylo-1 / k cs / orn=.05 dyn=.85
  B : ~viola+oboe / hd k / bass=bass:0,4 pad=soft
  A+3 : violins+clarinet / vs cs br k2 / bass=bass:0,4 fill=f
  B+3 : ~violins+trumpet-1 / hd vs cs k2 / bass=bass:0,4 pad=low
  A+3 : violins+flute / cs br fl k2 / bass=bass:0,4 pad=low fill=f
  A : flute-1+pizz / cs k / dyn=.7''', end='harpsi', roll=.03)

piece('blackspire-23', 'What the Moat Dreamed', 'of being a river, with somewhere to go',
  speed=.35, size=6, beat=2, key='C# minor', hall=(2.9, .9), sway=.07, orn=.1, slow=1.5, air=1.,
  A='g#4:3 a4 g#4:2 | e4:4 c#4:2 | f#4:3 g#4 a4:2 | g#4:6 | c#5:3 b4 a4:2 | g#4:4 e4:2 | f#4:3 e4 d#4:2 | e4:6',
  B='e5:4 d#5:2 | c#5:4 g#4:2 | a4:3 c#5 f#5:2 | e5:6 | d#5:4 b4:2 | c#5:3 b4 a4:2 | g#4:2 a4:2 f#4:2 | g#4:6',
  a='C#m C#m F#m C#m A C#m G# C#m', b='C#m C#m F#m A G# A F#m G#', i='C#m A F#m G#',
  hp='arp concert 37-68 r6 | 0:0 1:1 2:2 4:3 | 0:0 2:2 3:3 5:4', bn='arp bassoon 40-56 r4 | 0:0 3:1 | 0:1', gl='arp glass 72-87 r8 | - | 2:1 | - | 3:2', vb='arp vibes 56-76 r5 | 2:1 4:2 | - | 1:1 3:3 | -',
  k='kit shack 0:.09 | -', k2='kit mallet 0:.3 4:.15 ; shack 2:.08 5:.07',
  form='''
  i : - / hp / wind dyn=.5
  A : ~low_rec / hp k / wind
  A : ~cello / hp gl k / 
  B : ~clarinet / hp vb k / bass pad=dark
  A : ~viola / hp bn / pad=glass dyn=.9
  B : ~horn / hp vb k2 / bass pad=soft
  A : ~oboe+cello-1 / hp gl bn k / 
  B : ~violins / hp vb k2 / bass pad=low
  A : ~violins+viola / hp gl k2 / bass pad=low
  A : ~low_rec / hp / wind dyn=.6''', end='concert', roll=.18)

piece('blackspire-24', 'Tax Audit of the Undead Legion', 'forty thousand dependents, none of them living',
  speed=.195, size=8, beat=2, key='G harm', lilt=(0, .07), hall=(1.7, .95), orn=.1,
  A='g4:2 g4 a4 bb4:2 g4:2 | d5:2 c5 bb4 a4:4 | c5:2 c5 d5 eb5:2 c5:2 | d5:2 bb4 g4 d4:4 | g4:2 g4 a4 bb4:2 d5:2 | g5:2 f#5 eb5 d5:4 | c5 bb4 a4 c5 bb4 a4 g4 f#4 | g4:6 -:2',
  B='bb4:4 d5:3 c5 | bb4:3 a4 g4:4 | eb5:4 g5:3 f5 | eb5:3 d5 c5:4 | a4:4 c5:3 d5 | eb5:3 d5 f#4:4 | g4:2 bb4:2 a4:2 f#4:2 | g4:8',
  a='Gm D Cm Gm Gm Eb/D Cm/D Gm', b='Gm Gm Eb Cm D D Gm/D Gm', i='Gm Cm D Gm',
  mr='arp bstac 38-54 r1 | 0:0 2:1 4:0 6:1', st='arp gstac 43-62 r1 | 0:0 3:1 4:2 6:1 7:0', hd='arp harpsi 55-77 r1.5 | 0:0 1:1 2:2 3:3 4:2 6:1 | 0:3 2:2 3:1 4:0 6:2', xy='arp xylo 72-91 r1 | - | 4:1 5:2 6:3 | - | 4:3 5:2 6:1 7:0',
  k='kit rope 0:.25 2:.15 4:.25 6:.15 7:.12 ; mallet 0:.3', k2='kit giant 0:.6 4:.45 ; rope 0:.25 2:.3 3:.15 4:.25 6:.4 7:.25 ; block 2:.12 6:.14', f='kit rope 0:.4 1:.3 2:.45 3:.35 4:.5 5:.5 6:.6 7:.7 ; giant 0:.6 4:.6',
  form='''
  i : - / mr k / dyn=.6
  A : tuba / mr k / orn=0
  A : bassoon / st k / 
  B : ~clarinet / hd k / bass=bass:0,4 pad=soft
  A : pluck+bassoon / st xy k2 / bass=bass:0,4 fill=f
  B : ~cello+viola / hd mr k / pad=high dyn=.9
  A : xylo-1>bone>pizz>oboe / mr k / orn=.05
  B : ~horn / hd st k2 / bass=bass:0,4 pad=soft fill=f
  A+2 : violins+clarinet / st mr k2 / bass=bass:0,4
  B+2 : ~violins / hd st k2 / bass=bass:0,4 pad=low ans=bone:46-58
  A+2 : violins+trumpet-1 / st mr xy k2 / bass=bass:0,4 pad=low
  A : tuba / mr k / orn=0 dyn=.75''', end='harpsi', roll=.04)

piece('blackspire-25', 'The Lullaby the Dragon Skull Hums', 'the wind goes in at one eye and comes out in tune',
  speed=.3, size=8, beat=2, key='F minor', hall=(2.6, .95), sway=.07, orn=.15, slow=1.5, air=1.,
  A='c5:3 ab4 f4:4 | g4:2 ab4:2 c5:4 | db5:3 c5 ab4:4 | g4:8 | f5:3 eb5 c5:4 | db5:2 c5:2 ab4:4 | bb4:2 ab4:2 g4:2 e4:2 | f4:8',
  B='ab4:3 c5 eb5:4 | db5:2 eb5:2 f5:4 | eb5:3 c5 ab4:4 | bb4:6 g4:2 | ab4:3 bb4 c5:4 | db5:2 f5:2 ab5:4 | g5:2 f5:2 eb5:2 db5:2 | c5:8',
  a='Fm Cm Db C Fm Db C Fm', b='Ab Db Ab Eb Fm Db Eb C', i='Fm Db Cm C',
  hp='arp harp 41-73 r5 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 5:4 6:5', gt='arp gut 48-69 r3 | 0:0 2:1 3:2 6:3 | 0:0 1:1 4:3 5:2', bl='arp chime 62-77 r8 | 0:1 | - | - | -', vl='arp cello 41-58 r5 | 0:0 | 0:0 4:1',
  k='kit shack 4:.07 | -', k2='kit frame 0:.3 4:.18 ; shack 2:.07 6:.08',
  form='''
  i : - / hp bl / dyn=.5
  A : ~warm / hp / 
  A : ~oboe / gt vl k / 
  B : ~viola / hp k / bass pad=soft
  A : ~low_rec / gt bl k / bass pad=dark
  B : ~clarinet / hp gt k2 / bass pad=high
  A : ~cello / hp vl k / pad=glass dyn=.9
  B : ~violins / hp gt k2 / bass pad=low ans=horn:51-63
  A : ~violins+oboe / hp gt bl k2 / bass pad=low
  A : ~warm / hp / dyn=.65''', end='harp', roll=.14)

piece('blackspire-26', 'Seven Gates, and All of Them Open', 'something in the tower has been counting; the seven beats are the steps it takes to the door',
  film=True, speed=.18, size=7, beat=2, key='C phrygian', cut=2, hall=(3., .8), orn=0, sway=.01, slow=1.4, air=3.5,
  A='c4:4 g4:3 | ab4:4 g4:3 | c4:4 db4:3 | c4:7 | c4:4 g4:3 | bb4:4 ab4:3 | f4:4 db4:3 | c4:7 | eb4:4 ab4:3 | g4:5 f#4:2 | f4:4 ab4:3 | db4:7 | c4:4 eb4:3 | db4:4 bb3:3 | c4:7 | c4:7',
  B='c5 eb5 db5 c5 bb4 ab4 g4 | ab4 g4 f4 g4:2 c4:2 | c5 eb5 db5 c5 db5 eb5 f5 | eb5:2 db5:2 c5:3 | f5 ab5 g5 f5 eb5 db5 c5 | db5 c5 bb4 ab4:2 f4:2 | g4 ab4 bb4 db5 c5 bb4 ab4 | g4:4 -:3',
  C='g4:4 ab4:3 | g4:7 | f#4:5 g4:2 | eb4:7 | db4:4 eb4:3 | c4:7 | b3:4 d4:3 | c4:7',
  E='eb4:7 | c5:7 | ab4:7 | g4:7 | eb5:7 | f5:4 db5:3 | db5:7 | eb5:7 | c5:7 | c5:4 eb5:3 | c5:7 | f5:7 | g5:7 | f5:7 | g5:7 | g5:7',
  i='C5 C5 Dbmaj7 C5 C5 C5 Dbmaj7 G', a='Cm Abmaj7 Dbmaj7 Cm Cm Bbm7 Db Cm Ab Cm Fm Db Cm Bbm Cm Cm', b='Cm Fm Cm Ab Fm Bbm Eb7 Cm', c='Abmaj7 Cm D7 Cm Db9 Fm G Cm', z='Cm Db C5 C5',
  eng='arp cspic 36-56 r1 | 0:0 1:0 2:1 3:0 4:0 5:2 6:1 | 0:0 1:0 2:1 3:0 4:2 5:1 6:2', bas='arp bspic 28-43 r1 | 0:0 2:0 4:0 5:0', vi='arp vspic 60-80 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 | 0:1 1:2 2:3 3:2 4:4 5:3 6:2', cl='arp toll 72-85 r7 | 0:0 | - | - | -',
  hits='stab tstac:33-45 bstac:41-53 hstac:50-62 | 0:1 4:.8 | 0:1 2:.6 4:.9 6:.6', gl='arp bowed 64-82 r7 | 0:2 | 3:1',
  far='kit sub 0:.6 ; war 0:.5 | - | war 4:.4 5:.3 | -', k='kit war 0:1 4:.8 ; clack 2:.35 3:.25 6:.4 ; anvil 4:.25 | war 0:1 2:.5 4:.8 ; tenors 5:.5 6:.6 ; clack 1:.25 3:.35', k2='kit war 0:1 2:.6 4:.9 ; sub 0:.6 ; tenors 1:.4 3:.5 5:.5 6:.7 ; anvil 4:.3 ; clack 0:.5 2:.4 4:.6 | war 0:1 4:.9 5:.7 ; sub 0:.6 ; tenors 1:.4 2:.6 3:.5 6:.7 ; clack 0:.5 4:.6 6:.4',
  f='kit war 0:1 2:.8 4:1 5:.8 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.9 6:1 ; tamtam 0:.2',
  form='''
  i : - / far gl / drone=ground:c2 pad=dark dyn=.35>.7 tempo=.75 swell=dread
  i : - / eng far / drone=ground:c2 dyn=.5>.9 fill=far swell=thunder
  A : ~men-1+~cello-1 / eng bas k / pad=dark dyn=.8>1
  B : vspic+aspic-1 / eng bas k / bass=bspic:0,4 dyn=.9>1.05 fill=f
  B : vspic+aspic-1 / eng bas k2 hits / bass=tstac:0,4 pad=trem dyn=1.05>1.2 fill=f swell=dread rit=.4 hold=4
  C : ~maids+~low_rec / cl gl / pad=trem+hum tempo=.62 dyn=.45>.65 rit=.2
  i : - / eng far / pad=trem+choir dyn=.5>1.05 swell=thunder
  A : ~men-1+~cello-1+~bone-1 / eng bas vi k2 hits / bass=tuba pad=low with=E@~violins+~women dyn=1.1>1.35 fill=f rit=.5
  z : - / far cl / drone=ground:c2 dyn=.6>.35 tempo=.7''', end='tamtam: war: sub: tuba:c2 bone:g2,c3 cello:c2 ground:c2 men:c3,g3 women:c4,g4 toll:c5', roll=.03)

piece('blackspire-27', 'Something Climbs the Outside Wall', 'hand over hand and in time; the guards sing louder, so as not to hear it is singing with them',
  film=True, speed=.118, size=16, beat=4, key='E phrygian', hall=(2.8, .8), orn=0, sway=.01, slow=1.4, air=3.,
  A='e4:8 f4:4 e4:4 | g4:12 d4:4 | e4:8 d4:8 | e4:16 | a4:8 g4:4 a4:4 | b4:12 a4:4 | g4:8 f4:8 | e4:16',
  B='e5:2 b4:2 e5 f5 g5:2 f5:2 e5:2 d5:2 b4:2 | c5:2 g4:2 c5 d5 e5:2 d5:2 c5:2 b4:2 g4:2 | a4:2 c5:2 e5:4 d5 c5 b4:2 a4:4 | b4:6 a4:2 g4:4 b4:4 | c5:2 e5:2 a5:4 g5 f5 e5:2 c5:4 | f5:4 a5:4 g5:2 f5:2 c5:4 | d5:4 f5:4 e5:4 d5:4 | e5:12 -:4',
  C='b4:12 c5:4 | b4:16 | a4:12 b4:4 | g4:16 | c5:8 b4:8 | a4:8 c5:8 | b4:16 | b4:16',
  E='b4:16 | b4:16 | c5:8 b4:8 | b4:16 | c5:16 | e5:16 | e5:8 c5:8 | b4:16',
  H='g4:16 | e4:16 | e4:16 | g4:16 | e4:16 | f4:16 | f4:16 | g4:16',
  i='E5 E5 F E5', a='Em Em C/G Em Am Em C/F Em', b='Em C Am Em Am F Dm Em', c='Em Em Am Em C/Em Am E E', z='Em F E5 E5',
  eng='arp cspic 40-59 r1 | 0:0 2:0 3:1 4:0 6:0 7:2 8:0 10:0 11:1 12:0 14:2 15:1 | 0:0 2:0 3:1 4:0 6:2 7:1 8:0 10:0 11:2 12:3 14:2 15:1', bas='arp bspic 28-45 r1 | 0:0 3:0 6:0 8:0 11:0 14:1', vi='arp vspic 59-79 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2 8:0 9:1 10:2 11:1 12:4 13:3 14:2 15:1', gl='arp bowed 64-84 r9 | 0:2 | 8:1', bl='arp toll 64-76 r9 | 0:0 | - | - | -',
  far='kit war 0:.45 3:.3 ; clack 8:.2 | clack 6:.2 14:.25', k='kit war 0:1 6:.5 8:.7 ; clack 4:.4 12:.5 ; tenors 14:.35 15:.4 | war 0:1 3:.5 8:.7 11:.5 ; clack 4:.4 12:.5 14:.3',
  k2='kit war 0:1 3:.6 6:.6 8:.9 14:.6 ; sub 0:.6 ; tenors 2:.35 4:.55 7:.4 10:.4 12:.6 15:.5 ; clack 4:.5 12:.6 ; anvil 12:.25 | war 0:1 3:.6 8:.9 11:.7 ; sub 0:.6 ; tenors 2:.35 4:.55 6:.4 12:.6 13:.5 14:.6 15:.7 ; clack 4:.5 12:.6 ; anvil 4:.2 12:.25',
  f='kit war 0:1 4:.8 8:1 12:1 ; tenors 0:.5 2:.5 4:.6 6:.6 8:.7 9:.6 10:.8 11:.7 12:.9 13:.8 14:1 15:1',
  form='''
  i : - / gl far / drone=ground:e2 dyn=.4>.55 swell=dread
  i : - / bas far / drone=ground:e2 dyn=.55>.8 fill=f
  A : ~monks-1 / bas k / dyn=.75>.85
  A : ~men-1 / bas eng k / with=H@~cello-1 dyn=.85>1 fill=f
  B : vspic+aspic-1 / bas eng k / pad=low dyn=.95>1.05
  B : ~violins+aspic-1 / bas eng k2 / bass=bass:0,8 with=H@~viola-1 pad=low dyn=1.05>1.15 fill=f rit=.35 hold=8
  C : ~maids / bl gl / pad=hum tempo=.6 dyn=.45>.6
  C : ~maids+~cello-1 / bl far / pad=dark tempo=.66 dyn=.6>.8 swell=thunder rit=.25
  A : ~men-1+~cello-1 / bas eng k2 / with=E@~women dyn=1>1.15 fill=f
  B : ~violins+vspic / bas eng vi k2 / bass=bass:0,8 with=H@~men-1 pad=low dyn=1.15>1.25 fill=f
  A+2 : ~men-1+~cello-1 / bas eng vi k2 / bass=bspic:0,8 pad=low with=E@~women+~violins dyn=1.25>1.4 fill=f rit=.5
  z+2 : - / far gl / drone=ground:f#2 dyn=.55>.3''', end='tamtam: war: sub: ground:f#1 men:f#3,c#4 women:a4,c#5 cello:f#2', roll=.02)

piece('blackspire-28', 'Toccata for a Tower with No Stairs', 'the organ is at the top and so is whoever plays it; no one has worked out how either of them got there',
  film=True, speed=.155, size=8, beat=2, key='D harm', hall=(4., 1.), orn=0, sway=.01, slow=1.7, air=3.,
  A='a5 g5 a5:6 | g5 f5 e5 d5 c#5:2 d5:2 | a4 g4 a4:6 | e4 f4 c#4:2 d4:4 | d5:3 e5 f5:2 g5:2 | a5:4 f5:4 | g5:2 e5:2 c#5:2 e5:2 | d5:8',
  B='d5 a4 f5 a4 e5 a4 d5 a4 | c#5 a4 e5 a4 d5 a4 c#5 a4 | bb4 g4 d5 g4 c5 g4 bb4 g4 | a4 e4 c#5 e4 bb4 e4 a4 e4 | f5 d5 a5 d5 g5 d5 f5 d5 | e5 bb4 g5 bb4 f5 bb4 e5 bb4 | f5 d5 a4 d5 e5 c#5 a4 c#5 | d5:4 -:4',
  C='d5:8 | c5:8 | bb4:8 | a4:8 | f5:8 | g5:6 f5:2 | e5:8 | d5:8',
  E='f4:8 | f4:4 e4:4 | d4:8 | e4:8 | a4:8 | bb4:8 | a4:8 | f4:8',
  i='D5 Bb Gm A', a='Dm Gm/A Dm A/Dm Dm Dm A Dm', b='Dm A Gm A Dm Edim Dm/A Dm', c='Dm F Gm A Dm Gm A Dm', z='Dm Bb A D',
  orp='arp pipes 57-77 r1 | 0:0 1:1 2:2 3:1 4:3 5:1 6:2 7:1', ped='arp pedal 33-45 r3 | 0:0 4:0 | 0:0 4:1', bas='arp bspic 28-43 r1 | 0:0 2:0 4:0 6:1', low='arp cspic 43-60 r1 | 0:0 1:1 2:2 3:1 4:0 5:1 6:2 7:1', mid='arp aspic 55-73 r1 | 0:0 1:2 2:1 3:3 4:2 5:1 6:3 7:2', bl='arp toll 50-62 r9 | 0:0 | - | - | -',
  far='kit sub 0:.5 | -', k='kit war 0:.9 4:.6 ; sub 0:.6 ; clack 2:.3 6:.35 | war 0:.9 3:.4 4:.6 ; clack 2:.3 6:.35 ; tenors 7:.35', k2='kit war 0:1 3:.5 4:.8 6:.5 ; sub 0:.8 ; tenors 1:.4 2:.5 5:.5 7:.6 ; clack 2:.4 6:.45 | war 0:1 2:.45 4:.8 7:.6 ; sub 0:.8 ; tenors 1:.4 3:.55 5:.55 6:.6 ; clack 2:.4 6:.45', f='kit war 0:1 2:.8 4:.95 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.85 6:.9 7:1 ; sub 0:.8',
  form='''
  A : pipes / bl / wind drone=pedal:d2 dyn=.8>.9 tempo=.72
  B : pipes / ped / dyn=.8>.9
  B : pipes / ped k bas / dyn=.9>1 fill=f
  C : ~men-1 / orp k bas / dyn=.95>1.05 fill=f
  C : ~women / orp k2 bas low / pad=low with=E@~men-1 dyn=1.05>1.2 fill=f rit=.35 hold=5
  A : ~cello-1 / bl far / wind pad=hum tempo=.62 dyn=.45>.6
  i : - / k low / dyn=.6>1.05 swell=thunder fill=f
  B : aspic+vspic / k2 bas low / dyn=1.05>1.15 fill=f
  A : ~violins+pipes / k2 bas low mid / pad=low dyn=1.1>1.2 fill=f
  C : ~women+~violins / orp k2 bas low mid / pad=low+organ with=E@~men-1+~cello-1 dyn=1.2>1.35 fill=f
  C+2 : ~women+~violins / orp k2 bas low mid / pad=low+organ with=E@~men-1+~cello-1 dyn=1.3>1.45 fill=f rit=.55 hold=4
  z+2 : - / bl far / pad=organ dyn=.8>.5 tempo=.7''', end='pedal:e2 pipes:e3,b3,e4,g#4,b4 men:e3,b3 women:g#4,b4 tamtam:', roll=.01)

piece('blackspire-29', 'The Countess Dines Alone, as Always', 'forty chairs, one candle, a quartet that has not aged; she claps after every movement, slowly, and they do not dare to stop',
  film=True, speed=.21, size=6, beat=2, key='C# harm', hall=(2.8, .95), orn=.1, sway=.05, slow=1.7, air=1.5,
  A='g#4:4 c#5:2 | e5:4 d#5:2 | c#5:2 b#4:2 a4:2 | g#4:6 | f#4:4 a4:2 | c#5:4 b4:2 | a4:2 g#4:2 f#4:2 | g#4:6 | g#4:4 c#5:2 | e5:4 f#5:2 | g#5:2 f#5:2 e5:2 | f#5:6 | e5:4 c#5:2 | d#5:4 b#4:2 | a4:2 g#4:2 b#4:2 | c#5:6',
  B='g#5:4 e5:2 | f#5:4 c#5:2 | e5:4 d#5:2 | c#5:6 | a4:2 c#5:2 e5:2 | g#4:2 c#5:2 e5:2 | f#4:2 a4:2 d#5:2 | b#4:6 | g#5:4 a5:2 | f#5:4 d#5:2 | e5:4 g#5:2 | a5:6 | g#5:2 e5:2 c#5:2 | f#5:2 d#5:2 b#4:2 | c#5:2 d#5:2 b#4:2 | c#5:6',
  E='e4:6 | g#4:6 | a4:6 | e4:6 | c#4:6 | f#4:6 | f#4:6 | d#4:6 | e4:6 | g#4:6 | c#5:6 | a4:6 | g#4:6 | f#4:6 | d#4:6 | e4:6',
  i='C#m A F#m G#', a='C#m C#m A C#m F#m F#m F#m G# C#m C#m C#m F#m C#m G# G# C#m', b='C#m F#m G# C#m A C#m D#dim G# C#m D#dim C#m A C#m G# G# C#m', z='C#m A C#m C#m',
  oom='arp cello 37-52 r3 | 0:0', pah='stab vpizz:62-74 apizz:55-66 | 2:.65 4:.55', hc='arp harpsi 56-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:0 2:2 3:1 4:3', bas='arp bspic 28-43 r1 | 0:0 3:0 4:1', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', orp='arp pipes 56-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', bl='arp toll 57-69 r9 | 0:0 | - | - | -',
  tick='kit clack 0:.1 | -', k='kit frame 0:.6 ; tap 2:.25 4:.22 | frame 0:.6 ; tap 2:.25 4:.22 5:.18', k2='kit war 0:1 3:.35 ; sub 0:.65 ; tenors 2:.4 4:.45 ; clack 2:.25 4:.25 | war 0:1 4:.45 ; sub 0:.65 ; tenors 2:.4 3:.4 4:.45 5:.55 ; clack 2:.25', f='kit war 0:1 2:.8 4:1 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / bl tick hc / wind dyn=.4>.55
  A : ~viola / oom pah / dyn=.65>.8
  A : fiddle / oom pah hc / dyn=.8>.9
  B : ~violins-1 / oom pah hc k / pad=soft dyn=.9>1.05 fill=f rit=.3 hold=3
  A : harpsi / tick bl / wind pad=glass dyn=.5>.65 tempo=.85 swell=scrape
  B : ~women+~violins / k2 bas mid pah / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f tempo=1.08
  A : ~violins+~cello-1 / k2 bas mid orp pah / pad=low+organ with=E@~women dyn=1.2>1.35 fill=f tempo=1.08 rit=.5 hold=5
  z : fiddle-1 / tick hc / wind dyn=.45>.3 tempo=.75''', end='harpsi:c#3,g#3,c#4,e4 cello:c#2 toll:c#4', roll=.1)
