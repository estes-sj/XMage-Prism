"""City rooftop: a hero's city at night, of our own making. Running strings and deep drums over the streets, a muted trumpet in the
rain, congas and piano for a chase. No theme of any film is quoted."""
from studio import piece

# fills: the last bar before a new part
F6 = 'kit war 0:1 2:.7 4:1 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7'
F7 = 'kit war 0:1 3:.8 5:1 ; tenors 0:.5 1:.6 2:.65 3:.75 4:.8 5:.9 6:1 6.5:1 ; sub 0:.7'
F8 = 'kit war 0:1 2:.7 4:1 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.85 6:.95 7:1 ; sub 0:.7'
F9 = 'kit war 0:1 3:.8 6:1 ; tenors 0:.5 1:.55 2:.6 3:.65 4:.7 5:.8 6:.85 7:.95 8:1 ; sub 0:.7'
F10 = 'kit war 0:1 3:.7 6:.9 8:1 ; tenors 0:.5 1:.55 2:.6 3:.65 4:.7 5:.75 6:.8 7:.9 8:.95 9:1 ; sub 0:.7'
F12 = 'kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 2:.55 3:.6 5:.65 6:.7 7:.75 8:.8 9:.85 10:.95 11:1 ; sub 0:.7'
F16 = 'kit war 0:1 4:.8 8:1 12:1 ; tenors 0:.5 2:.55 4:.6 6:.65 8:.7 9:.7 10:.8 11:.8 12:.9 13:.9 14:1 15:1 ; sub 0:.7'

piece('skyline-1', 'Someone Is Still Up on the Roof', 'the whole city has gone to bed on the strength of it',
  film=True, speed=.27, size=8, beat=2, key='D minor', hall=(2.6, .9), orn=0, sway=.01, slow=1.5, air=3.,
  A='d5:3 e5 f5:4 | d5:2 f5:2 bb5:4 | a5:3 g5 f5:4 | g5:6 e5:2 | f5:3 g5 a5:4 | bb5:3 a5 g5:4 | f5:2 g5:2 f5:2 d5:2 | e5:5 c#5:3 | d5:3 e5 f5:4 | d5:2 f5:2 bb5:4 | g5:3 a5 g5:2 e5:2 | a5:6 f5:2 | g5:3 a5 bb5:4 | bb5:3 a5 f5:4 | g5:3 e5 g5:4 | a5:8',
  B='f5:6 d5:2 | c5:6 a4:2 | bb4:4 d5:4 | a4:8 | g4:4 bb4:4 | d5:6 f5:2 | e5:4 g5:4 | a5:4 e5:4',
  E='a4:8 | bb4:8 | c5:8 | c5:8 | d5:8 | d5:8 | bb4:8 | a4:8 | a4:8 | bb4:8 | c5:8 | c5:8 | d5:8 | d5:8 | c5:8 | f#4:4 d5:4',
  F='d4:8 | f4:8 | g4:8 | f4:8 | eb4:8 | f4:8 | g4:8 | c#5:8',
  i='Dm Bb F C', a='Dm Bb F C Dm Gm Bb A Dm Bb C F Gm Bb C D', b='Bb F Gm Dm Eb Bb C A', z='D Bb C D',
  cs='arp cspic 38-57 r.8 | 0:0 0.5:0 1:1 1.5:0 2:2 2.5:0 3:1 3.5:0 4:0 4.5:0 5:1 5.5:0 6:2 6.5:1 7:3 7.5:2', vs='arp vspic 62-82 r.8 | 0:0 0.5:1 1:2 1.5:1 2:3 2.5:2 3:1 3.5:2 4:0 4.5:1 5:2 5.5:1 6:3 6.5:2 7:4 7.5:3', bas='arp bspic 28-43 r1 | 0:0 1.5:0 3:0 4:0 5.5:0 7:1',
  pn='arp piano 50-79 r6 | 0:0 1.5:2 3:3 4.5:4 6:3 | 0:1 1.5:3 3:4 6:5', gl='arp vibes 65-84 r8 | 0:2 3:4 | 2:3 6:1', hits='stab tstac:33-45 bstac:43-55 hstac:51-63 | 0:1 3:.7 | 0:1 3:.7 6:.8 7:.6',
  far='kit sub 0:.6 ; tap 2:.15 6:.18 | tap 2:.15 5:.1 6:.18 ; war 7:.3', k='kit war 0:1 3:.6 4:.7 ; clack 2:.4 6:.5 ; shake 1:.15 3:.15 5:.15 7:.2 | war 0:1 3:.6 5:.6 ; clack 2:.4 6:.5 ; tenors 7:.45 7.5:.5',
  k2='kit war 0:1 1.5:.5 3:.7 4:.9 ; sub 0:.8 ; clack 2:.6 6:.7 ; tenors 1:.35 2.5:.4 4.5:.45 5:.5 5.5:.45 7:.6 ; rope 2:.4 6:.45 | war 0:1 3:.7 4:.9 7:.8 ; sub 0:.8 ; clack 2:.6 6:.7 ; tenors 1:.35 2.5:.4 5:.5 5.5:.5 6.5:.6 7.5:.7 ; rope 2:.4 6:.45',
  f='kit war 0:1 2:.8 4:1 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.75 4.5:.75 5:.8 5.5:.85 6:.9 6.5:.95 7:1 7.5:1 ; sub 0:.8',
  form='''
  i : - / pn gl / drone=ground:d2 dyn=.4>.55
  B : ~cello-1 / pn gl far / pad=soft dyn=.6>.75 rit=.15
  i : - / cs far / dyn=.6>1 fill=f swell=thunder
  A : ~viola-1+~cello-1 / cs bas k / pad=low dyn=.85>1.05 fill=f
  B : ~women / cs bas k pn / pad=low with=F@~cello-1 dyn=1>1.1 fill=f swell=cymbal rit=.2
  A : ~violins+~men-1 / cs vs bas k2 / bass=tuba:0 pad=low with=E@~viola-1 dyn=1.15>1.3 fill=f rit=.35 hold=4
  B : ~clarinet / pn gl / pad=hum tempo=.8 dyn=.45>.6
  B : ~violins / cs far / pad=trem with=F@~men-1 dyn=.65>1.15 fill=f swell=thunder
  A+2 : ~violins+~women+~cello-1 / cs vs bas k2 hits / bass=tuba:0 pad=low+choir with=E@~men-1+~horn-1 dyn=1.3>1.45 fill=f rit=.5
  z+2 : - / pn gl / drone=ground:d2 pad=hum dyn=.55>.3 tempo=.85''', end='sub: tamtam: piano:e2,b2,e3,g#3,b3 cello:e2 men:e3,b3 maids:g#4,b4', roll=.05)

piece('skyline-2', 'Rain on the Stone Herons', 'half past two, one lit window, and a trumpet across the street that cannot sleep either',
  film=True, speed=.2, size=12, beat=3, key='C minor', hall=(2., .8), orn=.15, sway=.04, slow=1.8, air=1.5, levels=dict(kit=-9, bass=-4.5, arp=-8),
  A='g4:2 c5 d5:2 eb5 g5:6 | eb5:5 c5 g4:6 | ab4:2 c5 eb5:3 g5:6 | f5:2 d5 b4:3 g4:6 | g4:2 c5 d5:2 eb5 bb5:6 | g5:5 eb5 d5:6 | f5:2 ab5 f5:3 d5:3 b4:3 | c5:9 -:3',
  B='c5:6 eb5:6 | d5:5 f5 bb5:6 | d5:6 bb4:6 | c5:5 eb5 g5:6 | ab5:5 g5 eb5:6 | f5:6 d5:6 | b4:5 d5 f5:6 | d5:3 b4:3 g4:6',
  E='eb4:12 | g4:12 | f4:12 | f4:12 | eb4:12 | bb4:12 | ab4:6 f4:6 | eb4:12',
  i='Cm9 Abmaj7 Fm9 G7', a='Cm9 Abmaj7 Fm9 G7 Cm7 Ebmaj7 Dm7b5/G7 Cm9', b='Abmaj7 Bb Gm7 Cm7 Fm7 Dm7b5 G7 G7', z='Cm9 Fm9 Cm9 Cm9',
  vb='arp vibes 58-79 r5 | 2:2 5:4 8:3 | 0:1 5:3 9:4', pn='stab piano:53-65 piano:60-72 | 2:.6 8:.45 | 5:.55 11:.4', dr='arp glock 82-98 r5 | 4:2 | - | 10:3 | 1:4', hp='arp concert 44-77 r6 | 0:0 2:1 3:2 5:3 6:4 8:5',
  br='kit cabasa 0:.2 3:.3 5:.16 6:.2 9:.3 11:.18 | cabasa 0:.2 3:.3 5:.16 6:.2 8:.12 9:.3 11:.18', k='kit frame 0:.5 6:.3 ; cabasa 0:.22 3:.35 5:.18 6:.22 9:.35 11:.2 ; sticks 3:.3 9:.32 | frame 0:.5 5:.3 6:.35 ; cabasa 0:.22 3:.35 5:.18 6:.22 9:.35 11:.2 ; sticks 3:.3 9:.32 11:.2',
  form='''
  i : - / vb dr / sea wind dyn=.4>.55
  i : - / vb br / sea walk dyn=.55>.7
  A : tin / vb br / walk dyn=.7>.85
  A : tin / vb pn k / walk pad=soft dyn=.85>.95 2nd=clarinet-1
  B : ~clarinet / pn k hp / walk pad=soft dyn=.85>1
  A : piano / br vb / walk dyn=.75>.85 ans=clarinet:50-64 rit=.15
  B : ~violins / hp k / walk pad=soft dyn=1>1.15 with=E@~cello-1 swell=cymbal rit=.3 hold=3
  A : ~cello-1 / vb dr / sea pad=hum tempo=.9 dyn=.55>.7
  A : tin+~violins / pn k hp / walk pad=soft with=E@~viola dyn=1>1.1 rit=.35
  z : tin / vb dr / sea dyn=.5>.3 tempo=.85'''.replace('  z : tin', '  z : -'), end='piano:c2,g2,eb3,bb3,d4 vibes:g4,d5 cello:c2', roll=.14)

