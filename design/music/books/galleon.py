"""The pirate ship: fiddle and whistle on deck, a squeeze of reeds, ropes and blocks for drums, brass for the captain, the sea under everything."""
from studio import piece

piece('galleon-1', 'Nine Fingers at the Wheel', 'a hornpipe for a helmsman who lost one finger to a bet and will not say which',
  speed=.18, size=8, beat=2, key='D major', lilt=(0, .1), hall=(1.1, 1.), orn=.45,
  A='d5 f#5 a5 f#5 d5 f#5 a5:2 | g5 b5 g5 e5 c#5:2 e5:2 | d5 f#5 a5 f#5 b5 a5 f#5 d5 | e5 f#5 e5 c#5 a4:4 | d5 f#5 a5 f#5 d5 f#5 a5:2 | b5:2 g5 b5 a5:2 f#5:2 | g5 f#5 e5 d5 c#5 e5 a4 c#5 | d5:2 d5:2 d5:4',
  B='a5:2 f#5 a5 d6:2 a5:2 | b5 a5 g5 f#5 e5:4 | g5:2 e5 g5 c#6:2 g5:2 | a5 g5 f#5 e5 d5:4 | b4 d5 g5 b5 a5 f#5 d5 f#5 | e5 g5 f#5 e5 d5:2 b4:2 | a4 b4 c#5 d5 e5 f#5 g5 e5 | f#5:2 d5:2 d5:4',
  C='b4:3 c#5 d5:2 f#5:2 | e5:3 d5 c#5:4 | d5:3 e5 f#5:2 b5:2 | a#5:4 f#5:4 | g5:3 f#5 e5:2 b4:2 | f#5:3 e5 d5:4 | e5:2 g5:2 f#5:2 a#4:2 | b4:6 -:2',
  a='D G/A D A D G/D G/A D', b='D G/Em A D G/D Em/G A D', c='Bm A Bm F# Em Bm Em/F# Bm', i='D G D A',
  l='hand lute | 0b 2s 3s.5 4f 6s 7s.5', rp='arp cspic 38-57 r1 | 0:0 3:1 4:0 6:1 | 0:0 4:1 7:0', pz='arp vpizz 62-81 r1 | 2:1 6:2 | 1:1 2:2 6:3', gt='arp gut 45-66 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2',
  k='kit frame 0:.8 4:.6 ; block 2:.35 6:.4 ; tap 3:.3 7:.35', k2='kit frame 0:.9 4:.7 ; rope 0:.35 2:.35 3:.2 4:.35 6:.4 7:.25 ; block 2:.3 6:.35 ; tamb 2:.35 6:.5', f='kit tap 0:.6 1:.5 2:.7 3:.6 4:.8 5:.6 6:.9 7:.7 ; frame 0:.9 4:.9 6:.6',
  form='''
  i : - / rp k / sea dyn=.65
  A : tin / l k / bass=bass:0,4
  A : fiddle+tin / l rp k2 / bass=bass:0,4 fill=f
  B : fiddle / l pz k2 / bass=bass:0,4
  A : clarinet+pluck / gt rp k / walk
  C : ~horn-1 / gt / pad=soft dyn=.85 sea
  C : ~violins / gt rp k / bass=bass:0,4 pad=soft with=C@~cello-1
  A : fstac>gstac>ostac>pluck / k / walk orn=0
  B : recorder+fiddle / l pz k2 / bass=bass:0,4 pad=soft fill=f
  A+2 : fiddle+tin+clarinet / l rp pz k2 / bass=bass:0,4 pad=low
  B+2 : violins+recorder / l gt rp k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A+2 : tin+fiddle / l rp k2 / bass=bass:0,4 dyn=.85''', end='lute', roll=.015)

piece('galleon-2', 'The Kraken Is Only Lonely', 'it circles the ship all night, very slowly, hoping to be asked',
  speed=.41, size=6, beat=2, key='C# minor', hall=(2.7, .8), sway=.09, orn=0., air=1.,
  A='g#4:4 e4:2 | f#4:3 e4 d#4:2 | c#4:6 | e4:4 g#4:2 | a4:4 g#4:2 | f#4:3 a4 g#4:2 | b#3:4 d#4:2 | c#4:6',
  B='c#5:4 b4:2 | a4:3 b4 c#5:2 | e5:4 d#5:2 | g#4:6 | f#5:4 e5:2 | c#5:3 d#5 e5:2 | d#5:2 b#4:2 g#4:2 | g#4:6',
  a='C#m B/B/G# C#m C#m A F#m G# C#m', b='A F#m E G# F#m A G# G#', i='C#m A F#m G#',
  arm='arp concert 40-80 r6 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:5 5:4', cr='arp shiver 52-75 r5 | - | 2:2 | - | 0:1', vb='arp bowed 62-82 r6 | 0:2 | 3:1', lo='arp tuba 27-42 r5 | 0:0 | -', kn='arp marimba 47-66 r3 | 3:1 5:2 | 1:0 4:2',
  k='kit mallet 0:.5 ; shack 3:.2 | -', k2='kit mallet 0:.6 4:.3 ; frame 2:.3 ; shack 0:.3 3:.3 5:.2',
  form='''
  i : - / lo cr / sea pad=dark dyn=.5
  A : ~cello / arm k / sea
  A : ~low_rec+cello / arm kn lo k / pad=soft
  B : ~viola / arm vb k2 / bass pad=low ans=horn:47-59 sea
  A : ~tuba-1 / kn vb / pad=high dyn=.75 with=A@~mute
  B : ~violins+cello / arm lo k2 / bass pad=low ans=clarinet:54-66 swell
  A+12 : ~warm+violins / arm kn k2 / bass pad=wide sea
  A : ~bassoon / arm / pad=glass dyn=.7
  i : - / lo vb / sea dyn=.45''', end='concert', roll=.2)

piece('galleon-3', 'Haul, and Mind the Cat', 'one sings the line, all pull on the answer, the cat has the middle of the rope',
  speed=.215, size=8, beat=2, key='G mixo', lilt=(0, .07), hall=(1.3, .95), orn=.1,
  A='d4:2 g4:2 b4 a4 g4:2 | -:8 | c5:2 b4 a4 g4:2 e4:2 | -:8 | d4:2 g4:2 b4 c5 d5:2 | -:8 | f5:2 d5 c5 b4:2 a4:2 | -:8',
  R='-:8 | f4:2 a4:2 c5:2 a4:2 | -:8 | d5:2 b4 a4 g4:4 | -:8 | f5:2 d5:2 c5:4 | -:8 | g4:2 f4:2 g4:4',
  B='g4:2 b4:2 d5:4 | f5:2 e5 d5 c5:2 a4:2 | g4:2 b4:2 e5:4 | d5:8 | g5:2 f5 d5 b4:2 d5:2 | c5:2 e5 d5 c5:2 g4:2 | a4:2 c5:2 f4:2 a4:2 | g4:6 -:2',
  a='G F C G G F F G', b='G F Em G G C F G', i='G F G F',
  pull='stab bspic:31-48 cspic:43-60 bstac:46-58 | - | 0:1 4:1', st='arp gstac 43-60 r1 | 0:0 4:1 | 0:0 2:1 4:0 6:2', l='hand gut | 0b 2s 4f 6s | 0b 2s 3s.5 4f 6s', bx='arp clarinet 57-73 r1 | 2:1 3:2 6:1 7:2', hp='arp harp 43-81 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  k='kit giant 0:.5 ; rope 4:.3 | giant 0:.7 4:.7 ; clap 0:.4 4:.45 ; brake 4:.2', k2='kit giant 0:.6 4:.5 ; tamb 2:.4 6:.5 ; block 3:.3 7:.35 ; frame 0:.7 2:.3 4:.6 7:.3 | giant 0:.8 4:.8 ; clap 0:.5 4:.5 ; tamb 2:.4 6:.5 ; frame 0:.8 4:.7 6:.4',
  form='''
  A : tenor / k / sea
  A : tenor / pull k / with=R@bone
  A : horn-1 / st pull k / with=R@bone bass=bass:0,4
  B : fiddle+tenor / l st k2 / bass=bass:0,4 pad=soft
  A : clarinet-1 / l pull k / with=R@bassoon-1 bass=bass:0,4
  A : tin-1 / l bx pull k2 / with=R@horn-1 bass=bass:0,4
  B : violins / l hp k2 / bass=bass:0,4 pad=soft ans=cello:47-59
  A : pluck /  / with=R@kstac dyn=.75 sea
  A : fiddle / l st pull k2 / with=R@trumpet-1 bass=bass:0,4
  B+2 : violins+tin / l hp st k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : violins+horn-1 / l bx st pull k2 / with=R@trumpet-1 bass=bass:0,4 pad=low
  A : tenor / k / with=R@bassoon-1 sea dyn=.7''', end='gut', roll=.03)

piece('galleon-4', 'Becalmed', 'day eleven; somebody has painted a wind on the sail',
  speed=.43, size=8, beat=2, key='F lydian', hall=(2.6, 1.), sway=.08, orn=0., slow=1.4, air=1.,
  A='c5:6 a4:2 | b4:4 g4:4 | a4:6 e5:2 | c5:8 | f5:6 e5:2 | d5:4 b4:4 | b4:4 g4:4 | f4:8',
  B='e5:4 g5:4 | f5:3 e5 c5:4 | d5:4 b4:4 | a4:8 | c5:3 d5 e5:4 | g4:4 b4:4',
  a='F G Am F F G C F', b='C F G Am F G', i='F G F C',
  wv='arp concert 41-84 r6 | 0:0 2:2 4:4 | 1:1 3:3 5:5 7:6', dr='arp glock 82-100 r4 | - | 5:2 | - | 2:1', gl='arp glass 70-86 r7 | 0:1 | -', gt='arp gut 45-65 r5 | 0:0 3:2 6:3 | 0:0 4:3', pz='arp psaltery 60-81 r6 | 2:2 | 6:3',
  k='kit block 0:.12 | - | rope 4:.12 | -', k2='kit shack 0:.25 4:.2 ; frame 0:.35',
  form='''
  i : - / gl k / sea dyn=.45
  A : ~tin-1 / gt k / sea
  A : ~clarinet / gt dr / pad=glass
  B : ~cello-1 / wv k2 / pad=high
  A : ~harp / gl pz k / sea dyn=.7
  B : ~violins / wv dr k2 / pad=low ans=horn:50-62
  A : ~flute-1+viola / wv pz k2 / pad=soft bass sea
  i : - / gl gt / sea dyn=.45''', end='psaltery', roll=.2)

