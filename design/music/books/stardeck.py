"""Star deck: a survey ship far from home, of our own making. Broad strings and a few horns for the voyage, glass, bowed metal and
closed voices for the dark outside. No theme of any film or series is quoted."""
from studio import piece

# fills: the last bar before a new part
F6 = 'kit war 0:1 2:.7 4:1 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7'
F7 = 'kit war 0:1 3:.8 5:1 ; tenors 0:.5 1:.6 2:.65 3:.75 4:.8 5:.9 6:1 6.5:1 ; sub 0:.7'
F8 = 'kit war 0:1 2:.7 4:1 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.85 6:.95 7:1 ; sub 0:.7'
F9 = 'kit war 0:1 3:.8 6:1 ; tenors 0:.5 1:.55 2:.6 3:.65 4:.7 5:.8 6:.85 7:.95 8:1 ; sub 0:.7'
F10 = 'kit war 0:1 3:.7 6:.9 8:1 ; tenors 0:.5 1:.55 2:.6 3:.65 4:.7 5:.75 6:.8 7:.9 8:.95 9:1 ; sub 0:.7'
F12 = 'kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 2:.55 3:.6 5:.65 6:.7 7:.75 8:.8 9:.85 10:.95 11:1 ; sub 0:.7'
F16 = 'kit war 0:1 4:.8 8:1 12:1 ; tenors 0:.5 2:.55 4:.6 6:.65 8:.7 9:.7 10:.8 11:.8 12:.9 13:.9 14:1 15:1 ; sub 0:.7'

piece('stardeck-1', 'Out Past the Last Lamp on the Chart', 'the map ends here; the ship has not noticed',
  film=True, speed=.165, size=12, beat=3, key='D lydian', hall=(3., .95), orn=0, sway=.01, slow=1.6, air=3.,
  A='f#5:9 e5:3 | g#5:9 f#5:3 | g5:6 b5:6 | a5:9 f#5:3 | f#5:6 d5:3 e5:3 | d5:6 b4:6 | e5:6 g5:6 | a5:6 e5:6 | f#5:9 e5:3 | g#5:9 b5:3 | b5:6 a5:3 g5:3 | a5:12 | bb5:6 f5:6 | g5:6 e5:6 | c#5:3 e5:3 a5:6 | f#5:12',
  B='b4:6 d5:6 | c#5:9 a4:3 | g4:6 b4:6 | f#5:12 | d5:6 g5:6 | g#5:9 e5:3 | g5:6 e5:6 | e5:12',
  E='a4:12 | b4:12 | d5:12 | d5:12 | b4:12 | g4:12 | c5:12 | c#5:12 | a4:12 | b4:12 | d5:12 | d5:12 | d5:12 | c5:12 | a4:12 | a4:12',
  F='g4:12 | f#4:12 | e4:12 | d4:12 | g4:12 | b4:12 | c5:12 | c#5:12',
  i='D E D E', a='D E G D/A Bm G C A D E G D Bb C A D', b='G F#m Em Bm G E C A', z='D E D D',
  hp='arp concert 43-81 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 8:5 10:4 | 0:0 2:2 4:4 6:5 8:4 10:3', bw='arp bowed 66-86 r9 | 0:2 | 6:3', vs='arp vspic 62-83 r.8 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3 8:4 9:3 10:2 11:1', mid='arp aspic 55-73 r.8 | 0:0 1:1 2:1 3:2 4:1 5:1 6:3 7:2 8:2 9:2 10:1 11:1', bas='arp bspic 28-43 r1 | 0:0 3:0 5:0 6:1 9:0 11:0',
  gk='arp glock 79-96 r4 | 0:0 3:2 6:3 9:1 | 3:2 7:4', far='kit sub 0:.5 | tap 9:.2 10:.15 11:.2', k='kit war 0:.9 6:.6 ; sub 0:.5 ; tenors 3:.35 5:.3 9:.4 11:.35 | war 0:.9 5:.4 6:.6 ; tenors 3:.35 9:.45 10:.35 11:.45',
  k2='kit war 0:1 3:.5 6:.8 9:.6 ; sub 0:.8 ; crash 0:.35 ; tenors 2:.35 4:.4 5:.45 8:.4 10:.45 11:.55 ; rope 3:.35 9:.4 | war 0:1 3:.5 6:.8 11:.7 ; sub 0:.8 ; tenors 2:.35 5:.45 7:.4 8:.45 9:.5 10:.55 ; rope 3:.35 9:.4 | war 0:1 3:.5 6:.8 9:.6 ; sub 0:.8 ; tenors 2:.35 4:.4 5:.45 8:.4 10:.45 11:.55 ; rope 3:.35 9:.4 | war 0:1 3:.5 6:.8 11:.7 ; sub 0:.8 ; tenors 2:.35 5:.45 7:.4 8:.45 9:.5 10:.55 ; rope 3:.35 9:.4',
  f='kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 1:.5 2:.6 3:.6 4:.65 5:.7 6:.75 7:.8 8:.85 9:.9 10:.95 11:1 ; sub 0:.8',
  form='''
  i : - / bw hp / drone=ground:d2 dyn=.35>.55
  i : - / mid hp far / drone=ground:d2 dyn=.55>.9 swell=cymbal
  A : ~horn-1 / mid hp k / pad=soft dyn=.8>1 fill=f
  B : ~violins / hp mid bas / pad=low with=F@~cello-1 dyn=.9>1.05 swell=scrape rit=.2
  A : ~violins+~viola-1 / mid vs k2 bas / bass=tuba:0 pad=low with=E@~horn-1+~men-1 dyn=1.15>1.3 fill=f rit=.35 hold=5
  B : ~maids / bw gk / pad=glass tempo=.75 dyn=.45>.6
  B : ~cello-1+~warm / hp far mid / pad=soft tempo=.9 dyn=.7>1 fill=f swell=thunder
  A+2 : ~violins+~women+~horn-1 / mid vs k2 bas gk / bass=tuba:0 pad=low+choir with=E@~men-1+~cello-1 dyn=1.3>1.45 fill=f rit=.5
  z+2 : - / bw hp / drone=ground:d2 pad=hum dyn=.55>.3 tempo=.85''', end='sub: concert:e2,b2,e3,g#3,b3,e4 cello:e2,b2 maids:g#4,b4 monks:e3 bowed:e5', roll=.08)

piece('stardeck-2', 'The Rings Throw a Shadow of Their Own', 'nobody has said anything for an hour and nobody has minded',
  film=True, speed=.33, size=8, beat=2, key='F lydian', hall=(4., 1.), orn=.1, sway=.05, slow=1.9, air=1.5,
  A='c5:6 a4:2 | db5:6 ab4:2 | a4:4 c5:4 | e5:8 | f5:6 d5:2 | d5:4 bb4:4 | b4:4 d5:4 | c5:8',
  B='c5:4 eb5:4 | f5:6 c5:2 | ab5:6 f5:2 | f5:4 d5:4 | g5:6 e5:2 | a5:6 e5:2 | g5:4 d5:4 | e5:8',
  E='f4:8 | f4:8 | f4:8 | a4:8 | a4:8 | f4:8 | g4:8 | e4:8',
  F='ab4:8 | a4:8 | ab4:8 | bb4:8 | c5:8 | c5:8 | b4:8 | g4:8',
  i='F Db F Am', a='F Db F Am Dm Bb G C', b='Ab F Db Bb C Am G C', z='F Db F F',
  bw='arp bowed 65-86 r9 | 0:1 | 4:3', gk='arp glock 80-98 r6 | 3:2 | 1:4 6:1 | 5:3 | -', vb='arp vibes 57-81 r8 | 0:0 1:2 2:3 5:4 | 1:1 3:3 6:5', hp='arp concert 41-79 r8 | 0:0 1:2 2:3 3:4 4:5 6:4 | 0:0 2:2 3:3 4:5 5:4', pn='arp piano 48-84 r8 | 0:0 3:4 | 2:3 6:5', shv='arp vtrem 69-84 r4 | 0:2 | 0:3', bas='arp ground 29-41 r9 | 0:0',
  far='kit sub 0:.5 | -', k='kit sub 0:.6 ; war 4:.3 ; tap 2:.12 6:.15 | sub 0:.4 ; tap 3:.12 6:.15 7:.1', f='kit war 0:.6 4:.8 6:.9 ; tenors 4:.4 5:.5 6:.7 7:.8',
  form='''
  i : - / bw gk / drone=ground:f1 dyn=.35>.5 swell=scrape
  A : ~maids+glass+1 / bw vb / drone=cello:f2 dyn=.5>.6
  A : ~warm / vb gk hp / bass=ground:0 pad=glass dyn=.6>.75 with=E@~monks rit=.2
  B : ~cello-1 / hp gk far / pad=soft dyn=.7>.9 with=F@~viola
  B : ~violins+~maids / hp vb k bas / pad=low with=F@~cello-1 dyn=.95>1.2 fill=f swell=cymbal rit=.4 hold=4
  A : piano / bw gk / drone=ground:f1 dyn=.45>.55 tempo=.92
  B+2 : ~women+~violins+~cello-1 / hp vb k bas / pad=low+hum with=F@~men-1 dyn=1.1>1.25 fill=f rit=.45 hold=4
  A+2 : ~maids / bw vb gk / pad=glass dyn=.55>.35 tempo=.9 rit=.4''', end='concert:d2,a2,d3,f#3,a3,e4 bowed:a4,e5 monks:d3,a3 glock:a6', roll=.18)

