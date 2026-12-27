"""The shrine garden: plucked zithers, a breathy flute, wood blocks, great skins and one bell; five-note tunes with air between them."""
from studio import piece

piece('shrine-1', 'The Carp Knows Your Name', 'it has known everybody’s name for three hundred years and finds it rude to say so',
  speed=.36, size=8, beat=2, key='D phrygian', hall=(2.4, .95), sway=.08, orn=.0, slow=1.5, air=1.,
  A='a4:3 bb4 a4:4 | g4:2 eb4:2 d4:4 | d4:2 g4:2 a4:4 | bb4:3 a4 g4:4 | d5:3 eb5 d5:2 bb4:2 | a4:4 g4:2 a4:2 | eb4:3 g4 eb4:2 d4:2 | d4:8',
  B='d5:2 eb5:2 g5:4 | eb5:3 d5 bb4:4 | a4:2 bb4:2 d5:4 | g4:8 | g5:3 a5 g5:2 eb5:2 | d5:4 bb4:2 a4:2 | g4:2 bb4:2 a4:4 | d4:8',
  a='Dm Eb Gm Gm Gm Dm Eb Dm', b='Gm Eb Gm Gm Eb Gm Eb/D Dm', i='Dm Eb Gm Dm',
  kt='arp zither 50-79 r4 | 0:0 3:2 4:3 | 0:1 2:2 6:4 | 0:0 1:1 2:2 3:3 4:4 | 4:3 7:2', kt2='arp zither 50-81 r3 | 0:0 1:2 2:3 4:4 5:3 6:2 | 0:1 2:3 3:4 4:5 6:3 7:2', hp='arp harp 43-79 r5 | 0:0 2:2 4:4 | 0:1 4:3 6:5', dr='arp glock 82-99 r5 | - | 6:2 | - | -',
  k='kit block 0:.22 | - | - | slot 6:.2 7:.14', k2='kit frame 0:.45 5:.25 ; block 4:.2 | frame 0:.4 ; slot 6:.25 7:.18',
  form='''
  i : - / kt / wind dyn=.6
  A : ~flute-1 / kt k / 
  A : ~low_rec+flute-1 / kt hp k / bass
  B : ~viola / hp kt2 k2 / bass pad=high
  A : zither / dr k / dyn=.75 drone=cello:d2,a2
  B : ~violins / hp kt2 k2 / bass pad=soft ans=clarinet:55-67
  A : ~cello / kt2 dr k2 / pad=glass bass
  A : ~flute / kt k / dyn=.7''', end='zither', roll=.16)

piece('shrine-2', 'Lantern Seller’s Shortcut', 'over the bridge, behind the tea house, and through somebody’s poem',
  speed=.19, size=8, beat=2, key='A dorian', lilt=(0, .09), hall=(1.4, 1.), orn=.35,
  A='a4 b4 d5 e5 a5:2 e5:2 | g5 e5 d5 b4 d5:4 | a4 b4 d5 e5 g5:2 a5:2 | e5:8 | a5 g5 e5 d5 e5:2 b4:2 | d5 b4 a4 g4 e4:4 | g4 a4 b4 d5 e5 d5 b4 g4 | a4:6 -:2',
  B='e5:3 g5 a5:4 | b5:2 a5 g5 e5:4 | d5:3 e5 g5:4 | e5 d5 b4 d5 a4:4 | e5:3 g5 a5:2 b5:2 | d6:2 b5:2 a5:4 | g5 e5 d5 b4 d5 e5 g5 b4 | a4:6 -:2',
  a='Am G Am Em Am Em G Am', b='Am Em G Am Am G G/Em Am', i='Am G Em Am',
  pz='arp vpizz 57-76 r1 | 0:0 3:1 4:2 6:1 | 0:0 2:1 5:2 6:1', kt='arp zither 45-69 r2 | 0:0 1:2 3:3 4:1 6:2 | 0:0 2:2 3:3 5:2 7:1', kb='arp kalimba 60-81 r2 | 1:1 3:3 5:2 7:4 | 1:2 2:3 5:4 6:2', bs='arp bspic 33-48 r1 | 0:0 4:1 | 0:0 3:0 6:1',
  k='kit block 0:.4 2:.2 3:.3 6:.35 ; tap 4:.35', k2='kit frame 0:.8 3:.4 4:.6 ; block 0:.4 2:.25 3:.3 6:.4 7:.25 ; sticks 2:.3 6:.4 ; shake 1:.2 3:.2 5:.25 7:.2', f='kit rim 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.8 ; frame 0:.9 4:.8',
  form='''
  i : - / kt k / dyn=.65
  A : recorder / kt k / 
  A : recorder+pluck / kt pz k / bass
  B : ~viola+recorder / kt kb k2 / bass pad=soft fill=f
  A : zither / bs k2 / orn=.1
  B : ~clarinet / kb pz k / walk pad=high dyn=.85
  A : pluck>flute>ocarina>vpizz / k bs / orn=.15
  A+2 : fiddle / kt pz k2 / bass=bass:0,4 pad=soft
  B+2 : fiddle+tin / kt kb bs k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A+2 : recorder+fiddle / kt pz kb k2 / bass=bass:0,4 pad=low
  A : recorder / kt k / dyn=.7''', end='zither', roll=.03)

piece('shrine-3', 'Great Drum, Small Priest', 'he can only reach it by jumping, so the rhythm is his',
  speed=.17, size=12, beat=3, key='E minor', cut=2, hall=(2., .95), orn=.1,
  A='e4:3 g4:3 a4:2 b4 d5:3 | b4:6 a4:3 g4:3 | a4:3 b4:3 d5:2 e5 g5:3 | e5:9 -:3 | g5:3 e5:3 d5:2 e5 b4:3 | a4:6 b4:3 d5:3 | e5:2 d5 b4:3 a4:2 g4 a4:3 | e4:9 -:3',
  B='b4:6 e5:6 | d5:3 b4:3 a4:6 | g4:6 b4:3 d5:3 | a4:12 | b4:6 g5:6 | e5:3 d5:3 b4:6 | a4:3 g4:3 a4:3 d5:3 | b4:12',
  a='Em G D Em C D G/D Em', b='Em G/D G D Em C D Em', i='Em D Em D',
  lo='arp cspic 40-55 r1 | 0:0 3:0 6:1 8:0 9:0 | 0:0 2:0 3:1 6:0 9:1', br='stab horn:52-64 bone:43-55 | 0:.7 8:.4 | - | 3:.5 6:.7 | -', kt='arp zither 52-81 r2 | 0:0 1:1 2:2 3:3 5:4 6:5 8:4 9:3 11:2', mb='arp marimba 52-71 r1 | 0:0 2:1 3:2 5:1 6:3 8:2 9:1 11:0', bl='arp chime 64-79 r6 | 0:1 | - | - | -',
  k='kit giant 0:.6 | - | giant 0:.6 8:.35 9:.5 | tap 6:.3 8:.3 9:.45 11:.3', k2='kit giant 0:.75 3:.4 6:.6 8:.35 9:.5 ; rim 1:.25 2:.3 4:.25 5:.3 7:.25 10:.3 11:.4 | giant 0:.75 2:.35 3:.5 6:.6 9:.6 11:.4 ; rim 1:.3 4:.3 5:.35 7:.3 8:.35 10:.35', k3='kit giant 0:.9 3:.5 6:.7 8:.45 9:.6 ; mallet 0:.4 6:.3 ; rim 1:.3 2:.35 3:.4 4:.3 5:.35 7:.3 10:.35 11:.45 ; slot 2:.3 5:.3 9:.35 ; tamb 6:.45', f='kit giant 0:.5 2:.5 3:.6 5:.6 6:.7 8:.7 9:.8 10:.6 11:.8 ; rim 0:.5 3:.5 6:.6 9:.7',
  form='''
  i : - / k bl / dyn=.7
  A : ~low_rec / k / drone=cello:e2,b2
  A : horn-1 / lo k2 / bass=bass:0,6
  B : ~cello+low_rec / kt k2 / bass=bass:0,6 pad=high dyn=.85
  A : ~flute / kt mb k / pad=soft dyn=.8 fill=f
  A : violins / lo br k3 / bass=bass:0,6
  B : ~violins+horn-1 / kt lo k2 / bass=bass:0,6 pad=low ans=bassoon:47-60
  A : zither>marimba / k2 / drone=cello:e2,b2 dyn=.8 fill=f
  A+3 : violins+trumpet-1 / lo br kt k3 / bass=bass:0,6 pad=low
  A : ~low_rec / k bl / drone=cello:e2,b2 dyn=.7''', end='zither', roll=.1)

piece('shrine-4', 'Petals on a Wet Stone', 'they stay exactly where they fell, which is more than most of us can say',
  speed=.42, size=6, beat=2, key='F# minor', hall=(2.7, .9), sway=.1, orn=.1, slow=1.6, air=1.,
  A='c#5:4 a4:2 | g#4:3 f#4 c#4:2 | f#4:2 g#4:2 a4:2 | c#5:6 | d5:4 c#5:2 | a4:3 g#4 f#4:2 | g#4:2 a4:2 c#4:2 | f#4:6',
  B='f#5:4 c#5:2 | d5:3 c#5 a4:2 | g#4:2 c#5:2 f#5:2 | g#5:6 | a5:4 g#5:2 | f#5:3 c#5 d5:2 | c#5:2 a4:2 g#4:2 | c#5:6',
  a='F#m C#m F#m F#m Bm F#m C#m F#m', b='F#m Bm C#m C#m D Bm F#m/C#m F#m', i='F#m D Bm C#m',
  pn='arp piano 42-76 r5 | 0:0 2:2 3:3 5:5 | 0:0 1:2 4:4', hp='arp concert 42-85 r6 | 0:0 1:2 2:4 3:6 | 0:1 3:4 5:6', dr='arp psaltery 73-90 r5 | - | 2:1 3:3 | - | 5:2', gl='arp bowed 66-81 r7 | 0:1 | -', kt='arp zither 54-81 r4 | 0:0 2:2 5:4 | 1:3 4:5',
  k='kit slot 0:.15 | - | - | -', k2='kit mallet 0:.3 ; triangle 4:.12 | frame 0:.25',
  form='''
  i : - / pn dr / dyn=.55
  A : piano / kt / 
  A : ~flute-1 / pn dr k / bass
  B : ~cello / hp kt k / pad=high
  A : ~oboe-1 / pn gl / pad=soft bass
  B : ~violins / hp k2 / pad=low bass ans=clarinet:54-66 swell
  A : zither / gl dr / dyn=.7
  A : ~viola+low_rec / hp pn k2 / bass pad=soft''', end='piano', roll=.2)