piece('galleon-5', 'Four Bells and a Broken Bow', 'the fiddler lost hair by hair, and played the faster for it',
  speed=.152, size=8, beat=2, key='E dorian', lilt=(0, .04), hall=(1.1, 1.), orn=.35,
  A='e5 b4 e5 f#5 g5 f#5 e5 d5 | e5 b4 b4 a4 b4 d5 e5 f#5 | d5 a4 d5 e5 f#5 e5 d5 c#5 | d5 a4 f#4 a4 d5 e5 f#5 d5 | e5 b4 e5 f#5 g5 f#5 g5 a5 | b5 a5 g5 f#5 g5 f#5 e5 d5 | c#5 e5 a5 e5 d5 f#5 a5 f#5 | e5:2 e5 d5 e5:4',
  B='b5:2 g5 b5 e5 b5 g5 b5 | a5:2 f#5 a5 d5 a5 f#5 a5 | g5 b5 a5 g5 f#5 a5 g5 f#5 | e5 d5 b4 d5 e5:4 | b5:2 g5 b5 e6 b5 g5 b5 | a5 b5 a5 f#5 d5 f#5 a5 f#5 | g5 f#5 e5 d5 c#5 d5 e5 c#5 | b4 d5 f#5 d5 e5:4',
  C='e5:4 g5:4 | f#5:4 d5:4 | b4:4 e5:4 | c#5:4 a4:4 | e5:4 b5:4 | a5:4 f#5:4 | g5:4 c#5:4 | b4:2 d5:2 e5:4',
  a='Em Em D D Em Em A/D Em', b='Em D Em/D Em Em D Em/A Bm/Em', c='Em D Em A Em D Em/A Bm/Em', i='Em D Em D',
  l='hand lute | 0b 2s 3s.6 4f 6s 7s.6', ba='arp balafon 52-73 r1 | 0:0 1:2 3:1 4:3 6:2 7:1', cs='arp cspic 40-55 r1 | 0:0 1:0 3:0 4:0 6:1 7:0', bl='arp chime 64-81 r4 | 0:1 | - | - | -', hp='arp harp 47-83 r2 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3',
  k='kit rim 0:.6 1:.3 2:.4 3:.35 4:.6 5:.3 6:.45 7:.4 ; frame 0:.7', k2='kit frame 0:.9 3:.5 4:.7 ; rim 0:.6 1:.35 2:.5 3:.4 4:.6 5:.35 6:.55 7:.45 ; shake 0:.4 1:.25 2:.45 3:.25 4:.4 5:.25 6:.5 7:.3 ; clap 2:.3 6:.45', f='kit frame 0:.9 2:.7 3:.6 4:.9 6:.8 7:.8 ; rim 1:.6 5:.7',
  form='''
  A : fiddle / bl k / 
  A : fiddle / l k / bass=bass:0,4
  B : fiddle+tin / l cs k2 / bass=bass:0,4 fill=f
  A : flute / ba k / drone=cello:e2,b2
  C : ~cello / hp ba / pad=high dyn=.85
  C : ~violins / hp l k / bass=bass:0,4 pad=soft with=C@~horn-1
  B : pluck+recorder / l ba k2 / walk
  A : fstac>kstac>gstac>xylo-1 / cs k / orn=0
  A : tin+fiddle / l cs ba k2 / bass=bass:0,4 fill=f
  B : fiddle+recorder / l cs hp k2 / bass=bass:0,4 pad=low
  C+2 : ~violins+trumpet-1 / hp cs l k2 / bass=bass:0,4 pad=low with=A@tin
  A+2 : fiddle+recorder+tin / l cs ba k2 / bass=bass:0,4 pad=low fill=f
  B+2 : fiddle+tin+clarinet / l cs hp bl k2 / bass=bass:0,4 pad=low''', end='lute', roll=.012)

piece('galleon-6', 'Rum for the Compass', 'a waltz; it points north most of the time, and to the galley the rest',
  speed=.23, size=6, beat=2, key='Bb major', lilt=(.02, -.03), hall=(1.2, .95), orn=.35, sway=.06,
  A='f4:2 bb4:2 d5:2 | c5:3 b4 c5:2 | f4:2 a4:2 eb5:2 | d5:3 c#5 d5:2 | g5:2 f5:2 d5:2 | eb5:2 c5:2 g4:2 | a4 bb4 c5 d5 eb5 c5 | bb4:6',
  B='d5:4 bb4:2 | g4:4 bb4:2 | c5:4 a4:2 | f4:6 | g4:2 c5:2 eb5:2 | f5:2 d5:2 bb4:2 | e5:4 c5:2 | f5:6',
  C='g5:2 f#5 g5 d5:2 | bb4:2 a4 bb4 g4:2 | a5:2 g5 f#5 d5:2 | bb4:2 a4:2 g4:2 | c5:2 b4 c5 g5:2 | f5:2 eb5 d5 bb4:2 | a4:2 bb4:2 c5:2 | d5:6',
  a='Bb F F7 Bb Gm Cm F7 Bb', b='Bb Gm F F Cm Bb C7 F7', c='Gm Gm D7 Gm Cm Bb F7/F7/D D', i='Bb F7 Bb F7',
  om='arp tuba 28-46 r1 | 0:0 | 0:1', pa='stab gstac:46-58 kstac:58-70 | 2:.7 4:.7', bx='arp pipes 55-74 r1 | 2:1 4:2 | 2:2 4:1', cl='arp xylo 74-96 r1 | - | - | 4:2 5:3 | -', pz='arp pizz 36-55 r1.5 | 0:0 2:1 4:1 | 0:0 4:2', hp='arp harp 46-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:3',
  k='kit tap 2:.4 4:.45 ; frame 0:.6', k2='kit mallet 0:.4 ; tamb 2:.4 4:.5 ; tap 2:.45 4:.5 5:.3 ; block 5:.3 | mallet 0:.4 ; tamb 2:.4 4:.5 ; tap 1:.3 2:.45 4:.5',
  form='''
  i : - / om pa k / dyn=.65
  A : pipes / om pa k / 
  A : clarinet+bassoon-1 / om pa k / bass
  B : ~fiddle / pz bx k2 / bass pad=soft
  A : tuba / cl k / dyn=.8 orn=.1
  C : fiddle / pz hp k2 / bass pad=soft
  C : pluck>gstac-1>recorder>bassoon-1 / om k / orn=.1
  B : ~violins+horn-1 / hp pz k2 / bass pad=low ans=clarinet:55-67
  A : tin+clarinet / om pa cl k2 / bass 2nd=bassoon
  C+2 : violins / hp pz pa k2 / bass=bass:0,4 pad=soft
  B+2 : ~violins+trumpet-1 / hp om pa k2 / bass pad=low ans=horn:51-63
  A+2 : tin+fiddle+pipes-1 / om pa bx cl k2 / bass pad=low
  A : pipes / om / dyn=.6''', end='pipes', roll=.04)

piece('galleon-7', 'A Chart with the Corner Torn Off', 'the corner had the rocks on it',
  speed=.25, size=7, beat=2, key='A harm', hall=(1.8, .9), sway=.04, orn=.2,
  A='e4:2 a4:2 c5 b4 a4 | g#4:4 b4:3 | e4:2 b4:2 d5 c5 b4 | a4:4 c5:3 | f4:2 c5:2 f5 e5 d5 | c5:4 a4:3 | b4 d5 c5 b4 g#4:2 e4 | a4:7',
  B='e5:4 c5:3 | d5:2 f5:2 d5:3 | b4:4 g#4:3 | c5:2 e5:2 a4:3 | f5:4 d5:3 | e5:2 c5:2 a4:3 | b4:2 a4:2 g#4 b4 d5 | e5:7',
  V='a5 e5 c5 e5 a5 b5 c6 | b5 g#5 e5 g#5 b5:3 | g#5 e5 b4 e5 g#5 a5 b5 | c6 b5 a5 e5 c5:3 | a5 f5 c5 f5 a5 g#5 a5 | c6 a5 e5 a5 c5:3 | b4 d5 f5 e5 d5 b4 g#4 | a4:4 -:3',
  a='Am E E Am F Am E Am', b='Am Dm E Am Dm Am E E', v='Am E E Am F Am E Am', i='Am F Dm E',
  tk='arp pizz 40-57 r1 | 0:0 4:1 | 0:0 2:1 5:2', wh='arp vpizz 60-79 r1 | 1:1 3:2 6:1 | 2:2 5:3', mb='arp marimba 50-74 r2 | 0:0 1:1 2:2 3:3 4:2 5:3 6:1', gl='arp glock 79-100 r3 | - | 6:3 | - | 2:2', sh='arp aspic 57-72 r1 | 0:0 2:1 4:2 5:1 | 0:0 2:2 4:1 6:2', hp='arp concert 45-83 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3',
  k='kit block 0:.3 4:.3 ; tap 2:.3 6:.3', k2='kit frame 0:.8 4:.5 ; tap 2:.45 5:.4 6:.45 ; block 0:.3 4:.3 ; cabasa 1:.3 3:.3 5:.35', k3='kit frame 0:.9 4:.7 ; mallet 0:.4 ; rope 0:.4 1:.2 2:.35 3:.25 4:.5 5:.3 6:.4 ; tamb 2:.4 6:.5',
  form='''
  i : - / tk gl / dyn=.55
  A : bassoon / tk k / 
  A : clarinet-1 / tk wh k / bass
  B : ~viola / mb tk k2 / bass=bass:0,4 pad=soft
  V : flute / wh tk k2 / bass=bass:0,4 orn=0
  A : gstac>pluck / tk gl / orn=0 dyn=.8
  B : ~cello / hp gl / pad=trem with=B@~mute dyn=.8 swell
  V : fiddle / sh mb k3 / bass=bass:0,4 pad=soft orn=.1
  A : ~horn+bassoon / sh hp tk k3 / bass=bass:0,4 pad=low with=V@violins
  B : ~violins+trumpet-1 / sh mb hp k3 / bass=bass:0,4 pad=low ans=bone:45-57
  A : bassoon / tk k / dyn=.65''', end='concert', roll=.09)