piece('stardeck-3', 'Steer for the Gap in the Stones', 'there is one; it is moving; so, happily, are we',
  film=True, speed=.158, size=8, beat=2, key='G dorian', hall=(2.4, .9), orn=0, sway=.01, slow=1.4, air=3.,
  A='g5:3 a5:3 bb5:2 | g5:3 eb5:3 bb4:2 | a5:3 g5:3 f5:2 | e5:6 g5:2 | bb5:3 a5:3 g5:2 | f5:3 d5:3 bb4:2 | c5:3 eb5:3 g5:2 | f#5:5 a5:3 | g5:3 a5:3 bb5:2 | g5:3 bb5:3 eb5:2 | a5:3 bb5:3 a5:2 | g5:5 e5:3 | eb5:3 g5:3 bb5:2 | a5:3 f5:3 c5:2 | d5:3 f#5:3 a5:2 | g5:8',
  B='bb4 eb5 g5:2 bb5:4 | a5:2 f5:2 c5:4 | d5 g5 bb5:2 a5:2 g5:2 | f#5:4 d5:4 | c5 eb5 g5:2 eb5:4 | a4 c5 f5:2 a5:4 | bb5:2 a5:2 f5:2 d5:2 | a5:4 f#5:4',
  C='d5:8 | c5:8 | bb4:8 | g5:8 | f5:8 | eb5:8 | d5:8 | f#5:8',
  E='d5:8 | bb4:8 | c5:8 | c5:8 | d5:8 | bb4:8 | g4:8 | a4:8 | d5:8 | bb4:8 | c5:8 | c5:8 | bb4:8 | a4:8 | a4:8 | bb4:8',
  F='g4:8 | a4:8 | bb4:8 | a4:8 | g4:8 | c5:8 | bb4:8 | d5:8',
  i='G5 G5 G5 G5', a='Gm Eb F C Gm Bb Cm D Gm Eb F C Eb F D Gm', b='Eb F Gm D Cm F Bb D', c='Gm F Eb C Bb Cm Gm D', z='G Eb F G',
  cs='arp cspic 38-57 r.8 | 0:0 1:0 2:1 3:0 4:0 5:2 6:0 7:1', vs='arp vspic 62-84 r.8 | 0:0 0.5:1 1:2 1.5:3 2:2 2.5:1 3:0 3.5:1 4:2 4.5:3 5:4 5.5:3 6:2 6.5:1 7:2 7.5:3', mid='arp aspic 55-73 r.8 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', bas='arp bspic 28-43 r1 | 0:0 3:0 6:1', xy='arp xylo 67-91 r1 | 0:0 1:1 3:2 4:3 6:4 | 0:4 2:3 3:2 5:1 6:0', bw='arp bowed 64-84 r8 | 0:2 | 4:1', gk='arp glock 79-96 r4 | 0:1 5:3 | 3:2',
  hits='stab tstac:31-43 bstac:43-55 hstac:50-62 | 0:1 3:.8 6:.8 | 0:1 3:.7',
  far='kit tap 0:.3 3:.25 6:.25 ; sub 0:.4 | tap 0:.3 3:.25 5:.15 6:.25 7:.2', k='kit war 0:1 3:.6 6:.7 ; clack 0:.3 2:.2 3:.3 5:.2 6:.35 7:.2 ; rope 4:.3 | war 0:1 3:.6 6:.7 ; clack 0:.3 3:.3 6:.35 ; tenors 5:.4 7:.5 ; rope 4:.3',
  k2='kit war 0:1 3:.7 6:.8 ; sub 0:.8 ; tenors 1:.4 2:.45 4:.5 5:.4 7:.6 ; clack 0:.4 3:.4 6:.5 ; rope 4:.45 | war 0:1 3:.7 6:.9 7:.6 ; sub 0:.8 ; tenors 1:.4 2:.45 4:.5 4.5:.45 5:.55 ; clack 0:.4 3:.4 6:.5 ; rope 4:.45', f='kit war 0:1 3:.8 6:1 ; tenors 0:.5 1:.6 2:.65 3:.7 4:.8 4.5:.75 5:.85 5.5:.85 6:.9 6.5:.95 7:1 7.5:1 ; sub 0:.8',
  form='''
  i : - / cs far / dyn=.55>.75
  i : - / cs mid far hits / dyn=.75>1.05 fill=f swell=thunder
  A : ~violins / cs bas k / with=E@~cello-1 dyn=.95>1.05 fill=f
  B : ~warm+~oboe / mid bas k xy / pad=soft dyn=.9>1.05 fill=f
  A : ~violins+~viola-1 / cs vs bas k2 hits / bass=tuba:0 pad=low with=E@~men-1 dyn=1.15>1.3 fill=f rit=.25 hold=5
  C : ~maids / bw gk / pad=glass tempo=.66 dyn=.45>.6
  C : ~cello-1+~women / mid bas far / pad=trem tempo=.8 dyn=.7>1.1 fill=f swell=thunder
  B : ~violins+~trumpet-1 / cs vs bas k2 / pad=low with=F@~men-1 dyn=1.15>1.25 fill=f
  B+2 : ~violins+~women / cs vs bas k2 xy / bass=tuba:0 pad=low with=F@~men-1+~cello-1 dyn=1.25>1.35 fill=f
  A+2 : ~violins+~women+~viola-1 / cs vs bas k2 hits / bass=tuba:0 pad=low+choir with=E@~men-1 dyn=1.35>1.45 fill=f rit=.4
  z+2 : - / cs vs k2 hits / bass=tuba:0 pad=low+choir dyn=1.4>1.5 fill=f rit=.5''', end='war: sub: crash: tamtam: tuba:a1 bone:a2,e3 cello:a2,e3 men:a3,e4 women:c#5,e5 violins:a5 concert:a2,e3,a3', roll=.01)

piece('stardeck-4', 'Morning Watch, Nothing to Report', 'the tea is hot, the stars are where we left them',
  film=True, speed=.24, size=6, beat=2, key='G major', hall=(2.6, .95), orn=.2, sway=.05, slow=1.8, air=1.5,
  A='b4:2 d5:2 g5:2 | f#5:4 d5:2 | e5:4 c5:2 | d5:6 | b4:2 d5:2 e5:2 | a5:4 g5:2 | f#5:2 e5:2 a4:2 | b4:6 | b4:2 d5:2 g5:2 | b5:4 a5:2 | g5:4 e5:2 | f#5:6 | e5:2 g5:2 c5:2 | d5:4 b4:2 | a4:2 b4:2 f#4:2 | g4:6',
  B='g5:4 f5:2 | e5:6 | f5:4 eb5:2 | d5:6 | e5:4 d5:2 | c5:4 e5:2 | d5:2 c5:2 a4:2 | f#4:6',
  E='d4:6 | b4:6 | g4:6 | g4:6 | g4:6 | c5:6 | c5:6 | g4:6 | d4:6 | g4:6 | c5:6 | b4:6 | g4:6 | g4:6 | d4:6 | d4:6',
  i='G C G D', a='G Bm C G Em Am D G G G C Bm C G D G', b='G C Bb G C Am D D', z='G C G G',
  vb='arp vibes 55-79 r5 | 0:0 2:2 4:3 | 0:1 1:2 3:4 5:3', hp='arp concert 43-79 r6 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:4 4:3', bw='arp bowed 66-86 r9 | 0:2 | - | 3:1 | -', bas='arp bass 31-47 r4 | 0:0 | 0:0 4:1', pz='stab vpizz:65-77 apizz:57-69 | 2:.5 4:.45',
  t='kit tap 0:.2 2:.12 4:.15 | tap 0:.2 3:.12 4:.15', k='kit frame 0:.55 4:.3 ; shake 0:.15 2:.12 3:.08 4:.15 5:.08 | frame 0:.55 3:.25 ; shake 0:.15 2:.12 4:.15 5:.1',
  form='''
  i : - / bw vb / dyn=.45>.6
  A : ~clarinet / vb t / dyn=.7>.8
  A : ~warm / vb pz bas k / with=E@~viola dyn=.8>.9
  B : ~cello-1 / hp bas t / pad=soft dyn=.8>.95 rit=.25 hold=2
  A : ~violins / hp vb bas k / pad=soft with=E@~horn-1 dyn=.95>1.05
  B : ~maids / bw vb / pad=glass dyn=.5>.65 tempo=.92
  A : ~oboe+~violins-1 / hp pz bas k / pad=soft with=E@~cello dyn=1.05>.8 rit=.35
  z : - / bw vb / dyn=.45>.25'''.replace('E@~horn-1', 'E@~viola'), end='vibes:g3,d4,b4 concert:g2,d3 bowed:d5', roll=.15)

piece('stardeck-5', 'The Engine Room Keeps the Time', 'there is a clock on the wall, but nobody down here has ever looked at it',
  film=True, speed=.185, size=7, beat=7, key='E dorian', hall=(1.9, .8), orn=0, sway=.005, slow=1.4, air=2.5, levels=dict(kit=-4, arp=-7),
  A='e4:3 g4:4 | a4:3 b4:4 | d5:3 c#5:4 | b4:7 | e4:3 g4:4 | b4:3 d5:4 | c#5:3 a4:4 | b4:7',
  B='e5:4 d5:3 | b4:4 g4:3 | a4:4 c#5:3 | e5:7 | g5:4 f#5:3 | d5:4 b4:3 | c#5:4 a4:3 | b4:7',
  C='b4:7 | c#5:7 | d5:7 | c#5:7 | e5:7 | d5:7 | a4:7 | b4:7',
  i='E5 E5 A E5', a='Em A G Em Em G A Em', b='Em G A A Em G A Bm', c='Em A G A Em G D Em', z='Em A Em E5',
  mar='arp marimba 40-64 r1 | 0:0 1:2 2:1 3:0 4:2 5:3 6:2 | 0:0 1:2 2:1 3:3 4:2 5:0 6:1', ma2='arp marimba 59-83 r1 | 0:1 2:2 3:0 5:3 | 1:2 3:1 4:3 6:2', cs='arp cspic 40-59 r.8 | 0:0 1:0 2:1 3:0 4:0 5:2 6:1', pn='arp piano 28-52 r1 | 0:0 3:0 5:1', bas='arp bspic 28-43 r1 | 0:0 3:0 5:1', vs='arp vspic 62-81 r.8 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2',
  t='kit brake 0:.3 3:.2 5:.2 ; block 0:.25 1:.12 2:.15 3:.2 4:.12 5:.2 6:.12', k='kit brake 0:.3 3:.2 5:.2 ; war 0:.9 3:.5 5:.5 ; anvil 3:.2 ; shake 0:.2 1:.12 2:.12 3:.2 4:.12 5:.2 6:.12 | brake 0:.3 2:.15 3:.2 5:.2 ; war 0:.9 3:.5 6:.5 ; anvil 5:.2 ; shake 0:.2 1:.12 2:.12 3:.2 4:.12 5:.2 6:.12',
  k2='kit war 0:1 3:.7 5:.7 ; sub 0:.8 ; anvil 3:.35 ; tenors 1:.35 2:.45 4:.45 6:.55 ; brake 0:.3 5:.3 | war 0:1 3:.7 6:.7 ; sub 0:.8 ; anvil 5:.35 ; tenors 1:.35 2:.45 4:.45 5:.5 ; brake 0:.3 3:.3', f=F7,
  form='''
  i : - / t / dyn=.45>.6
  i : - / t mar / dyn=.6>.8
  A : ~bassoon / t mar pn / dyn=.75>.85
  A : ~cello+~viola / k mar bas / dyn=.9>1
  B : ~clarinet / k mar ma2 bas / dyn=.9>1 fill=f
  C : ~monks-1 / t ma2 / pad=dark tempo=.92 dyn=.6>.75
  i : - / k mar ma2 cs / dyn=.8>1.1 fill=f swell=cymbal
  B : ~violins / k2 mar cs bas / pad=low dyn=1.05>1.15 fill=f
  A : ~men+~cello / k2 mar cs bas / with=C@~violins dyn=1.15>1.25 fill=f
  C+2 : ~women+~violins / k2 mar cs vs bas / bass=tuba:0 pad=low with=A@~men dyn=1.25>1.35 fill=f rit=.2
  B+2 : ~violins+~trumpet-1 / k2 mar cs vs bas / bass=tuba:0 pad=low dyn=1.3>1.35 fill=f rit=.3
  A+2 : ~viola / t mar pn / dyn=.8>.9
  A+2 : ~men+~cello+~violins / k2 mar cs bas vs / bass=tuba:0 pad=low dyn=1.2>1.35 fill=f rit=.2
  i+2 : - / t mar / dyn=.7>.3'''.replace('with=A@~men ', ''), end='marimba:f#3,c#4,f#4 brake: anvil: piano:f#1,f#2', roll=.02)