piece('skyline-3', 'Nine Blocks without Touching the Street', 'mind the washing line, mind the pigeons, mind the gap',
  film=True, speed=.118, size=16, beat=4, key='E minor', hall=(1.7, .85), orn=0, sway=.01, slow=1.4, air=3., levels=dict(kit=-4, bass=-5),
  A='e5:3 g5:3 b5:6 a5:2 g5:2 | a5:6 e5:2 c#5:8 | g5:3 e5:3 c5:6 d5:2 e5:2 | f#5:10 d5:6 | e5:3 g5:3 b5:6 a5:2 b5:2 | g5:6 b5:2 d5:8 | c5:3 e5:3 a5:6 g5:2 e5:2 | f#5:8 d#5:8',
  B='c5:8 g5:8 | f#5:12 a5:4 | b4:8 f#5:8 | e5:12 g5:4 | a5:8 e5:8 | g5:12 e5:4 | c5:8 a5:8 | f#5:8 d#5:8',
  E='g4:16 | a4:16 | g4:16 | a4:16 | g4:16 | b4:16 | c5:16 | b4:16',
  F='e4:16 | a4:16 | d5:16 | b4:16 | c5:16 | b4:16 | f4:16 | b4:16',
  i='E5 E5 E5 E5', a='Em A C D Em G Am B', b='C D Bm Em Am Em F B', z='Em A Em Em',
  grv='arp bass 28-43 r1 | 0:0 3:0 6:1 8:0 11:0 14:1 | 0:0 3:0 6:1 10:0 12:1 14:0', pz='arp pizz 40-59 r1 | 0:0 3:1 6:2 8:0 11:1 14:2 | 0:0 3:1 6:2 10:3 12:2 14:1', pno='stab piano:55-67 piano:62-74 | 0:.8 3:.7 6:.7 10:.8 14:.6 | 0:.8 3:.7 6:.7 11:.8',
  run='arp vspic 64-84 r.8 | 0:0 1:1 2:2 3:3 4:1 5:2 6:3 7:4 8:0 9:1 10:2 11:3 12:4 13:3 14:2 15:1', cs='arp cspic 40-59 r.8 | 0:0 2:0 3:1 4:0 6:0 7:2 8:0 10:0 11:1 12:0 14:2 15:1', mar='arp marimba 52-76 r1 | 0:0 3:2 6:3 8:1 11:2 14:4', hits='stab bstac:43-55 hstac:52-64 tstac:31-43 | 0:1 3:.8 | 6:.9 10:.8 14:.9',
  sn='kit block 0:.3 3:.25 6:.25 10:.3 12:.25 | block 0:.3 3:.25 6:.25 10:.3 12:.25', cg='kit conga 2:.4 3:.3 6:.5 10:.4 11:.3 14:.5 ; tumba 7:.5 8:.4 15:.4 ; shake 0:.25 2:.15 4:.3 6:.15 8:.25 10:.15 12:.3 14:.15 ; slap 4:.45 12:.5 ; frame 0:.7 10:.5 | conga 2:.4 6:.5 7:.35 10:.4 14:.5 15:.35 ; tumba 3:.45 8:.5 11:.4 ; shake 0:.25 2:.15 4:.3 6:.15 8:.25 10:.15 12:.3 14:.15 ; slap 4:.45 12:.5 ; frame 0:.7 6:.45 10:.5',
  k2='kit war 0:1 3:.6 10:.8 ; sub 0:.7 ; clack 4:.7 12:.75 ; conga 2:.4 6:.5 10:.4 14:.5 ; tenors 7:.45 8:.5 11:.4 15:.55 ; shake 0:.25 4:.3 8:.25 12:.3 | war 0:1 6:.6 10:.8 ; sub 0:.7 ; clack 4:.7 12:.75 ; conga 2:.4 3:.3 7:.4 11:.4 14:.5 ; tenors 8:.5 13:.5 14:.55 15:.65 ; shake 0:.25 4:.3 8:.25 12:.3',
  f='kit war 0:1 3:.8 6:.9 8:1 12:1 ; tenors 0:.5 2:.5 4:.6 6:.6 8:.7 9:.6 10:.8 11:.7 12:.9 13:.8 14:1 15:1 ; clack 4:.6 12:.8',
  form='''
  i : - / sn grv / dyn=.55>.75
  i : - / sn cg grv pz / dyn=.75>1 swell=cymbal
  A : clarinet+viola-1 / cg grv pz / dyn=.8>.95
  A : ~violins / cg grv pz pno / dyn=.95>1.05 fill=f
  B : ~cello-1+~viola / k2 cs grv mar / pad=soft with=F@~maids dyn=1>1.1 fill=f
  A : ~violins+~men-1 / k2 cs run hits / bass=bspic:0,8 with=E@~viola-1 dyn=1.15>1.25 fill=f rit=.2 hold=6
  i : - / sn mar / dyn=.4>.6 tempo=.92
  A : piano / sn mar grv / dyn=.65>.8 tempo=.96
  B : ~women / cg grv cs pno / pad=low with=F@~cello-1 dyn=.95>1.15 fill=f swell=thunder
  A+1 : ~violins+~violins-1 / k2 cs run hits grv / with=E@~women pad=low dyn=1.2>1.3 fill=f
  B+1 : ~violins+~women+~men-1 / k2 cs run hits / bass=tuba:0 pad=low with=F@~cello dyn=1.3>1.4 fill=f
  A+3 : ~violins+~women+~viola-1 / k2 cs run hits grv / bass=tuba:0 pad=low with=E@~men-1 dyn=1.35>1.45 fill=f rit=.4''', end='war: sub: crash: piano:g1,g2,d3,bb3,d4,g4 tuba:g1 bone:g2,d3 cello:g2,d3 violins:g5 men:g3,d4', roll=.01)

piece('skyline-4', 'Last Train over the River', 'four people in the carriage, all pretending to read',
  film=True, speed=.195, size=8, beat=2, key='E minor', hall=(2.2, .85), orn=.1, sway=.02, slow=1.7, air=2.,
  A='b4:4 e5:4 | d5:6 b4:2 | c5:4 e5:4 | b4:8 | a4:4 c5:4 | b4:6 g4:2 | a4:4 f#4:4 | b4:8 | b4:4 e5:4 | g5:6 d5:2 | e5:4 c5:4 | g5:8 | f#5:4 a5:4 | g5:6 e5:2 | f#5:4 d#5:4 | e5:8',
  B='g5:6 a5:2 | f#5:8 | e5:6 f#5:2 | d5:8 | c5:4 e5:4 | g5:4 b5:4 | a5:6 g5:2 | f#5:4 d#5:4',
  E='g4:8 | b4:8 | g4:8 | g4:8 | e4:8 | g4:8 | c5:8 | f#4:8 | g4:8 | b4:8 | g4:8 | b4:8 | d5:8 | b4:8 | a4:8 | g4:8',
  i='Em Em C C', a='Em G C Em Am Em Am B Em G C G D Em B Em', b='C D Am Bm C Em Am B', z='Em C Em Em',
  tr='kit cabasa 0:.35 1:.15 2:.2 3:.35 4:.3 5:.15 6:.2 7:.3 ; tap 0:.2 3:.2 ; frame 0:.4', k='kit cabasa 0:.35 1:.15 2:.2 3:.35 4:.3 5:.15 6:.2 7:.3 ; war 0:.7 3:.4 ; sticks 4:.4 ; tenors 7:.35 | cabasa 0:.35 1:.15 2:.2 3:.35 4:.3 5:.15 6:.2 7:.3 ; war 0:.7 5:.4 ; sticks 4:.4',
  pn='arp piano 47-74 r3 | 0:0 1:2 2:3 3:4 4:2 5:3 6:4 7:5 | 0:0 1:3 2:2 3:4 4:5 5:4 6:3 7:2', bas='arp bass 28-43 r2 | 0:0 3:0 4:1 6:0', cs='arp cspic 40-59 r.8 | 0:0 1:0 2:1 3:0 4:0 5:0 6:2 7:1', vb='arp vibes 62-83 r7 | 0:3 | 4:2 | 2:4 | -',
  form='''
  i : - / tr / dyn=.45>.7 swell=cymbal
  i : - / tr pn / dyn=.7>.85
  A : ~clarinet / tr pn bas / dyn=.75>.9
  B : ~viola / k pn bas / pad=soft dyn=.9>1
  A : ~cello-1 / k cs bas vb / with=E@~maids dyn=.95>1.1 rit=.15
  B : tin / tr vb / pad=glass tempo=.94 dyn=.6>.75
  B : ~violins+~viola-1 / k cs pn bas / pad=low dyn=1>1.2 swell=thunder
  A : ~violins+~clarinet-1 / k cs pn bas / pad=low with=E@~women dyn=1.2>1.1 rit=.3
  i : - / tr vb / dyn=.55>.25''', end='vibes:e4,b4 piano:e2,b2,g3 cello:e2', roll=.12)

piece('skyline-5', 'The Lamp on the Water Tower', 'it is for airplanes, officially',
  film=True, speed=.27, size=6, beat=2, key='B minor', hall=(3., .95), orn=.2, sway=.05, slow=1.9, air=1.5,
  A='f#4:4 b4:2 | d5:4 c#5:2 | b4:2 a4:2 g4:2 | f#4:6 | g4:4 b4:2 | e5:4 d5:2 | c#5:2 b4:2 a#4:2 | c#5:6 | f#4:4 b4:2 | d5:4 f#5:2 | e5:2 d5:2 a4:2 | d5:6 | g5:4 f#5:2 | e5:4 b4:2 | c#5:4 a#4:2 | b4:6',
  B='d5:4 f#5:2 | a5:4 f#5:2 | g5:4 e5:2 | f#5:6 | e5:4 g5:2 | f#5:4 d5:2 | e5:2 c#5:2 g4:2 | f#4:6',
  E='d4:6 | f#4:6 | d4:6 | d4:6 | d4:6 | g4:6 | e4:6 | f#4:6 | d4:6 | f#4:6 | g4:6 | f#4:6 | b4:6 | g4:6 | e4:6 | d4:6',
  i='Bm G Bm F#', a='Bm Bm G Bm G Em F# F# Bm Bm A D G Em F# Bm', b='D D Em Bm Em Bm A F#', z='Bm G Bm Bm',
  hp='arp concert 42-78 r7 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:4 5:5', bw='arp bowed 66-85 r9 | 0:2 | - | 3:1 | -', gk='arp glock 80-96 r6 | 5:2 | - | 2:3 | -', oom='arp ground 30-43 r7 | 0:0', far='kit sub 0:.4 | -', k='kit frame 0:.6 ; tap 2:.2 4:.25 | frame 0:.5 ; tap 2:.2 4:.25 5:.15',
  form='''
  i : - / bw gk / wind dyn=.35>.5
  A : ~cello-1 / hp / dyn=.6>.75
  A : ~warm / hp gk oom / pad=soft with=E@~cello-1 dyn=.75>.9 rit=.2
  B : ~violins / hp k oom / pad=low dyn=.9>1.1 swell=cymbal rit=.3 hold=3
  A : ~maids / bw hp / pad=hum tempo=.92 dyn=.55>.7
  B : ~violins+~cello-1 / hp k oom / pad=low dyn=1>1.15 rit=.35 hold=2
  A : fiddle / hp gk / pad=soft dyn=.7>.45 rit=.4''', end='concert:b2,f#3,b3,d4,f#4 bowed:f#5 cello:b2', roll=.16)

