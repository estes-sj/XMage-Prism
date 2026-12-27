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
  A2='c#5:4 f#5:2 | e5:3 d5 c#5:2 | b4:4 g#5:2 | a5:6 | f#5:4 d5:2 | c#5:3 b4 a4:2 | g#4:2 b4:2 f4:2 | f#4:6',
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
  h='arp harpsi 45-76 r2 | 0:0 2:2 4:1 6:3 | 0:0 1:2 2:3 4:2 6:1', b2='arp gstac 40-58 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:2 4:1 6:0', fr='arp french 52-83 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', p='arp apizz 50-68 r1.5 | 2:1 6:2 | 2:2 4:1 6:3', vs='arp vspic 60-79 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2',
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

piece('manor-10', 'The Suit of Armor Sneezes', 'forty years at attention, and then the feather',
  speed=.2, size=8, beat=2, key='D minor', lilt=(0, .09), hall=(1.4, .95), orn=.15,
  A='d5 -:3 a4 -:3 | bb4 a4 g4 f4 e4:2 -:2 | f4 -:3 d5 -:3 | c#5 d5 e5 f5 e5:2 -:2 | f5 -:3 c5 -:3 | d5 c5 bb4 a4 g4:2 -:2 | a4 c#5 e5 g5 f5 e5 d5 c#5 | d5:3 -:3 d5 -',
  B='a5:3 g#5 a5:2 f5:2 | g5:3 f#5 g5:2 e5:2 | f5 g5 f5 e5 d5 f5 e5 d5 | c#5:4 a4:4 | bb5:3 a5 bb5:2 g5:2 | a5:3 g5 f5:2 d5:2 | e5 f5 g5 bb5 a5 g5 f5 e5 | d5:6 -:2',
  a='Dm C Dm A F Gm A Dm', b='Dm C Bb A Gm Dm A Dm', i='Dm A Dm A',
  st='arp gstac 41-57 r1 | 0:0 4:1 | 0:0 2:1 4:2 6:1', pz='arp vpizz 62-80 r1 | 2:1 6:2 | 2:2 3:3 6:1', tk='arp xylo 73-93 r1 | 1:2 | 7:3 | 5:1 | -', hs='arp french 49-78 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', cs='arp cspic 42-59 r1 | 0:0 2:1 3:0 4:0 6:2',
  k='kit block 0:.3 4:.25 ; brake 6:.12', k2='kit rope 0:.45 2:.3 3:.2 4:.4 6:.35 7:.25 ; tap 2:.35 6:.4 ; brake 6:.18', f='kit rope 0:.4 1:.3 2:.4 3:.4 4:.5 5:.5 6:.6 ; brake 6:.4 7:.3 ; mallet 6:.6',
  form='''
  i : - / st k / dyn=.6
  A : bassoon / st k / 
  A : clarinet-1+bassoon / st tk k / fill=f
  B : fiddle / hs st k2 / bass=bass:0,4
  A : gstac+pluck / pz st k2 / bass fill=f
  B : oboe / hs pz k2 / bass=bass:0,4 pad=soft
  A : ~mute / hs / pad=dark dyn=.75
  A : fstac>ostac>kstac>gstac / tk k / walk
  B : violins / hs cs pz k2 / bass=bass:0,4 pad=soft fill=f
  A : trumpet-1+bassoon / st cs tk k2 / bass=bass:0,4 pad=soft
  B+2 : violins+flute / hs cs pz k2 / bass=bass:0,4 pad=low ans=horn:51-63 fill=f
  A+2 : clarinet+bassoon / st tk pz k / bass dyn=.85''', end='french', roll=.03)

piece('manor-11', 'Letters in the Piano', 'found when it was tuned; the F had been dull for years because of a proposal',
  speed=.34, size=6, beat=2, key='Ab major', hall=(1.9, .9), sway=.09, orn=.2, slow=1.4,
  A='eb5:2 c5:2 ab4:2 | bb4:3 c5 db5:2 | f5:2 db5:2 bb4:2 | c5:6 | f5:2 eb5:2 c5:2 | db5:3 c5 bb4:2 | ab4:2 g4:2 bb4:2 | eb4:6',
  A2='eb5:2 c5:2 ab4:2 | bb4:3 c5 db5:2 | f5:2 ab5:2 f5:2 | eb5:6 | db5:2 f5:2 bb4:2 | c5:3 eb5 ab4:2 | bb4:2 c5:2 g4:2 | ab4:6',
  B='c6:3 bb5 ab5:2 | g5:3 ab5 bb5:2 | ab5:3 g5 f5:2 | eb5:6 | f5:3 g5 ab5:2 | c5:3 db5 eb5:2 | d5:2 f5:2 bb4:2 | eb5:6',
  a='Ab Eb Bbm Ab Ab Bbm Eb Eb', a2='Ab Eb Db Ab Bbm Ab Eb Ab', b='Ab Eb Fm Cm Db Ab Bb Eb', i='Ab Fm Bbm Eb',
  pn='arp piano 41-68 r4 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:4 4:5 5:3 | 0:0 1:2 2:4 4:3', hp='arp harp 46-82 r4 | 0:0 2:3 4:5 | 1:2 3:4 5:5', wl='arp vibes 65-86 r5 | - | 2:2 | - | 4:1', pz='arp apizz 51-67 r2 | 2:1 4:2',
  k='kit triangle 0:.1', k2='kit frame 0:.45 ; tap 2:.2 4:.3 ; triangle 0:.1',
  form='''
  i : - / pn / dyn=.6
  A : ~piano / pn / 
  A2 : ~clarinet / pn pz k / bass
  B : ~violins / pn hp k2 / pad=low bass
  A : ~cello-1 / pn wl / pad=high
  A2 : ~viola+oboe / pn hp k2 / bass pad=soft
  B : ~flute / pn hp / pad=soft with=B@~cello-2 swell
  A : ~violins+horn-1 / pn hp pz k2 / pad=low bass=bass:0,4 2nd=clarinet
  A2 : ~piano / pn / dyn=.6''', end='piano', roll=.12)

