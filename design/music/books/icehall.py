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

piece('icehall-7', 'The Snow Clerk Counts the Flakes', 'no two alike; the form has only one line',
  speed=.18, size=8, beat=2, key='D major', lilt=(0, .04), hall=(1.7, 1.05), orn=.1,
  A='f#5 a5 d6 a5 f#5 a5 d5 a5 | g5 b5 d6 b5 g5 b5 e5 g5 | f#5 a5 d6 a5 e5 g5 c#6 g5 | f#5:2 a5:2 d5:4 | b5 g5 d5 g5 b5 g5 e5 g5 | a5 f#5 d5 f#5 a5 f#5 d5 a4 | g4 b4 e5 g5 f#5 e5 c#5 a4 | d5:2 f#5:2 d5:4',
  B='d5:4 a5:4 | g5:3 f#5 e5:4 | c#5:4 g5:4 | f#5:3 e5 d5:4 | b4:4 f#5:4 | e5:3 d5 g#5:4 | a5:2 g5:2 e5:2 c#5:2 | a4:8',
  a='D G D/A D G/Em D Em/A D', b='D Em A D Bm E A A', i='D G D A',
  sn='arp psaltery 66-88 r2 | 0:0 2:1 3:2 5:3 6:1 | 1:2 2:3 4:1 6:2 7:0', pz='arp vpizz 57-76 r1 | 0:0 2:1 4:2 6:1', lo='arp pizz 38-55 r1.5 | 0:0 4:1', hs='arp french 52-80 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', bl='arp chime 67-79 r4 | 0:1 | - | - | -', hp='arp concert 47-85 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5',
  k='kit triangle 0:.12 ; block 2:.12 6:.15', k2='kit sleigh 0:.25 2:.2 4:.25 6:.25 ; frame 0:.55 4:.35 ; tap 2:.3 6:.35 7:.15 ; triangle 0:.12',
  form='''
  A : glock-1 / lo k / dyn=.75 orn=0
  A : flute / sn lo k / 
  B : ~cello-1 / hs lo / pad=high bass
  A : pluck+glock-1 / pz lo k2 / bass orn=0
  B : ~violins / hp sn k2 / pad=low bass ans=clarinet:55-67
  A : clarinet / hs pz bl k2 / bass pad=soft
  B : ~viola / hp bl / pad=glass dyn=.8 with=B@~cello-2
  A : violins+flute / hs sn lo k2 / bass=bass:0,4 pad=low
  B+2 : ~violins+horn-1 / hp pz sn k2 / bass=bass:0,4 pad=wide swell
  A+2 : flute+violins / hs hp pz k2 / bass=bass:0,4 pad=low
  A+2 : glock-1 / sn k / dyn=.65 orn=0''', end='concert', roll=.07)

piece('icehall-8', 'Icebreaker', 'a slow black ship with a very patient bow',
  speed=.3, size=8, beat=2, key='C# minor', hall=(2.4, .85), sway=.03, orn=0., air=1.,
  A='g#4:4 c#5:3 b4 | a4:3 g#4 f#4:4 | e4:3 f#4 g#4:2 c#5:2 | b4:8 | c#5:4 e5:3 d#5 | c#5:3 a4 f#4:4 | g#4:2 a4:2 g#4:2 d#4:2 | c#4:8',
  B='e5:4 g#5:3 f#5 | e5:3 d#5 b4:4 | c#5:3 d#5 e5:2 a5:2 | g#5:8 | f#5:4 a5:3 g#5 | f#5:3 e5 c#5:4 | d#5:2 e5:2 f#5:2 b#4:2 | c#5:8',
  a='C#m F#m C#m G#m A F#m G# C#m', b='C#m B A C#m F#m A G# C#m', i='C#m A F#m G#',
  en='riff bassoon c#3:2 c#3 g#2 c#3:2 g#2:2 | c#3:2 c#3 g#2 e3:2 c#3:2', bb='arp bspic 36-49 r1 | 0:0 2:0 4:0 6:0', cs='arp cspic 43-58 r1 | 0:0 1:0 3:1 4:0 6:1 7:0', cr='arp glock 82-100 r2 | 3:2 | - | 6:1 7:3 | -', hp='arp concert 44-83 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5', bn='stab bstac:44-57 | - | 6:.6',
  k='kit mallet 0:.45 4:.3 ; shack 2:.2 6:.2', k2='kit giant 0:.6 4:.45 ; shack 0:.35 2:.3 4:.35 6:.35 ; glint 5:.12 ; frame 3:.3 7:.3', k3='kit giant 0:.8 3:.35 4:.6 ; rope 0:.35 2:.25 4:.4 6:.3 7:.25 ; shack 0:.4 2:.35 4:.4 6:.4 ; brake 4:.15 ; glint 1:.12 6:.1',
  form='''
  i : - / bb k / wind dyn=.5
  A : ~horn / bb k / 
  A : ~horn+cello / bb cs k2 / pad=soft
  B : ~violins / hp bb k2 / pad=low bass
  A : ~clarinet-1 / cr / pad=glass dyn=.75 wind
  B : ~cello / hp cr k2 / pad=trem with=B@~flute dyn=.85 swell
  A+12 : ~trumpet-1+horn-1 / bb cs bn k3 / pad=brass bass=bass:0,4
  B : ~violins+horn-1 / hp bb cs bn k3 / pad=wide bass=bass:0,4 ans=bone:46-58
  A : ~horn / bb k / wind dyn=.6''', end='concert', roll=.1)

piece('icehall-9', 'A Waltz for Two Thermometers', 'they never agree, and will not dance with anybody else',
  speed=.24, size=6, beat=2, key='F# minor', lilt=(.02, .03), hall=(1.8, 1.), orn=.25,
  A='c#5:4 f#5:2 | g#5:2 a5:2 f#5:2 | e5:4 c#5:2 | d5:2 c#5:2 b4:2 | a4:4 d5:2 | f#5:2 e5:2 d5:2 | c#5:3 b4 g#4:2 | f#4:6',
  M='f#4:2 a4:2 c#5:2 | d5:4 b4:2 | c#5:2 a4:2 e4:2 | f#4:4 d4:2 | f#4:2 a4:2 f#4:2 | b4:4 f#4:2 | e#4:2 g#4:2 b4:2 | a4:6',
  B='a5:2 g#5:2 a5:2 | b5:4 e5:2 | g#5:2 f#5:2 g#5:2 | a5:4 c#5:2 | f#5:2 e#5:2 f#5:2 | g#5:4 c#5:2 | d5:2 b4:2 g#4:2 | c#5:6',
  a='F#m Bm A Bm D Bm C# F#m', b='F#m E C#m F#m Bm C# E C#', i='F#m Bm C# F#m',
  om='arp apizz 48-66 r1 | 0:0 | 0:1', pa='stab vpizz:62-75 | 2:.7 4:.6', gl='arp glock 81-102 r2 | 5:3 | - | 1:2 3:1 | -', vb='arp vibes 59-83 r4 | 0:0 2:1 4:2 | 0:1 4:3', hp='arp concert 45-83 r3 | 0:0 1:1 2:2 3:3 4:4 5:3', lo='arp pizz 35-52 r1.5 | 0:0',
  k='kit triangle 0:.12 ; tap 2:.2 4:.2', k2='kit frame 0:.6 ; tap 2:.35 4:.35 5:.15 ; triangle 0:.12 ; sleigh 2:.2 4:.25',
  form='''
  i : - / vb / dyn=.55
  A : flute / om pa k / 
  M=a : clarinet / om pa k / with=A@flute
  B : ~violins / hp lo k2 / pad=soft bass
  A : oboe / lo pa vb k2 / with=M@bassoon bass
  B : ~cello-1 / hp gl / pad=high dyn=.8
  A : pluck>glock-1 / om k / with=M@gstac orn=0
  B : ~violins+flute / hp lo pa k2 / pad=low bass=bass:0,4 ans=horn:50-62 swell
  A : violins / lo pa vb gl k2 / with=M@viola bass=bass:0,4 pad=soft
  A+2 : violins+oboe / hp lo pa k2 / with=M@horn bass=bass:0,4 pad=low
  A+2 : flute / vb lo / with=M@clarinet dyn=.7''', end='vibes', roll=.07)

