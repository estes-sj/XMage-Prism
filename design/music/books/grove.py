"""The grove: ocarina and recorders, thumb pianos, log drums, plucked gut, and a fiddle that lives in a hollow tree."""
from studio import piece

piece('grove-5', 'The Heron Has Not Moved', 'an hour at the pond: everything else is in motion',
  speed=.4, size=8, beat=2, key='D lydian', hall=(2.1, 1.), sway=.08, stage=dict(warm=(.3, 1.05, .5)),
  A='f#5:4 e5:2 c#5:2 | a4:6 b4:2 | c#5:3 d5 e5:4 | b4:8 | g#4:4 b4:2 e5:2 | c#5:6 a4:2 | b4:3 a4 f#4:2 e4:2 | f#4:8',
  B='a5:4 f#5:2 d5:2 | e5:6 c#5:2 | g#5:4 e5:2 b4:2 | c#5:8 | f#5:3 e5 d5:2 b4:2 | a4:6 f#4:2 | g#4:4 b4:4 | a4:8',
  a='D A A E E A E/D D', b='D A E A Bm D E A', i='D E D A',
  rip='arp concert 50-88 r5 | 0:0 1:2 2:3 3:4 4:5 6:4 | 1:1 2:3 3:5 5:4 7:3 | 0:0 2:2 3:4 5:6 6:5', dr='arp kalimba 60-81 r5 | 3:1 | 5:3 6:2 | 1:0 | -', gl='arp vibes 62-86 r5 | 0:1 | 4:3 | 2:2 | -', und='arp gut 38-57 r4 | 0:0 4:1 | 0:0 5:2',
  k='kit slit 0:.4 ; shake 6:.3 | shack 4:.3', k2='kit frame 0:.6 5:.3 ; slot 3:.4 6:.4 ; shack 2:.3 4:.4 6:.3',
  form='''
  i : - / rip / dyn=.6 wind
  A : ~warm / rip dr / pad=soft
  A : ~ocarina+low_rec-1 / rip dr k / pad=soft bass
  B : ~violins / rip und gl k2 / pad=low bass ans=clarinet:55-67
  A : ~cello-1 / gl dr / pad=high dyn=.8 with=A@glock
  B : ~warm+violins / rip und dr k2 / pad=wide bass=bass:0,4 ans=horn:52-64
  A : ~ocarina / rip dr / pad=soft dyn=.7''', end='concert', roll=.13)

piece('grove-6', 'Badger’s Moving Day', 'heavy furniture, short legs, a great deal of advice from the hedge',
  speed=.195, size=8, beat=2, key='C major', lilt=(0, .16), hall=(1.2, .95), orn=.3,
  A='g4:2 c5 d5 e5:2 c5:2 | f5:2 e5 d5 c5:2 a4:2 | b4:2 d5 f5 e5 d5 b4 d5 | c5:2 e5:2 g5:2 -:2 | g4:2 c5 d5 e5:2 g5:2 | a5:2 g5 f5 e5:2 c5:2 | d5 e5 f5 d5 b4:2 g4:2 | c5:6 -:2',
  B='a4:2 c5:2 e5:3 d5 | c5 b4 a4 b4 c5:4 | f4:2 a4:2 d5:3 c5 | b4 a4 g4 a4 b4:4 | e5:2 e5 d5 c5:2 a4:2 | f5:2 e5 d5 c5:2 a4:2 | d5:2 f#4 a4 c5:2 a4:2 | b4:4 g4:4',
  a='C F G C C F G C', b='Am Am Dm G Am F D G', i='C C G C',
  oom='arp gstac 36-56 r1 | 0:0 4:1 | 0:0 4:1 6:2 7:1', pah='stab apizz:55-66 vpizz:62-72 | 2:.8 6:.8 | 2:.8 5:.5 6:.8', l='hand lute | 0b 2s 4f 6s 7s.5', bal='arp balafon 64-86 r1 | 1:1 2:2 3:3 5:2 6:1 | 0:0 2:2 3:1 6:3 7:2', kst='arp kstac 57-74 r1 | 3:2 4:1 7:3 | -',
  k='kit slit 0:.8 4:.6 ; block 2:.6 6:.7 7:.4 ; shake 0:.4 2:.6 4:.4 6:.6', k2='kit frame 0:1 4:.7 ; tap 2:.6 6:.7 7:.4 ; slot 1:.3 3:.5 5:.3 ; block 6:.7 ; tamb 2:.5 6:.7', f='kit slit 0:.9 2:.6 4:.8 ; slot 1:.6 3:.7 5:.8 6:.9 7:.7 ; block 7:1',
  form='''
  i : - / oom k / dyn=.7
  A : bassoon-1 / oom pah k / 
  A : bassoon-1+ocarina / oom pah l k / bass=bass:0,4 fill=f
  B : fiddle / l bal k2 / bass=bass:0,4 ans=cello:47-59
  A : clarinet+bassoon-1 / oom pah kst l k2 / bass=bass:0,4 fill=f
  B : ~low_rec / bal / pad=high dyn=.75 with=B@~cello-1
  A : gstac-1>ostac>kstac>pluck / l k / walk orn=0
  A+5 : fiddle+recorder / l oom pah bal k2 / bass=bass:0,4 pad=soft fill=f
  B+5 : oboe>violins / l bal kst k2 / bass=bass:0,4 pad=soft
  A+5 : violins+bassoon-1+recorder / l oom pah kst k2 / bass=bass:0,4 pad=low 2nd=clarinet
  i+5 : - / oom k / dyn=.6''', end='gut', roll=.03)

piece('grove-7', 'Fireflies, Counting', 'they blink in groups of five; the thumb pianos have been keeping records',
  speed=.22, size=10, beat=2, key='A major', cut=2, hall=(1.7, 1.), orn=.25,
  A='e5:3 c#5 a4:2 b4 c#5 b4:2 | d5:3 b4 f#4:2 a4 b4 a4:2 | c#5:3 e5 a5:2 g#5 e5 c#5:2 | b4:6 -:4 | f#5:3 d5 a4:2 b4 d5 f#5:2 | e5:3 c#5 a4:2 c#5 b4 a4:2 | d5:2 c#5:2 b4:2 a4 g#4 e4:2 | a4:6 -:4',
  B='a4:4 c#5:2 f#5:4 | e5:4 d5:2 b4:4 | g#4:4 b4:2 e5:4 | c#5:6 -:4 | d5:4 f#5:2 a5:4 | g#5:4 e5:2 c#5:4 | b4:4 d5:2 f#5:2 d5:2 | e5:6 -:4',
  a='A Bm A E D A E A', b='F#m E E A D C#m Bm E', i='A D A E',
  th='arp kalimba 60-82 r3 | 0:0 1:2 3:1 4:3 6:2 7:0 8:4 9:2 | 0:1 2:3 3:2 5:4 6:1 8:2', mb='arp mbira 46-66 r4 | 0:0 3:2 6:1 8:3 | 0:0 2:1 5:3 6:2 9:1', gk='arp glock 80-101 r3 | - | 4:2 5:3 | - | 9:1', hp='arp concert 45-88 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:2 9:1 | 0:0 2:3 4:5 6:6 8:4', vp='arp vpizz 62-81 r1 | 1:1 4:2 7:3 9:2',
  k='kit slot 0:.7 3:.5 6:.7 8:.4 ; shake 0:.5 2:.4 4:.4 6:.5 8:.4', k2='kit slit 0:.8 6:.6 ; slot 3:.6 8:.6 ; conga 4:.4 9:.4 ; shake 0:.6 1:.3 2:.4 3:.3 4:.5 5:.3 6:.6 7:.3 8:.4 9:.3 ; triangle 6:.3',
  form='''
  i : - / th / dyn=.6
  i : - / th mb gk k / dyn=.75
  A : ocarina / th mb k / bass=bass:0,6
  A : ocarina+glock / th mb vp k / bass=bass:0,6 pad=soft
  B : ~violins / hp th k2 / bass=bass:0,6 pad=soft ans=clarinet:55-67
  A : fiddle / mb gk vp k2 / bass=bass:0,6 pad=soft 2nd=clarinet
  B : ~cello / hp gk / pad=glass dyn=.8 with=B@~warm swell
  A : flute>pluck>marimba>ocarina / th k / bass
  B : ~violins+warm / hp th mb k2 / bass=bass:0,6 pad=wide ans=horn:52-64
  A : ocarina+fiddle+low_rec-1 / th mb vp gk k2 / bass=bass:0,6 pad=low 2nd=clarinet
  i : - / th gk / dyn=.6''', end='kalimba', roll=.05)

