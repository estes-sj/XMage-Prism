"""The sanctum: clockwork, bells, piano, rubbed glass, harpsichord; patterns that a clever person left running."""
from studio import piece

piece('sanctum-4', 'The Homunculus Learns Scales', 'up is easy; down, he keeps finding extra steps',
  speed=.2, size=8, beat=2, key='C major', hall=(1.3, 1.05), orn=.1, sway=.02,
  A='c5 d5 e5 f5 g5 a5 b5 g5 | a5 g5 f5 e5 d5:2 b4:2 | e5 f5 g5 a5 b5 c6 d6 b5 | c6 b5 a5 g5 e5:4 | f5 g5 a5 b5 c6:2 a5:2 | g5 f5 e5 d5 c5:2 e5:2 | d5 e5 f#5 g5 a5 c6 b5 a5 | g5:6 -:2',
  B='e5:2 c5 e5 g5:4 | f5:2 d5 f5 a5:4 | g5:2 e5 g5 c6:3 b5 | a5 g5 f5 d5 g5:4 | e5:2 c5 e5 a5:2 g5:2 | f5:2 a5 g5 f5:2 e5:2 | d5 f5 e5 d5 b4:2 d5:2 | c5:6 -:2',
  a='C G C Am F C D G', b='C Dm C G Am F G C', i='C G C G',
  mz='arp piano 48-71 r1 | 0:0 2:2 4:1 6:3 | 0:0 1:2 2:3 4:2 6:1', tk='arp marimba 60-79 r1 | 1:1 3:2 5:3 7:2 | 1:2 3:3 5:1 7:3', cl='arp gstac 36-55 r1 | 0:0 4:1 | 0:0 3:2 4:1 7:0', gk='arp glock 84-103 r1.5 | - | 6:2 7:3 | - | 5:1', vp='arp vpizz 60-79 r1 | 2:1 6:2 | 2:2 5:1 6:3',
  k='kit block 0:.4 2:.25 4:.35 6:.25 ; triangle 0:.2', k2='kit cajon 0:.8 4:.5 ; slap 2:.4 6:.5 ; block 0:.35 1:.2 3:.25 5:.3 ; shake 0:.4 2:.4 4:.4 6:.5',
  form='''
  A : piano / k / dyn=.7
  A : glock+piano / mz k / 
  B : kstac / mz cl tk k / bass
  A : fstac+xylo-1 / mz cl k2 / bass=bass:0,4
  B : clarinet+vpizz / mz tk cl k2 / bass=bass:0,4 pad=soft
  A : gstac-1>ostac>glock>piano / vp k / 
  B : ~cello-1 / tk gk / pad=high dyn=.8
  A+5 : violins-1 / mz cl vp k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  B+5 : flute+oboe / mz tk gk cl k2 / walk pad=soft
  A : violins+fstac / mz tk cl vp k2 / bass=bass:0,4 pad=low ans=horn:52-64
  B : piano+glock / mz k / bass
  A : piano / k / dyn=.6''', end='piano', roll=.04)

