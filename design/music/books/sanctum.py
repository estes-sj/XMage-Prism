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
  A='eb5:3 d5 eb5:2 | b4:2 ab4:2 gb4:2 | bb4:3 ab4 gb4:2 | eb4:6 | gb4:2 b4:2 eb5:2 | db5:2 bb4:4 | ab4:2 b4:2 d5:2 | f5:6',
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

piece('sanctum-10', 'The Apprentice Cannot Stop It', 'one bucket was enough, two were handy; now there are more buckets than stairs',
  speed=.19, size=9, beat=3, key='F minor', cut=3, hall=(1.5, .95), orn=.05,
  G='f3 - c4 f3 - ab3 c4 bb3 ab3 | g3 - c4 g3 - bb3 c4 bb3 g3 | f3 - c4 f3 - ab3 db4 c4 bb3 | c4:3 e4:3 g4:3',
  A='f4 g4 ab4 c5:3 ab4:3 | bb4 c5 db5 e5:3 c5:3 | f5 e5 f5 ab5:3 f5:3 | g5 f5 e5 c5:3 -:3 | db5 c5 db5 f5:3 db5:3 | c5 b4 c5 f5:3 ab4:3 | g4 ab4 bb4 db5 bb4 g4 e4 g4 bb4 | f4:6 -:3',
  B='ab5:3 g5 f5 eb5 f5:3 | g5:3 f5 e5 db5 c5:3 | f5:3 eb5 db5 c5 db5:3 | c5:6 e5:3 | f5:3 ab5 g5 f5 db5:3 | eb5:3 db5 c5 bb4 ab4:3 | g4 bb4 db5 e5 g5 bb5 g5 e5 c5 | f5:6 -:3',
  g='Fm C Fm/Fm/Bbm C', a='Fm C Fm C Bbm Fm C Fm', b='Fm C Bbm C Bbm/Bbm/Db Ab/Ab/Fm C Fm', i='Fm C Fm C',
  st='arp gstac 41-57 r1 | 0:0 3:1 6:2', cs='arp cspic 41-58 r1 | 0:0 1:0 2:1 3:0 5:2 6:0 7:1 8:0', pz='arp vpizz 60-79 r1 | 1:1 2:2 4:1 5:3 7:2 8:1', hs='arp french 50-79 r1.5 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:4 8:3', br='stab bstac:45-57 hstac:53-64 | 0:.7 3:.5 6:.6', xy='arp xylo 73-94 r1 | - | 6:2 7:3 8:4',
  k='kit tap 0:.3 3:.25 6:.3', k2='kit frame 0:.7 3:.4 6:.5 ; tap 2:.3 5:.35 8:.4 ; tamb 3:.3 6:.35', k3='kit mallet 0:.5 6:.35 ; frame 0:.8 3:.6 6:.6 ; rope 0:.35 2:.25 3:.35 5:.25 6:.4 7:.25 8:.35 ; tamb 3:.4 6:.45 8:.3', f='kit rope 0:.4 1:.3 2:.4 3:.5 4:.4 5:.5 6:.6 7:.6 8:.7 ; mallet 0:.6 6:.7',
  form='''
  G : gstac / k / dyn=.6
  G : gstac+bassoon / st k / dyn=.7
  A : clarinet / st k / 
  A : bassoon-1+clarinet / st pz k2 / fill=f
  B : fiddle / cs pz k2 / bass=bass:0,6
  A : oboe+flute / hs st k2 / bass=bass:0,6 fill=f
  G : tuba / pz / dyn=.65 pad=dark
  B : violins / cs hs k3 / bass=bass:0,6 pad=soft
  A : horn+trumpet-1 / cs st br k3 / bass=bass:0,6 pad=soft fill=f
  B+2 : violins+flute / cs hs xy k3 / bass=bass:0,6 pad=low
  A+2 : violins+trumpet-1+bassoon-1 / cs hs br xy k3 / bass=bass:0,6 pad=low 2nd=clarinet fill=f
  A+2 : violins+horn / cs br pz k3 / bass=bass:0,6 pad=brass fill=f
  G : gstac / k / dyn=.55''', end='pizz', roll=.02)

piece('sanctum-11', 'Salt Circle, Tea Inside', 'the ritual allows for refreshments; the summoned party prefers lemon',
  speed=.3, size=8, beat=2, key='G lydian', lilt=(0, .05), hall=(1.9, .95), orn=.2, sway=.05,
  A='d5:3 b4 g4:2 c#5:2 | b4:3 a4 g4:4 | a4:2 c#5:2 e5:2 g5:2 | f#5:8 | e5:3 d5 b4:2 g4:2 | c#5:3 e5 a4:4 | b4:2 d5:2 c5:2 a4:2 | g4:8',
  B='b5:3 a5 f#5:2 d5:2 | e5:3 f#5 g5:4 | a5:3 g5 e5:2 c#5:2 | d5:8 | g5:3 f#5 d5:2 b4:2 | c#5:3 d5 e5:4 | f#5:2 a5:2 g5:2 c#5:2 | d5:8',
  a='G G/Em A Bm Em A G/D G', b='Bm Em A D G A Bm/A D', i='G A Em A',
  cl='arp vibes 59-84 r5 | 0:0 3:2 6:1 | 1:1 4:3', pl='arp zither 55-79 r3 | 0:0 2:2 3:3 5:1 6:4 | 0:0 1:1 3:3 4:2 7:4', kl='arp kalimba 62-83 r3 | - | 2:2 3:3 6:1 | 0:1 | 5:3 7:2', pz='arp pizz 36-55 r2 | 0:0 4:1 | 0:0 3:2 6:1', hp='arp harp 47-83 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3', gb='arp glass 70-86 r6 | 0:1 | - | - | -',
  k='kit triangle 0:.15 ; slit 3:.2 6:.2', k2='kit tumba 0:.6 3:.3 6:.35 ; conga 4:.35 ; triangle 0:.12 ; cabasa 0:.2 1:.15 2:.2 3:.15 4:.25 5:.15 6:.2 7:.2 ; slit 6:.25',
  form='''
  i : - / cl gb / dyn=.55
  A : bassoon-1 / pl pz / 
  A : clarinet / pl pz k / 
  B : flute / hp kl pz k2 / bass pad=soft
  A : pluck>kalimba>vibes>psaltery / pz k / orn=0 pad=glass
  B : ~viola+clarinet-1 / pl cl k2 / pad=high bass
  A : ~cello / hp gb / pad=trem dyn=.75
  B : ~violins / hp pl kl k2 / pad=low bass=bass:0,6 ans=horn:52-64 swell
  A : oboe+bassoon-1 / pl kl pz k2 / pad=soft bass
  A : clarinet / cl / pad=glass dyn=.6''', end='vibes', roll=.12)