piece('skyline-6', 'Taxis in the Wet', 'all of them are taken, and all of them say so',
  film=True, speed=.15, size=8, beat=2, key='F major', lilt=(0, .06), hall=(1.6, .8), orn=.15, sway=.01, slow=1.5, air=2.5, levels=dict(bass=-5),
  A='c5 d5 f5:2 a5:2 f5:2 | g5 f5 d5:2 bb4:4 | c5 d5 e5:2 g5:2 e5:2 | f5:3 c5 a4:4 | c5 d5 f5:2 a5:2 c6:2 | bb5:3 g5 d5:4 | e5 g5 bb5:2 g5:2 e5:2 | f5:6 -:2',
  B='a4:2 a4 bb4 c5:4 | d5:2 d5 eb5 f5:4 | b4:2 b4 c5 d5:4 | g5:4 e5:4 | a5:2 a5 g5 f5:4 | f5:2 f5 e5 d5:4 | g5:2 d5:2 b4:2 d5:2 | c5:4 bb4:4',
  C='a5:8 | f5:6 d5:2 | c5:8 | a4:8 | bb4:4 d5:4 | f5:8 | e5:4 g5:4 | c5:8',
  i='F Bb F C7', a='F Gm C7 F F Gm C7 F', b='F Bb G C F Dm G C7', c='F Bb F Dm Gm Bb C C7', z='F Bb C7 F',
  wb='arp bass 29-45 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:2 4:1 6:0', pz='stab vpizz:65-77 apizz:57-69 | 2:.7 6:.7 | 2:.7 5:.5 6:.6', pn='stab piano:53-65 piano:60-72 | 1:.6 4:.8 7:.6 | 2:.7 5:.7', xy='arp xylo 72-93 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', horns='stab tin:58-72 bstac:46-58 | 3:.8 4:.8 | - | 6:.7 7:.9 | -',
  k='kit cabasa 0:.3 2:.35 3:.2 4:.3 6:.35 7:.2 ; frame 0:.45 4:.4 ; block 3:.25 | cabasa 0:.3 2:.35 3:.2 4:.3 6:.35 7:.2 ; frame 0:.45 4:.4 7:.3 ; block 1:.2 5:.25', k2='kit rope 1:.25 2:.5 5:.3 6:.5 7:.25 ; war 0:.7 4:.6 ; cabasa 0:.3 2:.35 3:.2 4:.3 6:.35 7:.2 ; triangle 0:.2 | rope 2:.5 3:.25 6:.5 7:.4 ; war 0:.7 4:.6 ; cabasa 0:.3 2:.35 3:.2 4:.3 6:.35 7:.2',
  form='''
  i : - / horns wb k / dyn=.8>1 swell=cymbal
  A : clarinet / wb k pz / dyn=.85>.95
  A : xylo+warm / wb k pz / dyn=.95>1
  B : tin / wb k pn horns / dyn=.95>1.05
  A : ~violins+oboe / wb k2 pn xy / dyn=1.05>1.15
  C : ~cello-1 / wb pz / pad=soft dyn=.75>.85 tempo=.9
  C : ~violins / wb k pn / pad=low dyn=.95>1.1 rit=.25 hold=3
  i : - / k horns / dyn=.6>1 swell=cymbal
  B : bassoon-1>clarinet / wb k pz / dyn=.85>1
  A : piano / wb k pz xy / dyn=1>1.05
  C : ~violins+~violins-1 / wb k2 pn xy / pad=low dyn=1.1>1.2
  B+2 : tin+~viola / wb k2 pn horns / dyn=1.15>1.2
  A+2 : ~violins+xylo+clarinet / wb k2 pn horns / pad=low dyn=1.2>1.3 rit=.35
  z+2 : - / wb k2 xy horns / dyn=1.2>1.3''', end='war: crash: piano:g1,g2,b2,d3,g3 xylo:g5 violins:g4,b4 bone:g2,d3 tin:d5', roll=.01)

piece('skyline-7', 'What the Gargoyle Saw', 'he has told nobody, and he will tell nobody, and it is bothering him',
  film=True, speed=.24, size=8, beat=2, key='B phrygian', hall=(4., .95), orn=0, sway=.02, slow=1.9, air=2.,
  A='f#4:6 g4:2 | f#4:8 | b4:4 a4:4 | g4:6 f#4:2 | e4:4 g4:4 | c5:6 b4:2 | a4:4 g4:4 | f#4:8',
  B='b4:3 c5 d5:4 | e5:3 d5 c5:4 | b4:3 c5 e5:4 | d#5:8 | g5:3 f#5 e5:4 | c5:3 b4 a4:4 | e5:4 c5:4 | b4:8',
  E='d4:8 | d4:8 | d4:8 | e4:8 | b3:8 | e4:8 | c4:8 | d#4:8',
  i='Bm C Bm C', a='Bm Bm Bm C Em C Am B', b='Em Am Em B Em C Am B5', z='Bm C Bm B5',
  bl='arp toll 71-83 r9 | 0:0 | - | - | -', bas='arp cspic 35-52 r1 | 0:0 3:0 4:1 7:0 | 0:0 3:0 5:1 6:2', org='arp pipes 55-75 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', bw='arp bowed 64-83 r9 | 2:2 | - | 4:1 | -', vb='arp vibes 57-76 r7 | 1:3 5:1 | 3:2 6:4',
  far='kit sub 0:.5 ; tamtam 0:.15 | - | war 6:.3 7:.25 | -', k='kit war 0:.9 3:.4 6:.5 ; sub 0:.6 ; clack 4:.35 | war 0:.9 4:.5 ; clack 2:.25 6:.35 ; tenors 7:.4', f=F8,
  form='''
  i : - / bl bw / drone=ground:b1 wind dyn=.35>.55 swell=dread
  A : ~monks-1 / bl far / drone=ground:b1 dyn=.6>.75
  A : bassoon-1+~cello-1 / vb bas far / pad=dark dyn=.75>.9
  B : ~maids / bas org k / dyn=.85>1 fill=f swell=thunder
  B : ~women+~men-1 / bas org k / pad=low bass=tuba:0 dyn=1.05>1.25 fill=f rit=.4 hold=4
  A : tin / bw vb / pad=hum tempo=.88 dyn=.45>.6
  i : - / bas k / dyn=.6>1.1 fill=f swell=dread
  B : ~violins+~cello-1 / bas org k / pad=low+organ with=A@~men-1 dyn=1.15>1.35 fill=f rit=.4 hold=5
  A : ~low_rec / bl bw / drone=ground:b1 wind dyn=.55>.3 rit=.3'''.replace('with=A@~men-1 ', ''), end='toll:b4 ground:b1 pipes:b2,f#3,b3 monks:b2,f#3', roll=.05)

piece('skyline-8', 'Express Elevator, Eighty Floors', 'ears pop at thirty; at sixty nobody is talking; the doors open and there it all is',
  film=True, speed=.158, size=12, beat=3, key='C lydian', hall=(2.4, .9), orn=0, sway=.01, slow=1.7, air=3.,
  A='g4:6 c5:3 d5:3 | e5:9 d5:3 | f#5:6 d5:6 | e5:12 | g5:6 e5:3 c5:3 | d5:9 a4:3 | b4:6 g4:6 | c5:12',
  B='c5:3 e5:3 g5:6 | f#5:3 d5:3 a5:6 | g5:3 e5:3 b5:6 | a5:9 f#5:3 | g5:6 e5:6 | d5:6 g5:6 | f#5:6 a5:6 | g5:12',
  i='C C D C', a='C C D C C D G C', b='C D Em D C G D G', z='C D C C',
  mar='arp marimba 48-79 r1 | 0:0 1:1 2:2 3:1 4:2 5:3 6:2 7:3 8:4 9:3 10:4 11:5', ma2='arp marimba 55-84 r1 | 0:2 2:0 4:1 6:3 8:1 10:2', pn='arp piano 48-84 r3 | 0:0 2:1 4:2 6:3 8:4 10:5 | 0:1 2:2 4:3 6:4 8:5 10:6', vs='arp vspic 62-84 r.8 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3 8:4 9:3 10:2 11:1', bas='arp bspic 28-43 r1 | 0:0 5:0 6:0 11:1', gk='arp glock 79-96 r3 | 0:0 4:1 8:2 | 2:3 6:2 10:1',
  t='kit block 0:.2 6:.2 | block 0:.2 6:.2 9:.12', k='kit war 0:.8 6:.55 ; block 0:.2 3:.15 6:.2 9:.15 ; shake 1:.12 2:.12 4:.12 5:.12 7:.12 8:.12 10:.12 11:.15 ; tenors 11:.35', k2='kit war 0:1 5:.5 6:.7 9:.5 ; sub 0:.7 ; tenors 2:.35 4:.4 8:.4 10:.5 11:.55 ; clack 3:.35 9:.4 | war 0:1 3:.5 6:.7 11:.6 ; sub 0:.7 ; tenors 2:.35 4:.4 7:.4 8:.45 10:.5 ; clack 3:.35 9:.4', f=F12,
  form='''
  i : - / t ma2 / dyn=.45>.6
  i : - / t ma2 mar / dyn=.6>.75
  A : ~warm / t mar pn / dyn=.7>.8
  A+2 : ~clarinet / mar pn k / pad=soft dyn=.8>.9
  B+2 : ~viola+~maids-1 / mar bas k gk / pad=soft dyn=.9>1
  A+4 : ~violins / mar bas k pn / pad=high dyn=1>1.05 fill=f
  i+4 : - / ma2 gk / pad=glass tempo=.8 dyn=.45>.6
  A+5 : ~cello-1 / mar pn t / pad=glass dyn=.7>.95 swell=thunder
  B+5 : ~violins+~cello-1 / mar vs bas k2 / pad=low bass=bspic:0 dyn=1.1>1.25 fill=f rit=.3
  A+7 : ~violins+~women / mar vs bas k2 gk / bass=tuba:0 pad=low+choir dyn=1.3>1.45 fill=f rit=.5 hold=4
  z+7 : - / ma2 gk / pad=glass dyn=.55>.3 tempo=.85'''.replace('~maids-1', '~clarinet'), end='glock:d6 piano:g2,d3,g3,b3,d4,g4 bowed:b5 cello:g2', roll=.1)

piece('skyline-9', 'The Greenhouse at Midnight', 'forty stories up, somebody is growing lemons',
  film=True, speed=.25, size=8, beat=2, key='G lydian', hall=(2.6, .95), orn=.35, sway=.05, slow=1.8, air=1.5,
  A='d5:3 e5 b4:4 | c#5:3 d5 a4:4 | b4:3 c#5 e5:4 | d5:8 | f#5:3 g5 d5:4 | e5:3 f#5 c#5:4 | b4:2 d5:2 c#5:2 a4:2 | b4:8',
  B='e5:4 g5:4 | f#5:6 d5:2 | e5:4 b4:4 | c#5:8 | g5:4 b5:4 | a5:6 f#5:2 | e5:4 d5:4 | a4:4 c#5:4',
  E='g4:8 | e4:8 | g4:8 | f#4:8 | b4:8 | a4:8 | g4:4 e4:4 | g4:8',
  i='G A G A', a='G A Em D G A G/A G', b='Em Bm Em A G D Em A', z='G A G G',
  ka='arp kalimba 62-86 r5 | 0:0 2:2 3:3 5:4 6:2 | 1:1 3:4 4:3 6:5 7:3', hp='arp concert 43-79 r7 | 0:0 2:2 4:4 6:3 | 0:0 1:1 3:3 5:5', dr='arp glock 81-98 r5 | 3:2 | - | 6:1 | 1:3', vb='arp vibes 59-79 r7 | 0:1 4:3 | 2:2 6:4', bas='arp bass 31-47 r5 | 0:0 5:0 | 0:0 4:1',
  t='kit shake 0:.12 2:.1 4:.14 6:.1 | shake 0:.12 2:.1 4:.14 6:.1 7:.08', k='kit frame 0:.5 5:.3 ; shake 0:.14 2:.12 3:.08 4:.16 6:.12 7:.08 ; tap 4:.22',
  form='''
  i : - / dr ka / sea dyn=.4>.55
  A : ocarina / ka t / drone=viola:g3 dyn=.6>.7
  A : ~warm / ka hp t / pad=soft dyn=.7>.8
  B : ~clarinet / hp vb bas k / pad=soft dyn=.8>.95 rit=.2
  A : ocarina>~oboe / ka hp bas k / with=E@~viola dyn=.85>.95
  B : ~violins-1+~maids / hp vb bas k / pad=low dyn=1>1.1 rit=.3 hold=3
  A : kalimba / dr vb / sea pad=glass dyn=.5>.6 tempo=.93
  B : ~cello-1 / hp ka bas / pad=hum dyn=.75>.95
  A : ~warm+~violins / ka hp bas k dr / pad=soft with=E@~cello dyn=1>.8 rit=.4
  z : - / dr ka / sea dyn=.45>.25''', end='kalimba:g4,b4,d5 concert:g2,d3,g3,b3,f#4 maids:d5', roll=.18)

