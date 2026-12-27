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

piece('colosseum-7', 'A Lion Named Gentle', 'the sign is old and nobody has had time to change it',
  speed=.29, size=6, beat=2, key='F minor', hall=(2., .9), sway=.05, orn=.05,
  A='c4:2 f4:3 g4 | ab4:2 g4:2 f4:2 | db5:2 c5:3 bb4 | c5:6 | bb4:2 ab4:3 g4 | ab4:2 f4:2 c4:2 | db4:2 f4:2 e4:2 | f4:6',
  B='f5:4 eb5:2 | db5:3 eb5 c5:2 | bb4:4 db5:2 | c5:6 | ab5:4 g5:2 | f5:3 eb5 c5:2 | db5:2 bb4:2 g4:2 | c5:6',
  a='Fm Fm Bbm Fm Eb Fm Bbm/C/C Fm', b='Fm Db/Ab/Ab Bbm Ab Fm Fm/Fm/C Bbm/C/C C', i='Fm Db Bbm C',
  pr='arp bspic 29-41 r1.5 | 0:0 3:0 | 0:0 3:1 5:0', gr='arp btrem 29-42 r4 | 0:0', hp='arp concert 41-77 r4 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:3 5:4', vb='arp bassoon 48-63 r2 | - | - | - | 2:1 3:2 4:1', gl='arp harp 60-84 r4 | 2:1 4:2 | 3:3',
  k='kit mallet 0:.4 3:.2 | mallet 0:.4', k2='kit giant 0:.5 3:.3 ; frame 2:.25 4:.3 5:.15 ; shake 0:.15 2:.12 4:.15',
  form='''
  i : - / pr k / dyn=.55
  A : ~cello-1 / pr k / 
  A : ~bassoon / pr vb k / drone=cello:f2,c3
  B : ~viola / hp k2 / bass pad=soft
  A : ~bone / gr k / bass dyn=.85
  B : ~clarinet+cello / hp gl k / bass pad=high
  A : ~horn+viola / pr hp k2 / bass pad=low
  B : ~violins+horn-1 / hp gl k2 / bass pad=low ans=bone:44-56 swell
  A : ~cello-1 / pr / dyn=.6''', end='concert', roll=.13)

piece('colosseum-8', 'Triumphal March, Slightly Too Long', 'the last elephants are still coming through when the first are at dinner',
  speed=.225, size=8, beat=2, key='Eb major', lilt=(0, .04), hall=(2., .95), orn=.05,
  A='bb4:2 bb4 bb4 eb5:4 | d5:2 c5:2 bb4:4 | c5:2 c5 c5 f5:2 eb5:2 | d5:6 -:2 | eb5:2 eb5 f5 g5:4 | f5:2 eb5:2 c5:4 | ab4:2 c5:2 bb4:2 d5:2 | eb5:6 -:2',
  B='g5:4 f5:2 eb5:2 | f5:4 bb4:4 | eb5:4 d5:2 c5:2 | d5:8 | c5:4 eb5:2 ab5:2 | g5:4 eb5:4 | f5:2 d5:2 c5:2 a4:2 | bb4:8',
  C='c5:3 d5 eb5:2 c5:2 | b4:4 g4:4 | ab4:3 bb4 c5:2 f5:2 | d5:8 | eb5:3 f5 g5:2 eb5:2 | c5:4 ab4:4 | g4:2 c5:2 b4:2 d5:2 | c5:8',
  a='Eb Bb F7 Bb Eb Ab Ab/Bb Eb', b='Eb Bb Cm Bb Ab Eb F7 Bb', c='Cm G Fm G Cm Ab Cm/G Cm', i='Eb Ab F7 Bb',
  om='arp tuba 27-44 r1.3 | 0:0 4:1', st='stab hstac:55-67 bstac:46-58 | 2:.6 6:.6 | 2:.6 3:.35 6:.6', vs='arp vspic 60-79 r1 | 0:0 2:1 3:2 4:3 6:2 7:1', cb='arp cspic 39-55 r1 | 0:0 2:1 4:0 6:1', wd='arp clarinet 58-75 r1 | - | 4:1 5:2 6:3 7:2',
  k='kit rope 0:.4 2:.3 3:.2 4:.4 6:.3 7:.2 ; mallet 0:.4', k2='kit giant 0:.65 4:.5 ; rope 0:.5 2:.35 3:.25 4:.5 5:.2 6:.4 7:.35 ; tamb 2:.3 6:.4', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.8 7:.7 ; giant 0:.7 4:.7 ; cymbal 0:.15',
  form='''
  i : - / om k / dyn=.65
  A : trumpet-1 / om k / 
  A : trumpet-1+horn-1 / om st k2 / fill=f
  B : ~violins / vs om k2 / bass pad=soft
  C : ~clarinet / cb k / bass pad=soft dyn=.8
  C : ~viola+oboe / cb wd k / bass pad=high dyn=.85
  A : flute>bassoon>ostac>horn-1 / om k / dyn=.85 fill=f
  B : ~cello+horn / vs cb k2 / bass pad=soft
  A+2 : violins+trumpet-1 / om vs st k2 / bass=bass:0,4 pad=low fill=f
  B+2 : violins+trumpet-1 / om vs wd k2 / bass=bass:0,4 pad=brass ans=bone:46-58
  A : horn-1 / om k / dyn=.65''', end='concert', roll=.06)

piece('colosseum-9', 'The Snake Dancer’s Third Encore', 'the snake has gone home; she has not noticed, or is being kind',
  speed=.21, size=8, beat=2, key='A hijaz', lilt=(0, .1), hall=(1.5, .95), orn=.4,
  A='e5:2 f5 e5 d5 c#5 bb4 c#5 | d5:3 c#5 bb4:4 | a4 bb4 c#5 d5 e5:2 c#5:2 | bb4:4 a4:4 | g5:2 f5 e5 f5 e5 d5 c#5 | d5:3 e5 f5:4 | e5 d5 c#5 bb4 c#5 bb4 a4 g4 | a4:6 -:2',
  B='a5:3 g5 f5:2 e5:2 | f5 e5 d5 e5 f5:4 | g5:3 f5 e5:2 d5:2 | c#5 d5 e5 f5 e5:4 | bb5:3 a5 g5:2 f5:2 | e5:2 d5 c#5 d5:4 | bb4 c#5 d5 e5 f5 e5 c#5 bb4 | a4:8',
  a='A Gm A Bb/A Gm Dm A/Gm A', b='Dm Dm Gm A Gm Dm Gm/A A', i='A Bb Gm A',
  l='hand lute | 0b 2s.7 3s.5 4f 6s', gt='arp gut 45-66 r2 | 0:0 1:1 3:2 4:3 6:1', bs='arp apizz 45-62 r1 | 0:0 3:1 4:0 6:2', zt='arp zither 57-81 r1.5 | - | - | 4:2 5:3 6:4 7:3 | -',
  k='kit tumba 0:.6 3:.3 4:.45 ; quinto 2:.3 6:.35 7:.25', k2='kit frame 0:.75 3:.35 4:.55 ; quinto 1:.15 2:.4 5:.2 6:.45 7:.35 ; tamb 0:.2 2:.3 4:.25 6:.4 7:.2',
  form='''
  i : - / bs k / dyn=.6
  A : ~oboe / bs k / drone=cello:a2,e3
  A : ~oboe / l bs k / drone=cello:a2,e3
  B : ~viola / l gt k2 / bass=bass:0,4
  A : clarinet / gt zt k / drone=cello:a2,e3
  B : fiddle / l bs k2 / bass=bass:0,4 pad=soft
  A : zither>recorder>pluck>bassoon / k / drone=cello:a2,e3 orn=.2
  A : ~violins / l zt bs k2 / bass=bass:0,4
  B+3 : ~violins+oboe / l gt bs k2 / bass=bass:0,4 pad=low ans=bone:46-58
  A : ~oboe / bs k / drone=cello:a2,e3 dyn=.7''', end='lute', roll=.05)

