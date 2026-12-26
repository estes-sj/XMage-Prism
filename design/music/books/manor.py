"""The manor: harpsichords, plucked strings, a clock, a violin that knows the family, and a piano nobody admits to playing."""
from studio import piece

piece('manor-4', 'The Butler’s Tango', 'performed once a year in the pantry, with a tray',
  speed=.24, size=8, beat=2, key='D harm', hall=(1.3, .95), orn=.25, sway=.03,
  A='a4:3 bb4 a4:2 f4:2 | e4:3 f4 g4:4 | g4:3 a4 g4:2 e4:2 | d4:6 -:2 | d5:3 e5 f5:2 d5:2 | c#5:3 d5 e5:4 | g5 f5 e5 d5 c#5:2 a4:2 | d5:6 -:2',
  B='f5:2 f5 g5 a5:2 f5:2 | e5:3 d5 c5:4 | d5:2 d5 e5 f5:2 d5:2 | c5:3 bb4 a4:4 | bb4:2 d5:2 g5:3 f5 | e5:2 c#5:2 a4:4 | f5 e5 d5 c#5 e5:2 c#5:2 | d5:6 -:2',
  a='Dm A7 A7 Dm Dm A7 A7 Dm', b='F C Bb F Gm A A7 Dm', i='Dm Dm A7 Dm',
  t='stab apizz:53-64 pizz:41-52 french:50-62 | 0:1 3:.6 4:.8 6:.8 | 0:1 3:.6 4:.8 6:.7 7:.6', h='arp french 45-76 r2 | 0:0 1:2 2:3 4:1 6:3 7:4 | 0:0 3:2 4:3 5:4 6:3', p='arp piano 50-79 r1.5 | - | 5:3 6:4 7:5', v='arp vpizz 62-81 r1 | 2:2 6:3 | 1:1 2:3 5:2',
  k='kit tap 0:.7 3:.5 4:.6 6:.6 ; block 6:.3', k2='kit rope 0:.6 3:.4 4:.5 6:.6 7:.4 ; frame 0:.8 4:.4 ; tamb 6:.5 ; clap 3:.25',
  form='''
  i : - / t / dyn=.6
  A : fiddle-1 / t k / 
  A : fiddle+clarinet-1 / t h k / bass
  B : oboe / t h k / bass=bass:0,4 pad=soft
  A : ~cello-1 / p t k / bass
  B : violins / t h v k2 / bass=bass:0,4 pad=low ans=clarinet:55-67
  A : pluck>kstac>french>gstac / t k / orn=0
  A+5 : fiddle / t p h k2 / walk pad=soft
  B+5 : violins+oboe / t h v p k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : fiddle-1 / t k / dyn=.7''', end='french', roll=.02)

piece('manor-5', 'Rain on the Conservatory', 'a cracked pane, a piano with ferns growing in it, one chair turned to the garden',
  speed=.305, size=6, beat=2, key='F# minor', hall=(1.9, 1.), sway=.07, orn=.1, slow=1.3,
  A='c#5:4 f#5:2 | e5:3 d5 c#5:2 | b4:4 d5:2 | c#5:6 | a4:4 c#5:2 | b4:3 a4 g#4:2 | f#4:2 a4:2 g#4:2 | c#5:6',
  A2='c#5:4 f#5:2 | e5:3 d5 c#5:2 | b4:4 g#5:2 | a5:6 | f#5:4 d5:2 | c#5:3 b4 a4:2 | g#4:2 b4:2 e#4:2 | f#4:6'.replace('e#4', 'f4'),
  B='a5:4 e5:2 | f#5:3 e5 c#5:2 | d5:4 a4:2 | b4:6 | g#5:4 e5:2 | f#5:3 e5 c#5:2 | b4:2 d5:2 f#5:2 | g#5:6',
  a='F#m A Bm F#m F#m E D C#', a2='F#m A E A D F#m C# F#m', b='A F#m D E E F#m Bm C#', i='F#m D Bm C#',
  p1='arp piano 42-81 r4 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 1:3 2:4 3:5 5:3 | 0:0 1:2 3:4 4:5 5:3', p2='arp piano 42-86 r5 | 0:0 1:3 2:5 3:6 4:5 5:4', rn='arp vpizz 65-86 r1 | 1:2 4:1 | 2:3 3:1 5:2 | 0:2 3:3 | 5:1', gl='arp glock 82-101 r3 | 5:1 | - | 2:2 | -', hp='arp concert 45-80 r4 | 0:0 3:3 | 0:0 2:2 4:4',
  form='''
  i : - / p1 rn / dyn=.55
  A : ~flute / p1 rn / 
  A2 : ~flute+viola / p1 rn / pad=soft
  B : ~violins / p2 hp / bass pad=soft ans=clarinet:55-67
  A : ~cello / p1 gl rn / pad=high dyn=.85
  A2 : ~clarinet+cello-1 / p2 / pad=trem bass dyn=.9
  B : ~violins+warm / p2 hp gl / bass=bass:0,4 pad=wide ans=horn:50-62 swell
  A2 : ~fiddle / p1 rn hp / bass pad=soft
  i : - / p1 gl / dyn=.5''', end='piano', roll=.12)