piece('manor-12', 'Moth-Eaten Mazurka', 'the ballroom is under sheets; under one of the sheets, somebody is dancing',
  speed=.225, size=6, beat=2, key='B minor', lilt=(.02, .04), hall=(1.7, .9), orn=.45,
  A='f#5:3 e5 d5:2 | c#5:2 d5:2 b4:2 | e5:3 d5 c#5:2 | d5:2 f#5:2 b5:2 | a5:3 g5 f#5:2 | g5:2 e5:2 b4:2 | c#5:3 d5 e5 a#4 | b4:4 -:2',
  B='d5:3 e5 f#5:2 | a5:2 f#5:2 d5:2 | e5:3 f#5 g5:2 | b5:2 g5:2 e5:2 | f#5:3 g5 a5:2 | c#6:2 b5:2 a5:2 | g5:3 e5 c#5:2 | d5:4 -:2',
  C='b4:2 b4 a#4 b4 c#5 | d5:4 b4:2 | f#5:2 f#5 e#5 f#5 g5 | f#5:4 d5:2 | g5:2 g5 f#5 g5 e5 | c#5:4 a#4:2 | f#4:2 a#4:2 c#5:2 | b4:6',
  a='Bm Bm A Bm D Em F# Bm', b='D D Em Em D A A D', c='Bm Bm Bm Bm Em F# F# Bm', i='Bm Em F# Bm',
  mz='stab vspic:59-71 aspic:52-64 | 2:.9 4:.5 | 2:.6 4:.9', lo='arp pizz 35-54 r1.5 | 0:0 | 0:1 | 0:0 4:2', pn='arp piano 47-70 r2 | 0:0 2:2 3:3 4:4 | 0:0 1:1 2:2 4:3', gl='arp glock 78-98 r2 | - | 5:2 | - | 3:1 4:2 5:3', hp='arp concert 47-83 r3 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit tap 2:.5 4:.3 ; frame 0:.4', k2='kit frame 0:.7 ; tap 2:.6 3:.25 4:.4 5:.25 ; tamb 2:.5 ; triangle 4:.2 | frame 0:.6 ; tap 1:.25 2:.4 4:.6 ; tamb 4:.5',
  form='''
  i : - / lo mz / dyn=.6
  A : fiddle / lo mz k / 
  A : oboe+fiddle / pn lo k / 
  B : flute / pn lo mz k2 / bass pad=soft
  C : ~viola / pn / pad=trem dyn=.8
  A : clarinet / lo mz gl k2 / bass
  C : ~horn-1 / hp / pad=dark dyn=.8 with=C@~cello-1
  B : violins / pn hp k2 / bass=bass:0,4 pad=soft ans=clarinet:56-68
  A : pluck>gstac-1>kstac>psaltery / lo k / orn=0
  A : violins+oboe / pn mz lo k2 / bass=bass:0,4 pad=low
  B : violins+flute / pn hp mz gl k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : fiddle / lo mz / dyn=.65''', end='piano', roll=.05)

piece('manor-13', 'The Dumbwaiter Goes to Floors That Are Not There', 'ding: fourth and a half, umbrellas; ding: Tuesday',
  speed=.24, size=10, beat=2, key='E minor', cut=2, hall=(1.8, .95), sway=.03, orn=.1,
  A='e4 g4 b4 e5 d5:2 b4:2 g4:2 | f#4 a4 c5 e5 d#5:2 b4:2 a4:2 | g4 b4 d5 g5 f#5:2 d5:2 b4:2 | a4 c5 e5 a5 g5:6 | f#5 e5 d5 c5 b4:2 g4:2 e4:2 | c5 b4 a4 g4 f#4:2 a4:2 c5:2 | b4 d#5 f#5 a5 g5:2 f#5:2 d#5:2 | e5:6 -:4',
  B='b5:4 g5:2 e5:4 | a5:4 e5:2 c5:4 | f#5:4 d5:2 a4:4 | g5:6 b4:4 | c5:4 e5:2 a5:4 | b5:4 g5:2 e5:4 | f#5:4 c5:2 a4:4 | b4:6 d#5:4',
  a='Em Am/B G Am Em Am B Em', b='Em Am D G Am Em D/B B', i='Em Am D B',
  dg='arp glock 79-95 r3 | - | - | - | 6:1', up='arp marimba 47-71 r1.5 | 0:0 1:1 2:2 3:3 4:4 6:3 8:2 | 0:0 2:1 4:2 6:3 7:2 8:1', pz='arp pizz 36-55 r1 | 0:0 4:1 6:2 | 0:0 6:1', pn='arp piano 48-72 r2 | 0:0 2:2 4:3 6:4 8:3', hp='arp concert 45-86 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3', cs='arp vspic 60-78 r1 | 0:0 2:1 4:2 5:1 6:2 8:3 9:2',
  k='kit block 0:.3 2:.15 4:.25 6:.3 8:.2 ; brake 0:.1', k2='kit frame 0:.7 6:.5 ; block 0:.3 2:.2 4:.3 6:.3 8:.25 ; tap 4:.4 8:.4 9:.25 ; cabasa 0:.25 2:.25 4:.25 6:.25 8:.3',
  form='''
  i : - / up dg k / dyn=.6
  A : bassoon / pz dg k / 
  A : clarinet+bassoon / pz up dg k / 
  B : ~violins / pn pz k2 / pad=soft bass
  A : pluck / up pz k2 / bass orn=0
  B : ~cello / hp / pad=high dyn=.8 with=B@~low_rec
  A : gstac>glock>kstac>marimba / pz k / orn=0
  B : ~horn+violins / hp pn k2 / pad=low bass=bass:0,6 swell
  A : flute+violins / cs up dg pz k2 / pad=soft bass=bass:0,6
  A : bassoon / pz dg k / dyn=.65''', end='piano', roll=.06)

piece('manor-14', 'Good Night, Portraits', 'a candle goes along the corridor, and one by one they close their eyes',
  speed=.36, size=8, beat=2, key='F# minor', hall=(2.4, .85), sway=.07, orn=.05, air=1., slow=1.4,
  A='c#5:4 a4:2 f#4:2 | b4:3 c#5 d5:4 | c#5:4 b4:2 g#4:2 | a4:8 | d5:4 c#5:2 a4:2 | f#4:3 a4 e5:4 | d5:2 c#5:2 b4:2 g#4:2 | f#4:8',
  B='f#5:4 e5:2 c#5:2 | d5:3 e5 f#5:4 | e5:4 c#5:2 a4:2 | b4:8 | a5:4 g#5:2 e5:2 | f#5:3 e5 c#5:4 | b4:2 d5:2 c#5:2 e#4:2 | f#4:8',
  a='F#m Bm C#m/E A D A Bm/E F#m', b='F#m D A E A F#m Bm/C# F#m', i='F#m D A E',
  cd='arp piano 42-69 r5 | 0:0 2:2 4:3 6:4 | 0:0 1:2 3:3 4:4 6:3', hp='arp harp 47-79 r5 | 0:0 3:3 5:4 | 2:2 4:4', vb='arp bowed 64-82 r6 | 0:1 | -', pz='arp pizz 35-52 r3 | 0:0',
  k='kit frame 0:.25', k2='kit frame 0:.4 4:.2 ; triangle 4:.08 ; cabasa 2:.15 6:.2',
  form='''
  i : - / cd / dyn=.5
  A : ~viola / cd / 
  B : ~horn / cd hp k / pad=soft
  A : ~clarinet+viola / hp vb pz k / pad=soft
  B : ~violins / cd hp k2 / pad=low bass ans=cello:47-59 swell
  A : ~cello-1 / vb hp / pad=glass dyn=.8
  A : ~warm / cd pz k / pad=soft
  i : - / cd vb / dyn=.45''', end='piano', roll=.15)