piece('grove-8', 'The Oak Remembers a Wedding', 'fiddle music, two hundred rings deep in the wood',
  speed=.29, size=6, beat=2, key='G major', hall=(1.8, .95), sway=.05, orn=.4, slow=1.1,
  A='d5:2 g5:2 b5:2 | a5:3 g5 e5:2 | d5:2 b4:2 g4:2 | a4:6 | c5:2 e5:2 g5:2 | f#5:3 e5 d5:2 | b4:2 c5:2 a4:2 | g4:6',
  A2='d5:2 g5:2 b5:2 | c6:3 b5 a5:2 | g5:2 e5:2 c5:2 | d5:6 | e5:2 g5:2 c5:2 | b4:3 d5 g5:2 | f#5:2 e5:2 a4:2 | g4:6',
  B='e5:4 g5:2 | b4:4 d5:2 | c5:3 d5 e5:2 | d5:6 | e5:4 g5:2 | f#5:3 g5 a5:2 | b5:2 g5:2 e5:2 | d5:4 f#5:2',
  a='G Am G D C D Am/Am/D G', a2='G Am C G C G D G', b='C G Am G C D Em D', i='G C G D',
  hp='arp harp 43-84 r4 | 0:0 2:2 3:3 4:4 | 0:0 1:2 2:3 4:5 5:4 | 0:0 2:3 4:4', l='arp lute 43-65 r2 | 0:0 2:2 4:3 | 0:0 2:3 3:2 4:1', ps='arp psaltery 62-83 r4 | 0:1 4:2 | 2:3', pz='arp pizz 38-59 r2 | 0:0 2:1 4:1 | 0:0 4:2',
  k='kit frame 0:.7 ; tap 2:.4 4:.5', k2='kit frame 0:.8 ; tap 2:.5 4:.6 5:.3 ; tamb 2:.4 4:.5 ; triangle 0:.3',
  form='''
  i : - / hp / dyn=.6
  A : fiddle / hp / 
  A2 : fiddle / hp l k / bass pad=soft
  B : ~cello / hp ps k / bass pad=high
  A : clarinet>fiddle / l pz ps k / bass pad=soft every=4
  A2 : violins+fiddle / hp l pz k2 / bass pad=low 2nd=clarinet
  B : ~horn-1+cello-1 / ps hp / pad=trem dyn=.75 swell with=B@~warm
  A : recorder+fiddle / hp l pz k2 / bass pad=low ans=cello:47-59 gliss
  A2 : violins+fiddle+flute / hp l ps pz k2 / bass=bass:0,4 pad=wide ans=horn:52-64
  A : ~fiddle / hp / pad=soft dyn=.65 orn=0''', end='harp', roll=.1)

piece('grove-9', 'Hedgehog in the Tambourine', 'he only wanted to sleep; now there is a band',
  speed=.182, size=6, beat=3, key='A dorian', lilt=(0, .07, .03), hall=(1.1, 1.), orn=.5,
  A='a4:2 b4 c5:2 e5 | d5:2 b4 g4:3 | a4:2 c5 e5:2 a5 | g5:3 e5:3 | f#5:2 e5 d5:2 f#5 | e5:2 c5 a4:3 | b4 c5 d5 e5 d5 b4 | a4:3 -:3',
  B='e5:2 a5 a5:2 g5 | f#5 g5 f#5 d5:3 | e5:2 a5 c6:2 b5 | a5:3 e5:3 | g5:2 e5 c5:2 e5 | d5:2 b4 g4:3 | c5 b4 a4 b4 g4 b4 | a4:3 -:3',
  C='c5:3 e5:3 | d5:6 | b4:3 d5:3 | a4:6 | f#4:3 a4:3 | g4:3 b4:3 | e5:3 g5:3 | b4:6',
  a='Am G Am Em D Am G/Em Am', b='Am D Am Am C G Am/G Am', c='Am G G Am D G Em Em', i='Am G Am Em',
  l='hand lute | 0b 2s.7 3f 5s.7 | 0b 1s.4 2s.7 3f 4s.4 5s.7', bal='arp balafon 62-84 r1 | 1:1 2:2 4:3 5:2 | 0:0 2:2 3:3 5:1', mb='arp mbira 45-64 r3 | 0:0 2:2 3:1 5:3', cs='arp cspic 36-57 r1 | 0:0 3:1 | 0:0 2:0 3:2 5:1', hp='arp harp 45-81 r4 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit tamb 0:.7 2:.4 3:.8 5:.5 ; frame 0:.9 3:.5', k2='kit tamb 0:.6 1:.3 2:.5 3:.9 4:.3 5:.6 ; frame 0:1 3:.7 ; slot 2:.5 5:.6 ; clap 3:.4', f='kit tamb 0:.7 1:.5 2:.6 3:.9 4:.7 5:1 ; frame 0:1 2:.6 3:1 5:.7', k3='kit tap 0:.6 3:.4',
  form='''
  i : - / l k / dyn=.7
  A : recorder / l k / bass=bass:0,3
  A : recorder+fiddle / l mb k / bass=bass:0,3 fill=f
  B : fiddle / l bal cs k2 / bass=bass:0,3 pad=soft
  B : fiddle+ocarina-1 / l bal cs k2 / bass=bass:0,3 pad=soft 2nd=clarinet fill=f
  A : ostac>pluck>glock>gstac-1 / l mb k / bass=bass:0,3 orn=0
  A : clarinet+ocarina / l mb bal k2 / bass=bass:0,3 pad=soft fill=f
  C : ~clarinet / hp k3 / pad=high dyn=.75
  C : ~cello / hp mb k3 / pad=high with=C@~low_rec-1 dyn=.85 swell
  A : bassoon-1>flute / l mb k / walk
  B : oboe+fiddle / l bal cs k2 / bass=bass:0,3 pad=low fill=f
  A : violins+recorder / l mb bal k2 / bass=bass:0,3 pad=low 2nd=clarinet
  B : fiddle+recorder+oboe / l bal cs mb k2 / bass=bass:0,3 pad=low ans=horn:52-64 fill=f
  A : recorder / l k / bass dyn=.75''', end='lute', roll=.02)

piece('grove-10', 'The Fox Pays in Compliments', 'the hens are suspicious, and flattered, in that order',
  speed=.18, size=8, beat=2, key='G dorian', lilt=(0, .08), hall=(1.3, 1.), orn=.3,
  A='g4 bb4 d5 g5 f5 d5 c5 d5 | bb4:2 c5 d5 g4:4 | a4 c5 f5 a5 g5 f5 e5 c5 | d5:2 bb4:2 g4:4 | g5:2 f5 d5 bb5:2 a5 g5 | f5 e5 d5 c5 a4:2 c5:2 | bb4 d5 g5 d5 c5 e5 a4 f4 | g4:6 -:2',
  B='d5:3 e5 f5:2 d5:2 | c5:3 d5 e5:4 | bb4:3 c5 d5:2 g5:2 | f5:3 e5 d5:4 | g5:3 a5 bb5:2 g5:2 | a5:3 f5 c5:4 | d5 f5 e5 d5 c5 a4 f4 a4 | g4:6 -:2',
  a='Gm Gm F Gm Gm F Gm/F Gm', b='Gm C Gm Bb Gm F F Gm', i='Gm C F Gm',
  l='hand lute | 0b 2s 3s.5 4f 6s 7s.6', pz='arp apizz 54-71 r1 | 2:1 6:2 | 2:2 3:1 6:1', bs='arp gstac 38-55 r1 | 0:0 4:1 | 0:0 3:1 4:0 7:1', zt='arp zither 58-80 r2 | 0:0 1:1 2:2 3:3 4:2 5:3 6:4 7:3', bd='arp piccolo 79-96 r1 | - | 5:2 6:3 | - | 2:1 3:3', hp='arp harp 45-81 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3',
  k='kit tap 2:.35 6:.4 ; frame 0:.6', k2='kit frame 0:.8 3:.35 4:.55 ; tap 2:.4 6:.5 7:.2 ; block 1:.15 5:.2 ; tamb 6:.35', k3='kit frame 0:.9 3:.45 4:.6 7:.3 ; tap 2:.5 6:.55 ; clap 6:.3 ; shake 0:.3 1:.2 2:.35 3:.2 4:.3 5:.2 6:.4 7:.25 ; tamb 2:.3 6:.45',
  form='''
  i : - / bs k / dyn=.6
  A : bassoon-0 / bs k / 
  A : recorder+bassoon-1 / l bs k / bass
  B : fiddle / l zt k2 / bass=bass:0,4
  A : clarinet / l bs bd k2 / bass=bass:0,4
  B : ~cello / hp / pad=high dyn=.8
  A : pluck>ostac>gstac>kalimba / bs k / walk orn=0
  A : fiddle+recorder / l zt k3 / bass=bass:0,4 pad=soft
  B : violins+oboe / l hp k3 / bass=bass:0,4 pad=soft ans=horn:51-63
  A+2 : flute+fiddle / l pz zt k3 / bass=bass:0,4 pad=low
  B+2 : violins+recorder / l hp pz k3 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : fiddle+tin+bassoon-1 / l pz zt bd k3 / bass=bass:0,4 pad=low
  A : bassoon / bs k / dyn=.7''', end='lute', roll=.02)

piece('grove-11', 'Sleep, Said the Moss', 'and the stone did, and the log did, and the traveller nearly',
  speed=.39, size=6, beat=2, key='A major', hall=(2.3, .95), sway=.09, orn=.1, air=1., slow=1.5,
  A='c#5:4 e5:2 | b4:3 c#5 a4:2 | f#4:4 a4:2 | e4:6 | d5:4 f#5:2 | e5:3 c#5 a4:2 | b4:2 c#5:2 g#4:2 | a4:6',
  B='e5:4 a5:2 | g#5:3 f#5 e5:2 | f#5:4 d5:2 | c#5:6 | b4:4 d5:2 | c#5:3 e5 a5:2 | f#5:2 d5:2 b4:2 | e5:6',
  a='A E/E/A D A D A E A', b='A E D A Bm A Bm E', i='A D A E',
  hp='arp harp 40-79 r5 | 0:0 1:2 2:3 3:4 4:3 5:2 | 0:0 2:3 3:4 4:5', oc='arp ocarina 69-84 r4 | - | 4:2 | - | -', ps='arp psaltery 64-84 r5 | 2:2 | - | 1:1 4:3 | -', gt='arp gut 45-64 r4 | 0:0 2:1 4:2 | 0:0 3:2',
  k='kit frame 0:.25', k2='kit frame 0:.4 4:.2 ; cabasa 2:.15 5:.12',
  form='''
  i : - / hp / dyn=.5
  A : ~tenor / hp / 
  A : ~low_rec+tenor / hp gt k / pad=soft
  B : ~viola / hp ps gt k2 / pad=high bass
  A : ~clarinet / gt oc / pad=glass dyn=.8
  B : ~violins / hp gt k2 / pad=low bass ans=cello:47-59 swell
  A : ~cello-1+flute-1 / hp ps k2 / pad=soft bass
  A : ~tenor / hp / dyn=.55''', end='harp', roll=.18)