piece('shrine-5', 'A Fox in the Offerings', 'two rice cakes gone, one coin left, very neat paw prints',
  speed=.198, size=7, beat=2, key='B minor', hall=(1.3, 1.), orn=.3,
  A='b4 d5 e5 f#5:2 e5 d5 | e5 b4 a4 b4:4 | b4 d5 e5 f#5:2 a5 b5 | f#5:3 e5:4 | a5 f#5 e5 f#5:2 e5 d5 | b4 a4 f#4 a4:4 | d5 e5 d5 b4:2 a4 f#4 | b4:7',
  B='f#5:3 b5:2 a5 f#5 | a5 f#5 e5 d5:4 | e5:3 a5:2 f#5 e5 | f#5:7 | b5:3 d6:2 b5 a5 | f#5 a5 f#5 e5:4 | d5 e5 f#5 e5:2 d5 a4 | b4:7',
  a='Bm A Bm D/A D A G/A Bm', b='Bm D A Bm G D G/A Bm', i='Bm A G A',
  ps='arp aspic 54-69 r1 | 0:0 3:1 5:2 | 0:0 2:1 3:2 6:1', kt='arp zither 47-73 r2 | 0:0 1:1 2:2 3:3 5:4 6:2', bn='arp gstac 38-54 r1 | 0:0 3:1 5:0 | 0:0 3:0 6:1', xy='arp xylo 74-93 r1 | - | 5:2 6:3 | - | 3:3 4:2 5:1', kb='arp kalimba 57-78 r2 | 0:0 1:2 3:3 4:2 6:4',
  k='kit tap 0:.45 3:.4 5:.35 ; slot 1:.2 4:.25', k2='kit frame 0:.8 3:.55 5:.45 ; block 1:.25 2:.3 4:.3 6:.35 ; shake 0:.35 1:.2 2:.2 3:.35 4:.2 5:.35 6:.2', f='kit block 0:.4 1:.5 2:.6 3:.7 5:.6 ; tap 4:.6 5:.6 6:.8 ; frame 0:.8 3:.8',
  form='''
  i : - / bn k / dyn=.6
  A : ocarina / bn k / 
  A : ocarina / bn kt k / bass=bass:0,3 fill=f
  B : fiddle / kt ps k2 / bass=bass:0,3 pad=soft
  A : pluck>ocarina>gstac>piccolo / k / orn=0 drone=cello:b1,f#2
  A : clarinet / kb xy k2 / bass=bass:0,3
  B : ~horn / kb ps k2 / bass=bass:0,3 pad=high dyn=.85
  A : recorder+pluck / bn kt xy k2 / walk fill=f
  B+3 : fiddle+recorder / kt ps bn k2 / bass=bass:0,3 pad=low
  A+3 : fiddle+tin / kt kb bn k2 / bass=bass:0,3 pad=low ans=cello:47-59
  A : ocarina / bn k / dyn=.65''', end='kalimba', roll=.03)

piece('shrine-6', 'The Bell Is Rung Once', 'and the rest of the piece is people listening to it',
  speed=.45, size=8, beat=4, key='G lydian', hall=(3., .9), sway=.1, orn=0., slow=1.6, air=1.,
  A='d5:6 e5:2 | b4:8 | a4:6 b4:2 | f#4:8 | g4:4 b4:4 | e5:6 d5:2 | c#5:4 a4:4 | b4:8',
  B='f#5:4 g5:4 | d5:6 b4:2 | e5:4 f#5:4 | c#5:8 | b4:4 d5:4 | a4:8',
  a='G Em D Bm G Em A G', b='Bm/G G Em/D A G D', i='G D A G',
  bl='arp chime 62-74 r9 | 0:0 | - | - | -', wv='arp concert 43-83 r7 | 0:0 1:1 2:2 3:3 4:4 6:6 | 1:1 3:3 5:5', gl='arp glass 74-90 r7 | 2:1 | - | 5:2 | -', kt='arp zither 50-78 r5 | 0:0 3:2 7:3 | - | 2:1 4:3 | -', vb='arp vibes 55-79 r6 | 0:1 4:3 | 2:2 6:4',
  k='kit gong 0:.22 | - | - | - | - | - | - | -', k2='kit mallet 0:.35 | - | mallet 0:.25 4:.2 | -',
  form='''
  i : - / bl k / wind dyn=.55
  A : ~viola / bl kt / 
  A : ~flute-1 / bl wv / pad=glass
  B : ~cello / vb kt k2 / pad=high
  A : ~horn-1 / wv gl k2 / pad=soft bass
  B : ~violins / wv vb k2 / pad=low bass ans=clarinet:54-66 swell
  A : ~low_rec+viola / bl vb gl / pad=organ dyn=.75''', end='chime', roll=.2)

piece('shrine-7', 'The Paper Wall Has Opinions', 'it repeats what it hears, later, and slightly wrong',
  speed=.2, size=8, beat=2, key='D dorian', lilt=(0, .07), hall=(1.4, 1.), orn=.1,
  A='d5 f5 g5 a5 g5:2 d5:2 | c5 d5 f5 d5 c5:4 | a4 c5 d5 f5 g5:2 f5:2 | d5:8 | a5 c6 a5 g5 f5:2 g5:2 | d5 f5 g5 f5 d5:4 | c5 a4 g4 a4 c5 d5 f5 c5 | d5:8',
  R='-:4 d5 f5 g5 a5 | g5:2 d5:2 c5 d5 f5 d5 | c5:4 a4 c5 d5 f5 | g5:2 f5:2 d5:4 | -:4 a5 c6 a5 g5 | f5:2 g5:2 d5 f5 g5 f5 | d5:4 c5 a4 g4 a4 | c5 d5 f5 c5 d5:4',
  B='f5:3 g5 a5:4 | c6:3 a5 g5:4 | f5:2 g5:2 d5:2 f5:2 | c5:8 | bb5:3 a5 g5:4 | f5:3 d5 c5:4 | d5 f5 g5 a5 g5 f5 d5 c5 | d5:8',
  a='Dm F F G Dm Dm F Dm', b='Dm F Gm/Dm F Gm F Gm/C Dm', i='Dm C F Dm',
  kt='arp zither 50-74 r2 | 0:0 2:1 3:2 5:3 6:1 | 0:0 1:1 4:2 6:3', tb='arp slit 60-61 r1 | 0:0 3:0', mb='arp marimba 50-69 r1 | 0:0 3:2 6:1 | 0:0 2:1 5:3', gl='arp glock 86-98 r4 | - | - | - | 6:2',
  k='kit slot 0:.25 3:.15 6:.2 ; tap 4:.2', k2='kit frame 0:.7 3:.35 6:.4 ; slot 0:.25 2:.15 4:.2 7:.2 ; block 2:.2 5:.25 ; shake 0:.2 2:.2 4:.2 6:.2',
  form='''
  i : - / kt k / dyn=.6
  A : flute / kt k / 
  A : flute / kt k / with=R@low_rec
  B : ~viola / kt mb k2 / bass pad=soft
  A : zither / gl k / with=R@psaltery-1 dyn=.85
  A : clarinet / mb kt k2 / with=R@~oboe-1 bass
  B : ~violins / kt mb k2 / bass pad=low ans=horn:53-65
  A : ocarina / k gl / with=R@pluck-1 drone=cello:d2,a2
  A+2 : violins / kt mb k2 / with=R@flute bass pad=soft
  A+2 : fiddle / kt mb k2 / with=R@clarinet bass pad=low
  A : flute / kt k / with=R@low_rec dyn=.7''', end='zither', roll=.06)

piece('shrine-8', 'Rice Wine for the Thunder', 'he comes every summer, breaks one roof tile, and leaves in a good mood',
  speed=.158, size=8, beat=2, key='B dorian', lilt=(0, .03), hall=(1.7, .95), orn=.25,
  A='f#5 e5 d5 b4 d5:2 e5:2 | f#5:2 a5 f#5 e5:4 | d5 e5 f#5 a5 b5:2 a5:2 | f#5:6 -:2 | b5 a5 f#5 a5 b5:2 d6:2 | a5:2 f#5 e5 d5:4 | e5 f#5 e5 d5 b4 a4 b4 d5 | b4:6 -:2',
  B='b4:2 d5:2 e5:2 f#5:2 | a5:4 f#5:4 | e5:2 d5:2 e5:2 a5:2 | f#5:8 | g#5:2 b5:2 a5:2 f#5:2 | e5:4 a4:4 | b4 d5 e5 f#5 e5 d5 b4 a4 | b4:8',
  a='Bm D/A Bm D Bm D A Bm', b='Bm D A Bm E A G/A Bm', i='Bm A E Bm',
  tk='arp cspic 35-52 r1 | 0:0 2:0 3:1 6:0 | 0:0 1:0 3:0 4:1 6:0 7:2', kt='arp zither 59-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', fl='arp piccolo 78-93 r1 | - | - | - | 5:1 6:2 7:3', br='stab horn:54-66 bone:47-59 | - | 4:.6 6:.6', pz='arp vpizz 59-78 r1 | 2:1 5:2 6:3 | 1:1 3:2 6:3',
  k='kit giant 0:.65 3:.4 6:.45 ; rim 2:.25 4:.3 5:.2 7:.3', k2='kit giant 0:.8 3:.5 4:.35 6:.55 ; rope 0:.4 1:.2 2:.4 3:.25 4:.45 5:.25 6:.4 7:.35 ; tamb 2:.3 6:.4 ; slot 4:.3', f='kit giant 0:.6 2:.6 3:.6 4:.7 5:.5 6:.8 7:.7 ; rope 0:.4 1:.5 2:.5 3:.6 4:.6 5:.7 6:.8 7:.8 ; gong 0:.12',
  form='''
  i : - / k tk / dyn=.7
  A : tin / k tk / drone=cello:b1,f#2 
  A : tin+recorder-1 / tk k / drone=cello:b1,f#2 fill=f
  B : fiddle+viola-1 / kt k2 / bass=bass:0,4
  A : zither+pluck / k / bass=bass:0,3,6
  A : fiddle / tk pz k2 / bass=bass:0,4 fill=f
  B : ~horn / kt pz k / bass=bass:0,4 pad=high dyn=.85
  A : xylo>gstac>recorder>ostac / k / orn=0 drone=cello:b1,f#2 fill=f
  A : violins+tin / tk kt br k2 / bass=bass:0,4 pad=low
  B+2 : violins+trumpet-1 / tk kt pz k2 / bass=bass:0,4 pad=low fill=f
  A+2 : violins+fiddle+piccolo-1 / tk kt br fl k2 / bass=bass:0,4 pad=brass
  A : tin / k tk / drone=cello:b1,f#2 dyn=.75''', end='zither', roll=.03)

