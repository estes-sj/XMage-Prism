"""The ice hall: glass, bells, plucked strings, breath; everything clear, nothing warm for long."""
from studio import piece

piece('icehall-4', 'The Glass Hare', 'something small runs over the frozen lake, stops, listens, and is gone before the bells agree on what it was',
  speed=.2, size=6, beat=3, key='E dorian', lilt=(0, .05, .02), hall=(2., 1.), stage=dict(flute=(.3, 1.05, .45)),
  A='e5:2 g5 f#5:2 e5 | b4:2 c#5 d5:3 | e5:2 f#5 g5:2 b5 | a5:3 f#5:3 | g5:2 f#5 e5:2 d5 | c#5:2 e5 a4:3 | b4:2 d5 f#5:2 d5 | e5:6',
  B='b5:2 a5 g5:2 f#5 | e5:2 f#5 g5:3 | a5:2 g5 f#5:2 e5 | d5:2 e5 f#5:3 | g5:2 b5 e5:2 g5 | c#5:2 e5 a5:3 | f#5:2 e5 d5:2 b4 | b4:6',
  C='g4:6 | f#4:3 a4:3 | b4:6 | e4:3 g4:3 | g4:6 | c5:3 g4:3 | a4:6 | b4:6',
  a='Em Bm Em D Em A Bm Em', b='Em C D D Em A Bm Em', c='Em D G Em C C D Bm', i='Em Bm A Em',
  run='arp vpizz 59-83 r1 | 0:0 1:1 2:2 3:3 5:2 | 0:1 2:2 3:0 4:2 5:3', hop='arp fstac 71-90 r1 | - | 4:2 5:3 | - | 1:1 2:2 3:3', bell='arp vibes 60-86 r4 | 0:0 3:3 | 0:1 4:2',
  harp='arp concert 47-88 r4 | 0:0 1:2 2:3 3:4 4:5 5:6 | 0:1 1:3 2:4 3:6 4:5 5:3', low='arp cspic 40-62 r1 | 0:0 3:1 5:2 | 0:0 2:1 3:0', st='stab vspic:67-79 aspic:58-69 | 2:.8 5:1 | 2:1',
  k='kit triangle 0:.8 ; block 2:.4 5:.6 ; tap 0:.7 3:.6 | tap 0:.7 3:.5 5:.4 ; block 5:.5', k2='kit sleigh 0:.7 3:1 ; frame 0:.8 ; tap 2:.4 3:.6 5:.6 ; glint 3:.2', f='kit tap 0:.8 1:.4 2:.5 3:.8 4:.5 5:.7',
  form='''
  i : - / run / dyn=.6
  i : - / run bell k / dyn=.7
  A : flute / run k / bass
  A : flute+glock / run bell k / bass pad=soft fill=f
  B : fiddle / run hop low k2 / bass=bass:0,3 pad=high
  B : violins+flute / harp low st k2 / bass=bass:0,3 pad=high ans=horn:52-64
  C : ~cello-1 / bell harp / pad=glass wind dyn=.75
  C : ~clarinet / bell harp / pad=trem with=C@~cello-1 swell dyn=.8
  A : pluck>flute>glock>fiddle / run k / walk
  B : recorder / run hop low k2 / bass=bass:0,3 pad=high 2nd=clarinet
  A : violins+recorder / harp low st k2 / bass=bass:0,3 pad=wide 2nd=clarinet gliss=concert
  B : flute+violins / run harp low st k2 / bass=bass:0,3 pad=wide ans=horn:52-64
  A : flute / run bell / pad=soft dyn=.75
  i : - / run / dyn=.5''', end='vibes')

