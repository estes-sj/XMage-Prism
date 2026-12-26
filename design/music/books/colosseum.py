"""The colosseum: trumpets and trombones on the wall, war drums under the seats, a double reed for the snake charmer, and a crowd that claps."""
from studio import piece

piece('colosseum-1', 'Bread First, Then Lions', 'the order was changed after complaints',
  speed=.2, size=8, beat=2, key='D mixo', lilt=(0, .03), hall=(2., .95), orn=.15,
  A='d4:3 d4 f#4:2 a4:2 | c5:3 b4 a4:4 | g4:3 a4 b4:2 g4:2 | a4:8 | d5:3 d5 c5:2 a4:2 | b4:3 g4 e4:4 | c5:2 b4:2 a4:2 g4:2 | d4:6 -:2',
  B='a4:2 b4 c5 d5:4 | e5:2 d5 c5 a4:4 | b4:2 c5 d5 g5:4 | f#5:2 e5:2 d5:4 | a5:3 g5 e5:2 c5:2 | d5:3 b4 g4:4 | a4:2 c5:2 b4:2 a4:2 | d5:8',
  a='D C G D D/C G/Em C D', b='D C G D Am G C/G D', i='D C G D',
  st='stab bone:45-57 horn:53-65 | 0:.8 3:.4 4:.6 | 0:.8 6:.5 7:.5', lo='arp bspic 33-50 r1 | 0:0 3:0 4:1 6:0 | 0:0 2:0 4:1 6:2', vs='arp vspic 59-78 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', tu='arp tuba 28-45 r1.5 | 0:0 4:1', hp='arp lute 50-74 r2 | 0:0 1:2 2:3 4:4 5:3 6:2',
  k='kit mallet 0:.5 4:.3 ; tap 2:.35 3:.25 6:.4 7:.3', k2='kit giant 0:.75 3:.4 4:.6 ; rope 0:.5 1:.25 2:.4 3:.3 4:.5 5:.25 6:.45 7:.35 ; clap 2:.35 6:.45', k3='kit giant 0:.9 3:.5 4:.7 7:.4 ; rope 0:.6 1:.3 2:.45 3:.35 4:.6 5:.35 6:.55 7:.45 ; clap 2:.45 6:.55 ; tamb 2:.4 6:.5 ; brake 0:.2', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.8 7:.8 ; giant 0:.8 4:.8 6:.7',
  form='''
  i : - / k tu / dyn=.7
  A : horn / lo k / drone=cello:d2,a2
  A : trumpet-1+horn / lo k2 / bass=bass:0,4 fill=f
  B : ~violins / vs k2 / bass=bass:0,4 pad=soft
  A : bone / st k2 / bass
  B : ~clarinet / hp k / pad=high bass dyn=.8
  A : oboe>bassoon / hp tu k / dyn=.75
  A : violins / vs lo k2 / bass=bass:0,4 pad=low with=B@horn-1 fill=f
  B+2 : violins+trumpet-1 / vs lo st k3 / bass=bass:0,4 pad=low
  A+2 : violins+horn / vs lo st tu k3 / bass=bass:0,4 pad=brass ans=trumpet:62-74
  A : horn / lo k / drone=cello:d2,a2 dyn=.7''', end='lute', roll=.05)