piece('shrine-9', 'What the Gardener Left Out', 'one stone, one branch, most of the sky',
  speed=.5, size=6, beat=2, key='E minor', hall=(3., .85), sway=.12, orn=.1, slow=1.6, air=1.,
  A='b4:4 -:2 | a4:2 g4:2 e4:2 | d4:4 -:2 | e4:6 | g4:4 a4:2 | b4:2 d5:4 | a4:4 g4:2 | b4:6',
  B='e5:4 -:2 | d5:2 b4:4 | a4:2 b4:2 d5:2 | e5:6 | g5:4 e5:2 | d5:4 b4:2 | a4:2 g4:2 d4:2 | e4:6',
  a='Em Am G Em C G D Em', b='Em G D Em C G G Em', i='Em D C Em',
  kt='arp zither 52-83 r6 | 2:1 3:2 4:4 | - | 4:3 5:5 | 0:0 1:2 2:4', kl='arp concert 40-76 r7 | 0:0 | 0:0 3:3 | 0:1 | 0:0 2:2 4:4', gl='arp glass 76-88 r8 | 0:1 | - | - | -',
  k='kit block 4:.13 5:.08 | - | - | -', k2='kit mallet 0:.25 | block 4:.12 | - | gong 0:.1',
  form='''
  i : - / kt kl / dyn=.8 wind
  A : ~low_rec / kt kl k / dyn=.8
  A : ~low_rec / kt kl k / pad=glass dyn=.85
  B : ~viola / kl gl k2 / pad=glass
  A : zither / kl k / pad=soft dyn=.75
  B : ~flute-1+cello-1 / kt kl k2 / pad=soft bass
  A : ~low_rec / kt kl / dyn=.6 wind''', end='zither', roll=.25)

piece('shrine-10', 'Procession of the Umbrella Ghosts', 'one leg each, one eye each, all of them polite about the puddles',
  speed=.235, size=8, beat=2, key='G phrygian', lilt=(0, .22), hall=(1.6, .95), orn=.2,
  A='g4:2 ab4 c5 d5:2 c5:2 | eb5 d5 c5 ab4 g4:4 | c5:2 d5 eb5 g5:2 eb5:2 | d5:6 -:2 | ab5:2 g5 eb5 d5:2 c5:2 | eb5 d5 c5 ab4 c5:4 | g4 ab4 c5 d5 c5 ab4 g4 f4 | g4:6 -:2',
  B='c5:3 d5 eb5:4 | g5:3 eb5 d5:4 | ab5:3 g5 eb5:2 c5:2 | d5:8 | f5:3 eb5 c5:4 | ab4:3 c5 eb5:4 | d5:2 c5:2 ab4:2 f4:2 | g4:8',
  a='Gm Cm Cm Gm Ab Ab Fm Gm', b='Cm Eb Ab Gm Fm Ab Fm Gm', i='Gm Ab Fm Gm',
  bn='arp gstac 31-50 r1 | 0:0 4:1 | 0:0 3:1 4:2', kt='arp zither 55-77 r2 | 2:1 3:2 6:3 | 2:3 5:2 6:1', wd='arp clarinet 53-68 r1 | 2:1 6:2 7:1 | 2:2 5:1 6:2', ch='arp glock 84-97 r3 | - | - | - | 4:1 5:2 6:3',
  k='kit slot 0:.25 4:.25 ; block 2:.2 6:.25 7:.13', k2='kit frame 0:.65 4:.5 ; slot 0:.25 4:.25 ; sticks 2:.3 6:.35 7:.2 ; shake 1:.15 3:.15 5:.15 7:.2 ; triangle 2:.12',
  form='''
  i : - / bn k / dyn=.6
  A : bassoon / bn k / 
  A : clarinet-1+zither / bn k / bass
  B : ~oboe / kt bn k2 / bass pad=soft
  A : tuba+vpizz / k ch / dyn=.85 orn=.05
  A : recorder / bn wd kt k2 / bass
  B : ~violins / kt wd k2 / bass pad=low ans=bassoon:48-60
  A : pluck>ocarina>pizz>flute / k bn / orn=.1 dyn=.85
  A+2 : fiddle+clarinet-1 / bn kt wd k2 / bass=bass:0,4 pad=soft
  B+2 : violins+recorder / kt wd k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A : bassoon / bn ch k / dyn=.65''', end='zither', roll=.05)

piece('shrine-11', 'Moon in the Water Bucket', 'she carries it home very carefully, every night, and every night it is gone',
  speed=.3, size=6, beat=3, key='A minor', hall=(2.4, .95), sway=.07, orn=.2, slow=1.5, air=1.,
  A='e5:2 d5 c5:2 a4 | b4:3 e4:3 | a4:2 b4 c5:2 e5 | d5:6 | f5:2 e5 c5:2 a4 | b4:2 c5 e5:3 | d5:2 b4 g#4:2 b4 | a4:6',
  B='a5:3 e5:3 | f5:2 e5 c5:3 | d5:3 a4:3 | b4:6 | c5:3 e5:3 | a5:2 g5 e5:3 | f5:2 e5 b4:3 | c5:6',
  a='Am Em Am G F Em E Am', b='Am F Dm E Am C Dm/E Am', i='Am F G Em',
  hp='arp harp 45-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 1:2 2:3 3:5 4:4 5:2', kt='arp zither 57-81 r4 | 0:1 3:2 | 0:2 2:3 4:4', dr='arp psaltery 76-93 r4 | - | 3:1 | - | 1:2 4:3', vb='arp vibes 57-77 r5 | 0:0 3:2',
  k='kit triangle 3:.1 | -', k2='kit frame 0:.35 3:.2 ; shake 0:.12 3:.12 ; block 4:.1',
  form='''
  i : - / hp / dyn=.55
  A : ~flute-1 / hp k / 
  A : ~flute-1+viola-1 / hp dr k / bass
  B : ~cello / kt vb k / bass pad=high
  A : zither / dr / bass dyn=.75
  B : ~violins / hp kt k2 / bass pad=low ans=clarinet:52-64
  A : ~oboe / hp vb k2 / bass pad=soft with=B@~cello-1
  A+3 : ~violins+flute-1 / hp kt dr k2 / bass pad=low swell
  A : ~flute-1 / hp / dyn=.65''', end='harp', roll=.16)

piece('shrine-12', 'The Gate Is Red Because It Is Pleased', 'four coats of paint, one festival, no complaints',
  speed=.17, size=8, beat=2, key='G major', lilt=(0, .12), hall=(1.4, 1.), orn=.35,
  A='g4 a4 b4 d5 e5:2 d5:2 | b4 d5 e5 d5 b4:4 | a4 b4 d5 e5 g5:2 e5:2 | d5:6 -:2 | g5 e5 d5 e5 g5:2 a5:2 | b5 a5 g5 e5 d5:4 | e5 d5 b4 a4 b4 d5 a4 b4 | g4:6 -:2',
  B='b5:2 a5 g5 a5:2 e5:2 | g5:2 e5 d5 e5:4 | d5:2 e5 g5 a5:2 b5:2 | a5:8 | b5:2 d6 b5 a5:2 g5:2 | e5:2 g5 a5 g5:4 | e5 g5 e5 d5 b4 d5 e5 a4 | g4:6 -:2',
  a='G Em D G C G Em/D G', b='G Em G D G C Em/D G', i='G C D G',
  l='hand lute | 0b 2s 4f 6s 7s.4', kt='arp zither 55-76 r2 | 0:0 1:1 2:2 3:3 5:4 6:2', mb='arp marimba 55-74 r1 | 0:0 3:1 4:2 7:3 | 0:0 2:1 5:2 6:3', pz='arp pizz 43-59 r1 | 0:0 4:1 | 0:0 3:1 6:2', gl='arp xylo 79-96 r1 | - | - | - | 4:1 5:2 6:3 7:4',
  k='kit block 0:.3 2:.2 3:.25 6:.3 ; tap 4:.35 7:.2', k2='kit frame 0:.8 3:.4 4:.55 ; tap 2:.35 6:.4 7:.25 ; block 0:.3 3:.25 6:.3 ; tamb 2:.25 6:.35 ; shake 1:.15 3:.15 5:.15 7:.2', f='kit tap 0:.4 1:.4 2:.5 3:.6 4:.5 5:.6 6:.8 ; giant 0:.6 4:.6 6:.6 ; block 7:.5',
  form='''
  i : - / kt k / dyn=.65
  A : recorder / kt k / 
  A : recorder+fiddle-1 / kt pz k / bass=bass:0,4 fill=f
  B : fiddle / l mb k2 / bass=bass:0,4
  A : zither+pluck / mb k / bass=bass:0,4 orn=.1
  B : tin+clarinet-1 / l kt k2 / walk fill=f
  A : ocarina>vpizz>flute>gstac / k pz / orn=.1
  A : clarinet / l mb gl k2 / bass=bass:0,4 pad=soft
  B+2 : fiddle+recorder / l kt mb k2 / walk pad=soft fill=f
  A+2 : fiddle+tin / l kt gl k2 / bass=bass:0,4 pad=low
  B+2 : violins+tin+recorder / l kt mb pz k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A : recorder / kt k / dyn=.75''', end='zither', roll=.03)

