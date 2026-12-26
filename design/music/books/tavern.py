"""More songs for the tavern's bard. His hands need an even number of eighths in a bar."""
from studio import piece

HALL = dict(hall=(1.15, 1.), air=2.)

piece('bard-herring', 'Herring for the Bishop', 'he ordered salmon; the town plays on until he has left', **HALL,
  speed=.165, size=8, beat=2, key='A dorian', lilt=(0, .07), orn=.45,
  A='a4 c5 e5 a5 g5:2 e5:2 | f#5 e5 d5 f#5 e5:2 c5:2 | a4 c5 e5 a5 g5 e5 d5 c5 | b4:2 g4:2 b4:4 | a4 c5 e5 a5 g5:2 e5:2 | f#5 g5 a5 f#5 g5:2 e5:2 | d5 f#5 e5 d5 b4 d5 g4 b4 | a4:6 -:2',
  B='a5:2 a5 g5 a5:2 e5:2 | g5:2 g5 f#5 g5:2 d5:2 | f#5:2 f#5 e5 f#5 g5 a5 f#5 | e5:3 d5 c5:2 e5:2 | a5:2 a5 b5 c6:2 a5:2 | b5 a5 g5 e5 d5:2 g5:2 | f#5 a5 f#5 d5 e5 d5 c5 b4 | a4:6 -:2',
  a='Am D/Am Am G Am D/Em G Am', b='Am G D Am Am G D/Em Am', i='Am G Am Em',
  l='hand lute | 0b 2s 3s.6 4f 6s 7s.6', l2='hand gut | 2s.7 6s.7', cs='arp cspic 40-57 r1 | 0:0 4:1 | 0:0 3:0 4:1 7:1', hp='arp harp 48-81 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  k='kit frame 0:1 4:.6 ; tap 2:.6 3:.3 6:.7 7:.4', k2='kit frame 0:1 4:.7 ; tap 2:.7 3:.35 6:.8 7:.45 ; tamb 2:.6 6:.8 ; clap 6:.5 ; drum 0:.5', f='kit tap 0:.6 1:.5 2:.8 3:.5 4:.7 5:.6 6:.9 7:.7 ; frame 0:.9 4:.8',
  form='''
  i : - / l k / dyn=.75
  A : lead / l k / bass=bass:0,4
  A : fiddle+lead / l l2 k2 / bass=bass:0,4 fill=f
  B : recorder / l cs k2 / bass=bass:0,4
  B : recorder+fiddle / l l2 cs k2 / bass=bass:0,4 pad=soft fill=f
  A : bassoon-1>flute / l k / walk
  B : fiddle / l hp k2 / bass=bass:0,4 pad=soft
  A : ~cello-1 / hp / dyn=.75 pad=high
  B : lead>pluck / k / drone=cello:a2,e3 dyn=.85 orn=.2
  A+2 : fiddle+recorder / l l2 cs k2 / bass=bass:0,4 pad=low fill=f
  B+2 : fiddle+recorder+lead / l l2 cs k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : fiddle+flute+lead / l l2 hp cs k2 / bass=bass:0,4 pad=low fill=f''', end='lute', roll=.015)