piece('icehall-10', 'The Frost Giant Tries to Whisper', 'windows for miles',
  speed=.34, size=7, beat=2, key='E phrygian', hall=(2.6, .9), sway=.06, orn=0., air=1.,
  A='e4:4 g4:3 | f4:2 a4:2 g4:3 | c5:4 b4:3 | e4:7 | g4:4 c5:3 | d5:2 c5:2 a4:3 | b4:2 a4:2 f4:3 | e4:7',
  B='b4:4 e5:3 | d5:2 f5:2 e5:3 | c5:4 a4:3 | g4:7 | a4:4 f5:3 | e5:2 d5:2 c5:3 | b4:2 c5:2 d5:3 | e5:7',
  a='Em F Am/Em Em C Dm F Em', b='Em Dm Am G F C G Em', i='Em F Am Em',
  gi='riff tuba e2:4 b1:3 | f2:4 c2:3', fr='arp glass 70-86 r6 | 1:1 | - | 3:2 | -', wh='arp shiver 57-79 r3 | 2:1 4:2 | - | 0:2 5:1 | -', hp='arp concert 40-83 r6 | 0:0 1:1 2:3 3:4 4:5 6:6 | 0:0 2:3 4:5', vb='arp vibes 62-86 r5 | 0:1 | 4:3 | 2:2 | -',
  k='kit boom 0:.35 | -', k2='kit giant 0:.5 ; shack 2:.25 4:.3 ; triangle 4:.08', k3='kit giant 0:.65 4:.35 ; mallet 6:.3 ; shack 0:.35 2:.25 4:.35 5:.25 ; glint 3:.1',
  form='''
  i : - / hp fr wh / wind dyn=.9
  A : ~tuba / hp fr k / pad=dark wind dyn=.75
  A : ~bassoon-0 / wh vb k / pad=glass
  B : ~violins / hp vb k2 / pad=low bass
  A : ~bone / hp k2 / pad=dark
  B : ~cello / hp wh / pad=high dyn=.75
  A+12 : ~horn-1+trumpet-1 / hp vb k3 / pad=brass bass swell
  B : ~violins+flute / hp wh vb k3 / pad=wide bass ans=horn:50-62
  A : ~tuba / fr / wind dyn=.55''', end='concert', roll=.16)

piece('icehall-11', 'Bells for a Horse That Was Never Caught', 'only the bells came back',
  speed=.188, size=6, beat=3, key='G major', lilt=(0, .05, .02), hall=(1.5, 1.05), orn=.35,
  A='d5 g5 b5 g5 d5 b4 | c5 e5 g5 e5:3 | b4 d5 g5 b5 a5 g5 | a5:3 d5:3 | e5 g5 c6 b5 g5 e5 | d5 g5 b5 a5 g5 d5 | c5 e5 a5 f#5 d5 c5 | b4:3 g4:3',
  B='g5:3 e5:2 g5 | f#5:3 d5:3 | e5:3 c5:2 e5 | d5:3 b4:3 | c5:3 e5:2 a5 | g5:3 b5:3 | a5:2 g5 f#5:2 e5 | d5:6',
  a='G C G D C G Am/D G', b='Em D C G Am G D D', i='G C G D',
  sl='kit sleigh 0:.4 1:.2 2:.25 3:.45 4:.2 5:.3', hf='kit block 0:.3 2:.2 3:.35 5:.25 ; sleigh 0:.4 2:.2 3:.4 5:.25', k2='kit frame 0:.8 3:.55 ; tap 2:.4 5:.5 ; sleigh 0:.4 1:.2 2:.25 3:.45 4:.2 5:.3 ; block 0:.2 3:.25', f='kit frame 0:.8 2:.5 3:.8 5:.7 ; sleigh 0:.5 1:.4 2:.5 3:.5 4:.5 5:.6',
  bl='arp glock 79-100 r2 | 0:0 3:2 | - | 2:1 5:3 | -', gt='hand lute | 0b 2s.7 3f 5s.8', pz='arp vpizz 59-78 r1 | 0:0 2:2 3:1 5:3', cs='arp cspic 43-59 r1 | 0:0 2:0 3:1 5:0', hp='arp concert 47-84 r3 | 0:0 1:1 2:2 3:3 4:4 5:5',
  form='''
  i : - / sl / dyn=.55
  A : tin / gt hf / 
  A : flute+pluck / gt pz hf / bass=bass:0,3 fill=f
  B : fiddle / gt cs k2 / bass=bass:0,3
  A : recorder / pz bl k2 / bass=bass:0,3
  B : ~horn-1 / hp bl / pad=soft dyn=.85
  B : ~violins / hp cs k2 / bass=bass:0,3 pad=low with=B@~cello-1 fill=f
  A : ostac>pluck>glock-1>fstac / hf / walk orn=0
  A : fiddle+tin / gt cs bl k2 / bass=bass:0,3 pad=soft
  B+2 : violins+recorder / gt hp cs k2 / bass=bass:0,3 pad=low ans=clarinet:55-67 fill=f
  A+2 : fiddle+tin+flute / gt pz cs bl k2 / bass=bass:0,3 pad=low
  A+2 : fiddle+recorder / gt pz cs k2 / bass=bass:0,3 pad=soft fill=f
  B : ~cello-1 / hp / dyn=.75
  i : - / sl bl / dyn=.45''', end='glock', roll=.05)

piece('icehall-12', 'The Ferryman of the Frozen Lake', 'he still charges, though everybody can walk',
  speed=.34, size=6, beat=2, key='B minor', hall=(2.5, .9), sway=.07, orn=.05, air=1.,
  A='f#4:2 b4:2 c#5:2 | d5:4 c#5:2 | b4:3 a4 f#4:2 | a4:6 | g4:2 b4:2 e5:2 | d5:4 b4:2 | c#5:2 b4:2 a#4:2 | b4:6',
  B='f#5:4 e5:2 | d5:3 e5 f#5:2 | a5:4 f#5:2 | e5:6 | g5:4 f#5:2 | e5:3 d5 b4:2 | c#5:2 e5:2 d5:2 | c#5:6',
  a='Bm Bm Em/D D Em G F# Bm', b='Bm Bm D A Em G/E A F#', i='Bm G Em F#',
  gl='arp glass 71-86 r6 | 0:0 3:2 | 1:1 4:3', hp='arp concert 47-86 r5 | 0:0 1:2 2:3 3:4 4:6 | 0:0 2:3 3:5 5:4', vb='arp vibes 59-83 r5 | 2:1 5:2 | 3:3', ps='arp psaltery 62-83 r4 | 0:0 2:1 4:2 | 0:1 3:3',
  k='kit triangle 0:.18 | -', k2='kit mallet 0:.4 ; sleigh 2:.18 4:.22 ; glint 0:.12',
  form='''
  i : - / gl ps / wind dyn=.55
  A : ~cello / ps k / 
  A : ~clarinet / ps vb k / bass pad=glass
  B : ~viola / hp k2 / bass pad=high
  A : vibes / gl ps / drone=cello:b2,f#3 dyn=.75
  B : ~violins / hp vb k2 / bass pad=low ans=horn:50-62
  A : ~flute-1+cello / hp gl k2 / bass pad=soft swell
  A : ~cello / ps / dyn=.65 wind''', end='concert', roll=.18)