piece('stardeck-6', 'Dance of the Two Moons', 'one leads for four thousand years, then they change',
  film=True, speed=.225, size=6, beat=2, key='A lydian', hall=(3., .95), orn=.15, sway=.05, slow=1.9, air=2.,
  A='e5:4 c#5:2 | d#5:4 b4:2 | c#5:4 a4:2 | b4:6 | e5:4 f#5:2 | g#5:4 e5:2 | d#5:2 c#5:2 f#4:2 | b4:6 | e5:4 c#5:2 | f#5:4 d#5:2 | e5:4 g#5:2 | a5:6 | g#5:4 f#5:2 | e5:4 c#5:2 | b4:2 c#5:2 g#4:2 | a4:6',
  H='a4:6 | f#4:6 | e4:2 a4:2 c#5:2 | d#5:4 f#4:2 | a4:6 | b4:2 g#4:2 e4:2 | b4:6 | g#4:2 b4:2 e4:2 | a4:6 | a4:2 b4:2 d#5:2 | c#5:6 | c#5:2 e5:2 a4:2 | b4:6 | a4:2 g#4:2 e4:2 | d4:6 | e4:6',
  B='c5:4 e5:2 | g5:6 | a5:4 f5:2 | c5:6 | d5:4 f5:2 | bb5:4 a5:2 | g5:2 e5:2 d5:2 | e5:6',
  F='e4:6 | b4:6 | c5:6 | a4:6 | f4:6 | d5:6 | b4:6 | g#4:6',
  i='A B A E', a='A B A B A E B E A B A A E A E A', b='C G F F Dm Bb G E', z='A B A A',
  oom='arp pizz 40-57 r2 | 0:0', pah='stab vpizz:64-76 apizz:57-68 | 2:.6 4:.5', gk='arp glock 80-97 r5 | 0:2 3:3 | 2:1 5:4', hp='arp concert 45-81 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 1:2 2:3 3:5 4:4 5:3', bw='arp bowed 64-85 r9 | 0:2 | 3:1', bas='arp bass 28-45 r4 | 0:0', mid='arp aspic 57-75 r.9 | 0:0 1:1 2:2 3:3 4:2 5:1',
  t='kit triangle 0:.15 | -', k='kit frame 0:.6 ; tap 2:.25 4:.22 ; triangle 0:.15 | frame 0:.6 ; tap 2:.25 4:.22 5:.15', k2='kit war 0:.9 ; sub 0:.6 ; tenors 2:.35 4:.4 ; triangle 0:.2 | war 0:.9 4:.4 ; tenors 2:.35 3:.3 5:.45', f=F6,
  form='''
  i : - / bw gk / dyn=.45>.6
  A : ~warm / oom pah t / dyn=.7>.8
  H=a : ~cello / oom pah gk k / dyn=.8>.85 with=A@~oboe
  B : ~violins / hp bas k / pad=low with=F@~viola dyn=.95>1.1 swell=cymbal rit=.3 hold=3
  A : ~maids / bw hp / pad=glass tempo=.88 dyn=.55>.7 rit=.2
  A : ~violins / mid hp bas k2 / pad=low with=H@~cello dyn=1>1.15 fill=f
  B : ~women+~violins / mid hp bas k2 / pad=low with=F@~cello+~horn-1 dyn=1.15>1.25 fill=f rit=.35 hold=3
  A : ~warm+~violins / hp gk oom k / pad=soft with=H@~cello dyn=1.1>.7 rit=.45'''.replace('+~horn-1', ''), end='concert:a2,e3,a3,c#4,e4,b4 glock:e6 cello:a2', roll=.13)

piece('stardeck-7', 'First Meeting, Speak Slowly', 'they ask, we answer; we ask, they answer; nobody is sure about what',
  film=True, speed=.26, size=8, beat=2, key='D dorian', hall=(3.8, 1.), orn=0, sway=.04, slow=1.9, air=2.,
  A='d5:4 a5:4 | g5:8 | e5:4 b5:4 | a5:8 | f5:4 c5:4 | d5:8 | e5:6 c5:2 | d5:8',
  B='d4:3 e4 f4:4 | g4:4 e4:4 | f4:3 g4 a4:4 | c5:6 b4:2 | a4:3 b4 c5:4 | d5:4 b4:4 | c5:4 a4:4 | d4:8',
  C='f5:4 e5:4 | d5:4 g5:4 | a5:6 f5:2 | e5:8 | d5:4 f5:4 | a5:4 c5:4 | b4:4 d5:4 | c#5:8',
  E='a4:8 | b4:8 | c5:8 | c5:8 | bb4:8 | a4:8 | g4:8 | e4:8',
  i='D5 Em D5 Em', a='D5 Em Em F F Dm C D5', b='Dm C F Am F G F Dm', c='Dm G Dm C Bb F G A', z='D5 Em D D',
  ask='arp chime 72-90 r6 | 0:0 2:2 5:1 | - | 1:2 3:0 6:3 | -', bw='arp bowed 64-86 r9 | 0:2 | 4:1', shv='arp shiver 60-79 r4 | - | 0:2 | - | 2:1', vb='arp vibes 57-81 r6 | 0:0 1:1 3:3 6:2 | 2:2 4:4 5:3', hp='arp concert 41-79 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', bas='arp bspic 26-43 r1 | 0:0 3:0 4:0 6:1', mid='arp aspic 55-74 r.9 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2',
  far='kit sub 0:.5 | - | tap 4:.15 6:.12 | -', k='kit frame 0:.55 3:.3 6:.35 ; tap 2:.2 4:.25 | frame 0:.55 4:.35 ; tap 2:.2 5:.2 7:.2', k2='kit war 0:1 3:.6 6:.6 ; sub 0:.7 ; tenors 2:.4 4:.45 7:.5 | war 0:1 4:.6 ; sub 0:.7 ; tenors 1:.35 2:.4 5:.45 6:.5 7:.55', f=F8,
  form='''
  i : - / ask bw / drone=ground:d2 dyn=.4>.5
  A : glass / ask / drone=ground:d2 dyn=.5>.6
  B : ~cello / bw far / dyn=.65>.75
  A : ~maids / vb ask / pad=glass dyn=.65>.75
  B : ~viola+~cello-1 / vb k / pad=soft dyn=.8>.95
  C : ~violins / hp k / pad=low with=E@~viola dyn=.95>1.1 fill=f rit=.25 hold=3
  A : ~women / mid hp bas k2 / pad=low dyn=1.1>1.2 fill=f with=B@~men+~cello
  C : ~violins+~women / mid hp bas k2 / pad=low+choir with=E@~men dyn=1.2>1.35 fill=f rit=.45 hold=5
  A : ~warm>~oboe / ask bw / drone=ground:d2 dyn=.55>.45
  z : - / ask bw vb / drone=ground:d2 dyn=.45>.25'''.replace(' with=B@~men+~cello', ''), end='chime:a5 bowed:d5 concert:d2,a2,d3,f#3,a3 ground:d2', roll=.15)

piece('stardeck-8', 'A Flag Nobody Aboard Has Seen', 'they came about very neatly and are now simply looking at us',
  film=True, speed=.185, size=10, beat=2, key='C phrygian', hall=(3., .85), orn=0, sway=.005, slow=1.6, air=3.,
  A='c4:3 c4 db4:2 c4:4 | eb4:3 db4 c4:2 g4:4 | ab4:3 ab4 g4:2 f4:4 | g4:10 | c5:3 c5 db5:2 c5:4 | bb4:3 ab4 g4:2 f4:4 | eb4:3 f4 g4:2 db4:4 | c4:10',
  B='g4:6 ab4:4 | c5:6 bb4:4 | ab4:6 f4:4 | g4:10 | c5:6 eb5:4 | db5:6 c5:4 | bb4:6 g4:4 | c5:10',
  E='g4:10 | c5:10 | f4:10 | eb4:10 | g4:10 | f4:10 | eb4:10 | g4:10',
  i='C5 Db C5 Db', a='Cm Cm Fm Cm Cm Db Eb/Db Cm', b='Cm Fm Db Cm Cm Db Gm Cm', z='C5 Db C5 C5',
  cs='arp cspic 36-55 r.9 | 0:0 1:0 3:0 4:0 6:1 7:0 8:0 9:2 | 0:0 1:0 3:0 4:0 6:2 8:1', bas='arp bspic 24-40 r1 | 0:0 3:0 4:0 6:0 8:1', br='stab tstac:29-41 bstac:41-53 hstac:50-62 | 0:1 3:.7 4:.8 6:.9 | 0:1 6:.9 8:.8', vs='arp vspic 60-82 r.9 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2 8:3 9:4', bw='arp bowed 64-82 r9 | 0:2 | 5:1',
  t='kit sticks 0:.4 1:.2 2:.25 3:.35 4:.25 6:.35 7:.2 8:.3 9:.2 ; sub 0:.6', k='kit war 0:1 3:.5 4:.6 6:.8 ; rope 0:.4 1:.25 2:.25 3:.35 4:.3 6:.4 7:.25 8:.35 9:.3 | war 0:1 4:.5 6:.8 8:.6 ; rope 0:.4 1:.25 2:.25 3:.35 4:.3 6:.4 7:.25 8:.35 9:.4', k2='kit war 0:1 3:.6 4:.7 6:.9 8:.7 ; sub 0:.9 6:.6 ; anvil 6:.3 ; tenors 1:.4 2:.5 5:.5 7:.5 9:.6 ; rope 0:.4 4:.3 6:.4', f=F10,
  form='''
  i : - / t / dyn=.45>.65 swell=dread
  i : - / t cs bw / dyn=.65>.9 fill=f
  A : ~bassoon / t cs / dyn=.8>.9
  A : ~men+~bassoon / k cs bas / dyn=.95>1.1 fill=f
  B : ~viola+~cello / k cs bas br / pad=dark dyn=1>1.15 fill=f
  A : ~low_rec+1 / bw t / pad=glass tempo=.88 dyn=.5>.65 swell=dread
  B : ~maids+~cello / bas t / pad=trem dyn=.7>1.05 fill=f swell=thunder
  A : ~men+~cello+~bone-1 / k2 cs bas br / pad=low bass=tuba:0 dyn=1.2>1.3 fill=f
  B : ~violins+~women / k2 cs vs bas br / pad=low+choir bass=tuba:0 dyn=1.3>1.4 fill=f
  A+1 : ~violins+~men+~viola / k2 cs vs bas br / pad=low+choir bass=tuba:0 with=E@~women dyn=1.4>1.5 fill=f rit=.4'''.replace('low_rec+1', 'low_rec'), end='tamtam: war: sub: tuba:c#2 bone:g#2,c#3 cello:c#2,g#2 men:c#3,g#3 women:c#4,g#4', roll=.01)

piece('stardeck-9', 'Market Day at the Lower Dock', 'forty kinds of money, two kinds of scale, and everyone is an old friend of your captain',
  film=True, speed=.185, size=7, beat=7, key='D hijaz', hall=(1.7, .8), orn=.35, sway=.01, slow=1.4, air=2.5, levels=dict(kit=-4.5, arp=-7),
  A='d5:2 eb5 f#5:2 g5:2 | a5:3 g5:2 f#5:2 | eb5:2 f#5 eb5:2 d5:2 | d5:7 | a5:2 bb5 a5:2 g5:2 | f#5:3 g5:2 a5:2 | g5:2 f#5 eb5:2 c5:2 | d5:7',
  B='g5:3 bb5:4 | a5 g5 f#5 g5:2 a5:2 | f5:3 g5:4 | eb5:7 | c5:3 eb5:4 | g5 f5 eb5 d5:2 c5:2 | bb4:3 c5:2 eb5:2 | d5:7',
  C='d4:7 | eb4:3 f#4:4 | g4:7 | f#4:3 eb4:4 | a4:7 | bb4:3 a4:4 | g4:3 eb4:4 | d4:7',
  i='D5 D5 Eb D5', a='D D Eb D D D Cm D', b='Gm D F Eb Cm Cm Gm D', c='D5 Eb Gm D D5 Gm Cm D5', z='D Eb D D5',
  zi='arp zither 50-74 r3 | 0:0 2:1 3:2 5:3 | 0:0 1:2 3:3 5:2 6:1', ka='arp kalimba 62-86 r3 | 0:1 1:2 3:3 4:2 5:4 | 0:2 2:3 3:1 5:4 6:3', mb='arp mbira 45-69 r3 | 0:0 1:2 2:1 3:3 5:2 6:1', bas='arp bass 26-43 r1 | 0:0 3:0 5:1', dr='arp drone 36-48 r9 | 0:0 | - | - | -', xy='arp balafon 57-81 r1 | 0:0 1:1 2:2 3:3 4:1 5:2 6:3',
  t='kit tumba 0:.5 5:.4 ; conga 2:.3 3:.45 6:.35 ; shake 0:.2 1:.12 2:.12 3:.2 4:.12 5:.2 6:.12', k='kit tumba 0:.5 5:.4 ; conga 2:.3 3:.45 6:.35 ; quinto 4:.3 ; tamb 3:.25 5:.25 ; frame 0:.7 3:.45 ; shake 0:.2 1:.12 2:.12 3:.2 4:.12 5:.2 6:.12 | tumba 0:.5 4:.4 ; conga 1:.3 3:.45 5:.4 6:.35 ; quinto 2:.35 ; tamb 3:.25 5:.25 6:.15 ; frame 0:.7 5:.45 ; shake 0:.2 1:.12 2:.12 3:.2 4:.12 5:.2 6:.12',
  form='''
  i : - / dr mb / dyn=.6>.75
  i : - / mb t bas / dyn=.75>.9
  A : ocarina / mb t bas / dyn=.8>.9
  A : ocarina+zither-1 / mb k bas / dyn=.9>1
  B : ~oboe / zi k bas / pad=soft dyn=.9>1.05
  A : fiddle / zi xy k bas / dyn=1>1.05
  i : - / k xy mb / dyn=.8>1.05
  C : ~monks / dr t / tempo=.9 dyn=.6>.75
  B : ocarina / mb ka t bas / dyn=.8>.95
  B : ~violins+~clarinet / zi k bas xy / pad=soft dyn=1.05>1.15
  A : ocarina+fiddle / mb zi k bas ka / with=C@~cello dyn=1.1>1.2
  A : ~violins+ocarina+zither-1 / mb zi xy k bas / with=C@~men dyn=1.2>1.3 rit=.2
  i : - / mb t / dyn=.85>.5''', end='zither:d3,a3,d4,f#4,a4 bass:d2 frame: tamb:', roll=.05)