piece('bard-mill', 'The Miller’s Other Daughter', 'everybody sang about the first one; this is the one who runs the mill', **HALL,
  speed=.225, size=6, beat=3, key='D major', lilt=(0, .09, .03), orn=.4, sway=.03,
  A='f#4:2 a4 d5:2 e5 | f#5:3 d5:3 | e5:2 c#5 a4:2 c#5 | d5:3 b4:3 | g4:2 b4 d5:2 g5 | f#5:3 d5:3 | e5 f#5 e5 c#5:2 a4 | d5:6',
  B='a5:3 f#5:2 a5 | g5:3 e5:3 | f#5:2 e5 d5:2 b4 | a4:3 c#5:3 | b4:2 d5 g5:2 f#5 | e5:2 c#5 a4:3 | d5 e5 f#5 e5:2 c#5 | d5:6',
  C='b4:3 f#5:3 | e5:3 c#5:3 | d5:3 b4:3 | f#4:6 | g4:3 b4:3 | d5:3 f#5:3 | e5:3 c#5:3 | a4:6',
  a='D D A G/G/Bm G D A D', b='D Em D/D/G A G A D/A D'.replace('D/D/G', 'D/D/Bm'), c='Bm A Bm F#m G D A A', i='D G D A',
  l='hand lute | 0b 2s.7 3f 5s.7', hp='arp harp 43-81 r4 | 0:0 2:2 3:3 5:4 | 0:0 1:2 2:3 3:4 4:5 5:3', pz='arp pizz 38-57 r1.5 | 0:0 3:1 | 0:0 3:2 5:1', wh='arp apizz 54-71 r1 | 2:1 5:2 | 1:1 2:2 5:3',
  k='kit frame 0:.8 3:.5 ; tap 2:.4 5:.5', k2='kit frame 0:.9 3:.6 ; tap 2:.5 5:.6 ; tamb 3:.6 5:.3 ; rim 0:.4 1:.2 2:.3 3:.4 4:.2 5:.35',
  form='''
  i : - / l / dyn=.7
  A : lead / l k / 
  A : tenor+lead / l hp k / bass
  B : fiddle / l hp k / bass=bass:0,3 pad=soft
  A : clarinet+lead / l pz wh k2 / bass=bass:0,3 2nd=bassoon
  C : ~cello / hp / pad=high dyn=.8
  C : ~violins / hp wh / pad=low with=C@~cello-1 swell
  A : pluck>recorder-1>lead>gstac / l k / walk
  B : fiddle+recorder / l pz wh k2 / bass=bass:0,3 pad=soft
  A+2 : violins+lead / l hp pz k2 / bass=bass:0,3 pad=low 2nd=clarinet
  B+2 : fiddle+flute+recorder / l hp pz wh k2 / bass=bass:0,3 pad=low ans=horn:52-64
  A+2 : lead / l / dyn=.65''', end='harp', roll=.07)

piece('bard-chimney', 'Smoke from Three Chimneys', 'one warm, one cold, one that nobody mentions', **HALL,
  speed=.33, size=6, beat=2, key='E minor', orn=.25, sway=.06, slow=1.3,
  A='b4:2 e5:2 g5:2 | f#5:3 e5 b4:2 | c5:2 e5:2 d5:2 | b4:6 | a4:2 c5:2 e5:2 | d5:3 b4 g4:2 | a4:2 b4:2 f#4:2 | e4:6',
  B='g5:4 a5:2 | b5:3 a5 g5:2 | f#5:2 d5:2 a4:2 | e5:6 | c5:4 d5:2 | e5:3 g5 f#5:2 | e5:2 b4:2 d#5:2 | b4:6',
  a='Em D/Em/Em C/C/G Em Am G Am/B Em', b='C G D Am Am Em/Em/D Em/Em/B B', i='Em C Am B',
  hp='arp harp 40-79 r5 | 0:0 1:2 2:3 3:4 4:3 | 0:0 2:3 3:4 5:2 | 0:0 1:1 2:3 4:5', gt='arp gut 40-62 r3 | 0:0 2:2 4:1 | 0:0 3:2 5:1', ps='arp psaltery 62-83 r5 | 4:2 | - | 2:1 | -',
  k='kit frame 0:.5 4:.3', k2='kit frame 0:.6 ; tap 2:.3 4:.4 5:.2 ; tamb 4:.25',
  form='''
  i : - / hp / dyn=.65
  A : ~tenor / hp / 
  A : ~fiddle / hp gt k / bass
  B : ~cello+tenor-1 / hp k / pad=high bass
  A : ~viola / gt ps / pad=dark dyn=.8
  B : ~violins / hp gt k2 / pad=low bass=bass:0,4 ans=horn:52-64 swell
  A : ~fiddle+cello-1 / hp gt ps k2 / pad=low bass
  A : ~lead / hp / dyn=.65''', end='harp', roll=.13)