piece('manor-15', 'A Chandelier Holds Its Breath', 'dinner for twelve; eleven chairs are pulled out by nobody',
  speed=.35, size=6, beat=2, key='E minor', hall=(2.2, .9), sway=.09, orn=.15, slow=1.5, air=1.,
  A='b4:4 g4:2 | f#4:3 g4 e4:2 | c5:4 b4:2 | a4:6 | d5:4 c5:2 | b4:3 a4 g4:2 | f#4:2 a4:2 d#4:2 | e4:6',
  B='e5:4 g5:2 | f#5:3 e5 d5:2 | c5:4 e5:2 | d5:6 | a5:4 g5:2 | f#5:3 e5 b4:2 | c5:2 a4:2 d#5:2 | e5:6',
  a='Em Em Am D Am/D/D Em B Em', b='Em D C G Am Em Am/Am/B Em', i='Em C Am B',
  hs='arp harpsi 40-71 r3 | 0:0 2:2 4:3 | 0:0 1:1 2:2 4:4', gl='arp glass 71-88 r6 | 0:1 4:2 | -', ps='arp psaltery 71-91 r4 | - | 3:1 4:2 5:3 | - | 2:2', pn='arp piano 40-71 r5 | 0:0 2:2 3:3 5:4', cl='arp block 60-61 r1 | 0:0 | 0:0',
  k='kit block 0:.14 2:.08 4:.08', k2='kit mallet 0:.25 ; triangle 2:.12 4:.12 ; block 0:.12',
  form='''
  i : - / hs gl / dyn=.55
  A : ~viola / hs k / 
  A : ~flute-1 / hs ps k / bass
  B : ~cello / pn gl k / bass pad=high
  A : harpsi+1 / gl / dyn=.75 drone=cello:e2,b2
  B : ~violins / pn hs k2 / bass pad=low ans=clarinet:54-66
  A : ~oboe / hs ps k2 / bass pad=soft with=B@~viola
  A : ~viola / hs / dyn=.6''', end='harpsi', roll=.12)

piece('manor-16', 'Croquet with the Vicar’s Ghost', 'he cheats, but he is so pleased about it',
  speed=.178, size=8, beat=2, key='G major', lilt=(0, .1), hall=(1.2, 1.), orn=.35,
  A='d5 b4 g4 b4 d5:2 g5:2 | f#5 e5 d5 c5 b4:4 | c5 a4 f#4 a4 c5:2 e5:2 | d5 c5 b4 a4 g4:4 | d5 b4 g4 b4 d5:2 g5:2 | a5 g5 f#5 e5 d5 c5 b4 a4 | b4 d5 c5 a4 g4 b4 a4 f#4 | g4:2 b4:2 g4:4',
  B='b4:2 e5 f#5 g5:2 e5:2 | f#5 g5 a5 f#5 d#5:4 | e5 f#5 g5 e5 b4:2 g4:2 | a4 b4 c5 a4 b4:4 | c5:2 e5 g5 a5:2 g5:2 | f#5 e5 d5 f#5 a5:4 | g5 e5 c#5 e5 a4 c#5 e5 g5 | f#5:2 a4:2 d5:4',
  a='G D/G D G G D/D G/D G', b='Em B Em Am/Em C D A7 D', i='G C D G',
  hs='hand harpsi | 0b 2s 4f 6s', pz='arp pizz 43-59 r1 | 0:0 2:1 4:2 6:1', vp='arp vpizz 62-81 r1 | - | 4:1 5:2 6:3 7:2', bn='arp gstac 43-58 r1 | 0:0 4:1', rc='arp recorder 67-83 r1 | 2:1 6:2 | 2:2 6:1',
  k='kit block 0:.25 4:.2 ; tap 2:.2 6:.25', k2='kit tap 0:.35 2:.3 4:.35 6:.35 7:.2 ; tamb 2:.2 6:.3 ; frame 0:.5 4:.35 ; block 3:.2 7:.2',
  form='''
  i : - / hs k / dyn=.65
  A : flute / hs k / 
  A : flute+pizz / hs pz k / 
  B : ~clarinet / hs vp k2 / bass pad=soft
  A : harpsi / pz k / orn=.45
  B : oboe / hs bn k2 / bass ans=bassoon:48-60
  A : tuba-1>piccolo-1>bassoon>recorder / k bn / orn=.1 dyn=.85
  A+2 : fiddle / hs vp k2 / walk pad=soft
  B+2 : violins+flute / hs pz rc k2 / bass=bass:0,4 pad=soft
  A+2 : violins+recorder / hs pz vp k2 / walk pad=low
  A : flute / hs k / dyn=.7''', end='harpsi', roll=.03)

piece('manor-17', 'The Portrait’s Eyes Need Glasses', 'it squints at every guest, and gets the names wrong',
  speed=.26, size=7, beat=2, key='C minor', hall=(1.7, .9), sway=.04, orn=.2,
  A='c4:2 eb4 g4 ab4:3 | g4:2 f4 d4 eb4:3 | f4:2 ab4 c5 d5:3 | b4:4 g4:3 | c5:2 bb4 ab4 g4:3 | ab4:2 g4 f4 eb4:3 | d4:2 f4 ab4 g4 f4 d4 | c4:7',
  B='g5:4 eb5:3 | f5:2 eb5:2 d5:3 | eb5:4 c5:3 | bb4:7 | ab4:4 c5:3 | f5:2 g5:2 ab5:3 | g5:2 f5:2 d5 eb5 b4 | c5:7',
  a='Cm Bb/Cm Fm G Cm Fm G Cm', b='Cm Bb/G Cm Eb Fm Fm G Cm', i='Cm Ab Fm G',
  tk='arp apizz 48-65 r1 | 0:0 2:1 4:2 | 0:0 3:2 5:1', hs='arp harpsi 55-79 r1.5 | 1:1 3:2 5:3 | 2:3 4:2 6:1', cl='arp clarinet 53-69 r2 | 0:0 2:1 4:2', gl='arp glock 84-98 r3 | - | - | - | 4:1 6:2', og='arp organ 60-77 r2 | 0:1 4:2 | 2:3',
  k='kit block 0:.2 2:.13 4:.17 ; tap 6:.15', k2='kit tap 0:.35 2:.25 4:.35 5:.15 ; frame 0:.5 4:.3 ; triangle 2:.13 ; block 6:.2',
  form='''
  i : - / tk k / dyn=.55
  A : bassoon / tk k / 
  A : clarinet-1+pizz / tk hs k / bass
  B : ~viola / cl hs k2 / bass pad=soft
  A : ~cello / og k / bass dyn=.85
  B : ~flute-1 / cl gl k / bass pad=glass
  A : vpizz / hs tk gl k / with=B@~horn-1
  A+2 : ~violins+bassoon / tk hs k2 / bass pad=trem
  B+2 : ~violins+clarinet / cl hs og k2 / bass pad=low ans=bone:47-59
  A : bassoon / tk gl k / dyn=.6''', end='harpsi', roll=.09)