piece('stardeck-10', 'Falling around a Blue World', 'the trick, the pilot says, is to keep missing it',
  film=True, speed=.175, size=9, beat=3, key='Eb major', hall=(3.4, 1.), orn=.1, sway=.03, slow=1.8, air=2.5,
  A='g5:6 f5:3 | eb5:3 bb4:6 | c5:6 eb5:3 | d5:9 | eb5:6 g5:3 | bb5:3 ab5:6 | g5:3 f5:3 c5:3 | eb5:9',
  B='ab5:6 g5:3 | f5:3 c5:6 | g5:6 f5:3 | eb5:3 bb4:6 | f#5:6 eb5:3 | c#5:3 f#5:6 | f5:3 g5:3 ab5:3 | f5:9',
  E='bb4:9 | g4:9 | ab4:9 | bb4:9 | g4:9 | c5:9 | ab4:9 | g4:9', F='c5:9 | ab4:9 | bb4:9 | g4:9 | bb4:9 | bb4:9 | bb4:9 | d5:9',
  i='Eb Abmaj7 Eb Bb', a='Eb Eb Ab Bb Cm Ab Fm Eb', b='Ab Fm Eb Eb Ebm F# Bb Bb', z='Eb Ab Eb Eb',
  hp='arp concert 39-80 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2 8:1', vb='arp vibes 58-80 r6 | 0:1 3:3 6:2 | 2:2 5:4 7:3', bw='arp bowed 66-87 r9 | 0:2 | 3:1', mid='arp aspic 55-74 r.9 | 0:0 1:1 2:2 3:1 4:2 5:3 6:2 7:1 8:2', vs='arp vspic 62-84 r.9 | 0:0 1:1 2:2 3:3 4:2 5:3 6:4 7:3 8:2', bas='arp ground 27-41 r8 | 0:0',
  t='kit tap 0:.15 3:.1 6:.12 | -', k='kit frame 0:.55 6:.35 ; shake 0:.15 1:.08 2:.1 3:.15 4:.08 5:.1 6:.15 7:.08 8:.1 | frame 0:.55 5:.25 6:.35 ; shake 0:.15 1:.08 2:.1 3:.15 4:.08 5:.1 6:.15 7:.08 8:.1', k2='kit war 0:1 6:.6 ; sub 0:.7 ; tenors 3:.4 5:.45 8:.5 ; triangle 0:.2 | war 0:1 3:.5 6:.6 ; sub 0:.6 ; tenors 2:.35 5:.45 7:.45 8:.55', f=F9,
  form='''
  i : - / bw hp / dyn=.4>.6
  A : ~maids / hp vb / dyn=.65>.75
  A : ~warm+~viola-1 / hp vb bas t / pad=soft with=E@~cello dyn=.75>.9
  B : ~violins / hp mid bas k / pad=low with=F@~viola dyn=.9>1.1 swell=cymbal rit=.25 hold=2
  A : ~women / hp mid bas k2 / pad=low with=E@~men dyn=1.05>1.15 fill=f
  B : ~clarinet / bw vb / pad=glass tempo=.88 dyn=.55>.7
  i : - / hp mid k / pad=soft dyn=.7>1.05 fill=f swell=thunder
  A+3 : ~violins+~women / hp mid vs bas k2 / pad=low+choir with=E@~cello+~men dyn=1.2>1.35 fill=f
  B+3 : ~violins+~women / hp mid vs bas k2 / pad=low+choir with=F@~men dyn=1.3>1.4 fill=f rit=.45 hold=5
  A+3 : ~maids / bw hp / pad=hum tempo=.9 dyn=.6>.35 rit=.4''', end='concert:f#2,c#3,f#3,a#3,c#4,f#4 bowed:c#6 maids:c#5', roll=.12)

piece('stardeck-11', 'The Piano in the Mess Hall', 'bolted to the floor, half a tone from sober, and loved',
  film=True, speed=.24, size=6, beat=2, key='F major', hall=(1.4, .75), orn=.15, sway=.06, slow=1.9, air=1.5, levels=dict(arp=-7),
  A='a4:3 bb4 c5:2 | f5:4 e5:2 | d5:3 c5 bb4:2 | a4:6 | bb4:3 c5 d5:2 | g5:4 f5:2 | e5:2 d5:2 c5:2 | g4:6 | a4:3 bb4 c5:2 | f5:4 a5:2 | g5:3 f5 eb5:2 | d5:6 | db5:4 f5:2 | c5:4 a4:2 | bb4:2 g4:2 e4:2 | f4:6',
  B='a5:4 g5:2 | f5:2 e5:2 d5:2 | e5:4 c#5:2 | a4:6 | bb4:2 d5:2 f5:2 | a5:4 f5:2 | g5:4 d5:2 | e5:6',
  E='f4:6 | a4:6 | f4:6 | f4:6 | g4:6 | bb4:6 | g4:6 | e4:6 | f4:6 | a4:6 | a4:6 | bb4:6 | f4:6 | f4:6 | c4:6 | c4:6',
  i='F Bb F C', a='F F Bb F Gm Gm C C F F F7 Bb Bbm F C F', b='Dm Dm A A Bb F G C', z='F Bb F F',
  oom='arp piano 36-53 r4 | 0:0', pah='stab piano:55-67 piano:58-70 | 2:.45 4:.4', br='arp piano 41-69 r5 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 1:1 2:3 3:4 4:2 5:3', bw='arp bowed 65-84 r9 | 0:2 | - | - | 3:1', hp='arp concert 41-77 r6 | 0:0 1:1 2:2 3:3 4:4 5:3', t='kit tap 2:.12 4:.1', bas='arp bass 29-45 r4 | 0:0',
  form='''
  A : piano / oom pah / dyn=.65>.75 tempo=.95
  A : piano / br / with=E@~cello dyn=.75>.85 rit=.25
  B : ~clarinet / oom pah t / dyn=.8>.9
  A : ~viola / br bas / pad=soft dyn=.85>.95 rit=.3 hold=3
  B : ~violins / hp br bas / pad=low dyn=.95>1.1 rit=.35 hold=3
  A : ~violins-1+~warm / hp oom pah bas / pad=soft with=E@~cello dyn=1.05>.95 rit=.2
  A : piano / oom bw / dyn=.6>.4 tempo=.85 rit=.6''', end='piano:f2,c3,f3,a3,c4 bowed:c6', roll=.18)

piece('stardeck-12', 'A Cloud the Size of Forty Suns', 'the instruments say it is empty; the instruments have never been in love',
  film=True, speed=.34, size=8, beat=2, key='E lydian', hall=(4.4, 1.), orn=0, sway=.06, slow=1.9, air=2.,
  A='b4:8 | a#4:4 f#4:4 | g#4:8 | f#4:4 b4:4 | c#5:8 | b4:4 g#4:4 | a#4:8 | b4:8',
  B='e5:6 d#5:2 | c#5:8 | g5:6 f#5:2 | e5:8 | d5:4 g5:4 | f#5:6 c#5:2 | e5:4 c#5:4 | d#5:8',
  E='e4:8 | f#4:8 | e4:8 | d#4:8 | e4:8 | e4:8 | f#4:8 | g#4:8', F='g#4:8 | e4:8 | b4:8 | c5:8 | b4:8 | a#4:8 | a4:8 | f#4:8',
  i='E F# E F#', a='E F# E B A E F# E', b='E A G C G F# A B', z='E F# E E',
  bw='arp bowed 64-88 r9 | 0:1 4:3 | 2:2 6:4', vb='arp vibes 56-83 r9 | 0:0 1:2 3:4 6:3 | 2:1 3:3 5:5', gk='arp glock 80-99 r7 | 3:3 | 1:1 6:4 | - | 4:2', hp='arp concert 40-83 r9 | 0:0 0.5:1 1:2 1.5:3 2:4 2.5:5 3:6 | 4:6 4.5:5 5:4 5.5:3 6:2 6.5:1', sh='arp vtrem 66-85 r5 | 0:2 | 0:3', tr='arp atrem 57-71 r5 | 0:1',
  far='kit sub 0:.45 | - | - | -', k='kit sub 0:.6 ; war 4:.25 6:.2 | sub 0:.4 ; tap 5:.1 6:.12 7:.15', wv='kit sub 0:.7 ; war 0:.5 4:.4 ; tenors 6:.35 7:.45',
  form='''
  i : - / bw gk / wind drone=ground:e1 dyn=.35>.5
  A : ~maids / bw vb / wind drone=ground:e1 dyn=.5>.6
  A : ~monks+glass+1 / hp gk far / pad=hum with=E@~viola dyn=.6>.8 swell=scrape
  B : ~cello / hp vb k / pad=soft with=F@~viola dyn=.8>1.05 swell=cymbal rit=.3
  B : ~violins+~women / hp sh tr wv / pad=low+choir with=F@~cello dyn=1.1>1.3 rit=.4 hold=4
  A : ~warm / bw gk vb / wind pad=glass dyn=.6>.5
  i : - / bw gk / wind drone=ground:e1 pad=hum dyn=.45>.25'''.replace('ground:e1', 'ground:e2'), end='bowed:b5 vibes:e4,b4,f#5 maids:g#4,b4 ground:e2', roll=.25)