piece('skyline-10', 'Somebody Called for Help', 'third floor, green curtains, and only one of us can fly',
  film=True, speed=.165, size=7, beat=7, key='C minor', hall=(2., .85), orn=0, sway=.01, slow=1.4, air=3.,
  A='g4:3 c5:4 | eb5:3 d5:4 | c5:2 d5 eb5:4 | g5:7 | ab5:3 g5:4 | f5:3 eb5:4 | d5:2 eb5 f5:4 | d5:7',
  B='eb5 g5 bb5 g5:2 eb5:2 | d5 f5 bb5 f5:2 d5:2 | c5 eb5 ab5 eb5:2 c5:2 | b4:3 d5:4 | eb5 g5 c6 g5:2 eb5:2 | f5 ab5 c6 ab5:2 f5:2 | g5:3 f5:2 d5:2 | c5:7',
  C='c5:7 | bb4:7 | ab4:7 | g4:3 bb4:4 | c5:7 | eb5:7 | d5:7 | b4:7',
  E='eb4:7 | g4:7 | g4:7 | bb4:7 | c5:7 | ab4:7 | ab4:7 | b4:7',
  i='C5 C5 Ab G', a='Cm Eb Ab Eb Ab Fm Bb G', b='Eb Bb Ab G Cm Fm G Cm', c='Ab Gm Fm Eb Ab Cm G G', z='Cm Ab G C5',
  sir='arp vtrem 67-80 r3 | 0:0 | 0:1', cs='arp cspic 36-55 r.8 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1', vs='arp vspic 60-82 r.8 | 0:0 0.5:1 1:2 1.5:1 2:3 2.5:2 3:0 3.5:1 4:2 4.5:3 5:4 5.5:3 6:2 6.5:1', bas='arp bspic 24-41 r1 | 0:0 3:0 5:1', pn='arp piano 36-60 r1 | 0:0 1:0 2:1 3:0 5:2 6:1', hits='stab bstac:43-55 hstac:51-63 tstac:31-43 | 0:1 3:.8 5:.8 | 0:1 3:.8',
  t='kit clack 0:.4 3:.35 5:.35 ; sub 0:.5 | clack 0:.4 3:.35 5:.35 6:.25', k='kit war 0:1 3:.6 5:.6 ; clack 0:.4 1:.2 2:.2 3:.35 4:.2 5:.35 6:.25 ; rope 3:.35', k2='kit war 0:1 3:.7 5:.8 ; sub 0:.8 ; tenors 1:.4 2:.5 4:.5 6:.6 6.5:.55 ; clack 0:.4 3:.4 5:.45 ; rope 3:.45 | war 0:1 2:.6 3:.7 5:.8 ; sub 0:.8 ; tenors 1:.4 4:.5 4.5:.45 6:.6 ; clack 0:.4 3:.4 5:.45 ; rope 3:.45 5:.35', f=F7,
  form='''
  i : - / t pn / dyn=.6>.85
  i : - / t pn cs sir / dyn=.85>1.1 fill=f swell=thunder
  A : ~viola+~cello-1 / k cs bas / dyn=.9>1.05 fill=f
  A : tin+~violins-1 / k cs bas hits / dyn=1.05>1.15 fill=f
  B : ~violins / k2 cs vs bas / pad=low dyn=1.1>1.2 fill=f
  C : ~maids+~cello-1 / t pn / pad=trem tempo=.88 dyn=.65>.85 swell=dread
  i : - / t pn cs sir hits / dyn=.8>1.15 fill=f
  A : ~violins+~men-1 / k2 cs vs bas hits / pad=low with=E@~viola dyn=1.15>1.3 fill=f
  C : ~women+~violins / k2 cs bas / pad=low+choir bass=tuba:0 dyn=1.2>1.3 fill=f rit=.2
  B+2 : ~violins+~violins-1 / k2 cs vs bas hits / pad=low dyn=1.25>1.35 fill=f
  A+2 : ~violins+~women+~men-1 / k2 cs vs bas hits / bass=tuba:0 pad=low dyn=1.35>1.4 fill=f
  B+2 : ~maids+~viola / t pn cs / pad=trem dyn=.7>1.1 fill=f swell=thunder
  A+4 : ~violins+~women+~violins-1 / k2 cs vs bas hits / bass=tuba:0 pad=low+choir with=E@~men-1 dyn=1.4>1.45 fill=f rit=.3
  C+4 : ~warm / vs t / pad=soft tempo=.9 dyn=.7>.55 rit=.4''', end='piano:e2,b2,e3,g3,b3 cello:e2 maids:b4 sub:', roll=.06)

piece('skyline-11', 'Slow Dance on the Fire Escape', 'there is room for two, if nobody counts the flowerpots',
  film=True, speed=.235, size=12, beat=3, key='Bb major', hall=(2.2, .85), orn=.2, sway=.05, slow=1.9, air=1.5, levels=dict(kit=-11, bass=-5),
  A='f4:2 bb4 d5:6 c5:2 bb4 | a4:9 g4:3 | c5:2 d5 eb5:6 d5:2 c5 | bb4:12 | d5:2 eb5 f5:6 g5:2 f5 | e5:2 f5 g5:6 e5:3 | eb5:6 c5:3 a4:3 | bb4:12',
  B='g5:9 f5:3 | eb5:6 bb4:6 | f5:9 eb5:3 | d5:6 bb4:6 | e5:6 g5:6 | a5:6 f5:6 | g5:6 eb5:6 | f5:9 a4:3',
  E='d4:12 | f4:12 | g4:12 | d4:12 | bb4:12 | bb4:12 | g4:6 f4:6 | f4:12',
  i='Bbmaj7 Gm7 Cm7 F7', a='Bbmaj7 Dm7 Cm7 Bb6 Gm7 C7 Cm7/F7 Bbmaj7', b='Eb Eb Bb Gm7 C7 Dm Eb F7', z='Bbmaj7 Ebmaj7 Bb6 Bb6',
  pn='stab piano:55-67 piano:62-74 | 3:.5 5:.4 9:.5 | 3:.5 8:.4 9:.45', hp='arp concert 46-77 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 9:3 | 0:0 2:2 3:3 6:4 8:3', vb='arp vibes 62-82 r6 | 6:3 8:2 | 7:4 11:2',
  k='kit cabasa 0:.2 3:.3 5:.15 6:.2 9:.3 11:.15 ; frame 0:.4 6:.25 | cabasa 0:.2 3:.3 5:.15 6:.2 8:.12 9:.3 11:.15 ; frame 0:.4 6:.25 11:.2',
  form='''
  i : - / hp vb / dyn=.45>.6
  A : ~clarinet / pn k / walk dyn=.7>.8
  A : ~clarinet / pn k vb / walk pad=soft with=E@~cello dyn=.8>.9
  B : ~violins-1 / hp pn k / walk pad=soft dyn=.9>1.05 rit=.25 hold=3
  A : piano / k vb / walk dyn=.7>.8 ans=bassoon:48-62
  B : ~violins / hp pn k / walk pad=soft dyn=1>1.15 swell=cymbal rit=.35 hold=4
  A : ~clarinet+~violins-1 / hp vb pn / walk pad=soft with=E@~cello dyn=.95>.6 rit=.45''', end='piano:bb1,f2,d3,a3,c4,f4 vibes:d5 violins:f4', roll=.16)

piece('skyline-12', 'The Searchlights Cross', 'that is the signal; everybody looks at everybody else',
  film=True, speed=.235, size=8, beat=2, key='C major', hall=(2.8, .9), orn=0, sway=.01, slow=1.6, air=3.,
  A='e5:3 d5 c5:4 | g5:6 e5:2 | f5:3 g5 a5:4 | g5:8 | ab5:3 g5 f5:4 | eb5:4 c5:4 | d5:3 e5 f5:2 a5:2 | g5:8',
  B='c5:2 e5:2 g5:4 | b4:2 d5:2 g5:4 | a4:2 c5:2 a5:4 | g5:4 e5:4 | f5:3 e5 d5:4 | e5:3 d5 c5:4 | d5:2 f5:2 a5:2 f5:2 | d5:4 b4:4',
  E='g4:8 | b4:8 | c5:8 | c5:8 | c5:8 | g4:8 | a4:8 | b4:8',
  i='C5 Ab Bb C5', a='C Em F C Fm Cm Dm G', b='C G Am C Dm Am Dm G', z='Ab Bb C C',
  cs='arp cspic 36-55 r.8 | 0:0 0.5:0 1:0 2:1 2.5:0 3:0 4:0 4.5:0 5:0 6:2 7:1', vs='arp vspic 60-81 r.8 | 0:0 0.5:1 1:2 1.5:3 2:2 2.5:1 3:2 3.5:3 4:4 4.5:3 5:2 5.5:1 6:2 6.5:3 7:2 7.5:1', bas='arp bspic 24-41 r1 | 0:0 2:0 4:0 6:1', hits='stab tstac:31-43 bstac:43-55 hstac:52-64 | 0:1 1.5:.7 2:.8 4:.9 | 0:1 4:.8 6:.8 7:.7'.replace('1.5:.7 ', ''), gk='arp glock 79-96 r4 | 0:2 4:3 | 2:1 6:4', hp='arp concert 43-79 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5',
  sn='kit rope 0:.4 1:.2 1.5:.2 2:.35 3:.2 4:.4 5:.2 5.5:.2 6:.35 7:.25 7.5:.25', k='kit rope 0:.4 1:.2 1.5:.2 2:.35 3:.2 4:.4 5:.2 5.5:.2 6:.35 7:.25 7.5:.25 ; war 0:.9 4:.7 ; sub 0:.5', k2='kit rope 0:.45 1:.25 1.5:.25 2:.4 3:.25 4:.45 5:.25 5.5:.25 6:.4 7:.35 7.5:.35 ; war 0:1 3:.6 4:.8 7:.6 ; sub 0:.8 ; crash 0:.5 ; tenors 2:.4 6:.5 6.5:.5 | rope 0:.45 1:.25 1.5:.25 2:.4 3:.25 4:.45 5:.25 5.5:.25 6:.4 7:.35 7.5:.35 ; war 0:1 4:.8 6:.6 ; sub 0:.7 ; tenors 2:.4 5:.45 7:.55', f=F8,
  form='''
  i : - / sn cs / dyn=.4>.8 swell=thunder
  i : - / k cs hits / pad=low dyn=.9>1.15 fill=f
  A : ~viola-1+~cello-1 / k cs / pad=soft dyn=.9>1 fill=f
  A : ~trumpet-1+~violins / k cs bas / pad=low dyn=1.05>1.15 fill=f
  B : ~violins+~viola-1 / k hp bas / pad=low dyn=1>1.1 fill=f rit=.2
  A : ~oboe / hp gk / pad=soft tempo=.88 dyn=.55>.65
  B : ~maids+~cello-1 / hp sn / pad=soft dyn=.65>.95 fill=f swell=thunder
  i : - / k2 cs hits / pad=low bass=tuba:0 dyn=1>1.25 fill=f
  B : ~violins+~women / k2 cs vs bas / pad=low bass=tuba:0 dyn=1.2>1.3 fill=f
  A+2 : ~violins+~women+~men-1 / k2 cs vs bas hits / pad=low+choir bass=tuba:0 with=E@~cello dyn=1.35>1.45 fill=f rit=.45
  z+2 : - / k2 cs vs hits / pad=low+choir bass=tuba:0 dyn=1.4>1.5 fill=f rit=.5''', end='war: sub: crash: tamtam: tuba:d2 bone:d3,a3 cello:d2,a2 men:a3,d4 women:f#4,d5 violins:d5 concert:d2,a2,d3', roll=.01)