piece('grove-12', 'Beetles Rolling the Moon', 'it is not the moon; do not tell them',
  speed=.2, size=7, beat=2, key='D mixo', lilt=(0, .04), hall=(1.4, 1.), orn=.2,
  A='d5:2 f#5:2 a5 g5 f#5 | e5:2 d5:2 c5:3 | b4:2 d5:2 g5 f#5 e5 | d5:4 a4:3 | f#5:2 a5:2 c6 b5 a5 | g5:2 e5:2 c5:3 | d5 e5 f#5 g5 e5 c5 a4 | d5:4 -:3',
  B='a5:2 a5 g5 f#5:3 | g5:2 g5 f#5 e5:3 | e5:2 e5 d5 c5:3 | d5:2 e5:2 f#5:3 | b5:2 b5 a5 g5:3 | a5:2 f#5:2 d5:3 | c5 d5 e5 g5 f#5 e5 c5 | d5:4 -:3',
  a='D C G D D C D/C D', b='D C C D G D C D', i='D C G D',
  mb='arp mbira 50-73 r2 | 0:0 1:2 2:3 4:1 5:3 6:2 | 0:0 2:2 4:3 5:1', bl='arp balafon 54-75 r1 | 0:0 2:1 4:2 5:3 | 1:1 2:2 4:3 6:2', l='hand gut | 0b 2s 4f 5s.6 6s.7', bs='arp cspic 38-55 r1 | 0:0 2:0 4:1 6:0', gl='arp glock 79-99 r2 | - | 4:3 | - | 2:2', hp='arp harp 47-82 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4',
  k='kit slit 0:.35 2:.2 4:.3 5:.2', k2='kit tumba 0:.8 4:.6 ; conga 2:.4 5:.4 6:.5 ; slit 0:.3 4:.25 ; shake 0:.3 2:.3 4:.3 6:.35', k3='kit tumba 0:.9 4:.7 ; conga 2:.5 5:.45 6:.6 ; clap 4:.3 ; tamb 2:.3 4:.4 6:.35 ; shake 0:.35 1:.2 2:.35 3:.2 4:.35 5:.25 6:.4',
  form='''
  i : - / mb k / dyn=.6
  A : ocarina / mb k / 
  A : ocarina+pluck / mb bl k / bass=bass:0,4
  B : bassoon-1 / l bl k2 / bass=bass:0,4
  A : clarinet / l mb k2 / bass=bass:0,4 pad=soft
  B : recorder+bassoon-1 / l bs gl k2 / bass=bass:0,4
  A : ~horn-1 / hp / pad=soft dyn=.8
  A : kalimba>pluck>gstac-1>xylo / bl k / orn=0 bass
  B : fiddle+recorder / l bs bl k3 / bass=bass:0,4 pad=soft
  A : violins+tin / l mb bs k3 / bass=bass:0,4 pad=low
  B+2 : violins+clarinet / l hp bs k3 / bass=bass:0,4 pad=low ans=horn:51-63
  A+2 : fiddle+recorder+tin / l mb bl bs gl k3 / bass=bass:0,4 pad=low
  A+2 : ocarina / mb k / dyn=.7''', end='mbira', roll=.04)

piece('grove-13', 'A Door in the Roots', 'about knee-high, recently painted',
  speed=.23, size=6, beat=3, key='E dorian', lilt=(0, .05, .02), hall=(1.7, .95), orn=.35,
  A='e4:2 g4 b4:2 c#5 | d5:2 b4 a4:3 | b4:2 d5 e5:2 f#5 | g5:3 e5:3 | f#5:2 d5 a4:2 d5 | e5:2 c#5 a4:3 | b4 c#5 d5 a4:2 f#4 | e4:6',
  B='e5:2 e5 g5:2 e5 | f#5:2 d5 a5:3 | g5:2 f#5 e5:2 c#5 | d5:3 b4:3 | e5:2 g5 b5:2 g5 | a5:2 f#5 d5:3 | e5 f#5 g5 f#5 e5 c#5 | b4:6',
  C='b4:6 | c#5:3 a4:3 | b4:6 | g4:3 e4:3 | a4:6 | b4:3 d5:3 | c#5:3 a4:3 | b4:6',
  a='Em D Em Em D A Bm/D Em', b='Em D A Bm Em D A Bm', c='Em A Em Em D Bm A Em', i='Em D A Em',
  hp='arp harp 43-79 r4 | 0:0 1:2 2:3 3:4 4:5 5:3', gt='arp gut 43-64 r2 | 0:0 2:1 3:2 5:1', pz='arp vpizz 59-78 r1 | 1:1 2:2 5:3 | 0:1 2:2 4:3', cel='arp vibes 62-84 r4 | - | 3:2 | - | 0:1 3:3', l='hand lute | 0b 2s.7 3f 5s.8', cs='arp cspic 40-57 r1 | 0:0 2:1 3:0 5:0',
  k='kit block 0:.2 5:.15 ; frame 0:.4', k2='kit frame 0:.75 3:.5 ; tap 2:.35 5:.45 ; cabasa 0:.25 1:.15 2:.2 3:.25 4:.15 5:.25', k3='kit frame 0:.85 3:.6 ; tap 2:.45 5:.55 ; tamb 3:.4 5:.25 ; block 2:.2 ; shake 0:.3 1:.2 2:.25 3:.35 4:.2 5:.3',
  form='''
  i : - / hp / dyn=.55
  A : viola / gt k / 
  A : flute-1+viola / gt hp k / bass
  B : recorder / l pz k2 / bass=bass:0,3
  C : ~cello / hp cel / pad=high dyn=.8
  A : bassoon-1+pluck / gt pz k2 / bass
  B : fiddle / l cs k2 / bass=bass:0,3 pad=soft
  C : ~violins / hp gt k2 / pad=low bass ans=clarinet:54-66 swell
  A : glock>gstac>pluck>ostac-0 / gt k / walk orn=0
  B : violins+recorder / l cs hp k3 / bass=bass:0,3 pad=low
  A+3 : fiddle+flute / l pz cs k3 / bass=bass:0,3 pad=low 2nd=clarinet
  B+3 : violins+tin / l hp pz cs k3 / bass=bass:0,3 pad=low ans=horn:51-63
  A+3 : flute-1 / hp / dyn=.65''', end='harp', roll=.07)

piece('grove-14', 'Four Seasons of One Leaf', 'green; green; gold; gone',
  speed=.31, size=8, beat=2, key='F major', hall=(2.2, 1.), sway=.07, orn=.15, air=1.,
  A='f4:2 a4:2 c5:4 | d5:3 c5 a4:4 | bb4:2 d5:2 f5:4 | e5:4 c5:4 | a5:3 g5 f5:4 | d5:3 f5 bb4:4 | a4:2 c5:2 bb4:2 g4:2 | f4:8',
  B='a4 c5 f5 a5 g5 e5 c5 e5 | f5 a5 d5 f5 a4 c5 f5:2 | bb4 d5 g5 bb5 a5 f5 d5 f5 | g5 e5 c5 g4 c5:4 | a4 c5 f5 c6 a5 f5 e5 f5 | d5 f5 bb5 a5 g5 f5 d5 bb4 | c5 f5 a5 f5 g5 e5 c5 e5 | f5:4 c5:4',
  C='ab4:4 c5:2 f5:2 | eb5:3 db5 bb4:4 | db5:4 c5:2 ab4:2 | g4:8 | c5:4 eb5:2 ab5:2 | g5:3 f5 db5:4 | c5:2 bb4:2 g4:2 e4:2 | f4:8',
  a='F Dm Bb C F Bb F/C F', b='F/C Dm/F Gm/Dm C F Bb F/C F', c='Fm Bbm Db C Ab Bbm/Db C Fm', i='F Bb C F',
  hp='arp harp 41-81 r5 | 0:0 1:2 2:3 3:4 4:5 6:4 | 0:0 2:3 4:5 5:4', ps='arp psaltery 64-86 r4 | 2:2 | 5:1 | 3:3 | -', pz='arp vpizz 60-79 r1 | 0:0 2:1 4:2 6:1', lo='arp pizz 34-53 r2 | 0:0 4:1', gt='arp gut 44-66 r3 | 0:0 2:2 3:3 6:1', wn='arp shiver 58-80 r3 | - | 5:2 | - | 1:1',
  k='kit triangle 0:.1', k2='kit frame 0:.5 4:.3 ; tap 2:.2 6:.25 ; shake 0:.2 1:.1 2:.2 3:.1 4:.2 5:.1 6:.2 7:.12',
  form='''
  i : - / hp / dyn=.55
  A : ~flute-1 / hp ps / 
  A : ~clarinet+flute-1 / hp lo k / pad=soft
  B : violins / hp pz lo k2 / pad=soft bass
  B : flute+recorder / gt pz lo k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A : ~cello+horn-1 / hp gt k2 / pad=high bass=bass:0,4 swell
  C : ~viola / hp wn / pad=trem dyn=.75
  C : ~low_rec+viola / hp lo wn / pad=dark dyn=.7 wind
  A : ~oboe / hp / pad=glass dyn=.6''', end='harp', roll=.16)

