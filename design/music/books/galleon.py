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
  a='C#m B/B/G# C#m C#m A F#m G# C#m', b='A F#m E G# D A/A/F#m G# G#'.replace(' D A/A/F#m', ' F#m A'), i='C#m A F#m G#',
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
  A : bassoon-1 / bn k / with=P@piccolo-1 dyn=.7'''.replace('tenor / l mb k2', 'cello-1 / l mb k2'), end='lute', roll=.02)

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