piece('shrine-13', 'Umbrella Repair, While You Wait, in the Rain', 'he has never understood the look people give him',
  speed=.215, size=8, beat=2, key='F# minor', lilt=(0, .15), hall=(1.4, 1.), orn=.25,
  A='c#5 e5 f#5 e5 c#5:2 b4:2 | a4 b4 c#5 e5 b4:4 | c#5 e5 f#5 a5 b5:2 a5:2 | f#5:6 -:2 | a5 f#5 e5 c#5 e5:2 f#5:2 | e5 c#5 b4 a4 b4:4 | a4 b4 c#5 e5 c#5 b4 a4 g#4 | f#4:6 -:2',
  B='f#5:2 a5 b5 c#6:2 a5:2 | b5 a5 f#5 e5 f#5:4 | e5:2 f#5 a5 b5:2 e5:2 | c#5:6 -:2 | d5:2 f#5 a5 f#5:2 d5:2 | c#5:2 e5 a5 e5:4 | b4 c#5 e5 f#5 e5 c#5 b4 g#4 | c#5:8',
  a='F#m A/E F#m F#m D A/E A/E F#m', b='F#m Bm E/A F#m D A E C#m', i='F#m A E F#m',
  dr='arp kalimba 61-83 r2 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1 | 1:1 2:3 4:2 6:4', kt='arp zither 49-71 r2 | 0:0 3:1 4:2 | 0:0 2:1 5:2', pz='arp pizz 42-57 r1 | 0:0 4:1 | 0:0 4:1 6:2', xy='arp xylo 73-91 r1 | - | - | 5:2 6:1 7:3 | -',
  k='kit block 0:.22 3:.17 6:.2 ; tap 2:.13 4:.17', k2='kit frame 0:.55 4:.4 ; block 0:.22 2:.15 3:.2 6:.25 7:.13 ; shake 0:.2 1:.12 2:.18 3:.12 4:.2 5:.12 6:.2 7:.13 ; sticks 2:.2 6:.25',
  form='''
  i : - / dr k / dyn=.6
  A : recorder / dr k / 
  A : ocarina+recorder / kt pz k / 
  B : ~clarinet / dr kt k2 / bass=bass:0,4 pad=soft
  A : zither / dr pz k / orn=.1
  B : ~viola / kt pz k2 / bass=bass:0,4 pad=high
  A : bassoon>piccolo-1>pluck>flute / k pz / orn=.1
  A+2 : flute+clarinet-1 / dr kt xy k2 / bass=bass:0,4
  B+2 : ~violins+flute / dr kt k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A : recorder / dr k / dyn=.7''', end='kalimba', roll=.05)

piece('shrine-14', 'Three Hundred Steps Before Breakfast', 'the first hundred are piety; the rest is knees',
  speed=.19, size=9, beat=3, key='G dorian', cut=3, hall=(1.7, .95), orn=.15,
  A='g4:2 bb4 c5:2 d5 c5:3 | bb4:2 g4 f4:2 g4 d4:3 | g4:2 bb4 c5:2 d5 f5:3 | d5:6 -:3 | g5:2 f5 d5:2 c5 d5:3 | f5:2 d5 c5:2 bb4 c5:3 | bb4:2 c5 bb4:2 g4 f4:3 | g4:6 -:3',
  B='d5:3 f5:3 g5:3 | bb5:3 g5:3 f5:3 | e5:3 g5:3 c5:3 | d5:9 | c5:3 eb5:3 g5:3 | f5:3 d5:3 bb4:3 | c5:3 a4:3 f4:3 | g4:9',
  a='Gm/Bb/F Gm/Bb/Dm Gm/C/F Gm Gm F/Bb/F Gm/Gm/F Gm', b='Gm Gm C Gm Cm Bb F Gm', i='Gm F C Gm',
  st='arp gstac 43-60 r1 | 0:0 3:1 6:2 | 0:0 3:1 6:0 8:1', kt='arp zither 55-81 r2 | 0:0 1:1 2:2 3:3 5:4 6:3 8:2 | 0:4 2:3 3:2 5:1 6:0', hp='arp harp 43-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', bl='arp chime 65-79 r6 | 0:1 | - | - | -',
  k='kit slot 0:.25 3:.2 6:.22 8:.12 ; frame 0:.4', k2='kit giant 0:.5 6:.3 ; frame 0:.4 3:.35 5:.18 6:.35 8:.25 ; slot 0:.2 3:.2 6:.2 ; shake 2:.12 5:.12 8:.15',
  form='''
  i : - / st k / dyn=.6
  A : low_rec+pizz / st k / 
  A : recorder / st kt k / 
  B : ~cello / hp k2 / bass=bass:0,6 pad=soft
  A : oboe / st kt k / bass=bass:0,6
  B : ~flute-1 / hp bl k / bass=bass:0,6 pad=pipes
  A : zither>clarinet>vpizz>low_rec / st k / orn=.05
  A+2 : ~viola+recorder / st kt k2 / bass=bass:0,6
  B+2 : ~violins+horn-1 / hp kt k2 / bass=bass:0,6 pad=low ans=flute:72-84
  A+2 : violins+recorder / st hp bl k2 / bass=bass:0,6 pad=low
  A : low_rec+pizz / st k / dyn=.7''', end='zither', roll=.08)

piece('shrine-15', 'A Heron Reads the Pond', 'one line, very slowly, with his finger under it',
  speed=.44, size=6, beat=2, key='C minor', hall=(2.8, .9), sway=.09, orn=.1, slow=1.6, air=1.,
  A='g4:4 ab4:2 | c5:4 g4:2 | eb4:3 f4 g4:2 | c4:6 | c5:4 d5:2 | eb5:4 c5:2 | ab4:3 g4 f4:2 | g4:6',
  B='eb5:4 f5:2 | g5:4 eb5:2 | d5:3 c5 ab4:2 | g4:6 | ab4:4 c5:2 | f5:4 eb5:2 | d5:3 g4 b4:2 | c5:6',
  a='Cm Cm Cm Cm Fm Cm Fm Cm', b='Cm Eb Ab Cm Fm Fm G Cm', i='Cm Ab Fm G',
  kt='arp zither 48-79 r5 | 0:0 3:2 | 1:1 2:2 4:3', hp='arp concert 36-75 r6 | 0:0 2:2 3:3 | 0:0 4:3', vb='arp vibes 60-80 r6 | - | 2:1 | - | 4:2', gl='arp glass 72-86 r8 | 0:2 | - | - | -',
  k='kit shack 0:.1 | slot 4:.1 | - | -', k2='kit mallet 0:.25 ; shack 3:.1',
  form='''
  i : - / kt gl / dyn=.5
  A : ~low_rec / kt k / 
  A : ~cello / hp kt k / 
  B : ~flute-1 / hp vb k / bass pad=glass
  A : ~viola / kt gl k / bass pad=dark dyn=.85
  B : ~violins / hp kt k2 / bass pad=low ans=bassoon:46-58
  A : ~oboe+low_rec / hp vb k2 / bass pad=soft
  A : ~low_rec / kt / dyn=.6''', end='zither', roll=.2)

piece('shrine-16', 'Festival of Slightly Burnt Dumplings', 'forty years of the same joke, and still a queue around the corner',
  speed=.155, size=8, beat=2, key='A mixo', lilt=(0, .09), hall=(1.3, 1.), orn=.3,
  A='e5 a5 g5 e5 d5:2 e5:2 | d5 b4 a4 b4 d5:4 | e5 a5 g5 a5 b5:2 g5:2 | a5:6 -:2 | b5 a5 g5 e5 g5:2 a5:2 | e5 d5 b4 d5 e5:4 | d5 e5 g5 e5 d5 b4 g4 b4 | a4:4 a4:4',
  B='a4:2 c#5 e5 a5:2 e5:2 | f#5 a5 f#5 d5 f#5:4 | g4:2 b4 d5 g5:2 d5:2 | e5 g5 e5 c#5 e5:4 | a4:2 c#5 e5 a5:2 b5:2 | a5 f#5 d5 f#5 a5:4 | g5 f#5 e5 d5 b4 d5 g5 b5 | a5:4 a4:4',
  a='A G A/G A G/A Em G A', b='A D G A A D G A', i='A G D A',
  l='hand lute | 0b 2s 4f 6s 7s.5', kt='arp zither 57-78 r1.5 | 0:0 1:1 2:2 3:3 5:4 6:2 7:3', bs='arp gstac 45-59 r1 | 0:0 3:1 4:0 6:2', wh='arp piccolo 78-93 r1 | - | - | - | 4:2 5:3 6:4 7:3', mb='arp marimba 57-78 r1 | 1:1 3:2 5:3 7:1',
  k='kit tap 0:.45 2:.2 3:.25 4:.4 6:.3 7:.25 ; block 2:.2 6:.25', k2='kit giant 0:.6 4:.4 ; tap 0:.4 1:.2 2:.35 3:.3 4:.4 5:.2 6:.4 7:.35 ; clap 2:.3 6:.4 ; block 0:.25 3:.2 6:.25 ; tamb 4:.25', f='kit tap 0:.5 1:.5 2:.6 3:.5 4:.7 5:.7 6:.9 ; giant 0:.7 4:.7 6:.8 ; clap 6:.5',
  form='''
  i : - / bs k / dyn=.7
  A : tin / bs k / drone=cello:a2,e3
  A : tin+fiddle-1 / l bs k / fill=f
  B : fiddle / l mb k2 / bass=bass:0,4
  A : zither+pluck / kt k / drone=cello:a2,e3
  B : recorder+clarinet-1 / l kt k2 / walk fill=f
  A : xylo>ocarina>kstac>flute / k bs / orn=.05
  A : fiddle+tin / l bs wh k2 / bass=bass:0,4
  B : trumpet-1 / l mb k2 / bass=bass:0,4 pad=soft fill=f
  A+3 : fiddle+recorder / l kt bs k2 / bass=bass:0,4
  B+3 : violins+tin / l kt mb k2 / walk pad=low ans=horn:52-64 fill=f
  A+3 : fiddle+tin+clarinet-1 / l kt bs wh k2 / bass=bass:0,4 pad=low
  A : tin / bs k / drone=cello:a2,e3 dyn=.75''', end='lute', roll=.02)