piece('grove-15', 'Mushrooms, in Order of Politeness', 'the red one speaks last and says the most',
  speed=.205, size=8, beat=2, key='F major', lilt=(0, .16), hall=(1.5, 1.), orn=.3,
  A='c5 -:1 a4 c5 f5:2 c5:2 | d5 -:1 bb4 d5 c5:4 | bb4 -:1 g4 bb4 e5:2 bb4:2 | a4 bb4 c5 a4 f4:4 | c5 -:1 a4 c5 f5:2 a5:2 | g5 f5 e5 d5 c5:4 | bb4 c5 d5 bb4 g4 a4 bb4 e4 | f4:4 -:4',
  B='a5:3 g5 f5:2 c5:2 | d5:3 e5 f5:4 | g5:3 f5 e5:2 bb4:2 | a4:3 c5 f5:4 | d5:3 e5 f5:2 a5:2 | g5:3 e5 c5:4 | b4:2 d5:2 g5:2 f5:2 | e5:6 -:2',
  a='F Bb/F C F F C Gm/C F', b='F Bb C F Bb C G C', i='F Dm Bb C',
  kb='arp kalimba 53-77 r2 | 0:0 1:2 3:1 4:3 6:2 7:4 | 0:0 2:2 3:3 5:1 6:4', gt='hand gut | 0b 2s 4f 6s', oc='arp slit 60-61 r1 | 0:0', bn='arp gstac 41-58 r1 | 0:0 2:1 4:2 | 0:0 3:1 4:0 6:2', mb='arp marimba 53-72 r1 | 1:1 3:2 5:1 7:3 | 1:2 3:1 5:3 7:2',
  k='kit slit 0:.4 3:.3 6:.35 ; shake 2:.2 6:.2', k2='kit frame 0:.6 4:.4 ; slit 0:.4 3:.35 5:.25 6:.4 ; shake 0:.25 1:.12 2:.25 3:.12 4:.25 5:.12 6:.3 7:.15 ; sticks 2:.25 6:.3',
  form='''
  i : - / kb k / dyn=.6
  A : ocarina / kb k / 
  A : ocarina+pluck / kb bn k / 
  B : ~clarinet / gt kb k2 / bass=bass:0,4 pad=soft
  A : bassoon / bn mb k / orn=.15
  B : fiddle / gt mb k2 / bass=bass:0,4
  A : piccolo-1>recorder>clarinet>tuba-1 / k kb / orn=.05
  A+2 : recorder+fiddle-1 / gt bn k2 / bass=bass:0,4 pad=soft
  B+2 : fiddle+recorder / gt kb mb k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A+2 : ocarina+tin+clarinet-1 / gt kb bn k2 / walk
  A : ocarina / kb k / dyn=.7''', end='kalimba', roll=.03)

piece('grove-16', 'The River Forgets Its Lines', 'so it says the same one again, a little differently, all the way to the sea',
  speed=.19, size=12, beat=3, key='D major', cut=2, hall=(2.3, .95), sway=.06, orn=.1, slow=1.4, air=1.,
  A='f#5:6 e5:3 d5:3 | a4:9 b4:3 | d5:6 b4:3 a4:3 | f#4:12 | g4:6 b4:3 d5:3 | c#5:6 a4:3 e4:3 | g4:6 f#4:3 e4:3 | d4:12',
  B='a5:6 g5:3 f#5:3 | e5:9 f#5:3 | g5:6 e5:3 b4:3 | d5:12 | b4:6 d5:3 g5:3 | f#5:6 e5:3 d5:3 | e5:6 c#5:3 a4:3 | d5:12',
  a='D D/G G/A D G A Em/A D', b='D A Em G G Bm A D', i='D G Em A',
  r1='arp gut 50-76 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:4 7:3 8:2 9:3 10:2 11:1', r2='arp harp 38-79 r4 | 0:0 3:2 6:4 9:5 | 0:0 2:2 5:4 8:5 10:3', r3='arp mbira 62-81 r2 | 2:1 5:2 8:3 11:1 | 1:2 4:3 7:1 10:4', fl='arp ocarina 74-90 r2 | - | - | - | 6:1 7:2 8:3 9:4',
  k='kit shack 0:.18 6:.14', k2='kit frame 0:.4 6:.25 ; shack 0:.18 3:.1 6:.15 9:.1 ; tap 4:.12 10:.16', k3='kit frame 0:.55 3:.2 6:.4 9:.25 ; tamb 6:.2 ; shake 0:.2 2:.12 3:.16 5:.12 6:.2 8:.12 9:.16 11:.12',
  form='''
  i : - / r1 / dyn=.6
  A : ~low_rec+recorder-1 / r1 k / 
  A : ~viola / r1 r2 k / bass=bass:0,6
  B : ~flute-1 / r1 r3 k2 / bass=bass:0,6 pad=soft
  A : ~cello / r2 r3 fl k / pad=high bass
  B : ~violins / r1 r2 k3 / bass=bass:0,6 pad=low ans=horn:54-66
  A+3 : ~fiddle+cello-1 / r1 r2 r3 k3 / bass=bass:0,6 pad=low
  B+3 : ~violins+clarinet / r1 r2 fl k3 / bass=bass:0,6 pad=wide swell
  A : ~low_rec+recorder-1 / r1 / dyn=.7''', end='harp', roll=.14)

piece('grove-17', 'Woodpecker, Telegraph Office', 'three short, one long: the ants are moving, stop, bring everybody, stop',
  speed=.148, size=8, beat=2, key='A mixo', lilt=(0, .05), hall=(1.2, 1.), orn=.25,
  A='a4 a4 a4 c#5 e5:2 c#5:2 | b4 b4 b4 d5 g4:4 | a4 a4 a4 c#5 e5:2 a5:2 | g5 e5 d5 b4 a4:4 | f#5 f#5 f#5 a5 d5:2 f#5:2 | e5 e5 e5 g5 c#5:4 | d5 c#5 b4 a4 g4 b4 d5 b4 | a4:3 a4 a4:4',
  B='e5:2 a5:2 g5 f#5 e5:2 | d5:2 g5:2 f#5 e5 d5:2 | c#5:2 e5:2 a5 g5 e5:2 | f#5 e5 d5 e5 f#5:4 | e5:2 a5:2 g5 f#5 e5:2 | d5:2 b5:2 a5 g5 f#5:2 | e5 d5 c#5 b4 g4 b4 d5 g5 | e5:4 a5:4',
  a='A G A G/A D A G A', b='A G A D A G G A', i='A G D A',
  l='hand lute | 0b 2s 4f 6s 7s.5', mb='arp marimba 57-76 r1 | 0:0 2:1 3:2 5:1 6:3', kb='arp kalimba 64-85 r2 | 1:2 3:3 5:4 7:2 | 1:3 2:4 5:2 6:3', cb='arp cspic 45-60 r1 | 0:0 1:0 3:0 4:1 6:0 7:2',
  wp='kit block 0:.35 1:.35 2:.4 3:.5 | - | block 4:.35 5:.35 6:.4 7:.5 | -', k='kit slit 0:.4 2:.25 4:.35 6:.3 ; shake 2:.25 6:.3', k2='kit frame 0:.7 3:.4 4:.5 ; slit 0:.4 1:.2 2:.3 3:.3 4:.4 5:.2 6:.35 7:.3 ; clap 2:.25 6:.35 ; shake 0:.25 1:.15 2:.3 3:.15 4:.25 5:.15 6:.3 7:.2', f='kit slit 0:.5 1:.5 2:.5 3:.7 4:.5 5:.5 6:.5 7:.8 ; frame 0:.7 4:.7 7:.8',
  form='''
  i : - / wp k / dyn=.65
  A : tin / wp k / drone=cello:a2,e3
  A : tin+fiddle-1 / l wp k / bass=bass:0,4 fill=f
  B : fiddle / l mb k2 / bass=bass:0,4
  A : pluck+kalimba / mb k / walk orn=0
  A : clarinet / l kb wp k2 / bass=bass:0,4
  B : recorder / kb cb k / bass=bass:0,4 pad=soft
  A : xylo>gstac>vpizz>piccolo-1 / k / orn=0 dyn=.85
  B : ~viola+cello / l mb k2 / bass=bass:0,4 pad=high ans=flute:71-83
  A : fiddle+recorder / l cb kb k2 / bass=bass:0,4 fill=f
  B+2 : fiddle+tin / l mb cb k2 / bass=bass:0,4 pad=low
  A+2 : fiddle+tin+clarinet / l mb kb wp k2 / bass=bass:0,4 pad=low fill=f
  A : tin / wp k / drone=cello:a2,e3 dyn=.7''', end='lute', roll=.02)

