"""The foundry: short low strings, brass with its hands full, wood boxes, iron, and reeds that have to shout."""
from studio import piece

piece('foundry-5', 'Rivets', 'four hammers, one ear that still works, and a tune that has to fit between the blows',
  speed=.203, size=7, beat=2, key='D dorian', lilt=(0, .05), hall=(1.5, .9), orn=.2, stage=dict(anvil=(.55, 5., .9)),
  A='d5:2 a4:2 d5 e5 f5 | e5:2 c5:2 a4:3 | d5:2 a4:2 f5 e5 d5 | c5:4 a4:3 | b4:2 d5:2 g5 f5 e5 | d5:2 b4:2 g4:3 | a4:2 c5:2 e5 d5 c5 | d5:4 -:3',
  B='f5:2 f5:2 e5 d5 c5 | d5:4 a4:3 | g5:2 g5:2 f5 e5 d5 | e5:4 c5:3 | a5:2 g5:2 f5 e5 d5 | b4:2 d5:2 g4:3 | a4:2 e5:2 c5 b4 c5 | d5:4 -:3',
  C='a4:4 f4:3 | f4:7 | g4:4 e4:3 | d4:7 | f4:4 a4:3 | b4:7 | c5:4 e5:3 | a4:7',
  a='Dm Am Dm Am G G Am Dm', b='F Dm G C Dm G Am Dm', c='Dm F Em Dm Dm G Am Am', i='Dm Dm G Am',
  c1='arp cspic 38-57 r1 | 0:0 2:1 4:0 5:2 6:1 | 0:0 1:0 2:2 4:1 6:0', g='arp gstac 38-57 r1 | 0:0 4:2 | 0:0 2:1 4:0 5:1', v='arp vspic 62-81 r1 | 1:1 3:2 6:3 | 1:2 3:1 5:3', x='arp xylo 74-96 r1 | - | 4:2 5:3 6:1',
  s='stab bstac:45-57 hstac:52-63 tuba:33-44 | 0:1 4:.7 | - | 0:.9 | 4:.8 6:.6',
  k='kit cajon 0:1 4:.7 ; slap 2:.5 6:.6 ; brake 2:.5 5:.6 | cajon 0:1 4:.6 5:.4 ; slap 2:.5 6:.7 ; anvil 6:.2', k2='kit cajon 0:1 4:.8 ; slap 2:.6 6:.7 ; brake 2:.6 5:.7 ; block 1:.6 3:.7 ; shack 0:.7 2:.5 4:.7 6:.5 ; sticks 0:.6 | cajon 0:1 3:.4 4:.7 ; slap 2:.6 5:.5 6:.7 ; anvil 2:.2 6:.25 ; shack 0:.7 2:.5 4:.7 6:.5 ; sticks 4:.6', f='kit cajon 0:1 1:.6 3:.7 4:.9 ; slap 2:.7 5:.8 6:.9 ; brake 6:1',
  form='''
  i : - / c1 / dyn=.6
  i : - / c1 g k / dyn=.75
  A : clarinet / c1 k / bass
  A : clarinet+tin / c1 g s k2 / bass=bass:0,4 fill=f
  B : tin / c1 v k2 / bass=bass:0,4 ans=cello:48-60
  A : violins / c1 g x s k2 / bass=bass:0,4 2nd=clarinet
  C : ~horn / g / pad=trem dyn=.75
  C : ~cello / v g / pad=brass with=C@~mute-1 swell dyn=.85
  A : gstac-1>kstac>pluck>tin / k / walk orn=0
  B : violins+oboe / c1 v s k2 / bass=bass:0,4 pad=low fill=f
  A : trumpet+violins / c1 g x v s k2 / bass=bass:0,4 pad=low 2nd=clarinet
  i : - / c1 k / dyn=.6''', end='marimba', roll=.02)