piece('bard-bet', 'I Can Carry That Barrel', 'he could not', **HALL,
  speed=.152, size=8, beat=2, key='G mixo', lilt=(0, .06), orn=.35,
  A='g4 b4 d5 g5 f5 d5 c5 a4 | b4 d5 g4 b4 a4:2 f4:2 | g4 b4 d5 g5 a5 g5 f5 d5 | e5 c5 d5 b4 g4:4 | d5 g5 b5 g5 f5 a5 f5 c5 | e5 g5 e5 c5 d5:2 b4:2 | c5 e5 d5 b4 a4 c5 f4 a4 | g4:4 d5:2 g4:2',
  B='g5:2 g5:2 a5 g5 f5 d5 | f5:2 f5:2 g5 f5 e5 c5 | e5:2 e5:2 f5 e5 d5 b4 | c5 d5 e5 f5 d5:4 | g5:2 g5:2 b5 a5 g5 d5 | f5 g5 a5 f5 c5:2 f5:2 | e5 d5 c5 b4 a4 f4 a4 c5 | b4:2 g4:2 g4:4',
  a='G G/F G C/G G/F C/G C/F G', b='G F C C/G G F C/F G', i='G F C G',
  l='hand lute | 0b 2s 3s.5 4b 6s 7s.5 | 0b 1s.4 2s 4f 6s 7s.6', cs='arp cspic 43-60 r1 | 0:0 1:0 3:1 4:0 6:2 | 0:0 2:1 3:0 4:0 6:1 7:1', ac='stab hstac:55-67 bstac:47-59 | 0:.7 | - | 6:.7 | 4:.6 6:.7',
  k='kit frame 0:1 4:.7 ; tap 2:.6 6:.7 7:.4', k2='kit frame 0:1 3:.5 4:.8 ; tap 2:.7 6:.8 7:.5 ; clap 2:.5 6:.6 ; rim 0:.5 1:.3 2:.5 3:.3 4:.5 5:.3 6:.5 7:.35 ; drum 0:.6 4:.4', k3='kit frame 0:.9 ; clap 2:.5 6:.6', f='kit frame 0:1 2:.6 3:.7 4:.9 6:.8 ; tap 1:.6 5:.7 7:.9 ; tamb 6:1',
  form='''
  i : - / k3 / drone=cello:g2,d3 dyn=.8
  A : bassoon-1 / k3 / drone=cello:g2,d3 dyn=.85
  A : lead+bassoon-1 / l k / bass=bass:0,4 fill=f
  B : fiddle / l k2 / bass=bass:0,4
  B : fiddle+lead / l cs k2 / bass=bass:0,4 fill=f
  A : recorder / l k2 / bass=bass:0,4 pad=soft
  A : pluck>gstac-1>recorder>lead / k3 / drone=cello:g2,d3 orn=0
  B : clarinet>tin / l ac k2 / bass=bass:0,4
  A : fiddle+recorder / l cs k2 / bass=bass:0,4 pad=soft fill=f
  B+2 : fiddle+flute / l cs ac k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  A+2 : fiddle+recorder+lead / l cs k2 / bass=bass:0,4 pad=low fill=f
  B+2 : violins+recorder+lead / l cs ac k2 / bass=bass:0,4 pad=low
  A+2 : fiddle+recorder+bassoon-1 / l cs ac k2 / bass=bass:0,4 pad=low fill=f''', end='lead', roll=.012)