piece('galleon-8', 'Weather Astern', 'first a line on the sea, then a wall; the crew stops talking and starts to work',
  speed=.2, size=6, beat=3, key='C minor', hall=(2., .85), sway=.03, orn=.1,
  G='c4:2 eb4 g4:2 eb4 | bb3:2 d4 f4:2 d4 | ab3:2 c4 eb4:2 c4 | g3:2 b3 d4:2 b3 | c4:2 eb4 g4:2 eb4 | f4:2 ab4 c5:2 ab4 | g4:2 f4 eb4:2 d4 | c4:6',
  A='g4:3 c5:3 | d5:2 eb5 f5:3 | eb5:3 c5:3 | b4:3 g4:3 | c5:2 d5 eb5:3 | f5:2 eb5 c5:3 | d5:2 eb5 b4:3 | c5:6',
  B='g5:3 eb5:3 | f5:2 g5 d5:3 | eb5:2 f5 c5:3 | d5:6 | g5:2 ab5 g5:2 eb5 | c6:3 ab5:3 | g5:2 f5 eb5:2 d5 | c5:6',
  g='Cm Bb Ab G Cm Fm G Cm', a='Cm Bb Ab G Cm Fm G Cm', b='Cm Bb Ab G Cm Fm G Cm', i='Cm Bb Ab G',
  o1='arp bspic 36-48 r1 | 0:0 3:0 | 0:0 3:0 5:0', o2='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:1 5:2', o3='arp vspic 60-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', o4='arp gstac 40-58 r1 | 0:0 2:1 3:2 5:1', bs='stab bstac:46-58 hstac:53-65 | 0:.8 3:.5 | 0:.8 2:.4 3:.6 5:.6', hp='arp concert 44-86 r3 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit mallet 0:.4', k2='kit mallet 0:.5 3:.35 ; tap 2:.3 5:.4 ; shack 0:.3 3:.3', k3='kit giant 0:.6 3:.4 ; rope 0:.4 1:.2 2:.3 3:.5 4:.25 5:.4 ; tamb 3:.45 ; shack 0:.4 2:.3 3:.4 5:.3', k4='kit giant 0:.8 3:.6 5:.3 ; mallet 0:.5 ; rope 0:.5 1:.3 2:.4 3:.6 4:.3 5:.5 ; tamb 2:.3 3:.6 5:.4 ; brake 3:.25',
  form='''
  G : cello /  / sea wind dyn=.5
  G : bassoon / o1 k / sea dyn=.6
  A : ~clarinet / o1 o4 k2 / dyn=.7
  A : ~horn / o1 o2 k2 / pad=soft dyn=.8 with=G@bassoon-1
  A : ~viola+horn / o1 o2 o4 k3 / pad=low bass dyn=.9
  B : ~violins / o1 o2 o3 k3 / pad=low bass=bass:0,3 ans=bone:46-58
  B : ~violins+trumpet / o1 o2 o3 bs k4 / pad=brass bass=bass:0,3 swell
  A : ~oboe / hp / pad=trem dyn=.65 wind
  A : ~cello+horn / o2 hp k2 / pad=high dyn=.8 with=B@~flute
  B+2 : ~violins+trumpet / o1 o2 o3 bs hp k4 / pad=wide bass=bass:0,3 ans=horn:52-64
  A+2 : ~bone+horn+violins / o1 o2 o3 bs k4 / pad=brass bass=bass:0,3
  G : bassoon / o1 k / sea dyn=.6
  G : cello /  / sea wind dyn=.5''', end='concert', roll=.1)

piece('galleon-9', 'The Parrot Tells It Differently', 'the mate tells the story; the parrot corrects him, an octave up and with swearing',
  speed=.18, size=10, beat=2, key='F major', cut=2, lilt=(0, .06), hall=(1.1, 1.), orn=.15,
  A='f4:2 a4 c5 a4:2 c5:2 f5:2 | -:10 | g4:2 bb4 d5 bb4:2 d5:2 g5:2 | -:10 | a4:2 c5 f5 e5:2 d5:2 c5:2 | -:10 | bb4 d5 c5 bb4 a4:2 g4:2 e4:2 | f4:6 -:4',
  P='-:10 | f5 a5 c6 a5 f5 a5 c6 -:3 | -:10 | g5 bb5 d6 bb5 g5 e5 c5 -:3 | -:10 | a5 c6 a5 f5 d5 f5 a5 -:3 | -:10 | -:4 f5 c6 a5 f5:3',
  B='c5:4 e5:2 g5:4 | f5:4 a4:2 c5:4 | bb4:4 d5:2 f5:4 | e5:6 c5:4 | a4:4 c5:2 f5:4 | d5:4 f5:2 bb5:4 | a5:2 g5:2 f5:2 e5:2 g4:2 | f4:6 -:4',
  a='F F Gm C F Dm Bb/C F', b='C F Bb C F Bb F/C F', i='F Bb F C',
  l='hand lute | 0b 2s.7 4f 6s 8s.8', bn='arp gstac 40-57 r1 | 0:0 4:1 6:2 | 0:0 3:1 4:2 8:1', mb='arp mbira 53-74 r2 | 0:0 1:1 2:2 4:3 5:2 6:1 8:3 9:2', pz='arp vpizz 62-81 r1 | 2:1 8:2 | 3:1 6:2 9:3', hp='arp harp 45-81 r3 | 0:0 1:1 2:2 3:3 4:4 6:5 7:4 8:3 9:2', bl='arp block 60-61 r1 | 0:0',
  k='kit cajon 0:.8 4:.5 ; slap 2:.4 8:.5 ; tap 6:.35', k2='kit cajon 0:.9 4:.6 7:.4 ; slap 2:.5 6:.4 8:.6 ; shake 0:.4 1:.2 2:.4 3:.2 4:.4 5:.2 6:.4 7:.2 8:.4 9:.3 ; tamb 2:.3 8:.4',
  form='''
  i : - / bn k / dyn=.65
  A : bassoon-1 / bn k / with=P@piccolo-1
  A : bassoon-1 / l bn k / with=P@piccolo-1 bass
  B : clarinet / l mb k2 / bass=bass:0,4 pad=soft
  A : horn-1 / bn pz k / with=P@xylo bass
  A : tenor / l mb k2 / with=P@tin bass=bass:0,4
  B : ~cello-1 / hp / pad=high dyn=.8 ans=recorder:67-79
  A : gstac-1 / k / with=P@glock dyn=.8
  A : trumpet-1 / l bn pz k2 / with=P@violins bass=bass:0,4
  B : violins+recorder / l hp mb k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A+2 : violins+bassoon-1 / l bn mb pz k2 / with=P@piccolo-1 bass=bass:0,4 pad=low
  A : bassoon-1 / bn k / with=P@piccolo-1 dyn=.7''', end='lute', roll=.02)

piece('galleon-10', 'Home Port by Candlelight', 'they come in slowly, so that everybody has time to be somebody else again',
  speed=.36, size=6, beat=2, key='G major', hall=(1.9, .95), sway=.07, orn=.3, slow=1.4,
  A='d4:2 g4:2 a4:2 | b4:3 c5 d5:2 | e5:2 d5:2 b4:2 | a4:6 | g4:2 b4:2 d5:2 | e5:3 g5 f#5:2 | e5:2 d5:2 a4:2 | b4:6',
  A2='d4:2 g4:2 a4:2 | b4:3 c5 d5:2 | e5:2 g5:2 e5:2 | d5:6 | c5:2 e5:2 g5:2 | f#5:3 e5 d5:2 | c5:2 b4:2 a4:2 | g4:6',
  B='g5:4 f#5:2 | e5:3 f#5 g5:2 | d5:4 b4:2 | c5:6 | e5:4 d5:2 | c5:3 b4 a4:2 | b4:2 g4:2 c#5:2 | d5:6',
  a='G G Em/Em/G D G C Am/D/D G', a2='G G C G C D Am/D/D G', b='G C G Am C Am G/G/A D', i='G C G D',
  gt='arp gut 43-67 r4 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:2 3:3 5:4', hp='arp harp 43-81 r5 | 0:0 1:2 2:3 3:5 4:4 | 0:0 2:3 3:4 4:5 5:6', ps='arp psaltery 66-84 r5 | - | 4:2 | - | 3:1', bl='arp chime 66-79 r5 | 0:1 | - | - | -',
  k='kit frame 0:.4', k2='kit frame 0:.5 4:.3 ; tap 2:.25 5:.2 ; shack 0:.2 3:.2',
  form='''
  i : - / gt / sea dyn=.6
  A : ~tenor / gt / 
  A2 : ~tenor / gt hp k / bass
  B : ~cello-1 / hp k / pad=high bass
  A : ~fiddle / gt ps / pad=soft with=B@~cello-1
  A2 : ~tin-1 / gt hp k2 / pad=soft bass ans=clarinet:54-66
  B : ~violins+horn-1 / hp gt bl k2 / pad=low bass swell
  A : ~violins / hp gt k2 / pad=low bass=bass:0,4 2nd=clarinet
  A2 : ~fiddle / gt / sea dyn=.65''', end='harp', roll=.12)

piece('galleon-11', 'The Cook Steers When It Is Foggy', 'by smell, and he has never yet hit anything edible',
  speed=.205, size=8, beat=2, key='D dorian', lilt=(0, .2), hall=(1.2, 1.), orn=.25,
  A='a4 a4 d4:2 f4 e4 d4:2 | e4 a4 c5 a4 g4:4 | a4 a4 d5:2 f5 e5 d5:2 | b4 d5 g4 b4 a4:4 | f5:2 e5 d5 a4 f4 a4:2 | g4 c5 e5 c5 d5:4 | c5 g4 e4 g4 c5 b4 g4 e4 | d4:6 -:2',
  B='f5:3 e5 d5:2 a4:2 | c5:3 b4 a4:4 | d5:3 c5 b4:2 g4:2 | a4 b4 c5 b4 a4:4 | f5:3 g5 a5:2 f5:2 | e5:3 d5 c5:4 | b4 d5 g5 f5 e5 d5 c5 e5 | d5:6 -:2',
  a='Dm Am/C Dm G/Am Dm C/Dm C Dm', b='Dm Am G Am Dm C G/C Dm', i='Dm C G Dm',
  l='hand gut | 0b 2s 4f 6s | 0b 2s 3s.4 4f 6s', sq='arp clarinet 57-70 r1 | 2:1 6:2 | 2:2 6:1', tu='arp bassoon 38-52 r1 | 0:0 4:1 | 0:0 4:1 6:2', mb='arp marimba 50-71 r1 | 1:1 3:2 5:1 7:3',
  k='kit tap 0:.3 2:.25 4:.3 6:.3 7:.13 ; shack 0:.2', k2='kit cajon 0:.65 3:.3 4:.5 ; tap 2:.35 6:.4 7:.2 ; block 3:.2 7:.2 ; shake 0:.2 2:.25 4:.2 6:.3 ; brake 6:.12',
  form='''
  i : - / tu k / sea dyn=.6
  A : tuba / tu k / dyn=.85
  A : clarinet / l tu k / 
  B : fiddle / l mb k2 / walk
  A : bassoon+pluck / l sq k / bass=bass:0,4
  B : ~horn / l mb k2 / bass=bass:0,4 pad=soft dyn=.9
  A : bone-1>piccolo>pizz>clarinet / tu k / orn=.1
  A+2 : fiddle+clarinet-1 / l tu mb k2 / walk
  B+2 : fiddle+tin / l sq mb k2 / walk pad=soft ans=horn:52-64
  A : tuba / l tu k / dyn=.8 sea''', end='gut', roll=.03)

