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
  A : ~cello-1 / pr / dyn=.6'''.replace('ans=bone:44-56', 'ans=bassoon:46-58'), end='concert', roll=.13)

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
  A : flute / pz fg k / dyn=.7'''.replace('ocarina>recorder', 'recorder>ocarina'), end='harp', roll=.05)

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
  A : bassoon / tu k / dyn=.65'''.replace('orn=.05 dyn=.85', 'dyn=.85'), end='harp', roll=.07)

piece('colosseum-17', 'Drums Under the Sand', 'the ones below keep the beat for the ones above, and never see who wins',
  speed=.168, size=8, beat=2, key='D minor', hall=(2., .9), orn=.05,
  A='d4:2 -:1 d4 f4 d4 a4:2 | g4 f4 d4 f4 c4:4 | d4:2 -:1 d4 f4 a4 c5:2 | a4:6 -:2 | d5:2 -:1 d5 c5 a4 c5:2 | bb4 a4 g4 bb4 a4:4 | g4 f4 d4 f4 g4 a4 e4 c4 | d4:6 -:2',
  B='a4:4 d5:4 | f5:4 e5:2 c5:2 | d5:4 bb4:4 | a4:8 | c5:4 f5:4 | g5:4 f5:2 d5:2 | e5:2 c5:2 bb4:2 g4:2 | a4:8',
  a='Dm Dm/C Dm Dm Dm Gm/Dm Gm/C Dm', b='Dm F Bb Dm F Gm C/A Dm'.replace('C/A Dm', 'C Dm'), i='Dm C Bb C',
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
  a='E B/G#m/G#m A E C#m F#m B E', b='E A A/C#m/C#m B Em D E/B/B E'.replace('Em D', 'C D'), i='E A C#m B',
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
  A : ~horn-1 / gt / dyn=.7'''.replace("e5:4 c#5:2 | f#5:6 | g5", "e5:4 c#5:2 | f#5:6 | g5"), end='harp', roll=.14)