piece('manor-6', 'Hide and Seek with the Late Aunt', 'she always wins; you find her shoes',
  speed=.2, size=6, beat=3, key='C harm', lilt=(0, .08, .02), hall=(1.5, 1.), orn=.3,
  A='g4 ab4 g4 c5:3 | g4 ab4 g4 eb5:3 | d5 c5 b4 c5 b4 ab4 | g4:3 -:3 | g4 ab4 g4 f5:3 | eb5 d5 c5 ab4:3 | g4 f4 d4 b3 d4 f4 | eb4:3 c4:3',
  B='eb5:2 eb5 eb5 f5 g5 | f5:2 d5 bb4:3 | c5:2 c5 c5 d5 eb5 | d5:2 b4 g4:3 | ab4:2 c5 f5:2 eb5 | d5:2 g5 eb5:2 c5 | ab4 c5 d5 b4:2 g4 | c5:3 -:3',
  C='eb4:6 | f4:3 ab4:3 | ab4:6 | g4:6 | c5:6 | bb4:3 g4:3 | f#4:6 | g4:6',
  a='Cm Cm G G Fm Ab G Cm', b='Cm Bb Ab G Fm Cm G Cm', c='Cm Fm Fm Cm Ab Eb/Eb/Ab D G', i='Cm Cm G Cm',
  tp='arp pizz 36-55 r1 | 0:0 3:1 | 0:0 3:2 5:1', h='arp harpsi 48-75 r1 | 1:1 2:2 4:1 5:3 | 1:2 2:3 4:2 5:1', x='arp xylo 72-94 r1 | - | - | 4:2 5:1 | 1:3 2:2', cl='arp kstac 55-72 r1 | 2:1 5:2 | - ', ce='arp glock 79-98 r2 | 0:2 | - | 3:1 | -', tr='arp vibes 60-83 r4 | 0:0 2:2 4:3',
  s='stab apizz:55-67 ostac:63-74 | 3:.7 | 3:.7 5:.5', k='kit tap 0:.6 3:.5 ; block 5:.3', k2='kit tap 0:.7 2:.3 3:.7 5:.4 ; frame 0:.8 ; tamb 3:.4 ; block 5:.4', q='kit block 0:.35 3:.3',
  form='''
  i : - / tp / dyn=.55
  A : gstac / tp k / orn=0
  A : gstac+kstac / tp h k / orn=0
  B : clarinet / tp h s k2 / bass
  A : pluck / tp x ce k / orn=0
  B : oboe+clarinet-1 / tp h s k2 / bass pad=soft
  C : ~violins / tr q / pad=dark dyn=.7 wind
  C : ~mute / tr ce q / pad=trem with=C@~cello-1 dyn=.8 swell
  A : ostac>gstac>glock>pluck / tp k / orn=0
  B : fiddle / tp h cl s k2 / walk pad=soft
  A+2 : violins+oboe / tp h x s k2 / bass=bass:0,3 pad=low
  B+2 : violins+recorder / tp h cl x s k2 / bass=bass:0,3 pad=low 2nd=clarinet
  A : gstac / tp k / orn=0 dyn=.65''', end='harpsi', roll=.02)