piece('manor-18', 'The Wallpaper Is Blooming Again', 'somebody will have to go in there with shears',
  speed=.217, size=6, beat=2, key='G minor', lilt=(.02, -.02), hall=(1.7, .95), orn=.35,
  A='d5:3 c5 bb4:2 | a4:2 bb4:2 g4:2 | eb5:3 d5 c5:2 | d5:6 | f5:3 eb5 d5:2 | c5:2 d5:2 bb4:2 | a4:2 c5 bb4 a4:2 | g4:6',
  B='bb4:2 d5:2 g5:2 | f5:3 eb5 d5:2 | c5:2 f5:2 a5:2 | bb5:6 | g5:3 f5 eb5:2 | d5:3 c5 bb4:2 | a4:2 d5 c5 a4:2 | bb4:6',
  C='b4:2 d5:2 g5:2 | f#5:3 g5 a5:2 | g5:2 e5:2 c5:2 | d5:6 | e5:2 g5:2 c6:2 | b5:3 a5 g5:2 | a5:2 f#5:2 d5:2 | g5:6',
  a='Gm D/D/Gm Cm Gm Bb F/F/Bb D Gm', b='Gm Bb F Bb Cm Gm D Gm', c='G D C G C G D G', i='Gm Cm D Gm',
  hs='arp harpsi 43-74 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:0 1:2 2:3 3:4 4:3 5:2', hv='arp harpsi 43-74 r1.2 | 0:0 2:2 4:3', gt='arp gut 43-62 r2 | 0:0 2:1 4:2', vp='arp vpizz 62-81 r1 | - | - | - | 1:1 2:2 3:3 4:2', fl='arp glock 84-99 r3 | 4:1 | - | - | 2:2',
  k='kit tap 0:.25 2:.15 4:.2', k2='kit tap 0:.35 2:.2 3:.12 4:.3 ; tamb 2:.15 4:.2 ; frame 0:.45',
  form='''
  i : - / hv / dyn=.6
  A : flute / hv k / 
  A : ~viola+pizz / hv gt k / 
  B : ~violins / hs k2 / bass pad=soft
  A : harpsi / gt k / orn=.45
  C : oboe / hs fl k / bass
  C : ~clarinet+cello / hs gt k2 / bass pad=soft
  B : fiddle / hv gt vp k / bass dyn=.9
  A : bassoon>recorder>pizz>flute / hv k / orn=.2
  C : ~violins+oboe / hs vp k2 / bass pad=low ans=horn:53-65
  B : ~violins+fiddle / hs gt k2 / bass pad=low
  A : ~viola+flute-1 / hv fl k / dyn=.7''', end='harpsi', roll=.06)

piece('manor-19', 'Something Is Playing Billiards', 'click; a long pause; click; a very small sigh',
  speed=.24, size=8, beat=2, key='F# minor', lilt=(0, .28), hall=(1.6, .9), orn=.1,
  A='c#5 -:2 a4 f#4:2 -:2 | e5 -:2 c#5 a4:2 -:2 | d5 c#5 b4 a4 g#4:2 b4:2 | c#5:4 -:4 | f#5 -:2 e5 c#5:2 -:2 | a4 -:2 b4 c#5:2 -:2 | d5 b4 g#4 f4 b4:2 g#4:2 | f#4:4 -:4',
  B='a4:3 b4 c#5:2 e5:2 | d5:3 c#5 b4:4 | g#4:3 a4 b4:2 d5:2 | c#5:3 b4 a4:4 | f#4:3 g#4 a4:2 c#5:2 | b4:3 a4 d5:4 | c#5:2 b4:2 g#4:2 f4:2 | f#4:6 -:2',
  a='F#m A Bm/E C# F#m F#m Bm/C# F#m', b='A Bm E A F#m Bm C# F#m', i='F#m D Bm C#',
  wb='arp pizz 30-47 r1 | 0:0 4:1 | 0:0 4:1 6:2', vb='arp vibes 57-78 r2 | 2:1 6:2 | 2:3 5:2', pn='arp piano 54-73 r1 | 2:1 6:1 | 2:2 5:1 6:3', hs='arp harpsi 62-83 r1 | - | - | - | 4:3 5:2 6:1',
  k='kit sticks 0:.13 2:.18 3:.1 4:.13 6:.2 7:.1 ; block 3:.18', k2='kit sticks 0:.18 2:.24 3:.12 4:.18 6:.26 7:.14 ; frame 0:.4 4:.28 ; tap 2:.2 6:.25 ; block 3:.15',
  form='''
  i : - / wb k / dyn=.6
  A : mute-1 / wb k / 
  A : clarinet-1 / wb pn k / 
  B : ~viola / wb vb k2 / pad=soft
  A : vibes / wb k / orn=0
  B : ~flute-1 / wb vb pn k / 
  A : bassoon / wb hs pn k2 / with=B@~cello-1
  B : piano / wb k / dyn=.9
  A : ~oboe>pizz>clarinet>mute / wb vb k / 
  A+2 : ~viola+clarinet / wb vb hs k2 / pad=low
  B+2 : ~violins+clarinet / wb vb pn k2 / pad=low ans=horn:51-63
  A : mute-1 / wb k / dyn=.65''', end='vibes', roll=.05)

piece('manor-20', 'Winter Garden, Broken Pane', 'the oranges do not mind; the snow comes in and sits with them',
  speed=.4, size=6, beat=2, key='D minor', hall=(2.5, .9), sway=.1, orn=.1, slow=1.6, air=1.,
  A='f5:4 e5:2 | d5:3 e5 a4:2 | bb4:4 d5:2 | c5:6 | a4:4 f5:2 | e5:3 d5 bb4:2 | g4:2 a4:2 c#5:2 | d5:6',
  B='a5:4 f5:2 | g5:3 f5 d5:2 | e5:4 c5:2 | f5:6 | d5:4 bb4:2 | c5:3 d5 a4:2 | bb4:2 g4:2 e4:2 | a4:6',
  a='Dm Dm Gm/Bb/Bb F Dm Gm A Dm', b='Dm Gm C F Bb F Gm A', i='Dm Bb F A',
  pn='arp piano 38-70 r5 | 0:0 1:1 2:2 3:3 | 0:0 2:2 3:3 4:4', hs='arp psaltery 65-86 r4 | - | 3:1 4:2 | - | 1:3 2:2', hp='arp harp 38-77 r6 | 0:0 1:2 2:3 3:4 4:6 | 0:0 2:3 4:5', gl='arp glass 72-86 r7 | 0:1 | - | - | -',
  k='kit triangle 0:.07 | - | - | -', k2='kit mallet 0:.25 ; sleigh 4:.06',
  form='''
  i : - / pn / dyn=.5
  A : ~cello / pn / 
  A : ~flute-1 / pn hs k / bass
  B : ~viola / hp k / bass pad=high
  A : ~clarinet / pn gl hs / bass pad=soft
  B : ~violins / hp pn k2 / bass pad=low ans=bassoon:46-58
  A : ~oboe+cello / hp hs k2 / bass pad=soft
  A : ~cello / pn gl / dyn=.6''', end='piano', roll=.2)