piece('foundry-6', 'The Foreman’s Pocket Watch', 'it ticks through everything; he looks at it, he looks at them, he puts it back',
  speed=.24, size=8, beat=2, key='F minor', hall=(1.6, .9), sway=.02, orn=.3,
  A='c5:2 ab4 c5 f5:4 | eb5:2 db5 c5 bb4:4 | ab4:2 g4 ab4 bb4:2 c5:2 | g4:6 -:2 | c5:2 ab4 c5 f5:2 g5:2 | ab5:3 g5 f5:2 db5:2 | c5:2 bb4 ab4 g4:2 e4:2 | f4:6 -:2',
  B='ab5:4 g5:2 f5:2 | eb5:6 c5:2 | f5:4 eb5:2 db5:2 | c5:6 ab4:2 | db5:4 c5:2 bb4:2 | ab4:4 f4:4 | g4:2 bb4:2 e5:2 g5:2 | f5:6 -:2',
  a='Fm Bbm Fm C Fm Db C Fm', b='Fm Ab Db Ab/Ab Bbm Fm C Fm', i='Fm Fm Db C',
  tick='kit block 0:.6 2:.4 4:.5 6:.4', tock='kit block 0:.6 2:.4 4:.5 6:.4 ; tap 2:.6 6:.7 ; frame 0:.9 ; shake 1:.3 3:.4 5:.3 7:.4', full='kit block 0:.6 2:.4 4:.5 6:.4 ; cajon 0:1 3:.5 ; slap 2:.6 6:.7 ; brake 4:.4 ; shake 0:.4 1:.3 2:.4 3:.4 4:.4 5:.3 6:.4 7:.4',
  p='arp pizz 41-60 r1.5 | 0:0 2:1 4:2 6:1 | 0:0 2:2 4:1 6:2', vp='arp vpizz 60-80 r1 | 1:1 3:2 5:3 7:2 | 1:2 3:1 5:2 6:3', mar='arp marimba 53-77 r1.5 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', w='arp vibes 65-86 r3 | 0:2 | 4:3', s='stab kstac:58-69 gstac:46-57 | 2:.8 6:.8 | 2:.8 5:.6 6:.8',
  form='''
  i : - / tick / dyn=.5 pad=dark
  i : - / tick p / dyn=.65
  A : bassoon-1 / tick p / 
  A : clarinet / tock p vp / bass
  B : ~violins / tock mar p / bass=bass:0,4 pad=low
  A : tin+bassoon-1 / full p s / bass=bass:0,4 2nd=clarinet
  B : ~horn / tick w / pad=high dyn=.8 with=B@~cello-1
  A : ostac>gstac-1>kstac>vpizz / tock mar / walk orn=0
  B : ~violins+trumpet / full mar vp s / bass=bass:0,4 pad=low ans=horn:51-63
  A : oboe+violins / full p mar s vp / bass=bass:0,4 pad=soft 2nd=clarinet
  A : bassoon-1 / tick p / dyn=.7
  i : - / tick / pad=dark dyn=.45''', end='vibes', roll=.05)