piece('bard-moon', 'The Moon Owes Me a Shilling', 'she borrowed it for a tide and has been avoiding him since', **HALL,
  speed=.24, size=10, beat=2, key='C major', cut=2, orn=.3, sway=.03,
  A='e5:3 d5 c5:2 g4:4 | a4:3 b4 c5:2 e5:4 | f5:3 e5 d5:2 a4:2 c5:2 | b4:6 -:4 | e5:3 f5 g5:2 c5:4 | a5:3 g5 f5:2 d5:4 | e5:2 c5:2 a4:2 b4:2 d5:2 | c5:6 -:4',
  B='a4:4 c5:2 e5:4 | g5:4 f5:2 e5:4 | d5:4 f5:2 a5:4 | g5:6 -:4 | f5:4 e5:2 d5:4 | e5:4 d5:2 c5:4 | d5:2 f#5:2 a5:2 g5:2 f#5:2 | g5:6 -:4',
  a='C/C Am/C F/Dm G C F/Dm Am/G C', b='Am C/C Dm Em/C Dm C/Am D G', i='C F C G',
  l='hand lute | 0b 2s.7 4s.5 6f 8s.7', hp='arp harp 48-83 r4 | 0:0 1:2 2:3 4:4 6:3 8:2 | 0:0 2:3 3:4 6:5 7:4 9:2', kl='arp kalimba 60-81 r3 | 3:2 5:1 9:3 | 1:1 4:3 8:2', pz='arp apizz 52-69 r1.5 | 4:1 8:2 | 2:2 8:1',
  k='kit frame 0:.7 6:.5 ; tap 4:.4 8:.4', k2='kit frame 0:.8 6:.6 ; tap 2:.35 4:.5 8:.55 9:.3 ; tamb 4:.4 8:.5 ; rim 0:.3 2:.3 4:.35 6:.3 8:.35',
  form='''
  i : - / l / dyn=.7
  A : tenor / l k / 
  A : lead+tenor / l hp k / bass=bass:0,6
  B : ~cello-1 / hp pz k / bass=bass:0,6 pad=high
  A : clarinet / l kl k2 / bass=bass:0,6 pad=soft
  B : ~violins / l hp pz k2 / bass=bass:0,6 pad=low ans=horn:52-64
  A : pluck>recorder>glock>lead / l k / orn=.1
  A : fiddle+recorder / l hp pz k2 / bass=bass:0,6 pad=low 2nd=clarinet
  A : lead / l / dyn=.65''', end='harp', roll=.08)

piece('bard-boots', 'Dance of the Left Boots', 'the right ones were eaten in the winter', **HALL,
  speed=.148, size=12, beat=3, key='G minor', cut=2, lilt=(0, .05, .03), orn=.4,
  A='g4:2 bb4 d5:2 g5 f5:2 d5 bb4:3 | c5:2 d5 eb5:2 c5 a4:3 f4:3 | bb4:2 d5 g5:2 bb5 a5:2 g5 f5:3 | d5:3 f#5:3 g5:3 -:3 | eb5:2 g5 bb5:2 g5 f5:2 d5 bb4:3 | c5:2 eb5 g5:2 eb5 d5:3 bb4:3 | a4 bb4 c5 eb5:2 c5 a4:2 f#4 d4:3 | g4:3 d5:3 g4:3 -:3',
  B='g5:3 g5:2 a5 bb5:2 a5 g5:3 | f5:3 f5:2 g5 a5:2 f5 c5:3 | eb5:3 eb5:2 f5 g5:2 eb5 bb4:3 | d5:2 c5 d5:2 f#5 a5:3 d5:3 | g5:3 bb5:2 g5 d5:3 g5:3 | f5:3 a5:2 f5 c5:3 f5:3 | eb5:2 d5 c5:2 eb5 d5:2 c5 a4:2 f#4 | g4:6 -:6',
  a='Gm/Bb F/F Gm/Bb D/Gm Eb/Bb Cm/Gm F/D Gm', b='Gm F Eb D Gm F Cm/D Gm', i='Gm F Gm D',
  l='hand lute | 0b 2s.6 3s 5s.6 6f 8s.6 9s 11s.6', cs='arp cspic 38-57 r1 | 0:0 3:0 6:1 9:0 | 0:0 2:0 3:1 6:0 9:2 11:1', wd='arp marimba 50-72 r1 | 2:2 5:1 8:3 11:2 | 1:1 2:2 5:3 7:1 8:2 11:3',
  k='kit frame 0:1 6:.7 ; tap 3:.6 9:.7 11:.4', k2='kit frame 0:1 5:.4 6:.8 ; tap 3:.7 9:.8 11:.5 ; clap 3:.5 9:.6 ; rim 0:.4 2:.3 3:.4 5:.3 6:.4 8:.3 9:.4 11:.3 ; tamb 9:.6 ; drum 0:.6 6:.4', f='kit frame 0:1 3:.6 6:.9 9:.9 ; tap 2:.6 5:.6 7:.5 8:.7 10:.6 11:.9 ; tamb 6:.7 9:1',
  form='''
  i : - / l k / dyn=.75
  A : fiddle-1 / l k / bass=bass:0,6
  A : fiddle+lead / l cs k2 / bass=bass:0,6 fill=f
  B : recorder / l wd k2 / bass=bass:0,6
  B : fiddle+recorder / l cs wd k2 / bass=bass:0,6 pad=soft fill=f
  A : lead>gstac-1>pluck>kstac / k / drone=cello:g2,d3 orn=.1
  A : clarinet+bassoon-1 / l cs k2 / walk pad=soft
  B : oboe>fiddle / l wd k2 / bass=bass:0,6 pad=soft fill=f
  A+2 : violins+recorder+lead / l cs wd k2 / bass=bass:0,6 pad=low
  B+2 : fiddle+flute+recorder / l cs wd k2 / bass=bass:0,6 pad=low 2nd=clarinet fill=f''', end='lute', roll=.015)