piece('manor-21', 'The Governess Teaches the Ghosts to Count', 'they are fine up to the number they died at',
  speed=.22, size=8, beat=2, key='Bb minor', hall=(1.8, .95), sway=.02, orn=.2,
  A='bb4:2 db5 f5 eb5:2 db5:2 | c5:2 a4 c5 bb4:4 | gb4:2 bb4 db5 c5:2 bb4:2 | f4:6 -:2 | bb4:2 db5 f5 ab5:2 gb5:2 | f5:2 eb5 db5 eb5:4 | db5 c5 bb4 gb4 a4:2 c5:2 | bb4:6 -:2',
  B='db5:3 eb5 f5:4 | gb5:3 f5 db5:4 | c5:3 db5 eb5:4 | f5:4 ab4:4 | gb4:3 bb4 db5:4 | eb5:3 db5 bb4:4 | c5:2 db5:2 eb5:2 a4:2 | bb4:8',
  a='Bbm F/Bbm Gb Bbm Bbm Bbm/Gb Gb/F Bbm', b='Bbm Gb Ab Db Gb Ebm F Bbm', i='Bbm Gb Ebm F',
  pi='arp piano 46-73 r2 | 0:0 2:1 3:2 4:3 6:2 | 0:0 1:1 3:2 4:3 7:2', pz='arp vpizz 61-80 r1 | 2:1 6:2 | 2:2 5:1 7:3', gk='arp glock 82-97 r2 | - | 4:2 6:1 | - | 4:3 5:2 6:1', bs='arp pizz 34-51 r1 | 0:0 4:1', ce='arp bassoon 46-61 r1 | 3:0 7:1 | 2:1 6:0',
  k='kit block 0:.14 4:.12 ; triangle 6:.05', k2='kit frame 0:.4 4:.28 ; block 0:.13 2:.1 4:.14 6:.13 ; tamb 2:.1 6:.13 ; shake 1:.06 3:.08 5:.06 7:.09',
  form='''
  i : - / pi k / dyn=.6
  A : glock-1+pizz / pi k / 
  A : clarinet / pi bs k / 
  B : ~cello / pi pz k / bass=bass:0,4 pad=soft
  A : flute-1+clarinet-1 / bs pz ce k2 / 
  B : ~viola / pi bs k / bass=bass:0,4 pad=high
  A : bassoon>glock-1>tuba>vpizz / k bs / orn=.05
  B : ~oboe / pi gk k2 / bass=bass:0,4 pad=glass
  A+2 : violins / pi bs ce k2 / pad=soft
  B+2 : ~violins+horn-1 / pi pz k2 / bass=bass:0,4 pad=low
  A : glock-1+pizz / pi k / dyn=.7''', end='piano', roll=.1)

piece('manor-22', 'A Draft from the Sealed Room', 'warm, and smelling faintly of oranges',
  speed=.34, size=9, beat=3, key='B minor', cut=3, hall=(2.7, .9), sway=.07, orn=.1, slow=1.5, air=1.,
  A='f#4:3 b4:3 c#5:3 | d5:6 c#5:3 | b4:3 g4:3 e5:3 | c#5:9 | d5:3 f#5:3 e5:3 | d5:6 b4:3 | g4:3 b4:3 a#4:3 | b4:9',
  B='b4:3 e5:3 g5:3 | f#5:6 d5:3 | e5:3 c#5:3 a4:3 | d5:9 | g5:3 e5:3 b4:3 | d5:6 f#5:3 | e5:3 d5:3 c#5:3 | f#5:9',
  a='Bm Bm Em F# D Bm Em/Em/F# Bm', b='Em Bm A D Em Bm Em F#', i='Bm G Em F#',
  pi='arp piano 47-78 r5 | 0:0 1:1 2:2 3:3 5:4 6:5 | 0:0 3:2 4:3 6:4', hp='arp harp 42-73 r5 | 0:0 3:1 6:2 | 0:0 2:1 4:2 6:3', gl='arp glass 72-86 r8 | 3:1 | - | - | 6:2', vl='arp mute 50-66 r6 | 0:0 | 0:1',
  k='kit shack 0:.06 | -', k2='kit frame 0:.22 6:.12 ; shack 3:.06',
  form='''
  i : - / pi gl / dyn=.5
  A : ~clarinet / pi / 
  A : ~viola / pi hp k / 
  B : ~flute-1 / hp gl k / pad=soft
  A : ~cello / pi k / pad=glass dyn=.9
  B : ~violins / hp pi k2 / bass=bass:0 pad=low
  A : ~violins+clarinet / pi hp k2 / bass=bass:0 pad=high
  A : ~viola / pi gl / dyn=.6''', end='piano', roll=.18)

piece('manor-23', 'The Maid Dances with the Broom, the Broom Leads', 'it has had lessons',
  speed=.2, size=6, beat=3, key='G minor', lilt=(0, .04, .03), hall=(1.5, 1.), orn=.3,
  A='g4 bb4 d5 g5:2 d5 | eb5 d5 c5 bb4:3 | a4 c5 eb5 f#5:2 eb5 | d5:3 g4:3 | g4 bb4 d5 bb5:2 a5 | g5 f5 eb5 d5:3 | c5 d5 eb5 d5 a4 f#4 | g4:3 -:3',
  B='bb4:2 c5 d5:3 | f5:2 eb5 d5:3 | c5:2 d5 eb5 f5 g5 | f5:3 bb4:3 | g5:2 f5 eb5:3 | d5:2 c5 bb4:3 | a4:2 bb4 c5 d5 f#5 | g5:3 -:3',
  C='b4:3 d5:3 | g5:5 f#5 | e5:3 c5:3 | b4:6 | a4:3 c5:3 | b4:3 g5:3 | f#5:3 a4:3 | g4:6',
  a='Gm Cm/Gm D Gm Gm Cm/Gm Cm/D Gm', b='Gm Bb Cm Bb Eb Gm D Gm', c='G G C G Am G D G', i='Gm Cm D Gm',
  wz='hand gut | 0b 1s.6 2s.6 3b 4s.6 5s.6', pz='arp vpizz 62-79 r1 | 1:1 2:2 4:1 5:2', pi='arp piano 50-77 r1.5 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:0 2:2 3:3 5:4', bs='arp pizz 38-55 r1 | 0:0 3:1', cl='arp clarinet 58-74 r1 | - | 3:1 4:2 5:3',
  k='kit tamb 0:.18 3:.15 ; shake 2:.1 5:.12', k2='kit frame 0:.55 3:.35 ; tamb 0:.2 2:.15 3:.22 5:.16 ; shake 0:.13 1:.09 2:.13 3:.14 4:.09 5:.13', f='kit tamb 0:.3 1:.3 2:.35 3:.4 4:.4 5:.45 ; frame 0:.55 3:.6',
  form='''
  i : - / wz k / dyn=.6
  A : clarinet / wz k / 
  A : fiddle / wz bs k / fill=f
  B : ~oboe / pi k2 / bass=bass:0,3
  C : ~cello / pi pz / bass=bass:0,3 pad=soft
  A : pluck+recorder / wz bs k / 
  B : clarinet+viola-1 / pi cl k2 / bass=bass:0,3 fill=f
  C : ~horn-1 / wz pz k / bass=bass:0,3 pad=high dyn=.9
  A : bassoon>piccolo-1>pizz>flute / bs k / orn=.05
  B+2 : violins / pi pz k2 / bass=bass:0,3 pad=soft
  C+2 : ~violins+horn-1 / wz pi k2 / bass=bass:0,3 pad=low fill=f
  A+2 : violins+clarinet / wz bs cl k2 / bass=bass:0,3
  A : clarinet+pizz / wz k / dyn=.75''', end='piano', roll=.05)