piece('skyline-13', 'Third Set in the Basement Bar', 'the ceiling sweats, the bass player has not opened his eyes since ten',
  film=True, speed=.133, size=16, beat=4, key='D dorian', hall=(1.2, .7), orn=.1, sway=.01, slow=1.4, air=2.5, levels=dict(kit=-4.5, bass=-3.5, arp=-6.5),
  A='d5:3 f5:3 g5:2 a5:4 g5:2 f5:2 | d5:3 c5:3 a4:10 | d5:3 f5:3 g5:2 a5:2 c6:2 a5:4 | g5:3 a5:3 g5:2 e5:8 | f5:3 d5:3 c5:2 d5:4 f5:4 | g5:3 e5:3 c5:2 e5:8 | d5:3 c5:3 a4:2 c5:4 e5:4 | d5:12 -:4',
  B='bb4:6 d5:2 f5:8 | e5:6 c5:2 g5:8 | f5:6 d5:2 a5:8 | g5:6 f5:2 d5:8 | bb4:6 d5:2 f5:4 bb5:4 | a5:6 g5:2 e5:8 | f5:4 e5:4 c5:4 a4:4 | c#5:16',
  i='Dm7 G Dm7 G', a='Dm7 Dm7 Dm7 C Dm7 C Am7 Dm7', b='Bb C Dm Gm Bb C F A7', z='Dm7 G Dm7 Dm7',
  bl='arp bass 28-45 r1 | 0:0 3:0 4:3 7:2 10:0 12:1 14:3 | 0:0 3:0 6:2 8:0 11:1 14:2 15:3', pn='stab piano:53-65 piano:62-74 | 2:.7 6:.6 11:.7 | 2:.7 5:.6 10:.7 13:.5', org='stab organ:58-70 | 0:.6 6:.6 | 4:.6 12:.5', vb='arp vibes 62-84 r3 | 0:2 3:3 6:4 10:3 | 2:4 5:3 8:2 12:3 14:4', mar='arp marimba 50-72 r1 | 0:0 2:1 3:2 6:3 8:0 10:1 11:2 14:3',
  sn='kit frame 0:.6 10:.5 ; slap 4:.45 12:.5 ; shake 0:.25 2:.18 4:.25 6:.18 8:.25 10:.18 12:.25 14:.2', cg='kit frame 0:.7 3:.35 10:.6 ; slap 4:.5 12:.55 ; shake 0:.25 2:.18 3:.12 4:.25 6:.18 8:.25 10:.18 11:.12 12:.25 14:.2 ; conga 2:.35 6:.45 7:.3 14:.45 15:.35 ; tumba 8:.4 9:.35 | frame 0:.7 6:.4 10:.6 ; slap 4:.5 12:.55 15:.25 ; shake 0:.25 2:.18 4:.25 6:.18 7:.12 8:.25 10:.18 12:.25 14:.2 ; conga 2:.35 3:.25 6:.45 11:.4 14:.45 ; tumba 7:.35 8:.4',
  solo='kit conga 0:.5 2:.35 3:.4 5:.3 6:.5 9:.4 10:.45 12:.5 14:.45 15:.35 ; tumba 1:.35 4:.4 7:.45 8:.5 11:.4 13:.4 ; quinto 3:.4 6:.5 12:.45 ; frame 0:.7 10:.5 ; shake 0:.2 4:.25 8:.2 12:.25 | conga 0:.5 1:.3 3:.45 6:.5 7:.4 10:.45 13:.5 ; tumba 2:.4 4:.45 8:.5 9:.35 12:.45 15:.5 ; quinto 5:.45 7:.4 11:.5 14:.55 ; frame 0:.7 6:.5 ; shake 0:.2 4:.25 8:.2 12:.25',
  form='''
  i : - / bl / dyn=.6>.7
  i : - / bl sn / dyn=.7>.85
  A : tin / bl sn pn / dyn=.85>.95
  A : tin+clarinet-1 / bl cg pn / dyn=.95>1.05
  B : ~viola / bl cg org / pad=soft dyn=.95>1.05
  A : piano / bl cg org / dyn=.95>1
  i : - / solo / dyn=.75>.95
  i : - / solo bl mar / dyn=.95>1.1
  A : vibes / bl sn / dyn=.7>.8
  B : ~violins+~viola-1 / bl cg pn mar / pad=soft dyn=1.05>1.15
  A : tin+~violins-1 / bl cg pn org vb / dyn=1.15>1.25
  z : - / bl sn vb / dyn=.8>.5''', end='piano:d2,a2,c3,f3,e4 vibes:a4,e5 bass:d2', roll=.06)

piece('skyline-14', 'Steam from the Grates', 'the city breathes out about once a minute; you have to stand still to notice',
  film=True, speed=.185, size=16, beat=4, key='G minor', hall=(2.4, .85), orn=.05, sway=.02, slow=1.9, air=1.5, levels=dict(kit=-6, bass=-4),
  A='d5:6 c5:2 bb4:8 | a4:6 bb4:2 g4:8 | d5:6 f5:2 eb5:8 | d5:16 | g5:6 f5:2 d5:8 | eb5:6 d5:2 c5:8 | bb4:6 a4:2 g4:4 bb4:4 | a4:16',
  B='bb4:8 d5:8 | c5:12 g4:4 | eb5:8 g5:8 | f#5:16 | g5:12 bb5:4 | a5:8 f5:8 | eb5:8 c5:8 | d5:16',
  E='bb4:16 | g4:16 | bb4:16 | f4:16 | d5:16 | g4:16 | g4:16 | f#4:16',
  i='Gm9 Ebmaj7', a='Gm Cm Eb Bb Gm Cm Eb D', b='Gm Cm Eb D Gm F Cm D', z='Gm9 Ebmaj7 Gm Gm',
  bl='arp bass 28-43 r2 | 0:0 7:0 10:1 | 0:0 6:0 11:2 14:1', vb='arp vibes 58-81 r7 | 2:2 5:3 10:4 | 3:3 8:1 13:4', pn='arp piano 55-82 r7 | 0:2 6:4 | 4:3 12:5', bw='arp bowed 66-86 r9 | 0:2 | 8:1', cs='arp cspic 43-62 r1 | 0:0 3:1 6:2 8:0 11:1 14:2',
  sn='kit sub 0:.6 7:.35 ; cabasa 0:.15 2:.12 4:.2 6:.12 8:.15 10:.12 12:.2 14:.12', k='kit sub 0:.7 7:.4 10:.5 ; slap 4:.4 12:.45 ; cabasa 0:.2 2:.15 3:.1 4:.2 6:.15 8:.2 10:.15 12:.2 14:.15 15:.12 ; tap 9:.15 | sub 0:.7 6:.4 10:.5 ; slap 4:.4 12:.45 15:.2 ; cabasa 0:.2 2:.15 4:.2 6:.15 7:.1 8:.2 10:.15 12:.2 14:.15 ; brake 14:.12', k2='kit war 0:.9 7:.5 10:.6 ; sub 0:.7 ; clack 4:.5 12:.55 ; tenors 14:.4 15:.45 ; cabasa 0:.2 2:.15 4:.2 6:.15 8:.2 10:.15 12:.2 14:.15',
  form='''
  i : - / bw / sea dyn=.4>.55
  i : - / bw sn vb / dyn=.55>.7
  A : ~clarinet-1 / bl sn vb / dyn=.7>.85
  A : ~maids / bl k pn / dyn=.85>.95
  B : ~cello-1 / bl k vb / pad=soft dyn=.9>1.05 rit=.15
  A : tin / bw pn / pad=glass dyn=.55>.65 tempo=.95
  B : ~violins+~cello-1 / bl k2 cs pn / pad=low dyn=1.05>1.2 swell=thunder rit=.2
  A : ~women+~viola-1 / bl k2 cs vb / pad=low with=E@~men-1 dyn=1.2>1.1 rit=.25
  z : - / bw sn vb / sea dyn=.6>.3''', end='vibes:g3,d4,a4 bass:g1 bowed:d5 piano:g2,bb3,f4', roll=.18)

piece('skyline-15', 'The Villain Has a Very Nice View', 'and excellent taste in carpets, and a chair that turns around slowly',
  film=True, speed=.215, size=8, beat=2, key='A harm', hall=(1.9, .8), orn=.2, sway=.02, slow=1.6, air=2., levels=dict(bass=-5),
  A='e4:3 f4 e4:2 a4:2 | c5:3 b4 a4:4 | d5:3 c5 b4:2 a4:2 | g#4:8 | f4:3 g4 a4:2 c5:2 | e5:3 d5 c5:4 | b4:2 c5:2 d5:2 g#4:2 | a4:8',
  B='c5:2 e5:4 d5:2 | b4:2 d5:4 c5:2 | a4:2 c5:4 b4:2 | g#4:4 e4:4 | f5:2 a5:4 g5:2 | e5:2 g5:4 f5:2 | d#5:3 e5 f5:2 d#5:2 | e5:8',
  E='c4:8 | e4:8 | f4:8 | e4:8 | c4:8 | e4:8 | f4:4 d4:4 | c4:8', F='e4:8 | g4:8 | e4:8 | b3:8 | d5:8 | c5:8 | a4:8 | g#4:8',
  i='Am F B7 E', a='Am Am Dm E F Am E7 Am', b='Am G F E Dm C F E', z='Am F E Am',
  tg='stab cello:45-57 apizz:57-69 vpizz:64-76 | 0:1 2:.6 4:.8 6:.7 | 0:1 2:.6 4:.8 7:.8', hc='arp harpsi 52-78 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2 | 0:0 2:2 3:3 4:4 6:3', bas='arp bass 28-45 r1 | 0:0 3:1 4:0 6:2', gk='arp glint 0-1 r1 | 0:0'.replace('glint 0-1', 'glock 80-94'), vb='arp vibes 57-79 r5 | 1:2 3:3 6:1 | 2:4 5:2',
  t='kit sticks 0:.25 3:.2 4:.25 6:.2 ; frame 0:.4', k='kit frame 0:.7 3:.35 4:.55 6:.4 ; rim 2:.25 6:.3 ; tamb 4:.15 | frame 0:.7 4:.55 7:.4 ; rim 2:.25 6:.3 7:.25', k2='kit war 0:.9 3:.5 4:.6 ; sub 0:.6 ; clack 2:.35 6:.45 ; tenors 5:.35 7:.5 ; tamb 4:.2',
  form='''
  i : - / t bas / dyn=.6>.75
  A : bassoon / t tg / dyn=.75>.85
  A : clarinet-1 / tg bas k / with=E@~viola dyn=.85>.95
  B : fiddle / tg bas k / pad=soft dyn=.95>1.05 rit=.25 hold=3
  A : harpsi / vb t gk / pad=glass dyn=.65>.75
  B : ~cello / hc bas k / pad=soft dyn=.9>1.05
  A : ~violins+~violins-1 / tg hc bas k2 / pad=low with=E@~men dyn=1.1>1.25 rit=.2 hold=2
  B : ~women+~violins / tg hc bas k2 / pad=low+choir with=F@~cello dyn=1.25>1.35 rit=.4 hold=5
  A : bassoon>clarinet-1 / t bas / dyn=.7>.55 rit=.5''', end='harpsi:a2,e3,a3,c4 cello:a2 glock:a5 gong:', roll=.05)