piece('sanctum-12', 'The Mirror Practices Being You', 'it is getting quite good; the left hand still gives it away',
  speed=.32, size=6, beat=2, key='C# minor', hall=(2.2, .9), sway=.06, orn=.1, air=1.,
  A='g#4:2 c#5:2 e5:2 | d#5:3 c#5 b4:2 | a4:2 c#5:2 f#5:2 | e5:6 | g#5:2 e5:2 c#5:2 | b4:3 c#5 d#5:2 | e5:2 c#5:2 b#4:2 | c#5:6',
  M='e4:2 c#4:2 g#3:2 | b3:3 c#4 d#4:2 | c#4:2 a3:2 f#3:2 | g#3:6 | c#4:2 e4:2 g#4:2 | f#4:3 e4 d#4:2 | c#4:2 e4:2 d#4:2 | c#4:6',
  B='c#5:4 g#5:2 | f#5:3 g#5 a5:2 | g#5:4 e5:2 | d#5:6 | e5:4 c#5:2 | a4:3 b4 c#5:2 | b#4:2 d#5:2 f#5:2 | g#5:6',
  a='C#m B F#m C#m C#m B C#m/A/G# C#m', b='C#m F#m C#m G#m A F#m G# C#m', i='C#m A F#m G#',
  ms='arp concert 44-86 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:5 1:4 2:3 3:2 4:1 5:0', vb='arp vibes 61-85 r5 | 0:0 4:2 | 2:2', pn='arp piano 46-71 r4 | 0:0 2:2 4:3 | 0:3 2:2 4:1', pz='arp apizz 54-70 r1.5 | 2:1 4:2 | 1:2 3:1', gl='arp glock 80-99 r3 | - | 5:2 | - | 0:1', lo='arp pizz 36-52 r2 | 0:0',
  k='kit triangle 0:.1', k2='kit frame 0:.45 4:.25 ; tap 2:.2 5:.2 ; triangle 0:.1',
  form='''
  i : - / ms / dyn=.5
  A : ~clarinet / pn lo / 
  A : ~clarinet / pn vb lo / with=M@~bassoon
  B : ~violins / ms pz lo k2 / pad=low bass
  M=a : ~cello / pn gl / pad=high with=A@~flute-1 dyn=.85
  B : ~viola / ms vb k2 / pad=glass bass
  A : ~violins / ms pn pz k2 / pad=soft bass=bass:0,4 with=M@~horn swell
  B : ~oboe+violins / ms vb pz k2 / pad=wide bass=bass:0,4 ans=horn:50-62
  A : ~flute-1 / pn vb / with=M@~low_rec-0 dyn=.7''', end='concert', roll=.14)

piece('sanctum-13', 'Alembic Hornpipe', 'drip, drip, drip, and then all of it at once',
  speed=.165, size=8, beat=2, key='B dorian', lilt=(0, .1), hall=(1.2, 1.), orn=.25,
  A='b4 d5 f#5 b5 a5 f#5 e5 d5 | e5 c#5 a4 c#5 e5:2 c#5:2 | b4 d5 f#5 b5 a5 b5 c#6 a5 | b5 f#5 d5 f#5 b4:4 | g#5 f#5 e5 d5 c#5 e5 a5 g#5 | f#5 d5 b4 d5 f#5:2 e5:2 | e5 c#5 a4 e5 d5 c#5 b4 a4 | b4:2 b4:2 b4:4',
  B='d5:2 f#5 d5 a5:2 f#5 d5 | c#5:2 e5 c#5 a5:2 e5 c#5 | b4:2 d5 f#5 b5:2 a5 f#5 | g#5 b5 g#5 e5 f#5:4 | d5:2 f#5 a5 d6:2 a5 f#5 | c#6 b5 a5 g#5 e5:4 | f#5 a5 g#5 f#5 e5 d5 c#5 a4 | b4:6 -:2',
  a='Bm A Bm Bm E/A Bm A Bm', b='D A Bm E/Bm D A D/A Bm', i='Bm A E Bm',
  dp='arp glock 81-100 r1.5 | 0:1 | 3:2 | 6:0 | 1:2 4:1', bx='arp marimba 52-74 r1 | 0:0 1:2 3:1 4:3 6:2 7:1', gt='hand lute | 0b 2s 3s.5 4f 6s 7s.5', cs='arp cspic 40-55 r1 | 0:0 1:0 2:1 4:0 6:2 7:0', st='stab vspic:64-77 aspic:56-68 | 2:.5 6:.6 | 2:.5 3:.35 6:.6', kl='arp mbira 55-76 r2 | 0:0 3:2 4:1 7:3',
  k='kit slit 0:.4 3:.25 6:.35 ; tap 2:.3 6:.35', k2='kit cajon 0:.8 3:.4 4:.6 ; slap 2:.5 6:.6 ; slit 1:.2 5:.25 7:.3 ; shake 0:.35 1:.2 2:.35 3:.2 4:.35 5:.2 6:.4 7:.3', f='kit slit 0:.4 1:.4 2:.5 3:.5 4:.6 5:.5 6:.6 7:.6 ; cajon 0:.8 4:.8 6:.7',
  form='''
  i : - / dp k / dyn=.6
  A : ostac / kl k / 
  A : clarinet+ostac / gt kl k / bass fill=f
  B : fiddle / gt cs k2 / bass=bass:0,4
  A : xylo-1>pluck>kalimba>glock / dp k / walk orn=0
  B : flute / bx cs k2 / bass=bass:0,4 fill=f
  A : bassoon-1+pluck / gt bx k2 / bass
  B : ~horn-1 / kl dp / pad=soft dyn=.8
  A : fiddle+recorder / gt cs st k2 / bass=bass:0,4 pad=soft fill=f
  B : violins / bx cs st k2 / bass=bass:0,4 pad=low
  A+2 : violins+oboe / gt bx cs st k2 / bass=bass:0,4 pad=low 2nd=clarinet
  B+2 : fiddle+flute+clarinet-1 / gt bx cs st k2 / bass=bass:0,4 pad=low fill=f
  A+2 : ostac / kl dp k / dyn=.7''', end='marimba', roll=.02)

piece('sanctum-14', 'Stars Kept in a Drawer', 'labelled; some have started labelling back',
  speed=.39, size=8, beat=2, key='F# major', hall=(2.8, 1.05), sway=.09, orn=0., air=1.,
  A='a#4:4 c#5:4 | d#5:3 c#5 a#4:4 | g#4:4 b4:2 d#5:2 | c#5:8 | f#5:4 d#5:4 | e#5:3 c#5 g#4:4 | b4:2 a#4:2 g#4:2 d#4:2 | f#4:8',
  B='c#5:4 f#5:4 | g#5:3 f#5 d#5:4 | b4:4 d#5:4 | e#5:8 | a#5:4 f#5:4 | g#5:3 e#5 c#5:4 | d#5:2 b4:2 g#4:2 c#5:2 | a#4:8',
  a='F# D#m G#m F# B C# B/G#m F#', b='F# G#m B C# F# C# G#m/C# F#', i='F# D#m B C#',
  s1='arp glock 78-101 r5 | 0:2 | 5:1 | 2:3 7:0 | -', s2='arp vibes 61-87 r6 | 1:0 4:2 | 0:1 6:3 | 3:2 | 0:0 5:3', s3='arp concert 47-89 r6 | 0:0 1:2 2:4 3:6 5:7 | 0:0 2:3 4:5 6:6', s4='arp glass 71-86 r7 | - | 0:1 | - | 4:2', lo='arp pizz 35-54 r3 | 0:0',
  k='kit triangle 0:.08 | -', k2='kit frame 0:.35 ; shack 0:.2 4:.18 ; triangle 4:.08',
  form='''
  i : - / s2 s4 / dyn=.45
  A : ~psaltery / s2 / pad=glass
  A : ~flute-1 / s3 s1 lo k / pad=soft
  B : ~cello-1 / s3 s2 k2 / pad=high bass
  A : ~warm / s1 s4 / pad=glass dyn=.75
  B : ~violins / s3 s2 lo k2 / pad=low bass ans=clarinet:56-68 swell
  A : ~oboe+cello-1 / s3 s1 k2 / pad=soft bass
  i : - / s2 s1 / dyn=.4''', end='concert', roll=.2)