piece('manor-24', 'Fog Takes the Guest Room', 'it signed the book and left no address',
  speed=.39, size=6, beat=2, key='E minor', hall=(3., .85), sway=.08, orn=.05, slow=1.6, air=1.2,
  A='b4:4 a4:2 | g4:3 f#4 e4:2 | a4:4 c5:2 | b4:6 | e5:4 d5:2 | c5:3 b4 a4:2 | f#4:2 a4:2 g4:2 | e4:6',
  B='g4:3 b4 e5:2 | d5:4 b4:2 | c5:3 d5 e5:2 | f#5:6 | g5:3 f#5 e5:2 | d5:4 a4:2 | b4:2 c5:2 d#5:2 | e5:6',
  a='Em Em Am Em C Am B Em', b='Em G Am B C D B Em', i='Em C Am B',
  pi='arp piano 40-71 r6 | 0:0 1:1 2:2 3:3 | 0:0 2:2 4:4', gl='arp glass 71-85 r8 | - | 2:1 | - | -', vb='arp vibes 55-76 r6 | 2:1 | 0:1 3:2 | 4:3 | -', mu='arp mute 47-64 r6 | 0:0 | 0:1 3:0',
  k='kit shack 0:.05 | - | - | -', k2='kit mallet 0:.18 ; shack 3:.05',
  form='''
  i : - / pi / wind dyn=.5
  A : ~mute / pi / wind
  A : ~viola / pi vb k / 
  B : ~clarinet / pi gl k / pad=soft
  A : ~cello / mu vb / pad=glass
  B : ~violins / pi vb k2 / bass pad=low
  A : ~low_rec / pi gl k / pad=dark
  B : ~violins+cello / pi mu k2 / bass pad=low
  A : ~mute / pi vb / wind dyn=.6''', end='piano', roll=.2)

piece('manor-25', 'The Clockmaker Has Been Dead for Years; It Runs', 'and it is never wrong, only early',
  speed=.19, size=10, beat=2, key='F minor', hall=(1.5, .95), orn=.1,
  A='f4 ab4 c5 ab4 f5:2 c5:2 db5 c5 | bb4 g4 e4 g4 c5:4 -:2 | db4 f4 ab4 f4 db5:2 ab4:2 bb4 ab4 | g4 bb4 e5 bb4 c5:4 -:2 | f4 ab4 c5 ab4 ab5:2 f5:2 g5 f5 | eb5 c5 ab4 c5 eb5:4 -:2 | db5 bb4 g4 bb4 c5 ab4 e4 g4 bb4 e4 | f4:4 f4:4 -:2',
  B='ab4:4 c5:4 eb5:2 | db5:4 bb4:4 f5:2 | eb5:4 c5:4 ab4:2 | g4:8 c5:2 | ab4:4 c5:4 f5:2 | eb5:4 db5:4 f5:2 | bb4:4 db5:4 e5:2 | f5:8 -:2',
  a='Fm C Db C Fm Ab Bbm/C Fm', b='Fm Bbm Ab C Fm Db Bbm/C Fm', i='Fm Db Bbm C',
  tk='arp vibes 60-80 r1 | 0:1 4:2 8:1', gk='arp glock 80-97 r1 | 2:1 6:2 | 2:2 6:1 9:3', pz='arp vpizz 60-79 r1 | 0:0 2:1 4:2 6:1 8:0 | 1:1 3:2 5:3 7:2 9:1', gs='arp gstac 41-58 r1 | 0:0 4:1 8:0', hp='arp harpsi 48-72 r1.5 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2 8:0 9:1',
  k='kit block 0:.2 2:.1 4:.16 6:.1 8:.14', k2='kit frame 0:.45 4:.3 8:.25 ; block 0:.18 2:.12 4:.18 6:.12 8:.18 9:.08 ; triangle 0:.06 ; shake 1:.06 3:.07 5:.06 7:.08 9:.08',
  form='''
  i : - / gs k / dyn=.6
  A : pizz+glock-1 / gs k / orn=0
  A : clarinet / gs tk k / 
  B : ~viola / hp k / bass=bass:0,4,8
  A : harpsi+flute / gs gk k2 / 
  B : ~cello / pz hp k / bass=bass:0,4,8 pad=high
  A : xylo-1>bassoon>vpizz>oboe / gs k / orn=0
  B+3 : ~violins / hp pz k2 / bass=bass:0,4,8 pad=soft
  A+3 : violins+clarinet / gs gk tk k2 / bass=bass:0,4,8 pad=low
  A : pizz+glock-1 / gs k / orn=0 dyn=.7''', end='harpsi', roll=.06)

piece('manor-26', 'The Whole Family Comes Down to Dinner', 'the clock strikes thirteen; every portrait is an empty frame, and in the ballroom somebody lights the candles',
  film=True, speed=.2, size=6, beat=2, cut=2, key='D harm', hall=(2.4, .9), orn=.1, sway=.04, slow=1.5, air=2.,
  A='a4:4 d5:2 | f5:4 e5:2 | d5:2 c#5:2 d5:2 | a4:6 | bb4:4 d5:2 | g5:4 f5:2 | e5:2 d5:2 c#5:2 | e5:6 | a4:4 d5:2 | f5:4 a5:2 | g5:2 f5:2 e5:2 | d5:4 bb4:2 | a4:2 d5:2 f5:2 | e5:4 c#5:2 | d5:6 | d5:4 -:2',
  B='c5:4 f5:2 | a5:4 g5:2 | f5:4 d5:2 | c5:6 | bb4:4 d5:2 | g5:4 f5:2 | e5:4 c#5:2 | a4:6',
  C='d5:6 | c5:6 | bb4:6 | a4:6 | g4:6 | bb4:6 | a4:6 | a4:6',
  E='f4:6 | a4:6 | f4:6 | a4:6 | g4:6 | bb4:6 | a4:6 | c#5:6 | d5:6 | c5:6 | bb4:6 | g4:6 | a4:6 | g4:4 e4:2 | f4:6 | d4:6',
  i='Dm Dm Gm A', a='Dm Dm Dm Dm Gm Gm A A Dm F Gm Gm Dm A7 Dm Dm', b='F F Bb F Gm Gm A A', c='Dm F Gm A Gm Bb Dm A', z='Dm Gm Dm Dm',
  hc='arp harpsi 45-70 r1.5 | 0:0 2:2 4:3 | 0:1 2:3 4:2', wal='arp apizz 50-66 r1 | 2:1 4:2 | 2:2 4:1', run='arp aspic 57-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:1 1:2 2:3 3:4 4:3 5:2', gl='arp glock 79-96 r3 | 0:2 | - | 4:3 | -', bl='arp toll 50-62 r8 | 0:0 | - | - | -',
  clock='kit sticks 0:.3 2:.15 4:.2 | sticks 0:.25 2:.15 4:.2 ; block 0:.12', k='kit frame 0:.8 ; rim 2:.3 4:.35 ; sticks 1:.12 3:.12 5:.15 | frame 0:.7 ; rim 2:.3 4:.35 5:.2 ; sticks 1:.12 3:.12', k2='kit war 0:1 ; sub 0:.5 ; tenors 2:.5 4:.55 ; clack 2:.4 4:.4 | war 0:.9 5:.4 ; tenors 2:.5 3:.3 4:.6 ; clack 2:.4 4:.4 5:.25', f='kit war 0:1 2:.8 4:.9 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.9 5:1',
  form='''
  i : - / clock bl / wind dyn=.45>.6
  A : harpsi / clock wal / bass=pizz:0 dyn=.7>.8
  A : fiddle+harpsi / k wal gl / bass=pizz:0 dyn=.85>.95 fill=f
  B : ~violins / k hc wal / bass=bass:0 pad=soft dyn=.95>1.05 rit=.25 hold=2
  C : ~maids / bl hc / pad=organ tempo=.72 dyn=.5>.7
  C : ~women+~men-1 / bl gl / pad=organ tempo=.76 dyn=.8>1.05 swell=thunder rit=.4 hold=2
  A : violins+harpsi / k2 run wal / bass=bass:0,4 with=E@~men-1 pad=low dyn=1.05>1.15 fill=f
  B : ~violins+clarinet / k2 hc run / bass=bass:0 pad=low+choir dyn=1.1>1.2 fill=f
  A+2 : ~violins+fiddle / k2 run hc / bass=bass:0,4 with=E@~women+~men-1 pad=low dyn=1.2>1.35 fill=f rit=.45 hold=3
  z+2 : - / clock gl / wind pad=hum tempo=.8 dyn=.5>.3''', end='harpsi:e3,b3,e4,g4 toll:e4 monks:e3 maids:b4', roll=.05)