piece('colosseum-2', 'The Net and the Trident', 'one of them dances, the other waits; they were friends at breakfast',
  speed=.155, size=9, beat=2, key='E hijaz', cut=2, hall=(1.7, .95), orn=.3,
  A='e4:2 f4:2 g#4:2 a4:3 | b4:2 a4:2 g#4:2 f4:3 | g#4:2 a4:2 b4:2 c5:3 | b4:6 -:3 | d5:2 c5:2 b4:2 a4:3 | c5:2 b4:2 a4:2 g#4:3 | f4:2 a4:2 g#4 f4 e4:3 | e4:6 -:3',
  B='e5:4 d5:2 c5:3 | b4:2 c5:2 a4:2 b4:3 | d5:4 c5:2 a4:3 | b4:9 | e5:4 f5:2 e5:3 | d5:2 c5:2 b4:2 a4:3 | g#4:2 b4:2 a4 g#4 f4:3 | e4:9',
  a='E F E E Dm Am F/E E', b='Am E Dm E Am Dm E E', i='E F E Dm',
  l='hand lute | 0b 2s 4b 6s 7s.6', cy='arp cspic 40-57 r1 | 0:0 2:0 4:1 6:0 7:2 8:1', vz='arp zither 52-76 r1.5 | 0:0 1:1 2:2 3:1 4:3 5:2 6:4 7:3 8:2', mu='stab mute:58-70 hstac:50-62 | 6:.7 7:.4 | 0:.6 6:.6',
  k='kit tumba 0:.7 6:.5 ; quinto 2:.35 4:.4 7:.4 8:.3', k2='kit frame 0:.9 4:.5 6:.7 ; quinto 1:.2 2:.45 3:.25 5:.25 7:.45 8:.4 ; tamb 2:.35 4:.4 6:.5 8:.35', f='kit tumba 0:.7 2:.6 4:.7 6:.8 ; quinto 1:.4 3:.5 5:.6 7:.8 8:.8',
  form='''
  i : - / cy k / dyn=.65
  A : oboe / cy k / drone=cello:e2,b2
  A : oboe+viola-1 / l cy k / bass=bass:0,6 fill=f
  B : ~violins / l vz k2 / bass=bass:0,6
  A : zither / k / drone=cello:e2,b2 orn=.1 dyn=.8
  A : trumpet-1 / l mu k2 / bass=bass:0,6
  B : ~cello / vz k / pad=high bass=bass:0,6 dyn=.85
  A : clarinet>fiddle / l cy mu k2 / bass=bass:0,6 fill=f
  B+2 : violins+oboe / l vz cy k2 / bass=bass:0,6 pad=low
  A+2 : violins+trumpet-1 / l vz cy mu k2 / bass=bass:0,6 pad=low ans=bone:45-57
  A : oboe / cy k / drone=cello:e2,b2 dyn=.7''', end='lute', roll=.03)

piece('colosseum-3', 'The Emperor Has a Headache', 'so tonight everything is performed very quietly, including the elephants',
  speed=.31, size=8, beat=2, key='Bb minor', lilt=(0, .05), hall=(1.9, .9), sway=.04, orn=.05,
  A='bb3:2 db4:2 f4:3 gb4 | f4:4 eb4:2 db4:2 | eb4:2 gb4:2 bb4:3 ab4 | f4:8 | db5:3 c5 bb4:2 gb4:2 | ab4:3 gb4 f4:4 | gb4:2 f4:2 eb4:2 c4:2 | bb3:6 -:2',
  B='f5:4 db5:4 | eb5:3 f5 eb5:2 bb4:2 | c5:4 ab4:4 | bb4:8 | gb5:4 eb5:4 | f5:3 eb5 db5:2 bb4:2 | c5:2 eb5:2 a4:4 | bb4:8',
  a='Bbm Bbm Ebm Bbm Gb Db Ebm/F Bbm', b='Bbm Ebm Ab Gb Ebm Bbm F Bbm', i='Bbm Gb Ebm F',
  tu='arp tuba 29-46 r2 | 0:0 4:1 | 0:0 4:0 6:1', pz='arp apizz 51-68 r1 | 2:1 6:2 | 2:2 5:1 6:3', hp='arp harp 46-77 r4 | 0:0 1:2 2:3 3:4 4:5 6:4 | 0:0 2:3 4:5', vb='arp vibes 61-82 r4 | 3:2 | 7:3', gl='arp glock 85-99 r3 | - | - | - | 6:2',
  k='kit frame 0:.35 4:.25 ; tap 6:.2 7:.15', k2='kit mallet 0:.4 4:.25 ; tap 2:.25 6:.3 7:.2 ; triangle 4:.15',
  form='''
  i : - / tu k / dyn=.55
  A : tuba / k / dyn=.75
  A : ~mute-1 / tu pz k / 
  B : ~clarinet / hp k / pad=soft bass
  A : bassoon / tu pz gl k / 
  B : ~viola / hp vb k2 / pad=high bass
  A : ~horn-1+cello / tu pz k2 / pad=soft with=B@~flute-1
  B : ~violins / hp vb tu k2 / pad=low bass ans=bone:46-58
  A : tuba / k gl / dyn=.65''', end='harp', roll=.1)