piece('icehall-13', 'Skaters in a Snow Globe', 'someone keeps shaking it',
  speed=.19, size=6, beat=3, key='E major', lilt=(.03, 0, .06), hall=(1.7, .95), orn=.2,
  A='b4 e5 g#5 f#5 e5 c#5 | b4 e5 g#5 b5:3 | a5 g#5 f#5 e5 f#5 g#5 | f#5:3 b4:3 | b4 e5 g#5 f#5 e5 c#5 | d#5 f#5 b5 a5:3 | g#5 f#5 e5 d#5 f#5 b4 | e5:6',
  B='c#6:3 b5:2 g#5 | a5:3 e5:3 | f#5 g#5 a5 c#6 b5 a5 | g#5:6 | c#6:3 b5:2 g#5 | a5 g#5 f#5 e5:3 | d#5 f#5 a5 g#5 f#5 d#5 | e5:6',
  a='E E A B C#m B E/B E', b='A F#m B E C#m A B E', i='E A E B',
  pz='arp vpizz 56-76 r1 | 0:0 2:1 3:2 5:1 | 0:0 3:2 4:1', gk='arp glock 76-95 r2 | - | 3:1 4:2 5:3 | - | 1:2 2:3', bw='arp kalimba 59-80 r2 | 0:0 1:2 2:3 3:4 4:3 5:2', cs='arp cspic 40-56 r1 | 0:0 3:1', hp='arp harp 52-88 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:5 1:4 2:3 3:2 4:1 5:0',
  k='kit sleigh 0:.35 3:.3 ; tap 2:.2 5:.25', k2='kit sleigh 0:.45 1:.15 2:.25 3:.4 4:.15 5:.3 ; frame 0:.6 3:.4 ; triangle 3:.25 ; block 5:.25',
  form='''
  i : - / bw k / dyn=.6
  A : xylo / pz k / orn=0
  A : flute / pz cs k / bass=bass:0,3
  B : ~violins / hp gk k2 / bass=bass:0,3 pad=soft
  A : clarinet / bw gk k / bass=bass:0,3
  B : ~cello-1 / hp / pad=high dyn=.8
  A : glock>flute>vpizz>piccolo / k cs / orn=0 dyn=.85
  B : ~horn / bw cs k2 / bass=bass:0,3 pad=glass ans=flute:71-83
  A : zither / gk k / drone=cello:e2,b2 orn=.05 dyn=.85
  B : ~clarinet+viola / hp k2 / bass=bass:0,3 pad=soft
  A+3 : flute+clarinet / pz bw k2 / bass=bass:0,3 pad=soft
  B+3 : violins+flute / hp cs gk k2 / bass=bass:0,3 pad=low ans=horn:53-65
  A+3 : violins+piccolo-1 / pz bw hp k2 / bass=bass:0,3 pad=low
  A : xylo-1 / bw k / orn=0 dyn=.7''', end='glock', roll=.04)

piece('icehall-14', 'Etiquette for Snowmen', 'never mention the carrot; never, ever, offer soup',
  speed=.235, size=8, beat=2, key='F minor', lilt=(0, .12), hall=(1.5, .95), orn=.2,
  A='c5:2 -:1 c5 ab4:2 f4:2 | g4:2 -:1 g4 e4:2 c4:2 | f4 g4 ab4 c5 f5:2 eb5:2 | db5:3 c5 c5:4 | bb4:2 -:1 bb4 g4:2 eb4:2 | ab4:2 -:1 ab4 f4:2 db4:2 | g4 ab4 bb4 g4 e4:2 g4:2 | f4:4 -:4',
  B='f5:3 g5 ab5:2 c5:2 | bb5:3 ab5 g5:4 | eb5:3 f5 g5:2 bb4:2 | ab5:3 g5 f5:4 | db5:3 eb5 f5:2 ab5:2 | g5:3 f5 eb5:2 c5:2 | db5:2 bb4:2 g4:2 e5:2 | f5:4 -:4',
  a='Fm C Fm Db/C Eb Db C Fm', b='Fm Eb Eb Fm Db C/Cm Bbm/C Fm', i='Fm C Db C',
  bn='arp gstac 41-56 r1 | 0:0 4:1 | 0:0 3:1 4:2', hs='arp harpsi 53-77 r1 | 2:1 6:2 | 2:2 5:1 6:3', gl='arp glock 84-99 r3 | - | - | - | 5:1 6:2 7:3', kb='arp mbira 56-76 r2 | 0:0 1:1 2:2 3:3 5:2 6:1', vb='arp vibes 56-80 r4 | 0:1 3:2 | 0:2 4:3',
  k='kit block 0:.25 4:.25 ; tap 2:.2 6:.25 7:.15', k2='kit tap 0:.4 2:.3 4:.35 6:.35 7:.2 ; sleigh 2:.2 6:.25 ; frame 0:.5 4:.35 ; triangle 4:.15',
  form='''
  i : - / bn gl / dyn=.6
  A : bassoon / bn k / 
  A : clarinet-1 / bn hs k / bass
  B : ~viola / vb kb k2 / bass pad=soft
  A : pizz / hs gl k / orn=0 bass
  B : ~flute-1 / vb kb k / pad=glass bass dyn=.85
  A : bassoon>glock-1>tuba>vpizz / k / orn=0 dyn=.85
  A+2 : violins / bn hs kb k2 / bass=bass:0,4 pad=soft
  B+2 : violins+clarinet / hs vb kb k2 / walk pad=low ans=horn:51-63
  A : bassoon / bn gl k / dyn=.7''', end='vibes', roll=.04)

piece('icehall-15', 'An Aurora, Folded Neatly', 'green on the outside, violet where the crease is',
  speed=.29, size=10, beat=2, key='A lydian', hall=(3., .9), sway=.08, orn=0., slow=1.5, air=1., cut=2,
  A='e5:6 d#5:4 | c#5:6 b4:4 | a4:4 b4:2 c#5:4 | b4:10 | f#5:6 e5:4 | c#5:4 d#5:2 e5:4 | b4:6 g#4:4 | a4:10',
  B='c#5:4 e5:6 | b5:6 g#5:4 | f#5:4 d#5:6 | e5:10 | a5:6 g#5:4 | e5:6 c#5:4 | d#5:4 f#5:6 | e5:10',
  a='A F#m/B F#m E D#m/B A E A', b='A E B C#m F#m A B E', i='A E F#m B',
  w1='arp concert 45-88 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 8:4', w2='arp bowed 69-85 r8 | 0:1 5:2 | 0:2', w3='arp harp 57-88 r5 | 0:3 2:4 4:5 6:4 8:3 | 1:2 3:4 5:6 7:5', gl='arp glass 74-90 r6 | 3:1 8:2 | 5:3',
  k='kit triangle 5:.13 | -', k2='kit mallet 0:.3 5:.18 ; cymbal 0:.06',
  form='''
  i : - / w1 / wind dyn=.55
  A : ~violins / w1 k / 
  B : ~horn-1 / w1 w2 k / bass pad=glass
  A : ~flute-1 / w3 gl k2 / bass pad=soft
  B : ~cello / w1 w3 k2 / bass pad=high swell
  A : ~warm+violins / w1 w2 k2 / bass pad=low ans=clarinet:56-68
  A : ~viola / w3 gl / dyn=.7 wind''', end='concert', roll=.2)

piece('icehall-16', 'Seventeen Kinds of White', 'the painter has names for all of them, and one is a secret',
  speed=.42, size=6, beat=2, key='D lydian', hall=(3., .9), sway=.08, orn=0., slow=1.6, air=1.,
  A='a4:4 f#4:2 | g#4:3 a4 b4:2 | c#5:4 a4:2 | e4:6 | f#4:4 b4:2 | a4:3 g#4 f#4:2 | e4:2 g#4:2 b4:2 | a4:6',
  B='c#5:4 e5:2 | d5:3 c#5 a4:2 | b4:4 d5:2 | c#5:6 | f#5:4 e5:2 | c#5:3 b4 g#4:2 | a4:2 b4:2 d5:2 | e5:6',
  a='D E D A Bm F#m E D', b='A D Bm F#m D E D/Bm/Bm A', i='D E F#m E',
  pn='arp piano 50-81 r5 | 0:0 2:2 3:3 5:4 | 0:1 1:2 4:4', hp='arp harp 38-74 r6 | 0:0 1:1 2:2 | 0:0 3:2', gl='arp glass 74-90 r7 | 0:2 | - | 3:1 | -', vb='arp vibes 62-83 r6 | - | 2:2 5:3 | - | 1:1 4:4',
  k='kit triangle 4:.08 | -', k2='kit mallet 0:.25 ; sleigh 2:.08 4:.1',
  form='''
  i : - / pn / dyn=.5
  A : ~viola / pn / 
  A : ~clarinet / pn gl k / bass
  B : ~cello / hp vb k / bass pad=high
  A : ~flute-1 / pn vb k / bass pad=glass
  B : ~violins / hp pn k2 / bass pad=low ans=horn:50-62
  A : ~cello+viola / pn hp gl k2 / bass pad=soft
  A : ~flute-1 / pn / dyn=.6''', end='piano', roll=.2)