piece('sanctum-15', 'The Broom Files a Complaint', 'in triplicate, and swept into a neat pile',
  speed=.163, size=8, beat=2, key='G harm', lilt=(0, .05), hall=(1.4, 1.), orn=.1,
  A='d5 bb4 g4 bb4 d5:2 g5:2 | f#5 eb5 d5 c5 d5:4 | eb5 c5 g4 c5 eb5:2 g5:2 | f#5 g5 a5 f#5 d5:4 | g5 f5 eb5 d5 c5:2 eb5:2 | d5 c5 bb4 a4 g4:4 | a4 c5 eb5 c5 f#4 a4 d5 a4 | g4:4 g4:4',
  B='bb4:2 d5 f5 bb5:2 f5:2 | a5 g5 f5 eb5 f5:4 | g5:2 eb5 c5 g4:2 c5:2 | d5 eb5 f5 d5 bb4:4 | c5:2 eb5 g5 c6:2 g5:2 | bb5 a5 g5 d5 bb4:4 | c5 eb5 a5 g5 f#5 eb5 d5 c5 | d5:4 d5:4',
  a='Gm D Cm D Cm Gm Cm/D Gm', b='Bb F Cm Bb Cm Gm Cm/D D', i='Gm Cm D Gm',
  hs='arp harpsi 50-75 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', pz='arp pizz 38-55 r1 | 0:0 4:1 | 0:0 2:1 4:2 6:1', cl='arp glock 79-98 r2 | - | - | - | 4:3 5:2 6:1 7:0', bn='arp gstac 38-56 r1 | 0:0 3:1 6:2', vb='arp vibes 55-77 r2 | 1:1 4:3 | 2:2 5:1',
  k='kit block 0:.25 1:.12 2:.18 4:.25 6:.2 7:.12 ; shake 2:.15 6:.2', k2='kit tap 0:.35 2:.3 3:.15 4:.35 6:.35 7:.2 ; shake 0:.25 1:.15 2:.25 3:.15 4:.25 5:.15 6:.3 7:.15 ; frame 0:.5 4:.4 ; block 2:.2 6:.25',
  form='''
  i : - / pz k / dyn=.6
  A : bassoon / pz k / 
  A : clarinet+bassoon / hs pz k / 
  B : violins / hs pz k2 / bass=bass:0,4 pad=soft
  A : piano / k pz / orn=.1 dyn=.9
  B : flute / vb bn k2 / bass=bass:0,4
  A : tuba-1>piccolo>pizz>xylo / k / orn=0 dyn=.85
  B : ~cello-1 / vb hs / bass=bass:0,4 pad=glass dyn=.85
  A : violins / hs bn cl k2 / bass=bass:0,4 pad=soft
  A+2 : violins+clarinet / hs pz cl k2 / bass=bass:0,4 pad=low
  B+2 : violins+flute / hs bn vb k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A+2 : bassoon / pz cl k / dyn=.7''', end='harpsi', roll=.03)

piece('sanctum-16', 'Mercury Will Not Be Told', 'you may ask it to form a circle; it will form a remark',
  speed=.26, size=5, beat=1, key='B lydian', hall=(2.2, .95), sway=.03, orn=0., cut=3,
  A='f#5:3 d#5:2 | c#5:2 b4:3 | g#4:3 b4:2 | c#5:5 | d#5:3 g#5:2 | f#5:2 d#5:3 | f5:3 c#5:2 | d#5:5',
  B='b5:3 a#5:2 | g#5:2 f#5:3 | d#5:3 g#5:2 | f#5:5 | d#5:3 g#5:2 | b5:2 g#5:3 | f#5:3 c#5:2 | f#5:5',
  a='B B G#m C# G#m B C# B', b='B G#m G#m B G#m G#m C# F#', i='B C# G#m F#',
  gl='arp glass 70-87 r4 | 0:1 3:2 | 0:2 | 2:3', vb='arp vibes 54-78 r3 | 0:0 1:2 3:3 | 0:1 2:3 4:4', pn='arp piano 47-78 r2 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:4 4:3', hp='arp harp 47-83 r3 | 0:0 1:2 2:3 3:4 4:5', cl='arp glock 82-99 r2 | - | - | 3:1 4:2 | -', cb='arp cspic 42-58 r1 | 0:0 3:1',
  k='kit triangle 0:.12 3:.1', k2='kit tap 0:.3 3:.25 ; shake 0:.18 1:.1 2:.1 3:.18 4:.1 ; frame 0:.4 3:.25 ; triangle 4:.1',
  form='''
  i : - / vb gl / dyn=.55
  A : ~flute-1 / vb k / 
  A : ~viola / pn gl k / bass
  B : ~clarinet / pn vb k / bass pad=soft
  A : vibes / pn cl k / bass
  B : ~cello / hp gl k2 / bass pad=high
  A : ~oboe / pn cb k2 / bass pad=soft
  B : ~violins / hp vb cb k2 / bass pad=low ans=horn:51-63
  A : harp / gl cl / dyn=.75
  A+2 : ~violins+flute / hp pn cb k2 / bass pad=low
  B+2 : ~violins+horn-1 / hp pn vb k2 / bass pad=wide swell
  A : ~flute-1 / vb gl k / dyn=.65''', end='vibes', roll=.14)