piece('shrine-17', 'The Fan Closes', 'and the whole room leans in to see what was behind it',
  speed=.268, size=6, beat=2, key='E phrygian', hall=(1.9, .95), sway=.04, orn=.2,
  A='b4:2 c5 b4 a4:2 | b4:2 e5:2 d5:2 | c5:2 b4 a4 f4:2 | e4:6 | a4:2 b4 c5 e5:2 | d5:2 c5:2 a4:2 | b4:2 a4 f4 a4:2 | b4:6',
  B='e5:3 f5 e5:2 | c5:3 b4 a4:2 | b4:3 c5 e5:2 | f5:6 | e5:3 f5 a5:2 | g5:3 e5 d5:2 | c5:2 b4 a4 f4:2 | e4:6',
  a='Em Em F Em Am Am/F/F F Em', b='Em Am Em F Am Em F Em', i='Em F Dm Em',
  kt='arp zither 52-79 r3 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:3 5:1', hp='arp harp 40-76 r5 | 0:0 1:2 2:3 | 0:0 3:3', pz='arp apizz 52-69 r1 | 0:0 4:1 | 2:1 4:2', gl='arp glock 83-98 r4 | - | - | 4:1 | -', fl='arp psaltery 64-86 r3 | - | - | - | 1:4 2:3 3:2 4:1 5:0',
  k='kit block 0:.15 4:.12 | tap 2:.12', k2='kit frame 0:.4 4:.25 ; block 0:.15 3:.12 ; sticks 2:.15 5:.13 ; triangle 4:.07',
  form='''
  i : - / kt k / dyn=.6
  A : flute-1 / kt k / 
  A : ~viola / kt pz fl k / bass
  B : ~oboe / hp k2 / bass pad=soft
  A : zither / pz gl k / orn=.15 dyn=.85
  B : ~cello / hp kt k / bass pad=glass
  A : ~clarinet / kt fl pz k2 / bass pad=soft
  B : ~violins / hp kt k2 / bass pad=low ans=bassoon:48-60
  A : ~violins+flute-1 / hp kt fl k2 / bass pad=low
  A : flute-1 / kt k / dyn=.65''', end='zither', roll=.1)

piece('shrine-18', 'Fireflies in the Tea House', 'the lamp was put out so as not to interrupt them',
  speed=.26, size=7, beat=2, key='D major', hall=(2.4, .95), sway=.05, orn=.05, air=1.,
  A='f#5:2 a5:2 b5:3 | a5:2 f#5:2 e5:3 | d5:2 e5:2 f#5:3 | b4:7 | d5:2 f#5:2 a5:3 | b5:2 a5:2 f#5:3 | e5:2 f#5:2 e5 d5 b4 | d5:7',
  B='b4:4 d5:3 | e5:4 f#5:3 | a5:4 f#5:3 | e5:7 | g5:4 f#5:3 | e5:4 b4:3 | d5:2 c#5:2 e5:3 | a4:7',
  a='D D Bm Bm D G/D A/G D', b='Bm Em D A G Em G/A A', i='D G Bm A',
  ff='arp glock 81-100 r3 | 1:1 5:3 | 3:2 | 0:3 4:1 6:2 | 2:4', kb='arp kalimba 62-83 r3 | 0:0 1:2 3:1 4:3 6:2 | 0:1 2:3 4:2 5:4', hp='arp harp 38-74 r5 | 0:0 1:1 2:2 4:3 | 0:0 2:2 4:4', kt='arp zither 54-78 r4 | 2:1 4:2 | 1:2 5:3',
  k='kit shake 0:.09 4:.1', k2='kit frame 0:.35 4:.22 ; shake 0:.13 2:.09 4:.13 6:.1 ; block 6:.1',
  form='''
  i : - / kb ff / dyn=.55
  A : ~flute-1 / kb ff k / 
  A : ~recorder-1+viola / kb hp k / bass
  B : ~clarinet / hp kt k / bass pad=soft
  A : zither+pizz / kb ff k / bass dyn=.9
  B : ~cello / hp ff / bass pad=high
  A : ~oboe / kb kt k2 / bass pad=glass
  B : ~violins / hp kt k2 / bass pad=low ans=horn:52-64
  A : ~violins+flute-1 / hp kb ff k2 / bass pad=low
  A : ~flute-1 / kb ff / dyn=.6''', end='kalimba', roll=.13)

piece('shrine-19', 'The Tortoise Has Seen This Garden Before', 'under six gardeners, and he prefers the second',
  speed=.28, size=9, beat=3, key='Bb major', cut=3, hall=(2., .95), sway=.04, orn=.15,
  A='f4:2 g4 bb4:3 c5:3 | d5:2 c5 bb4:3 g4:3 | f4:2 g4 bb4:2 d5 f5:3 | c5:6 -:3 | g5:2 f5 d5:3 c5:3 | bb4:2 c5 d5:3 bb4:3 | g4:2 bb4 c5:2 bb4 a4:3 | bb4:6 -:3',
  B='g4:3 bb4:3 d5:3 | f5:2 d5 c5:6 | eb5:3 d5:3 bb4:3 | c5:6 f4:3 | g4:3 d5:3 f5:3 | g5:2 f5 d5:6 | c5:2 d5 eb5:3 c5:3 | f5:9',
  a='Bb Gm Bb F Gm Bb Eb/F/F Bb', b='Gm Bb Eb F Gm Gm Cm F', i='Bb F Gm Eb',
  kt='arp zither 46-74 r4 | 0:0 2:1 3:2 6:3 | 0:0 3:3 5:2 6:1', mb='arp marimba 53-74 r2 | 0:0 3:1 5:2 6:3 | 3:2 6:1 8:0', hp='arp harp 43-77 r4 | 0:0 1:1 2:2 3:3 5:4 6:5 | 0:0 3:3 4:4 6:2', dr='arp kalimba 65-84 r3 | - | 6:1 7:2 8:3 | - | 6:4 7:3 8:1',
  k='kit slit 0:.2 6:.13 | slit 0:.2 3:.12', k2='kit frame 0:.4 3:.2 6:.25 ; slit 0:.2 3:.13 6:.16 8:.1 ; shake 2:.09 5:.09 8:.12',
  form='''
  i : - / kt k / dyn=.6
  A : bassoon / kt k / 
  A : ocarina+bassoon / kt dr k / 
  B : ~viola / hp k / bass=bass:0,6 pad=soft
  A : clarinet / mb kt k2 / bass=bass:0,6
  B : ~cello / hp dr k / bass=bass:0,6 pad=pipes dyn=.9
  A : ~violins+flute / hp mb k2 / bass=bass:0,6 pad=low
  B+2 : ~violins+horn-1 / hp mb k2 / bass=bass:0,6 pad=low ans=oboe:60-72
  A : bassoon / kt k / dyn=.65''', end='zither', roll=.12)

piece('shrine-20', 'Two Drummers and a Bowl of Plums', 'whoever drops the beat has to wash the bowl',
  speed=.177, size=8, beat=2, key='C dorian', hall=(1.6, .95), orn=.15,
  A='c5 -:1 eb5 f5 g5 f5 eb5 c5 | bb4 -:1 c5 eb5 c5:2 g4:2 | c5 -:1 eb5 f5 g5 bb5 g5 f5 | g5:4 -:4 | c6 -:1 bb5 g5 f5 g5 f5 eb5 | f5 -:1 eb5 c5 bb4:2 c5:2 | eb5 f5 eb5 c5 bb4 g4 bb4 g4 | c5:4 -:4',
  B='g4:2 c5:2 eb5:2 g5:2 | f5:3 eb5 c5:4 | a4:2 c5:2 f5:2 a5:2 | g5:6 -:2 | bb5:2 g5:2 eb5:2 c5:2 | f5:3 g5 bb5:4 | g5:2 eb5:2 d5:2 bb4:2 | c5:8',
  a='Cm Bb/Cm Cm Cm Cm Bb Eb/Gm Cm', b='Cm Cm F Gm Cm Bb Gm Cm', i='Cm Cm Bb Cm',
  sl='arp slit 48-62 r1 | 0:0 3:1 4:0 6:2', pz='arp pizz 36-51 r1 | 0:0 3:0 6:1', kt='arp zither 55-79 r1.5 | 0:0 1:1 3:2 4:3 6:4 7:3 | 0:4 2:3 3:2 5:1 6:0', cs='arp cspic 48-63 r1 | 2:1 5:2 7:1',
  k='kit giant 0:.6 3:.4 6:.45 ; block 2:.2 4:.25 7:.18', q='kit rope 0:.3 1:.2 2:.35 3:.25 4:.4 5:.25 6:.45 7:.35 ; giant 0:.6 4:.5 | block 0:.3 2:.35 3:.3 5:.35 6:.4 ; giant 0:.5 6:.5', k2='kit giant 0:.75 3:.45 5:.3 6:.55 ; rope 2:.35 4:.45 7:.35 ; sticks 1:.2 3:.25 5:.25 7:.25 ; shake 0:.18 2:.18 4:.2 6:.2', f='kit giant 0:.5 1:.5 2:.6 3:.6 4:.7 5:.7 6:.85 7:.85 ; sticks 0:.3 2:.35 4:.4 6:.5',
  form='''
  i : - / k / dyn=.7
  A : low_rec+pizz / sl k / fill=f
  A : zither+low_rec / sl pz k / fill=f
  B : ~cello / kt k / bass=bass:0,3,6
  i : - / q / dyn=.7
  A : flute / sl pz k2 / fill=f
  B : ~clarinet / kt pz q / pad=soft
  A : vpizz>xylo-1>gstac>flute / sl k / orn=0
  i : - / q / dyn=.75
  B+2 : ~violins+flute / kt pz k2 / bass=bass:0,3,6 pad=low fill=f
  A+2 : violins+recorder / sl kt cs k2 / bass=bass:0,3,6 pad=low
  A : low_rec+pizz / sl k / dyn=.75''', end='zither', roll=.03)