piece('icehall-17', 'The Frozen Orchestra Thaws from the Left', 'first the violas; nobody minds; then, terribly, the piccolo',
  speed=.21, size=8, beat=2, key='A minor', lilt=(0, .05), hall=(2., .95), orn=.05,
  A='a4:2 e5:2 d5 c5 b4 c5 | d5:2 b4:2 g4:4 | c5:2 g5:2 f5 e5 d5 e5 | f5:2 d5:2 b4:4 | e5:2 a5:2 g5 f5 e5 f5 | d5:2 g5:2 e5:4 | c5 d5 e5 c5 b4 a4 g#4 b4 | a4:8',
  B='c5:4 e5:4 | g5:4 d5:4 | f5:4 a5:4 | e5:8 | f5:4 d5:4 | e5:4 c5:4 | b4:4 g#4:4 | a4:8',
  a='Am G C G Am G/C Am/E Am', b='Am G F Am Dm Am E Am', i='Am F G Am',
  t1='arp apizz 48-65 r1 | 0:0 | 4:1', t2='arp vpizz 60-79 r1 | 2:1 6:2 | 2:2 6:1', t3='arp glock 81-98 r3 | 1:1 | - | 5:2 | -', t4='arp cspic 45-60 r1 | 0:0 2:0 4:1 6:0', t5='arp harp 45-81 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', t6='arp bassoon 40-57 r1 | 0:0 3:1 6:2', t7='arp piccolo 76-91 r1 | - | - | - | 4:1 5:2 6:3 7:2',
  k='kit triangle 0:.1', k2='kit sleigh 0:.2 2:.13 4:.2 6:.15 ; frame 0:.4 4:.25', k3='kit mallet 0:.45 4:.3 ; sleigh 0:.25 1:.1 2:.18 3:.1 4:.25 5:.1 6:.2 7:.13 ; tap 2:.25 6:.3 7:.15 ; triangle 4:.12',
  form='''
  i : - / t1 / dyn=.5
  A : viola / t1 / 
  A : viola / t1 t2 k / 
  B : ~cello / t2 t4 k / pad=high
  A : clarinet+viola / t2 t4 t3 k2 / bass
  B : ~violins / t5 t4 k2 / bass pad=soft
  A : flute+clarinet-1 / t5 t6 t2 k2 / bass
  B : ~horn+cello / t5 t2 t3 k2 / bass pad=glass
  A+3 : violins+flute / t4 t5 t6 t7 k3 / bass=bass:0,4 pad=low
  B+3 : ~violins+horn-1 / t2 t4 t5 t7 k3 / bass=bass:0,4 pad=wide
  A : piccolo-1 / t1 / dyn=.6''', end='concert', roll=.1)

piece('icehall-18', 'Sleigh Taxi', 'he only knows one address, but it is a good one',
  speed=.178, size=8, beat=2, key='G major', lilt=(0, .15), hall=(1.4, 1.), orn=.25,
  A='d5:2 g5 f#5 e5 d5 b4 d5 | c5:2 e5 d5 c5 b4 a4 c5 | b4:2 d5 g5 b5:2 a5:2 | f#5 g5 a5 f#5 d5:4 | e5:2 g5 e5 c5 e5 g5 e5 | d5:2 g5 d5 b4 d5 g5 b5 | a5 g5 f#5 e5 d5 c5 b4 a4 | g4:2 d5:2 g5:4',
  B='b5:3 a5 g5:2 d5:2 | e5:3 f#5 g5:4 | a5:3 g5 f#5:2 c#5:2 | d5:3 e5 f#5:4 | g5:3 a5 b5:2 g5:2 | e5:3 c5 g4:4 | a4 c5 e5 g5 f#5 e5 d5 c5 | b4:2 d5:2 g5:4',
  a='G Am G D C G Am/D G', b='G C A7 D G C Am/D G', i='G C D G',
  l='hand gut | 0b 2s 4f 6s 7s.4', gk='arp glock 79-98 r2 | - | 4:1 5:2 6:3 | - | 0:3 1:2 2:1', bn='arp gstac 43-58 r1 | 0:0 2:1 4:2 6:1', kb='arp kalimba 62-83 r2 | 0:0 1:2 3:1 4:3 6:4', st='stab bstac:46-58 vpizz:62-74 | 2:.6 6:.6',
  k='kit sleigh 0:.35 2:.25 4:.35 6:.28 ; tap 2:.2 6:.25 ; block 0:.2 3:.15 4:.2 7:.15', k2='kit sleigh 0:.4 1:.13 2:.28 3:.13 4:.4 5:.13 6:.3 7:.18 ; frame 0:.65 4:.5 ; clap 2:.22 6:.3 ; block 0:.2 3:.2 4:.2 7:.2',
  form='''
  i : - / bn k / dyn=.65
  A : recorder / bn k / 
  A : clarinet / l bn gk k / 
  B : fiddle / l kb k2 / bass=bass:0,4
  A : xylo / st k / bass=bass:0,4 orn=0
  B : ~trumpet-1 / l kb k2 / bass=bass:0,4 pad=soft
  A : tuba>piccolo>bassoon>vpizz / k st / orn=.05
  A+2 : fiddle+recorder / l st gk k2 / bass=bass:0,4
  B+2 : violins+flute / l kb bn k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : violins+tin / l st kb gk k2 / bass=bass:0,4 pad=low
  A : recorder / bn k / dyn=.7''', end='glock', roll=.03)

piece('icehall-19', 'Frost Fern on the Inside of the Glass', 'it grew toward the warm side, like everybody',
  speed=.26, size=9, beat=3, key='F lydian', cut=3, hall=(2.4, .95), sway=.05, orn=.1, air=1.,
  A='c5:3 a5:3 g5:3 | e5:2 f5 g5:3 c5:3 | d5:3 b4:3 d5:3 | c5:9 | a5:3 c6:3 b5:3 | g5:2 a5 e5:3 c5:3 | d5:3 e5:3 g5:3 | f5:9',
  B='d5:3 f5:3 a5:3 | g5:2 f5 e5:6 | c5:3 e5:3 g5:3 | b4:9 | d5:3 f5:3 c6:3 | b5:2 a5 g5:6 | a5:3 g5:3 e5:3 | c5:9',
  a='F C G F F C G/C/C F', b='Dm C Am G Dm G Am/C/C F', i='F G C F',
  hp='arp harp 41-77 r5 | 0:0 1:1 2:2 3:3 5:4 6:5 | 0:0 3:3 4:4 6:5', gk='arp glock 84-101 r3 | 1:1 7:3 | - | 4:2 5:3 | -', ki='arp kalimba 60-81 r3 | 0:0 2:1 3:2 5:3 6:4 8:2 | 3:3 5:2 6:1', lo='arp cello 41-58 r5 | 0:0 | 0:1 6:0',
  k='kit glint 3:.07 | - | shake 6:.08 | -', k2='kit frame 0:.3 3:.16 6:.2 ; sleigh 3:.06 6:.08 ; triangle 0:.07',
  form='''
  i : - / hp gk / dyn=.55
  A : ~flute-1 / hp gk k / 
  A : ~clarinet+flute-1 / ki lo k / pad=glass
  B : ~viola / hp ki k / bass=bass:0,6
  A : vibes / ki gk lo / pad=high dyn=.85
  B : ~cello / hp gk k / bass=bass:0,6 pad=soft
  A : ~violins / hp ki k2 / bass=bass:0,6 pad=low
  B : ~violins+horn-1 / hp ki gk k2 / bass=bass:0,6 pad=low
  A : ~flute-1 / hp / pad=glass dyn=.6''', end='harp', roll=.15)