piece('foundry-7', 'Furnace Hymn', 'the day shift takes its cap off for a minute; pipes, low brass, a trumpet far up on the gantry',
  speed=.36, size=6, beat=2, key='Ab major', hall=(2.6, .85), sway=.07,
  A='eb4:2 ab4:2 bb4:2 | c5:3 bb4 ab4:2 | db5:4 c5:2 | bb4:6 | c5:2 eb5:2 db5:2 | c5:3 ab4 f4:2 | g4:2 bb4:2 db5:2 | c5:4 bb4:2',
  A2='eb4:2 ab4:2 bb4:2 | c5:3 bb4 ab4:2 | db5:4 f5:2 | eb5:6 | f5:2 db5:2 ab4:2 | c5:3 bb4 ab4:2 | bb4:4 g4:2 | ab4:6',
  B='f4:4 ab4:2 | c5:4 bb4:2 | g4:4 bb4:2 | eb5:6 | db5:4 f5:2 | eb5:4 c5:2 | bb4:3 c5 db5:2 | bb4:6',
  a='Ab Ab Db Eb Ab Fm Eb Ab/Ab/Eb', a2='Ab Ab Db Ab Db Ab Eb Ab', b='Fm Fm Eb Eb Db Ab Eb Eb', i='Ab Db Ab Eb',
  hum='arp cspic 44-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 | 0:0 1:1 2:0 3:2 4:0 5:1', hp='arp concert 44-84 r5 | 0:0 2:3 3:4 4:5 | 0:0 1:2 2:4 4:6', ch='arp chime 68-88 r5 | 0:2 | - | 3:3 | -', tr='arp apizz 51-67 r1.5 | 2:1 4:2 | 2:2 5:1',
  k='kit mallet 0:.7 ; brake 4:.4 | mallet 0:.5 3:.3', k2='kit mallet 0:.8 4:.4 ; sticks 2:.4 ; brake 2:.4 4:.5 ; shack 0:.4 1:.3 2:.5 3:.3 4:.5 5:.3',
  form='''
  i : - / hum / pad=pipes dyn=.6
  A : ~bone-1 / hum k / pad=pipes
  A2 : ~horn+bone-1 / hum k / pad=pipes bass
  B : ~cello / hp tr k / bass pad=high ans=clarinet:55-67
  A : ~trumpet / hum hp ch k / pad=brass dyn=.9
  A2 : ~violins+horn-1 / hum hp k2 / pad=wide bass=bass:0,4 swell
  B : ~viola / hp ch / pad=trem with=B@~mute dyn=.8
  A : ~violins+trumpet / hum hp tr k2 / pad=brass bass=bass:0,4 ans=cello:46-58
  A2 : ~violins+oboe+bone-1 / hum hp ch tr k2 / pad=wide bass=bass:0,4 ans=horn:52-64
  i : - / hum ch / pad=pipes dyn=.55''', end='concert', roll=.1)

piece('foundry-8', 'Sparrows in the Rafters', 'they live above the noise and have worked out what it is good for',
  speed=.2, size=6, beat=3, key='Bb major', lilt=(0, .1, .03), hall=(1.6, 1.), orn=.45,
  A='f5:2 d5 bb4:2 d5 | f5 g5 f5 d5:3 | eb5:2 c5 a4:2 c5 | eb5 f5 eb5 c5:3 | d5:2 f5 bb5:2 a5 | g5:2 eb5 bb4:3 | a4 bb4 c5 eb5:2 c5 | bb4:3 -:3',
  B='g5:2 bb5 a5:2 g5 | f5:2 d5 bb4:3 | eb5:2 g5 f5:2 eb5 | d5:3 f5:3 | g5:2 bb5 a5:2 g5 | f5 eb5 d5 bb4:3 | c5:2 d5 eb5:2 a4 | bb4:3 -:3',
  C='bb4:6 | a4:3 f4:3 | g4:6 | d4:3 f4:3 | eb4:6 | g4:3 bb4:3 | c5:6 | a4:3 c5:3',
  a='Bb Bb F F Bb Eb F Bb', b='Eb Bb Eb Bb Eb Bb F Bb', c='Gm F Eb Bb Eb Eb F F', i='Bb F Bb F',
  mill='arp gstac 41-58 r1 | 0:0 3:1 | 0:0 2:1 3:2 5:1', saw='arp cspic 46-63 r1 | 0:0 1:1 2:2 3:1 4:2 5:1 | 0:0 2:2 3:1 5:2', pk='arp vpizz 62-82 r1 | 2:2 5:3 | 1:1 2:2 4:3 5:2', hp='arp harp 46-82 r3 | 0:0 1:2 2:3 3:4 4:3 5:2', s='stab hstac:53-64 bstac:46-57 | 3:.8 | 0:.6 3:.8 5:.5',
  k='kit cajon 0:1 3:.6 ; slap 2:.4 5:.6 ; block 0:.5 2:.3 3:.6 5:.4', k2='kit cajon 0:1 3:.7 ; slap 2:.5 5:.7 ; brake 3:.6 ; shake 0:.6 1:.3 2:.5 3:.6 4:.3 5:.5 ; tamb 3:.5', f='kit slap 0:.7 1:.5 2:.7 3:.8 4:.6 5:.9 ; cajon 0:1 3:1',
  form='''
  i : - / mill k / dyn=.65
  A : piccolo-1 / mill k / 
  A : flute+piccolo-1 / mill pk k / bass=bass:0,3 fill=f
  B : clarinet / saw pk k2 / bass=bass:0,3 pad=soft
  B : clarinet+flute / saw mill s k2 / bass=bass:0,3 pad=soft fill=f
  A : ocarina+clarinet / mill saw pk k2 / bass=bass:0,3 pad=soft 2nd=bassoon
  C : ~bone / hp / pad=high dyn=.75
  C : ~cello / hp pk k / pad=high with=C@~horn-1 swell
  A : fstac>kstac>ostac>gstac-1 / mill k / bass orn=0
  B : fiddle+flute / saw pk s k2 / bass=bass:0,3 pad=low 2nd=clarinet fill=f
  A+2 : violins+piccolo-1 / saw hp mill s k2 / bass=bass:0,3 pad=low 2nd=clarinet
  B+2 : fiddle+recorder+flute / saw pk mill s k2 / bass=bass:0,3 pad=low ans=horn:52-64 fill=f
  A+2 : piccolo-1 / mill pk k / bass dyn=.75''', end='harp')