piece('stardeck-13', 'Ahead of the Shock Wave', 'behind us a star is ending; ahead of us, as of now, is everything else',
  film=True, speed=.128, size=12, beat=3, key='E minor', hall=(2.4, .85), orn=0, sway=.005, slow=1.4, air=3.,
  A='e5:6 f#5:3 g5:3 | b5:9 a5:3 | g5:6 e5:6 | f#5:12 | e5:6 g5:3 a5:3 | c6:9 b5:3 | a5:6 g5:3 f#5:3 | b5:12 | g5:6 f#5:3 e5:3 | d5:9 g5:3 | c5:6 e5:6 | a5:12 | g5:6 e5:6 | f#5:6 a5:6 | g5:3 f#5:3 d#5:6 | e5:12',
  B='g5:12 | f#5:6 d5:6 | e5:12 | b4:6 d5:6 | c5:12 | e5:6 g5:6 | f#5:12 | d#5:12',
  E='g4:12 | b4:12 | c5:12 | a4:12 | g4:12 | a4:12 | c5:12 | d#5:12 | b4:12 | b4:12 | g4:12 | c5:12 | b4:12 | a4:12 | b4:12 | g4:12', F='b4:12 | a4:12 | g4:12 | g4:12 | g4:12 | c5:12 | c5:12 | b4:12',
  i='E5 E5 C D', a='Em G C D Em Am D B Em G C Am Em D B Em', b='G D Em G C C Am B', z='E5 C D E5',
  cs='arp cspic 40-59 r.8 | 0:0 1:0 2:1 3:0 4:0 5:2 6:0 7:0 8:1 9:0 10:2 11:1', vs='arp vspic 62-84 r.8 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3 8:4 9:3 10:2 11:1', bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 9:0 11:1', pn='arp piano 40-64 r2 | 0:0 1:1 2:2 3:0 4:1 5:2 6:0 7:1 8:2 9:3 10:2 11:1', hits='stab tstac:28-40 bstac:40-52 hstac:52-64 | 0:1 6:.7 9:.8 | 0:1 3:.7 6:.8', bw='arp bowed 64-83 r9 | 0:2 | 6:1',
  t='kit clack 0:.35 3:.2 6:.25 9:.2 ; sub 0:.5 6:.3', k='kit war 0:1 6:.7 9:.5 ; clack 0:.35 3:.25 6:.3 9:.25 ; tenors 2:.3 5:.35 8:.35 11:.45', k2='kit war 0:1 3:.6 6:.8 9:.7 ; sub 0:.9 6:.5 ; tenors 1:.35 2:.4 4:.4 5:.45 7:.45 8:.5 10:.55 11:.6 ; clack 3:.4 9:.45 | war 0:1 4:.6 6:.8 10:.7 ; sub 0:.9 6:.5 ; crash 0:.3 ; tenors 1:.35 2:.4 3:.4 5:.45 7:.45 8:.5 9:.55 11:.6 ; clack 3:.4 9:.45', f=F12,
  form='''
  i : - / t pn / dyn=.55>.75
  i : - / t pn cs / dyn=.75>1 fill=f swell=thunder
  A : ~viola+~cello-1 / k cs bas / dyn=.9>1.1 fill=f
  B : ~women / k cs vs bas / pad=low with=F@~men dyn=1.05>1.15 fill=f
  A : ~violins+~viola-1 / k2 cs vs bas hits / pad=low bass=tuba:0 with=E@~men dyn=1.2>1.3 fill=f rit=.2 hold=6
  B : ~maids / bw / pad=glass tempo=.6 dyn=.45>.55
  i : - / t pn cs vs / dyn=.6>1.2 fill=f swell=thunder
  B : ~violins+~women / k2 cs vs bas / pad=low bass=tuba:0 with=F@~cello+~men dyn=1.25>1.3 fill=f
  A+2 : ~violins+~women+~viola-1 / k2 cs vs bas hits / pad=low+choir bass=tuba:0 with=E@~men dyn=1.35>1.45 fill=f rit=.3
  z+2 : - / k2 cs vs hits / pad=low+choir bass=tuba:0 dyn=1.45>1.5 fill=f rit=.4''', end='war: sub: crash: tamtam: tuba:f#1 bone:f#2,c#3 cello:f#2,c#3 men:f#3,c#4 women:a4,f#5 violins:f#5', roll=.01)

piece('stardeck-14', 'Hymn for Those Who Stayed Home', 'sung once a year, at whatever hour it happens to be there',
  film=True, speed=.32, size=8, beat=2, key='Ab major', hall=(3.8, 1.), orn=0, sway=.05, slow=2., air=1.5,
  A='c5:4 db5:2 eb5:2 | ab5:4 g5:4 | f5:4 eb5:2 db5:2 | eb5:8 | f5:4 c5:4 | db5:4 bb4:4 | c5:4 bb4:4 | ab4:8',
  S='ab4:8 | c5:4 bb4:4 | ab4:8 | c5:8 | ab4:8 | bb4:4 g4:4 | ab4:4 g4:4 | eb4:8',
  B='eb5:4 f5:4 | gb5:6 f5:2 | eb5:4 bb4:4 | db5:8 | eb5:4 ab5:4 | g5:4 f5:4 | f5:4 d5:4 | eb5:8'.replace('gb5', 'f#5'),
  F='c5:8 | bb4:8 | g4:8 | ab4:8 | c5:8 | c5:8 | bb4:8 | g4:8',
  i='Ab Db Ab Eb', a='Ab Ab/Eb Db Ab Fm Bbm/Eb Ab/Eb Ab', b='Ab F# Eb Db Ab Fm Bb Eb', z='Ab Db Ab Ab',
  bl='arp toll 72-84 r9 | 0:0 | - | - | -', hp='arp concert 44-80 r8 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', bas='arp ground 32-44 r9 | 0:0', mid='arp aspic 56-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', bw='arp bowed 68-87 r9 | 0:2 | 4:1',
  far='kit sub 0:.45 | -', k='kit sub 0:.6 ; war 0:.5 4:.3 | sub 0:.5 ; war 4:.35 6:.3', k2='kit war 0:.9 4:.6 ; sub 0:.8 ; tenors 3:.35 6:.45 7:.5 ; triangle 0:.2', f=F8,
  form='''
  A : ~maids / bl / with=S@~monks dyn=.55>.65
  A : ~women / bl / pad=hum with=S@~men dyn=.7>.8 rit=.3 hold=2
  B : ~cello / hp bas far / pad=soft with=F@~viola dyn=.75>.95 swell=cymbal
  A : ~violins / hp bas k / pad=low with=S@~cello dyn=1>1.15 fill=f rit=.25
  B : ~violins+~women / hp mid bas k2 / pad=low with=F@~men dyn=1.15>1.3 fill=f rit=.4 hold=4
  A : ~women+~violins / hp mid bas k2 bl / pad=low+organ with=S@~men+~cello dyn=1.3>1.2 rit=.45 hold=4
  A : ~warm / bl bw / with=S@~monks dyn=.5>.4 rit=.5''', end='toll:c5 maids:c5,eb5 monks:ab3,eb4 ground:ab2', roll=.1)

piece('stardeck-15', 'The Planet That Hums', 'it has one note, and it has been holding it since before there was anybody to join in',
  film=True, speed=.23, size=8, beat=2, key='D dorian', hall=(3.6, 1.), orn=.1, sway=.02, slow=1.8, air=1.5, levels=dict(arp=-7, drone=-7),
  A='d4:8 | f4:4 e4:4 | d4:8 | c4:4 a3:4 | d4:4 f4:4 | g4:6 f4:2 | e4:4 c4:4 | d4:8',
  B='a4:6 g4:2 | b4:8 | a4:4 f4:4 | g4:8 | c5:6 b4:2 | a4:4 g4:4 | f4:4 e4:4 | d4:8',
  C='a5:4 g5:4 | b5:8 | a5:4 f5:2 e5:2 | d5:8 | e5:4 g5:4 | f5:4 c5:4 | e5:6 c5:2 | d5:8',
  E='a4:8 | a4:4 g4:4 | f4:8 | e4:8 | f4:8 | d5:8 | c5:8 | a4:8',
  i='D5 D5 D5 D5', a='D5 Dm D5 Am Dm G C D5', b='Dm G Dm G Am Am Dm/C D5', c='Dm G Dm G C F C Dm', z='D5 G D5 D5',
  mb='arp mbira 50-69 r4 | 0:0 1:2 3:1 4:3 6:2 7:1 | 0:0 2:2 3:3 5:1 6:3', ka='arp kalimba 62-86 r5 | 1:1 2:3 5:2 7:4 | 0:2 3:4 4:3 6:1', bw='arp bowed 62-82 r9 | 0:2 | 4:1', bas='arp bass 26-42 r4 | 0:0 3:0 6:1 | 0:0 3:0', hp='arp concert 38-77 r6 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  t='kit slit 0:.35 3:.25 6:.3 ; slot 2:.2 5:.2 | slit 0:.35 3:.25 ; slot 2:.2 5:.2 6:.25 7:.15', k='kit slit 0:.35 3:.25 6:.3 ; slot 2:.2 5:.2 ; frame 0:.6 3:.35 6:.4 ; shack 4:.12 | slit 0:.35 3:.25 ; slot 2:.2 5:.2 6:.25 7:.15 ; frame 0:.6 5:.35 ; shack 4:.12', k2='kit war 0:.9 3:.5 6:.6 ; sub 0:.7 ; slit 0:.4 3:.3 6:.35 ; slot 2:.25 5:.25 7:.2 ; tenors 5:.35 7:.45 ; shack 4:.15',
  form='''
  i : - / bw / drone=monks:d3 dyn=.4>.5
  A : ~monks / bw / drone=monks:d3 dyn=.55>.65
  A : ~monks+~maids / mb / drone=monks:d3 dyn=.65>.75
  i : - / mb t / drone=monks:d3 dyn=.65>.8
  B : ~cello+~monks / mb t bas ka / dyn=.8>.95
  C : ocarina / mb k bas ka / drone=cello:d3 dyn=.9>1
  B : ~maids+1+~men / mb k bas / pad=soft dyn=.95>1.1
  C : ~violins+~women / mb hp k2 bas / pad=low with=E@~men dyn=1.15>1.3 rit=.2
  A : ~women+~men / mb hp k2 bas / with=E@~cello pad=low dyn=1.2>1.1
  A : ~monks / bw mb / drone=monks:d3 dyn=.65>.45
  i : - / bw / drone=monks:d3 dyn=.4>.2'''.replace('~maids+1+~men', '~men+~maids'), end='monks:d3,a3 bowed:d5 mbira:d3', roll=.1)

piece('stardeck-16', 'Salvage Crew, Going Cheap', 'if it floats past us twice, it is ours; that is the whole of the law',
  film=True, speed=.185, size=8, beat=2, key='A mixo', lilt=(0, .05), hall=(1.7, .8), orn=.2, sway=.015, slow=1.5, air=2.5, levels=dict(kit=-6, bass=-5),
  A='e4:2 a4 b4 c#5:2 a4:2 | b4:2 g4:2 d5:4 | c#5:2 a4 b4 c#5 d5 e5:2 | b4:6 -:2 | e4:2 a4 b4 c#5:2 e5:2 | d5:2 b4:2 g4:4 | a4 b4 c#5:2 b4:2 g#4:2 | a4:6 -:2',
  B='e5:3 d5 c#5:2 a4:2 | d5:3 c#5 b4:2 g4:2 | f#4:2 a4:2 d5:2 f#5:2 | e5:6 -:2 | g5:3 f#5 d5:2 b4:2 | f#5:3 e5 d5:2 a4:2 | c#5:2 a4:2 b4:2 g#4:2 | a4:6 -:2',
  E='c#4:8 | d4:8 | e4:8 | d4:8 | c#4:8 | b3:8 | e4:4 e4:4 | c#4:8',
  i='A G A E', a='A G A G A G A/E A', b='A G D A G D A/E A', z='A G A A',
  oom='arp pizz 33-52 r1 | 0:0 4:1 | 0:0 4:1 6:0', ch='hand lute | 0b 2s.7 3s.35 4f 6s.7 7s.3', zi='arp zither 57-79 r3 | 0:0 1:1 2:2 3:3 5:2 6:3 7:1', st='stab gstac:45-57 bstac:45-57 | 2:.6 6:.6 | 2:.6 5:.4 6:.6', bas='arp bass 28-44 r1 | 0:0 3:0 4:1 6:0',
  t='kit brake 0:.2 2:.12 4:.18 6:.12 ; block 3:.15 7:.15', k='kit brake 0:.2 2:.25 4:.15 6:.25 ; anvil 6:.15 ; frame 0:.65 4:.5 ; block 3:.15 7:.15 ; clap 2:.2 6:.2 | brake 0:.2 2:.25 5:.15 6:.25 ; frame 0:.65 3:.3 4:.5 ; block 1:.1 7:.15 ; clap 2:.2 6:.2', k2='kit war 0:.8 4:.6 ; clap 2:.3 6:.3 ; brake 2:.25 5:.15 6:.25 ; tenors 3:.3 7:.4 ; anvil 6:.2 ; tamb 2:.2 4:.12 6:.2',
  form='''
  i : - / t / dyn=.6>.75
  A : bassoon / t oom / dyn=.8>.9
  A : bassoon+clarinet / ch oom t / dyn=.9>.95
  B : fiddle / ch bas k / dyn=.95>1.05
  A : ~men+bassoon / ch bas k st / dyn=1>1.05
  B : ~warm+fiddle / ch bas k zi / with=E@~viola dyn=1>1.1 rit=.15 hold=2
  i : - / t zi / dyn=.65>.85
  A+2 : ~cello+bassoon / t oom zi / dyn=.85>.95
  B+2 : ~violins+fiddle / ch bas k2 st / pad=soft dyn=1.05>1.15
  A+2 : ~men+~women / ch bas k2 st zi / with=E@~cello dyn=1.15>1.2
  B+2 : ~violins+fiddle+~men-1 / ch bas k2 st zi / pad=soft dyn=1.2>1.3 tempo=1.06 rit=.3''', end='lute:b2,f#3,b3,d#4,f#4 brake: anvil: war: fiddle:b4,f#5 bone:b2', roll=.02)