piece('icehall-20', 'The Locksmith of the Winter Palace', 'the keys are icicles; you have to be quick',
  speed=.185, size=8, beat=2, key='B harm', hall=(1.8, .95), orn=.15,
  A='f#5 g5 f#5 d5 b4:2 d5:2 | c#5 d5 c#5 a#4 f#4:4 | g4 b4 e5 g5 f#5:2 e5:2 | d5 c#5 b4 a#4 b4:4 | f#5 g5 f#5 d5 b5:2 f#5:2 | e5 f#5 e5 c#5 a#4:4 | g5 f#5 e5 d5 c#5 b4 a#4 c#5 | b4:6 -:2',
  B='e5:2 g5 b5 g5:2 e5:2 | d5:2 f#5 b5 f#5:2 d5:2 | c#5:2 e5 g5 e5:2 c#5:2 | d5:4 f#5:4 | g5:2 b5 g5 e5:2 g5:2 | f#5:2 b5 f#5 d5:2 f#5:2 | c#5 d5 e5 g5 f#5 e5 c#5 a#4 | b4:8',
  a='Bm F# Em Bm Bm F# Em/F# Bm', b='Em Bm A Bm Em Bm F# Bm', i='Bm Em F# Bm',
  hs='arp harpsi 50-74 r1.5 | 0:0 1:1 2:2 3:3 4:2 5:3 6:1 7:2 | 0:0 2:1 3:2 4:3 6:2', pz='arp pizz 40-57 r1 | 0:0 4:1 | 0:0 4:1 6:2', gk='arp glock 83-98 r1.5 | - | 5:1 6:2 7:3 | - | 5:3 6:2 7:1', vs='arp vspic 59-76 r1 | 2:1 3:2 6:2 7:1', sl='arp vibes 60-80 r2 | 0:1 4:2',
  k='kit triangle 0:.1 ; block 2:.12 6:.15', k2='kit frame 0:.5 3:.25 4:.35 ; sleigh 0:.12 2:.1 4:.14 6:.1 ; block 2:.15 5:.13 6:.2 ; triangle 0:.1',
  form='''
  i : - / hs k / dyn=.6
  A : glock-1 / hs pz k / 
  A : flute / hs pz k / 
  B : ~clarinet / sl vs k / bass=bass:0,4 pad=soft
  A : oboe+glock-1 / hs pz gk k2 / bass=bass:0,4
  B : ~viola / hs vs k / bass=bass:0,4 pad=high
  A : pluck>xylo-1>gstac>piccolo-1 / pz k / orn=.05
  B : ~cello+flute / hs sl k2 / bass=bass:0,4 pad=soft
  A : violins / pz vs gk k2 / bass=bass:0,4
  B+3 : ~violins+horn-1 / hs vs k2 / bass=bass:0,4 pad=low
  A+3 : violins+flute / hs pz gk k2 / bass=bass:0,4 pad=low
  A : glock-1 / hs k / dyn=.7''', end='harpsi', roll=.06)

piece('icehall-21', 'Porridge at the End of the World', 'last inn before the white; the landlord hums',
  speed=.21, size=8, beat=2, key='D dorian', lilt=(0, .12), hall=(1.5, 1.), orn=.35,
  A='d5:3 c5 a4:2 g4:2 | a4 c5 d5 e5 d5:4 | f5:3 e5 d5:2 c5:2 | a4 g4 a4 c5 d5:4 | d5:3 e5 f5:2 g5:2 | a5 g5 f5 e5 c5:4 | b4 d5 g5 f5 e5 c5 a4 c5 | d5:6 -:2',
  B='a5:2 f5:2 d5 e5 f5 g5 | a5:3 g5 e5:4 | g5:2 e5:2 c5 d5 e5 f5 | g5:3 f5 d5:4 | f5:2 a5:2 c6:2 a5:2 | b5 a5 g5 f5 g5:4 | e5 c5 e5 g5 f5 d5 c5 a4 | d5:6 -:2',
  a='Dm Am/Dm F F/Dm Dm F/C G/C Dm', b='Dm Am C G F G C/Am Dm', i='Dm C G Dm',
  l='hand lute | 0b 2s 3s.4 4f 6s', ha='arp harpsi 50-72 r2 | 0:0 2:2 4:3 6:2', hp='arp harp 45-76 r2 | 0:0 1:1 2:2 4:3 5:4 6:3', pz='arp pizz 38-55 r1 | 0:0 4:1', fd='arp viola 55-71 r2 | 0:0 4:1',
  k='kit frame 0:.45 3:.2 4:.3 ; sleigh 2:.1 6:.12', k2='kit frame 0:.7 3:.35 4:.5 7:.2 ; sleigh 0:.13 2:.13 4:.15 6:.16 ; tamb 2:.2 6:.25 ; clap 6:.2', f='kit frame 0:.6 2:.5 3:.4 4:.6 5:.5 6:.7 7:.6 ; sleigh 4:.25 6:.25',
  form='''
  i : - / l k / dyn=.65
  A : tenor / l pz k / 
  A : fiddle-1+tenor / l pz k / fill=f
  B : recorder / hp pz k2 / bass=bass:0,4
  A : clarinet / l ha k / bass=bass:0,4
  B : ~horn / hp fd k / pad=soft bass=bass:0,4 fill=f
  A : pluck>recorder>bassoon-1>tin / pz k / orn=.1
  B : fiddle+recorder / l hp k2 / bass=bass:0,4
  A : pipes / l k2 / drone=cello:d2,a2
  B+2 : violins+tin / l hp fd k2 / bass=bass:0,4 pad=low fill=f
  A+2 : fiddle+clarinet / l ha pz k2 / bass=bass:0,4 pad=low
  A : tenor / l k / dyn=.75''', end='lute', roll=.03)

piece('icehall-22', 'A Mammoth, Asleep since Tuesday', 'the last Tuesday of its age, that is',
  speed=.36, size=10, beat=2, key='Eb minor', hall=(3., .85), sway=.05, orn=0., slow=1.5, air=1.,
  A='eb4:4 gb4:2 f4:2 eb4:2 | bb3:6 -:4 | cb4:4 eb4:2 gb4:2 f4:2 | bb4:6 -:4 | ab4:4 cb5:2 bb4:2 ab4:2 | gb4:4 bb4:2 eb4:4 | f4:4 ab4:2 db4:4 | eb4:6 -:4',
  B='gb5:4 f5:2 eb5:4 | db5:4 bb4:2 gb4:4 | cb5:4 eb5:2 ab5:4 | gb5:10 | eb5:4 cb5:2 ab4:4 | bb4:4 gb5:2 eb5:4 | db5:4 f5:2 ab5:4 | bb5:10',
  a='Ebm Ebm Cb Ebm Abm Ebm Db Ebm', b='Ebm Gb Abm Ebm Abm Ebm Db Bbm', i='Ebm Cb Abm Bbm',
  lo='arp tuba 27-42 r7 | 0:0 | 0:0 6:1', hp='arp concert 39-70 r7 | 0:0 2:1 4:2 6:3 | 0:0 4:3', gl='arp glass 72-87 r8 | - | 4:1 | - | 2:2', br='arp bone 46-60 r6 | 0:0 | 0:1',
  k='kit mallet 0:.35 | mallet 6:.2', k2='kit giant 0:.45 6:.25 ; mallet 4:.2 ; shack 8:.08',
  form='''
  i : - / lo k / wind dyn=.5
  A : ~bassoon / lo gl k / wind
  A : ~cello / lo hp k / 
  B : ~horn-1 / hp gl k / pad=dark
  A : ~viola+cello / br hp k2 / pad=low
  B : ~violins / hp lo k2 / pad=low swell
  A : ~tuba / hp gl / pad=glass dyn=.75''', end='concert', roll=.2)