piece('foundry-9', 'Slow Gears, Deep Oil', 'the oldest wheel, the one nobody dares to stop; a tuba is in charge of it',
  speed=.31, size=10, beat=2, key='E phrygian', cut=2, hall=(2., .8), sway=.04, air=1.,
  A='b4:4 c5:2 b4:4 | g4:4 a4:2 b4:4 | d5:4 c5:2 a4:4 | b4:8 -:2 | e5:4 d5:2 b4:4 | c5:4 a4:2 f4:4 | g4:2 a4:2 f4:2 d4:4 | e4:8 -:2',
  B='g5:4 f5:2 d5:4 | e5:4 c5:2 a4:4 | f5:4 e5:2 c5:4 | d5:8 -:2 | b4:4 d5:2 g5:4 | f5:4 c5:2 a4:4 | g4:2 b4:2 e5:2 b4:4 | e5:8 -:2',
  a='Em Em Dm Em Em F Dm Em', b='G Am F G G F Em Em', i='Em F Em F',
  gear='arp tuba 28-45 r1.5 | 0:0 4:1 6:0 | 0:0 4:2 6:1', ch='arp mbira 47-68 r2 | 1:1 3:2 5:3 7:2 9:1 | 1:2 2:1 5:2 7:3 8:1', bs='arp bspic 28-45 r1 | 0:0 2:0 4:1 6:0 8:1 | 0:0 2:1 4:0 6:0 7:0 8:1', gl='arp bowed 64-80 r8 | 0:1 | -', rat='arp aspic 55-71 r1 | 2:1 3:2 8:2 9:3 | 4:3 5:2 9:1',
  k='kit slit 0:.9 6:.6 ; brake 4:.6 ; shack 2:.5 8:.5 | slit 0:.8 4:.5 6:.7 ; brake 8:.5', k2='kit mallet 0:.7 6:.5 ; slit 0:.8 4:.4 6:.7 ; brake 4:.7 9:.4 ; anvil 8:.15 ; shack 0:.6 2:.5 4:.6 6:.5 8:.6',
  form='''
  i : - / gear k / dyn=.6
  i : - / gear ch k / dyn=.75
  A : ~clarinet-1 / gear ch k / 
  A : ~clarinet-1+viola / gear ch bs k2 / pad=dark
  B : ~tin / bs ch rat k2 / bass pad=low ans=cello:47-59
  A : ~mute / gl ch / pad=trem dyn=.75
  B : ~violins / gear bs rat k2 / pad=low bass ans=bone:47-59 swell
  A : ~violins+clarinet-1+bassoon-1 / gear bs ch rat k2 / pad=low bass=bass:0,6
  i : - / gear gl k / dyn=.6''', end='marimba', roll=.06)