piece('shrine-21', 'Willow, Combing Her Hair', 'the river holds the mirror and is quite patient',
  speed=.35, size=8, beat=2, key='A major', hall=(2.7, .9), sway=.08, orn=.15, slow=1.5, air=1.,
  A='e5:3 f#5 a5:4 | f#5:2 e5:2 c#5:4 | b4:3 c#5 e5:4 | b4:6 -:2 | c#5:3 e5 f#5:4 | a5:2 b5:2 f#5:4 | e5:2 c#5:2 b4:2 c#5:2 | a4:6 -:2',
  B='f#5:4 a5:2 b5:2 | c#6:3 b5 a5:4 | b5:2 a5:2 f#5:2 e5:2 | f#5:8 | e5:4 f#5:2 a5:2 | e5:3 c#5 b4:4 | c#5:2 e5:2 f#5:2 b4:2 | a4:8',
  a='A F#m E E F#m D A/E A', b='F#m A D/A Bm A A D/E A', i='A D F#m E',
  hp='arp harp 45-81 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:3 3:4 5:5', kt='arp zither 57-81 r3 | - | 4:3 5:2 6:1 7:0 | - | 2:1 3:2 4:3', gk='arp glass 76-90 r7 | 0:1 | - | 4:2 | -', lo='arp cello 40-57 r5 | 0:0 | 0:0 4:1',
  k='kit triangle 4:.05 | -', k2='kit frame 0:.25 4:.15 ; shake 2:.06 6:.07',
  form='''
  i : - / hp / dyn=.5
  A : ~recorder-1 / hp kt / 
  A : ~viola / hp lo k / 
  B : ~flute-1 / hp kt k / bass pad=soft
  A : zither+vibes / lo gk / pad=glass dyn=.9
  B : ~violins / hp k2 / bass pad=low ans=clarinet:58-70
  A : ~cello+flute-1 / hp kt lo k2 / pad=high
  A : ~recorder-1 / hp gk / dyn=.6''', end='harp', roll=.16)

piece('shrine-22', 'The Spirit of the Broom Cupboard', 'minor deity, major grievances',
  speed=.186, size=7, beat=2, key='E dorian', hall=(1.3, 1.), orn=.3,
  A='e5:2 g5:2 f#5 e5 d5 | b4:2 d5:2 e5:3 | e5:2 g5:2 a5 g5 f#5 | e5:4 b4:3 | b5:2 a5:2 g5 a5 f#5 | g5:2 e5:2 d5:3 | b4:2 d5:2 e5 d5 a4 | b4:7',
  B='g5:2 b5:2 a5 g5 e5 | f#5:2 a5:2 d5:3 | e5:2 g5:2 c#5 e5 g5 | f#5:4 d5:3 | b4:2 e5:2 g5 f#5 e5 | a5:2 f#5:2 d5:3 | b4 c#5 d5:2 f#5 d5 a4 | e5:7',
  a='Em G/Em Em Em Em Em G Bm', b='Em D A D Em D Bm Em', i='Em D A Em',
  kt='arp zither 52-76 r1.5 | 0:0 2:1 4:2 5:3 6:2 | 0:0 1:1 2:2 4:3 6:1', pz='arp pizz 40-55 r1 | 0:0 4:1 | 0:0 2:1 4:0', bn='arp bstac 40-56 r1 | 2:1 6:2', xy='arp marimba 64-83 r1 | - | 4:1 5:2 6:3 | - | 4:4 5:2 6:1',
  k='kit block 0:.25 2:.15 4:.22 6:.15 ; tap 2:.2 5:.18', k2='kit frame 0:.6 4:.45 ; tap 1:.18 2:.35 3:.2 5:.35 6:.3 ; block 0:.2 4:.22 6:.15 ; tamb 2:.18 5:.2', f='kit tap 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 ; block 4:.3 5:.3 6:.35',
  form='''
  i : - / pz k / dyn=.65
  A : pluck / pz k / 
  A : recorder+pluck / kt pz k / fill=f
  B : fiddle / kt bn k2 / bass=bass:0,4
  A : ocarina / kt xy k / bass=bass:0,4
  B : clarinet+recorder / kt pz k2 / bass=bass:0,4 fill=f
  A : tuba>piccolo-1>pizz>bassoon / k pz / orn=.05
  B : ~viola+cello / kt xy k / bass=bass:0,4 pad=high dyn=.9
  A : flute+zither / pz bn k2 / bass=bass:0,4 fill=f
  B+3 : violins+flute / kt pz xy k2 / bass=bass:0,4 pad=soft
  A+3 : violins+recorder / kt pz bn k2 / bass=bass:0,4 pad=low fill=f
  A : pluck+recorder / kt pz k / dyn=.75''', end='zither', roll=.04)

piece('shrine-23', 'Bamboo in a Good Mood', 'it bends, it bows, it tells the wind a joke',
  speed=.21, size=6, beat=3, key='F major', lilt=(0, .03, .05), hall=(1.7, 1.), orn=.25,
  A='c5:2 d5 f5:3 | g5:2 f5 d5:3 | c5:2 d5 f5:2 a5 | g5:6 | a5:2 c6 a5:3 | g5:2 a5 f5:3 | d5:2 f5 g5 f5 d5 | c5:6',
  B='d5:3 f5:3 | a5:2 g5 f5:3 | bb5:3 a5:2 f5 | g5:6 | d5:3 g5:3 | f5:2 d5 c5:3 | bb4:2 d5 g5 f5 e5 | f5:6',
  C='f5:5 e5 | d5:3 a4:3 | bb4:5 c5 | d5:6 | g5:5 f5 | e5:3 c5:3 | d5:3 e5:3 | f5:6',
  a='F Gm F C F F/Bb Bb F', b='Dm F Bb C Gm F Gm/C F', c='Dm Dm Bb Bb Gm C Gm/C F', i='F Bb Gm C',
  pp='arp fstac 65-82 r1 | 0:0 2:1 3:2 5:1', kb='arp kalimba 60-84 r2 | 0:0 1:1 2:2 3:3 4:2 5:4 | 0:4 2:3 3:2 5:0', mb='arp marimba 48-65 r1 | 0:0 3:1 | 0:0 3:1 5:2', kt='arp zither 53-77 r3 | 0:0 2:2 3:3 | 0:0 1:1 3:3 5:2',
  k='kit slit 0:.22 2:.14 3:.2 5:.14 ; shake 0:.1 3:.1', k2='kit frame 0:.5 3:.35 5:.18 ; slit 0:.2 2:.15 3:.2 5:.18 ; shake 0:.17 1:.1 2:.14 3:.18 4:.1 5:.14 ; block 2:.12 5:.15',
  form='''
  i : - / mb k / dyn=.65
  A : flute / mb k / 
  A : flute+vpizz / mb kb k / 
  B : ~clarinet / kt mb k / bass=bass:0,3
  C : ~viola / kt kb k / bass=bass:0,3 pad=soft
  A : recorder+zither / mb pp k2 / bass=bass:0,3
  B : fiddle / kt kb k2 / bass=bass:0,3
  C : ~cello / kt k / pad=pipes dyn=.85
  A : ocarina>gstac>bassoon>flute / mb k / orn=.1
  B : violins+recorder / kt mb k2 / bass=bass:0,3
  C+2 : ~violins+horn-1 / kt kb k2 / bass=bass:0,3 pad=low
  A+2 : fiddle+flute / kt mb pp k2 / bass=bass:0,3 pad=soft
  A : flute / mb k / dyn=.7''', end='kalimba', roll=.05)

piece('shrine-24', 'An Umbrella for the Stone Dog', 'someone leaves one every autumn; nobody asks who',
  speed=.27, size=8, beat=2, key='B minor', hall=(2.2, .95), sway=.06, orn=.15, slow=1.3,
  A='f#5:2 e5 d5 b4:4 | a4:2 b4 d5 e5:4 | f#5:2 a5 f#5 e5:2 d5:2 | b4:6 -:2 | d5:2 e5 f#5 a5:4 | b5:2 a5 f#5 e5:4 | d5:2 b4 d5 a4:2 c#5:2 | b4:6 -:2',
  B='b5:3 a5 f#5:4 | g5:3 f#5 d5:4 | e5:2 f#5:2 a5:2 e5:2 | f#5:8 | d5:3 e5 f#5:2 b5:2 | a5:3 f#5 e5:4 | g5:2 f#5:2 d5:2 c#5:2 | b4:8',
  a='Bm A Bm Bm D Em G/F# Bm', b='Bm G A F#m Bm A Em/F# Bm', i='Bm G A F#m',
  kt='arp zither 47-74 r3 | 0:0 1:1 2:2 4:3 6:2 | 0:0 2:2 3:3 6:1', hp='arp harp 42-78 r4 | 0:0 1:1 2:2 3:3 4:4 6:5 | 0:0 3:3 4:4 6:2', dr='arp glock 83-98 r2 | - | 2:1 5:2 | - | 3:3 6:1', pz='arp apizz 54-70 r1 | 4:1 6:2 | 2:1 4:2 7:1',
  k='kit tap 0:.14 3:.09 4:.1 7:.08', k2='kit frame 0:.4 4:.25 6:.12 ; tap 1:.1 3:.13 5:.1 7:.14 ; shake 2:.08 6:.1',
  form='''
  i : - / kt k / dyn=.6
  A : ~recorder-1 / kt k / 
  A : clarinet / kt pz k / bass
  B : ~cello / hp dr k / bass pad=soft
  A : vibes+zither / hp pz k / bass dyn=.9
  B : ~oboe / hp kt k2 / bass pad=high
  A : ~viola+clarinet / kt pz dr k2 / bass pad=low
  B : ~violins+horn-1 / hp kt k2 / bass pad=low
  A : ~recorder-1 / kt k / dyn=.65''', end='zither', roll=.1)