piece('icehall-23', 'Snowball Diplomacy', 'the first shot was a misunderstanding; the second was excellent',
  speed=.15, size=8, beat=2, key='Bb major', lilt=(0, .07), hall=(1.4, 1.), orn=.25,
  A='bb4 d5 f5 d5 g5:2 f5:2 | eb5 g5 f5 eb5 d5:4 | c5 eb5 g5 eb5 a5:2 g5:2 | f5 eb5 d5 c5 bb4:4 | bb4 d5 f5 d5 bb5:2 f5:2 | g5 bb5 a5 g5 f5:4 | eb5 d5 c5 bb4 a4 c5 eb5 a4 | bb4:4 bb4:4',
  B='g5:2 bb5 g5 d5:2 g5:2 | f5 g5 f5 d5 bb4:4 | eb5:2 g5 eb5 bb4:2 eb5:2 | d5 eb5 d5 c5 a4:4 | g4:2 bb4 d5 g5:2 bb5:2 | a5 g5 f5 e5 f5:4 | eb5 g5 c5 eb5 d5 f5 bb4 d5 | c5:4 f5:4',
  a='Bb Eb/Bb Cm F/Bb Bb Eb/F Cm/F Bb', b='Gm Bb Eb F Gm F Eb/Bb F', i='Bb Eb F Bb',
  l='hand gut | 0b 2s 4f 6s', cl='arp clarinet 53-70 r1 | 2:1 6:1 7:2', xy='arp xylo 70-89 r1 | - | - | - | 4:4 5:3 6:2 7:1', pz='arp vpizz 62-81 r1 | 0:0 2:1 3:2 4:3 6:2 | 1:1 2:2 5:3 6:1', bn='arp bassoon 38-55 r1 | 0:0 4:1 | 0:0 4:1 6:2',
  k='kit rope 0:.2 2:.25 4:.2 6:.3 7:.15 ; sleigh 2:.1 6:.12', k2='kit giant 0:.5 4:.35 ; rope 2:.35 3:.15 6:.4 7:.2 ; sleigh 0:.13 2:.15 4:.13 6:.18 ; tamb 2:.2 6:.25', f='kit rope 0:.4 1:.3 2:.4 3:.4 4:.5 5:.5 6:.65 7:.6 ; giant 0:.6 4:.6',
  form='''
  i : - / bn k / dyn=.7
  A : flute / bn k / 
  A : flute+pluck / l bn k / bass=bass:0,4 fill=f
  B : fiddle / l pz k2 / bass=bass:0,4
  A : xylo / bn cl k / bass=bass:0,4
  B : trumpet-1 / l cl k2 / bass=bass:0,4 fill=f
  A : tuba>piccolo>pizz>oboe / k bn / orn=.05
  B : ~cello+viola / l pz k / bass=bass:0,4 pad=high dyn=.9
  A : clarinet+recorder / l bn xy k2 / bass=bass:0,4
  B : violins+flute / l cl pz k2 / bass=bass:0,4 fill=f
  A+2 : fiddle+recorder / l bn xy k2 / bass=bass:0,4
  B+2 : violins+trumpet-1 / l pz cl k2 / bass=bass:0,4 pad=low ans=horn:53-65 fill=f
  A+2 : violins+piccolo-1+clarinet / l bn xy k2 / bass=bass:0,4 pad=low
  A : flute / bn k / dyn=.75''', end='gut', roll=.02)

piece('icehall-24', 'Letters Sealed with Breath', 'you read them by holding them to the lamp, once',
  speed=.31, size=7, beat=2, key='A minor', hall=(2.4, .95), sway=.07, orn=.15, slow=1.4, air=1.,
  A='e5:2 c5:2 b4 a4:2 | b4:4 e4:3 | a4:2 b4:2 c5 d5:2 | e5:7 | f5:2 e5:2 d5 c5:2 | b4:2 c5:2 d5:3 | c5:2 b4:2 g#4 b4:2 | a4:7',
  B='c5:2 e5:2 a5:3 | g5:4 e5:3 | f5:2 a5:2 c5:3 | e5:7 | d5:2 f5:2 a5:3 | g5:2 f5:2 e5:3 | d5:2 b4:2 g#4 e5:2 | a4:7',
  a='Am Em Am C Dm G E Am', b='Am C F C Dm C E Am', i='Am F Dm E',
  pi='arp piano 45-72 r4 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 5:4', hp='arp harp 45-79 r5 | 0:0 2:2 4:4 | 0:0 3:3 4:4 5:5', gk='arp glock 81-96 r4 | - | 4:1 | - | 2:2 4:3', vl='arp cello 45-60 r5 | 0:0 | 0:1 4:0',
  k='kit shack 0:.06 | -', k2='kit frame 0:.25 4:.15 ; sleigh 2:.05 5:.06',
  form='''
  i : - / pi / dyn=.55
  A : ~viola / pi / 
  A : ~oboe / pi vl k / 
  B : ~clarinet / pi hp k / bass
  A : ~cello / hp gk k / bass pad=high
  B : ~violins / pi hp k2 / bass pad=soft
  A : ~flute-1 / pi gk / pad=glass dyn=.85
  B : ~violins+horn-1 / pi hp vl k2 / bass pad=low
  A : ~viola / pi gk / dyn=.65''', end='piano', roll=.12)

piece('icehall-25', 'Spring Is a Rumor Spread by Ducks', 'nobody at court believes it, but someone has moved a flowerpot',
  speed=.2, size=10, beat=2, key='C mixo', hall=(1.6, 1.), orn=.3,
  A='g5:3 e5 f5 g5 a5:2 g5:2 | e5 d5 c5 d5 e5:2 g4:4 | bb4:3 c5 d5 e5 f5:2 d5:2 | e5 d5 c5 bb4 c5:6 | g5:3 a5 bb5 a5 g5:2 e5:2 | f5 e5 d5 c5 d5:2 a4:4 | bb4 d5 f5 d5 e5 c5 g4:2 bb4:2 | c5:6 -:4',
  B='a5:4 f5:2 c5:4 | g5:4 e5:2 c5:4 | f5:4 d5:2 bb4:4 | g4:2 c5:2 e5:2 g5:4 | a5:4 c6:2 a5:4 | bb5:4 g5:2 e5:4 | d5:2 f5:2 bb5:2 a5:2 f5:2 | g5:10',
  a='C C Bb C C Dm Bb/C C', b='F C Bb C F C Bb G', i='C Bb F C',
  hp='arp harp 43-76 r2 | 0:0 1:1 2:2 3:3 4:4 6:3 8:2 9:1 | 0:0 2:2 3:3 4:4 6:5 7:4 8:3', pz='arp pizz 43-60 r1 | 0:0 4:1 6:2 | 0:0 4:1 6:0 8:2', dk='arp bassoon 48-62 r1 | - | 7:0 8:1 9:1', xy='arp marimba 60-79 r1 | 0:0 1:1 3:2 4:3 6:2 7:3 9:1', l='hand gut | 0b 2s 3s.4 4f 6b 8s',
  k='kit block 0:.2 4:.2 6:.25 9:.12 ; sleigh 2:.08 8:.1', k2='kit frame 0:.6 4:.4 6:.45 9:.2 ; shake 0:.18 1:.1 2:.16 3:.1 4:.2 5:.1 6:.18 7:.1 8:.2 9:.12 ; tamb 4:.2 8:.25', f='kit frame 0:.5 2:.4 4:.5 6:.6 7:.5 8:.7 9:.6 ; tamb 6:.3 8:.35',
  form='''
  i : - / hp k / dyn=.6
  A : clarinet / pz k / 
  A : clarinet+flute / hp pz k / 
  B : ~viola / hp dk k / bass=bass:0,6
  A : recorder+pluck / l xy k2 / bass=bass:0,6 fill=f
  B : ~horn-1 / hp l k2 / bass=bass:0,6 pad=soft
  A : bassoon>oboe>gstac>piccolo-1 / pz k / orn=.1
  A+2 : fiddle+flute / l hp xy k2 / bass=bass:0,6 fill=f
  B+2 : ~violins / hp l dk k2 / bass=bass:0,6 pad=low
  A+2 : violins+recorder / l pz xy k2 / bass=bass:0,6 pad=low
  A : clarinet / hp k / dyn=.7''', end='harp', roll=.05)