piece('sanctum-5', 'A Map of Places That Moved', 'the ink walks at night; by day it stands where it stopped and looks innocent',
  speed=.33, size=10, beat=2, key='B phrygian', cut=2, hall=(2.3, .95), sway=.05, orn=.05,
  A='f#5:4 e5:2 d5:4 | c5:4 d5:2 b4:4 | d5:4 e5:2 g5:4 | f#5:8 -:2 | a5:4 g5:2 e5:4 | c5:4 e5:2 g5:4 | f#5:2 e5:2 d5:2 c5:4 | b4:8 -:2',
  B='g4:4 b4:2 d5:4 | e5:4 d5:2 a4:4 | c5:4 e5:2 g5:4 | d5:8 -:2 | f#5:4 d5:2 b4:4 | g5:4 e5:2 c5:4 | a4:2 c5:2 e5:2 g5:4 | f#5:8 -:2',
  a='Bm Am/Bm G/Em Bm Am C D/Am Bm', b='G Am C G Bm C Am/Em D', i='Bm C Bm Am',
  bw='arp glass 72-86 r7 | 0:1 | 4:2', pn='arp piano 47-79 r5 | 0:0 2:2 4:4 6:3 | 0:0 1:2 4:3 7:4', hp='arp concert 47-90 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 8:5 | 0:0 2:3 4:5 6:4 8:6', gk='arp glock 83-102 r4 | 8:2 | - | 6:1 | -', lo='arp pizz 35-55 r3 | 0:0 6:1',
  k='kit triangle 0:.2 ; frame 0:.4 6:.25', k2='kit frame 0:.6 6:.4 ; tap 4:.3 8:.35 ; cabasa 0:.3 2:.3 4:.4 6:.3 8:.4',
  form='''
  i : - / bw pn / dyn=.5
  A : ~clarinet / pn lo k / 
  A : ~viola+clarinet / pn hp lo k / 
  B : ~warm / hp gk lo k2 / pad=soft ans=cello:47-59
  A : ~piano / bw / pad=trem dyn=.75
  B : ~violins / hp pn lo k2 / pad=low bass ans=horn:52-64 swell
  A : ~oboe+cello-1 / pn hp gk lo k2 / pad=soft
  i : - / bw pn / dyn=.45''', end='piano', roll=.15)

piece('sanctum-6', 'The Wrong Potion Is Also Interesting', 'it fizzes; the assistant now speaks fluent goose',
  speed=.165, size=7, beat=2, key='F# mixo', lilt=(0, .06), hall=(1.2, 1.05), orn=.2, tail=5,
  A='c#5:2 f#5:2 e5 d#5 c#5 | b4:2 d#5:2 f#5:3 | a#4:2 c#5:2 e5 g#5 f#5 | e5:2 c#5:2 a4:3 | c#5:2 f#5:2 a#5 g#5 f#5 | g#5:2 e5:2 b4:3 | d#5 e5 f#5 g#5 f#5 d#5 b4 | c#5:4 -:3',
  B='f#5:3 g#5 a#5:3 | b5:2 a#5 g#5 e5:3 | f#5:3 e5 c#5:3 | d#5:2 e5 f#5 b4:3 | e5:3 f#5 g#5:3 | a5:2 g#5 f#5 c#5:3 | d#5 f#5 b5 a5 g#5 f#5 d#5 | f#5:4 -:3',
  a='F# B F#7 A F# E B F#', b='F# E F# B E F#m B F#', i='F# E F# E',
  bb='arp kstac 54-70 r1 | 0:0 1:2 2:1 4:2 5:3 6:1 | 1:1 2:2 3:3 5:1 6:2', fz='arp xylo 76-97 r1 | - | 4:3 5:2 6:1 | - | 0:1 1:2 2:3', mr='arp marimba 47-68 r1 | 0:0 2:1 4:2 | 0:0 2:2 4:1 6:3', pz='arp vpizz 62-81 r1 | 2:1 5:2 | 1:2 4:3 6:1', gs='arp gstac 42-58 r1 | 0:0 4:1 | 0:0 2:1 4:2 6:0',
  k='kit block 0:.35 4:.3 ; tap 2:.4 5:.4 ; shake 0:.4 2:.3 4:.4 6:.3', k2='kit cajon 0:.9 4:.6 ; slap 2:.5 6:.6 ; block 1:.3 3:.3 5:.35 ; tamb 2:.3 4:.5 ; shake 0:.4 2:.4 4:.5 6:.4', f='kit slap 0:.6 1:.6 3:.7 5:.8 6:.9 ; cajon 0:1 2:.6 4:.9 ; triangle 6:.4',
  form='''
  i : - / bb k / dyn=.6
  A : gstac / bb k / orn=0
  A : clarinet+gstac / bb mr k / bass fill=f orn=.1
  B : flute / mr pz k2 / bass=bass:0,4
  A : fstac>gstac-1>xylo>pluck / mr k / orn=0
  B : fiddle / mr gs pz k2 / bass=bass:0,4 pad=soft fill=f
  A : ~low_rec / fz / pad=glass dyn=.7 wind
  B : ~cello-1 / bb / pad=high dyn=.8 swell
  A : tin / mr gs bb k2 / bass=bass:0,4
  B : oboe+flute / mr pz gs k2 / walk pad=soft fill=f
  A+2 : violins+kstac / mr gs pz fz k2 / bass=bass:0,4 pad=low
  B+2 : violins+flute / mr gs bb pz k2 / bass=bass:0,4 pad=low 2nd=clarinet fill=f
  A+2 : fiddle+clarinet-1+xylo / mr gs bb pz k2 / bass=bass:0,4 pad=soft
  A : gstac / bb k / orn=0 dyn=.6''', end='marimba', roll=.02)