piece('shrine-25', 'The Last Paper Boat', 'it carries a candle, a wish, and one reluctant cricket',
  speed=.4, size=6, beat=2, key='G major', hall=(2.9, .9), sway=.09, orn=.1, slow=1.7, air=1.2,
  A='d5:3 e5 g5:2 | e5:2 d5:2 b4:2 | a4:3 b4 d5:2 | b4:6 | g4:3 a4 b4:2 | d5:2 e5:2 g5:2 | a5:3 g5 e5:2 | d5:6',
  B='b5:4 a5:2 | g5:3 e5 d5:2 | e5:4 g5:2 | a5:6 | b5:3 a5 g5:2 | e5:3 d5 b4:2 | a4:2 b4:2 d5:2 | g4:6',
  a='G Em D G Em G Am D', b='G C Em D G Em D G', i='G C Em D',
  hp='arp harp 43-79 r5 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:4 4:5', kt='arp zither 55-79 r4 | - | 3:3 4:2 5:1 | - | 1:1 2:2 3:3', gl='arp glass 74-88 r8 | 0:1 | - | - | 2:2', cr='arp glock 90-103 r2 | - | - | 4:1 5:1 | -',
  k='kit glint 0:.05 | - | - | -', k2='kit mallet 0:.22 ; shake 3:.06',
  form='''
  i : - / hp gl / dyn=.5
  A : ~flute-1 / hp / 
  A : ~cello / hp kt k / bass
  B : ~viola / hp cr / bass pad=soft
  A : zither+harp / gl k / pad=glass dyn=.85
  B : ~violins / hp kt k2 / bass pad=low ans=low_rec:58-70
  A : ~flute-1+viola / hp gl cr / bass pad=soft
  A : ~flute-1 / hp / dyn=.55''', end='harp', roll=.2)