piece('icehall-26', 'Northern Lights over Two Sleeping Kings', 'the sky moves so that they do not have to; for one minute they remember dancing',
  film=True, speed=.33, size=6, beat=2, key='E lydian', cut=2, hall=(3., 1.1), orn=0, sway=.07, slow=1.6, air=2.,
  A='b4:4 a#4:2 | g#4:4 f#4:2 | d#5:6 | c#5:4 a#4:2 | b4:6 | e5:4 d#5:2 | c#5:4 b4:2 | g#4:4 f#4:2 | a#4:4 c#5:2 | b4:6',
  B='d#4:4 e4:2 | d#4:4 b3:2 | c#4:4 d#4:2 | e4:6 | g#4:4 a4:2 | g#4:4 e4:2 | f#4:4 e4:2 | d#4:6',
  C='e5 f#5 g#5 b5 a#5 f#5 | g#5:2 d#5:2 b4:2 | c#5 d#5 e5 g#5 f#5 c#5 | d#5:4 b4:2 | g#5 b5 a#5 g#5 f#5 d#5 | e5:2 c#5:2 g#4:2 | a#4:4 f#4:2 | c#5 d#5 f#5 a#5 g#5 f#5 | d#5:2 g#5:2 b5:2 | a#5 g#5 f#5 d#5 c#5 a#4 | b4:4 d#5:2 | e5:6',
  D='-:6 | -:4 d#5:2 | e5:6 | -:4 f#5:2 | g#5:6 | c#5:4 b4:2 | a#4:6 | -:2 f#5:4 | b4:6 | c#5:6 | f#5:4 a#5:2 | g#5:6',
  E='b4:4 a#4:2 | e5:6 | -:2 b5:4 | -:6',
  G='e4:2 g#4:4 | d#4:2 b4:4 | g#4:4 b4:2 | a#4:2 f#4:4 | d#4:2 g#4:4 | g#4:2 b4:4 | f#4:4 a#4:2 | e4:2 c#5:4 | c#5:4 f#4:2 | e4:2 g#4:4',
  o='Emaj7 F#6 Emaj7 F#6 C#m F#', a='Emaj7 G#m Emaj7 F# G#m C#m7 F# C#m F# Emaj7', b='G#m G#m C#m A Amaj7 E F#m G#', c='E G#m C#m B E C#m F# F# G#m D#m B Emaj7', e='Emaj7 C#m E Emaj7',
  sky='arp concert 52-93 r6 | 0:0 1:2 2:4 3:6 4:8 5:9 | 0:9 1:7 2:5 3:4 4:2 | 0:1 1:3 2:5 4:8 | 0:8 2:6 3:4 5:2', ice='arp vibes 64-90 r5 | 1:2 4:5 | 2:6 | 0:3 3:1 5:4 | 2:2', pin='arp glock 76-96 r3 | 3:2 | - | 5:4 | 1:3',
  pz='arp vpizz 59-81 r1 | 0:0 2:2 3:3 4:4 | 0:1 2:3 4:2 5:4', wal='arp apizz 48-65 r1 | 2:2 4:3 | 2:1 4:2', cel='arp kalimba 64-84 r2 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:1 1:3 2:4 3:5 4:4 5:2',
  deepk='kit giant 0:.5 ; glint 3:.2 | giant 4:.2', dk='kit frame 0:.7 ; sleigh 2:.45 4:.5 ; glint 0:.2 | frame 0:.6 3:.3 ; sleigh 2:.4 4:.5 5:.3', big='kit giant 0:1 ; mallet 3:.4 ; sleigh 2:.4 4:.5 | giant 0:.7 4:.5 ; sleigh 2:.4 4:.5',
  form='''
  o : - / sky / pad=glass wind dyn=.4>.7 tempo=.9
  A : ~cello / sky pin / pad=glass dyn=.6>.85
  B : ~horn-1+bone-1 / ice deepk / pad=dark dyn=.7 tempo=.85 hold=2
  A : ~warm+bowed / sky ice / bass pad=soft with=G@~clarinet-1 dyn=.8 rit=.3
  C : fstac+vpizz / wal cel dk / bass=bass:0 tempo=1.35 dyn=.6>.9
  C : ~violins+piccolo+1 / pz wal dk / bass=bass:0 with=D@~horn-1 pad=soft tempo=1.38 dyn=.85>1.15 swell gliss=concert rit=.5
  A+3 : ~violins+oboe / sky pz big / bass=bass:0,4 pad=low with=G@~clarinet tempo=.92 dyn=1.2>1 rit=.4
  B : ~low_rec+bassoon-1 / ice deepk / pad=organ dyn=.65>.5 tempo=.8 hold=2
  E : ~glass+~cello-1 / sky pin / pad=glass tempo=.75 dyn=.5>.3''', end='chime:e4,b4 bowed:g#4,d#5 cello:e2,b2 concert:e2,b2,g#3,d#4,b4,f#5', roll=.2)

piece('icehall-27', 'The Hunt Crosses the Ice before Dawn', 'forty riders, no lanterns; the lake booms under them and they sing so that it will know who is passing',
  film=True, speed=.175, size=6, beat=3, cut=2, key='E minor', hall=(2.8, .95), orn=.05, sway=.02, slow=1.6, air=2.5,
  A='e5:3 b4:3 | g5:3 f#5 e5 d5 | e5:6 | b4:6 | c5:3 e5:3 | g5:3 f#5 e5 d5 | b4:6 | b4:3 d5:3 | e5:3 b4:3 | g5:3 a5 g5 f#5 | e5:6 | g5:6 | a5:3 g5 f#5 e5 | d5:3 f#5:3 | e5:6 | e5:3 -:3',
  B='b4:6 | c5:6 | d5:6 | b4:6 | e5:6 | d5:6 | c5:6 | b4:6',
  E='b4:6 | b4:6 | g4:6 | e4:6 | e4:6 | g4:6 | g4:6 | d4:6 | g4:6 | b4:6 | c5:6 | c5:6 | e4:6 | f#4:6 | g4:6 | b4:6',
  i='E5 E5 E5 E5 C C E5 E5', a='Em Em Em Em C C G G Em Em C C Am D Em Em', b='G C D Em C G Am Em', z='Em C Em E5',
  gal='arp cspic 40-60 r1 | 0:0 2:0 3:1 5:1 | 0:0 2:1 3:2 5:1', run='arp aspic 57-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:1 1:2 2:3 3:4 4:3 5:2', ice='arp vibes 64-86 r5 | 0:2 | 3:4 | 1:3 | 4:1', pin='arp glock 79-98 r3 | 3:2 | - | 0:4 | -', hp='arp concert 40-76 r5 | 0:0 1:1 2:2 3:3 4:4 5:3',
  far='kit sub 0:.35 ; sleigh 0:.2 3:.15 | sleigh 0:.2 3:.15 5:.1', k='kit war 0:.9 3:.5 ; sleigh 0:.4 2:.2 3:.35 5:.2 ; clack 2:.25 5:.3 | war 0:.9 3:.5 5:.4 ; sleigh 0:.4 2:.2 3:.35 5:.2 ; clack 2:.25', k2='kit war 0:1 2:.5 3:.8 5:.5 ; sub 0:.6 ; tenors 1:.4 2:.4 4:.5 5:.5 ; sleigh 0:.45 1:.2 2:.25 3:.45 4:.2 5:.25 | war 0:1 3:.8 4:.6 ; tenors 1:.4 2:.5 5:.7 ; sleigh 0:.45 1:.2 2:.25 3:.45 4:.2 5:.25',
  solo='kit war 0:1 3:.7 ; tenors 1:.4 2:.6 4:.4 5:.6 ; sleigh 0:.4 3:.4 | war 0:1 2:.6 3:.8 5:.8 ; clack 1:.4 4:.4 ; sleigh 0:.4 3:.4', f='kit war 0:1 2:.8 3:1 5:.9 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.9 5:1',
  form='''
  i : - / far ice / wind drone=ground:e2 dyn=.4>.6
  i : - / far gal / drone=ground:e2 dyn=.6>.85 fill=f
  A : ~clarinet-1+~viola-1 / k gal / dyn=.8>.95
  A : ~men-1 / k gal pin / bass=bass:0,3 dyn=.95>1.05 fill=f
  B : ~violins / k run gal / bass=bass:0,3 pad=soft dyn=1>1.1 fill=f rit=.25 hold=2
  B : ~maids / ice hp / wind pad=glass tempo=.62 dyn=.45>.6
  i : - / solo gal / dyn=.65>1.15 swell=thunder fill=f
  A : ~violins+clarinet / k2 run gal / bass=bass:0,3 with=E@~men-1 pad=low dyn=1.05>1.15 fill=f
  B : ~women+~men-1 / k2 run gal / bass=bass:0,3 pad=low dyn=1.15>1.25 fill=f
  A+2 : ~women+~violins / k2 run gal / bass=bass:0,3 with=E@~men-1 pad=low dyn=1.2>1.35 fill=f rit=.4 hold=2
  z+2 : - / far ice / wind pad=hum tempo=.75 dyn=.5>.3''', end='war: sub: ground:f#2 monks:f#3,c#4 bowed:f#4,c#5', roll=.05)