piece('manor-27', 'A Tango for the Widower and the Draught', 'he leaves one place at the table and one hand in the air; around the third turn it is taken',
  film=True, speed=.225, size=8, beat=2, key='D harm', hall=(1.8, .85), orn=.15, sway=.04, slow=1.5, air=1.,
  A='a4:3 bb4 a4:2 f4:2 | e4:3 f4 g4:4 | g4:3 a4 g4:2 e4:2 | f4:6 -:2 | d5:3 e5 d5:2 bb4:2 | a4:3 bb4 g4:4 | f4:2 e4:2 c#4:2 e4:2 | d4:6 -:2',
  B='f5:4 e5:2 d5:2 | d5:3 c5 bb4:4 | g4:2 bb4:2 d5:2 g5:2 | f5:4 c5:4 | bb4:2 d5:2 f5:2 bb5:2 | a5:4 g5:2 f5:2 | e5:3 f5 g5:2 e5:2 | a5:6 -:2',
  H='f4:8 | g4:8 | e4:8 | d4:8 | g4:8 | d4:8 | a4:4 g4:4 | f4:8',
  E='d4:8 | g4:8 | bb4:8 | a4:8 | f4:8 | d5:8 | c#5:8 | c#5:8',
  C='d5:8 | c#5:8 | c5:8 | b4:8 | bb4:8 | a4:8 | g4:8 | a4:8',
  i='Dm Dm Gm A', a='Dm A7 A7 Dm Gm Gm Dm/A Dm', b='Bb Gm Gm F Bb Dm A7 A', c='Dm A F G Gm Dm A7 A', z='Dm Gm D5 D5',
  hab='arp bass 31-50 r1.5 | 0:0 3:1 4:0 6:2', pn='stab piano:50-69 | 0:.8 3:.6 4:.7 6:.6', pa='arp piano 45-77 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2', hs='arp harpsi 53-76 r1.5 | 2:1 3:2 6:3 | 2:3 5:2 6:1 7:2', ap='stab apizz:55-70 | 3:.6 6:.6', cs='arp cspic 40-58 r1 | 0:0 2:1 3:0 4:0 6:1 7:2', cl='arp glock 79-94 r5 | - | 6:2 | - | 4:3 7:1', bl='arp toll 62-74 r9 | 0:0 | - | - | -',
  clock='kit sticks 0:.14 4:.1', k='kit frame 0:.7 3:.4 4:.5 6:.4 ; rim 3:.2 6:.25 ; shake 0:.15 2:.15 4:.15 6:.15', k2='kit war 0:.9 3:.55 4:.6 6:.6 ; tenors 7:.45 ; rim 3:.3 6:.35 ; tamb 2:.2 6:.3 | war 0:.9 3:.55 4:.6 6:.6 ; tenors 5:.4 7:.5 ; rim 3:.3 6:.35 ; tamb 2:.2 6:.3', f='kit war 0:1 3:.8 4:.8 6:1 ; tenors 0:.5 2:.5 3:.7 5:.6 6:.8 7:1',
  form='''
  i : - / clock bl / pad=hum dyn=.45>.5 tempo=.85
  A : ~clarinet / hab clock / dyn=.6>.7
  A : ~cello-1 / hab pn cl / with=H@~viola dyn=.7>.8 rit=.2
  B : fiddle / hab pn k / with=E@~clarinet-1 dyn=.8>.9 fill=f
  A : fiddle+harpsi / hab hs ap k / with=H@~cello-1 dyn=.9>1 rit=.35 hold=3
  C=c : ~maids / pa bl / pad=hum tempo=.68 dyn=.45>.55
  C=c : ~maids / pa cl / with=E@~monks-1 pad=soft tempo=.72 dyn=.55>.7 rit=.3 hold=2
  A : piano / hab clock / tempo=.9 dyn=.6>.7 orn=0
  B : ~violins+fiddle / cs hab pn k2 / with=E@~men-1 pad=low dyn=1>1.1 fill=f
  A : ~violins+oboe / cs hs pn k2 / bass=bass:0,3,4,6 with=H@~women pad=low dyn=1.1>1.2 fill=f tempo=1.04
  B+2 : ~violins+~women / cs pa pn k2 / bass=bass:0,3,4,6 with=E@~men-1+~cello-1 pad=low dyn=1.2>1.3 fill=f tempo=1.04 rit=.5 hold=3
  A+2 : ~viola / hab clock cl / pad=hum tempo=.78 dyn=.5>.35''', end='piano:e2,b2,e3 cello:e2 maids:g4,b4 glock:e6', roll=.08)