piece('galleon-12', 'Letters in the Ballast', 'thrown in by six generations of homesick men, and never once read aloud',
  speed=.4, size=6, beat=2, key='B minor', hall=(2.4, .95), sway=.1, orn=.25, slow=1.6, air=1.,
  A='f#4:2 b4:2 c#5:2 | d5:3 c#5 b4:2 | a4:2 f#4:2 e4:2 | f#4:6 | g4:2 b4:2 d5:2 | c#5:3 b4 a4:2 | g4:2 e4:2 a#4:2 | b4:6',
  B='d5:2 f#5:2 a5:2 | g5:3 f#5 e5:2 | d5:2 b4:2 g4:2 | a4:6 | b4:2 e5:2 g5:2 | f#5:3 e5 d5:2 | c#5:2 b4:2 c#5:2 | f#5:6',
  a='Bm Bm D/D/A D G A Em/Em/F# Bm', b='D G/G/A G D Em Bm F# F#', i='Bm G D A',
  gt='arp gut 42-66 r4 | 0:0 1:1 2:2 3:3 4:2 | 0:0 2:2 3:3 5:1', hp='arp harp 42-79 r5 | 0:0 1:2 2:3 4:5 | 0:0 2:3 3:4 4:5', wh='arp glass 71-86 r7 | 0:1 | - | - | -',
  k='kit shack 0:.13 | -', k2='kit frame 0:.35 4:.15 ; shack 0:.15 3:.12',
  form='''
  i : - / gt / sea dyn=.55
  A : ~tenor / gt / sea
  A : ~tin-1 / gt wh k / bass
  B : ~viola / hp k / bass pad=high
  A : ~cello / gt / pad=soft with=B@~clarinet-1
  B : ~violins / hp gt k2 / bass pad=low ans=horn:50-62 sea
  A : ~fiddle / gt hp k2 / bass pad=soft with=B@~cello-1
  A : ~tenor / gt / sea dyn=.65''', end='gut', roll=.17)

piece('galleon-13', 'Barnacle Reel', 'they hold on tighter in the fast bits',
  speed=.147, size=8, beat=2, key='A dorian', lilt=(0, .05), hall=(1.1, 1.), orn=.35,
  A='a4 c5 e5 c5 a5 e5 c5 e5 | g5 e5 d5 e5 g5:2 e5:2 | a4 c5 e5 c5 a5 e5 c5 b4 | g4 b4 d5 b4 a4:4 | a4 c5 e5 c5 a5 e5 c5 e5 | f#5 a5 d5 f#5 e5:4 | c5 e5 b4 d5 a4 c5 g4 b4 | a4:3 b4 a4:4',
  B='a5:2 b5 a5 g5 e5 d5 e5 | g5:2 a5 g5 e5 d5 b4 d5 | c5 e5 g5 e5 a5 g5 e5 d5 | b4 d5 g5 d5 e5:4 | a5:2 b5 a5 g5 e5 d5 e5 | f#5 g5 a5 f#5 d5 e5 f#5 d5 | e5 g5 d5 e5 c5 d5 b4 g4 | a4:3 b4 a4:4',
  a='Am G Am G/Am Am D/Em Am/G Am', b='Am G C G/Em Am D Am/G Am', i='Am G Am G',
  l='hand lute | 0b 2s 3s.5 4f 6s 7s.5', cs='arp cspic 45-59 r1 | 0:0 3:1 4:0 6:2', mb='arp marimba 57-76 r1 | 0:0 1:1 3:2 4:3 6:1 7:2', bl='arp glock 81-97 r3 | - | - | - | 4:2 6:3',
  k='kit frame 0:.65 3:.35 4:.55 7:.25 ; rope 2:.3 6:.4', k2='kit frame 0:.85 2:.3 3:.45 4:.65 7:.35 ; rope 0:.35 1:.2 2:.4 3:.25 4:.35 5:.2 6:.5 7:.35 ; tamb 2:.3 6:.45 ; clap 2:.2 6:.3', f='kit rope 0:.5 1:.5 2:.6 3:.6 4:.7 5:.7 6:.9 7:.8 ; frame 0:.8 3:.7 6:.9',
  form='''
  A : fiddle /  / dyn=.8
  A : fiddle / l k / bass=bass:0,4
  B : fiddle / l k / bass=bass:0,4 fill=f
  A : tin / cs mb k / drone=cello:a2,e3
  B : tin+clarinet-1 / l cs k2 / walk
  A : pluck>gstac>xylo>kstac / k / drone=cello:a2,e3 orn=0 fill=f
  B : recorder+viola-1 / l mb k2 / bass=bass:0,4
  A : pipes+fiddle / l k2 / bass=bass:0,4 fill=f
  B : fiddle+tin / l cs mb k2 / walk pad=low
  A+3 : fiddle+tin / l cs bl k2 / bass=bass:0,4 pad=low ans=horn:53-65
  B+3 : violins+tin+clarinet-1 / l cs mb k2 / walk pad=low fill=f
  A+3 : fiddle+recorder+tin / l cs mb bl k2 / bass=bass:0,4 pad=low
  A : fiddle /  / dyn=.8''', end='lute', roll=.015)

piece('galleon-14', 'The Captain’s Good Coat', 'eleven holes; he introduces them by name',
  speed=.26, size=8, beat=2, key='F major', lilt=(0, .06), hall=(1.7, .95), orn=.2, sway=.03,
  A='c4:3 f4 a4:3 g4 | f4:2 g4:2 c4:4 | d4:3 f4 bb4:3 a4 | g4:6 -:2 | a4:3 c5 f5:3 e5 | d5:2 c5:2 a4:4 | bb4:2 a4:2 g4:2 e4:2 | f4:6 -:2',
  B='f5:3 e5 d5:2 c5:2 | d5:3 e5 f5:4 | c5:3 bb4 a4:2 g4:2 | a4:3 bb4 c5:4 | d5:3 e5 f5:2 a5:2 | g5:3 f5 d5:4 | c5:2 b4:2 d5:2 g4:2 | c5:6 -:2',
  a='F F/C Bb C F F/Dm Gm/C F', b='F Bb F/C F Bb Gm/Bb G C', i='F Bb C F',
  tu='arp tuba 29-46 r1.4 | 0:0 4:1', hp='arp lute 53-74 r2 | 0:0 2:2 3:3 4:4 6:3 | 0:0 1:2 2:3 4:4 6:2', st='stab bstac:46-58 horn:53-65 | - | 6:.6 7:.45', pz='arp vpizz 60-79 r1 | 2:1 6:2 | 2:2 5:1 6:3',
  k='kit rope 0:.25 2:.2 4:.25 6:.2 7:.12', k2='kit mallet 0:.45 4:.3 ; rope 0:.35 2:.25 3:.15 4:.35 6:.3 7:.2 ; tamb 2:.2 6:.3',
  form='''
  i : - / tu k / dyn=.6
  A : horn / tu k / 
  A : horn+cello / tu hp k / 
  B : ~violins / hp k2 / bass=bass:0,4 pad=soft
  A : ~trumpet-1 / hp st k2 / bass=bass:0,4
  B : ~clarinet / hp pz k / bass=bass:0,4 pad=high dyn=.85
  A : bassoon / tu pz k / with=B@~flute-1
  A+2 : ~violins+horn / hp st k2 / bass=bass:0,4 pad=low
  B+2 : ~violins+trumpet-1 / hp tu pz k2 / pad=wide ans=bone:47-59
  A : horn / tu k / dyn=.65''', end='lute', roll=.07)

piece('galleon-15', 'Moonlit Smugglers, Very Quiet, Mostly', 'someone has brought a goat',
  speed=.22, size=8, beat=2, key='E minor', lilt=(0, .16), hall=(1.7, .9), orn=.15,
  A='e4 -:1 g4 b4 a4:2 g4:2 | f#4 -:1 a4 c5 b4:4 | e4 -:1 g4 b4 e5:2 d5:2 | c5 b4 a4 g4 f#4:4 | g4 -:1 b4 d5 c5:2 b4:2 | a4 -:1 c5 e5 d5:4 | c5 b4 a4 f#4 d#4 f#4 a4 c5 | b4:4 e4:4',
  B='b4:4 e5:4 | d5:3 c5 b4:4 | a4:4 c5:2 e5:2 | d5:8 | g5:4 f#5:2 e5:2 | d5:3 e5 c5:4 | b4:2 d#5:2 f#5:2 a4:2 | g4:4 e4:4',
  G='-:8 | -:6 g5 -:1 | -:8 | -:8 | -:8 | -:5 a5 f#5 -:1 | -:8 | -:4 g5 -:1 e5 -:1',
  a='Em D/Em Em Am/D G/C Am/D Am/B Em', b='Em G Am G C G/Am B Em', i='Em Am B Em',
  tp='arp bspic 28-42 r1 | 0:0 4:1 | 0:0 3:1 4:0', pz='arp pizz 52-69 r1 | 2:1 6:2 | 2:2 5:1 6:3', mb='arp mbira 59-78 r2 | 1:1 3:3 5:2 7:4 | 1:3 2:2 5:4', cl='arp concert 40-76 r5 | 0:0 2:2 4:4 | 0:1 3:3 6:5',
  k='kit tap 2:.15 6:.18 7:.1 ; shack 0:.2', k2='kit frame 0:.45 4:.3 ; tap 2:.25 6:.3 7:.15 ; shake 1:.1 3:.12 5:.1 7:.15 ; block 3:.15',
  form='''
  i : - / tp k / sea dyn=.55
  A : pizz / tp k / 
  A : bassoon / tp pz k / with=G@oboe-1
  B : ~clarinet-1 / cl mb k2 / bass pad=soft
  A : vpizz / tp mb k / with=G@oboe-1 bass
  B : ~cello / cl pz / bass pad=trem dyn=.85
  A : bassoon>pluck>tuba>gstac / k tp / with=G@clarinet
  A+3 : ~violins+bassoon / tp pz mb k2 / bass=bass:0,4 pad=soft
  B+3 : ~violins+horn-1 / cl mb pz k2 / bass pad=low ans=flute:71-83
  A : pizz / tp k / with=G@oboe-1 dyn=.6 sea''', end='gut', roll=.06)