piece('bard-debt', 'Pay Me in Apples', 'a harvest bargain, argued between a clarinet and a tuba, both right', **HALL,
  speed=.2, size=8, beat=2, key='F major', lilt=(0, .14), orn=.25,
  A='c5:2 f5 a5 g5:2 e5:2 | f5:2 d5 bb4 c5:4 | a4:2 d5 f5 e5 d5 c5 a4 | bb4 a4 g4 a4 g4:4 | c5:2 f5 a5 g5:2 bb5:2 | a5 g5 f5 d5 c5:2 f5:2 | bb4 d5 f5 d5 c5 e5 g5 e5 | f5:6 -:2',
  B='d5:2 a4:2 f4:2 d5:2 | e5:3 d5 c#5:4 | f5:2 d5:2 bb4:2 f5:2 | g5:3 f5 e5:4 | a5 g5 f5 e5 d5:2 a4:2 | bb4 c5 d5 f5 g5:2 d5:2 | c5 b4 c5 d5 e5 f5 g5 bb5 | a5:4 c5:4',
  a='F/C Bb/F Dm C F/C Dm/F Bb/C F', b='Dm A Bb C Dm Gm C F', i='F C F C',
  um='arp tuba 29-46 r1 | 0:0 4:1', l='hand lute | 0b 2s 4f 6s 7s.5', pz='arp vpizz 60-79 r1 | 2:1 6:2 | 2:2 5:1 6:3', st='stab kstac:57-68 gstac:48-60 | 2:.5 6:.6', bal='arp harp 48-79 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2',
  k='kit tap 2:.6 6:.7 ; frame 0:.8 4:.5', k2='kit tap 2:.6 6:.7 7:.4 ; frame 0:.9 4:.6 ; tamb 2:.5 6:.7 ; rim 0:.3 3:.3 4:.3 7:.3 ; clap 6:.35',
  form='''
  i : - / um k / dyn=.7
  A : clarinet>tuba-1 / l k / orn=.1
  A : clarinet / um l pz k / bass
  B : tuba-1 / l pz k2 / orn=0
  B : lead+clarinet-1 / um l bal k2 / 
  A : fiddle / um l st k2 / bass
  A : ~tenor / bal / pad=soft dyn=.75
  B : oboe>tuba-1 / l pz st k2 / orn=.1
  A : clarinet>tuba-1>fiddle>bassoon-1 / um k / orn=.1
  A : violins+clarinet / um l pz bal k2 / bass pad=low
  B : recorder+fiddle / um l st pz k2 / bass pad=soft
  A : fiddle+recorder+clarinet-1 / um l bal st k2 / bass pad=low ans=horn:53-65''', end='lute', roll=.02)