piece('shrine-26', 'Eight Great Skins under the Moon Gate', 'the drummers bow to the drums first; the pond keeps the beat a little longer than the air does',
  film=True, speed=.18, size=8, beat=2, key='A minor', hall=(2.8, .85), orn=.1, sway=.02, slow=1.7, air=2.,
  A='e5:3 d5 c5:2 a4:2 | g4:2 a4:6 | c5:3 d5 e5:2 g5:2 | e5:8 | a5:3 g5 e5:2 d5:2 | c5:2 d5:2 e5:4 | d5:3 c5 a4:2 g4:2 | a4:8',
  B='a4:8 | c5:4 d5:4 | e5:8 | d5:4 c5:4 | g4:4 a4:4 | c5:8 | d5:4 e5:4 | a4:8',
  i='A5 A5 A5 A5', a='Am Am C Am Am/Em C Dm/Am Am', b='Am C/G Am G/C C/Am F G/C Am', z='Am G A5 A5',
  bas='arp bass 33-50 r3 | 0:0 3:0 6:1 | 0:0 4:0', zi='arp zither 57-76 r4 | 0:0 2:2 3:3 6:4 | 1:1 3:3 4:2 7:4', low='arp cspic 45-60 r1 | 0:0 2:0 3:1 4:0 6:0 7:1',
  one='kit war 0:.6 | - | war 0:.6 4:.35 | block 4:.3 6:.25 7:.2', two='kit war 0:.9 3:.5 6:.6 ; clack 2:.3 4:.4 7:.3 | war 0:.9 3:.5 4:.6 ; clack 1:.25 2:.3 6:.45 7:.35',
  k2='kit war 0:1 2:.5 3:.7 6:.8 ; sub 0:.6 ; tenors 1:.4 4:.6 5:.5 7:.6 ; clack 0:.4 2:.4 4:.5 6:.4 | war 0:1 3:.8 4:.6 6:.8 ; sub 0:.6 ; tenors 1:.4 2:.6 5:.6 7:.7 ; clack 0:.4 2:.4 4:.5 6:.4 7:.4',
  solo='kit war 0:1 3:.7 4:.8 ; clack 1:.3 2:.4 5:.3 6:.5 7:.4 | war 0:1 2:.6 3:.8 6:.9 ; clack 4:.5 5:.4 7:.4 | tenors 0:.8 1:.4 2:.5 3:.8 4:.4 5:.5 6:.8 7:.6 ; war 0:.7 | war 0:1 2:.7 4:.9 6:1 7:.8 ; tenors 1:.5 3:.6 5:.7 | clack 0:.6 1:.4 2:.4 3:.6 4:.4 5:.4 6:.6 7:.5 | war 4:.8 6:.6 ; clack 0:.5 2:.5 | war 0:1 1:.6 3:.9 4:.7 6:1 ; tenors 2:.6 5:.7 7:.8 ; sub 0:.6 | war 0:1 2:.9 4:1 5:.8 6:1 7:1 ; tenors 1:.7 3:.8 5:.9 7:1',
  f='kit war 0:1 2:.8 4:.9 6:1 7:.9 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / one / wind dyn=.55>.65 tempo=.8
  A : ~warm / one zi / wind tempo=.75 dyn=.6>.7
  B : ~maids / two bas zi / dyn=.7>.85 fill=f
  A : zither+~warm / two bas / pad=soft dyn=.85>.95 fill=f
  A : violins+zither / k2 bas low / pad=low dyn=1>1.1 fill=f rit=.25 hold=2
  B : - / solo / dyn=.7>1.15
  B : ~women+~men-1 / k2 bas low / bass=bass:0,4 pad=low dyn=1.05>1.15 fill=f rit=.3 hold=4
  A : ~warm / zi / wind pad=hum tempo=.68 dyn=.45>.6
  B : - / solo / dyn=.55>1.15 swell=thunder
  A : ~women+~violins / k2 bas low zi / bass=bass:0,4 pad=low with=B@~men-1 dyn=1.15>1.3 fill=f rit=.4
  z : - / one zi / wind pad=hum tempo=.75 dyn=.55>.35''', end='war: sub: ground:a1 maids:a4,e5 zither:a3,e4,a4', roll=.08)

piece('shrine-27', 'Rain and Sun: a Fox Wedding Goes By', 'it comes up the path with lanterns lit at noon; do not count them, do not follow, but you may listen',
  film=True, speed=.2, size=8, beat=2, key='D major', lilt=(0, .05), hall=(2.8, .9), orn=.2, sway=.03, slow=1.7, air=2.,
  A='a4:2 b4 d5 b4:2 a4:2 | f#4:3 e4 d4:4 | e4:2 f#4 a4 b4:2 a4:2 | b4:8 | d5:3 e5 f#5:2 e5 d5 | b4:3 d5 a4:4 | f#4:2 a4 f#4 e4:2 f#4:2 | d4:8',
  B='f#5:6 e5:2 | d5:4 b4:4 | a4:6 b4:2 | d5:8 | e5:6 f#5:2 | a5:4 f#5:4 | e5:4 b4:4 | a4:8',
  E='d4:4 a4:4 | b4:4 g4:4 | f#4:4 a4:4 | b4:8 | c#5:4 a4:4 | d5:4 a4:4 | g4:4 e4:4 | e4:8',
  i='D5 D5 G D5', a='D Bm Em G D G/D D/A D', b='D G D Bm A D Em A', z='D G D5 D5',
  bas='arp bass 33-50 r3 | 0:0 4:1 | 0:0 3:0 6:1', zi='arp zither 57-76 r4 | 0:0 2:2 3:3 6:4 | 1:1 3:3 4:2 7:4', ma='arp marimba 52-71 r2 | 0:0 2:1 3:2 5:1 6:2 | 0:0 1:1 3:2 4:1 6:3 7:2', low='arp cspic 45-62 r1 | 0:0 2:1 3:0 4:2 6:1 7:0', xy='arp xylo 69-86 r2 | 2:1 3:2 6:3 | - | 0:2 1:3 3:1 | -',
  rain='kit shake 0:.06 2:.04 4:.06 6:.04 ; block 5:.12', far='kit block 0:.25 3:.18 6:.2 ; glint 4:.1 | block 0:.25 2:.15 3:.2', k='kit frame 0:.9 3:.4 6:.5 ; block 2:.3 4:.35 7:.25 ; glint 4:.15 | frame 0:.9 4:.5 ; block 1:.2 3:.35 6:.35 7:.25',
  k2='kit war 0:.9 3:.5 6:.6 ; sub 0:.4 ; clack 2:.4 4:.45 7:.35 ; tamb 4:.3 | war 0:.9 4:.6 7:.4 ; tenors 5:.4 6:.5 ; clack 1:.3 3:.45 6:.45 ; tamb 4:.3', f='kit war 0:.9 3:.7 6:.9 ; tenors 0:.5 1:.4 2:.5 3:.6 4:.7 5:.7 6:.8 7:.9 ; clack 0:.4 2:.5 4:.6 6:.7',
  form='''
  i : - / rain far / dyn=.4>.5
  A : low_rec / far / dyn=.6>.7
  A : zither+piccolo / far bas ma / dyn=.7>.8
  B : ~maids / k bas zi / pad=soft dyn=.8>.9 rit=.2
  A : violins+xylo / k2 bas ma low / dyn=.95>1.05 fill=f
  B : ~women+~violins / k2 bas ma low / pad=low with=E@~men-1+~cello dyn=1.1>1.25 fill=f rit=.35 hold=3
  A : ~oboe / rain zi / pad=hum tempo=.72 dyn=.5>.6 orn=.35
  A+2 : violins+xylo / k2 bas ma low xy / bass=bass:0,4 dyn=1.05>1.1 fill=f
  B+2 : ~women+~violins+zither / k2 bas ma low / bass=bass:0,4 pad=low with=E@~men-1+~cello dyn=1.2>1.35 fill=f rit=.3
  A+2 : low_rec / far zi / tempo=.85 dyn=.6>.45
  z+2 : - / rain far / dyn=.4>.25 tempo=.85''', end='chime:e5,b5 zither:e3,b3,e4,g#4 maids:b4', roll=.12)

piece('shrine-28', 'Drums for a Dry Year', 'the priests have asked politely since spring; tonight the whole valley climbs up and asks loudly',
  film=True, speed=.18, size=8, beat=2, key='E dorian', hall=(2.6, .9), orn=.15, sway=.015, slow=1.5, air=2.5,
  A='e4:3 g4 a4:2 b4:2 | d5:3 b4 a4:4 | b4:2 a4 g4 e4:2 g4:2 | a4:8 | b4:3 d5 e5:2 d5 b4 | a4:3 b4 g4:4 | e4:2 g4 a4 b4 a4 g4 d4 | e4:8',
  B='e5:6 d5:2 | b4:4 d5:4 | a4:6 b4:2 | g4:8 | c#5:6 d5:2 | e5:4 b4:4 | a4:4 d5:4 | b4:8',
  D='e4 e4 -:2 g4 e4 a4:2 | b4 b4 -:2 a4 g4 e4:2 | e4 e4 -:2 g4 a4 b4:2 | d5 b4 a4 g4 e4:4',
  E='b4:8 | g4:4 b4:4 | f#4:8 | b4:8 | a4:8 | g4:8 | f#4:4 a4:4 | g4:8',
  i='E5 E5 D E5', a='Em G/D Em Am/D Em D/Em Em Em', b='Em G D G A Em D Em', d='E5 Em Em D/Em', z='Em D E5 E5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 4:0 6:1', zi='arp zither 57-76 r3 | 0:0 1:1 3:2 4:3 6:2 | 0:0 2:2 3:3 5:1 6:4', low='arp cspic 45-62 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', mid='arp aspic 55-72 r1 | 0:0 2:1 3:2 5:1 6:3 7:2',
  one='kit giant 0:.6 | - | giant 0:.65 4:.4 | clack 4:.25 6:.3 7:.35', call='kit giant 0:.8 3:.5 6:.6 ; clack 2:.25 4:.35 | giant 0:.8 2:.4 3:.5 ; clack 4:.35 5:.25 6:.35 7:.25',
  k='kit war 0:.9 3:.6 6:.6 ; giant 0:.5 ; clack 2:.3 4:.45 7:.3 ; block 5:.2 | war 0:.9 3:.6 4:.5 ; tenors 5:.4 6:.5 7:.5 ; clack 2:.3 4:.45',
  k2='kit war 0:1 3:.8 6:.8 ; sub 0:.7 ; tenors 1:.45 2:.5 4:.6 5:.45 7:.6 ; clack 0:.35 2:.35 4:.5 6:.4 ; clap 4:.4 | war 0:1 2:.5 3:.8 6:.9 ; sub 0:.7 ; tenors 1:.45 4:.6 5:.6 7:.7 ; clack 2:.35 4:.5 6:.4 7:.35 ; clap 4:.4',
  solo='kit giant 0:.9 3:.6 6:.7 ; tenors 1:.35 2:.4 4:.45 5:.4 7:.5 | war 0:.8 2:.5 3:.7 5:.5 6:.8 ; clack 1:.4 4:.5 7:.5 | tenors 0:.7 1:.5 2:.6 3:.8 4:.5 5:.6 6:.9 7:.6 ; giant 0:.8 4:.7 | war 0:1 2:.8 4:1 6:1 ; tenors 1:.6 3:.7 5:.8 7:1 ; sub 0:.7',
  f='kit war 0:1 2:.7 3:.8 5:.8 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; clack 0:.4 4:.6 6:.7',
  form='''
  i : - / one / wind dyn=.5>.65
  A : low_rec / one / drone=ground:e2 wind dyn=.65>.75
  i : - / call / dyn=.7>.9
  D : chant-1 / call bas / dyn=.85>.95
  D : chant-1+shout / k bas / dyn=.95>1.05 fill=f
  A : zither+~men-1 / k bas zi / dyn=.95>1.05 fill=f
  B : ~women / k bas low / pad=low with=E@~men-1 dyn=1>1.15 fill=f rit=.3 hold=4
  A : ~low_rec / zi / pad=hum tempo=.7 dyn=.45>.55
  i : - / solo / dyn=.6>1.15 swell=thunder
  D : chant-1+shout+cspic-1 / k2 bas low / dyn=1.1>1.2 fill=f
  A : ~violins+~men-1 / k2 bas low mid zi / pad=low dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas low mid / pad=low+choir with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f rit=.45 hold=3
  z+2 : - / one / wind sea dyn=.5>.35''', end='giant: sub: ground:f#2 men:f#3,c#4 women:a4,c#5 zither:f#3,c#4,f#4', roll=.04)

piece('shrine-29', 'A Hundred Paper Lanterns, One of Them a Fox', 'the whole valley walks up the steps singing; the lantern at the back has whiskers, and everybody is too polite to say so',
  film=True, speed=.18, size=8, beat=2, key='D major', lilt=(0, .06), hall=(2., .9), orn=.2, sway=.02, slow=1.4, air=2.5,
  A='a4:2 b4 d5 e5:2 d5 b4 | a4:2 f#4 a4 b4:4 | d5:2 e5 f#5 a5:2 f#5 e5 | d5:2 b4 d5 e5:4 | f#5:2 e5 d5 e5:2 d5 b4 | a4:2 b4 d5 b4:2 a4 f#4 | e4:2 f#4 a4 b4 d5 b4 a4 | d5:4 d5:2 -:2',
  B='a5:3 f#5 e5:2 d5:2 | b4:2 d5:2 e5:4 | f#5:3 e5 d5:2 b4:2 | a4:8 | a5:3 b5 a5:2 f#5:2 | e5:2 f#5:2 d5:4 | b4:2 d5 e5 f#5 e5 d5 b4 | d5:6 -:2',
  D='d4 d4 -:2 f#4 e4 d4:2 | a4 a4 -:2 b4 a4 f#4:2 | d4 d4 -:2 f#4 a4 b4:2 | a4 f#4 e4 f#4 d4:2 -:2',
  E='f#4:8 | g4:8 | b4:8 | f#4:8 | f#4:8 | b4:8 | g4:4 a4:4 | f#4:8',
  i='D5 D5 G D5', a='D D/G D G/A D D/Bm Em/G D', b='D G/A Bm D D A/Bm G/A D', d='D5 D D/G D', z='D G D5 D5',
  zi='arp zither 57-79 r3 | 0:0 2:2 3:3 5:1 6:4 | 0:0 1:1 3:3 4:2 6:4 7:3', kal='arp kalimba 66-86 r3 | - | 2:3 5:4 | - | 1:2 6:3', bas='arp bass 31-50 r3 | 0:0 4:1 | 0:0 3:0 4:1', sp='arp bspic 28-43 r1 | 0:0 3:0 4:1 6:0', cs='arp cspic 43-62 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', asp='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2',
  one='kit giant 0:.5 ; clack 4:.2 6:.2 | giant 0:.5 3:.25 ; clack 4:.2 6:.2 7:.2', k='kit giant 0:.8 3:.4 4:.5 ; clack 2:.3 6:.35 7:.25 ; shake 0:.12 2:.1 4:.12 6:.1 | giant 0:.8 4:.5 ; clack 2:.3 5:.25 6:.35 ; tap 3:.25 7:.3 ; shake 0:.12 2:.1 4:.12 6:.1',
  k2='kit war 0:1 3:.5 4:.7 ; giant 0:.5 ; tenors 5:.4 7:.5 ; clack 2:.4 6:.45 7:.3 ; clap 2:.3 6:.4 | war 0:1 4:.7 ; tenors 3:.45 5:.45 6:.5 7:.6 ; clack 2:.4 6:.45 ; clap 2:.3 6:.4', f='kit war 0:1 2:.6 4:.9 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; clack 0:.4 4:.5 6:.6',
  form='''
  i : - / one kal / wind drone=viola:d4 dyn=.45>.6
  A : tin / one kal / drone=viola:d4 dyn=.65>.75
  A : low_rec+zither / one zi / dyn=.75>.85
  D : chant-1 / k bas / dyn=.85>.95
  B : tin+recorder / k bas zi / with=E@~viola dyn=.9>1.05 fill=f
  A : ~men-1+zither / k2 bas zi / dyn=1>1.1 fill=f rit=.3 hold=3
  B : ~maids / zi kal / pad=soft tempo=.75 dyn=.5>.7
  D : chant-1+shout / k2 bas cs / dyn=.95>1.1 fill=f tempo=1.05
  A : ~violins+tin / k2 sp cs zi / with=E@~men-1 dyn=1.1>1.2 fill=f tempo=1.08
  B+2 : ~women+~violins+tin / k2 sp cs asp zi / pad=low with=E@~men-1 dyn=1.2>1.35 fill=f tempo=1.1 rit=.35
  z+2 : - / one kal / wind dyn=.5>.3 tempo=.85''', end='giant: zither:e3,b3,e4,g#4 tin:b5 women:g#4,b4 men:e3,b3', roll=.05)