piece('colosseum-4', 'Dust, Sweat and Applause', 'three rounds, a rest, and one round for the poor man who sweeps',
  speed=.2, size=6, beat=3, key='G minor', hall=(1.9, .9), orn=.1,
  A='g4:3 d5:3 | c5:2 bb4 a4:3 | bb4:2 c5 d5:2 f5 | d5:6 | g5:3 f5:2 d5 | eb5:2 d5 c5:3 | bb4:2 a4 g4:2 f#4 | g4:6',
  B='d5:2 eb5 d5:2 bb4 | c5:2 d5 c5:2 a4 | bb4:2 c5 d5:2 g5 | f5:6 | eb5:2 f5 eb5:2 c5 | d5:2 eb5 d5:2 bb4 | a4:2 c5 f#4:2 a4 | g4:6',
  C='bb4:6 | a4:3 g4:3 | f4:6 | g4:3 a4:3 | bb4:3 d5:3 | c5:6 | a4:3 f#4:3 | g4:6',
  a='Gm F Gm Bb Gm Cm D Gm', b='Gm F Eb Bb Cm Gm D Gm', c='Gm F/Cm Bb Eb/F Gm Cm D Gm', i='Gm F Eb D',
  o='arp cspic 43-59 r1 | 0:0 1:0 2:1 3:0 4:0 5:2 | 0:0 2:0 3:1 5:0', bp='arp bspic 31-46 r1 | 0:0 3:0 5:0', vs='arp vspic 62-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', br='stab hstac:55-67 bstac:46-58 | 0:.8 2:.4 3:.6 | 0:.8 5:.6', hp='arp concert 43-82 r4 | 0:0 1:1 2:2 3:3 4:4 5:5', kn='arp marimba 48-69 r1 | 0:0 2:1 3:2 5:3',
  k='kit giant 0:.6 3:.35 ; rim 1:.2 2:.3 4:.2 5:.35', k2='kit giant 0:.8 2:.35 3:.55 ; rope 0:.5 1:.25 2:.4 3:.5 4:.3 5:.45 ; clap 3:.4', k3='kit giant 0:.9 2:.45 3:.65 5:.45 ; rope 0:.6 1:.35 2:.45 3:.6 4:.35 5:.55 ; clap 3:.5 ; tamb 0:.35 3:.5 5:.4 ; anvil 0:.15', f='kit rope 0:.5 1:.5 2:.6 3:.7 4:.7 5:.85 ; giant 0:.8 3:.8 5:.7',
  form='''
  i : - / o k / dyn=.7
  A : horn / o k / 
  A : horn+viola / o bp k2 / fill=f
  B : violins / o vs k2 / bass=bass:0,3 pad=soft
  A : trumpet-1 / br bp k2 / bass=bass:0,3
  B : violins+oboe / vs br o k3 / bass=bass:0,3 pad=low fill=f
  C : ~cello / hp / pad=high dyn=.7
  C : ~clarinet+cello / hp kn k / pad=soft bass dyn=.8 with=A@~flute
  B : fstac>gstac / kn k / dyn=.8 orn=0 fill=f
  A+2 : violins+trumpet-1 / o vs br k3 / bass=bass:0,3 pad=low
  B+2 : violins+horn-1 / o vs br bp k3 / bass=bass:0,3 pad=low ans=trumpet:62-74
  A+2 : bone+horn+violins / o vs br k3 / bass=bass:0,3 pad=brass
  C : ~cello / hp k / pad=high dyn=.65''', end='concert', roll=.08)

