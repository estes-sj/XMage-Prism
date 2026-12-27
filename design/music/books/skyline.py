"""City rooftop: a hero's city at night, of our own making. Running strings and deep drums over the streets, a muted trumpet in the
rain, congas and piano for a chase. No theme of any film is quoted."""
from studio import piece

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