piece('colosseum-10', 'Two Chariots, One Corner', 'left, left, left, and then the interesting bit',
  speed=.142, size=8, beat=2, key='B minor', hall=(1.6, .95), orn=.05,
  A='b4 c#5 d5 b4 f#5:2 d5:2 | e5 d5 c#5 e5 d5:4 | b4 c#5 d5 e5 f#5:2 a5:2 | g5 f#5 e5 d5 c#5:4 | b4 c#5 d5 b4 f#5:2 b5:2 | a5 g5 f#5 e5 d5:4 | e5 g5 f#5 e5 d5 c#5 a#4 c#5 | b4:4 b4:4',
  B='d5:4 a5:4 | g5:4 f#5:2 e5:2 | f#5:4 d5:4 | c#5:8 | e5:4 g5:4 | f#5:4 b5:4 | a#5:2 f#5:2 e5:2 c#5:2 | b4:8',
  a='Bm A/D Bm Em/F# Bm A/D Em/F# Bm', b='D Em Bm F# Em Bm F# Bm', i='Bm G Em F#',
  o1='arp cspic 40-57 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:0', o2='arp vspic 59-76 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', bp='arp bspic 28-42 r1 | 0:0 3:0 6:1', br='stab hstac:54-66 bstac:47-59 | 0:.7 3:.5 6:.6 | 0:.7', xy='arp xylo 71-90 r1 | - | 0:3 1:2 2:1 3:0 | - | -',
  k='kit rim 0:.4 1:.2 2:.3 3:.25 4:.4 5:.2 6:.35 7:.25 ; giant 0:.5', k2='kit giant 0:.75 3:.45 6:.5 ; rim 0:.45 1:.25 2:.35 3:.3 4:.45 5:.25 6:.4 7:.35 ; clap 2:.3 6:.4 ; tamb 4:.35', f='kit rim 0:.5 1:.5 2:.6 3:.6 4:.7 5:.7 6:.85 7:.85 ; giant 0:.8 2:.6 4:.8 6:.8 ; brake 0:.25 4:.25',
  form='''
  i : - / o1 k / dyn=.65
  A : clarinet / o1 k / 
  A : viola+clarinet-1 / o1 bp k / fill=f
  B : ~horn / o1 o2 k2 / bass=bass:0,4
  A : violins / o1 br k2 / bass=bass:0,4
  B : ~cello / o2 xy k / bass=bass:0,4 pad=high dyn=.85 fill=f
  A : trumpet-1 / o1 bp br k2 / bass=bass:0,4
  A : fstac>gstac>kstac>pizz / k / orn=0 fill=f
  B : ~violins / o1 o2 bp k2 / bass=bass:0,4 pad=low ans=horn:54-66
  A : violins+oboe / o1 br xy k2 / bass=bass:0,4 fill=f
  B+2 : ~violins+trumpet-1 / o1 o2 bp k2 / bass=bass:0,4 pad=brass
  A+2 : violins+trumpet-1 / o1 o2 br k2 / bass=bass:0,4 pad=low fill=f
  A+2 : clarinet+viola / o1 k / bass=bass:0,4 dyn=.75''', end='pizz', roll=.03)

piece('colosseum-11', 'The Sword Is Only Borrowed', 'he will need it back by Thursday, clean',
  speed=.24, size=7, beat=2, key='D minor', hall=(1.9, .9), sway=.03, orn=.1,
  A='d4:2 f4:2 a4:3 | g4 a4 bb4 g4 a4:3 | d4:2 f4:2 c5:3 | bb4 a4 g4 f4 g4:3 | a4:2 d5:2 e5 f5 e5 | d5:2 c5:2 a4:3 | bb4 a4 g4 f4 e4:2 c#4 | d4:7',
  B='f5:4 e5 d5 c5 | d5:2 bb4:2 g4:3 | e5:4 d5 c5 bb4 | c5:2 a4:2 f4:3 | g4:2 bb4:2 d5 f5 d5 | e5:2 c#5:2 a4:3 | d5:2 g4:2 bb4 a4 c#5 | d5:7',
  a='Dm Gm/A F C/Gm Dm F Gm/A Dm', b='Dm Gm C F Gm A Gm/A Dm', i='Dm C Bb A',
  o='arp cspic 38-55 r1 | 0:0 2:1 4:0 5:2 6:1', l='hand lute | 0b 2s 4b 5s.6 6s.8', hp='arp harp 38-77 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:3', br='stab horn:53-65 bone:46-58 | - | 4:.6 5:.4 6:.5', mr='arp marimba 50-72 r1 | 0:0 1:2 3:1 4:3 6:2',
  k='kit frame 0:.55 4:.4 ; rim 2:.25 5:.2 6:.3', k2='kit giant 0:.6 4:.45 ; rope 0:.35 2:.35 3:.2 4:.4 5:.3 6:.4 ; tamb 2:.25 4:.3 6:.3',
  form='''
  i : - / o k / dyn=.6
  A : horn-1 / o k / 
  A : ~viola+horn-1 / o l k / bass=bass:0,4
  B : ~oboe / l hp k2 / bass=bass:0,4 pad=soft
  A : cello / o mr k / bass=bass:0,4
  B : ~trumpet-1 / l br k2 / bass=bass:0,4 pad=soft
  A : bassoon>clarinet>pluck>bone / k / drone=cello:d2,a2
  B : ~violins / hp mr k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : violins+horn-1 / o l br k2 / bass=bass:0,4 pad=low
  B+2 : ~violins+trumpet-1 / l hp br k2 / bass=bass:0,4 pad=brass
  A : horn-1 / o k / dyn=.65''', end='lute', roll=.08)

piece('colosseum-12', 'Water Day', 'once a year they flood it for the ships, and the frogs move in and win',
  speed=.19, size=9, beat=3, key='G major', cut=3, lilt=(0, .03, .03), hall=(1.7, .95), orn=.2,
  A='g4 b4 d5 g5:3 f#5:3 | e5 d5 b4 d5:3 -:3 | c5 e5 g5 c6:3 b5:3 | a5 g5 e5 a5:3 -:3 | b5 a5 g5 f#5 e5 d5 e5:3 | d5 c5 b4 a4 b4 c5 b4:3 | e5 d5 c5 b4 a4 g4 a4 f#4 a4 | g4:6 -:3',
  B='b4:3 d5:3 g5:3 | f#5:3 a5:3 d5:3 | e5:3 g5:3 c5:3 | b4:6 d5:3 | c5:3 e5:3 a5:3 | g5:3 e5:3 b4:3 | a4:3 c#5:3 e5:3 | d5:9',
  a='G/G/D Em/G/G C/C/G Am/Am/D G/D/C D/D/G C/Em/D G', b='G D C G Am Em A D', i='G C Am D',
  hp='arp harp 43-79 r2 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:2', pz='arp pizz 43-59 r1 | 0:0 3:1 6:2', fg='arp bassoon 43-58 r1 | - | 6:0 7:0:.6 8:1 | - | 6:1 7:1:.6 8:0', kb='arp kalimba 62-81 r2 | 1:2 4:3 7:4 | 2:3 5:2 8:1',
  k='kit block 0:.2 3:.2 6:.2 ; tap 2:.15 5:.15 8:.2 | block 0:.2 3:.2 ; slot 6:.25 7:.15 8:.25', k2='kit frame 0:.6 3:.4 6:.45 ; tap 2:.25 5:.25 8:.3 ; shake 0:.25 1:.12 2:.15 3:.22 4:.12 5:.15 6:.22 7:.12 8:.15 ; slot 7:.2 ; tamb 3:.2 6:.25',
  form='''
  i : - / pz k / dyn=.6
  A : flute / pz fg k / 
  A : clarinet / pz kb fg k / 
  B : ~violins / hp k2 / bass=bass:0,3,6 pad=soft
  A : tuba+pizz / fg k / dyn=.85 orn=.05
  B : ~horn / hp kb k / bass=bass:0,6 pad=soft
  A : ocarina>recorder>vpizz>piccolo-1 / k pz / orn=.1
  A : violins / hp pz fg k2 / bass=bass:0,3,6 pad=soft
  B+2 : ~violins+trumpet-1 / hp kb k2 / bass=bass:0,3,6 pad=low ans=bone:47-59
  A+2 : violins+flute / hp pz fg k2 / bass=bass:0,3,6 pad=low
  A : flute / pz fg k / dyn=.7''', end='harp', roll=.05)