piece('grove-18', 'Two Owls Compare Notebooks', 'the entries are identical, except for the word “mouse,” which is underlined',
  speed=.26, size=8, beat=2, key='E minor', lilt=(0, .08), hall=(2., .9), sway=.04, orn=.1,
  A='e4:3 g4 b4:4 | -:8 | e4:3 g4 c5:4 | -:8 | d5:3 c5 b4:2 a4:2 | -:8 | g4:2 a4:2 f#4:2 b3:2 | e4:8',
  R='-:8 | e5:3 d5 b4:4 | -:8 | e5:3 d5 c5:4 | -:8 | a5:3 g5 f#5:2 d5:2 | -:8 | -:4 g5 f#5 e5:2',
  B='b4:4 d5:4 | c5:3 b4 a4:4 | g4:4 b4:4 | f#4:8 | e4:4 g4:4 | a4:3 b4 c5:4 | b4:2 a4:2 f#4:2 d#4:2 | e4:8',
  a='Em Em Am C G D G/B Em', b='G Am G D C Am B Em', i='Em C Am B',
  sl='arp slit 60-61 r1 | 0:0 | -', gt='arp gut 40-64 r3 | 0:0 2:1 3:2 6:3 | 0:0 3:2 4:3', cr='arp shiver 64-81 r1 | 1:0 5:0', kb='arp mbira 59-79 r3 | 2:1 5:2 | 1:2 6:3', hp='arp harp 40-76 r5 | 0:0 1:1 2:2 4:4 | 0:0 3:3 6:5',
  k='kit slot 0:.18 | - | tap 6:.13 7:.1 | -', k2='kit frame 0:.4 4:.25 ; slot 0:.18 3:.13 ; shake 2:.12 6:.15',
  form='''
  i : - / gt / wind dyn=.55
  A : ~low_rec / gt k / with=R@~ocarina-1
  A : ~low_rec / gt kb k / with=R@~ocarina-1 bass
  B : ~viola / hp k2 / bass pad=soft
  A : ~bassoon / gt kb k / with=R@~clarinet
  B : ~cello+low_rec / hp gt k2 / bass pad=high
  A : ~horn / gt kb k2 / with=R@~flute bass
  B : ~violins / hp kb k2 / bass pad=low ans=clarinet:52-64
  A : ~low_rec / gt k / with=R@~ocarina-1 dyn=.65 wind''', end='gut', roll=.12)

piece('grove-19', 'Acorn Court Is in Session', 'the judge is a squirrel; the evidence has been eaten',
  speed=.18, size=8, beat=2, key='Bb major', lilt=(0, .14), hall=(1.3, 1.), orn=.25,
  A='f4 bb4 d5 bb4 f5:2 d5:2 | eb5 d5 c5 d5 bb4:4 | g4 c5 eb5 c5 g5:2 eb5:2 | f5 eb5 d5 c5 f4:4 | f4 bb4 d5 bb4 f5:2 bb5:2 | a5 g5 f5 d5 g5:4 | eb5 g5 d5 f5 c5 eb5 a4 c5 | bb4:4 -:4',
  B='d5:2 g5:2 bb5:2 g5:2 | f#5 g5 a5 f#5 d5:4 | c5:2 f5:2 a5:2 f5:2 | e5 f5 g5 e5 c5:4 | eb5:2 g5:2 bb5:2 g5:2 | d5 f5 bb5 f5 d5:4 | c5 e5 g5 e5 c5 d5 e5 g5 | f5:4 f4:4',
  a='Bb Eb/Bb Cm F Bb Gm Eb/F Bb', b='Gm D F C Eb Bb C7 F', i='Bb Gm Eb F',
  l='hand gut | 0b 2s 4f 6s | 0b 2s 3s.4 4f 6s', sl='arp marimba 55-74 r1 | 0:0 2:1 3:2 6:1 7:3', bn='arp gstac 41-56 r1 | 0:0 4:1 | 0:0 2:1 4:0 6:2', vp='arp vpizz 62-81 r1 | 1:1 3:2 5:3 7:1',
  k='kit slit 0:.35 2:.2 4:.3 6:.25 ; tap 2:.2 6:.25', k2='kit frame 0:.65 4:.45 ; slit 0:.35 1:.15 2:.25 3:.2 4:.35 6:.3 7:.2 ; sticks 2:.3 6:.35 ; shake 1:.13 3:.13 5:.13 7:.18', f='kit slit 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.8 ; frame 0:.6 4:.6 7:.7',
  form='''
  i : - / bn k / dyn=.65
  A : clarinet / bn k / 
  A : recorder+clarinet-1 / l bn k / fill=f
  B : fiddle / l sl k2 / bass=bass:0,4
  A : tuba-1+xylo / bn k / orn=.05 dyn=.9
  B : ocarina / l vp k / walk
  A : oboe / l sl bn k2 / bass=bass:0,4 fill=f
  B : ~horn / l sl k2 / walk pad=soft dyn=.9
  A : pluck>bassoon>piccolo-1>gstac / k sl / orn=.1
  A+2 : fiddle+recorder / l bn vp k2 / bass=bass:0,4 fill=f
  B+2 : violins+fiddle / l sl vp k2 / walk pad=low ans=bassoon:49-61
  A : clarinet / l bn k / dyn=.75''', end='gut', roll=.03)

piece('grove-20', 'Dew, and the First Snail', 'he has been running since midnight',
  speed=.36, size=8, beat=2, key='A major', hall=(2.6, .95), sway=.09, orn=.05, slow=1.5, air=1.,
  A='e5:3 c#5 a4:4 | b4:3 c#5 e4:4 | f#4:2 a4:2 d5:3 c#5 | b4:8 | c#5:3 e5 a5:4 | g#5:3 f#5 e5:4 | d5:2 c#5:2 b4:2 g#4:2 | a4:8',
  B='f#5:4 d5:4 | e5:3 f#5 c#5:4 | d5:2 c#5:2 b4:4 | e5:8 | f#5:4 a5:4 | g#5:3 e5 c#5:4 | b4:2 d5:2 c#5:2 b4:2 | e5:8',
  a='A E D E F#m E D/E A', b='D A Bm E D C#m Bm/E E', i='A D F#m E',
  dw='arp glock 81-100 r4 | 2:1 | 5:2 7:3 | 3:2 | -', kb='arp kalimba 57-81 r3 | 0:0 1:2 3:3 6:4 | 0:1 2:3 4:4 5:2', hp='arp harp 45-81 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 4:4 6:5', oc='arp ocarina 69-85 r1.5 | - | - | - | 4:1 5:2 6:3',
  k='kit shake 0:.08 4:.1 | -', k2='kit frame 0:.3 5:.15 ; shake 0:.13 2:.09 4:.13 6:.1',
  form='''
  i : - / kb dw / dyn=.55
  A : ~flute-1 / kb k / 
  A : ~clarinet / kb dw k / bass
  B : ~viola / hp k / bass pad=high
  A : ~low_rec+recorder-1 / kb oc dw / bass pad=glass dyn=.85
  B : ~cello+oboe-1 / hp kb k2 / bass pad=soft
  A : ~violins / hp kb dw k2 / bass pad=low ans=horn:52-64 swell
  A : ~flute-1 / kb / dyn=.65''', end='kalimba', roll=.15)

piece('grove-21', 'The Bees Hold an Audition', 'everyone may sing, provided it is B flat',
  speed=.17, size=8, beat=2, key='D mixo', lilt=(0, .08), hall=(1.4, 1.), orn=.4,
  A='d5 f#5 a5 f#5 g5:2 e5:2 | f#5 e5 d5 e5 f#5:2 a4:2 | c5 e5 g5 e5 a5:2 g5:2 | f#5:4 -:4 | d5 f#5 a5 b5 c6:2 b5 a5 | b5 a5 g5 e5 a5:2 f#5:2 | g5 f#5 e5 d5 c5 e5 g4 c5 | d5:4 a4:4',
  B='b5:2 g5 b5 a5:2 f#5:2 | g5 e5 c5 e5 g5:4 | a5:2 f#5 a5 g5:2 e5:2 | f#5 d5 a4 d5 f#5:4 | b4:2 d5 g5 b5:2 a5 g5 | a5:2 f#5 d5 a4:4 | c5 d5 e5 g5 a5 g5 e5 c5 | d5:8',
  a='D D C D D G/D C D', b='G C D D G D C D', i='D C G D',
  l='hand gut | 0b 2s 4f 6s 7s.4', bz='arp vtrem 62-78 r1 | 0:0 2:0 6:1 | 0:1 2:1 6:2', pz='arp pizz 38-55 r1 | 0:0 4:1', kb='arp kalimba 62-83 r1.5 | 0:0 1:1 2:2 3:3 5:4 6:2 | 1:3 2:2 4:4 6:1 7:3', wd='arp ostac 62-78 r1 | 2:1 5:2 | 2:2 5:1 7:0',
  k='kit shake 0:.2 1:.1 2:.16 3:.1 4:.2 5:.1 6:.18 7:.12 ; tap 2:.18 6:.22', k2='kit frame 0:.65 3:.3 4:.5 ; shake 0:.2 1:.12 2:.2 3:.12 4:.2 5:.12 6:.2 7:.15 ; tap 2:.35 6:.4 7:.18 ; tamb 6:.2', f='kit tap 0:.4 1:.4 2:.4 3:.5 4:.5 5:.6 6:.7 7:.6 ; frame 0:.6 4:.6',
  form='''
  i : - / bz k / dyn=.6
  A : pluck / pz k / 
  A : recorder+pluck / bz pz k / fill=f
  B : fiddle / l wd k2 / bass=bass:0,4
  A : clarinet / l kb k / bass=bass:0,4
  B : ~horn-1 / l bz k2 / bass=bass:0,4
  A : tin>bassoon>ocarina>gstac / pz k / orn=.1
  B : ~cello+recorder / l kb k / pad=high fill=f
  A : fiddle+tin / l wd k2 / bass=bass:0,4
  B+2 : violins+clarinet / l kb pz k2 / bass=bass:0,4 pad=soft
  A+2 : fiddle+recorder / l bz wd k2 / bass=bass:0,4 fill=f
  A+2 : violins+flute+pluck / l kb pz k2 / bass=bass:0,4 pad=low
  A : pluck / pz k / dyn=.75''', end='gut', roll=.03)