piece('stardeck-17', 'Ion Storm, All Hands', 'green light on every railing, and nobody touches the railings',
  film=True, speed=.15, size=10, beat=2, key='C# minor', hall=(2.8, .9), orn=0, sway=.005, slow=1.4, air=3.5,
  A='c#5:3 d#5:3 e5:4 | g#5:6 f#5:4 | e5:3 f#5:3 a5:4 | g#5:10 | c#5:3 e5:3 b5:4 | a5:6 e5:4 | f#5:3 e5:3 d#5:4 | c#5:10',
  B='e5:6 c#5:4 | f#5:6 c#5:4 | g#5:6 d#5:4 | a5:10 | g5:6 e5:4 | f#5:6 d5:4 | f5:6 d5:4 | d#5:6 g#4:4',
  E='g#4:10 | b4:10 | c#5:10 | b4:10 | g#4:10 | c#5:10 | a4:10 | g#4:10', F='g#4:10 | a4:10 | b4:10 | c#5:10 | b4:10 | a4:10 | bb4:10 | b#4:10',
  i='C#m A C#m G#', a='C#m E A E C#m A F#m C#m', b='C#m F#m G#m A Em D Bb G#', z='C#m A F#m C#',
  zap='arp vtrem 68-86 r1 | 2:3 | 7:4 | 4:2 9:3 | -', cs='arp cspic 37-56 r.8 | 0:0 0.5:0 1:1 2:0 3:0 3.5:0 4:2 5:0 6:0 6.5:0 7:1 8:0 9:2', bas='arp bspic 25-42 r1 | 0:0 3:0 6:0 8:1', vs='arp vspic 60-83 r.8 | 0:0 0.5:1 1:2 1.5:3 2:2 2.5:1 3:0 3.5:1 4:2 4.5:3 5:4 5.5:3 6:0 6.5:1 7:2 7.5:3 8:4 8.5:3 9:2 9.5:1', br='stab tstac:30-42 bstac:42-54 hstac:52-64 | 0:1 3:.8 6:.9 | 0:1 6:.9 8:.8', gk='arp glock 80-99 r3 | 0:4 0.5:2 1:3 6:4 6.5:1 7:2 | 3:3 3.5:1 4:4 8:2 8.5:3',
  t='kit thunder 0:.35 ; sub 0:.5 | tenors 6:.2 7:.25 8:.3 9:.35 | - | tenors 3:.2 4:.25 8:.35 9:.4', k='kit war 0:1 3:.6 6:.8 ; tenors 1:.3 2:.35 4:.35 5:.4 7:.4 8:.45 9:.5 ; clack 0:.3 3:.3 6:.35 | war 0:1 3:.6 6:.8 8:.6 ; tenors 1:.3 2:.35 4:.35 5:.4 7:.4 9:.5 ; clack 0:.3 3:.3 6:.35', k2='kit war 0:1 3:.8 6:.9 9:.6 ; sub 0:.9 6:.5 ; tenors 0.5:.35 1:.4 2:.45 3.5:.4 4:.45 5:.5 6.5:.45 7:.5 8:.55 9:.6 ; clack 0:.4 3:.4 6:.45 ; crash 0:.35 | war 0:1 3:.8 6:.9 8:.7 ; sub 0:.9 6:.5 ; tenors 0.5:.35 1:.4 2:.45 3.5:.4 4:.45 5:.5 6.5:.45 7:.5 9:.6 9.5:.6 ; clack 0:.4 3:.4 6:.45', f=F10,
  form='''
  i : - / t zap / wind pad=trem dyn=.5>.75 swell=scrape
  i : - / cs zap t / dyn=.75>1.05 fill=f swell=thunder
  A : ~cello+~viola / k cs bas / dyn=.95>1.1 fill=f
  B : ~violins / k cs bas gk / pad=low with=F@~cello dyn=1.05>1.2 fill=f
  A : ~violins+~viola / k2 cs bas br / bass=tuba:0 pad=low with=E@~men dyn=1.2>1.3 fill=f rit=.2 hold=4
  B : ~maids / zap t / wind pad=glass tempo=.8 dyn=.5>.7
  i : - / cs vs zap k / dyn=.7>1.2 fill=f swell=thunder
  A : ~women+~violins / k2 cs vs bas br / bass=tuba:0 pad=low with=E@~men dyn=1.25>1.35 fill=f
  B : ~violins+~women / k2 cs vs bas gk / bass=tuba:0 pad=low+choir with=F@~men+~cello dyn=1.3>1.4 fill=f
  A+2 : ~violins+~women+~viola / k2 cs vs bas br / bass=tuba:0 pad=low+choir with=E@~men dyn=1.4>1.5 fill=f rit=.45
  z+2 : - / t gk / wind pad=hum dyn=.7>.4 tempo=.8''', end='tamtam: sub: cello:d#2,a#2 men:d#3,a#3 maids:g4,a#4 bowed:d#5', roll=.03)

piece('stardeck-18', 'The Stowaway Is Very Small', 'it has six legs and has already chosen a favorite',
  film=True, speed=.19, size=6, beat=2, key='C major', lilt=(0, .04), hall=(1.5, .8), orn=.3, sway=.02, slow=1.6, air=2.5, levels=dict(bass=-7),
  A='g5 e5 c5:2 g5 e5 | f5 d5 b4:2 d5:2 | e5 c5 a4:2 e5 c5 | d5:4 g4:2 | g5 e5 c5:2 e5 g5 | a5 f5 d5:2 f5:2 | e5 g5 d5:2 b4:2 | c5:4 -:2',
  B='ab5:2 g5 f5 eb5:2 | g5:2 f5 eb5 d5:2 | f5:2 eb5 d5 c5:2 | b4:2 d5:2 g5:2 | c5 d5 e5 f5 g5:2 | a5 g5 f5 e5 d5:2 | g5:2 f5:2 b4:2 | c5:4 -:2',
  E='e4:6 | g4:6 | c5:4 a4:2 | b4:6 | c5:6 | a4:6 | c5:2 b4:2 g4:2 | e4:6',
  i='C G C G', a='C G Am G C F C/G C', b='Fm Cm Fm G C Dm G C', z='C F G C',
  oom='arp pizz 36-53 r1 | 0:0 | 0:1', pah='stab vpizz:67-79 apizz:59-71 | 2:.6 4:.5 | 2:.6 4:.5 5:.3', xy='arp xylo 72-93 r1 | 0:0 1:2 3:1 4:3 | 0:3 2:2 3:1 5:0', gk='arp glock 84-101 r3 | 0:1 3:3 | 2:2 5:4', legs='kit block 0:.14 0.5:.08 1:.12 1.5:.08 2:.14 2.5:.08 | block 3:.14 3.5:.08 4:.12 4.5:.08 5:.14 5.5:.08', st='stab gstac:41-53 kstac:57-69 | 0:.6 3:.5', hp='arp concert 48-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit tap 0:.25 2:.15 3:.2 5:.12 ; triangle 0:.12 | tap 0:.25 2:.15 4:.2 ; block 5:.12', k2='kit frame 0:.55 3:.35 ; tamb 2:.15 4:.15 5:.1 ; triangle 0:.15 ; tap 1:.12 5:.2',
  form='''
  i : - / legs oom / dyn=.6>.7
  A : warm / oom pah / dyn=.75>.85
  A : clarinet+xylo / oom pah legs / dyn=.85>.9
  B : bassoon-1 / oom st k / dyn=.85>.95 rit=.2 hold=2
  A : piccolo+1 / oom pah xy k / dyn=.9>1
  B : ~violins / oom pah hp k / pad=soft dyn=.95>1.05 rit=.3 hold=3
  i : - / legs / dyn=.5>.6 tempo=.85
  A : bassoon-1 / st legs / dyn=.7>.8 tempo=.85
  A : warm+oboe / oom pah k gk / with=E@~viola dyn=.95>1.05
  B : ~violins+clarinet / oom pah xy k2 / pad=soft dyn=1.05>1.15
  A+2 : ~violins+warm+xylo / oom pah hp k2 gk / with=E@~viola dyn=1.15>1.2
  B+2 : piccolo+1>clarinet / oom pah st k / dyn=1>.9 every=2
  A+2 : ~violins+warm+clarinet / oom pah xy k2 gk / with=E@~viola pad=soft dyn=1.15>1.25 tempo=1.08 rit=.3''', end='xylo:a5,d6 pizz:d2,a2 warm:d6 vpizz:f#5 block:', roll=.01)