piece('bard-road', 'Half a Mile from Anywhere', 'you can see the light, and it does not get nearer, and that is all right', **HALL,
  speed=.29, size=8, beat=2, key='Bb major', orn=.3, sway=.05, slow=1.2,
  A='f4:2 bb4:2 d5:3 c5 | bb4:3 g4 f4:4 | g4:2 bb4:2 eb5:3 d5 | c5:6 -:2 | f5:2 d5:2 bb4:3 d5 | c5:3 bb4 g4:4 | a4:2 bb4 c5 d5:2 a4:2 | bb4:6 -:2',
  B='d5:3 eb5 f5:4 | g5:3 f5 d5:4 | eb5:3 d5 c5:2 g4:2 | f4:6 -:2 | bb4:3 c5 d5:4 | f5:3 eb5 c5:4 | bb4:2 g4:2 e4:2 bb4:2 | a4:4 c5:4',
  a='Bb Eb/Bb Eb F Bb Eb F Bb', b='Bb Gm Cm Bb Gm F C F', i='Bb Eb Bb F',
  lt='arp lead 46-72 r2.5 | 0:0 2:2 3:3 4:1 6:3 7:2 | 0:0 2:3 4:1 5:2 6:3', hp='arp harp 43-82 r4 | 0:0 1:2 3:3 4:4 6:5 | 0:0 2:3 4:5 5:4', sh='arp gut 50-74 r2 | 2:1 6:2 | 2:2 5:1 7:3',
  k='kit frame 0:.6 4:.4 ; tap 6:.3', k2='kit frame 0:.7 4:.5 ; tap 2:.3 6:.45 7:.25 ; shake 0:.3 2:.35 4:.3 6:.4 ; tamb 6:.3',
  form='''
  i : - / lt / dyn=.65
  A : ~tenor / lt / 
  A : ~fiddle / lt hp k / bass
  B : ~cello / hp sh k / pad=high bass
  A : ~clarinet / lt sh k2 / bass=bass:0,4 pad=soft 2nd=viola
  B : ~violins+tenor / hp sh k2 / bass=bass:0,4 pad=low ans=horn:53-65 swell
  A : ~fiddle+flute / lt hp sh k2 / bass=bass:0,4 pad=low
  A : ~lead / hp / dyn=.7''', end='harp', roll=.1)

piece('bard-cat', 'Who Let the Cat Judge?', 'a contest of songs, decided from the windowsill', **HALL,
  speed=.194, size=6, beat=3, key='E mixo', lilt=(0, .09, .03), orn=.5,
  A='e5 g#5 b5 a5 g#5 f#5 | e5 f#5 d5 b4:3 | d5 f#5 a5 g#5 f#5 e5 | f#5 d5 a4 d5:3 | e5 g#5 b5 c#6 b5 a5 | g#5 a5 f#5 e5:3 | d5 f#5 e5 d5 b4 a4 | e5:3 -:3',
  B='b5:2 g#5 e5:2 g#5 | a5:2 f#5 d5:3 | g#5:2 e5 b4:2 e5 | f#5:2 e5 d5:3 | c#5:2 e5 a5:2 g#5 | f#5:2 d5 a4:3 | b4 d5 f#5 a5 f#5 d5 | e5:3 b4:3',
  C='e4:3 g#4:3 | a4:6 | b4:3 g#4:3 | d5:6 | c#5:3 a4:3 | d5:3 f#5:3 | e5:3 d5:3 | b4:6',
  a='E Bm/Bm/E D D E E D E', b='E D E D A D Bm E', c='E A E D A D Em E'.replace('Em E', 'A/D E'), i='E D E D',
  l='hand lute | 0b 2s.7 3f 5s.7 | 0b 1s.4 2s.7 3f 5s.7', hp='arp harp 52-83 r3 | 0:0 1:2 2:3 3:4 4:3 5:2', cs='arp cspic 40-59 r1 | 0:0 3:0 5:1 | 0:0 2:0 3:1', rb='arp pluck 59-81 r1 | 2:1 5:3 | 1:1 2:2 4:3',
  k='kit frame 0:.9 3:.6 ; tap 2:.4 5:.5', k2='kit frame 0:1 3:.7 ; tap 2:.5 5:.6 ; tamb 0:.4 2:.3 3:.7 5:.4 ; clap 3:.4 ; rim 0:.3 1:.2 2:.3 3:.3 4:.2 5:.3', f='kit frame 0:1 2:.6 3:.9 5:.8 ; tap 1:.6 4:.7 5:.8 ; tamb 3:.8 5:1',
  form='''
  i : - / l k / dyn=.75
  A : fiddle / l k / bass=bass:0,3
  A : fiddle / l rb k2 / bass=bass:0,3 fill=f
  B : lead / l rb k2 / bass=bass:0,3
  B : recorder+lead / l cs k2 / bass=bass:0,3 pad=soft fill=f
  C : ~bassoon / hp / dyn=.75 pad=high
  C : ~cello / hp rb / dyn=.85 pad=trem with=C@~tenor swell
  A : gstac-1>ocarina-1>pluck>oboe / k / drone=cello:e2,b2
  B : clarinet>fiddle / l cs k2 / walk pad=soft
  A : recorder+fiddle / l rb k2 / bass=bass:0,3 pad=soft fill=f
  B : fiddle+flute / l cs hp k2 / bass=bass:0,3 pad=low 2nd=clarinet
  A : violins+recorder+lead / l cs rb k2 / bass=bass:0,3 pad=low fill=f
  A : fiddle+recorder+bassoon-1 / l cs hp rb k2 / bass=bass:0,3 pad=low''', end='lute', roll=.015)