piece('icehall-28', 'A Waltz on Black Ice', 'you can see straight down through it, and what is dancing on the other side keeps better time',
  film=True, speed=.2, size=6, beat=2, key='B minor', hall=(3., .95), orn=0, sway=.05, slow=1.7, air=2.,
  A='f#4:4 b4:2 | d5:4 c#5:2 | b4:2 c#5:2 d5:2 | f#5:6 | e5:4 d5:2 | c#5:4 a4:2 | b4:2 a4:2 g4:2 | f#4:6 | f#4:4 b4:2 | d5:4 e5:2 | f#5:2 e5:2 d5:2 | g5:6 | f#5:4 d5:2 | e5:4 c#5:2 | a4:2 c#5:2 e5:2 | b4:6',
  B='g5:4 f#5:2 | e5:4 b4:2 | f#5:4 e5:2 | d5:6 | e5:2 d5:2 c#5:2 | d5:4 b4:2 | a4:2 b4:2 c#5:2 | b4:6 | g5:4 a5:2 | b5:4 g5:2 | f#5:4 d5:2 | a5:6 | g5:2 f#5:2 e5:2 | f#5:4 b4:2 | c#5:2 d5:2 e5:2 | f#5:6',
  E='b4:6 | b4:6 | a4:6 | f#4:6 | e4:6 | g4:6 | f#4:6 | f#4:6 | b4:6 | d5:6 | a4:6 | d5:6 | b4:6 | b4:6 | a4:6 | c#5:6',
  i='Bm G Bm F#m', a='Bm Bm G D Em A G F#m Bm Bm D G D A A Bm', b='G Em D Bm A G F#m Bm G G D D Em Bm A F#m', z='Bm G Bm B5',
  oom='arp bass 31-48 r5 | 0:0', pah='stab vpizz:62-74 apizz:55-66 | 2:.7 4:.6', ce='arp glock 78-93 r5 | 0:2 | 2:3 4:1 | - | 1:4 3:2', gl='arp bowed 64-81 r6 | 0:2 | 0:3 | 0:1 | 0:4', hp='arp concert 45-78 r5 | 0:0 1:2 2:3 3:4 4:5 5:4', bas='arp bspic 28-43 r1 | 0:0 3:0 4:1', mid='arp cspic 43-62 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', hi='arp vspic 66-84 r1 | 0:0 1:1 2:2 3:3 4:2 5:1',
  far='kit triangle 0:.1 ; tap 2:.12 4:.1', k='kit frame 0:.7 ; tap 2:.35 4:.3 ; sleigh 2:.12 4:.1 | frame 0:.7 3:.3 ; tap 2:.35 4:.3 5:.2 ; sleigh 2:.12 4:.1',
  k2='kit war 0:1 3:.4 ; sub 0:.6 ; tenors 2:.45 4:.5 5:.4 ; sleigh 0:.15 2:.2 4:.2 ; clack 2:.25 4:.25 | war 0:1 4:.5 ; sub 0:.6 ; tenors 1:.35 2:.45 3:.45 4:.5 5:.5 ; sleigh 0:.15 2:.2 4:.2', f='kit war 0:1 2:.8 4:1 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / ce gl / wind dyn=.4>.55
  A : ~glass+~maids / ce far / drone=viola:b2 dyn=.6>.75
  A : ~viola / oom pah ce k / dyn=.75>.9 every=4 fill=f
  B : ~violins / oom pah hp k / pad=soft dyn=.9>1.05 fill=f rit=.25 hold=2
  A : ~women+~cello-1 / k2 bas mid pah / pad=low dyn=1.05>1.15 fill=f tempo=1.06
  i : - / ce gl far / wind pad=hum dyn=.45>.6 tempo=.75 rit=.3
  B : ~maids / hp gl / pad=hum tempo=.75 dyn=.5>.7 swell=scrape rit=.3 hold=3
  A : ~violins / k2 bas mid hi / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f tempo=1.08
  B : ~women+~violins / k2 bas mid hi / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.4 fill=f tempo=1.08 rit=.5 hold=4
  z : - / ce gl far / wind dyn=.5>.25 tempo=.7''', end='bowed:b4,f#5 glock:b5,d6 maids:f#4 cello:b2', roll=.14)

piece('icehall-29', 'The Palace Footmen Race on Trays', 'the queen sleeps till ten; between six and nine there is a ballroom, forty silver trays, and a very long polished floor',
  film=True, speed=.14, size=8, beat=2, key='E major', lilt=(0, .04), hall=(2., .9), orn=.1, sway=.015, slow=1.4, air=2.5,
  A='b4 e5 g#5 e5 f#5 e5 c#5 b4 | c#5 b4 g#4 b4 e5:2 -:2 | b4 d#5 f#5 d#5 a5 f#5 d#5 b4 | g#5 f#5 e5 d#5 e5:2 -:2 | b4 e5 g#5 e5 f#5 e5 c#5 b4 | c#5 e5 a5 e5 c#5:2 a4:2 | b4 c#5 d#5 f#5 a5 f#5 d#5 b4 | e5:2 g#5:2 e5:2 -:2',
  B='c#5:2 e5 c#5 g#5:2 e5 c#5 | b4:2 d#5 b4 f#5:2 d#5 b4 | a4:2 c#5 a4 e5:2 c#5 a4 | g#4 a4 b4 c#5 b4:4 | c#5:2 e5 c#5 g#5:2 e5 c#5 | b4:2 d#5 b4 f#5:2 d#5 b4 | a4 c#5 e5 a5 g#5 f#5 e5 c#5 | b4:2 d#5:2 f#5:4',
  C='g#4:6 b4:2 | e5:8 | d#5:6 c#5:2 | b4:8 | c#5:6 e5:2 | a4:4 c#5:4 | b4:4 a4:2 f#4:2 | g#4:8',
  E='e4:8 | g#4:8 | a4:8 | g#4:8 | e4:8 | e4:8 | d#4:8 | e4:8',
  i='E5 E5 A B', a='E C#m/E B B/E E A B E', b='C#m B A E C#m B A B', c='E E B E A A B E', z='E A E5 E5',
  oom='arp pizz 36-52 r2 | 0:0 4:1', pah='stab vpizz:62-74 apizz:55-66 | 2:.7 6:.65', gl='arp glock 76-95 r2 | 0:0 2:1 4:2 6:3 | 1:3 3:2 5:1', cs='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', asp='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', bas='arp bspic 28-43 r1 | 0:0 4:1 6:0', hp='arp concert 45-81 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5',
  one='kit sleigh 0:.14 2:.1 4:.14 6:.1 ; block 7:.1', k='kit frame 0:.7 4:.5 ; sticks 2:.25 3:.15 6:.28 7:.18 ; sleigh 0:.18 2:.12 4:.18 6:.12 | frame 0:.7 3:.3 4:.5 ; sticks 2:.25 6:.28 7:.18 ; sleigh 0:.18 2:.12 4:.18 6:.12 ; block 5:.15',
  k2='kit war 0:.95 4:.7 ; tenors 3:.4 7:.5 ; clap 2:.35 6:.4 ; sleigh 0:.22 2:.16 4:.22 6:.16 ; tamb 2:.2 6:.25 | war 0:.95 3:.45 4:.7 ; tenors 5:.45 6:.45 7:.55 ; clap 2:.35 6:.4 ; sleigh 0:.22 2:.16 4:.22 6:.16', f='kit war 0:1 4:.85 6:.95 ; tenors 0:.4 1:.5 2:.5 3:.6 4:.7 5:.8 6:.9 7:1 ; sleigh 0:.25 4:.25 6:.3',
  form='''
  i : - / one gl / dyn=.5>.6
  A : glock+vpizz / one / dyn=.65>.75
  A : clarinet / one oom pah / dyn=.75>.85
  B : xylo+vpizz / k oom / dyn=.85>.95 fill=f
  A : vspic+recorder / k oom pah gl / dyn=.95>1.05 fill=f
  C : ~violins / k2 bas cs / pad=low with=E@~viola-1 dyn=1.05>1.15 fill=f rit=.3 hold=4
  C : ~glass+~maids / hp gl / pad=glass tempo=.65 dyn=.45>.6
  B : bassoon-1 / one oom / dyn=.6>.8
  B : vspic+oboe / k2 bas cs / dyn=1.05>1.15 fill=f tempo=1.05
  A : vspic+recorder+glock / k2 bas cs asp pah / with=C@~cello-1 dyn=1.15>1.2 fill=f tempo=1.1 hold=4
  A+2 : vspic+recorder+xylo / k2 bas cs asp pah / pad=low with=C@~women+~men-1 dyn=1.2>1.35 fill=f tempo=1.18
  z+2 : - / one gl / dyn=.45>.3 tempo=.85''', end='pizz:f#2,c#3 vpizz:a#4,c#5 glock:f#6 sleigh:', roll=.01)