piece('sanctum-7', 'Nine Candles, Eight Shadows', 'he counts them again and asks the ninth, politely, to come in',
  speed=.37, size=6, beat=2, key='Eb minor', hall=(2.5, .85), sway=.08, orn=0., air=1.,
  A='bb4:4 gb4:2 | ab4:3 bb4 eb4:2 | gb4:4 db5:2 | bb4:6 | cb5:4 eb5:2 | db5:3 bb4 gb4:2 | ab4:2 cb5:2 f4:2 | bb4:6'.replace('cb5', 'b4'),
  B='eb5:4 gb5:2 | f5:3 eb5 db5:2 | b4:4 eb5:2 | db5:6 | ab4:4 b4:2 | bb4:3 db5 gb5:2 | f5:2 eb5:2 d5:2 | f5:6',
  a='Ebm Abm/Abm/Ebm Gb Ebm B Gb Abm/Abm/Bb Bb', b='Ebm Db B Gb Abm Gb Bb Bb', i='Ebm B Abm Bb',
  hp='arp harpsi 46-75 r4 | 0:0 1:2 3:3 | 0:0 2:2 3:4 5:3', bl='arp chime 66-87 r6 | 0:2 | - | 3:1 | -', vb='arp vibes 58-82 r6 | 0:0 3:3 | 2:2', pn='arp piano 39-70 r5 | 0:0 2:2 4:3 | 0:0 1:2 3:3', gl='arp bowed 64-82 r7 | 0:1 | -',
  k='kit boom 0:.35 | -', k2='kit frame 0:.5 4:.3 ; triangle 2:.12 ; boom 0:.3',
  form='''
  i : - / hp / dyn=.5
  A : ~cello-1 / hp / pad=dark dyn=.8
  A : ~viola / hp bl k / pad=soft
  B : ~oboe / pn vb k / pad=trem bass
  A : ~clarinet-1 / gl bl / pad=organ dyn=.75
  B : ~violins / pn hp k2 / pad=low bass=bass:0,4 ans=mute:51-63 swell
  A : ~violins+cello-1 / hp vb bl k2 / pad=organ bass=bass:0,4
  B : ~warm / pn gl / pad=soft dyn=.75
  i : - / hp bl / dyn=.45''', end='harpsi', roll=.14)