piece('manor-28', 'Lullaby in an Empty Nursery', 'the music box was wound this morning by nobody; by evening the whole house is singing it, cellar and chimney and all',
  film=True, speed=.24, size=6, beat=3, key='F# minor', hall=(2.8, .95), orn=0, sway=.05, slow=1.8, air=1.5,
  A='c#5:2 a4 f#4:3 | b4:2 g#4 e4:3 | a4:2 b4 c#5:2 e5 | d5:3 c#5:3 | c#5:2 f#5 e5:2 c#5 | d5:2 b4 a4:3 | g#4:2 a4 b4:2 g#4 | f#4:6',
  B='f#5:3 e5:2 c#5 | d5:3 b4:3 | e5:3 d5:2 b4 | c#5:6 | f#5:3 a5:2 f#5 | e5:3 c#5:3 | d5:2 c#5 b4:2 g#4 | a4:6',
  E='a4:6 | g#4:6 | e4:3 c#5:3 | b4:3 a4:3 | a4:6 | f#4:6 | b4:3 g#4:3 | a4:6',
  i='F#m E D C#m', a='F#m E A D/A F#m Bm/D E F#m', b='D Bm E A F#m A Bm/E A', z='F#m D F#m F#m',
  mb='arp glock 74-93 r3 | 0:0 1:2 3:3 5:1 | 0:0 2:2 3:1 4:3', pi='arp piano 42-69 r4 | 0:0 1:2 2:3 3:4 4:3 5:2', ce='arp cello 42-56 r5 | 0:0 3:1', hp='arp concert 42-78 r5 | 0:0 1:1 2:2 3:3 4:4 5:5', bas='arp bspic 28-43 r1 | 0:0 2:0 3:1 5:0', low='arp cspic 43-60 r1 | 0:0 1:1 2:2 3:1 4:0 5:1', mid='arp aspic 55-73 r1 | 0:0 1:2 2:1 3:3 4:1 5:2',
  tick='kit sticks 0:.12 3:.08', k='kit frame 0:.6 3:.35 ; tap 2:.2 5:.25 ; sticks 1:.08 4:.08', k2='kit war 0:1 3:.65 ; sub 0:.7 ; tenors 1:.35 2:.45 4:.45 5:.6 | war 0:1 2:.5 3:.65 5:.5 ; sub 0:.7 ; tenors 1:.35 4:.55', f='kit war 0:1 2:.7 3:.9 5:1 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  A : glock / tick / dyn=.55>.6 tempo=.85
  A : ~maids / mb tick / drone=viola:f#3 dyn=.6>.7
  A : ~cello-1 / pi k / pad=soft dyn=.75>.85
  B : ~viola / pi k ce / pad=soft dyn=.85>1 fill=f rit=.3 hold=2
  A : ~women+~violins-1 / k2 bas low hp / pad=low with=E@~men-1 dyn=1.05>1.15 fill=f tempo=1.15 swell=thunder
  B : ~violins / k2 bas low hp / pad=low with=E@~men-1 dyn=1.15>1.25 fill=f tempo=1.15 rit=.5 hold=5
  A : piano / tick / wind pad=glass tempo=.75 dyn=.45>.55
  A : ~maids+~monks-1 / mb pi / pad=hum tempo=.85 dyn=.6>.8 rit=.25
  B : ~women+~violins / k2 bas low mid hp / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.35 fill=f tempo=1.15
  A+2 : ~women+~violins / k2 bas low mid hp / pad=low+choir with=E@~men-1+~cello-1 dyn=1.3>1.4 fill=f tempo=1.15 rit=.55 hold=5
  A : glock / tick / wind dyn=.4>.3 tempo=.7 rit=.6''', end='glock:f#5,c#6 bowed:a5 cello:f#2', roll=.2)

piece('manor-29', 'Tango with the Portrait on the Stairs', 'he steps down at midnight, frame and all; she has been dead longer than he has, and she always leads',
  film=True, speed=.19, size=8, beat=2, key='B harm', hall=(2., .9), orn=.2, sway=.03, slow=1.5, air=2.,
  A='f#4:3 g4 f#4 e4 d4 c#4 | d4:3 f#4 b4:4 | b4:3 c#5 b4 a4 g4 f#4 | g4:3 b4 e5:4 | e5:3 f#5 e5 d5 c#5 b4 | d5:3 c#5 b4:4 | a#4:3 c#5 e5 d5 c#5 a#4 | b4:4 -:4',
  B='f#5:3 e5 d5:2 b4:2 | g5:3 f#5 e5:4 | e5:3 d5 c#5:2 a#4:2 | f#5:3 e5 d5:4 | d5:2 -:1 c#5 b4:2 g4:2 | e5:2 -:1 d5 c#5:2 a#4:2 | b4 c#5 d5 e5 f#5 g5 f#5 e5 | d5:3 c#5 b4:4',
  E='d4:8 | f#4:8 | g4:8 | b4:8 | g4:8 | f#4:8 | f#4:8 | f#4:8',
  F='b4:8 | b4:8 | c#5:8 | b4:8 | b4:8 | a#4:8 | f#4:8 | f#4:8',
  i='B5 B5 G F#', a='Bm Bm G Em Em Bm F# Bm', b='Bm Em F# Bm G F# Bm F#/Bm', z='Bm G B5 B5',
  hab='arp bass 28-47 r2 | 0:0 3:1 4:0 6:1 | 0:0 3:0 4:1 6:1', pi='stab piano:50-66 | 0:.7 3:.5 4:.6 6:.6 | 0:.7 2:.4 4:.6 6:.6 7:.5', pz='stab vpizz:62-74 apizz:55-66 | 2:.5 6:.55', cs='arp cspic 43-60 r1 | 0:0 3:0 4:1 6:2 7:1', asp='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', bas='arp bspic 28-43 r1 | 0:0 3:0 4:1 6:0', mb='arp glock 74-93 r4 | - | 2:2 5:3 | - | 3:1 6:4',
  tick='kit sticks 0:.12 3:.08 4:.12 6:.1', k='kit frame 0:.75 3:.35 4:.5 6:.45 ; sticks 2:.15 5:.1 7:.2 | frame 0:.75 3:.35 4:.5 6:.45 ; sticks 1:.1 2:.15 5:.15 6:.15 7:.25',
  k2='kit war 0:1 3:.55 4:.7 6:.65 ; sub 0:.6 ; tenors 7:.5 ; clack 0:.3 3:.3 4:.35 6:.35 | war 0:1 3:.55 4:.7 6:.65 ; sub 0:.6 ; tenors 5:.45 7:.6 ; clack 0:.3 3:.3 4:.35 6:.35 7:.3', f='kit war 0:1 3:.8 4:.8 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 5:.8 6:.9 7:1 ; sub 0:.7',
  form='''
  i : - / tick mb / wind dyn=.45>.55
  A : ~cello / tick hab / dyn=.65>.8
  A : fiddle-1 / hab pi tick / dyn=.75>.9
  B : fiddle / hab pi k / dyn=.85>1 fill=f
  A : piano+~cello / hab pz k / dyn=.9>1 fill=f rit=.3 hold=3
  B : ~maids / mb hab / pad=hum dyn=.5>.65 tempo=.85
  A : clarinet-1 / tick pi / dyn=.6>.8 swell=scrape
  B : ~violins / k2 bas cs pi / pad=low with=F@~viola dyn=1.05>1.15 fill=f
  A : ~violins+~cello / k2 bas cs pi pz / with=F@~women dyn=1.1>1.2 fill=f rit=.35 hold=4
  B+2 : ~women+~violins / k2 bas cs asp pi / pad=low with=F@~men-1+~cello-1 dyn=1.2>1.35 fill=f
  z+2 : - / tick mb / wind dyn=.45>.25 tempo=.75''', end='piano:c#2,g#2,c#3,e3,g#3 vpizz:e5 war:', roll=.01)