piece('grove-22', 'An Antler, Left as Payment', 'the forest keeps its accounts in moss',
  speed=.33, size=7, beat=2, key='B dorian', hall=(2.4, .95), sway=.07, orn=.2, slow=1.5, air=1.,
  A='b4:2 d5:2 f#5:3 | e5:2 d5:2 c#5:3 | b4:2 d5:2 e5:2 f#5 | b4:7 | a5:2 g#5:2 f#5:3 | e5:2 f#5:2 d5:3 | c#5:2 a4:2 c#5:3 | b4:7',
  B='f#5:4 b5:3 | a5:4 f#5:3 | g#5:4 e5:3 | f#5:7 | d5:4 f#5:3 | e5:4 c#5:3 | a4:2 b4:2 c#5:3 | b4:7',
  a='Bm A E Bm D Bm A Bm', b='Bm F#m E Bm Bm A F#m Bm', i='Bm E A Bm',
  hp='arp harp 42-74 r4.5 | 0:0 2:1 3:2 4:3 | 0:0 1:1 2:2 4:3 5:4', gt='arp gut 47-69 r3 | 0:0 2:1 4:2 6:1 | 0:1 2:2 4:3', ps='arp psaltery 66-86 r3 | - | 4:2 5:3 6:4 | - | 0:4 1:3 2:2', lo='arp cello 35-50 r5 | 0:0 | 0:0 4:1',
  k='kit slit 0:.14 4:.1 | slit 0:.14', k2='kit frame 0:.4 2:.12 4:.25 ; slit 0:.13 4:.12 6:.08 ; shake 2:.08 5:.1',
  form='''
  i : - / hp / dyn=.55
  A : ~low_rec / hp k / 
  A : ~viola / gt lo k / 
  B : ~horn / hp ps k / bass pad=soft
  A : ~clarinet / hp gt / bass=bass:0,4
  B : ~cello / hp ps k2 / bass=bass:0,4 pad=high
  A : ~flute-1+viola / hp gt lo k2 / pad=pipes
  B : ~violins / hp ps k2 / bass=bass:0,4 pad=low ans=horn:47-59
  A : ~low_rec+cello-1 / hp k / dyn=.7''', end='harp', roll=.13)

piece('grove-23', 'Squirrel Bureaucracy', 'every nut in triplicate; the third copy is lost by spring',
  speed=.163, size=9, beat=2, key='G major', hall=(1.2, 1.), orn=.2,
  A='g4 b4 d5 b4 e5:2 d5 c5 b4 | c5 b4 a4 b4 c5:2 a4:3 | d5 f#5 a5 f#5 b5:2 a5 g5 f#5 | g5:4 d5:2 -:3 | e5 g5 c6 g5 b5:2 a5 g5 e5 | d5 g5 b5 g5 a5:2 g5:3 | e5 d5 c5 b4 a4:2 f#4 a4 d5 | g4:4 g4:2 -:3',
  B='e5:2 g5:2 b5:2 g5:3 | f#5:2 e5:2 d5:2 b4:3 | c5:2 e5:2 a5:2 e5:3 | d5:2 c5:2 b4:2 d5:3 | e5:2 f#5:2 g5:2 b5:3 | a5:2 g5:2 e5:2 c#5:3 | d5:2 f#5:2 a5:2 c6 a5 f#5 | g5:4 d5:2 -:3',
  a='G Am D G C G Am/D G', b='Em Bm Am G Em A D G', i='G C Am D',
  pz='arp vpizz 59-76 r1 | 0:0 2:1 4:2 6:1 7:2 8:0 | 0:2 2:1 4:0 6:2 7:1', gs='arp gstac 40-57 r1 | 0:0 4:1 6:0', xy='arp xylo 74-91 r1 | - | 6:1 7:2 8:3 | - | 4:3 6:2 7:1', cl='arp bassoon 43-59 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:2 4:1 6:0 8:1',
  k='kit block 0:.22 2:.15 4:.2 6:.2 7:.12 8:.12', k2='kit cajon 0:.6 4:.4 6:.45 ; block 2:.2 3:.12 5:.12 7:.18 8:.22 ; shake 0:.17 2:.15 4:.18 6:.2 7:.12 8:.12 ; tamb 6:.2', f='kit block 0:.25 1:.25 2:.3 3:.3 4:.35 5:.35 6:.45 7:.45 8:.5 ; cajon 0:.6 4:.5 6:.6',
  form='''
  i : - / gs k / dyn=.65
  A : flute / gs k / 
  A : flute+pizz / gs pz k / fill=f
  B : ~clarinet / cl pz k / 
  A : xylo / gs cl k / 
  B : fiddle / cl pz k2 / bass=bass:0,4,6 fill=f
  A : piccolo-1>tuba>oboe>pluck / k gs / orn=.05
  B : ~horn+viola / cl pz k / pad=soft dyn=.9
  A+5 : recorder+clarinet-1 / gs pz k2 / bass=bass:0,4,6 fill=f
  B+5 : violins / cl pz xy k2 / bass=bass:0,4,6 pad=low
  A+5 : fiddle+flute-1 / gs pz cl k2 / bass=bass:0,4,6 fill=f
  A : flute+pluck / gs k / dyn=.75''', end='gut', roll=.03)

piece('grove-24', 'Rain Finds Every Leaf', 'and introduces itself',
  speed=.235, size=8, beat=2, key='E minor', hall=(2., .95), sway=.03, orn=.1, air=.8,
  A='e5:4 g5:2 f#5:2 | e5:2 d5:2 b4:4 | c5:4 e5:2 d5:2 | b4:8 | a4:4 c5:2 e5:2 | d5:2 b4:2 g4:4 | a4:2 b4:2 c5:2 a4:2 | b4:8',
  B='g5:4 b5:2 a5:2 | g5:2 f#5:2 d5:4 | e5:4 a5:2 g5:2 | f#5:8 | e5:4 c5:2 g5:2 | f#5:2 e5:2 b4:4 | c5:2 e5:2 d5:2 f#5:2 | e5:8',
  a='Em G C G Am G Am Em', b='Em G Am D C Em C/D Em', i='Em C G D',
  rn='arp kalimba 59-84 r2 | 0:0 1:3 3:1 4:4 6:2 | 1:2 2:4 4:0 5:3 7:1 | 0:3 2:1 3:4 5:2 6:0 | 1:4 3:2 4:1 6:3 7:0', pz='arp vpizz 62-81 r1 | 2:1 7:3 | 1:3 4:0 | 3:2 6:1 | 0:3 5:2', hp='arp harp 40-74 r4 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 4:4 6:2', gk='arp glock 83-98 r2 | 5:2 | - | 1:3 | 6:1',
  k='kit tap 1:.08 3:.12 6:.09 | tap 0:.1 5:.08 7:.12 | tap 2:.1 3:.08 | tap 4:.12 7:.08', k2='kit frame 0:.4 4:.25 ; tap 1:.12 3:.15 5:.1 6:.17 ; shake 0:.13 2:.1 4:.14 6:.1 7:.07',
  form='''
  i : - / rn k / dyn=.55
  A : ~viola / rn k / 
  A : ~clarinet / rn pz k / bass
  B : ~flute-1 / hp rn k / bass pad=soft
  A : ~cello / hp gk pz k / bass
  B : ~oboe / rn hp k2 / bass pad=high
  i : - / rn pz gk k / dyn=.6
  A : ~violins / hp rn k2 / bass pad=low
  B : ~violins+horn-1 / hp rn pz k2 / bass pad=low
  A : ~viola+flute / rn gk k / bass pad=glass dyn=.75''', end='harp', roll=.1)

piece('grove-25', 'The Tree That Was Once a Fiddle', 'on windy nights it tries to remember the tune',
  speed=.2, size=6, beat=3, key='A dorian', lilt=(0, .04, .05), hall=(1.7, 1.), orn=.45,
  A='a4:2 c5 e5:2 d5 | c5:2 b4 a4:3 | g4:2 b4 d5:2 e5 | c5:2 a4 e4:3 | a4:2 c5 e5:2 a5 | g5:2 e5 d5:3 | c5:2 b4 g4 a4 b4 | a4:6',
  B='a5:3 g5:2 e5 | f#5:2 d5 a4:3 | g5:3 e5:2 d5 | e5:6 | a5:2 b5 c6:2 a5 | b5:2 g5 e5:3 | d5 e5 d5 b4:2 g4 | a4:6',
  C='e5:6 | d5:3 c5:3 | b4:3 g4:3 | a4:6 | c5:3 e5:3 | d5:3 g5:3 | f#5:3 d5:3 | e5:6',
  a='Am Am G Am Am G G Am', b='Am D C C/G Am Em G Am', c='Am D G Am Am G D Em', i='Am G D Am',
  gt='arp gut 45-69 r2 | 0:0 2:1 3:2 5:1 | 0:0 1:1 2:2 3:3 5:2', hp='arp harp 45-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:4 5:3', pz='arp pizz 40-57 r1 | 0:0 3:1', vt='arp vtrem 60-76 r3 | 0:1 | 0:2',
  k='kit frame 0:.4 2:.12 3:.25 5:.15', k2='kit frame 0:.65 2:.2 3:.45 5:.3 ; tamb 3:.25 5:.12 ; shake 0:.17 1:.1 2:.13 3:.18 4:.1 5:.14',
  form='''
  i : - / vt / wind dyn=.5
  A : ~fiddle-1 / gt / dyn=.8
  A : fiddle-1+recorder / gt k / drone=cello:a2,e3
  B : fiddle / gt pz k / bass=bass:0,3
  C : ~clarinet / hp k / bass=bass:0,3 pad=soft
  A : flute / gt pz k2 / bass=bass:0,3
  B : ~horn / hp pz k2 / bass=bass:0,3 pad=high
  C : ~cello / hp vt / pad=pipes dyn=.85
  A : pluck>tin>bassoon>recorder / pz k / orn=.15
  B : fiddle+tin / gt hp k2 / bass=bass:0,3
  C+3 : ~violins / hp gt k2 / bass=bass:0,3 pad=low
  A+3 : violins+fiddle / gt hp pz k2 / bass=bass:0,3 pad=soft
  A : ~fiddle-1 / gt vt / wind dyn=.7''', end='gut', roll=.09)