piece('sanctum-8', 'Perpetual, Except Tuesdays', 'the machine that needs nothing at all, provided somebody turns the small wheel',
  speed=.17, size=12, beat=3, key='A minor', cut=2, hall=(1.5, 1.), orn=0., sway=.02,
  A='e5:3 a5:3 g5:3 e5:3 | f5:3 d5:3 a4:6 | g5:3 e5:3 c5:3 g4:3 | a4:6 b4:6 | c5:3 e5:3 a5:3 c6:3 | b5:3 g5:3 d5:6 | f5:3 e5:3 d5:3 g#4:3 | a4:9 -:3',
  B='c5:6 e5:6 | d5:6 g5:6 | e5:6 c6:6 | b5:12 | a5:6 f5:6 | g5:6 e5:6 | d5:6 b4:6 | e5:12',
  a='Am Dm C F/G Am G Dm/E7 Am', b='Am G C G F C G/E E', i='Am Dm C E',
  ma='arp french 45-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:0 7:2 8:3 9:4 10:3 11:2 | 0:0 1:2 2:4 3:3 4:2 5:1 6:0 7:1 8:3 9:4 10:2 11:1', mb='arp vspic 60-79 r1 | 0:0 1:1 2:2 3:1 4:2 5:3 6:0 7:1 8:2 9:3 10:2 11:1', mc='arp marimba 45-66 r1 | 0:0 3:1 5:2 6:0 9:2 11:1 | 0:0 2:1 3:2 6:0 8:1 9:3', md='arp glock 81-100 r2 | 0:2 | 6:1 | 3:3 | 9:2', ms='arp cspic 40-59 r1 | 0:0 3:0 6:1 9:0 | 0:0 3:1 6:0 8:0 9:2',
  k='kit block 0:.35 3:.2 6:.3 9:.2', k2='kit cajon 0:.9 6:.6 ; slap 3:.45 9:.55 11:.3 ; block 1:.2 4:.25 7:.2 10:.25 ; shake 0:.4 3:.4 6:.4 9:.45 ; triangle 0:.2',
  form='''
  i : - / ma / dyn=.6
  A : clarinet / ma k / bass
  A : clarinet+glock / ma mc k / bass
  B : ~violins / ma mc k2 / bass=bass:0,6 pad=soft
  A : pluck>fstac>kstac>gstac-1 / mc md k / 
  B : ~cello-1 / mb md k / bass pad=glass dyn=.85
  A : oboe+flute / mb ms mc k2 / bass=bass:0,6 pad=soft
  B : ~violins+horn-1 / ma mb ms k2 / bass=bass:0,6 pad=low ans=clarinet:60-72 swell
  A : violins+flute / ma mc ms md k2 / bass=bass:0,6 pad=low
  A : clarinet / ma k / dyn=.65
  i : - / ma / dyn=.5''', end='french', roll=.05)

piece('sanctum-9', 'Conversation with a Skull', 'he says little, but he was there',
  speed=.28, size=8, beat=2, key='G minor', lilt=(0, .16), hall=(1.5, .85), orn=.2, sway=.03, air=1.,
  A='g4:3 bb4 d5:2 c5 bb4 | a4:3 c5 f4:4 | g4:3 bb4 eb5:2 d5 c5 | d5:6 -:2 | f5:3 d5 bb4:2 d5:2 | eb5:3 c5 g4:4 | a4:2 bb4 c5 d5 c5 a4 f#4 | g4:6 -:2',
  B='-:2 d5 d5 eb5:2 d5:2 | -:2 c5 c5 d5:4 | -:2 bb4 bb4 c5:2 bb4:2 | a4:6 -:2 | -:2 g5 g5 f5:2 d5:2 | -:2 eb5 eb5 c5:4 | -:2 bb4 a4 g4:2 c#5:2 | d5:6 -:2',
  a='Gm F Eb Bb Bb Cm F/D Gm', b='Cm F/Bb Gm F Bb Cm A7 D', i='Gm F Eb D',
  bk='arp bassoon 38-55 r1 | 6:0 7:1 | 0:0', xy='arp xylo 67-88 r1 | 3:2 5:1 6:2 | - | 2:3 3:2 5:1 | 7:2', pn='hand piano | 0b 2s.6 3s.5 6s.7', pz='arp apizz 52-68 r1.5 | 2:1 5:2 | 3:1 6:3', gs='arp gstac 41-55 r1 | 0:0 3:1 | 0:0 4:2 7:1',
  k='kit block 2:.4 6:.45 7:.25 ; shake 0:.3 2:.4 3:.3 4:.3 6:.4 7:.3', k2='kit cajon 0:.8 3:.4 5:.4 ; slap 2:.45 6:.55 ; block 3:.3 7:.35 ; shake 0:.4 1:.2 2:.5 3:.3 4:.4 5:.2 6:.5 7:.3',
  form='''
  i : - / xy k / walk dyn=.6
  A : ~clarinet-1 / pn k / walk
  B : tin / pn bk k / walk
  A : ~viola / pn xy k2 / walk
  B : bassoon-1>oboe / pn pz k2 / walk pad=soft every=4
  A : pluck>xylo>gstac-1>glock / k / walk orn=0
  B : ~violins / pn pz k2 / walk pad=soft ans=cello:46-58
  A : clarinet+tin / pn xy pz gs k2 / walk pad=soft
  A : ~cello-1 / xy k / pad=dark dyn=.7''', end='xylo', roll=.08)