piece('sanctum-17', 'Lecture on a Door to Elsewhere', 'please do not lean on it; the last class is still leaning on it',
  speed=.24, size=6, beat=2, key='A minor', hall=(2.1, .9), sway=.04, orn=.05,
  A='a4:2 e5:2 d5 c5 | b4:2 f5:2 e5:2 | c5:2 a4:2 d5 c5 | b4:6 | g#4:2 b4:2 e5 d5 | c5:2 f5:2 a4:2 | d5:2 c5:2 b4 g#4 | a4:6',
  B='c5:4 e5:2 | f5:4 c5:2 | bb4:4 d5:2 | a4:6 | db5:4 f5:2 | e5:4 b4:2 | c5:2 d5:2 b4:2 | e5:6',
  a='Am E/F/F Am E E F Dm/Dm/E Am', b='Am F Bb Dm Db E Am/Dm/E E', i='Am F Bb E',
  ck='arp harpsi 57-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4', pn='arp piano 45-69 r2.5 | 0:0 2:2 3:3 | 0:0 2:1 4:3', vb='arp bowed 64-80 r6 | 0:1 | -', gl='arp glock 83-98 r3 | - | 5:2 | - | 1:1', hp='arp concert 45-81 r4 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit block 0:.18 2:.1 4:.14', k2='kit tap 0:.3 2:.2 4:.28 5:.13 ; frame 0:.45 3:.2 ; triangle 4:.12 ; block 0:.15 2:.1 4:.14',
  form='''
  i : - / pn k / dyn=.55
  A : clarinet-1 / pn k / 
  A : viola / pn gl k / bass
  B : ~flute-1 / hp vb k / bass pad=soft
  A : piano / ck k / bass dyn=.85
  B : ~cello / hp gl k2 / bass pad=glass
  A : ~horn-1 / ck pn k2 / bass pad=trem
  B : ~violins / hp ck k2 / bass pad=low ans=bassoon:49-61
  A : harpsi>bassoon>kalimba>oboe-1 / k pn / 
  A+3 : violins+clarinet / ck hp k2 / bass pad=soft with=B@~cello-1
  A : clarinet-1 / pn gl / dyn=.65''', end='piano', roll=.1)

piece('sanctum-18', 'The Astronomer Has Dropped a Planet', 'it rolled under the cabinet; there are now tides in the hallway',
  speed=.19, size=9, beat=3, key='E lydian', cut=3, hall=(2., .95), orn=.1,
  A='b4 e5 g#5 f#5:3 d#5:3 | c#5 e5 g#5 f#5:3 e5:3 | a#4 c#5 f#5 e5:3 c#5:3 | b4:6 -:3 | g#5 f#5 e5 b5:3 g#5:3 | f#5 e5 c#5 g#5:3 e5:3 | d#5 e5 f#5 a#5 f#5 d#5 c#5 a#4 b4 | e5:6 -:3',
  B='g#4:3 b4:3 e5:3 | d#5:6 b4:3 | c#5:3 e5:3 a#5:3 | f#5:9 | g#5:3 e5:3 c#5:3 | b4:6 g#4:3 | a#4:3 c#5:3 f#5:3 | e5:9',
  a='E/B/B C#m/F#/C#m F# B/E/E E C#m B/F#/B E', b='E B F# B C#m E F# E', i='E F# C#m B',
  pn='arp piano 40-68 r2.5 | 0:0 3:2 6:3 | 0:0 4:2 6:4', gl='arp glock 83-99 r3 | - | - | - | 6:1 7:2 8:3', hp='arp harp 52-87 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4', bw='arp bowed 64-80 r7 | 0:1 | -',
  k='kit triangle 0:.1 6:.07', k2='kit frame 0:.4 3:.2 6:.3 ; shake 0:.18 1:.09 2:.1 3:.16 4:.09 5:.1 6:.17 7:.09 8:.12 ; triangle 3:.1',
  form='''
  i : - / orb / dyn=.6
  A : flute / orb k / 
  A : ~oboe / orb pn k / 
  B : ~cello / hp gl k / bass=bass:0,6 pad=high
  A : glock-1+pizz / pn bw k / orn=0 bass=bass:0,6
  B : ~horn / orb pn k2 / bass=bass:0,6 pad=soft
  A : ~clarinet / hp gl k2 / bass=bass:0,6 
  B : ~violins / hp orb k2 / bass=bass:0,6 pad=low ans=bassoon:50-62
  A : ~violins+flute / hp pn gl k2 / bass=bass:0,6 pad=soft
  A : flute / orb bw / dyn=.65''', orb='arp vibes 52-76 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:4 8:2', end='vibes', roll=.1)

piece('sanctum-19', 'Notes in the Margin of a Curse', '“surely not THREE frogs?”, in a different hand',
  speed=.215, size=8, beat=2, key='C# minor', lilt=(0, .1), hall=(1.6, .95), orn=.1,
  A='g#4 c#5 e5 d#5 c#5:2 g#4:2 | a4 c#5 f#5 e5 d#5:4 | g#4 c5 d#5 f#5 e5:2 c#5:2 | d#5 e5 d#5 c#5 c5:4 | c#5 e5 g#5 f#5 e5:2 c#5:2 | a4 c#5 e5 a5 g#5:4 | f#5 e5 d#5 c#5 c5 d#5 g#4 c5 | c#5:4 -:4',
  B='e5:3 f#5 g#5:4 | f#5:3 e5 b4:4 | c#5:3 d#5 e5:4 | a4:2 b4:2 g#4:4 | a5:3 g#5 f#5:4 | g#5:3 f#5 e5:4 | d#5:2 f#5:2 e5:2 d#5:2 | g#4:8',
  a='C#m F#m/B G#/C#m G# C#m A F#m/G# C#m', b='E B C#m A/E F#m E G# G#', i='C#m A F#m G#',
  pn='arp piano 37-61 r2 | 0:0 2:1 4:2 6:1 | 0:0 3:1 4:2 7:1', hs='arp harpsi 61-81 r1 | 1:1 3:2 5:3 | 2:3 4:2 7:1', pz='arp vpizz 61-80 r1 | - | 4:1 6:2 | - | 4:3 5:2 6:1', kb='arp kalimba 56-77 r2 | 0:0 1:1 3:2 4:3 6:2 7:1', gl='arp glass 73-88 r6 | 0:1 | - | - | -',
  k='kit block 0:.15 4:.13 ; tap 2:.13 6:.17 7:.1', k2='kit tap 0:.3 2:.25 4:.3 6:.3 7:.15 ; frame 0:.45 3:.18 4:.3 ; shake 1:.1 2:.15 3:.1 5:.1 6:.17 7:.12 ; triangle 2:.08',
  form='''
  i : - / pn k / dyn=.6
  A : bassoon / pn k / 
  A : clarinet-1+pizz / pn hs k / 
  B : ~viola / pn kb k2 / bass pad=soft
  A : piano+1 / kb k / bass
  B : ~oboe / hs pz k / bass pad=glass dyn=.9
  A : ~cello / pn pz gl k2 / pad=soft
  A : kstac>flute>gstac>xylo-1 / k kb / orn=0
  B+3 : ~violins / kb pn hs k2 / bass pad=low ans=horn:52-64
  A+3 : violins+clarinet / pn hs pz k2 / bass pad=low
  A : bassoon / pn gl k / dyn=.65''', end='piano', roll=.07)