piece('colosseum-13', 'The Trainer Limps, the Song Does Not', 'he beats time on the rail with his bad leg’s stick',
  speed=.2, size=10, beat=2, key='A dorian', cut=2, hall=(1.7, .95), orn=.15,
  A='a4:2 c5 d5 e5:2 d5 c5 a4:2 | b4:2 d5 b4 g4:4 -:2 | a4:2 c5 d5 e5:2 g5 e5 d5:2 | e5:6 -:4 | f#5:2 e5 d5 e5:2 c5 b4 a4:2 | g4:2 b4 d5 g5:4 -:2 | f#5:2 e5 d5 c5:2 b4 a4 g4:2 | a4:6 -:4',
  B='e5:4 a5:2 g5:4 | f#5:4 d5:2 a4:4 | c5:4 e5:2 g5:4 | b4:8 -:2 | a5:4 e5:2 c5:4 | d5:4 f#5:2 a5:4 | g5:4 e5:2 b4:4 | a4:8 -:2',
  a='Am G Am/C Am/Em D/Am G D/G Am', b='Am D C G Am D Em/G Am', i='Am G D Am',
  st='arp gstac 40-57 r1 | 0:0 3:1 4:0 6:2 8:1 | 0:0 4:1 6:0 9:2', l='hand lute | 0b 2s.6 4s 6b 8s', hp='arp harp 45-79 r3 | 0:0 1:1 2:2 4:3 6:4 7:3 8:2', br='stab bstac:46-58 hstac:53-65 | - | 6:.7 8:.5',
  k='kit sticks 0:.45 4:.25 6:.4 ; frame 0:.4 6:.3', k2='kit giant 0:.6 6:.45 ; sticks 0:.35 4:.3 6:.4 ; rope 2:.3 3:.2 4:.3 8:.4 9:.3 ; tamb 4:.25 8:.35', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.7 8:.85 9:.85 ; giant 0:.7 6:.7',
  form='''
  i : - / k st / dyn=.65
  A : bassoon / st k / 
  A : horn-1+bassoon / l st k / bass=bass:0,6
  B : ~viola / l hp k2 / bass=bass:0,6 pad=soft fill=f
  A : pluck+oboe / st k / bass=bass:0,6
  B : ~trumpet-1 / l hp k2 / bass=bass:0,6 pad=soft
  A : cello>recorder>gstac>clarinet / st k / drone=cello:a2,e3 fill=f
  A+2 : violins+horn-1 / l st br k2 / bass=bass:0,6 pad=low
  B+2 : ~violins+trumpet-1 / l hp br k2 / bass=bass:0,6 pad=low ans=bone:46-58
  A : bassoon / st k / dyn=.7''', end='lute', roll=.05)

piece('colosseum-14', 'Oil on Bronze', 'the hour before; nobody speaks; somebody polishes the same shield again',
  speed=.36, size=8, beat=2, key='C# minor', hall=(2.4, .9), sway=.05, orn=0., slow=1.5, air=1.,
  A='g#4:4 c#5:4 | b4:3 a4 g#4:4 | f#4:4 a4:2 c#5:2 | g#4:8 | e5:4 d#5:2 c#5:2 | a4:3 b4 c#5:4 | f#4:2 g#4:2 d#5:2 c5:2 | c#5:8',
  B='c#5:4 e5:4 | f#5:3 e5 b4:4 | c#5:4 a4:4 | g#4:8 | a4:4 e5:4 | d#5:3 c#5 b4:4 | a4:2 c#5:2 f#5:2 e5:2 | d#5:8',
  a='C#m E/C#m F#m C#m C#m A F#m/G# C#m', b='C#m B F#m C#m A B F#m G#', i='C#m A F#m G#',
  sh='arp psaltery 61-80 r4 | 2:1 5:2 | 1:2 6:3', hp='arp concert 37-73 r6 | 0:0 1:1 2:2 4:3 | 0:0 3:2 6:4', gl='arp glass 72-87 r8 | 0:1 | - | 3:2 | -', lo='arp tuba 28-41 r4 | 0:0 | 0:0 5:1',
  k='kit glint 4:.08 | mallet 0:.25', k2='kit giant 0:.4 5:.25 ; frame 3:.18 ; shake 2:.1 6:.13',
  form='''
  i : - / lo gl / dyn=.5
  A : ~horn-1 / lo sh k / 
  A : ~clarinet / hp sh k / bass
  B : ~cello / hp k2 / bass pad=high
  A : ~bone / lo gl k / pad=dark dyn=.85
  B : ~viola+cello-1 / hp sh k2 / bass pad=soft
  A : ~violins+horn-1 / hp lo k2 / bass pad=low swell
  A : ~horn-1 / lo sh / dyn=.55''', end='concert', roll=.18)

piece('colosseum-15', 'Free Olives with Every Defeat', 'a food stall song, for people who back the wrong man',
  speed=.186, size=6, beat=3, key='F major', lilt=(0, .03, .05), hall=(1.3, 1.), orn=.3,
  A='c5 d5 c5 a4:2 f4 | bb4 c5 bb4 g4:3 | c5 d5 c5 f5:2 a5 | g5 f5 e5 c5:3 | d5 e5 d5 bb4:2 d5 | c5 d5 c5 a4:3 | bb4 a4 g4 e4 g4 bb4 | a4:2 f4 f4:3',
  B='f5:2 a5 g5 f5 e5 | f5:2 d5 bb4:3 | e5:2 g5 f5 e5 d5 | e5:2 c5 g4:3 | f5:2 a5 c6 a5 f5 | g5:2 bb5 g5:3 | f5 e5 d5 c5 bb4 e5 | f5:3 c5:3',
  C='a4:3 d5:3 | c#5:2 d5 e5:3 | f5:3 e5:2 d5 | a4:6 | bb4:3 d5:3 | g5:2 f5 d5:3 | c#5:2 e5 a4:2 c#5 | d5:6',
  a='F Gm F C Bb F C F', b='F Bb C C F Gm C F', c='Dm A Dm Dm/A Gm Gm A Dm', i='F Bb C F',
  l='hand lute | 0b 2s.6 3s 5s.6', pz='arp pizz 41-58 r1 | 0:0 3:1', wd='arp clarinet 58-74 r1 | 0:0 2:1 3:2 5:1', mb='arp marimba 53-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1',
  k='kit tamb 0:.25 2:.15 3:.25 5:.18 ; frame 0:.55 3:.35', k2='kit frame 0:.75 2:.3 3:.5 5:.35 ; tamb 0:.3 1:.13 2:.2 3:.35 4:.13 5:.25 ; clap 3:.3', f='kit frame 0:.6 1:.5 2:.6 3:.8 5:.7 ; tamb 0:.4 1:.4 2:.4 3:.5 4:.5 5:.5',
  form='''
  i : - / pz k / dyn=.65
  A : recorder / pz k / 
  A : clarinet+recorder-1 / l pz k / bass=bass:0,3 fill=f
  B : fiddle / l wd k2 / bass=bass:0,3
  C : ~oboe / l k / bass=bass:0,3
  C : ~cello+viola / l mb k / bass=bass:0,3 pad=high
  A : pipes / pz k / drone=cello:f2,c3 fill=f
  B : fiddle+tin / l mb k2 / bass=bass:0,3
  A : tuba-1>piccolo>gstac>vpizz / k pz / orn=.05
  C+2 : ~violins+trumpet-1 / l mb k2 / bass=bass:0,3 pad=soft
  A+2 : fiddle+clarinet / l wd k2 / bass=bass:0,3 fill=f
  B+2 : violins+fiddle+tin / l wd mb k2 / bass=bass:0,3 pad=low ans=horn:53-65
  A+2 : recorder+pluck / l pz k / bass=bass:0,3 dyn=.8
  A+2 : fiddle+recorder / l wd k2 / bass=bass:0,3''', end='lute', roll=.02)