piece('grove-26', 'What the Herb-Wife Asked For', 'she names a price by the fire, quietly; then the fiddle shows what happens to those who do not pay',
  film=True, speed=.185, size=8, beat=2, key='E dorian', hall=(2.4, 1.), orn=.45, sway=.03, slow=1.4, air=1.5,
  A='e4:2 b4 b4:2 a4 g4:2 | a4:2 g4 f#4:2 g4 e4:2 | e4:2 b4 b4:2 c#5 d5:2 | b4:6 -:2 | d5:2 c#5 b4:2 c#5 a4:2 | b4:2 a4 g4:2 a4 f#4:2 | g4:2 f#4 e4:2 d4 f#4:2 | e4:6 -:2',
  B='e5:2 f#5 g5:2 f#5 e5:2 | d5:2 e5 f#5:2 d5 b4:2 | e5:2 f#5 g5:2 a5 b5:2 | a5:2 f#5:2 d5:4 | g5:2 f#5 e5:2 d5 c#5:2 | d5:2 c#5 b4:2 a4 g4:2 | a4:2 b4 c#5:2 a4 b4:2 | e4:6 -:2',
  C='b4:4 e5:4 | d5:3 b4 a4:4 | g4:4 a4:2 b4:2 | f#4:8 | g4:4 c5:4 | b4:3 a4 g4:4 | a4:2 g4:2 f#4:2 d4:2 | e4:8 | e5:4 g5:4 | f#5:3 e5 d5:4 | e5:4 b4:4 | c#5:4 a4:4 | c5:4 b4:2 a4:2 | b4:3 a4 g4:4 | f#4:4 d#4:4 | e4:8',
  D='e4 f#4 g4 b4 a4 g4 f#4 g4 | a4 b4 a4 g4 f#4 g4 e4 d4 | e4 g4 b4 e5 d5 c#5 d5 e5 | b4 a4 g4 a4 b4:2 d5:2 | d5 c#5 b4 a4 c#5 b4 a4 e4 | b4 a4 g4 d4 f#4 a4 d5 f#5 | g5 f#5 e5 d5 b4 a4 g4 f#4 | e4:2 b4 e5 e5:2 -:2',
  F='g4:8 | f#4:4 f#4:4 | b4:8 | a4:8 | e4:8 | d4:4 e4:4 | f#4:8 | b4:8 | b4:8 | a4:8 | g4:8 | e4:8 | e4:4 e4:4 | d4:4 e4:4 | a4:8 | g4:8',
  G='b4:6 b4:2 | a4:6 a4:2 | g4:6 b4:2 | d5:6 -:2 | e5:6 e5:2 | d5:4 d5:4 | b4:4 d5:4 | b4:6 -:2',
  i='Em Em D Em', a='Em D Em7 G A G/D Em/Bm Em', b='Em Bm Em D Em/A G A/Bm Em', c='Em G/D Em D C G/Em D Em Em D Em A Am G/Em B7 Em',
  g='arp gut 40-64 r3 | 0:0 1:2 2:3 3:4 4:3 5:2 6:3 7:2 | 0:0 2:2 3:3 5:4 6:3', st='hand lute | 0b 2s.5 3b.8 5s.6 6s.9 7s.4 | 0b 1s.3 3s.9 5s.5 6b.8 7s.5', zi='arp zither 57-79 r3 | 1:3 4:4 | 2:2 6:5', dr='arp cspic 40-57 r1 | 0:0 1:0 2:1 3:0 4:1 5:0 6:2 7:1', bz='arp psaltery 64-83 r2 | 0:0 3:1 6:2 | 0:2 3:1 6:0',
  k='kit frame 0:1 3:.7 6:.8 ; tap 1:.3 2:.4 4:.35 5:.3 7:.4 ; shake 0:.3 2:.25 4:.3 6:.3', k2='kit frame 0:1 3:.8 6:.9 ; war 0:.6 6:.35 ; tenors 3:.4 5:.3 7:.4 ; tap 1:.3 2:.4 4:.4 5:.3 7:.4 ; tamb 2:.35 4:.4 6:.5 ; clap 3:.3', k3='kit war 0:1 3:.7 6:.85 ; tenors 1:.35 2:.45 4:.5 5:.45 7:.6 ; clack 0:.5 3:.5 6:.6 ; tamb 2:.4 4:.5 6:.6 7:.35 ; clap 3:.4 6:.4', f='kit war 0:.9 3:.8 6:1 ; tenors 0:.5 1:.6 2:.7 3:.6 4:.7 5:.8 6:.9 7:1', sl='kit frame 0:.5 ; sub 0:.25 | frame 6:.3',
  form='''
  i : - / g / drone=viola:e3,b3 wind tempo=.62 dyn=.4>.55
  C : ~low_rec / g sl / drone=viola:e3 pad=dark tempo=.62 dyn=.55>.8 rit=.6 hold=3
  A : fiddle / st k / drone=viola:e3,b3 dyn=.7>.85
  D=a : fiddle / st dr k / bass=bass:0,3,6 dyn=.85>1 orn=.1 fill=f
  B : fiddle+recorder / st zi dr k2 / bass=bass:0,3,6 pad=soft dyn=1>1.1 with=G@~cello rit=.5 hold=3
  C : ~viola>~fiddle / g zi sl / bass pad=high with=F@~cello-1 tempo=.66 dyn=.6>1 every=8 orn=0 swell=scrape rit=.5 hold=2
  A : fiddle+cspic / st dr k2 / bass=bass:0,3,6 tempo=1.04 dyn=.85>1
  B : ~violins+fiddle / st bz dr k3 / bass=bass:0,3,6 pad=low with=G@~horn-1 tempo=1.08 dyn=1.05>1.2 fill=f
  D=a : fiddle+vspic+recorder / st bz dr k3 / bass=bass:0,3,6 pad=low with=G@~cello tempo=1.12 dyn=1.2>1.3 orn=0 fill=f''', end='war: sub: clack: bass:e2 cello:e2,b2 fiddle:e4,b4 gut:e2,b2,e3,g3,b3,e4', roll=.012)

piece('grove-27', 'Round the Oak, and Do Not Stop on the North Side', 'whoever comes in late sings the same line two steps behind; by the third time round nobody can say who began',
  film=True, speed=.15, size=12, beat=3, key='D dorian', hall=(2.6, 1.), orn=.1, sway=.03, slow=1.5, air=1.5,
  A='d4:3 f4:3 a4:6 | g4:3 e4:3 c4:6 | d4:3 a4:3 d5:6 | c5:3 g4:3 e4:6 | f4 g4 a4 d5:3 a4:3 f4:3 | e4 g4 a4 c5:3 g4:3 e4:3 | d5:9 a4:3 | g4:12',
  E='-:12 | -:12 | d4:3 f4:3 a4:6 | g4:3 e4:3 c4:6 | d4:3 a4:3 d5:6 | c5:3 g4:3 e4:6 | f4 g4 a4 d5:3 a4:3 f4:3 | e4 g4 a4 c5:3 g4:3 e4:3',
  B='bb4:6 d5:6 | c5:6 a4:6 | g4:6 c5:3 e5:3 | d5:12 | f5:6 d5:6 | e5:6 c5:6 | a4:6 e5:6 | d5:12',
  H='f4:12 | f4:12 | e4:12 | f4:6 a4:6 | bb4:12 | g4:12 | e4:6 c5:6 | a4:12',
  i='D5 C D5 C', a='Dm C Dm C Dm C Dm C', b='Bb F C Dm Bb C Am Dm', z='Dm C D5 D5',
  bas='arp bass 31-50 r3 | 0:0 6:0 9:1 | 0:0 3:0 6:1 9:0', gt='arp gut 45-67 r3 | 0:0 2:2 3:3 5:1 6:2 8:3 9:4 11:2 | 0:0 3:2 5:3 6:4 8:2 9:3', kal='arp kalimba 62-86 r4 | 0:2 5:4 | 3:3 8:1 11:5', ce='arp cspic 41-60 r1 | 0:0 2:1 3:0 5:2 6:0 8:1 9:3 11:1', hp='arp concert 45-74 r5 | 0:0 3:2 6:4 9:5 | 0:0 3:3 6:5 9:2',
  soft='kit tap 0:.35 3:.2 6:.3 9:.2 ; shake 0:.15 6:.15', k='kit frame 0:1 5:.5 6:.7 11:.4 ; tap 2:.25 3:.35 8:.25 9:.35 ; shake 0:.25 3:.2 6:.25 9:.2 | frame 0:1 3:.4 6:.7 9:.5 ; tap 2:.25 5:.3 8:.25 11:.35 ; shake 0:.25 3:.2 6:.25 9:.2',
  k2='kit war 0:.9 6:.6 ; frame 0:.6 5:.5 9:.5 11:.4 ; tenors 2:.35 3:.5 8:.4 9:.55 ; clap 3:.35 9:.45 ; shake 0:.25 3:.25 6:.25 9:.25 | war 0:.9 5:.4 6:.7 ; tenors 2:.4 3:.5 8:.45 9:.55 11:.6 ; clap 3:.35 9:.45 ; shake 0:.25 3:.25 6:.25 9:.25',
  f='kit war 0:1 3:.7 6:.9 9:.9 ; tenors 0:.5 2:.5 3:.6 5:.6 6:.7 8:.7 9:.9 11:1',
  form='''
  i : - / soft kal / drone=viola:d3,a3 wind dyn=.45>.6
  A : ~low_rec / soft kal / drone=viola:d3,a3 dyn=.6>.7
  A : ~women / soft gt / with=E@~low_rec dyn=.7>.85
  A : ~women+fiddle / k gt bas / with=E@~clarinet-1 dyn=.85>.95 fill=f
  B : ~violins / k gt bas hp / with=H@~cello-1 pad=soft dyn=.9>1.05 rit=.25 hold=3
  A : fiddle+recorder / k2 gt ce / bass=bass:0,6 with=E@~viola dyn=1>1.1 fill=f
  B : ~cello-1 / hp soft / pad=hum tempo=.72 dyn=.55>.7 rit=.3 hold=3
  A : ~maids / soft kal / drone=viola:d3,a3 with=E@~monks-1 dyn=.55>.75 swell=thunder
  A : ~women+fiddle / k2 ce gt bas / with=E@~men-1 pad=low dyn=1.05>1.2 fill=f tempo=1.06
  B : ~women+~violins / k2 ce gt / bass=bass:0,6 with=H@~men-1+~cello-1 pad=low dyn=1.2>1.35 fill=f tempo=1.06 rit=.45
  z : - / soft kal / drone=viola:d3,a3 wind tempo=.8 dyn=.5>.3''', end='war: gut:d2,a2,d3,f3,a3,d4 low_rec:a4 cello:d2 maids:d5', roll=.05)