piece('stardeck-19', 'Dark Side of the Ring', 'there is a second ship; it has been there longer than we have',
  film=True, speed=.23, size=8, beat=2, key='F# phrygian', hall=(3.8, .9), orn=0, sway=.01, slow=1.9, air=2.5,
  A='f#4:6 g4:2 | a4:4 g4:4 | f#4:6 c#4:2 | d4:8 | b4:6 a4:2 | c5:4 b4:4 | a4:4 g4:4 | f#4:8',
  B='c#5:6 d5:2 | f5:8 | e5:6 c5:2 | c#5:8 | d5:6 f#5:2 | g5:8 | f#5:4 e5:4 | c#5:8',
  E='c#4:8 | d4:8 | a3:8 | a3:8 | d4:8 | e4:8 | d4:8 | a#3:8',
  i='F#m G F#m G', a='F#m G F#m D Bm C G F#', b='F#m Bb C F#m Bm G D/Em F#', z='F#m G F#m F#5',
  eng='arp cspic 36-53 r1 | 0:0 2:0 3:0 5:0 6:0', org='arp organ 54-73 r4 | 0:0 2:1 4:2 6:1', pd='arp pedal 36-48 r5 | 0:0', bw='arp bowed 64-84 r9 | 1:2 | - | 5:1 | -', vs='arp aspic 55-74 r.9 | 0:0 0.5:0 1:1 1.5:0 2:2 2.5:0 3:1 3.5:0 4:0 4.5:0 5:1 5.5:0 6:3 6.5:0 7:2 7.5:1', br='stab tstac:30-42 bstac:42-54 | 0:1 | 0:1 6:.7 7:.8',
  t='kit sub 0:.6 ; tamtam 0:.12 | - | sub 0:.5 ; war 6:.25 | -', k='kit war 0:.9 3:.4 6:.5 ; sub 0:.7 ; anvil 4:.15 | war 0:.9 4:.5 ; sub 0:.5 ; tenors 6:.35 7:.45', k2='kit war 0:1 2:.5 3:.6 6:.8 ; sub 0:.9 ; anvil 4:.35 ; tenors 1:.35 5:.5 7:.55 | war 0:1 3:.6 4:.7 6:.8 ; sub 0:.9 4:.5 ; anvil 4:.35 ; tenors 1:.35 2:.4 5:.5 7:.6', f=F8,
  form='''
  i : - / bw t / drone=ground:f#1 dyn=.4>.55 swell=dread
  A : ~cello / bw t / drone=ground:f#1 dyn=.6>.75
  A : ~monks / eng t pd / pad=dark dyn=.75>.85
  B : ~viola+~cello-1 / eng org k / pad=dark dyn=.85>1 fill=f swell=thunder
  A : ~men+~bone-1 / eng pd k2 br / pad=organ dyn=1.1>1.2 fill=f rit=.25 hold=3
  B : ~maids / bw org / drone=ground:f#1 dyn=.55>.65 tempo=.9
  i : - / eng vs k / dyn=.7>1.1 fill=f swell=dread
  A : ~men+~cello+~bone-1 / eng vs pd k2 br / pad=low with=E@~women dyn=1.2>1.3 fill=f
  B : ~violins+~women / eng vs pd k2 br / pad=low+organ bass=tuba:0 dyn=1.3>1.45 fill=f rit=.45 hold=5
  A : ~low_rec / bw t / drone=ground:f#1 dyn=.55>.35 tempo=.9'''.replace('ground:f#1', 'ground:f#2'), end='tamtam: sub: pedal:f#2 organ:c#3,f#3 ground:f#2', roll=.04)

piece('stardeck-20', 'Gravity Comes Back Slowly', 'first the spoons, then the captain, then the captain’s dignity',
  film=True, speed=.215, size=8, beat=2, key='Bb lydian', hall=(3., .95), orn=.1, sway=.03, slow=1.7, air=2.5,
  A='f5:6 d5:2 | e5:4 c5:4 | d5:6 bb4:2 | c5:8 | g5:6 f5:2 | e5:4 g5:4 | a5:4 f5:4 | d5:8',
  B='d5:2 f5:2 a5:4 | g5:2 e5:2 c5:4 | f5:2 d5:2 bb4:4 | e5:2 f5:2 g5:4 | d5:2 f5:2 bb5:4 | a5:2 g5:2 e5:4 | g5:2 f5:2 eb5:2 c5:2 | f5:8',
  E='bb4:8 | g4:8 | f4:8 | g4:8 | bb4:8 | c5:8 | c5:8 | bb4:8',
  i='Bb C Bb C', a='Bb C Bb C Gm C F Bb', b='Dm C Bb C Bb Am Cm Bb', z='Bb C Bb Bb',
  fl='arp vibes 58-84 r7 | 0:0 1.5:2 4:4 6.5:3 | 1:1 3.5:3 5:5', f2='arp glock 80-99 r6 | 2.5:3 | 0.5:1 5.5:4', hp='arp concert 41-79 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', mar='arp marimba 50-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', bas='arp bspic 28-43 r1 | 0:0 3:0 6:1', b1='arp ground 28-41 r8 | 0:0', vs='arp vspic 60-83 r.8 | 0:0 0.5:1 1:2 1.5:1 2:3 2.5:2 3:1 3.5:2 4:0 4.5:1 5:2 5.5:3 6:4 6.5:3 7:2 7.5:1',
  s1='kit block 3:.12 | - | glint 5:.12 | block 1:.12 6:.1', s2='kit tap 0:.2 ; block 3:.12 | tap 0:.2 5:.12', k='kit frame 0:.6 3:.3 6:.4 ; shake 0:.15 1:.08 2:.12 3:.08 4:.15 5:.08 6:.12 7:.08 ; tap 4:.25', k2='kit war 0:1 3:.6 6:.7 ; sub 0:.8 ; clack 4:.4 ; tenors 2:.35 5:.45 7:.5 ; shake 0:.15 2:.12 4:.15 6:.12 | war 0:1 3:.6 4:.5 6:.7 ; sub 0:.8 ; clack 4:.4 ; tenors 1:.3 2:.35 5:.45 7:.55 ; shake 0:.15 2:.12 4:.15 6:.12', f=F8,
  form='''
  i : - / fl f2 / dyn=.35>.5 tempo=.8
  A : ~maids / fl f2 s1 / dyn=.5>.6 tempo=.8
  A : ~warm / fl hp s2 b1 / with=E@~viola dyn=.65>.75 tempo=.88
  B : ~clarinet / hp mar s2 b1 / pad=soft dyn=.75>.85 tempo=.95
  A : ~cello / mar hp k bas / pad=soft dyn=.9>1
  B : ~violins / mar hp k bas / pad=low dyn=1>1.1 fill=f
  A+2 : ~violins+~women / mar vs k2 bas hp / pad=low with=E@~men bass=tuba:0 dyn=1.2>1.3 fill=f tempo=1.05
  B+2 : ~violins+~women+~viola / mar vs k2 bas hp / pad=low+choir bass=tuba:0 dyn=1.3>1.4 fill=f tempo=1.08 rit=.3
  A+2 : ~warm / fl s2 / pad=hum dyn=.65>.5 rit=.4
  z+2 : - / fl f2 s1 / dyn=.45>.25 tempo=.8''', end='vibes:c4,g4,e5 concert:c2,g2,c3 glock:g6', roll=.15)

piece('stardeck-21', 'The Message Took Nine Years', 'she says the plums are ripe, and to bring a coat',
  film=True, speed=.28, size=6, beat=2, key='B minor', hall=(3., .9), orn=.15, sway=.07, slow=2., air=1.5,
  A='f#4:4 g4:2 | b4:4 a4:2 | g4:2 f#4:2 d4:2 | e4:6 | f#4:4 b4:2 | d5:4 c#5:2 | b4:2 a4:2 c#5:2 | b4:6 | d5:4 e5:2 | f#5:4 d5:2 | c#5:2 b4:2 a4:2 | b4:4 g4:2 | e4:2 g4:2 b4:2 | d5:2 c#5:2 b4:2 | a#4:4 c#5:2 | b4:6',
  B='f#5:4 e5:2 | d5:4 a4:2 | b4:4 d5:2 | g5:6 | f#5:4 d5:2 | e5:4 c#5:2 | d5:2 b4:2 g4:2 | f#4:6',
  E='d4:6 | d4:6 | d4:6 | b3:6 | d4:6 | f#4:6 | e4:6 | d4:6 | f#4:6 | a4:6 | e4:6 | d4:6 | b3:6 | e4:6 | e4:6 | d4:6', F='a4:6 | f#4:6 | g4:6 | b4:6 | a4:6 | a4:6 | d4:6 | c#4:6',
  i='Bm G Bm F#', a='Bm G G Em Bm Bm F#m Bm Bm D A G Em Em F# Bm', b='D D G G D A G F#', z='Bm G Bm Bm',
  pn='arp piano 35-62 r5 | 0:0 1:2 2:3 3:4 4:3 5:2', p2='arp piano 35-57 r7 | 0:0 2:2 4:3', sig='arp glock 85-98 r3 | 0:1 0.5:1 1.5:1 | - | - | 3:2 3.5:2', hp='arp concert 38-72 r7 | 0:0 1:2 2:3 3:4 4:5 5:4', bas='arp ground 28-41 r9 | 0:0', bw='arp bowed 66-83 r9 | 0:2 | - | 3:1 | -', k='kit sub 0:.4 ; tap 4:.1 | -',
  form='''
  i : - / sig bw / dyn=.35>.45
  A : ~cello / p2 sig / dyn=.6>.75
  A : ~cello / pn bas / pad=soft with=E@~viola dyn=.75>.9 rit=.25
  B : ~warm / hp bw / pad=hum dyn=.7>.8 rit=.2
  B : ~violins / pn hp bas k / pad=low with=F@~cello dyn=.95>1.15 swell=cymbal rit=.35 hold=4
  A : ~violins+~cello-1 / pn hp bas k / pad=low with=E@~men dyn=1.1>1 rit=.4 hold=3
  B : piano / p2 sig / dyn=.55>.45
  z : - / sig bw / dyn=.4>.2'''.replace('  B : piano', '  B : ~viola'), end='piano:b1,f#2,d3,f#3 bowed:b4 cello:b2', roll=.2)

piece('stardeck-22', 'Under Sail, by Starlight Only', 'eleven acres of foil, one very gentle push, and all the time in the world',
  film=True, speed=.135, size=12, beat=3, key='D mixo', hall=(3.2, 1.), orn=.1, sway=.02, slow=1.8, air=2.5,
  A='a4:6 d5:3 e5:3 | f#5:9 e5:3 | e5:6 c5:6 | d5:12 | a4:6 d5:3 f#5:3 | g5:9 f#5:3 | e5:6 c5:3 e5:3 | d5:12',
  B='a5:9 g5:3 | f#5:6 d5:6 | g5:9 e5:3 | c5:12 | f5:9 e5:3 | c5:6 f5:6 | g5:6 a5:3 g5:3 | e5:12',
  E='f#4:12 | a4:12 | g4:12 | a4:12 | f#4:12 | b4:12 | g4:12 | a4:12', F='d5:12 | a4:12 | b4:12 | g4:12 | a4:12 | a4:12 | d5:12 | c#5:12',
  i='D C D C', a='D D C D D G C D', b='D Bm Em C F F G A', z='D C D D',
  hp='arp concert 38-81 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3 10:2 11:1 | 0:0 1:2 2:3 3:4 4:5 5:6 6:7 7:6 8:5 9:4 10:3 11:2', lu='arp lute 50-74 r3 | 0:0 2:1 3:2 5:3 6:1 8:2 9:3 11:2', vs='arp vspic 62-83 r.8 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:3 8:4 9:3 10:2 11:1', bas='arp bass 26-43 r3 | 0:0 5:0 6:1 | 0:0 9:1', gk='arp glock 81-98 r5 | 0:0 6:2 | 3:3', bw='arp bowed 66-86 r9 | 0:2 | 6:1',
  t='kit shake 0:.12 2:.06 3:.1 5:.06 6:.12 8:.06 9:.1 11:.06', k='kit frame 0:.6 5:.25 6:.4 11:.25 ; shake 0:.14 2:.08 3:.12 5:.08 6:.14 8:.08 9:.12 11:.08 ; tap 3:.2 9:.22', k2='kit war 0:.9 6:.6 ; sub 0:.7 ; frame 5:.3 11:.35 ; tenors 3:.35 9:.4 10:.35 ; shake 0:.14 3:.12 6:.14 9:.12 ; triangle 0:.18', f=F12,
  form='''
  i : - / hp / wind dyn=.45>.6
  i : - / hp lu t / dyn=.6>.75
  A : fiddle / hp lu t bas / dyn=.75>.85
  A : ~warm / hp lu k bas / with=E@~cello dyn=.85>.95
  B : ~violins / hp k bas / pad=low with=F@~viola dyn=.95>1.1 swell=cymbal
  A : ~women / hp vs k bas / pad=low with=E@~cello dyn=1.05>1.15 fill=f rit=.2 hold=3
  B : ~maids / bw gk hp / pad=glass tempo=.85 dyn=.55>.7
  A : lute / hp t gk / with=E@~viola dyn=.7>.85
  B : ~violins+~viola / hp vs k2 bas / pad=low with=F@~men dyn=1.1>1.25 fill=f swell=thunder
  A+2 : ~violins+~women / hp vs k2 bas gk / pad=low+choir bass=bass:0 with=E@~men+~cello dyn=1.3>1.4 fill=f rit=.3
  z+2 : fiddle / hp / wind dyn=.6>.35 rit=.4'''.replace('z+2 : fiddle', 'z+2 : -'), end='concert:e2,b2,e3,g#3,b3,e4 lute:b4 fiddle:e4,b4 bowed:g#5', roll=.12)