piece('colosseum-16', 'Statue of a Man Who Ran Away', 'he lived to be ninety, and paid for it himself',
  speed=.25, size=8, beat=2, key='G major', lilt=(0, .08), hall=(1.9, .95), orn=.1, sway=.02,
  A='d4:3 g4 b4:2 a4:2 | g4:2 e4:2 d4:4 | e4:3 a4 c5:2 b4:2 | a4:6 -:2 | b4:3 d5 g5:2 f#5:2 | e5:2 c5:2 a4:4 | b4:2 a4:2 g4:2 f#4:2 | g4:6 -:2',
  B='e5:3 f#5 g5:2 e5:2 | d5:3 c5 b4:4 | c5:3 d5 e5:2 c5:2 | b4:4 d5:4 | e5:3 f#5 g5:2 b5:2 | a5:3 g5 e5:4 | d5:2 c#5:2 e5:2 g5:2 | f#5:6 -:2',
  a='G Em/G Am D G Am G/D G', b='Em G C G Em C A7 D', i='G C D G',
  tu='arp tuba 28-45 r1.4 | 0:0 4:1', pz='arp vpizz 59-78 r1 | 2:1 6:2 | 2:2 5:1 6:3', hp='arp harp 43-74 r3 | 0:0 2:2 3:3 4:4 6:3', wd='arp bassoon 43-59 r1 | - | 4:0 5:1 6:2 7:1',
  k='kit rope 0:.22 2:.18 4:.22 6:.18 7:.12', k2='kit mallet 0:.4 ; rope 0:.3 2:.25 3:.15 4:.3 6:.28 7:.2 ; tamb 2:.15 6:.22',
  form='''
  i : - / tu k / dyn=.6
  A : bassoon / tu k / 
  A : horn-1 / tu pz k / 
  B : ~violins / hp k2 / bass=bass:0,4 pad=soft
  A : trumpet-1 / tu wd k2 / 
  B : ~clarinet+cello-1 / hp pz k / bass=bass:0,4 pad=high dyn=.85
  A : tuba / k pz / orn=.05 dyn=.85
  A+2 : ~violins+horn-1 / tu hp k2 / pad=low
  B+2 : ~violins+trumpet-1 / hp wd k2 / bass=bass:0,4 pad=wide ans=bone:47-59
  A : bassoon / tu k / dyn=.65''', end='harp', roll=.07)

piece('colosseum-17', 'Drums Under the Sand', 'the ones below keep the beat for the ones above, and never see who wins',
  speed=.168, size=8, beat=2, key='D minor', hall=(2., .9), orn=.05,
  A='d4:2 -:1 d4 f4 d4 a4:2 | g4 f4 d4 f4 c4:4 | d4:2 -:1 d4 f4 a4 c5:2 | a4:6 -:2 | d5:2 -:1 d5 c5 a4 c5:2 | bb4 a4 g4 bb4 a4:4 | g4 f4 d4 f4 g4 a4 e4 c4 | d4:6 -:2',
  B='a4:4 d5:4 | f5:4 e5:2 c5:2 | d5:4 bb4:4 | a4:8 | c5:4 f5:4 | g5:4 f5:2 d5:2 | e5:2 c5:2 bb4:2 g4:2 | a4:8',
  a='Dm Dm/C Dm Dm Dm Gm/Dm Gm/C Dm', b='Dm F Bb Dm F Gm C Dm', i='Dm C Bb C',
  o='arp cspic 38-53 r1 | 0:0 1:0 3:1 4:0 6:0 7:2', bp='arp bspic 26-38 r1 | 0:0 3:0 6:0', vs='arp vspic 62-77 r1 | 2:1 5:2 7:1 | 1:2 3:1 6:3', br='stab bone:46-58 horn:53-65 | 0:.7 | - | 0:.7 3:.5 6:.7 | -', hp='arp concert 38-74 r3 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit giant 0:.7 3:.45 6:.5 ; rope 4:.3 7:.25', k2='kit giant 0:.85 1:.3 3:.55 6:.6 ; rope 2:.4 4:.4 5:.3 7:.4 ; rim 0:.3 2:.3 4:.3 6:.3', k3='kit giant 0:.95 1:.35 3:.6 5:.3 6:.7 ; rope 0:.4 2:.5 3:.3 4:.5 5:.4 6:.4 7:.55 ; rim 0:.35 1:.2 2:.35 3:.2 4:.35 5:.2 6:.35 7:.25 ; clap 4:.35 ; tamb 2:.25 6:.35', f='kit giant 0:.6 1:.6 2:.7 3:.7 4:.8 5:.8 6:.9 7:.9 ; rope 0:.5 2:.6 4:.7 6:.8',
  form='''
  i : - / k / dyn=.7
  i : - / k2 bp / dyn=.75
  A : horn-1 / k bp / fill=f
  A : bone+horn-1 / o k2 / bass=bass:0,3,6
  B : ~viola+cello / o k / pad=soft
  A : ostac+gstac / bp k2 / orn=0 fill=f
  B : ~trumpet-1 / o vs k2 / bass=bass:0,3,6 pad=soft
  i : - / k3 / dyn=.8
  A : violins / o vs br k3 / bass=bass:0,3,6 fill=f
  B : ~cello / hp / pad=high dyn=.75
  B+2 : ~violins+horn-1 / o vs hp k3 / bass=bass:0,3,6 pad=low
  A+2 : violins+trumpet-1+bone / o vs br k3 / bass=bass:0,3,6 pad=brass fill=f
  A : horn-1 / k bp / dyn=.75''', end='concert', roll=.05)

piece('colosseum-18', 'The Seamstress of the Purple Banners', 'she signs each one, on the inside, where only the wind reads',
  speed=.33, size=6, beat=2, key='E major', hall=(2.3, .95), sway=.08, orn=.2, slow=1.5, air=1.,
  A='g#4:2 b4:2 e5:2 | d#5:3 c#5 b4:2 | a4:2 c#5:2 e5:2 | b4:6 | c#5:2 e5:2 g#5:2 | f#5:3 e5 c#5:2 | b4:2 a4:2 f#4:2 | e4:6',
  B='b5:4 g#5:2 | a5:3 g#5 f#5:2 | e5:4 c#5:2 | f#5:6 | g5:4 e5:2 | f#5:3 g5 a5:2 | g#5:2 e5:2 d#5:2 | e5:6',
  a='E B/G#m/G#m A E C#m F#m B E', b='E A A/C#m/C#m B C D E/B/B E', i='E A C#m B',
  gt='arp gut 40-68 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 5:1', hp='arp harp 40-76 r5 | 0:0 1:2 2:3 3:4 4:5 | 0:0 2:3 4:4', ps='arp zither 64-83 r4 | - | 3:1 4:2 | - | 1:3 2:2 3:1', vb='arp vibes 59-80 r5 | 0:1 | 3:2',
  k='kit frame 0:.25 | -', k2='kit frame 0:.4 4:.2 ; tamb 2:.1 4:.13 ; shake 0:.12 3:.1',
  form='''
  i : - / gt / dyn=.55
  A : ~oboe / gt k / 
  A : ~viola / gt ps k / bass
  B : ~clarinet / hp vb k / bass pad=soft
  A : ~flute-1 / gt ps / bass pad=high dyn=.9
  B : ~violins / hp gt k2 / bass pad=low ans=horn:52-64
  A : ~cello+oboe / hp ps vb k2 / bass pad=soft
  A : ~horn-1 / gt / dyn=.7''', end='harp', roll=.14)