piece('icehall-5', 'Seven Lamps Under the Ice', 'somebody drowned a street here, long ago, and still lights it every evening',
  speed=.27, size=7, beat=2, key='B minor', hall=(2.4, .95), sway=.05,
  A='f#5:4 d5:3 | d5:2 c#5:2 b4:3 | c#5:4 e5:3 | f#4:7 | g4:4 b4:3 | d5:2 e5:2 d5:3 | c#5:4 a4:3 | b4:7',
  B='d5:4 f#5:3 | e5:2 d5:2 a4:3 | b4:4 d5:3 | g5:7 | f#5:4 d5:3 | e5:2 f#5:2 b4:3 | c#5:4 a#4:3 | f#5:7',
  C='b4:7 | a4:4 f#4:3 | g4:7 | e4:4 g4:3 | g4:4 b4:3 | b4:7 | c#5:4 f#4:3 | a#4:7',
  a='Bm Bm A F#m G G A Bm', b='D A G Em Bm Em F# F#', c='Bm D G Em Em G F# F#', i='Bm G Bm F#m', z='Bm G A Bm', cut=2,
  drop='arp glock 79-100 r3 | 0:1 4:2 | 2:3 | 0:0 5:2 | -', turn='arp marimba 47-74 r2 | 0:0 1:2 2:3 3:2 4:4 5:3 6:2 | 0:0 2:2 3:3 4:1 6:3', gl='arp psaltery 59-83 r5 | 0:0 2:2 4:3 | 0:1 3:3 4:2 6:4',
  pz='arp apizz 48-67 r1.5 | 0:0 2:1 4:2 | 0:0 4:1 6:2', wave='arp concert 42-86 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 | 0:0 2:3 4:5 5:4 6:3', k='kit frame 0:.8 ; slot 4:.5 ; cabasa 2:.3 6:.4 | frame 0:.7 4:.4 ; cabasa 2:.3 5:.3 6:.4',
  k2='kit frame 0:1 4:.6 ; tap 2:.5 6:.6 ; sleigh 4:.5 ; cabasa 0:.4 2:.4 4:.5 6:.4',
  form='''
  i : - / drop gl / pad=glass dyn=.6 wind
  i : - / turn drop k / pad=glass dyn=.7
  A : ~viola / turn k / bass
  A : ~clarinet+viola / turn gl k / bass pad=high
  B : ~warm / wave pz k / bass=bass:0,4 pad=soft ans=cello:47-59
  C : ~mute-1 / gl drop / pad=trem sea dyn=.75
  C : ~cello / wave drop / pad=trem with=A@~glass dyn=.8 swell
  A : ~violins / turn pz k2 / bass=bass:0,4 pad=low 2nd=clarinet
  B : ~violins+oboe / wave turn pz k2 / bass=bass:0,4 pad=low ans=mute:52-64
  A : ~cello-1+viola / gl drop k / bass pad=high dyn=.85
  z : - / turn drop / pad=glass dyn=.55''', end='psaltery')

piece('icehall-6', 'The Queen Counts Her Icicles', 'a stately dance for a very cold court: harpsichord, plucked fiddles, and a bassoon who has lost feeling in one foot',
  speed=.235, size=6, beat=2, key='G minor', hall=(1.7, 1.), orn=.45,
  A='d5:2 g5:2 f#5:2 | g5:3 a5 bb5:2 | a5:2 f5:2 d5:2 | eb5:3 d5 c5:2 | bb4:2 d5:2 g4:2 | a4:2 c5:2 f#4:2 | g4:3 a4 bb4 c5 | d5:6',
  A2='d5:2 g5:2 f#5:2 | g5:3 a5 bb5:2 | a5:2 f5:2 d5:2 | eb5:3 d5 c5:2 | bb4:2 d5:2 g5:2 | c5:2 eb5:2 a4:2 | a4:3 bb4 f#4:2 | g4:6',
  B='bb4:2 d5:2 f5:2 | eb5:3 d5 c5:2 | c5:2 f5:2 a5:2 | bb5:4 f5:2 | g5:2 eb5:2 bb4:2 | c5:3 d5 eb5:2 | d5:2 c5:2 a4:2 | bb4:4 a4:2',
  C='g4:4 a4:2 | bb4:6 | c5:4 bb4:2 | a4:6 | f4:4 g4:2 | ab4:6 | g4:4 f4:2 | f#4:6',
  a='Gm Gm Dm Cm Gm D Gm D', a2='Gm Gm Dm Cm Gm Cm D Gm', b='Bb Cm F Bb Eb Cm F Bb/Bb/D', c='Gm Gm Cm F Bb/Bb/Eb Fm Eb D',
  h='arp french 43-79 r2 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:2 4:4 5:3', hh='arp french 50-84 r2 | 0:0 2:2 3:3 4:4 | 0:1 1:3 2:2 4:4 5:3', p='arp vpizz 62-81 r1 | 2:1 4:2 | 2:2 4:3 5:2', cel='arp pizz 38-60 r1.5 | 0:0 2:1 4:1 | 0:0 4:1',
  frost='arp glock 80-101 r2 | 5:2 | - | 3:1 4:2 5:3 | -', st='stab ostac:67-78 kstac:58-69 gstac:43-55 | 2:.8 4:.8 | 2:1',
  k='kit tap 2:.5 4:.7 ; tamb 0:.4 | tap 2:.5 4:.5 5:.4 ; triangle 0:.6', k2='kit rope 0:.6 2:.4 3:.25 4:.5 5:.3 ; tamb 2:.4 4:.6 ; frame 0:.8',
  form='''
  A : - / h / dyn=.65
  A : oboe / h cel k / 
  A2 : oboe+recorder / h p cel k / bass
  B : bassoon-1 / hh p k / bass orn=.2
  B : violins / hh frost cel st k2 / bass=bass:0,4 pad=soft ans=clarinet:55-67
  C : ~horn-1 / hh / pad=trem dyn=.75 wind
  C : ~viola / frost p / pad=glass with=C@~bassoon-2 dyn=.8 swell
  A : pluck>gstac-1>glock>ostac / h cel k / bass
  A2 : fiddle+oboe / h p cel k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  B : flute>violins / hh st frost k2 / bass=bass:0,4 pad=wide ans=horn:51-63
  A : violins+oboe / h p frost cel st k2 / bass=bass:0,4 pad=wide 2nd=clarinet
  A2 : recorder / h k / bass dyn=.75''', end='french', roll=.05)
