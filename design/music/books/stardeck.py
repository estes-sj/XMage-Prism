"""Star deck: a survey ship far from home, of our own making. Broad strings and a few horns for the voyage, glass, bowed metal and
closed voices for the dark outside. No theme of any film or series is quoted."""
from studio import piece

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