piece('colosseum-19', 'The Betting Slip Says Otherwise', 'read it again, slowly, with your thumb off the number',
  speed=.17, size=7, beat=2, key='D dorian', hall=(1.3, 1.), orn=.2,
  A='a4 d5 f5 d5 e5:2 c5 | d5 c5 a4 g4 a4:3 | f4 a4 d5 a4 b4:2 g4 | a4:4 -:3 | a4 d5 f5 a5 g5:2 e5 | f5 e5 d5 c5 d5:3 | e5 c5 g4 c5 d5 c5 a4 | d5:4 -:3',
  B='f5:4 g5 f5 e5 | f5:2 d5:2 a4:3 | c5:4 e5 d5 c5 | d5:2 b4:2 g4:3 | a4:4 c5 d5 f5 | g5:2 e5:2 c5:3 | e5:2 g5:2 f5 e5 c5 | a4:7',
  a='Dm Dm/F Dm/G Am Dm Dm C Dm', b='Dm Dm C G F C C Am', i='Dm G C Am',
  gs='arp gstac 41-57 r1 | 0:0 2:1 4:0 6:2', l='hand lute | 0b 2s 4b 5s 6s.5', cl='arp clarinet 57-74 r1 | - | 4:1 5:2 6:3', xy='arp vpizz 62-81 r1 | 1:1 2:2 3:3 5:2 | 0:3 2:2 4:1 6:2', bn='arp bassoon 38-53 r1 | 0:0 4:1',
  k='kit sticks 0:.3 2:.2 4:.3 6:.2 ; frame 0:.35 4:.25', k2='kit frame 0:.7 2:.25 4:.5 ; clap 2:.25 6:.3 ; tamb 0:.2 1:.12 2:.18 4:.25 5:.12 6:.2 ; tap 3:.25 5:.25', f='kit tap 0:.4 1:.4 2:.5 3:.5 4:.6 5:.65 6:.75 ; frame 0:.6 4:.6',
  form='''
  i : - / gs k / dyn=.65
  A : clarinet / gs k / 
  A : clarinet+pluck / l gs k / fill=f
  B : ~cello / l xy k / bass=bass:0,4
  A : fiddle / l cl k2 / bass=bass:0,4
  B : horn-1 / gs xy k2 / bass=bass:0,4 pad=soft fill=f
  A : bassoon>piccolo-1>tuba>recorder / k bn / orn=.05
  B : ~oboe+viola / l gs k / bass=bass:0,4 pad=high
  A : pluck+recorder / bn xy k2 / fill=f
  B+2 : ~violins+trumpet-1 / l xy gs k2 / bass=bass:0,4 pad=low
  A+2 : violins+clarinet / l gs cl k2 / bass=bass:0,4 pad=low fill=f
  A+2 : fiddle+recorder / l bn k2 / bass=bass:0,4
  A : clarinet / gs k / dyn=.75''', end='lute', roll=.03)

piece('colosseum-20', 'Sunset on the Cheap Seats', 'the best view in the city, and no one up here can see the fight',
  speed=.3, size=9, beat=3, key='F major', cut=3, hall=(2.2, .95), sway=.06, orn=.1, slow=1.4, air=1.,
  A='a4:3 c5:3 f5:3 | e5:2 d5 c5:6 | d5:3 bb4:3 d5:3 | c5:9 | f5:3 g5:3 a5:3 | g5:2 f5 d5:6 | c5:3 bb4:3 g4:3 | a4:9',
  B='d5:3 f5:3 a5:3 | g5:3 e5:3 c5:3 | f5:3 d5:3 bb4:3 | a4:6 c5:3 | bb4:3 d5:3 g5:3 | f5:3 a5:3 c5:3 | d5:3 g4:3 e5:3 | f5:9',
  a='F C Bb F F Bb C F', b='Dm C Bb F Gm F Gm/C/C F', i='F Bb Dm C',
  gt='arp gut 41-69 r3 | 0:0 1:1 2:2 3:3 5:4 6:3 | 0:0 3:3 4:4 6:2', hp='arp harp 41-77 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 3:3 6:5', vb='arp vibes 57-79 r5 | - | 3:1 6:2 | - | 0:3 6:1', wd='arp clarinet 55-70 r2 | - | 6:1 7:2 8:3',
  k='kit frame 0:.16 6:.1', k2='kit frame 0:.35 3:.15 6:.22 ; tamb 6:.1 ; shake 0:.1 2:.07 3:.1 5:.07 6:.1 8:.08',
  form='''
  i : - / gt / dyn=.55
  A : ~trumpet-1 / gt k / 
  A : ~cello / gt vb k / bass=bass:0,6
  B : ~oboe / hp k / bass=bass:0,6 pad=soft
  A : ~clarinet / gt wd k / bass=bass:0,6 pad=high
  B : ~violins / hp vb k2 / bass=bass:0,6 pad=low
  A : ~violins+horn-1 / hp gt k2 / bass=bass:0,6 pad=wide ans=bassoon:46-58
  A : ~trumpet-1 / gt vb / dyn=.6''', end='gut', roll=.13)

piece('colosseum-21', 'The Referee Blinked', 'and there are forty thousand witnesses, all of them wrong',
  speed=.152, size=8, beat=2, key='E minor', hall=(1.4, .95), orn=.1,
  A='e4 g4 b4 e5 d5 b4 g4 b4 | a4:2 c5 b4 a4:2 e4:2 | e4 g4 b4 e5 f#5 e5 d5 b4 | e5:4 b4:4 | g5 f#5 e5 d5 e5:2 b4:2 | c5 d5 e5 c5 a4:4 | b4 a4 g4 f#4 a4 g4 f#4 d#4 | e4:4 -:4',
  B='b4:3 c5 b4:2 g4:2 | a4:3 b4 a4:2 e4:2 | c5:3 d5 e5:2 g5:2 | f#5:4 d#5:4 | e5:3 f#5 g5:2 b5:2 | a5:3 g5 e5:4 | c5 e5 a5 g5 f#5 d#5 b4 a4 | b4:8',
  a='Em Am Em Em Em Am B Em', b='Em Am C B Em Am Am/B B', i='Em C Am B',
  cs='arp cspic 40-55 r1 | 0:0 2:0 3:1 4:0 6:0 7:1', vs='arp vspic 59-78 r1 | 1:1 2:2 5:2 6:3 | 0:3 2:2 4:1 6:2 7:3', bn='arp bstac 40-55 r1 | 0:0 4:1', hs='stab hstac:52-64 bstac:47-59 | - | 4:.7 6:.5 | - | 0:.7', hp='arp concert 40-71 r3 | 0:0 1:1 2:2 3:3 4:4 6:3',
  k='kit rope 0:.25 2:.2 3:.15 4:.25 6:.2 7:.15 ; frame 0:.4 4:.3', k2='kit giant 0:.65 3:.3 4:.5 ; rope 0:.25 1:.15 2:.35 3:.2 4:.3 5:.18 6:.45 7:.28 ; tamb 2:.2 6:.25', f='kit rope 0:.4 1:.4 2:.5 3:.5 4:.6 5:.65 6:.75 7:.8 ; giant 0:.7 4:.7 6:.8',
  form='''
  i : - / bn k / dyn=.7
  A : gstac / bn k / orn=0
  A : fiddle-1+gstac / cs k / fill=f
  B : ~clarinet / cs vs k / bass=bass:0,4
  A : bassoon+pizz / cs k / 
  B : ~horn / hp cs k2 / bass=bass:0,4 pad=soft fill=f
  A : tuba>oboe>bone>flute / k bn / orn=.05
  B : ~cello / hp k / pad=high dyn=.85
  A+3 : fiddle / cs vs hs k2 / bass=bass:0,4 fill=f
  B+3 : ~violins / hp cs vs k2 / bass=bass:0,4 pad=soft
  A+3 : violins+trumpet-1 / cs vs hs k2 / bass=bass:0,4 pad=low fill=f
  B+3 : ~violins+horn-1 / hp cs vs k2 / bass=bass:0,4 pad=low
  A+3 : violins+clarinet / cs bn hs k2 / bass=bass:0,4
  A : gstac+bassoon / bn k / orn=0 dyn=.75''', end='concert', roll=.04)