piece('galleon-16', 'St. Nobody’s Fire', 'a small blue light on every mast, and not one of them hot',
  speed=.3, size=7, beat=2, key='G lydian', hall=(2.8, .9), sway=.05, orn=0., air=1.,
  A='d5:4 b4:3 | c#5:2 d5:2 e5:3 | f#5:4 d5:3 | b4:7 | g5:4 e5:3 | f#5:2 e5:2 c#5:3 | a4:4 c#5:3 | b4:7',
  B='b5:4 a5:3 | f#5:2 e5:2 d5:3 | e5:4 g5:3 | a5:7 | d5:4 f#5:3 | e5:2 d5:2 b4:3 | c#5:4 a4:3 | d5:7',
  a='G A D G Em A A G', b='G Bm Em D Bm Em A D', i='G A Bm A',
  sh='arp shiver 55-76 r5 | 0:1 | - | 2:2 | -', kb='arp kalimba 62-86 r3 | 0:0 1:2 3:4 5:3 | 1:1 2:3 4:5 6:4', hp='arp concert 43-83 r5 | 0:0 2:2 4:4 5:5 | 0:0 1:1 2:3 4:6', gl='arp bowed 66-83 r7 | - | 0:1 | - | 0:2',
  k='kit triangle 0:.1 4:.08 | -', k2='kit mallet 0:.35 4:.2 ; frame 2:.18 6:.2 ; triangle 0:.1 4:.1 ; shack 0:.15',
  form='''
  i : - / kb sh / dyn=.55 wind
  A : ~viola / kb k / 
  A : ~flute-1 / kb hp k / bass
  B : ~violins / hp gl k2 / bass pad=soft
  A : ~horn-1 / kb gl k / bass pad=glass
  B : ~cello / hp sh / bass pad=high dyn=.85
  A : glock-1 / kb k / drone=cello:g2,d3 dyn=.8
  A+2 : ~violins+clarinet / hp kb k2 / bass pad=low
  B+2 : ~violins+horn-1 / hp kb gl k2 / bass pad=wide ans=flute:71-83 swell
  A : ~viola / kb sh / dyn=.6''', end='concert', roll=.18)

piece('galleon-17', 'Argument of the Rigging', 'every rope is certain that it is the one that matters',
  speed=.18, size=7, beat=2, key='E mixo', hall=(1.3, 1.), orn=.25,
  A='e5:2 b4 e5 f#5:2 g#5 | a5 g#5 f#5 e5 f#5:3 | e5:2 b4 e5 f#5:2 g#5 | f#5 d5 b4 d5 e5:3 | a5:2 g#5 f#5 e5:2 c#5 | b4 c#5 d5 f#5 e5:3 | d5:2 b4 d5 a4:2 b4 | e4:4 b4:3',
  B='b5:3 g#5:2 e5:2 | f#5 g#5 a5 g#5 f#5:3 | a5:3 f#5:2 d5:2 | e5 f#5 g#5 f#5 e5:3 | c#5:3 e5:2 a5:2 | g#5 f#5 e5 c#5 b4:3 | d5:3 f#5:2 a5:2 | b5:4 b4:3',
  a='E D/B E D/E A D/E D E', b='E D/B D E A E D B', i='E D A E',
  l='hand lute | 0b 2s 3s.5 4f 6s', rk='arp cspic 40-57 r1 | 0:0 2:0 4:1 6:2', kb='arp vpizz 59-80 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3', gt='arp gut 52-73 r2 | 0:1 2:2 3:3 4:1 6:4',
  k='kit block 0:.3 2:.2 4:.3 6:.2 ; rope 3:.15 5:.2', k2='kit frame 0:.75 3:.3 4:.55 ; block 0:.25 2:.25 4:.25 6:.3 ; rope 1:.2 2:.3 3:.25 5:.3 6:.4 ; tamb 2:.2 4:.3', f='kit rope 0:.5 1:.4 2:.5 3:.6 4:.6 5:.7 6:.8 ; block 0:.35 2:.35 4:.4 ; frame 0:.8 4:.8',
  form='''
  i : - / rk k / dyn=.65
  A : tin / rk k / 
  A : tin+fiddle-1 / l rk k / bass=bass:0,4
  B : fiddle / l kb k2 / bass=bass:0,4 fill=f
  A : clarinet / gt k / bass=bass:0,4
  B : ~horn / l gt k2 / bass=bass:0,4 pad=soft
  A : pluck>gstac>recorder>xylo-1 / k rk / orn=.05
  B : recorder+viola-1 / l kb k2 / walk fill=f
  A : fiddle+pluck / l gt rk k2 / bass=bass:0,4
  B+2 : violins+tin / l kb rk k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : fiddle+tin / l kb gt k2 / bass=bass:0,4 pad=low fill=f
  A : tin / l rk k / dyn=.75''', end='lute', roll=.02)

piece('galleon-18', 'Below Decks, Dominoes', 'the stakes are biscuits; the biscuits are winning',
  speed=.195, size=8, beat=2, key='C major', lilt=(0, .26), hall=(1.1, .95), orn=.2,
  A='e4 g4 c5 e5 d5:2 a4:2 | c5 b4 a4 g4 e4:4 | f4 a4 c5 f5 e5:2 c5:2 | d5 c5 b4 a4 g4:4 | e4 g4 c5 e5 g5:2 e5:2 | f5 e5 d5 c5 a4:4 | d5 f5 e5 d5 c5 b4 a4 b4 | c5:4 -:4',
  B='a4:2 c5 e5 a5:2 e5:2 | g5 f5 e5 d5 c5:4 | b4:2 d5 f5 a5:2 f5:2 | e5 d5 c5 b4 g4:4 | c5:2 e5 g5 bb5:2 g5:2 | a5 g5 f5 e5 f5:4 | f#5 e5 d5 c5 a4 c5 d5 f#5 | g5:4 -:4',
  a='C F/C F G C F G C', b='Am C G C C7 F D7 G7', i='C Am Dm G7',
  l='hand gut | 0b 2s 4f 6s 7s.3', cl='arp bassoon 41-57 r1 | 0:0 2:1 4:2 6:1', dm='kit block 0:.3 3:.2 4:.25 7:.2 | block 1:.2 2:.3 6:.3 | block 0:.3 3:.2 4:.25 7:.2 | block 2:.25 4:.3 5:.2 6:.25 7:.3', xy='arp xylo 72-91 r1 | - | - | - | 4:1 5:3 6:2 7:4', mb='arp marimba 52-72 r1 | 0:1 3:2 6:3 | 1:2 4:1 7:3',
  k='kit tap 2:.3 6:.35 7:.15', k2='kit cajon 0:.6 3:.3 5:.35 ; slap 2:.4 6:.45 ; shake 0:.2 1:.12 2:.2 3:.15 4:.2 5:.12 6:.25 7:.18',
  form='''
  i : - / cl dm / dyn=.65
  A : clarinet / l dm / walk
  A : clarinet+pluck / l dm k / walk
  B : fiddle / l mb k2 / walk
  A : pizz / l dm / walk orn=0 with=B@~cello-1
  A : trumpet-1 / l cl k2 / bass=bass:0,4
  B : piccolo-1 / l mb dm k / walk
  A : tuba>recorder>kstac>fiddle / dm k / orn=.1
  B : ~horn+cello / l mb k2 / walk pad=soft dyn=.9
  A+2 : fiddle+clarinet / l cl xy k2 / walk
  B+2 : violins+tin / l mb dm k2 / walk pad=low ans=bone:47-59
  A : clarinet / l dm / walk dyn=.75''', end='gut', roll=.03)

piece('galleon-19', 'Figurehead, Freshly Painted', 'she has opinions about the blue',
  speed=.17, size=9, beat=3, key='A major', cut=3, hall=(1.4, 1.), orn=.3,
  A='c#5:2 e5 a5:2 g#5 f#5:3 | e5:2 c#5 b4:2 c#5 a4:3 | d5:2 f#5 a5:2 f#5 e5:3 | c#5:2 a4 b4:6 | c#5:2 e5 a5:2 b5 c#6:3 | b5:2 a5 f#5:2 a5 e5:3 | d5:2 c#5 b4:2 c#5 d5:3 | a4:6 -:3',
  B='f#5:3 a5:3 f#5:3 | e5:3 c#5:3 a4:3 | b4:3 d5:3 f#5:3 | e5:6 c#5:3 | f#5:3 a5:3 c#6:3 | b5:3 g#5:3 e5:3 | d5:3 f#5:3 b4:3 | e5:9',
  a='A/A/D A D/D/A A/E/E A E/D/A Bm/E/E A', b='D A Bm A D E Bm E', i='A D E A',
  hp='arp harp 45-76 r2 | 0:0 2:1 3:2 5:3 6:4 8:3 | 0:0 2:2 3:3 5:4 6:2', pz='arp pizz 40-57 r1 | 0:0 3:1 6:2 | 0:0 3:1 6:0 8:2', wd='arp clarinet 57-74 r1 | - | 6:0 7:1 8:2', gt='arp gut 52-73 r2 | 2:1 3:2 5:3 6:2 8:1',
  k='kit frame 0:.45 3:.25 6:.3 ; shake 2:.15 5:.15 8:.18', k2='kit frame 0:.65 3:.4 5:.2 6:.45 8:.25 ; tamb 3:.25 6:.3 ; shake 0:.15 2:.15 3:.15 5:.15 6:.15 8:.2 ; block 2:.15 5:.15 8:.2', f='kit frame 0:.6 2:.4 3:.6 5:.5 6:.7 7:.6 8:.7 ; tamb 6:.4 7:.35 8:.4',
  form='''
  i : - / hp k / dyn=.65
  A : recorder / pz hp k / 
  A : fiddle+recorder / pz gt k / fill=f
  B : ~cello / hp k / bass=bass:0,6 pad=high
  A : clarinet / pz gt wd k2 / 
  B : ~horn / hp gt k2 / bass=bass:0,6 pad=soft fill=f
  A : pluck>flute>gstac>tin / pz k / orn=.1
  B : ~violins+oboe / hp k2 / bass=bass:0,6 pad=low
  A+2 : fiddle+tin / gt pz k2 / bass=bass:0,6 fill=f
  B+2 : ~violins+horn-1 / hp gt k2 / bass=bass:0,6 pad=wide ans=trumpet:58-70
  A+2 : fiddle+recorder+clarinet-1 / hp pz k2 / bass=bass:0,6 pad=low
  A : recorder / hp k / dyn=.7''', end='harp', roll=.05)