piece('skyline-16', 'Snow Falls on the Billboards', 'the toothpaste lady has a white hat now, and is still smiling',
  film=True, speed=.24, size=6, beat=2, key='E major', hall=(3., .95), orn=.1, sway=.05, slow=1.9, air=2.,
  A='b4:4 g#4:2 | a4:4 f#4:2 | g#4:2 b4:2 e5:2 | d#5:6 | c#5:4 b4:2 | a4:4 c#5:2 | b4:2 a4:2 g#4:2 | f#4:6 | b4:4 g#4:2 | c#5:4 a4:2 | b4:2 e5:2 g#5:2 | f#5:6 | e5:4 c#5:2 | a4:4 f#4:2 | g#4:2 a4:2 d#4:2 | e4:6',
  B='e5:2 g#5:4 | d#5:2 f#5:4 | c#5:2 e5:4 | b4:6 | c5:2 e5:4 | g5:4 e5:2 | f#5:4 d#5:2 | b4:6',
  E='e4:6 | c#4:6 | e4:6 | f#4:6 | e4:6 | c#4:6 | e4:6 | d#4:6 | e4:6 | e4:6 | e4:6 | d#4:6 | e4:6 | c#4:6 | b3:6 | b3:6',
  i='E A E B', a='E A E B C#m A E B E A E B C#m F#m B E', b='E B C#m E C C B B', z='E A E E',
  gk='arp glock 80-99 r5 | 0:0 2:2 3:3 | 1:1 4:4', cel='arp glock 76-92 r4 | 0:2 1:1 2:3 3:2 4:4 5:3', hp='arp concert 40-76 r7 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:2 3:4 4:3', bw='arp bowed 68-88 r9 | 0:2 | - | 3:1 | -', bas='arp bass 28-44 r5 | 0:0', pz='stab vpizz:64-76 apizz:56-68 | 2:.45 4:.4', bl='arp chime 71-88 r8 | 0:1 | - | 3:2 | -',
  t='kit sleigh 0:.12 2:.06 4:.08 | sleigh 0:.12 3:.07 4:.08', k='kit sleigh 0:.14 2:.07 4:.1 ; frame 0:.5 4:.25', k2='kit sleigh 0:.16 2:.08 4:.12 ; war 0:.7 4:.35 ; triangle 0:.2 ; tap 2:.2 5:.2',
  form='''
  i : - / bw gk / wind dyn=.4>.55
  A : ~warm / hp gk / dyn=.6>.75
  A : ~maids / hp cel t / pad=soft with=E@~monks dyn=.75>.85
  B : ~viola / hp bas t bl / pad=soft dyn=.8>.95 rit=.25 hold=2
  A : ~violins / hp pz bas k / pad=low with=E@~cello dyn=.95>1.1
  B : ~women / hp cel bas k2 / pad=low with=B@~violins dyn=1.1>1.2 rit=.35 hold=3
  A : ~clarinet / gk bw / pad=glass dyn=.65>.45 rit=.45
  z : - / bw gk / wind dyn=.4>.25''', end='glock:e6,b6 concert:e2,b2,e3,g#3,b3 maids:e4,b4', roll=.16)

piece('skyline-17', 'Capes Mended While You Wait', 'no questions, no names, and no, it was not the dry cleaner',
  film=True, speed=.158, size=8, beat=2, key='F major', lilt=(0, .04), hall=(1.4, .75), orn=.25, sway=.015, slow=1.5, air=2.5, levels=dict(bass=-6),
  A='c4:2 f4 a4 c5:2 a4:2 | bb4 a4 g4 f4 e4:4 | c4:2 e4 g4 bb4:2 g4:2 | a4:3 g4 f4:4 | d4:2 f4 bb4 d5:2 bb4:2 | c5 bb4 a4 g4 f4:4 | g4:2 b4:2 d5 c5 b4 g4 | c5:6 -:2',
  B='a4 c5 f5:2 e5:2 c5:2 | d5 f5 a5:2 g5:4 | bb4 d5 g5:2 f5:2 d5:2 | c5:3 d5 c5:4 | a4 c5 f5:2 g5:2 a5:2 | bb5:2 g5:2 d5:4 | e5 g5 bb5:2 g5:2 e5:2 | f5:6 -:2',
  E='a4:8 | bb4:4 g4:4 | g4:8 | c5:4 a4:4 | bb4:8 | a4:8 | d5:8 | e4:8',
  i='F C F C', a='F Gm/C C7 F Bb F G C', b='F Dm Gm F F Gm C7 F', z='F C7 F F',
  oom='arp pizz 36-53 r1 | 0:0 4:1', pah='stab vpizz:65-77 apizz:57-69 | 2:.7 6:.6 | 2:.7 6:.6 7:.4', xy='arp xylo 72-91 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', st='stab gstac:41-53 kstac:57-69 ostac:65-77 | 0:.7 3:.6 4:.7 | 2:.7 6:.7', sew='kit clack 0:.1 0.5:.06 1:.08 1.5:.06 2:.1 2.5:.06 3:.08 3.5:.06',
  k='kit block 2:.2 6:.25 ; frame 0:.5 4:.4 ; triangle 0:.12 | block 2:.2 5:.15 6:.25 ; frame 0:.5 4:.4 ; tap 7:.25', k2='kit rope 2:.35 6:.35 7:.25 ; frame 0:.7 4:.55 ; tamb 2:.15 4:.12 6:.2 ; block 1:.15 5:.2 | rope 2:.35 5:.2 6:.35 ; frame 0:.7 4:.55 7:.35 ; tamb 2:.15 4:.12 6:.2',
  form='''
  i : - / sew oom / dyn=.6>.75
  A : bassoon / oom pah / dyn=.8>.9
  A : bassoon+clarinet / oom pah sew / dyn=.85>.95
  B : warm / oom pah k / dyn=.9>1
  A : tin / oom st k / dyn=.95>1 rit=.15 hold=2
  B : ~violins / oom pah xy k / pad=soft dyn=1>1.1
  A : ~viola+clarinet / oom pah xy k / dyn=1>1.05
  B : oboe>bassoon / oom pah sew / dyn=.85>.95
  i : - / sew st / dyn=.6>.8
  A+2 : bassoon>clarinet / oom pah sew / dyn=.8>.9
  B+2 : warm+piccolo+1 / oom pah k xy / dyn=.95>1.05
  A+2 : ~violins+bassoon / oom st k2 / with=E@~viola dyn=1.1>1.2
  B+2 : ~violins+piccolo+1+clarinet / oom pah xy k2 st / pad=soft dyn=1.2>1.3 tempo=1.06 rit=.3''', end='xylo:g5,b5 pizz:g2,d3 bassoon:g2 clarinet:b4 violins:g5,d5 frame: triangle:', roll=.01)

piece('skyline-18', 'Pigeon Fugue in Three Voices', 'the first one says something; the second one says it back; the third one has brought bread',
  film=True, speed=.2, size=8, beat=2, key='D minor', hall=(1.8, .85), orn=.15, sway=.015, slow=1.8, air=2., levels=dict(second=-3, more=-3),
  A='d5:2 a4:2 f5:2 e5 d5 | c#5:2 e5:2 a5:2 g5:2 | f5 e5 d5:2 bb5:2 a5 g5 | a5:4 f5:4 | e5:2 g5:2 c5:2 e5:2 | d5:2 f5:2 bb4:2 d5:2 | c5 bb4 a4:2 g4:2 e5:2 | d5:8',
  H='f4 g4 a4:2 d4:4 | e4:2 a4:2 c#5:4 | d5:2 bb4:2 g4:2 bb4:2 | c5:2 a4:2 d5 c5 a4:2 | g4:4 c5 d5 e5:2 | f4:4 bb4 c5 d5:2 | e4:2 f4:2 bb4:2 c#5:2 | a4:8',
  K='d4:4 a3:4 | a3:4 e4:4 | bb3:4 g3:4 | f3:4 a3:4 | c4:4 g3:4 | bb3:4 f3:4 | a3:4 c#4:4 | d4:8',
  C='f5:4 c5:4 | a5:6 g5:2 | f5:4 d5:4 | e5:8 | bb4:4 d5:4 | g5:6 f5:2 | e5:4 a4:4 | c#5:8',
  D='d5 e5 f5 g5 a5:2 f5:2 | e5 f5 g5 e5 c#5:2 a4:2 | bb4 c5 d5 e5 f5:2 d5:2 | c5 d5 e5 f5 a5:4 | g5 a5 bb5 g5 e5:2 c5:2 | f5 g5 a5 f5 d5:2 bb4:2 | e5:2 g5:2 a5:2 c#5:2 | d5:8',
  a='Dm A Gm F C Bb A7 Dm', c='F F Bb C Gm Gm A A', d='Dm A Bb F C Bb A7 Dm', h='Dm A Gm F C Bb A7 Dm',
  pz='arp pizz 38-55 r1 | 0:0 2:1 4:2 6:1', bas='arp cspic 38-55 r1 | 0:0 2:1 4:0 6:2', hc='arp harpsi 50-74 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3', hp='arp concert 41-72 r5 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  t='kit tap 0:.15 2:.1 4:.12 6:.1', k='kit frame 0:.5 4:.35 ; tap 2:.2 6:.2 7:.12 ; tamb 4:.1', k2='kit war 0:.7 4:.45 ; tenors 3:.25 6:.35 7:.4 ; tap 2:.25 5:.2 ; triangle 0:.15',
  form='''
  A : clarinet / t / dyn=.6>.7
  A : oboe / pz / with=H@clarinet dyn=.7>.8
  A : warm / pz t / with=H@clarinet dyn=.8>.9
  C : ~viola / hp k / pad=soft dyn=.8>.95 rit=.2
  D : oboe>clarinet / hc pz t / with=K@bassoon dyn=.85>.95
  A : ~violins / bas k hc / with=H@~viola dyn=.95>1.1
  C : ~maids+~cello / hp t / pad=glass tempo=.9 dyn=.65>.85 rit=.25 hold=2
  D : ~violins / bas k2 hc / with=K@~cello pad=soft dyn=1.05>1.2
  A : ~violins+oboe / bas k2 hc / with=H@~viola+clarinet pad=low dyn=1.2>1.3
  A : ~violins+~women / bas k2 hc / with=K@~cello+bassoon pad=low dyn=1.3>1.35 rit=.55 hold=3
  D : clarinet / pz / dyn=.7>.5 rit=.5''', end='harpsi:d3,a3,d4,f#4 pizz:d2 clarinet:d4 oboe:a4 warm:f#5', roll=.03)