piece('colosseum-22', 'Ballad of the Lost Sandal', 'she threw it at the winner; he has kept it ever since',
  speed=.27, size=8, beat=2, key='G dorian', lilt=(0, .06), hall=(1.8, 1.), sway=.04, orn=.25,
  A='d5:3 c5 bb4:2 g4:2 | a4:2 bb4:2 c5:4 | d5:3 f5 e5:2 c5:2 | d5:6 -:2 | g5:3 f5 d5:2 bb4:2 | c5:2 d5:2 f5:4 | e5:2 c5:2 a4:2 f4:2 | g4:6 -:2',
  B='bb4:3 d5 g5:4 | f5:2 e5:2 c5:4 | bb4:3 d5 f5:2 bb5:2 | a5:6 -:2 | g5:3 a5 bb5:2 g5:2 | f5:2 d5:2 c5:4 | bb4:2 c5:2 d5:2 a4:2 | g4:8',
  a='Gm F Bb/C Gm Gm F C/F Gm', b='Gm C Bb F Gm Bb/F Gm/F Gm', i='Gm F C Gm',
  l='hand lute | 0b 2s.6 3s.4 4f 6s 7s.4', hp='arp harp 43-74 r4 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 5:4', gt='arp gut 50-72 r3 | 0:0 2:1 3:2 4:3 6:2', cl='arp bassoon 46-60 r2 | - | 4:0 6:1',
  k='kit frame 0:.25 4:.16 6:.1', k2='kit frame 0:.45 3:.2 4:.3 6:.15 ; tamb 2:.1 6:.14 ; shake 0:.12 2:.09 4:.13 6:.1',
  form='''
  i : - / l k / dyn=.6
  A : tenor / l k / 
  A : tenor+pizz / l gt k / bass
  B : ~viola / hp k / bass pad=soft
  A : oboe / l cl k / bass
  B : ~cello / hp gt k2 / bass pad=high
  A : ~horn / l gt k2 / bass pad=soft
  B : ~violins / hp l k2 / bass pad=low ans=clarinet:58-70
  A : fiddle+tenor / l gt k2 / bass pad=low
  A : tenor / l k / dyn=.7''', end='lute', roll=.08)

piece('colosseum-23', 'Elephants, Unimpressed', 'forty of them; not one looked up',
  speed=.21, size=8, beat=2, key='C mixo', lilt=(0, .1), hall=(1.6, .95), orn=.1,
  A='c4:2 e4 g4 bb4:2 a4:2 | g4 a4 g4 e4 c4:4 | f4:2 a4 c5 d5:2 c5:2 | g4:6 -:2 | c5:2 bb4 a4 g4:2 e4:2 | f4 g4 a4 f4 d4:4 | bb3:2 d4 f4 a4:2 f4:2 | c4:6 -:2',
  B='e5:2 g5 e5 c5:2 g4:2 | f5:2 e5 d5 bb4:4 | c5:2 f5 a5 g5:2 f5:2 | e5:4 c5:4 | g5:2 e5 c5 bb5:2 a5:2 | a5 g5 f5 d5 f5:4 | d5:2 f5 bb5 a5:2 f5:2 | g5:8',
  a='C C F G C F/Dm Bb C', b='C Bb F C C Dm Bb G', i='C Bb F G',
  tb='arp tuba 29-46 r1.2 | 0:0 4:1 | 0:0 4:1 6:2', wd='arp clarinet 58-74 r1 | 2:1 6:1 | 2:2 5:1 6:3', gt='arp gut 52-72 r2 | 0:0 2:1 3:2 4:3 6:2 7:1', mb='arp balafon 55-76 r1 | 0:0 1:1 3:2 4:1 6:3 | 1:2 3:1 4:3 6:2 7:1',
  k='kit mallet 0:.4 4:.3 ; tamb 2:.15 6:.18', k2='kit giant 0:.65 4:.5 ; conga 2:.35 3:.2 6:.4 7:.25 ; tamb 2:.2 6:.25 ; shake 0:.16 1:.1 2:.16 3:.1 4:.18 5:.1 6:.18 7:.12', f='kit conga 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.7 ; giant 0:.6 4:.6',
  form='''
  i : - / tb k / dyn=.65
  A : tuba / k gt / orn=0
  A : bassoon / tb wd k / fill=f
  B : ~clarinet / tb gt k / 
  A : bone+bassoon / tb mb k2 / 
  B : tin-1 / gt mb k2 / bass=bass:0,4 fill=f
  A : pizz>piccolo>tuba>xylo / k gt / orn=.05
  B : ~viola+cello / gt wd k / bass=bass:0,4 pad=high dyn=.9
  A : horn+bassoon / tb mb k2 / pad=low fill=f
  B+2 : violins+recorder / tb gt mb k2 / pad=low ans=horn:50-62
  A : tuba / k gt / dyn=.8 orn=0''', end='gut', roll=.05)

piece('colosseum-24', 'A Garland Too Heavy for the Boy', 'he wears it to supper anyway, and to bed',
  speed=.24, size=6, beat=2, key='D major', hall=(1.9, 1.), sway=.05, orn=.2,
  A='f#5:2 a5:2 f#5:2 | e5:3 d5 b4:2 | d5:2 e5:2 f#5:2 | e5:6 | f#5:2 b5:2 a5:2 | f#5:3 e5 d5:2 | e5:2 c#5:2 a4:2 | d5:6',
  B='b4:3 c#5 d5:2 | f#5:3 e5 d5:2 | g5:3 f#5 e5:2 | a5:6 | b5:3 a5 g5:2 | f#5:3 d5 b4:2 | e5:2 f#5:2 g#5:2 | a5:6',
  a='D G D A Bm Bm A D', b='Bm Bm Em D G Bm E A', i='D Bm G A',
  gt='arp gut 45-71 r2.5 | 0:0 2:1 3:2 4:3 | 0:0 1:1 2:2 4:3 5:2', pz='arp pizz 38-55 r1 | 0:0', of='arp apizz 57-74 r1 | 2:1 4:2 | 2:2 4:1', hp='arp harp 43-78 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:3 4:5', gk='arp glock 81-96 r2 | - | - | - | 2:1 3:2 4:3',
  k='kit triangle 0:.07 ; tap 2:.12 4:.13', k2='kit frame 0:.45 ; tamb 2:.18 4:.2 ; tap 2:.18 4:.2 5:.1',
  form='''
  i : - / pz of k / dyn=.6
  A : recorder / pz of k / 
  A : oboe+recorder / pz of gt k / 
  B : ~cello / hp k / bass=bass:0 pad=soft
  A : clarinet / pz of gk k2 / 
  B : ~horn / hp of k2 / bass=bass:0 pad=high
  A : pluck>flute>bassoon>glock-1 / pz of k / orn=.1
  B : ~viola+clarinet / hp k / bass=bass:0 pad=soft
  A+3 : ~violins / hp of k2 / bass=bass:0 pad=low
  B+3 : ~violins+trumpet-1 / hp gt k2 / bass=bass:0 pad=low
  A+3 : violins+recorder / hp of gk k2 / bass=bass:0 pad=low
  A : recorder / pz of k / dyn=.7''', end='harp', roll=.07)