piece('galleon-20', 'The Tide Table Is Wrong Again', 'the moon has been informed',
  speed=.24, size=10, beat=2, key='D minor', hall=(1.8, .95), sway=.04, orn=.1,
  A='d5:3 e5 f5:2 e5:2 d5:2 | a4:6 -:4 | bb4:3 c5 d5:2 c5:2 bb4:2 | a4:6 f4:4 | g4:3 a4 bb4:2 d5:2 g5:2 | f5:4 e5:2 d5:4 | c5:2 e5:2 d5:2 c5:2 e4:2 | d4:6 -:4',
  B='f5:4 a5:2 g5:4 | e5:4 g5:2 c5:4 | d5:4 f5:2 bb5:4 | a5:10 | bb5:4 a5:2 g5:4 | a5:4 f5:2 d5:4 | g5:2 f5:2 e5:2 d5:2 c#5:2 | d5:10',
  a='Dm Dm Bb Dm Gm Dm C Dm', b='F C Bb F Gm Dm A Dm', i='Dm Bb Gm Dm',
  ro='arp concert 38-70 r4 | 0:0 1:1 2:2 3:3 4:4 6:3 8:2 | 0:0 2:2 3:3 4:4 6:5 7:4 8:3', pz='arp bspic 28-45 r1 | 0:0 4:1 6:0 | 0:0 3:0 6:1 8:0', cl='arp glock 82-97 r3 | - | 4:2 8:1 | - | 5:3', vb='arp viola 53-70 r3 | 0:0 4:1 | 0:1 6:0',
  k='kit mallet 0:.35 6:.2 ; shack 4:.1 8:.12', k2='kit giant 0:.5 6:.35 ; frame 4:.3 8:.35 ; shake 0:.15 2:.12 4:.18 6:.12 8:.18',
  form='''
  i : - / ro / sea dyn=.55
  A : ~bassoon / ro k / sea
  A : ~viola+bassoon / ro pz cl k / 
  B : ~horn / ro pz k2 / pad=low
  A : ~clarinet / vb pz cl k / orn=.2
  B : ~cello / ro k / bass=bass:0,6 pad=high sea dyn=.9
  A : ~violins / ro pz k2 / pad=soft ans=bone:46-58
  B : ~violins+horn-1 / ro vb k2 / bass=bass:0,6 pad=low swell
  A : ~oboe / ro cl k / sea dyn=.75''', end='concert', roll=.12)

piece('galleon-21', 'Two Left Boots, One Right Foot', 'traded fairly, for a barrel of what was probably cider',
  speed=.172, size=6, beat=3, key='G dorian', lilt=(0, .04, .06), hall=(1.2, 1.), orn=.35,
  A='g4 a4 bb4 d5:2 c5 | bb4 a4 g4 f4:3 | g4 a4 bb4 d5:2 f5 | g5:3 d5:3 | f5 g5 f5 d5 c5 bb4 | c5 d5 c5 a4:2 f4 | bb4 a4 g4 f4 g4 a4 | g4:3 g4:3',
  B='g5:2 bb5 a5 g5 f5 | g5 f5 d5 c5 d5 f5 | e5:2 g5 c5 e5 g5 | f5 d5 c5 a4:3 | bb4:2 d5 f5 d5 bb4 | a4 c5 f5 a5 f5 c5 | d5 c5 bb4 a4 c5 a4 | g4:3 g4:3',
  C='d5:5 c5 | bb4:3 g4:3 | c5:5 d5 | eb5:3 c5:3 | f5:5 eb5 | d5:3 bb4:3 | a4:3 c5:3 | d5:6',
  a='Gm Gm/F Gm Gm Bb F Gm/F Gm', b='Gm Gm C F Bb F Gm/F Gm', c='Gm Gm Cm Cm Bb Bb F D', i='Gm F Bb F',
  l='hand lute | 0b 2s.6 3s 5s.5', sq='arp bassoon 55-70 r1 | 2:1 5:1 | 2:2 5:1', xy='arp vspic 62-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:2 1:1 2:0 3:1 4:2 5:3', pz='arp pizz 43-60 r1 | 0:0 3:1',
  k='kit tap 0:.4 2:.2 3:.35 5:.25', k2='kit frame 0:.75 3:.5 5:.3 ; tap 2:.3 3:.3 5:.35 ; tamb 0:.25 1:.12 2:.2 3:.3 4:.12 5:.25', st='kit clap 0:.4 3:.45 ; giant 0:.5 3:.3', f='kit tap 0:.5 1:.5 2:.5 3:.6 4:.6 5:.7 ; frame 0:.7 3:.8',
  form='''
  i : - / k pz / dyn=.7
  A : tenor / st pz / 
  A : fiddle / l pz k / fill=f
  B : fiddle+tin / l sq k2 / bass=bass:0,3
  C : ~horn / l xy / bass=bass:0,3 pad=soft
  A : pluck+recorder / l sq k / bass=bass:0,3
  B : clarinet / pz xy k / bass=bass:0,3 fill=f
  C : ~cello+viola / l pz k / pad=high dyn=.9
  A : tuba-1>tin>bone-1>recorder / st pz / orn=.05
  B : tin+fiddle / l sq k2 / bass=bass:0,3
  C+2 : ~violins+trumpet-1 / l xy k2 / bass=bass:0,3 pad=low
  A+2 : fiddle+clarinet / l pz k2 / bass=bass:0,3 fill=f
  B+2 : violins+tin+fiddle / l sq xy k2 / bass=bass:0,3 pad=low
  A+2 : fiddle+tin / l st k2 / bass=bass:0,3
  A : tenor / st pz / dyn=.8''', end='lute', roll=.02)

piece('galleon-22', 'Under a Sky Nobody Has Named', 'the navigator draws a goat and calls it good',
  speed=.33, size=8, beat=2, key='E lydian', hall=(2.4, .9), sway=.07, orn=.05, slow=1.5, air=1.,
  A='b4:4 g#5:4 | f#5:3 e5 a#4:4 | b4:2 c#5:2 e5:4 | f#5:8 | g#5:4 b5:4 | a#5:3 g#5 f#5:4 | e5:2 c#5:2 f#5:2 d#5:2 | e5:8',
  B='c#5:4 e5:4 | g#5:3 f#5 e5:4 | a#4:4 c#5:4 | b4:8 | c#5:4 g#5:4 | b5:3 a#5 g#5:4 | f#5:2 e5:2 c#5:2 a#4:2 | b4:8',
  a='E F# E B E F# C#m/B E', b='C#m C#m F# B C#m E F# B', i='E F# C#m B',
  hp='arp harp 40-80 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:3 5:5 6:4', gl='arp glass 71-88 r7 | 2:1 | - | 4:2 | -', vb='arp vibes 59-80 r5 | - | 1:1 2:2 4:3 | - | 0:3 3:2 5:1', lo='arp cello 40-57 r5 | 0:0 | 0:1',
  k='kit glint 6:.07 | -', k2='kit mallet 0:.25 ; shake 2:.08 4:.1 6:.08 ; triangle 5:.06',
  form='''
  i : - / hp gl / sea dyn=.5
  A : ~flute-1 / hp gl / bass
  A : ~horn-1 / hp vb k / bass
  B : ~viola / hp lo k / pad=glass
  A : ~clarinet / vb lo gl / pad=high dyn=.9
  B : ~violins / hp vb k2 / bass pad=low
  A : ~violins+horn-1 / hp gl k2 / bass pad=wide swell
  A : ~flute-1 / hp vb / bass sea dyn=.6''', end='harp', roll=.16)

piece('galleon-23', 'Mutiny, Postponed for Soup', 'they will take the ship after the second helping',
  speed=.19, size=8, beat=2, key='B minor', lilt=(0, .1), hall=(1.4, .95), orn=.15,
  A='b4 -:1 b4 d5 f#5:2 e5 d5 | c#5 -:1 c#5 e5 d5 c#5 b4:2 | b4 -:1 b4 d5 f#5:2 a5 g5 | f#5:4 -:4 | g5 -:1 g5 f#5 e5:2 d5 c#5 | f#5 -:1 f#5 e5 d5:2 c#5 b4 | e5 d5 c#5 b4 a#4 c#5 e5 c#5 | b4:4 -:4',
  B='d5:3 e5 f#5:2 a5:2 | g5:3 f#5 e5:4 | c#5:3 d5 e5:2 g5:2 | f#5:6 -:2 | b5:3 a5 g5:2 f#5:2 | e5:3 f#5 g5:4 | f#5:2 e5:2 c#5:2 a#4:2 | b4:6 -:2',
  a='Bm A/Bm Bm Bm Em Bm F# Bm', b='D Em A D G Em F# Bm', i='Bm Em F# Bm',
  st='arp gstac 40-57 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:1 4:0 5:1 6:2', bn='arp bstac 38-52 r1 | 0:0 3:0 6:1', vp='arp vpizz 59-78 r1 | 1:1 3:2 5:3 7:2 | 3:1 7:3', l='hand gut | 0b 2s 4b 6s 7s.4', ch='stab hstac:54-66 | - | 6:.5 7:.6 | - | 4:.7',
  k='kit block 0:.25 4:.2 ; frame 0:.35 6:.2', k2='kit frame 0:.65 3:.35 4:.45 6:.4 ; rope 2:.25 6:.35 7:.2 ; tamb 2:.2 6:.25', f='kit rope 0:.3 1:.35 2:.4 3:.45 4:.5 5:.6 6:.7 7:.8 ; frame 0:.7 4:.7',
  form='''
  i : - / st k / dyn=.6
  A : bassoon / st k / 
  A : bassoon+pizz / bn vp k / 
  B : ~clarinet / l st k / bass=bass:0,4
  A : fiddle / st ch k2 / bass=bass:0,4 fill=f
  B : ~cello / l vp k / bass=bass:0,4 pad=high
  A : xylo-1>tuba>flute>gstac / k bn / orn=.05
  B : ~horn+viola / l st k2 / bass=bass:0,4 pad=soft fill=f
  A : violins+clarinet / bn vp ch k2 / pad=low
  B+3 : ~violins+trumpet-1 / l st vp k2 / bass=bass:0,4 pad=low
  A+3 : violins+fiddle / st bn ch k2 / fill=f pad=low
  A : bassoon / st k / dyn=.7''', end='gut', roll=.04)