piece('grove-28', 'Nine Steps and Then You Are Theirs', 'the ring in the clearing was there yesterday too, but it was smaller, and there was no music in it',
  film=True, speed=.16, size=9, beat=3, key='G mixo', lilt=(0, .05, .02), hall=(2.2, .95), orn=.25, sway=.02, slow=1.4, air=2.,
  A='g4:2 b4 d5:2 b4 a4:2 g4 | a4:2 c5 e5:2 c5 b4:2 a4 | g4:2 b4 d5:2 g5 f5:2 d5 | c5:2 a4 b4:2 g4 a4:3 | g4:2 b4 d5:2 b4 a4:2 g4 | a4:2 c5 e5:2 c5 b4:2 a4 | f4:2 a4 c5:2 f5 e5:2 c5 | b4:2 g4 a4:2 f4 g4:3',
  B='d5 e5 d5 g5:2 d5 b4:3 | c5 d5 c5 f5:2 c5 a4:3 | d5 e5 d5 g5:2 a5 b5:3 | a5:2 g5 f5:2 d5 c5:3 | d5 e5 d5 g5:2 d5 b4:3 | c5 d5 c5 f5:2 c5 a4:3 | g4 b4 d5 f5:2 d5 c5:2 a4 | b4:2 g4 a4:2 f4 g4:3',
  C='g4:9 | c5:6 b4:3 | d5:9 | c5:6 a4:3 | b4:9 | e5:6 c5:3 | f5:6 c5:3 | d5:9',
  E='b4:9 | e4:6 g4:3 | b4:9 | f4:9 | g4:9 | g4:9 | a4:9 | b4:9',
  i='G G F G', a='G Am G F G Am F G', b='G F G F G F G G', c='G C G F G C F G', z='G F G5 G5',
  gt='arp gut 43-67 r3 | 0:0 2:2 3:3 5:4 6:3 8:2 | 0:0 3:2 5:3 6:4 8:2', hp='arp harp 43-79 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:2', bas='arp bass 31-50 r2 | 0:0 3:1 6:0 | 0:0 5:0 6:1', cs='arp cspic 43-60 r1 | 0:0 2:0 3:1 5:1 6:2 8:1', kal='arp kalimba 64-86 r2 | 2:3 5:4 | 1:2 6:3 | - | 4:4 8:2', asp='arp aspic 55-72 r1 | 0:1 2:2 3:3 5:2 6:1 8:0',
  one='kit tap 0:.35 3:.2 6:.25 ; shake 2:.1 5:.1 8:.1', k='kit frame 0:.9 3:.5 6:.6 8:.35 ; tap 2:.3 5:.3 ; shake 0:.15 2:.12 3:.15 5:.12 6:.15 8:.12 | frame 0:.9 5:.4 6:.6 ; tap 2:.3 3:.3 8:.35 ; shake 0:.15 2:.12 3:.15 5:.12 6:.15 8:.12',
  k2='kit war 0:.9 3:.5 6:.65 ; frame 2:.4 5:.45 8:.5 ; clap 3:.35 6:.4 ; tamb 0:.2 3:.3 6:.3 | war 0:.9 3:.5 6:.65 8:.4 ; frame 2:.4 5:.45 ; tenors 7:.4 8:.5 ; clap 3:.35 6:.4 ; tamb 0:.2 3:.3 6:.3', f='kit war 0:1 3:.8 6:.95 ; tenors 0:.5 2:.5 3:.65 5:.6 6:.8 7:.8 8:.95 ; clap 0:.4 3:.4 6:.5',
  form='''
  i : - / one kal / wind drone=viola:g3 dyn=.45>.6
  A : tin / one kal / drone=viola:g3 dyn=.65>.75
  A : fiddle / gt one / dyn=.75>.85
  B : fiddle+recorder / gt k bas / dyn=.85>1 fill=f
  A : fiddle+tin / gt k bas cs / dyn=.95>1.05
  C : ~women / hp k bas / pad=soft with=E@~viola dyn=.95>1.1 fill=f rit=.25 hold=3
  A : ~low_rec / kal / wind pad=hum tempo=.62 dyn=.45>.55 orn=.4
  C : ~maids / hp one / pad=hum tempo=.75 dyn=.55>.8 swell=scrape
  B : fiddle / k2 bas cs / dyn=1>1.1 fill=f tempo=1.06
  A : fiddle+recorder+tin / k2 bas cs asp gt / with=C@~women dyn=1.1>1.2 fill=f tempo=1.1
  B+2 : fiddle+recorder+vspic / k2 bas cs asp gt / with=C@~men-1+~women pad=low dyn=1.2>1.35 fill=f tempo=1.14
  z+2 : - / one kal / wind dyn=.4>.25 tempo=.7''', end='kalimba:a4,e5 gut:a2,e3,a3,c#4 maids:e5', roll=.1)

piece('grove-29', 'What the Old Oak Said, Written Down in Moss', 'it took all summer and is one sentence long; the owls think it is about them',
  film=True, speed=.3, size=8, beat=2, key='D lydian', hall=(2.8, 1.), orn=.35, sway=.06, slow=1.8, air=1.5,
  A='a4:3 b4 d5:4 | c#5:2 b4:2 a4:4 | f#4:3 g#4 a4:2 b4:2 | e4:8 | a4:3 b4 d5:2 f#5:2 | e5:4 c#5:4 | b4:2 a4:2 g#4:2 e4:2 | d4:8',
  B='f#5:4 e5:4 | d5:6 b4:2 | c#5:4 e5:4 | a4:8 | g#4:4 b4:4 | d5:4 f#5:4 | e5:2 c#5:2 b4:2 a4:2 | f#4:8',
  E='f#4:8 | e4:8 | d4:8 | c#4:8 | f#4:8 | a4:8 | e4:8 | f#4:8',
  F='d5:8 | b4:8 | a4:8 | f#4:8 | e4:8 | f#4:8 | c#5:4 e4:4 | d4:8',
  i='D E D A', a='D A Bm A D A E D', b='Bm Bm A D E Bm A D', z='D E D D5',
  hp='arp harp 43-79 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 | 0:0 2:2 3:3 5:5 6:4', gt='arp gut 43-67 r5 | 0:0 2:2 3:3 5:1 6:3 | 0:0 1:1 3:2 4:3 6:2', kal='arp kalimba 66-88 r4 | 3:4 | 1:2 6:3 | - | 4:5 5:3', bas='arp bass 31-48 r6 | 0:0 4:1 | 0:0',
  far='kit shake 0:.06 4:.05 | -', k='kit frame 0:.4 4:.22 ; tap 3:.12 6:.15 ; shake 0:.08 2:.06 4:.08 6:.06',
  form='''
  i : - / kal hp / wind drone=viola:d4 dyn=.4>.55
  A : ~low_rec / hp / wind dyn=.6>.7
  A : ~clarinet / hp kal / with=E@~viola-1 dyn=.7>.8 rit=.2
  B : ~viola / gt hp / bass=bass:0 dyn=.75>.9
  A : ~low_rec+~maids / gt hp k bas / dyn=.85>.95 with=E@~cello-1 rit=.25 hold=2
  B : ~cello-1 / hp kal / pad=hum dyn=.6>.75 tempo=.92
  A : ocarina / gt kal / drone=viola:d4 dyn=.6>.7
  B : ~violins-1+~maids / hp gt k bas / pad=soft with=F@~cello-1 dyn=.95>1.1
  A : ~violins-1+~low_rec / hp gt k bas / pad=soft with=E@~maids dyn=1.1>.9 rit=.4 hold=4
  A : ~low_rec / hp kal / wind dyn=.55>.35 tempo=.88 rit=.5''', end='harp:d2,a2,d3,f#3,a3,e4 kalimba:a5 maids:a4', roll=.2)