piece('colosseum-25', 'Sweeping Up the Rose Petals', 'after the last trumpet, one broom, and a lot of red',
  speed=.38, size=8, beat=2, key='B minor', hall=(2.8, .9), sway=.07, orn=.1, slow=1.6, air=1.2,
  A='f#5:4 d5:3 c#5 | b4:6 -:2 | g5:4 e5:3 d5 | c#5:6 -:2 | f#5:4 b5:3 a5 | g5:2 f#5:2 d5:4 | e5:2 d5:2 c#5:2 a#4:2 | b4:8',
  B='d5:4 g5:4 | f#5:3 e5 d5:4 | e5:4 a5:4 | g5:3 f#5 d5:4 | b4:4 e5:4 | d5:3 c#5 b4:4 | g4:2 b4:2 e5:2 d5:2 | c#5:8',
  a='Bm Bm Em F# Bm G F# Bm', b='G Bm A G Em Bm Em F#', i='Bm G Em F#',
  pi='arp piano 47-74 r5 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 5:4', hp='arp concert 35-71 r6 | 0:0 2:2 4:4 | 0:0 3:3 4:4', vb='arp vibes 59-80 r5 | - | 4:3 6:2 | - | 2:1 4:3', lo='arp cello 40-57 r5 | 0:0 | 0:1',
  k='kit shack 0:.06 4:.05 | -', k2='kit mallet 0:.25 ; shack 2:.06 6:.07',
  form='''
  i : - / pi / dyn=.5
  A : ~horn-1 / pi k / 
  A : ~viola / pi vb k / bass
  B : ~clarinet / hp lo k / bass pad=soft
  A : ~cello / pi vb / bass pad=high dyn=.9
  B : ~violins / hp pi k2 / bass pad=low
  A : ~oboe+viola / hp vb k2 / bass pad=dark
  A : ~trumpet-1 / pi / dyn=.6''', end='piano', roll=.18)

piece('colosseum-26', 'The Gate Goes Up on One Side Only', 'no trumpets today; the crowd drums on the benches and sings the count, and the sand answers',
  film=True, speed=.18, size=8, beat=2, key='E phrygian', hall=(2.4, .9), orn=0, sway=.015, slow=1.4, air=2.,
  A='e4:3 e4:3 f4:2 | e4:6 -:2 | g4:3 f4:3 e4:2 | d4:6 -:2 | e4:3 g4:3 a4:2 | b4:6 -:2 | c5:3 b4:3 a4:2 | b4:8',
  B='b4:4 c5:4 | d5:6 c5:2 | b4:4 a4:4 | b4:8 | e5:4 d5:4 | c5:4 a4:4 | f4:4 a4:4 | b4:8',
  C='e4 e4 g4 e4 f4 e4 d4:2 | e4 e4 g4 a4 b4:2 a4 g4 | a4 a4 c5 a4 b4 a4 g4:2 | f4 g4 f4 e4 d4:2 f4:2 | e4 e4 g4 e4 f4 e4 d4:2 | e4 g4 a4 b4 c5:2 b4 a4 | g4 f4 e4 d4 f4 e4 d4 f4 | e4:6 -:2',
  i='E5 E5 F E5', a='E5 E5 C G Em Em Am E5', b='Em/C G Em/Am Em C/G F Dm Em', c='Em Em Am Dm Em C Dm Em', z='E5 F E5 E5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 6:1', eng='arp cspic 40-59 r1 | 0:0 1:0 2:1 3:0 4:1 5:0 6:2 7:0', mid='arp aspic 55-71 r1 | 0:0 2:1 3:2 5:1 6:3',
  far='kit war 0:.8 3:.5 6:.5 | tenors 4:.4 6:.5 7:.4', k='kit war 0:1 3:.7 6:.8 ; clack 1:.25 2:.4 4:.5 5:.3 7:.4 ; clap 4:.6 | war 0:1 3:.7 ; tenors 5:.5 6:.6 7:.5 ; clack 1:.25 2:.4 4:.5 ; clap 4:.6',
  k2='kit war 0:1 3:.8 6:.9 ; sub 0:.7 ; tenors 1:.4 2:.6 4:.6 5:.4 7:.6 ; clack 0:.4 2:.4 4:.6 6:.4 ; clap 4:.8 | war 0:1 3:.8 4:.5 6:.9 ; sub 0:.7 ; tenors 1:.4 2:.6 5:.6 7:.7 ; clack 2:.4 4:.6 6:.4 7:.4 ; clap 4:.8 6:.5',
  solo='kit tenors 0:.8 1:.4 2:.5 3:.8 4:.4 5:.5 6:.9 7:.6 ; war 0:.8 6:.6 | war 0:1 2:.6 3:.9 5:.5 6:1 ; clack 1:.4 4:.6 7:.5 | tenors 0:.7 2:.5 3:.7 4:.5 5:.7 6:.8 7:.9 ; sub 0:.7 | war 0:1 1:.6 3:1 4:.7 6:1 7:.9 ; tenors 2:.6 5:.7',
  f='kit war 0:.9 2:.7 3:.8 5:.8 6:1 7:1 ; tenors 0:.6 1:.6 2:.7 3:.7 4:.8 5:.9 6:1 7:1 ; sub 0:.7',
  form='''
  i : - / far / drone=ground:e2 dyn=.45>.7
  i : - / far bas / drone=ground:e2 dyn=.6>.85 fill=f
  A : ~men-1 / bas k / dyn=.85>.95
  C : cspic-1+aspic / bas k / dyn=.85>1 fill=f
  A : ~men-1+~cello-1 / bas eng k2 / dyn=1>1.05
  B : ~women / eng bas k2 / pad=low dyn=.95>1.1 fill=f swell=thunder rit=.3 hold=2
  B : ~maids>~viola / far / pad=hum tempo=.75 dyn=.45>.6 bass=bass:0,6
  i : - / solo / dyn=.6>1.1 swell=thunder
  C : cspic-1+aspic+vspic / bas k2 / dyn=1>1.1 fill=f
  B : ~women+~violins / eng bas mid k2 / pad=low+choir dyn=1.05>1.2 fill=f
  A+2 : ~men-1+~women+~cello-1 / eng bas mid k2 / pad=low dyn=1.15>1.35 fill=f rit=.4
  z+2 : - / far / drone=ground:f#2 pad=hum dyn=.6>.35 tempo=.85''', end='war: sub: ground:f#2 men:f#3,c#4 women:f#4,c#5 cello:f#2,c#3', roll=.02)