piece('galleon-24', 'The Anchor Comes Up Holding a Teapot', 'half the ocean poured out of the spout',
  speed=.155, size=12, beat=3, key='D mixo', hall=(1.5, 1.), orn=.25,
  A='d5:2 f#5 a5:3 g5:2 e5 c5:3 | d5:2 e5 f#5:2 g5 a5:6 | b5:2 a5 g5:3 a5:2 g5 e5:3 | f#5:2 d5 e5:2 c5 d5:6 | d5:2 f#5 a5:3 c6:2 b5 a5:3 | g5:2 f#5 e5:2 g5 f#5:6 | e5:2 d5 c5:3 g5:2 e5 c5:3 | d5:6 a4:6',
  B='b4:3 d5:3 g5:6 | f#5:3 e5:3 d5:6 | c5:3 e5:3 g5:6 | f#5:6 a5:6 | b5:3 a5:3 g5:6 | a5:3 f#5:3 d5:6 | e5:3 g5:3 c5:3 e5:3 | d5:12',
  a='D/D/C/C D G/G/C/C D D C/C/D/D C D', b='G D C D G D C D', i='D C G D',
  hp='arp gut 50-74 r2 | 0:0 2:1 3:2 5:3 6:4 8:3 9:2 11:1', pz='arp pizz 38-57 r1 | 0:0 6:1 | 0:0 3:1 6:0 9:2', fl='arp psaltery 66-85 r2 | - | 6:1 8:2 9:3 11:4 | - | 6:4 8:3 9:2 11:1', ob='arp ostac 60-76 r1 | 2:0 5:1 8:2 11:1',
  k='kit frame 0:.45 6:.35 9:.2 ; shake 0:.15 2:.12 3:.15 5:.12 6:.18 8:.12 9:.15 11:.15', k2='kit giant 0:.55 6:.4 ; frame 3:.4 5:.2 9:.45 11:.3 ; tamb 3:.25 9:.3 ; shake 0:.18 2:.13 3:.2 5:.13 6:.2 8:.13 9:.22 11:.15', f='kit frame 0:.5 2:.4 3:.5 5:.5 6:.6 8:.6 9:.7 10:.6 11:.75',
  form='''
  i : - / hp k / dyn=.65
  A : tin / hp pz k / 
  B : ~horn / hp fl k / bass=bass:0,6 pad=soft
  A : fiddle+tin-1 / pz ob k2 / bass=bass:0,6 fill=f
  B : ~viola+cello-1 / hp fl k / bass=bass:0,6
  A : clarinet>recorder>bassoon>flute / pz hp k / orn=.15
  B+2 : ~violins / hp ob k2 / bass=bass:0,6 pad=soft fill=f
  A+2 : fiddle+recorder / hp pz fl k2 / bass=bass:0,6 pad=low
  B+2 : ~violins+trumpet-1 / hp ob k2 / bass=bass:0,6 pad=wide
  A : tin+fiddle / hp pz k2 / bass=bass:0,6 dyn=.8''', end='gut', roll=.05)

piece('galleon-25', 'Last Lantern on the Jetty', 'someone’s mother lit it, and someone’s mother will wait',
  speed=.3, size=6, beat=2, key='C major', hall=(2., .95), sway=.07, orn=.2, slow=1.6, air=1.,
  A='g4:2 c5:2 d5:2 | e5:4 d5 c5 | a4:2 c5:2 f5:2 | e5:6 | g5:3 f5 e5:2 | d5:3 c5 a4:2 | b4:2 d5:2 g4:2 | c5:6',
  B='a5:3 g5 e5:2 | f5:3 e5 c5:2 | d5:2 e5:2 f5:2 | g5:6 | a5:3 g5 c5:2 | f5:3 e5 d5:2 | e5:2 d5:2 b4:2 | c5:6',
  a='C C F C Em Dm G C', b='Am F Dm G F Dm G C', i='C F G C',
  gt='arp gut 43-69 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 4:2', hp='arp harp 43-79 r5 | 0:0 1:1 2:3 3:4 4:5 | 0:0 2:3 4:4', bl='arp chime 67-79 r7 | - | - | - | 2:1', wd='arp clarinet 55-70 r2 | - | - | 2:1 4:2 | 0:1 3:0',
  k='kit shake 0:.1 2:.07 4:.09', k2='kit frame 0:.35 4:.2 ; shake 0:.12 2:.09 4:.12 5:.07 ; tamb 4:.1',
  form='''
  i : - / gt / sea dyn=.55
  A : ~pipes / gt k / sea
  A : ~cello / gt wd k / bass
  B : ~oboe / hp k / bass pad=soft
  A : pluck+recorder / gt bl k / bass dyn=.9
  B : ~violins / hp wd k2 / bass pad=low
  A+2 : ~horn+viola / hp gt k2 / bass pad=high
  B+2 : ~violins+horn-1 / hp gt k2 / bass pad=wide ans=bassoon:46-58
  A : ~fiddle / gt bl k / bass sea dyn=.8
  A : ~pipes / gt / sea dyn=.6''', end='gut', roll=.13)

piece('galleon-26', 'Haul, and the Moon Hauls Back', 'one calls, the deck answers; nobody asks what is on the other end of the rope',
  film=True, speed=.19, size=6, beat=3, cut=2, key='D dorian', lilt=(0, .04), hall=(2., 1.), orn=.25, sway=.03, slow=1.4, air=1.5,
  A='d4:2 e4 f4:2 g4 | a4:3 a4:3 | d5:2 c5 a4:2 g4 | a4:6 | c5:2 d5 c5:2 a4 | g4:3 e4:3 | f4:2 e4 c4:2 e4 | d4:6',
  B='f5:3 e5:2 d5 | c5:3 a4:3 | d5:3 c5:2 a4 | g4:6 | a4:3 b4:2 c5 | d5:3 a4:3 | g4:2 f4 e4:2 c4 | d4:6',
  C='d5 e5 d5 a4 b4 a4 | f4 g4 a4 d5:2 a4 | c5 d5 c5 g4 a4 g4 | e4 f4 g4 c5:2 g4 | d5 e5 f5 e5 d5 c5 | a4 b4 c5 d5:2 a4 | f4 a4 d5 e4 g4 c5 | d5:3 d4:3',
  i='D5 D5 C D5', a='Dm Dm/F Dm Am F C Dm/C Dm', b='Dm/C F Dm/F C Am/G Dm C Dm', c='Dm Dm C C Dm Am/Dm Dm/C Dm', z='Dm C D5 D5',
  bas='arp bspic 28-43 r1 | 0:0 3:1 5:0 | 0:0 3:0', low='arp cspic 45-62 r1 | 0:0 2:1 3:2 5:1', pl='arp pizz 45-64 r2 | 0:0 2:2 3:1 5:2',
  far='kit giant 0:.5 3:.3 | giant 0:.5 ; sticks 3:.3 5:.2', k='kit giant 0:1 3:.6 ; clap 3:.6 ; sticks 2:.3 5:.35 | giant 0:1 2:.4 3:.6 ; clap 3:.6 ; sticks 5:.4', k2='kit war 0:1 3:.8 5:.4 ; giant 2:.4 ; clap 3:.8 ; sticks 1:.3 2:.4 4:.3 5:.45 ; tamb 3:.4 | war 0:1 2:.5 3:.8 ; sub 0:.5 ; clap 3:.8 ; sticks 1:.3 4:.4 5:.45 ; tamb 3:.4 5:.3',
  f='kit war 0:1 2:.7 3:.9 5:1 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.9 5:1 ; clap 3:.8',
  form='''
  i : - / far / drone=ground:d2 sea wind dyn=.4>.6
  A : fiddle>~men-1 / far / drone=ground:d2 sea tempo=.85 dyn=.7 every=2
  A : fiddle>~men-1 / k bas / dyn=.8>.95 every=2 fill=f
  B : ~men-1 / k bas pl / bass=bass:0,3 dyn=.9>1
  C : fiddle / k bas pl / bass=bass:0,3 dyn=.95>1.05 fill=f
  A : fiddle+recorder>~men-1+~cello-1 / k2 bas low / pad=low dyn=1.05>1.15 every=2 fill=f rit=.3 hold=3
  B : ~maids>~cello-1 / - / sea wind pad=hum tempo=.62 dyn=.45>.6
  i : - / k bas / drone=ground:d2 dyn=.6>1 swell=thunder
  C : fiddle+recorder / k2 bas low / bass=bass:0,3 dyn=1.05>1.15
  B+2 : ~men-1+~women / k2 bas low / bass=bass:0,3 pad=low dyn=1.1>1.2 fill=f
  A+2 : fiddle+~viola>~men-1+~women / k2 bas low / bass=bass:0,3 pad=low+choir dyn=1.2>1.3 every=2 fill=f
  C+2 : fiddle+recorder / k2 bas low / bass=bass:0,3 pad=low dyn=1.25>1.35 fill=f rit=.35
  z+2 : - / far / drone=ground:e2 sea pad=hum dyn=.5>.3 tempo=.8''', end='war: ground:e2 men:e3,b3 fiddle:e4,b4', roll=.03)