piece('skyline-19', 'Hold the Bridge', 'eleven cars, one bus, and a great deal of rivets that have changed their minds',
  film=True, speed=.165, size=10, beat=2, key='F minor', hall=(2.7, .9), orn=0, sway=.005, slow=1.6, air=3.,
  A='f4:3 ab4:3 c5:4 | eb5:6 db5:4 | c5:3 ab4:3 bb4:4 | c5:10 | f4:3 ab4:3 db5:4 | f5:6 eb5:4 | db5:3 c5:3 bb4:4 | g4:6 c5:4',
  B='ab5:6 g5:4 | f5:6 c5:4 | db5:6 f5:4 | eb5:10 | f5:6 ab5:4 | g5:6 eb5:4 | f5:3 g5:3 ab5:4 | g5:6 e5:4',
  E='c5:10 | ab4:10 | f4:10 | e4:10 | ab4:10 | ab4:10 | f4:10 | e4:10', F='c5:10 | ab4:10 | f4:10 | bb4:10 | db5:10 | bb4:10 | db5:10 | c5:10',
  i='F5 Db F5 C', a='Fm Ab Fm C Db Db Bbm C', b='Fm Fm Db Eb Db Eb Bbm C', z='Fm Db C F',
  cs='arp cspic 36-55 r.8 | 0:0 1:0 2:1 3:0 4:0 5:2 6:0 7:1 8:0 9:2', bas='arp bspic 28-42 r1 | 0:0 3:0 6:0 8:1', vs='arp vspic 60-81 r.8 | 0:0 0.5:1 1:2 1.5:1 2:3 2.5:2 3:0 3.5:1 4:2 4.5:1 5:3 5.5:2 6:1 6.5:2 7:3 7.5:4 8:3 8.5:2 9:1 9.5:2', br='stab tstac:29-41 bstac:41-53 hstac:53-65 | 0:1 3:.9 6:.9 8:.8 | 0:1 3:.9', ch='stab chant:48-60 shout:60-72 | 0:1 3:.8 6:.9 8:.7 | 0:1 6:.9',
  t='kit sub 0:.7 ; anvil 6:.2 | war 8:.4 9:.35 ; anvil 3:.15', k='kit war 0:1 3:.8 6:.8 8:.5 ; clack 0:.3 2:.2 3:.3 5:.2 6:.35 8:.3 ; anvil 6:.2 | war 0:1 3:.8 6:.8 ; tenors 7:.4 8:.5 9:.55 ; clack 0:.3 3:.3 6:.35', k2='kit war 0:1 3:.9 6:.9 8:.7 ; sub 0:.9 ; tenors 1:.4 2:.5 4:.45 5:.5 7:.5 9:.6 ; anvil 6:.35 ; crash 0:.3 | war 0:1 3:.9 6:.9 8:.7 ; sub 0:.9 ; tenors 1:.4 2:.5 4:.45 5:.5 7:.5 7.5:.5 8.5:.55 9:.6 9.5:.6 ; anvil 6:.35', f=F10,
  form='''
  i : - / t / pad=dark dyn=.5>.8 swell=thunder
  i : - / t cs / dyn=.8>1.05 fill=f swell=dread
  A : ~men+~cello / k cs bas / dyn=.95>1.1 fill=f
  A : ~violins+~viola / k cs bas br / with=E@~men dyn=1.1>1.2 fill=f
  B : ~women+~violins-1 / k cs bas / pad=low with=F@~cello dyn=1.1>1.25 fill=f rit=.3 hold=4
  A : ~maids / t / pad=trem tempo=.85 dyn=.55>.75
  i : - / k cs vs ch / dyn=.8>1.25 fill=f swell=thunder
  B : ~violins+~women / k2 cs vs bas br / pad=low bass=tuba:0 with=F@~men dyn=1.25>1.35 fill=f
  A+1 : ~violins+~men+~cello / k2 cs vs bas ch br / bass=tuba:0 pad=low dyn=1.35>1.4 fill=f
  B+1 : ~violins+~women+~viola / k2 cs vs bas br / pad=low+choir bass=tuba:0 with=F@~men dyn=1.4>1.5 fill=f rit=.45''', end='war: sub: tamtam: tuba:f#1 bone:f#2,c#3 cello:f#2,c#3 men:c#4,f#3 women:a#4,f#5 violins:a#5', roll=.01)

piece('skyline-20', 'Letters Left under the Door', 'the handwriting changes slowly over the years; the name on the front does not',
  film=True, speed=.27, size=8, beat=2, key='C# minor', hall=(2., .85), orn=.1, sway=.07, slow=2., air=1.5, levels=dict(arp=-7.5),
  A='g#4:3 a4 g#4:2 e4:2 | c#5:4 b4:4 | a4:3 b4 a4:2 f#4:2 | g#4:8 | g#4:3 a4 b4:2 c#5:2 | e5:4 d#5:4 | c#5:2 a4:2 f#4:2 a4:2 | g#4:8',
  B='e5:4 c#5:4 | d#5:4 b4:4 | c#5:4 a4:4 | b4:6 g#4:2 | a4:4 c#5:4 | g#4:4 e5:4 | d#5:4 c#5:2 b#4:2 | c#5:8',
  E='e4:8 | e4:8 | c#4:8 | d#4:8 | e4:8 | g#4:8 | c#4:8 | d#4:8', F='g#4:8 | f#4:8 | e4:8 | e4:8 | f#4:8 | c#5:8 | f#4:8 | e4:8',
  i='C#m A C#m G#', a='C#m C#m F#m G# C#m E F#m G#', b='C#m B A E F#m C#m G# C#m', z='C#m A C#m C#m',
  pn='arp piano 37-64 r5 | 0:0 1:2 2:3 3:4 4:3 5:2 6:4 7:3 | 0:0 1:1 2:3 3:4 4:5 5:4 6:3 7:2', p2='arp piano 37-61 r7 | 0:0 2:2 4:3 6:2', hp='arp concert 40-73 r7 | 0:0 2:2 3:3 4:4 6:5', bas='arp ground 28-41 r9 | 0:0', bw='arp bowed 68-85 r9 | 0:2 | - | 4:1 | -',
  t='kit tap 0:.08 4:.06', k='kit sub 0:.4 ; tap 4:.12 6:.1',
  form='''
  i : - / p2 / dyn=.5>.6
  A : piano / p2 / dyn=.6>.7
  A : ~cello / pn / dyn=.7>.8 rit=.2
  B : ~viola / pn bas / pad=soft with=F@~cello dyn=.8>.95 rit=.3 hold=3
  A : piano / hp bw / with=E@~monks dyn=.6>.7
  B : ~violins / pn hp bas k / pad=low with=F@~cello dyn=.95>1.15 swell=cymbal rit=.4 hold=4
  A : ~cello / pn / pad=hum dyn=.75>.6 rit=.25
  z : - / p2 bw / dyn=.45>.3 rit=.4''', end='piano:c#2,g#2,e3,g#3,c#4 bowed:g#5 cello:c#3', roll=.18)

piece('skyline-21', 'The Night Desk at the Paper', 'deadline at two; it is ten past one; somebody has eaten the headline',
  film=True, speed=.148, size=12, beat=3, key='G minor', hall=(1.4, .75), orn=.1, sway=.01, slow=1.5, air=2.5, levels=dict(bass=-4.5, kit=-6),
  A='d5:2 g5 bb5:3 a5:2 g5 d5:3 | eb5:2 g5 c5:3 eb5:3 -:3 | c5:2 f5 a5:3 g5:2 f5 c5:3 | d5:2 f5 bb4:3 d5:6 | eb5:2 g5 bb5:3 g5:2 eb5 d5:3 | c5:2 eb5 g5:3 f5:2 eb5 c5:3 | a4:2 c5 eb5:3 f#5:6 | g5:9 -:3',
  B='bb5:6 f5:6 | a5:6 f5:6 | g5:6 d5:6 | f5:6 d5:6 | eb5:6 g5:6 | d5:6 bb4:6 | c5:6 e5:6 | f#5:6 a5:6',
  E='bb4:12 | g4:12 | a4:12 | f4:12 | bb4:12 | g4:12 | f#4:12 | d4:12',
  i='Gm Eb Cm D7', a='Gm Cm F Bb Eb Cm D7 Gm', b='Bb F Gm Bb Eb Gm C7 D7', z='Gm Cm D7 G5',
  pn='stab piano:53-65 piano:60-72 | 2:.5 5:.6 9:.5 | 3:.6 8:.6 11:.45', mar='arp marimba 53-77 r1 | 0:0 2:1 3:2 5:3 6:2 8:1 9:3 11:2', vb='arp vibes 60-82 r3 | 2:2 3:3 8:4 | 0:4 5:3 9:2', hits='stab tin:60-72 bstac:46-58 hstac:53-65 | 0:.9 5:.8 | 8:.8 9:.8',
  ty='kit block 0:.12 1:.08 2:.1 4:.12 5:.1 6:.08 8:.12 9:.1 10:.08 ; triangle 11:.2 | block 0:.12 2:.1 3:.08 5:.12 6:.1 7:.08 9:.1 11:.12', k='kit cabasa 0:.25 3:.35 5:.18 6:.25 9:.35 11:.2 ; frame 0:.6 5:.25 6:.45 ; sticks 3:.3 9:.35 ; block 1:.1 4:.1 7:.12 10:.1 | cabasa 0:.25 3:.35 5:.18 6:.25 9:.35 11:.2 ; frame 0:.6 6:.45 8:.3 ; sticks 3:.3 9:.35 11:.25 ; triangle 11:.15', k2='kit rope 3:.4 5:.2 9:.45 11:.3 ; war 0:.8 6:.6 8:.4 ; cabasa 0:.25 3:.35 5:.18 6:.25 9:.35 11:.2 ; tenors 10:.35 11:.4 | rope 3:.4 8:.25 9:.45 ; war 0:.8 5:.45 6:.6 ; cabasa 0:.25 3:.35 5:.18 6:.25 9:.35 11:.2',
  form='''
  i : - / ty / dyn=.55>.65
  i : - / ty vb / walk dyn=.65>.85
  A : clarinet / ty vb / walk dyn=.85>.95
  A : tin / k pn / walk dyn=.95>1
  B : ~viola / k pn mar / walk pad=soft dyn=.95>1.05
  A : piano / k / walk dyn=.9>1
  i : - / ty hits / walk dyn=.8>1.05
  B : ~violins / k2 mar pn / walk pad=soft dyn=1.05>1.15 rit=.15
  A : xylo+clarinet / ty mar / walk dyn=.85>.95
  A : ~violins+tin / k2 pn hits mar / walk with=E@~viola dyn=1.15>1.3 rit=.2''', end='piano:g1,g2,d3,bb3,f4 tin:d5 xylo:g5 bone:g2 war: triangle:', roll=.01)

piece('skyline-22', 'The Mask Comes Off at Home', 'keys, shoes, soup; nobody here has to be saved until morning',
  film=True, speed=.275, size=8, beat=2, key='Eb major', hall=(2., .85), orn=.15, sway=.06, slow=1.9, air=1.5,
  A='g4:3 ab4 bb4:4 | c5:3 bb4 g4:4 | ab4:3 bb4 c5:2 eb5:2 | bb4:8 | g4:3 ab4 bb4:2 eb5:2 | d5:3 c5 g4:4 | ab4:2 g4:2 f4:2 d4:2 | eb4:8',
  B='c5:4 eb5:4 | d5:6 bb4:2 | c5:4 ab4:4 | g4:8 | ab4:4 c5:4 | bb4:4 g4:2 eb5:2 | c5:2 d5:2 eb5:2 a4:2 | bb4:8',
  E='eb4:8 | eb4:8 | c4:8 | d4:8 | eb4:8 | eb4:8 | c4:4 bb3:4 | bb3:8', F='eb4:8 | f4:8 | f4:8 | eb4:8 | f4:8 | eb4:8 | eb4:8 | d4:8',
  i='Eb Ab Eb Bb', a='Eb Cm Ab Bb Eb Cm Fm/Bb Eb', b='Ab Bb Fm Cm Fm Eb F7 Bb', z='Eb Ab Eb Eb',
  lu='arp lute 51-74 r4 | 0:0 1:2 2:3 3:4 4:1 5:3 6:4 7:3 | 0:0 1:2 2:3 3:2 4:4 5:3 6:2 7:3', hp='arp harp 44-74 r5 | 0:0 2:2 3:3 4:4 6:3', bas='arp bass 27-43 r6 | 0:0 | 0:0 6:1', vb='arp vibes 62-82 r7 | 2:3 5:2 | - | 1:4 | -', t='kit tap 0:.1 4:.12 6:.07', k='kit frame 0:.4 4:.22 ; tap 2:.12 6:.14 ; shake 0:.1 2:.07 4:.1 6:.07',
  form='''
  i : - / lu / dyn=.5>.6
  A : ~viola / lu / dyn=.65>.75
  A : ~clarinet / lu bas t / with=E@~viola dyn=.75>.85
  B : ~cello / hp lu bas / pad=soft with=F@~viola-1 dyn=.8>.95 rit=.25 hold=2
  A : lute / hp vb / pad=hum dyn=.6>.7
  B : ~violins / hp lu bas k / pad=soft with=F@~cello dyn=.95>1.1 rit=.3 hold=3
  A : ~viola+~warm / lu bas k / with=E@~cello dyn=.95>.7 rit=.3
  z : - / lu vb / dyn=.45>.3 rit=.5'''.replace('F@~viola-1', 'F@~viola'), end='lute:eb3,bb3,eb4,g4 vibes:bb4,eb5 cello:eb2', roll=.18)