piece('stardeck-23', 'The Old Robot Winds Down', 'he only means to rest his eyes, he says, and he has said it for sixty years',
  film=True, speed=.22, size=6, beat=2, key='G major', hall=(1.8, .85), orn=.2, sway=.02, slow=2.2, air=2., levels=dict(arp=-7),
  A='d5:2 b4 d5 g5:2 | f#5:2 d5:4 | e5:2 c5 e5 a5:2 | f#5:4 d5:2 | b5:2 a5 g5 f#5:2 | e5:2 g5:4 | d5:2 c5 b4 a4:2 | g4:6',
  B='b4:2 c5 d5 e5:2 | a4:4 e5:2 | d5:2 c5 b4 c5:2 | b4:6 | eb5:2 d5 c5 g4:2 | d5:4 b4:2 | c#5:2 e5 d5 c#5:2 | d5:6',
  E='g4:6 | f#4:6 | g4:6 | a4:6 | g4:6 | g4:6 | f#4:6 | d4:6',
  i='G D G D', a='G D C D G C D G', b='G Am D G Cm G A D', z='G C G G',
  bx='arp glock 80-98 r3 | 0:0 1:2 2:3 3:1 4:3 5:2', oom='arp pizz 38-53 r1 | 0:0', pah='stab apizz:57-69 kstac:59-71 | 2:.5 4:.45', hc='arp harpsi 55-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', tk='kit clack 0:.1 1:.05 2:.08 3:.05 4:.08 5:.05', ka='arp kalimba 67-88 r4 | 0:0 2:2 3:3 5:1', bas='arp bass 31-45 r3 | 0:0', bw='arp bowed 67-86 r9 | 0:2 | - | - | 3:1',
  k='kit brake 0:.1 3:.07 ; block 2:.12 4:.1 ; tap 0:.25 | block 2:.12 4:.1 5:.07 ; tap 0:.25 3:.15', k2='kit frame 0:.5 ; brake 0:.1 ; block 2:.12 4:.12 ; tamb 2:.12 4:.12 ; tap 5:.15',
  form='''
  i : - / tk bx / dyn=.55>.7
  A : clarinet / tk oom pah / dyn=.75>.85
  A : glock+warm / oom pah k / dyn=.85>.95
  B : bassoon / hc oom k / dyn=.85>.95
  A : oboe / hc oom pah k / with=E@~viola dyn=.95>1
  B : ~violins / hc bas pah k2 / pad=soft dyn=1>1.1 rit=.2 hold=2
  A : ~violins+clarinet / bx bas pah k2 / with=E@~viola dyn=1.1>1.15
  B : ~cello / ka bw tk / pad=hum dyn=.75>.85 tempo=.92 rit=.2
  A : warm+~violins-1 / bx bas pah k / with=E@~viola dyn=1>.9 tempo=.96
  A : clarinet / tk bx oom / dyn=.7>.6 tempo=.86 rit=.2
  A : glock / tk / dyn=.55>.4 tempo=.7 rit=.7
  i : - / tk / dyn=.3>.15 tempo=.5 rit=.8'''.replace('  A : glock+warm', '  A : warm').replace('  A : glock /', '  A : kalimba-1 /'), end='kalimba:g4,d5 glock:g5', roll=.3)

piece('stardeck-24', 'Council of a Hundred Worlds', 'the anthem has a hundred verses; by custom only the first is sung, and by custom everyone cries',
  film=True, speed=.235, size=12, beat=4, key='D major', hall=(4., 1.), orn=0, sway=.01, slow=1.9, air=2.5,
  A='d5:4 e5:2 f#5:2 d5:4 | a5:8 g5:4 | f#5:4 e5:2 d5:2 b4:4 | c#5:12 | d5:4 e5:2 f#5:2 g5:4 | b5:8 a5:4 | g5:4 f#5:4 e5:4 | d5:12',
  S='a4:8 b4:4 | d5:8 b4:4 | a4:8 g4:4 | a4:12 | f#4:8 b4:4 | d5:8 d5:4 | b4:4 a4:4 c#5:4 | a4:12',
  B='f#5:8 e5:4 | d5:4 c#5:4 b4:4 | g5:8 f#5:4 | e5:12 | f5:8 e5:4 | d5:4 c5:4 a4:4 | bb4:4 d5:4 g5:4 | e5:8 c#5:4',
  F='d5:8 a4:4 | f#4:12 | b4:12 | c#5:12 | a4:12 | f4:12 | g4:12 | a4:12',
  i='D D A D', a='D D/G D A D G G/A D', b='D Bm G A F Dm Gm A', z='D G D D',
  org='arp pipes 50-74 r3 | 0:0 2:1 4:2 6:3 8:4 10:3', hp='arp concert 38-80 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3 10:2 11:1', bl='arp toll 72-86 r9 | 0:0 | - | 0:1 | -', bas='arp pedal 31-45 r5 | 0:0 8:1', mid='arp aspic 57-76 r.9 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2 8:3 9:2 10:1 11:2', fan='stab hstac:53-65 bstac:45-57 | 0:1 2:.6 3:.6 4:.9 | - '.replace(' | - ', ' | 8:.7 10:.7 11:.6'),
  t='kit sub 0:.5 ; rope 8:.15 9:.1 10:.15 11:.2 | sub 0:.5', k='kit war 0:.8 4:.4 8:.5 ; rope 0:.25 4:.2 8:.25 10:.15 11:.2 ; sub 0:.5', k2='kit war 0:1 4:.6 8:.8 ; sub 0:.9 ; crash 0:.4 ; tenors 2:.35 6:.4 10:.5 11:.5 ; rope 0:.35 4:.3 8:.35 | war 0:1 4:.6 8:.8 10:.6 ; sub 0:.9 ; tenors 2:.35 6:.4 9:.45 11:.55 ; rope 0:.35 4:.3 8:.35', f=F12,
  form='''
  i : - / org t / pad=organ dyn=.5>.65
  A : ~men / bl t / with=S@~monks dyn=.7>.8
  A : ~women / hp t / pad=organ with=S@~men dyn=.85>.95 rit=.2
  B : ~viola / hp k / pad=soft with=F@~cello dyn=.85>1.05 swell=cymbal
  i : - / fan k / pad=low dyn=.95>1.15 fill=f
  A : ~violins+~trumpet-1 / hp mid k bas / pad=low with=S@~men dyn=1.15>1.25 fill=f
  B : ~maids / bl hp / pad=hum tempo=.88 dyn=.6>.9 swell=thunder rit=.3 hold=4
  A+2 : ~violins+~women / org mid k2 bas bl / pad=low+organ with=S@~men+~cello bass=tuba:0 dyn=1.35>1.45 fill=f rit=.5'''.replace('with=S@~monks', 'with=S@~monks'), end='war: sub: tamtam: pedal:e2 pipes:e3,b3,e4,g#4,b4 men:e3,b3 women:g#4,b4 violins:e5 toll:e5', roll=.02)

piece('stardeck-25', 'Set a Course for Morning', 'any morning; there are several within reach',
  film=True, speed=.142, size=12, beat=3, key='E lydian', hall=(2.8, .95), orn=.05, sway=.01, slow=1.6, air=3.,
  A='g#5:9 f#5:3 | a#5:6 f#5:6 | b5:6 g#5:3 e5:3 | f#5:12 | e5:6 g#5:3 b5:3 | a5:9 g#5:3 | f#5:6 e5:3 d#5:3 | e5:12',
  B='c#5:6 e5:6 | d#5:9 b4:3 | a4:6 c#5:6 | e5:12 | g5:9 e5:3 | f#5:6 a5:6 | g#5:6 f#5:3 e5:3 | f#5:12',
  E='b4:12 | c#5:12 | g#4:12 | b4:12 | g#4:12 | e4:12 | c#5:6 b4:6 | g#4:12', F='g#4:12 | f#4:12 | e4:12 | g#4:12 | b4:12 | d5:12 | b4:12 | d#5:12',
  i='E F# E F#', a='E F# E B C#m A F#m/B E', b='C#m B A C#m Em D E B', z='E F# E E',
  mid='arp aspic 57-76 r.8 | 0:0 1:1 2:1 3:2 4:1 5:1 6:3 7:2 8:2 9:2 10:1 11:1', vs='arp vspic 62-85 r.8 | 0:0 1:1 2:2 3:3 4:2 5:3 6:4 7:3 8:2 9:3 10:2 11:1', hp='arp concert 40-80 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3 10:2 11:1', mar='arp marimba 52-76 r1 | 0:0 2:1 3:2 5:3 6:1 8:2 9:3 11:4', bas='arp bspic 28-43 r1 | 0:0 3:0 5:0 6:1 9:0 11:0', gk='arp glock 80-97 r3 | 0:0 3:1 6:2 9:3 | 0:3 3:2 6:4 9:1', pn='arp piano 40-76 r4 | 0:0 3:2 5:3 6:4 9:3 11:5',
  t='kit shake 0:.14 2:.08 3:.12 5:.08 6:.14 8:.08 9:.12 11:.08 ; tap 0:.25 6:.2', k='kit war 0:.8 6:.55 ; shake 0:.14 2:.08 3:.12 5:.08 6:.14 8:.08 9:.12 11:.08 ; tenors 3:.3 5:.25 9:.35 11:.3 ; clack 3:.2 9:.25', k2='kit war 0:1 5:.5 6:.8 9:.5 ; sub 0:.8 ; crash 0:.3 ; tenors 2:.35 3:.4 4:.35 8:.4 10:.45 11:.55 ; rope 3:.4 9:.45 | war 0:1 3:.5 6:.8 11:.7 ; sub 0:.8 ; tenors 2:.35 4:.4 5:.45 8:.45 9:.5 10:.55 ; rope 3:.4 9:.45', f=F12,
  form='''
  i : - / mar t / dyn=.55>.7
  i : - / mar mid t pn / dyn=.7>.9 swell=cymbal
  A : ~warm+~clarinet / mar mid t / dyn=.85>.95
  B : ~cello / mar pn k bas / pad=soft with=F@~viola dyn=.9>1.05 fill=f
  A : ~violins / mid hp k bas / pad=low with=E@~men dyn=1.05>1.15 fill=f
  B : ~women+~violins-1 / mid hp k bas gk / pad=low with=F@~cello dyn=1.1>1.2 fill=f rit=.25 hold=4
  A : ~oboe / mar gk / pad=glass tempo=.88 dyn=.6>.75
  i : - / mid mar vs k / dyn=.75>1.15 fill=f swell=thunder
  B : ~violins+~women / mid vs k2 bas gk / pad=low bass=tuba:0 with=F@~men dyn=1.2>1.3 fill=f
  A+2 : ~violins+~women+~viola-1 / mid vs k2 bas gk hp / pad=low+choir bass=tuba:0 with=E@~men+~cello dyn=1.35>1.45 fill=f
  A+4 : ~violins+~women / mid vs k2 bas gk hp / pad=low+choir bass=tuba:0 with=E@~men+~cello dyn=1.4>1.5 fill=f rit=.5''', end='war: sub: crash: tuba:g#1 bone:g#2,d#3 cello:g#2,d#3 men:g#3,d#4 women:b#4,d#5 violins:g#5 glock:g#6 concert:g#2,d#3', roll=.01)