piece('sanctum-20', 'A Quiet Hour with the Infinite', 'it has brought biscuits; they do not run out',
  speed=.34, size=7, beat=2, key='G major', hall=(2.8, .95), sway=.07, orn=0., slow=1.5, air=1.,
  A='b4:4 d5:3 | a4:2 b4:2 g4:3 | e4:4 g4:3 | a4:7 | c5:4 e5:3 | d5:2 b4:2 g4:3 | f#4:4 a4:3 | g4:7',
  B='g5:4 f#5:3 | e5:2 d5:2 b4:3 | c5:4 a4:3 | b4:7 | e5:4 g5:3 | f#5:2 d5:2 b4:3 | a4:4 c5:3 | d5:7',
  a='G Em C D C G D G', b='G Em Am Em C Bm D G', i='G C Em D',
  pn='arp piano 43-74 r5 | 0:0 1:1 2:2 4:3 5:4 | 0:0 2:2 3:3 5:5', vb='arp vibes 57-83 r5 | 0:1 4:3 | 2:2 6:4', gl='arp glass 71-86 r7 | - | 0:1 | - | 0:2', hp='arp concert 43-83 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6', cl='arp glock 83-98 r4 | - | - | 5:2 | -',
  k='kit triangle 4:.06 | -', k2='kit mallet 0:.25 4:.13 ; triangle 4:.07',
  form='''
  i : - / pn / dyn=.55
  A : ~viola / pn / 
  A : ~clarinet / pn vb k / bass
  B : ~cello / hp gl k / bass pad=high
  A : vibes / pn cl k / bass pad=soft dyn=.85
  B : ~flute-1 / pn vb gl / bass pad=glass
  A : ~violins / hp pn k2 / bass pad=low ans=horn:52-64
  B : ~violins+cello / hp vb cl k2 / bass pad=low swell
  A : ~viola / pn / dyn=.65''', end='piano', roll=.18)

piece('sanctum-21', 'The Golem Learns to Whistle', 'he has no lips, so it is mostly intention',
  speed=.21, size=8, beat=2, key='D dorian', lilt=(0, .07), hall=(1.6, .95), orn=.05,
  A='d5:2 a4 -:1 d5 e5 f5:2 | e5:2 c5 -:1 a4:4 | d5:2 a4 -:1 f5 g5 a5:2 | g5:2 e5 -:1 d5:4 | f5:2 d5 -:1 b4 d5 g5:2 | f5:2 d5 -:1 a4:4 | c5:2 a4 -:1 e5 d5 c5 b4 | d5:4 -:4',
  B='a5:3 g5 f5 e5 d5:2 | g5:3 f5 e5:4 | f5:3 e5 d5 c5 a4:2 | b4:4 g4:4 | d5:3 e5 f5 g5 a5:2 | c6:3 b5 g5:4 | a5 g5 e5 c5 d5:2 e5:2 | d5:4 -:4',
  a='Dm Am Dm C G Dm Am Dm', b='Dm C Dm G Dm C Am Dm', i='Dm G Am Dm',
  tb='arp tuba 26-45 r1 | 0:0 4:1', mb='arp marimba 50-71 r1 | 2:1 3:2 6:3 7:1 | 2:2 4:3 6:1', hd='arp harpsi 53-77 r1.5 | 0:0 2:1 3:2 4:3 6:2 | 0:3 1:2 3:1 5:2 6:0', cl='arp clarinet 57-74 r1 | - | 4:1 5:2 6:3 7:2', gk='arp glock 84-99 r2 | - | - | - | 4:1 5:2 6:3',
  k='kit mallet 0:.2 ; block 3:.15 7:.12', k2='kit cajon 0:.6 4:.45 ; block 2:.12 3:.18 6:.14 7:.18 ; shake 0:.15 2:.13 4:.16 6:.14 ; anvil 4:.06',
  form='''
  i : - / tb k / dyn=.6
  A : ocarina / tb k / 
  A : ocarina+pizz / tb mb k / 
  B : ~clarinet / hd mb k2 / bass=bass:0,4
  A : tuba / mb k / orn=0
  B : ~cello / hd k / bass=bass:0,4 pad=glass
  A : flute>bone>xylo>bassoon / tb k / orn=.05
  B : ~viola+oboe / hd mb k2 / bass=bass:0,4 pad=soft
  A+2 : violins+ocarina-1 / tb mb hd k2 / pad=soft
  B+2 : ~violins / hd mb cl k2 / bass=bass:0,4 pad=low ans=horn:50-62
  A : ocarina / tb k / dyn=.7''', end='marimba', roll=.06)

piece('sanctum-22', 'Seven Drafts of an Invisible Ink', 'the third was perfect, probably',
  speed=.29, size=7, beat=2, key='B minor', hall=(2.4, .9), sway=.05, orn=.1, air=1.,
  A='f#5:2 e5:2 d5:3 | c#5:2 d5:2 b4:3 | g4:2 b4:2 e5:2 d5 | c#5:7 | d5:2 f#5:2 a5:3 | g5:2 e5:2 b4:3 | c#5:2 e5:2 d5:2 a#4 | b4:7',
  B='b4:4 d5:3 | f#5:4 e5:3 | g5:4 d5:3 | f#5:7 | e5:4 g5:3 | d5:4 f#5:3 | c#5:4 e5:3 | d5:7',
  a='Bm Bm Em F# D Em F# Bm', b='Bm D G D Em Bm A Bm', i='Bm G Em F#',
  pi='arp piano 47-76 r3 | 0:0 1:1 2:2 4:3 5:4 | 0:0 2:2 3:3 4:4 6:2', gl='arp glass 72-88 r6 | 2:1 | - | 4:2 | -', vb='arp vibes 59-81 r3 | - | 4:1 5:2 6:3 | - | 1:3 2:2 3:1', hp='arp harp 42-76 r4 | 0:0 2:1 4:3 | 0:0 1:1 2:2 4:4',
  k='kit triangle 0:.05 | shake 4:.05', k2='kit frame 0:.28 4:.18 ; shake 0:.09 2:.06 4:.1 6:.07 ; glint 4:.05',
  form='''
  i : - / pi / dyn=.55
  A : ~flute-1 / pi k / 
  A : ~clarinet / pi vb k / 
  B : ~viola / hp gl k / bass=bass:0,4
  A : vibes+pizz / pi k / bass=bass:0,4 pad=glass dyn=.9
  B : ~cello / hp vb k / bass=bass:0,4 pad=high
  A : ~oboe / pi hp k2 / bass=bass:0,4 pad=soft
  B : ~violins / hp pi k2 / bass=bass:0,4 pad=low
  A : ~violins+flute-1 / pi vb gl k2 / bass=bass:0,4 pad=low
  A : ~clarinet / pi / dyn=.65''', end='piano', roll=.14)