piece('manor-7', 'Four Ancestors at Cards', 'one theme, four players, each of them certain that it was their idea',
  speed=.25, size=8, beat=2, key='A minor', hall=(1.5, .95), sway=.02, orn=.35,
  A='e5:2 a4:2 c5 b4 a4 g#4 | a4:2 e4:2 a4:2 b4:2 | c5:2 d5 e5 f5:2 e5 d5 | c5:2 b4 a4 b4:4 | e5:2 a4:2 c5 b4 a4 g4 | f4:2 a4:2 d5:2 c5 b4 | c5:2 a4:2 b4:2 g#4:2 | a4:6 -:2',
  V1='a4 c5 b4 a4 e5:2 c5:2 | c5 b4 a4 e4 a4:2 e5:2 | e5 c5 d5 e5 f5 a5 f5 d5 | e5 c5 a4 c5 e5:2 b4:2 | a4 b4 c5 e5 a5:2 e5:2 | f5 e5 d5 c5 a4:2 f5:2 | e5 c5 a4 c5 b4 e5 d5 b4 | c5:2 a4:4 -:2',
  V2='e4:4 a4:4 | c5:6 b4:2 | a4:4 d5:4 | e5:6 -:2 | c5:4 e5:4 | f5:4 a4:4 | c5:4 b4:2 g#4:2 | a4:6 -:2',
  V3='a5:2 e5 a5 c6:2 a5:2 | e5:2 c5 e5 a5:4 | f5:2 a5 f5 d5:2 a5:2 | g#5:2 e5 g#5 b5:4 | c6:2 a5 e5 c5:2 e5:2 | d5:2 f5 a5 f5:2 d5:2 | e5:2 a5:2 g#5 f#5 g#5 b5 | a5:6 -:2',
  a='Am Am Dm/Dm E Am Dm E Am', v1='Am Am Dm Am/E Am Dm E Am', v2='Am Am Dm E7/E Am Dm Am/E Am', v3='Am Am Dm E Am Dm E Am',
  h='arp english 45-76 r2 | 0:0 2:2 4:1 6:3 | 0:0 1:2 2:3 4:2 6:1'.replace('english', 'harpsi'), b2='arp gstac 40-58 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:2 4:1 6:0', fr='arp french 52-83 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', p='arp apizz 50-68 r1.5 | 2:1 6:2 | 2:2 4:1 6:3', vs='arp vspic 60-79 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2',
  k='kit tap 0:.5 4:.4', k2='kit frame 0:.7 4:.4 ; tap 2:.4 6:.5 7:.3 ; triangle 0:.3',
  form='''
  A : oboe / h / dyn=.75
  A : fiddle / h b2 / with=V2@bassoon-1
  V1 : harpsi / p b2 k / pad=soft orn=0
  V2 : ~cello / fr p / pad=high ans=clarinet:60-72
  V3 : pluck>flute / h b2 k / bass pad=soft
  V2 : ~horn-1 / vs / pad=dark dyn=.8 with=A@~viola
  V1 : clarinet / h p k2 / bass=bass:0,4 pad=soft with=V2@~cello-1 orn=0
  V3 : violins / fr vs b2 k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : violins+oboe / h fr p k2 / bass=bass:0,4 pad=wide with=V3@flute
  A : oboe / h / dyn=.65''', end='harpsi', roll=.05)

