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