piece('bard-last', 'One More Before the Rain', 'the door is open, the coats are on, nobody goes', **HALL,
  speed=.215, size=8, beat=2, key='A major', lilt=(0, .11), orn=.35, slow=1.4,
  A='e5:3 c#5 a4:2 c#5:2 | d5:3 b4 g#4:4 | c#5:3 e5 a5:2 g#5:2 | f#5:4 e5:4 | f#5:3 a5 e5:2 c#5:2 | d5:3 f#5 c#5:2 a4:2 | b4:2 c#5 d5 e5:2 g#4:2 | a4:6 -:2',
  B='a5:4 g#5:2 e5:2 | f#5:3 g#5 a5:4 | e5:4 c#5:2 a4:2 | b4:6 -:2 | d5:4 f#5:2 a5:2 | g#5:3 e5 c#5:4 | b4:2 d5:2 c#5:2 b4:2 | e5:6 -:2',
  a='A E A D/A D/A Bm/A E A', b='A D A E D E/C#m Bm/A E'.replace('Bm/A E', 'G/A E').replace('G/A', 'Bm/A'), i='A D A E',
  l='hand lute | 0b 2s 3s.5 4f 6s 7s.5', hp='arp harp 45-81 r3 | 0:0 1:2 2:3 3:4 4:5 6:3 | 0:0 2:3 3:4 5:5 6:4', pz='arp pizz 40-59 r1.5 | 0:0 2:2 4:1 6:2', gt='arp gut 54-76 r1.5 | 1:1 3:2 5:3 7:2',
  k='kit frame 0:.8 4:.5 ; tap 2:.4 6:.6 7:.3', k2='kit frame 0:.9 4:.6 ; tap 2:.5 6:.7 7:.4 ; tamb 2:.4 6:.6 ; rim 0:.3 1:.2 2:.3 3:.25 4:.3 5:.2 6:.35 7:.25 ; clap 6:.3',
  form='''
  i : - / l / dyn=.7
  A : lead / l k / bass
  A : fiddle+lead / l pz k / bass=bass:0,4
  B : ~tenor / l hp k2 / bass=bass:0,4 pad=soft
  A : clarinet>fiddle / l pz gt k2 / bass=bass:0,4 every=4
  B : ~violins / l hp gt k2 / bass=bass:0,4 pad=low ans=cello:47-59
  A : ~cello-1 / hp / pad=high dyn=.75
  B : ~horn-1>warm / hp pz k / pad=soft dyn=.85 every=4 swell
  A+2 : fiddle+recorder / l pz gt k2 / bass=bass:0,4 pad=low 2nd=clarinet
  B+2 : violins+tenor+lead / l hp gt k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A+2 : fiddle+recorder+lead / l hp pz k2 / bass=bass:0,4 pad=low
  A+2 : ~lead / l / dyn=.65 orn=0''', end='harp', roll=.08)