piece('colosseum-5', 'Marcus Sells Cushions', 'the stone is hard, the games are long, and Marcus will be rich by the equinox',
  speed=.18, size=8, beat=2, key='C major', lilt=(0, .22), hall=(1.2, 1.), orn=.3,
  A='g4 a4 c5 a4 e5:2 c5:2 | d5 c5 a4 c5 g4:4 | f4 g4 a4 c5 d5 c5 a4:2 | g4:3 e4 g4:4 | g4 a4 c5 a4 e5:2 g5:2 | a5 g5 e5 c5 d5:4 | f5 e5 d5 c5 b4 d5 g4 b4 | c5:2 g4:2 c5:4',
  B='e5:2 e5 f5 g5:4 | a5 g5 f5 a5 g5:4 | f5:2 f5 e5 d5:4 | g5 f5 e5 d5 e5:4 | a5:2 a5 g5 e5:2 c5:2 | f5 e5 d5 c5 a4:4 | d5 e5 f5 d5 b4 d5 g5 f5 | e5:2 g4:2 c5:4',
  a='C F/C F C C Am/D Dm/G C', b='C F/C Dm G/C Am F Dm/G C', i='C F G C',
  l='hand lute | 0b 2s 4f 6s 7s.4', bn='arp gstac 41-57 r1 | 0:0 2:1 4:2 6:1', cl='arp clarinet 60-76 r1 | 2:1 3:2 6:2 7:1 | 1:2 2:1 5:1 6:3', mb='arp marimba 52-74 r1 | 0:0 1:2 3:1 4:3 6:2', tu='arp tuba 28-45 r1 | 0:0 4:1', br='stab mute:60-72 hstac:52-64 | 2:.5 6:.5 | 2:.5 5:.4 6:.6',
  k='kit block 0:.3 2:.2 3:.3 6:.35 ; tap 2:.35 6:.4', k2='kit cajon 0:.8 3:.4 4:.6 ; slap 2:.5 6:.6 ; tamb 1:.25 2:.3 3:.25 5:.25 6:.4 7:.3 ; block 7:.3', f='kit slap 0:.5 1:.4 3:.6 4:.5 6:.7 7:.6 ; cajon 0:.8 2:.6 5:.6',
  form='''
  i : - / tu k / dyn=.65
  A : clarinet / tu k / 
  A : clarinet+pluck / l tu k / bass
  B : fiddle / l bn k2 / bass=bass:0,4 pad=soft fill=f
  A : bassoon-1 / mb k / walk orn=.1
  B : trumpet-1 / l cl k2 / bass=bass:0,4
  A : kstac>tuba-1>pluck>xylo / k mb / orn=0 dyn=.85
  B : fiddle+recorder / l mb br k2 / bass=bass:0,4 pad=soft fill=f
  A+2 : clarinet+trumpet-1 / l tu br k2 / bass=bass:0,4
  B+2 : fiddle+tin / l cl mb br k2 / walk pad=low ans=bone:47-59
  A : clarinet / l tu k / bass''', end='lute', roll=.02)

piece('colosseum-6', 'After the Crowd, the Swallows', 'the sand is raked, the gates stand open, and the birds take the best seats',
  speed=.38, size=6, beat=2, key='A major', hall=(2.6, .95), sway=.08, orn=.05, slow=1.5, air=1.,
  A='e4:2 a4:2 c#5:2 | b4:4 a4:2 | f#4:2 a4:2 d5:2 | c#5:6 | e5:3 d5 c#5:2 | b4:3 a4 f#4:2 | g#4:2 b4:2 d5:2 | c#5:6',
  B='a5:4 g#5:2 | f#5:4 c#5:2 | d5:3 e5 f#5:2 | e5:6 | f#5:4 e5:2 | d5:3 c#5 b4:2 | a4:2 b4:2 g#4:2 | a4:6',
  S='-:6 | e6 c#6 e6 -:3 | -:6 | -:2 a5 b5 c#6 e6 | -:6 | d6 b5 d6 f#6 -:2 | -:6 | -:3 e6 c#6 a5',
  a='A E/A D A C#m D E A', b='A F#m D A D Bm E A', i='A D Bm E',
  hp='arp harp 45-81 r5 | 0:0 1:2 2:3 3:4 4:5 5:3 | 0:0 2:3 3:4 5:6', gt='arp gut 45-68 r4 | 0:0 2:2 4:3 | 0:0 1:1 3:3', vb='arp vibes 57-78 r5 | 0:1 3:3 | 2:2', ch='arp chime 69-81 r6 | - | - | - | 4:1',
  k='kit mallet 0:.25 | -', k2='kit mallet 0:.35 4:.2 ; shake 2:.12 4:.12 ; frame 0:.25',
  form='''
  i : - / gt / wind dyn=.6
  A : ~horn-1 / gt k / 
  A : ~clarinet / gt hp k / with=S@piccolo-1 bass
  B : ~cello / hp vb k / pad=high bass
  A : ~trumpet-1 / hp ch / pad=soft bass dyn=.8
  B : ~violins / hp gt vb k2 / pad=low bass ans=horn:52-64 swell
  A : ~viola+oboe / hp vb k2 / pad=soft bass with=S@flute
  A : ~horn-1 / gt ch / dyn=.65 wind''', end='harp', roll=.15)