piece('colosseum-27', 'Net, Trident, and the Long Look between Them', 'they circle for most of it; the crowd goes quiet twice, and the second time it is over',
  film=True, speed=.165, size=10, beat=2, key='D hijaz', hall=(2.2, .85), orn=.1, sway=.015, slow=1.4, air=2.,
  A='d4:3 f#4:3 g4:2 a4:2 | bb4:3 a4:3 g4:4 | f#4:3 g4:3 a4:2 f#4:2 | eb4:5 d4:5 | d4:3 f#4:3 a4:2 c5:2 | bb4:3 g4:3 a4:4 | g4:3 eb4:3 f#4:2 a4:2 | d4:8 -:2',
  B='a4:5 bb4:5 | c5:5 bb4:5 | a4:3 g4:3 f#4:4 | g4:10 | bb4:5 c5:5 | d5:5 c5:5 | bb4:3 a4:3 g4:2 bb4:2 | a4:10',
  C='d4 d4 eb4 d4 d4 f#4 g4:2 f#4:2 | g4 g4 a4 g4 f#4 eb4 d4:2 -:2 | d4 d4 eb4 d4 d4 f#4 a4:2 g4:2 | bb4 a4 g4 f#4 eb4 f#4 d4:2 -:2',
  E='f#4:5 g4:5 | g4:10 | f#4:5 d4:5 | d4:10 | g4:10 | g4:5 g4:5 | g4:10 | f#4:10',
  i='D5 D5 Eb D5', a='D Gm D Eb/D D Gm/D Cm/D D', b='D/Gm Cm/Gm D Gm Gm/Cm Gm/Cm Gm D', c='D Gm/D D Gm/D', z='D Eb D5 D5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:1 8:0 | 0:0 3:0 6:0 8:0 9:1', en='arp cspic 40-60 r1 | 0:0 1:0 2:1 3:0 4:1 5:2 6:0 7:1 8:2 9:1', mid='arp aspic 55-72 r1 | 0:0 2:1 3:2 5:1 6:3 8:2', ou='arp lute 50-70 r2 | 0:0 3:2 5:1 6:3 8:2 | 0:0 2:1 3:2 6:3 9:1',
  far='kit sub 0:.5 ; tap 3:.25 6:.3 8:.25 | tap 0:.3 3:.25 6:.3', k='kit war 0:.9 3:.6 6:.6 ; tap 1:.25 4:.3 8:.4 9:.3 ; clack 6:.35 8:.35 | war 0:.9 3:.6 8:.6 ; tap 2:.25 5:.3 6:.4 9:.3 ; clack 6:.35 8:.35',
  k2='kit war 0:1 3:.8 6:.8 8:.6 ; sub 0:.7 ; tenors 1:.4 2:.4 4:.5 5:.5 7:.5 9:.6 ; clap 3:.4 8:.55 ; clack 0:.3 3:.3 6:.45 8:.45 | war 0:1 3:.8 6:.6 8:.9 ; sub 0:.7 ; tenors 2:.5 4:.4 5:.6 7:.5 9:.7 ; clap 3:.4 8:.55 ; clack 0:.3 3:.3 6:.45 8:.45',
  solo='kit war 0:1 3:.8 6:.9 ; tenors 1:.4 2:.4 4:.4 5:.5 7:.5 8:.7 9:.6 | tenors 0:.7 1:.4 3:.7 4:.4 6:.8 8:.8 ; clack 2:.4 5:.5 9:.5 | war 0:1 2:.5 3:.9 5:.6 6:1 8:.8 ; sub 0:.7 | war 0:1 3:1 6:1 8:1 ; tenors 1:.6 2:.6 4:.7 5:.7 7:.8 9:1',
  f='kit war 0:1 3:.9 6:1 8:1 ; tenors 0:.6 1:.5 2:.6 3:.7 4:.7 5:.8 6:.8 7:.9 8:1 9:1 ; sub 0:.7',
  form='''
  i : - / far / drone=ground:d2 dyn=.45>.6
  A : lead / far ou / drone=ground:d2 dyn=.65>.75
  A : ~men-1+lead / k bas ou / dyn=.8>.95 fill=f
  C : chant-1 / k bas / dyn=.95>1
  C : chant-1+cspic-1 / k2 bas en / dyn=1>1.1 fill=f
  B : ~women / k2 bas en / pad=low with=E@~men-1 dyn=1>1.15 fill=f rit=.35 hold=5
  A : ~low_rec / far / drone=ground:d2 wind tempo=.7 dyn=.4>.55
  i : - / solo / dyn=.65>1.15 swell=thunder
  C : chant-1+shout / k2 bas en / dyn=1.1>1.15 fill=f
  A : ~violins+~men-1 / k2 bas en mid / pad=low dyn=1.15>1.2 fill=f hold=4
  B+2 : ~women+~violins / k2 bas en mid / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.4 fill=f rit=.45
  z+2 : - / far / drone=ground:e2 pad=hum dyn=.55>.3 tempo=.8''', end='war: sub: ground:e2 men:e3,b3 women:b4,e5 cello:e2', roll=.02)

piece('colosseum-28', 'Figs, Cushions, and Bets on the Bear', 'an hour before the gates open the stairs belong to the hawkers, and the whole upper ring is dancing on the seats',
  film=True, speed=.15, size=12, beat=3, key='A harm', lilt=(0, .05, .02), hall=(1.7, .85), orn=.15, sway=.015, slow=1.4, air=2.5,
  A='e5 f5 e5 d5 c5 b4 a4:3 c5:3 | b4 c5 b4 a4 g#4 a4 b4:3 e4:3 | e5 f5 e5 d5 c5 b4 a4:3 d5:3 | c5 b4 a4 g#4 a4 b4 a4:6 | a5:3 g5:2 f5 e5:3 d5:3 | f5:3 e5:2 d5 c5:3 b4:3 | d5 e5 d5 c5 b4 a4 g#4 a4 b4 e5:3 | a4:3 c5:3 a4:6',
  B='c5:2 e5 g5:2 e5 f5:2 e5 d5:3 | b4:2 d5 f5:2 d5 e5:2 d5 c5:3 | a4:2 c5 f5:2 c5 d5:2 e5 f5:3 | e5:3 g#5:3 b4:6 | c5:2 e5 g5:2 e5 f5:2 e5 d5:3 | b4:2 d5 f5:2 d5 e5:2 d5 c5:3 | d5 e5 f5 d5 b4 d5 c5 b4 a4 g#4:3 | a4:3 e5:3 a4:6',
  C='a4:9 b4:3 | c5:6 b4:6 | a4:9 d5:3 | c5:6 e5:6 | f5:9 e5:3 | d5:6 c5:6 | b4:6 g#4:6 | a4:12',
  E='e4:12 | e4:12 | f4:12 | e4:6 g#4:6 | a4:12 | f4:6 a4:6 | f4:6 e4:6 | e4:12',
  i='A5 A5 E A5', a='Am E Am/Dm E/Am Am Dm/C Bdim/E Am', b='C/Dm G/C F/Dm E C/Dm G/C Bdim/E Am', c='Am Am/E Dm Am/E F Dm/Am E Am', z='Am E A5 A5',
  ou='arp lute 50-70 r2 | 0:0 2:1 3:2 5:1 6:0 8:2 9:3 11:1 | 0:0 2:1 3:2 6:0 8:1 9:3', bas='arp bass 31-48 r3 | 0:0 6:1 | 0:0 5:0 6:1 9:0', sp='arp bspic 28-43 r1 | 0:0 3:0 6:1 9:0 | 0:0 3:0 6:1 9:0 11:1', cs='arp cspic 43-60 r1 | 0:0 2:0 3:1 5:0 6:2 8:0 9:1 11:0', asp='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:0 7:1 8:2 9:3 10:2 11:1',
  one='kit clap 3:.3 9:.35 ; tap 0:.35 6:.3', k='kit frame 0:.9 5:.35 6:.7 11:.35 ; clap 3:.4 9:.45 ; tamb 0:.25 2:.15 3:.3 5:.15 6:.25 8:.15 9:.3 11:.15 | frame 0:.9 3:.4 6:.7 8:.35 ; clap 3:.4 9:.45 ; tamb 0:.25 2:.15 3:.3 5:.15 6:.25 8:.15 9:.3 10:.15 11:.2',
  k2='kit war 0:1 5:.45 6:.8 ; tenors 2:.4 8:.45 11:.55 ; clap 3:.55 9:.6 ; tamb 0:.3 2:.15 3:.35 5:.15 6:.3 8:.15 9:.35 11:.2 | war 0:1 3:.5 6:.8 9:.5 ; tenors 5:.45 8:.5 10:.5 11:.6 ; clap 3:.55 9:.6 ; tamb 0:.3 2:.15 3:.35 5:.15 6:.3 8:.15 9:.35 11:.2', f='kit war 0:1 3:.8 6:.95 9:1 ; tenors 0:.5 2:.5 3:.6 5:.6 6:.75 7:.7 8:.8 9:.9 10:.9 11:1 ; clap 3:.5 6:.5 9:.7',
  form='''
  i : - / one / dyn=.5>.65
  A : lead / ou one / dyn=.7>.8
  A : fiddle+lead / ou k bas / dyn=.85>.95 fill=f
  B : tin / ou k bas / dyn=.9>1 fill=f
  C : ~men-1 / ou k2 bas / with=E@~cello dyn=1>1.1 fill=f
  A : ~low_rec / ou / drone=ground:a1 tempo=.62 dyn=.45>.6 rit=.3 hold=4
  B : fiddle / one bas / dyn=.7>.85 tempo=.95
  A : fiddle+tin / k2 sp cs ou / dyn=1.05>1.15 fill=f tempo=1.06
  A+2 : fiddle+tin+vspic / k2 sp cs asp ou / with=C@~men-1+~women pad=low dyn=1.2>1.35 fill=f tempo=1.14
  z+2 : - / one ou / dyn=.5>.3''', end='war: clap: lute:b2,f#3,b3,d4,f#4 fiddle:b4 men:b2,f#3 women:d5', roll=.02)