piece('sanctum-23', 'The Familiar Is on Strike', 'demands: more cream, fewer explosions',
  speed=.172, size=8, beat=2, key='E harm', lilt=(0, .12), hall=(1.4, 1.), orn=.3,
  A='e5 f#5 g5 b5 a5 g5 f#5 a5 | g5:2 e5 b4 e5:4 | c5 d5 e5 g5 f#5 e5 d#5 f#5 | e5:2 b4 g4 b4:4 | e5 f#5 g5 b5 c6 b5 a5 c6 | b5:2 g5 e5 b4:4 | a4 c5 e5 a5 g5 f#5 d#5 b4 | e5:4 -:4',
  B='g5:3 e5 b4:2 e5:2 | f#5:3 d#5 b4:4 | a5:3 f#5 c5:2 e5:2 | g5:2 f#5:2 e5:4 | c6:3 a5 e5:2 a5:2 | b5:3 g5 e5:4 | a5 g5 f#5 e5 d#5:2 f#5:2 | b4:4 -:4',
  a='Em Em C/B Em Em/Am Em Am/B Em', b='Em B Am Em Am Em B B', i='Em Am B Em',
  l='hand gut | 0b 2s 4f 6s', hd='arp harpsi 52-76 r1.5 | 0:0 1:1 2:2 3:3 4:2 6:1 | 0:3 2:2 3:1 4:0 6:2 7:3', gs='arp gstac 40-57 r1 | 0:0 3:1 4:0 6:1', xy='arp xylo 74-93 r1 | - | - | - | 4:1 5:2 6:3', wd='arp bassoon 46-62 r1 | 2:1 6:2 | 2:2 6:1 7:0',
  k='kit block 0:.22 2:.13 4:.2 6:.18 7:.1', k2='kit frame 0:.6 4:.45 ; tap 2:.3 3:.13 6:.35 7:.18 ; block 0:.15 4:.16 ; tamb 2:.15 6:.2 ; shake 1:.09 3:.1 5:.09 7:.12', f='kit tap 0:.35 1:.35 2:.45 3:.45 4:.55 5:.55 6:.7 ; frame 0:.55 4:.6',
  form='''
  i : - / gs k / dyn=.65
  A : clarinet / gs k / 
  A : fiddle-1+clarinet / l gs k / fill=f
  B : ~oboe / l hd k2 / bass=bass:0,4
  A : pluck+glock-1 / gs wd k / 
  B : ~viola / l hd k / bass=bass:0,4 pad=soft fill=f
  A : piccolo-1>tuba>vpizz>bone / gs k / orn=.05
  B : trumpet-1 / l hd k2 / bass=bass:0,4
  A : ~cello+bassoon / gs wd k / dyn=.9 pad=high fill=f
  A+3 : fiddle+recorder / l hd k2 / bass=bass:0,4
  B+3 : violins / l hd gs k2 / bass=bass:0,4 pad=low ans=horn:51-63 fill=f
  A+3 : violins+clarinet / l gs xy k2 / bass=bass:0,4 pad=soft
  A : clarinet / gs k / dyn=.75''', end='harpsi', roll=.04)

piece('sanctum-24', 'A Portal Left Slightly Ajar', 'there is a draft, and it is from next week',
  speed=.33, size=9, beat=3, key='Ab lydian', cut=3, hall=(3., .85), sway=.05, orn=.05, slow=1.5, air=1.2,
  A='eb5:3 c5:3 ab4:3 | bb4:3 d5:3 f5:3 | eb5:6 g5:3 | c5:9 | f5:3 eb5:3 c5:3 | d5:3 bb4:3 g4:3 | ab4:3 c5:3 bb4:3 | ab4:9',
  B='c5:3 eb5:3 ab5:3 | g5:6 d5:3 | f5:3 c5:3 ab4:3 | bb4:9 | c5:3 f5:3 ab5:3 | bb5:6 g5:3 | f5:3 d5:3 bb4:3 | eb5:9',
  a='Ab Bb Eb Fm Fm Gm Ab/Ab/Bb Ab', b='Ab Gm Fm Bb Fm Gm Bb Eb', i='Ab Bb Fm Eb',
  hp='arp concert 39-75 r7 | 0:0 1:1 2:2 3:3 4:4 6:5 | 0:0 3:3 5:4', gl='arp glass 72-88 r8 | - | 3:1 | - | 6:2', vb='arp vibes 58-80 r6 | 3:1 6:2 | - | 1:3 | 0:2', br='arp mute 51-67 r7 | 0:0 | 0:1',
  k='kit glint 3:.07 | -', k2='kit mallet 0:.28 6:.13 ; triangle 3:.04 ; shack 6:.06',
  form='''
  i : - / hp gl / dyn=.5
  A : ~viola / hp k / pad=glass
  A : ~clarinet / hp vb k / 
  B : ~horn-1 / hp gl k / pad=dark
  A : ~flute-1 / hp br / pad=high
  B : ~violins / hp vb k2 / bass=bass:0 pad=low
  A : ~cello+vibes / hp gl k2 / bass=bass:0 pad=organ
  A : ~viola / hp / pad=glass dyn=.6''', end='concert', roll=.2)

piece('sanctum-25', 'Shelf of Failed Homunculi, Humming', 'each has one note; together they nearly have a song',
  speed=.2, size=10, beat=2, key='G dorian', hall=(1.7, .95), orn=.15,
  A='g4:2 bb4 d5 g5:2 f5 d5 e5:2 | c5:2 e5 g5 f5:2 d5:4 | bb4:2 d5 f5 bb5:2 a5 f5 g5:2 | d5:6 -:4 | c5:2 e5 g5 c6:2 bb5 g5 a5:2 | f5:2 a5 f5 d5:2 bb4:4 | a4:2 c5 d5 f5:2 e5 c5 a4 f4 | g4:6 -:4',
  B='d5:3 g5:3 bb5:4 | a5:3 f5:3 c5:4 | e5:3 g5:3 c6:4 | bb5:6 g5:4 | d5:3 f5:3 bb5:4 | a5:3 g5:3 e5:4 | f5:3 d5:3 a4:4 | g4:10',
  a='Gm C/Bb Bb Gm C Bb F Gm', b='Gm F C Gm Bb C Dm Gm', i='Gm C F Gm',
  hk='arp vtrem 55-72 r1 | 0:0 3:1 6:2 | 0:0 3:2 6:1', ob='arp ostac 62-79 r1 | 1:1 4:2 7:3 | 2:2 5:1 8:0', gb='arp gstac 43-60 r1 | 0:0 3:1 6:0 8:2', mb='arp marimba 55-77 r1 | 0:0 1:1 3:2 4:3 6:4 7:3 8:2 9:1 | 0:0 2:2 3:3 5:1 6:2 8:4', cl='arp clarinet 58-74 r1 | - | 6:1 7:2 8:3 9:2',
  k='kit block 0:.2 3:.17 6:.2 8:.13', k2='kit cajon 0:.6 3:.4 6:.5 ; rim 2:.18 5:.22 8:.32 ; shake 0:.16 1:.09 2:.13 3:.16 4:.09 5:.13 6:.17 7:.09 8:.15 9:.1 ; tamb 6:.18', f='kit rim 0:.3 1:.3 2:.35 3:.4 4:.4 5:.5 6:.5 7:.6 8:.7 9:.7 ; cajon 0:.6 6:.6',
  form='''
  i : - / gb k / dyn=.6
  A : bassoon / gb k / 
  A : bassoon+vpizz / gb ob k / 
  B : ~viola / hk gb k / bass=bass:0,3,6
  A : clarinet / gb mb k2 / fill=f
  B : ~horn / mb hk k2 / bass=bass:0,3,6 pad=soft
  A : glock-1>tuba>oboe>gstac / gb k / orn=.05
  A+3 : fiddle+clarinet-1 / gb mb ob k2 / bass=bass:0,3,6 fill=f
  B+3 : ~violins / mb hk k2 / bass=bass:0,3,6 pad=low
  A+3 : violins+recorder / gb mb cl k2 / bass=bass:0,3,6 pad=soft
  A : bassoon / gb k / dyn=.7''', end='marimba', roll=.06)