piece('manor-8', 'The Key Under the Third Step', 'found it. Now the stairs are listening',
  speed=.33, size=7, beat=2, key='G minor', hall=(2.2, .9), sway=.05, orn=.15,
  A='d5:4 bb4:3 | c5:2 d5:2 g4:3 | f4:4 a4:3 | bb4:7 | eb5:4 c5:3 | d5:2 bb4:2 g4:3 | a4:4 f#4:3 | g4:7',
  B='g5:4 eb5:3 | d5:2 eb5:2 bb4:3 | c5:4 eb5:3 | f5:7 | ab5:4 f5:3 | eb5:2 d5:2 bb4:3 | c5:4 a4:3 | d5:7',
  a='Gm Gm F Bb Cm Gm D Gm', b='Eb Eb Cm Bb Fm Eb F D', i='Gm Eb Cm D',
  st='arp marimba 43-68 r2 | 0:0 2:2 4:3 5:2 | 0:0 1:1 2:2 4:4 6:3', cr='arp psaltery 62-83 r5 | 0:1 | 4:2 | - | 2:3', hp='arp concert 43-82 r5 | 0:0 1:2 2:3 4:4 5:5 | 0:0 2:4 4:3 6:5', pf='arp piano 55-82 r4 | 4:2 5:3 | - | 0:4 4:3 | 6:2', pz='arp pizz 36-53 r1.5 | 0:0 4:1 | 0:0 4:2 6:1',
  k='kit slit 0:.6 4:.4 ; block 6:.25', k2='kit frame 0:.8 4:.5 ; tap 2:.4 6:.4 ; cabasa 0:.4 2:.3 4:.4 6:.4',
  form='''
  i : - / pz cr / dyn=.55
  A : ~clarinet-1 / pz st k / 
  A : ~viola+clarinet-1 / pz st pf k / pad=soft
  B : ~oboe / hp pz k2 / bass pad=low ans=cello:46-58
  A : ~bassoon-1 / st cr / pad=trem dyn=.75
  B : ~violins / hp pf k2 / bass=bass:0,4 pad=low ans=mute:50-62 swell
  A : ~cello+low_rec / hp st pz k2 / bass=bass:0,4 pad=high
  A : ~fiddle / st pf pz k / pad=dark dyn=.8
  i : - / pz cr / dyn=.5''', end='psaltery', roll=.14)

piece('manor-9', 'Breakfast Is Served to Nobody', 'silver, eggs, nine chairs; the footman hums and turns the toast',
  speed=.2, size=8, beat=2, key='E major', lilt=(0, .1), hall=(1.2, 1.05), orn=.5,
  A='b4 e5 e5 d#5 e5:2 g#5:2 | f#5:2 a5 f#5 d#5:2 b4:2 | c#5 e5 e5 d#5 e5:2 a5:2 | g#5:3 f#5 e5:4 | b4 e5 e5 d#5 e5:2 b5:2 | a5:2 g#5 f#5 e5:2 c#5:2 | b4:2 d#5 f#5 a5:2 d#5:2 | e5:6 -:2',
  B='g#5:3 g#5 f#5 e5 d#5 e5 | c#5:2 e5:2 g#5:4 | f#5:3 f#5 e5 d#5 c#5 d#5 | b4:2 d#5:2 f#5:4 | e5:3 e5 d#5 c#5 b4 a4 | g#4:2 b4:2 e5:4 | c#5:2 f#5:2 e5:2 a#4:2 | b4:6 -:2',
  a='E B A E E A B E', b='C#m C#m B B A E F# B', i='E B A B',
  h='arp french 44-75 r1.5 | 0:0 2:2 3:3 4:1 6:3 7:4 | 0:0 2:3 4:2 6:4', pz='arp vpizz 63-83 r1 | 2:1 3:2 6:3 | 1:2 2:3 6:1 7:2', bs='arp gstac 40-57 r1 | 0:0 4:1 | 0:0 4:2 6:1', sp='arp glock 80-100 r1.5 | 6:2 7:3 | - | 2:1 | 5:3', st='stab kstac:56-68 ostac:64-76 | 2:.7 6:.7 | 2:.7 3:.4 6:.7',
  k='kit triangle 0:.4 4:.3 ; tap 2:.5 6:.5 ; block 7:.3', k2='kit frame 0:.8 4:.6 ; tap 2:.6 6:.6 7:.4 ; tamb 2:.4 6:.6 ; triangle 0:.4 4:.3',
  form='''
  i : - / h / dyn=.65
  A : oboe / h bs k / 
  A : recorder+oboe / h bs pz k / bass=bass:0,4
  B : fiddle / h st pz k2 / bass=bass:0,4 pad=soft
  A : flute+glock / h bs sp k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  B : ~cello-1 / pz h k / pad=high dyn=.8 ans=flute:71-83
  A : fstac>gstac-1>pluck>french / h k / walk orn=0
  B : violins / h st sp k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A : violins+recorder+oboe / h bs pz st sp k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : recorder / h bs k / dyn=.7''', end='french', roll=.03)