piece('galleon-27', 'She Went Round the Cape Sideways', 'the storm had her for a night and a day; the crew sang the whole time, because a ship that is sung to does not listen to the rocks',
  film=True, speed=.155, size=12, beat=3, key='G harm', hall=(2.3, .95), orn=.05, sway=.03, slow=1.5, air=2.,
  A='d4:3 g4:3 bb4:3 a4:3 | g4:6 bb4:3 a4:3 | c5:3 g4:3 eb4:3 g4:3 | a4:9 -:3 | bb4:3 g4:3 d5:3 c5:3 | bb4:3 a4:3 g4:6 | c5:3 eb5:3 a4:3 f#4:3 | g4:9 -:3',
  B='d5:6 eb5:3 d5:3 | c5:6 a4:6 | bb4:6 c5:3 d5:3 | eb5:9 -:3 | g5:6 f5:3 eb5:3 | d5:6 bb4:6 | c5:3 eb5:3 a4:3 d5:3 | d5:9 -:3',
  C='g4 bb4 d5 g5 d5 bb4 a4 bb4 c5 bb4 a4 g4 | f#4 a4 d5 a4 f#4 d4 eb4 g4 c5 g4 eb4 c4 | d4 g4 bb4 d5 bb4 g4 c4 eb4 g4 c5 bb4 a4 | f#4 a4 c5 d5 c5 a4 g4:3 -:3',
  E='bb4:12 | a4:6 c5:6 | d5:6 bb4:6 | g4:12 | bb4:12 | bb4:6 g4:6 | g4:6 f#4:6 | f#4:12',
  i='G5 G5 Eb D', a='Gm Gm Cm D Gm Eb Cm/D Gm', b='Gm F Bb Cm Eb Gm Cm/D D', c='Gm D/Cm Gm/Cm D/Gm', z='Gm Cm G5 G5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 9:1 | 0:0 3:0 5:1 6:0 9:0 11:1', wave='arp cspic 43-62 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:0 7:1 8:2 9:3 10:2 11:1', mid='arp aspic 55-72 r1 | 0:0 2:1 3:2 5:1 6:3 8:2 9:1 11:0', gt='arp gut 45-67 r3 | 0:0 3:2 5:3 6:4 9:3 | 0:0 2:1 3:3 6:4 8:3 9:2',
  far='kit frame 0:.5 6:.35 ; shake 0:.12 3:.08 6:.12 9:.08', k='kit war 0:.8 6:.55 ; frame 3:.4 5:.3 9:.45 11:.3 ; clap 3:.3 9:.4 | war 0:.8 5:.35 6:.55 ; frame 3:.4 8:.3 9:.45 ; clap 3:.3 9:.4 ; tenors 11:.4',
  k2='kit war 0:1 5:.5 6:.8 11:.5 ; sub 0:.6 ; tenors 2:.4 3:.55 8:.45 9:.6 ; clap 3:.45 9:.6 ; tamb 3:.3 9:.35 | war 0:1 3:.5 6:.8 9:.6 ; sub 0:.6 ; tenors 2:.45 5:.6 8:.5 10:.5 11:.7 ; clap 3:.45 9:.6 ; tamb 3:.3 9:.35',
  f='kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 1:.4 2:.5 3:.7 5:.6 6:.8 7:.7 8:.8 9:.9 10:.9 11:1 ; sub 0:.7',
  form='''
  i : - / far / sea wind drone=ground:g1 dyn=.45>.6
  A : tenor / far gt / sea dyn=.65>.75 tempo=.9
  A : ~men-1 / k gt bas / dyn=.8>.95 fill=f
  C : fiddle / k bas gt / dyn=.95>1
  C : fiddle+recorder / k2 bas wave / dyn=1>1.1 fill=f swell=thunder
  B : ~women+~viola-1 / k2 bas wave / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f rit=.3 hold=6
  A : ~cello-1 / far / sea wind pad=hum tempo=.65 dyn=.45>.6
  i : - / k bas wave / dyn=.65>1.05 fill=f swell=thunder
  C : fiddle+vspic / k2 bas wave mid / dyn=1.1>1.15 fill=f
  A : ~men-1+~cello-1 / k2 bas wave mid / pad=low with=B@~women dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas wave mid / pad=low+choir with=E@~men-1 dyn=1.25>1.4 fill=f rit=.45 hold=3
  z+2 : - / far gt / sea pad=hum dyn=.5>.3 tempo=.75''', end='war: sub: ground:a1 men:a3,e4 women:c5 fiddle:a4 cello:a2', roll=.03)

piece('galleon-28', 'Fair Wind and a Fiddle on the Capstan', 'three weeks of flat water, and then at breakfast every sail went crack and the cook began to dance',
  film=True, speed=.15, size=8, beat=2, key='D major', lilt=(0, .06), hall=(1.7, .9), orn=.25, sway=.02, slow=1.3, air=2.5,
  A='d5 c#5 d5 a4 f#4 a4 d5 e5 | f#5 e5 f#5 d5 a4:2 d5 f#5 | g5 f#5 e5 d5 c#5 b4 a4 g4 | f#4 a4 d5 f#5 e5:2 a4:2 | d5 c#5 d5 a4 f#4 a4 d5 e5 | f#5 e5 f#5 d5 a4:2 a5:2 | g5 f#5 e5 d5 c#5 a4 b4 c#5 | d5:2 f#5:2 d5:4',
  B='a5:2 f#5 a5 g5 f#5 e5 d5 | b5:2 g5 b5 a5 g5 f#5 e5 | f#5:2 d5 f#5 e5 d5 c#5 b4 | a4 b4 c#5 d5 e5:4 | a5:2 f#5 a5 g5 f#5 e5 d5 | b5:2 g5 b5 a5 g5 f#5 e5 | f#5 a5 g5 f#5 e5 c#5 a4 c#5 | d5:2 f#5:2 d5:4',
  C='d4:4 f#4:4 | a4:6 b4:2 | g4:4 b4:4 | a4:8 | f#4:4 a4:4 | d5:6 c#5:2 | b4:4 a4:2 g4:2 | a4:8',
  E='f#4:8 | d4:8 | d4:8 | e4:8 | a4:8 | f#4:8 | g4:4 e4:4 | e4:8',
  i='D5 G D5 A', a='D D Em/A D/A D D G/A D', b='D G Bm A D G D/A D', c='D D G A D D G/Em A', z='D G D5 D5',
  gt='hand gut | 0b 2s.6 3s.3 4f.8 6s.6 7s.3 | 0b 2s.6 4f.8 5s.3 6s.6', bas='arp bass 33-50 r2 | 0:0 4:1 | 0:0 3:0 4:1 6:1', cs='arp cspic 45-62 r1 | 0:0 2:1 3:0 4:2 6:1 7:0', asp='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:1 6:2 7:1', pz='arp vpizz 62-81 r1 | 2:1 6:2 | 2:3 3:2 6:1',
  one='kit tap 0:.35 4:.3 ; clap 2:.2 6:.25', k='kit frame 0:.9 4:.6 7:.35 ; clap 2:.4 6:.45 ; tap 3:.25 5:.25 ; shake 0:.15 2:.12 4:.15 6:.12 | frame 0:.9 3:.4 4:.6 ; clap 2:.4 6:.45 ; tap 5:.25 7:.3 ; shake 0:.15 2:.12 4:.15 6:.12',
  k2='kit war 0:1 4:.7 ; frame 3:.5 7:.5 ; clap 2:.6 6:.65 ; tenors 5:.4 7:.45 ; tamb 2:.35 4:.2 6:.35 | war 0:1 3:.5 4:.7 ; clap 2:.6 6:.65 ; tenors 5:.45 6:.4 7:.6 ; tamb 2:.35 4:.2 6:.35', f='kit war 0:1 2:.7 4:.9 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.7 5:.8 6:.9 7:1 ; clap 0:.5 2:.5 4:.6 6:.7',
  form='''
  i : - / one / sea dyn=.5>.65
  A : fiddle / one / sea dyn=.7>.8
  A : fiddle+tin / gt k bas / dyn=.85>.95 fill=f
  B : tin / gt k bas pz / dyn=.9>1
  B : fiddle+tin / gt k bas cs / dyn=1>1.05 fill=f
  C : ~men-1 / gt k2 bas / with=E@~cello dyn=1.05>1.1 fill=f
  A : fiddle+recorder / gt k2 bas cs / with=C@~men-1 dyn=1.1>1.15 fill=f
  C : ~maids / one / sea pad=soft tempo=.68 dyn=.55>.75 rit=.35 hold=3
  A : fiddle / one / dyn=.75>.85 tempo=.9
  B : fiddle+tin / k2 bas cs gt / dyn=1>1.1 fill=f tempo=1.05
  A : fiddle+recorder+vspic / k2 bas cs asp gt / with=C@~men-1+~women dyn=1.15>1.25 fill=f tempo=1.1
  B+2 : fiddle+tin+vspic / k2 bas cs asp gt / with=C@~men-1+~women pad=low dyn=1.25>1.35 fill=f tempo=1.16''', end='war: clap: gut:e2,b2,e3,g#3,b3,e4 fiddle:e5 men:e3,b3 women:g#4,b4', roll=.02)

piece('galleon-29', 'Third Watch, Flat Sea, Too Many Stars', 'the wheel is lashed, the captain snores, and the one at the rail is counting home in lullabies',
  film=True, speed=.27, size=6, beat=3, key='G major', hall=(2.4, .95), orn=.3, sway=.06, slow=1.8, air=1.,
  A='d4:2 g4 b4:2 a4 | g4:2 e4 d4:3 | e4:2 g4 c5:2 b4 | a4:6 | d4:2 g4 b4:2 d5 | e5:2 d5 b4:3 | c5:2 b4 a4:2 f#4 | g4:6',
  B='b4:3 d5:3 | e5:2 d5 b4:3 | c5:2 b4 a4:2 g4 | d5:6 | e5:3 g5:2 e5 | d5:2 b4 g4:3 | a4:2 b4 c5:2 a4 | g4:6',
  E='g4:6 | g4:6 | e4:6 | f#4:6 | c5:6 | b4:6 | f#4:6 | d4:6',
  i='G C G D', a='G C Am/C D G Em C/D G', b='G C Am D C G D G', z='G C G5 G5',
  gt='arp gut 43-67 r5 | 0:0 1:2 2:3 3:1 4:3 5:2 | 0:0 1:1 2:2 3:3 4:2 5:1', hp='arp harp 43-79 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:4 5:3', st='arp glock 79-98 r6 | - | 2:3 | - | 1:2 5:4', ce='arp cello 38-55 r5 | 0:0 3:1',
  k='kit frame 0:.4 3:.22 ; tap 2:.12 5:.14', k2='kit frame 0:.65 3:.4 ; sub 0:.35 ; tap 1:.14 2:.2 4:.14 5:.22',
  form='''
  i : - / gt st / sea dyn=.45>.55
  A : lead-1 / gt / sea dyn=.6>.7
  A : tenor / gt ce / sea dyn=.7>.8 rit=.2
  B : ~low_rec / hp gt ce / dyn=.75>.9
  A : fiddle-1 / hp gt k / bass dyn=.85>.95 with=E@~viola-1
  B : ~men-1 / gt k / bass sea dyn=.85>1 rit=.3 hold=3
  A : ~glass / st gt / sea pad=glass dyn=.45>.6 tempo=.92
  B : ~cello+~maids / hp gt k2 / bass pad=soft dyn=.95>1.1 with=E@~monks-1
  A : fiddle+~violins-1 / hp gt k2 / bass pad=soft dyn=1.1>.95 with=E@~monks-1 rit=.35 hold=3
  B : tenor / gt st / sea dyn=.65>.5 tempo=.92
  A : ~low_rec / gt / sea dyn=.5>.35 tempo=.85 rit=.5''', end='gut:g2,d3,g3,b3,d4 maids:d5 glock:g6', roll=.18)