piece('sanctum-26', 'A Candle for Every Name', 'the low voices read the list; by the hundredth name somebody has started to keep time on the pew',
  film=True, speed=.22, size=8, beat=4, key='A dorian', hall=(3.4, .8), orn=0, sway=.03, slow=1.6, air=2.,
  A='a4:4 b4:2 c5:2 | b4:4 a4:4 | g4:4 a4:2 b4:2 | a4:8 | c5:4 d5:2 e5:2 | d5:4 b4:4 | c5:2 b4:2 a4:2 g4:2 | a4:8',
  B='e5:6 d5:2 | c5:4 d5:4 | e5:4 g5:4 | f#5:8 | e5:6 c5:2 | d5:4 b4:4 | a4:4 c5:4 | b4:8',
  i='A5 A5 Am Em', a='Am Em/Am G Am Am G Am/G Am', b='Am Am/D C/G D Am G Am Em', z='Am Em Am A5',
  gt='arp pizz 45-64 r2 | 2:1 3:2 6:3 | 2:2 5:1 7:2', hp='arp concert 45-76 r6 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 4:3 6:4', bell='arp chime 69-84 r8 | 0:2 | - | 4:3 | -',
  q='kit sub 0:.14 | -', k='kit frame 0:.9 5:.5 ; tap 2:.35 3:.25 6:.4 ; conga 4:.4 7:.35 | frame 0:.9 3:.5 5:.4 ; tap 2:.35 6:.4 ; tumba 4:.4 7:.4',
  k2='kit war 0:.8 5:.5 ; frame 0:.7 3:.4 ; conga 2:.45 4:.5 7:.5 ; tumba 6:.5 ; clap 4:.45 | war 0:.8 3:.5 ; sub 0:.5 ; conga 1:.35 2:.45 4:.5 6:.4 ; tumba 5:.5 7:.55 ; clap 4:.45',
  form='''
  i : - / q bell / pad=hum dyn=.4>.55
  A : ~monks-1 / q / tempo=.85 drone=ground:a1 dyn=.55>.65 rit=.15
  A : ~men-1 / k gt / bass=bass:0,5 pad=hum dyn=.65>.8
  B : ~maids+~viola-1 / k gt hp / bass=bass:0,5 dyn=.75>.9
  A : ~men-1+~cello-1 / k2 gt hp / bass=bass:0,3,5 pad=choir dyn=.9>1
  B : ~women+~violins / k2 gt hp / bass=bass:0,3,5 pad=low+choir dyn=1>1.15 rit=.35 hold=3
  A : ~maids / bell q / pad=hum tempo=.75 dyn=.45>.55
  i : - / k gt / bass=bass:0,3,5 dyn=.6>.9 swell=thunder
  B : ~women+~men-1+~violins / k2 gt hp / bass=bass:0,3,5 pad=low+choir dyn=1.1>1.25
  A : ~men-1+~women+~cello-1 / k2 gt hp / bass=bass:0,3,5 pad=low dyn=1.2>1.3 rit=.4
  z : - / q bell / pad=hum tempo=.8 dyn=.5>.3''', end='chime:a4,e5 monks:a3,e4 maids:a4,e5 ground:a1', roll=.05)