piece('bard-chorus', 'The Whole Room Knows the Chorus', 'nobody remembers the verses, so one brave soul makes them up; then the benches shake', **HALL,
  film=True, speed=.185, size=8, beat=2, key='D dorian', lilt=(0, .05), orn=.3, sway=.02, slow=1.3,
  A='d5:2 a4:2 d5 e5 f5:2 | e5:2 c5:2 g4:4 | a4:2 c5:2 d5 c5 a4:2 | g4:2 e4:2 a4:4 | d5:2 a4:2 d5 e5 f5:2 | g5:2 e5:2 c5:4 | a4 b4 c5:2 b4:2 g4:2 | d5:8',
  B='f5:3 f5 e5:2 d5:2 | c5:4 a4:4 | g4:3 a4 c5:2 d5:2 | e5:8 | f5:3 f5 g5:2 e5:2 | d5:4 a4:4 | c5:2 d5:2 e5:2 c5:2 | d5:8',
  C='f5 e5 d5 f5 e5 d5 c5 a4 | c5 a4 g4 a4 c5 d5 c5 a4 | g4 a4 c5 g4 e4 g4 c5 d5 | e5 d5 c5 d5 e5 g5 e5 c5 | f5 e5 d5 f5 g5 f5 e5 g5 | f5 d5 a4 d5 f5 e5 d5 a4 | c5 a4 e5 c5 g5 e5 c5 e5 | d5 a4 f4 a4 d5:4',
  i='Dm Dm C Dm', a='Dm C Am Am Dm C Am/G Dm', b='F F C C F Dm Am/C Dm',
  l='hand lute | 0b 2s.7 3s.4 4f 6s.7 7s.4', g='hand gut | 0b 2s 4b 6s', bas='arp bass 33-48 r2 | 0:0 4:1 | 0:0 3:1 4:0 6:1',
  tapp='kit tap 0:.6 4:.5 ; clap 2:.2 6:.25', st='kit frame 0:.9 4:.7 ; clap 2:.5 6:.55 ; tamb 2:.2 6:.25 | frame 0:.9 3:.4 4:.7 ; clap 2:.5 6:.55 ; tamb 2:.2 6:.25 7:.15', k2='kit war 0:.9 4:.7 ; frame 2:.4 3:.4 6:.5 ; clap 2:.6 6:.6 ; tamb 0:.2 1:.12 2:.3 3:.15 4:.2 5:.12 6:.3 7:.2 | war 0:.9 3:.5 4:.7 ; frame 2:.4 5:.35 6:.5 7:.4 ; clap 2:.6 6:.6 ; tamb 0:.2 1:.12 2:.3 3:.15 4:.2 5:.12 6:.3 7:.2', f='kit frame 0:.7 1:.4 2:.6 3:.5 4:.8 5:.6 6:.9 7:.9 ; clap 4:.5 6:.6',
  form='''
  i : - / tapp l / dyn=.6>.75
  A : lute / tapp l / dyn=.7>.8
  B : ~men-1 / st l / bass dyn=.9 fill=f
  A : fiddle / st l g / bass=bass:0,4 dyn=.9>1
  B : ~men-1+~women / k2 l g / bass=bass:0,4 dyn=1.05>1.1 fill=f
  C=b : fiddle+recorder / st g bas / dyn=.9>1 fill=f
  B : ~men-1 / tapp / dyn=.75>.85
  A : recorder+clarinet-1 / st l bas / pad=soft dyn=.9>1 fill=f
  C=b : fiddle+recorder / k2 l g / bass=bass:0,4 with=B@~men-1 dyn=1.05>1.1 fill=f
  B : ~men-1+~women / k2 l g / bass=bass:0,4 with=C@fiddle dyn=1.15>1.2 fill=f
  B+2 : ~men-1+~women / k2 l g / bass=bass:0,4 with=C@fiddle pad=low dyn=1.2>1.35 fill=f''', end='lute:e3,b3,g4 men:e3,b3 women:e4,b4 fiddle:e5 frame:', roll=.03)