piece('skyline-23', 'Thunder Two Streets Over', 'count after the flash; there was no time to count',
  film=True, speed=.178, size=9, beat=3, key='C minor', hall=(3., .9), orn=0, sway=.005, slow=1.5, air=3., levels=dict(kit=-1),
  A='c4:3 eb4:3 g4:3 | f4:6 eb4:3 | d4:3 f4:3 ab4:3 | g4:9 | c5:3 bb4:3 g4:3 | ab4:6 f4:3 | eb4:3 d4:3 b3:3 | c4:9',
  B='g4:9 | ab4:6 c5:3 | bb4:9 | g4:9 | eb5:9 | d5:6 c5:3 | b4:9 | d5:6 g4:3',
  E='g4:9 | c5:9 | ab4:9 | b4:9 | eb5:9 | c5:9 | g4:9 | g4:9',
  i='C5 C5 C5 C5', a='Cm Fm Ddim G Cm Fm G Cm', b='Cm Fm Eb Cm Ab Fm G G', z='C5 C5 C5 C5',
  cs='arp cspic 36-55 r.9 | 0:0 1:0 2:0 3:1 4:0 5:0 6:2 7:0 8:1', bas='arp bspic 24-40 r1 | 0:0 3:0 6:0 8:0', br='stab tstac:29-41 bstac:41-53 | 0:1 6:.8 | 0:1 3:.7 8:.8', ch='stab chant:48-60 | 0:1 3:.6 6:.8 | 0:1 4:.7 6:.9',
  r1='kit thunder 0:.4 | - | sub 0:.5 ; tamtam 0:.12 | -', d1='kit tenors 0:.5 1:.25 2:.3 3:.45 4:.25 5:.3 6:.5 7:.3 8:.35 ; sub 0:.7 | tenors 0:.5 1:.25 2:.3 3:.45 4:.3 4.5:.3 5:.35 6:.5 7:.3 7.5:.35 8:.4 ; sub 0:.7', d2='kit war 0:1 4:.6 6:.8 ; tenors 0:.5 1:.3 2:.35 3:.5 4:.3 5:.35 6:.55 7:.35 8:.4 ; clack 3:.3 7:.25 ; sub 0:.8 | war 0:1 3:.6 6:.8 8:.7 ; tenors 0:.5 1:.3 1.5:.3 2:.35 3:.5 4:.3 5:.35 5.5:.35 6:.55 7:.35 7.5:.4 8:.45 ; clack 3:.3 6:.3 ; sub 0:.8',
  d3='kit war 0:1 2:.6 4:.7 6:.9 8:.7 ; tenors 0:.55 0.5:.35 1:.4 2:.45 3:.55 3.5:.35 4:.4 5:.45 6:.6 6.5:.4 7:.45 8:.5 ; clack 0:.4 3:.4 6:.45 ; sub 0:.9 ; crash 0:.35 | war 0:1 3:.8 6:.9 7:.7 ; tenors 0:.55 1:.4 1.5:.4 2:.45 3:.55 4:.4 4.5:.4 5:.45 6:.6 7:.45 7.5:.5 8:.55 8.5:.6 ; clack 0:.4 3:.4 6:.45 ; sub 0:.9', f=F9,
  form='''
  i : - / r1 / sea wind drone=ground:c2 dyn=.4>.6
  i : - / d1 / dyn=.6>.85
  A : ~monks / d1 / dyn=.75>.9
  i : - / d2 cs / dyn=.8>1.05 fill=f
  A : ~men+~cello / d2 cs bas / dyn=1>1.15 fill=f
  B : ~maids / d1 / pad=dark dyn=.8>1 swell=thunder
  A : ~low_rec / d1 / wind pad=hum dyn=.6>.85
  i : - / d3 ch / dyn=.95>1.2 fill=f
  A : ~men+~cello+~viola / d3 cs bas br / with=E@~women dyn=1.2>1.3 fill=f
  B : ~women+~violins / d3 cs bas ch / pad=low bass=tuba:0 dyn=1.25>1.35 fill=f
  A+2 : ~men+~violins+~cello / d3 cs bas br ch / bass=tuba:0 pad=low with=E@~women dyn=1.35>1.45 fill=f rit=.35 hold=5
  i+2 : - / r1 / sea wind drone=ground:d2 dyn=.6>.3''', end='tamtam: thunder: ground:d2 monks:d3,a3 cello:d2', roll=.02)

piece('skyline-24', 'Sunrise Comes Up the Avenue', 'first the antennas, then the water tanks, then, finally, the man with the newspapers',
  film=True, speed=.21, size=12, beat=3, key='D major', hall=(3., .95), orn=.05, sway=.03, slow=1.9, air=3.,
  A='a4:6 d5:6 | c#5:6 a4:6 | b4:6 d5:3 e5:3 | f#5:12 | g5:6 f#5:3 e5:3 | d5:6 f#5:6 | e5:6 b4:3 c#5:3 | d5:12',
  B='f#5:6 a5:6 | g#5:9 e5:3 | g5:6 b5:6 | a5:12 | f#5:6 d5:6 | e5:6 g5:6 | f#5:3 e5:3 d5:6 | e5:12',
  E='f#4:12 | e4:12 | g4:12 | a4:12 | b4:12 | a4:12 | g4:12 | f#4:12', F='d5:12 | b4:12 | d5:12 | d5:12 | b4:12 | b4:12 | a4:12 | c#5:12',
  i='D D G D', a='D A G D Em Bm Em/A D', b='D E G D Bm Em D/A A', z='D G D D',
  pn='arp piano 38-78 r6 | 0:0 2:2 3:3 5:4 6:5 8:4 9:3 11:2 | 0:0 2:3 3:4 5:5 6:6 8:5 9:4 11:3', hp='arp concert 38-81 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 8:6 9:5 10:4 11:3', gk='arp glock 81-98 r5 | 0:0 5:2 | 3:3 8:1', bw='arp bowed 66-86 r9 | 0:2 | 6:1', mid='arp aspic 57-76 r.9 | 0:0 1:1 2:1 3:2 4:1 5:1 6:3 7:2 8:2 9:2 10:1 11:1', bas='arp bspic 26-43 r1 | 0:0 3:0 6:0 9:1',
  t='kit tap 0:.15 3:.1 6:.12 9:.1', k='kit frame 0:.6 6:.4 9:.25 ; shake 0:.15 2:.08 3:.15 5:.08 6:.15 8:.08 9:.15 11:.1', k2='kit war 0:.9 6:.6 ; sub 0:.7 ; tenors 3:.35 5:.3 9:.45 11:.5 ; triangle 0:.2 ; shake 0:.15 3:.15 6:.15 9:.15 | war 0:.9 5:.45 6:.6 ; sub 0:.6 ; tenors 3:.35 8:.35 9:.45 10:.4 11:.55 ; shake 0:.15 3:.15 6:.15 9:.15', f=F12,
  form='''
  i : - / bw / wind drone=ground:d2 dyn=.3>.45
  A : ~oboe / pn / drone=ground:d2 dyn=.5>.65
  A : ~viola / pn hp t / with=E@~cello dyn=.7>.85
  B : ~violins / pn mid bas k / pad=soft with=F@~viola dyn=.9>1.05 swell=cymbal rit=.2
  A : ~maids+~warm / hp gk t / pad=soft dyn=.75>.9
  B : ~women+~violins-1 / pn mid bas k / pad=low with=F@~cello dyn=1.05>1.2 fill=f rit=.25 hold=3
  A+2 : ~violins+~women / hp mid bas k2 gk / bass=tuba:0 pad=low+choir with=E@~men+~cello dyn=1.3>1.4 fill=f
  B+2 : ~violins+~women / hp mid bas k2 gk / bass=tuba:0 pad=low+choir with=F@~men+~viola dyn=1.4>1.45 fill=f rit=.5 hold=4
  z+2 : - / bw pn / pad=hum dyn=.6>.35''', end='piano:e2,b2,g#3,b3,e4 concert:e2,b2,e3,g#3 bowed:b5 maids:g#4,b4', roll=.12)

piece('skyline-25', 'The City Says Good Night Back', 'one window at a time, starting on the east side',
  film=True, speed=.27, size=6, beat=2, key='G major', hall=(2.6, .95), orn=.2, sway=.06, slow=2., air=1.5,
  A='g4:3 a4 b4:2 | g4:2 b4:2 e5:2 | d5:3 c5 b4:2 | a4:6 | b4:3 c5 d5:2 | e5:3 d5 c5:2 | b4:2 g4:2 a4:2 | d4:6 | g4:3 a4 b4:2 | g4:2 b4:2 e5:2 | d5:3 e5 g5:2 | f#5:4 d5:2 | e5:3 d5 c5:2 | b4:4 g4:2 | a4:2 b4:2 f#4:2 | g4:6',
  B='e5:4 g5:2 | f#5:4 d5:2 | e5:2 c5:2 a4:2 | b4:6 | c5:4 e5:2 | d5:4 b4:2 | a4:2 c#5:2 e5:2 | d5:6',
  E='d4:6 | e4:6 | f#4:6 | f#4:6 | g4:6 | g4:6 | d4:6 | c4:6 | d4:6 | e4:6 | g4:6 | a4:6 | g4:6 | d4:6 | c4:6 | b3:6', F='c5:6 | a4:6 | g4:6 | g4:6 | g4:6 | g4:6 | g4:6 | f#4:6',
  i='G C G D', a='G Em Bm D G C G D G Em G D C G D G', b='C D Am Em C G A D', z='G C G G',
  bx='arp glock 80-97 r4 | 0:0 1:2 2:3 3:1 4:3 5:2 | 0:0 2:3 3:2 5:3', hp='arp concert 43-74 r6 | 0:0 1:2 2:3 3:4 4:3 5:2', lu='arp harp 43-69 r4 | 0:0 2:2 4:3', bas='arp bass 31-45 r5 | 0:0', bw='arp bowed 67-86 r9 | 0:2 | - | 3:1 | -', t='kit frame 0:.35 ; tap 2:.1 4:.1',
  form='''
  i : - / bx / dyn=.45>.55
  A : ~warm / lu / dyn=.6>.7
  A : ~viola / hp bas t / with=E@~cello dyn=.7>.8 rit=.15
  B : ~violins-1+~clarinet / hp bas t / pad=soft with=F@~viola dyn=.8>.95 rit=.25 hold=2
  A : ~maids / bx hp / pad=hum with=E@~monks dyn=.7>.8
  B : ~violins / hp bas t bw / pad=soft with=F@~cello dyn=.9>1 rit=.3 hold=3
  A : ~cello+1 / lu bw / dyn=.65>.5 tempo=.94
  i : - / bx / dyn=.4>.25 rit=.7'''.replace('~cello+1 ', '~cello '), end='glock:g5,d6 harp:g2,d3,b3 maids:d4,b4', roll=.2)