piece('sanctum-27', 'The Orrery Runs Ahead of the Sky', 'it has always been a model of the stars; tonight the stars are hurrying to keep up with it',
  film=True, speed=.23, size=6, beat=3, key='C minor', hall=(3.6, .95), orn=0, sway=.01, slow=1.8, air=2.,
  A='g4:6 | c5:6 | bb4:4 g4:2 | f4:6 | ab4:6 | g4:4 eb4:2 | c5:4 ab4:2 | b4:6',
  B='eb5:4 d5:2 | c5:6 | g5:4 eb5:2 | d5:6 | f5:4 eb5:2 | eb5:4 c5:2 | ab4:2 c5:2 eb5:2 | d5:6',
  E='c4:6 | eb4:6 | eb4:4 d4:2 | d4:6 | c4:6 | c4:4 g3:2 | ab3:4 c4:2 | d4:6',
  i='Cm Ab Eb Bb', a='Cm Ab Eb Bb Fm Cm Ab G', z='Cm Ab G C',
  or1='arp pipes 60-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', or2='arp pipes 60-84 r1 | 0:0 1:2 2:1 3:3 4:2 5:4', pi='arp piano 48-72 r5 | 0:0 3:2 | 0:0 2:1 4:3', tick='arp glock 79-91 r3 | 0:2 | 3:1 | - | 3:3',
  mid='arp aspic 55-72 r1 | 0:0 1:1 2:2 3:1 4:3 5:2', bas='arp bspic 28-43 r1 | 0:0 2:0 3:1 5:0', hi='arp vspic 67-84 r1 | 0:0 1:1 2:2 3:3 4:2 5:1',
  c1='kit clack 0:.16 3:.1', k='kit sub 0:.6 ; war 0:.5 3:.3 ; clack 0:.2 2:.12 3:.15 5:.12', k2='kit war 0:1 3:.7 5:.5 ; sub 0:.7 ; tenors 1:.4 2:.5 4:.5 ; clack 0:.35 3:.35 | war 0:1 2:.5 3:.8 ; sub 0:.7 ; tenors 1:.4 4:.6 5:.6 ; clack 0:.35 3:.35',
  f='kit war 0:1 2:.7 3:.9 5:1 ; tenors 0:.6 1:.7 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / c1 tick / dyn=.4
  i : - / c1 or1 tick / dyn=.45>.6
  A : ~cello-1 / c1 or1 pi / dyn=.65>.75
  A : ~monks-1+~maids / c1 or1 pi / bass dyn=.7>.85
  B=a : ~viola / k or2 / pad=soft bass=bass:0,3 dyn=.85>.95 rit=.15
  A : ~men-1+~cello-1 / k or2 mid bas / pad=low dyn=.95>1.1 fill=f swell=scrape
  B=a : ~violins+~women / k2 or2 mid bas / pad=low with=E@~men-1 dyn=1.15>1.3 fill=f rit=.35 hold=4
  A : piano / tick / pad=glass tempo=.85 dyn=.45>.55
  A : ~maids+~viola-1 / c1 or1 pi / pad=glass tempo=.92 dyn=.55>.7
  i : - / c1 or1 mid / dyn=.5>1. swell=thunder fill=f
  B=a+2 : ~violins+~women / k2 or2 hi bas / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.4 fill=f rit=.4
  z+2 : - / c1 or1 tick / dyn=.6>.35''', end='pedal:d2 pipes:d3,a3,d4,f#4,a4 maids:d5 monks:a3', roll=.04)

piece('sanctum-28', 'The Spell with No Last Page', 'she has been reading it aloud for eleven years; the walls join in at the parts they know',
  film=True, speed=.18, size=8, beat=2, key='E minor', hall=(3.4, .95), orn=0, sway=.01, slow=1.7, air=2.5,
  A='e4:2 g4 b4 e5:2 d5 b4 | c5:3 b4 a4:4 | d5:2 c5 a4 f#4:2 a4:2 | b4:8 | e5:2 f#5 g5 f#5:2 e5 d5 | c5:3 e5 b4:4 | a4:2 b4 c5 b4:2 f#4:2 | e4:8',
  B='g5:6 f#5:2 | e5:4 b4:4 | a5:6 g5:2 | f#5:8 | g5:4 e5:4 | d5:4 b4:4 | c5:4 e5:4 | d#5:8',
  E='b4:8 | g4:8 | e5:4 c5:4 | a4:8 | b4:8 | g4:8 | a4:4 g4:4 | b4:8',
  i='Em C Am B', a='Em C/Am D Em Em C/Em Am/B Em', b='Em Em Am D Em G C/Am B', z='Em C E5 E5',
  or1='arp pipes 59-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:1 | 0:0 1:2 2:1 3:3 4:1 5:2 6:0 7:2', tick='arp glock 76-91 r4 | 0:2 | 3:1 6:3 | - | 2:3 5:1', hp='arp concert 40-79 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 4:4 6:5', bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 4:0 6:1', low='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:1 4:3 5:1 6:2 7:1', run='arp vspic 64-84 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3',
  far='kit clack 0:.14 3:.1 6:.12', k='kit war 0:.7 4:.4 ; sub 0:.5 ; clack 2:.18 3:.15 6:.22 7:.15 | war 0:.7 3:.35 6:.4 ; clack 2:.18 5:.18 7:.2',
  k2='kit war 0:1 3:.6 4:.5 6:.75 ; sub 0:.75 ; tenors 1:.4 2:.5 5:.5 7:.6 ; clack 2:.35 4:.45 7:.3 | war 0:1 3:.6 6:.8 ; sub 0:.75 ; tenors 1:.4 2:.45 4:.6 5:.55 7:.7 ; clack 2:.35 4:.45', f='kit war 0:1 2:.7 4:.9 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; sub 0:.7',
  form='''
  i : - / far tick / dyn=.4>.5
  A : ~maids / far or1 / drone=ground:e1 dyn=.55>.7
  A : ~viola / hp or1 k / bass dyn=.75>.85
  B : ~women / k hp tick / pad=organ bass=bass:0,4 dyn=.9>1.05 fill=f rit=.3 hold=4
  A : cspic-1+aspic / k2 bas or1 / dyn=.95>1.05 fill=f
  A : ~men-1+~cello-1 / k2 bas low mid / pad=low dyn=1.05>1.15 fill=f swell=scrape
  B : ~women+~violins / k2 bas low mid / pad=low+organ with=E@~men-1 dyn=1.15>1.3 fill=f rit=.5 hold=6
  A : ~low_rec / tick hp / pad=glass tempo=.75 dyn=.4>.55
  i : - / k low or1 / dyn=.6>1.1 fill=f swell=thunder
  A+2 : ~violins+~women / k2 bas low mid run / pad=low dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas low mid run / pad=low+organ with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f rit=.55 hold=4
  z+2 : - / far tick / pad=glass dyn=.5>.3 tempo=.85''', end='pedal:f#2 organ:f#3,c#4,f#4,a#4 men:f#3,c#4 women:a#4,c#5 glock:f#6', roll=.03)

piece('sanctum-29', 'The Cauldron Has Opinions', 'she says a pinch of salt, it says two; she says it is only a pot, and after that nobody gets any sleep',
  film=True, speed=.165, size=7, beat=7, key='G harm', hall=(1.9, .9), orn=.1, sway=.02, slow=1.5, air=2.,
  A='g4 bb4 d5 g5:2 f#5:2 | eb5 d5 c5 d5:2 bb4:2 | c5 bb4 a4 c5:2 eb5:2 | d5:3 a4:4 | g4 bb4 d5 g5:2 a5:2 | bb5 a5 g5 f#5:2 d5:2 | eb5 c5 a4 d5:2 f#4:2 | g4:3 -:4',
  B='bb4:3 d5:4 | c5:3 eb5:4 | a4:3 c5:4 | bb4:3 g4:4 | bb4:3 eb5:4 | d5:3 g5:4 | f#5:3 eb5:2 c5:2 | d5:7',
  E='g4:7 | g4:7 | f#4:7 | d4:7 | eb4:7 | bb4:7 | a4:7 | a4:7',
  i='G5 G5 Eb D', a='Gm Gm Cm D Gm Gm Cm/D Gm', b='Gm Cm D Gm Eb Gm D D', z='Gm Eb G5 G5',
  hc='arp harpsi 55-79 r1 | 0:0 1:1 2:2 3:3 4:1 5:2 6:1 | 0:0 1:2 2:1 3:3 5:2 6:3', bub='arp marimba 48-67 r1 | 0:0 3:1 5:2 | 0:0 2:1 3:2 6:1', gl='arp glock 79-94 r4 | - | 3:2 5:3 | - | 1:4', bas='arp bspic 28-43 r1 | 0:0 3:0 5:1', low='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:1 6:0', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:1 5:2 6:1',
  far='kit slit 0:.2 3:.14 5:.16 ; block 6:.1', k='kit frame 0:.8 3:.45 5:.5 ; sticks 1:.12 2:.15 4:.12 6:.15 ; slit 3:.2 | frame 0:.8 3:.45 6:.4 ; sticks 1:.12 2:.15 4:.12 5:.2 ; slit 5:.22',
  k2='kit war 0:1 3:.65 5:.7 ; sub 0:.6 ; tenors 2:.4 4:.45 6:.55 ; clack 1:.25 3:.4 5:.4 | war 0:1 3:.65 5:.7 6:.5 ; sub 0:.6 ; tenors 1:.4 2:.45 4:.5 ; clack 3:.4 5:.4', f='kit war 0:1 3:.9 5:1 ; tenors 0:.5 1:.6 2:.7 3:.7 4:.8 5:.9 6:1 ; sub 0:.6',
  form='''
  i : - / far bub / dyn=.45>.55
  A : bassoon-1 / far bub / dyn=.65>.75
  A : clarinet / far bub hc / dyn=.75>.85
  B : ~viola / k hc gl / bass=bass:0,3 dyn=.8>.95 fill=f
  A : harpsi+vpizz / k bub / bass=bass:0,3 dyn=.9>1 fill=f rit=.3 hold=3
  B : ~low_rec / gl far / pad=glass tempo=.72 dyn=.45>.6
  A : bassoon-1+vpizz / far bas / dyn=.6>.85 swell=scrape
  B : ~women+~viola / k2 bas low hc / pad=low with=E@~men-1 dyn=1.05>1.15 fill=f tempo=1.04
  A : vspic+oboe+clarinet / k2 bas low mid hc / dyn=1.15>1.2 fill=f tempo=1.08
  B+2 : ~women+~violins / k2 bas low mid hc / pad=low+organ with=E@~men-1+~cello-1 dyn=1.25>1.35 fill=f tempo=1.08 rit=.45 hold=4
  z+2 : bassoon-1 / far bub / dyn=.5>.35 tempo=.8''', end='slit: marimba:a2,e3 harpsi:a3,c4,e4 glock:a5', roll=.04)
