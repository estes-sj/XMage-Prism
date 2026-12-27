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

piece('foundry-10', 'The Apprentice Oils Everything', 'the wheels, the stairs, the cat; for one day the whole foundry whispers',
  speed=.18, size=8, beat=2, key='Eb major', lilt=(0, .09), hall=(1.2, 1.), orn=.2,
  A='eb5 g5 bb5 g5 ab5:2 f5:2 | d5 f5 ab5 f5 g5:2 eb5:2 | c5 eb5 g5 eb5 f5 g5 ab5 f5 | bb5 ab5 g5 f5 eb5:2 bb4:2 | eb5 g5 bb5 g5 c6:2 ab5:2 | g5 bb5 g5 eb5 f5:2 d5:2 | c5 eb5 ab5 g5 f5 d5 bb4 d5 | eb5:2 g5:2 eb5:4',
  B='g5:3 f5 eb5:2 c5:2 | ab5:3 g5 f5:4 | f5:3 eb5 d5:2 bb4:2 | g5:3 f5 eb5:4 | c5:3 d5 eb5:2 ab5:2 | g5:3 eb5 c5:4 | a4:2 c5:2 f5:2 eb5:2 | d5:6 -:2',
  a='Eb/Ab Bb/Eb Cm/F Bb/Eb Eb/Ab Eb/Bb Ab/Bb Eb'.replace('Cm/F', 'Cm/Fm'), b='Cm Fm Bb Eb Ab Cm F7 Bb', i='Eb Ab Bb Eb',
  ox='arp marimba 53-77 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', pz='arp vpizz 62-80 r1 | 2:1 6:2 | 2:2 3:1 6:3', bs='arp gstac 39-56 r1 | 0:0 4:1 | 0:0 3:0 4:1 6:2', gt='hand gut | 0b 2s 3s.5 4f 6s 7s.5', cl='arp glock 79-101 r1.5 | - | 6:3 7:2 | - | 2:1 3:2', hp='arp harp 47-82 r2.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:5 7:4',
  k='kit block 0:.25 3:.2 6:.25 ; cabasa 0:.25 2:.3 4:.25 6:.3', k2='kit cajon 0:.8 3:.35 4:.6 ; slap 2:.45 6:.55 ; cabasa 0:.3 1:.15 2:.3 3:.15 4:.3 5:.15 6:.35 7:.2 ; brake 6:.12', k3='kit cajon 0:.9 3:.5 4:.7 7:.4 ; slap 2:.5 6:.6 ; anvil 4:.12 ; tamb 2:.35 6:.45 ; cabasa 0:.35 1:.2 2:.35 3:.2 4:.35 5:.2 6:.4 7:.25',
  form='''
  i : - / ox k / dyn=.6
  A : clarinet / ox bs k / 
  A : clarinet+pluck / gt bs k / bass
  B : ~cello-1 / gt ox k2 / pad=soft bass=bass:0,4
  A : flute / bs pz cl k2 / bass
  B : fiddle / gt hp k2 / bass=bass:0,4 pad=soft
  A : ostac>gstac-1>kalimba>pluck / ox k / walk orn=0
  A : ~horn-1 / hp / pad=glass dyn=.75
  B : violins / gt ox hp k3 / bass=bass:0,4 pad=low
  A : trumpet-1+clarinet / gt bs pz k3 / bass=bass:0,4 pad=soft
  B+2 : violins+oboe / gt hp ox k3 / bass=bass:0,4 pad=low ans=horn:51-63
  A+2 : violins+flute / gt bs pz cl k3 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : clarinet / ox bs k / dyn=.7''', end='gut', roll=.03)

piece('foundry-11', 'Night Shift Hymnal', 'sung under the breath, so as not to wake the boilers',
  speed=.36, size=8, beat=2, key='F major', hall=(2.3, .9), sway=.05, orn=.05, air=1.,
  A='c5:4 a4:2 f4:2 | bb4:3 c5 d5:4 | c5:4 f5:2 e5:2 | d5:4 c5:4 | bb4:4 d5:2 g5:2 | f5:3 e5 d5:4 | c5:2 a4:2 g4:2 e4:2 | f4:8',
  B='a5:4 g5:2 f5:2 | e5:3 f5 g5:4 | f5:4 d5:2 bb4:2 | c5:8 | d5:4 f5:2 a5:2 | g5:3 f5 e5:4 | d5:2 g5:2 f5:2 b4:2 | c5:8',
  T='f4:4 e4:4 | d4:4 bb3:4 | a3:4 c4:4 | bb3:4 a3:4 | g3:4 bb3:4 | a3:4 d4:4 | f4:4 c4:4 | c4:8',
  a='F Bb F Bb/F Gm Dm C F'.replace('Dm C', 'Dm F/C'), b='F C Bb F Dm C G C', i='F Bb C F',
  og='arp organ 55-70 r5 | 0:0 | 0:1', hp='arp harp 41-79 r5 | 0:0 1:2 2:3 4:4 6:3 | 0:0 2:3 3:4 5:5', dr='arp glock 82-101 r3 | - | 5:2 | - | 3:1', pi='arp pizz 34-53 r2 | 0:0 4:1', an='arp chime 62-74 r6 | 0:0 | - | - | -',
  k='kit slit 0:.2 4:.15 ; anvil 4:.06', k2='kit mallet 0:.4 ; frame 4:.3 6:.2 ; shack 2:.2 6:.25 ; anvil 4:.08',
  form='''
  i : - / og / dyn=.5
  A : ~bassoon / og k / dyn=.75
  A : ~horn / hp pi k / with=T@~bone pad=soft
  B : ~violins / hp pi k2 / pad=low bass
  A : ~clarinet / og dr / pad=glass with=T@~cello dyn=.8
  B : ~cello-1 / hp an / pad=high with=B@~viola-1 swell
  A : ~violins+horn-1 / hp pi k2 / pad=organ bass with=T@~bone
  B+2 : ~trumpet-1+violins / hp an pi k2 / pad=wide bass=bass:0,4 ans=horn:51-63
  A+2 : ~bassoon / og k / dyn=.6'''.replace('with=B@~viola-1', 'ans=clarinet:56-68'), end='harp', roll=.14)

piece('foundry-12', 'Escapement', 'seven teeth, eleven teeth, one long argument about when noon is',
  speed=.17, size=11, beat=2, key='D dorian', cut=2, hall=(1.4, 1.), sway=.01, orn=.05, drift=.005,
  A='d5 a4 d5 f5 e5 d5 c5 a4 g4 a4 c5 | d5:2 f5:2 a5:2 g5:2 e5:3 | f5 c5 f5 a5 g5 f5 e5 c5 b4 c5 e5 | d5:2 b4:2 g4:2 a4:5 | a5 e5 a5 c6 b5 a5 g5 e5 d5 e5 g5 | f5:2 d5:2 a4:2 b4:2 d5:3 | c5 e5 g5 e5 c5 a4 c5 e5 d5 c5 g4 | d5:6 -:5',
  B='a5:4 f5:2 d5:5 | g5:4 e5:2 c5:5 | f5:4 d5:2 b4:5 | e5:6 a4:5 | c5:4 e5:2 a5:5 | b5:4 g5:2 d5:5 | c5:4 a4:2 e5:5 | d5:11',
  a='Dm Dm/C F/C G/Am Am Dm/G C Dm'.replace('C Dm', 'C/Am Dm').replace('C/Am Dm', 'C Dm'), b='Dm C G Am Am G Am Dm', i='Dm C G Dm',
  t7='arp marimba 50-74 r1.5 | 0:0 2:1 4:2 6:3 8:2 9:1', t11='arp vspic 60-79 r1 | 0:0 1:1 2:2 3:1 4:2 5:3 6:0 7:1 8:2 9:1 10:3', bs='arp cspic 40-57 r1 | 0:0 2:0 4:1 6:0 8:1', bl='arp glock 80-101 r1.5 | 6:2 | - | 0:1 8:3 | -', bb='arp gstac 38-55 r1 | 0:0 6:1', hp='arp concert 45-85 r2.5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:4 9:5 10:6',
  k='kit block 0:.3 2:.15 4:.2 6:.3 8:.2', k2='kit frame 0:.7 6:.55 ; tap 2:.3 4:.35 8:.4 10:.2 ; block 0:.25 6:.25 ; cabasa 1:.15 3:.15 5:.2 7:.15 9:.2', k3='kit cajon 0:.9 6:.7 ; slap 4:.45 8:.5 9:.3 ; block 0:.25 2:.2 6:.25 8:.2 ; brake 6:.15 ; shake 0:.3 2:.3 4:.3 6:.35 8:.3 10:.3 ; tamb 4:.3 8:.4',
  form='''
  i : - / t7 k / dyn=.6
  A : clarinet / t7 k / 
  A : ostac+clarinet / t7 bb k / bass=bass:0,6
  B : ~viola / hp bs k2 / pad=soft bass=bass:0,6
  A : xylo-1 / t11 bb k2 / bass=bass:0,6 orn=0
  B : ~horn / hp bl / pad=glass dyn=.8
  A : pluck>gstac>glock-1>kalimba / k / orn=0 bass
  B : ~violins / t7 bs hp k3 / pad=low bass=bass:0,6
  A : violins+flute / t11 t7 bs bl k3 / pad=soft bass=bass:0,6
  B+2 : ~trumpet-1+violins / hp t7 bs k3 / pad=brass bass=bass:0,6 ans=bone:46-58
  A+2 : violins+clarinet / t11 t7 bs bl k3 / pad=low bass=bass:0,6
  A : ostac / t7 k / dyn=.6''', end='marimba', roll=.03)

piece('foundry-13', 'Lunch on the Cooling Slab', 'bread, onion, and a view of the river of iron',
  speed=.25, size=6, beat=3, key='C mixo', lilt=(0, .09, .03), hall=(1.4, .95), orn=.35, sway=.05,
  A='g4:2 c5 e5:2 d5 | c5:2 bb4 g4:3 | a4:2 c5 f5:2 e5 | d5:3 g4:3 | e5:2 g5 e5:2 c5 | d5:2 bb4 f4:3 | g4 bb4 d5 f5 d5 bb4 | c5:6',
  B='e5:3 g5:2 e5 | f5:3 d5:3 | bb4:2 d5 f5:2 bb5 | a5:3 f5:3 | g5:2 e5 c5:2 e5 | d5:2 f5 e5:3 | f5:2 d5 bb4:2 d5 | g4:6',
  a='C Gm F G C Bb Gm C'.replace('F G C', 'F Gm C'), b='C Bb Bb F C G Bb Gm', i='C Bb F C',
  gt='arp gut 43-65 r2.5 | 0:0 1:2 2:3 3:1 4:3 5:2', l='hand lute | 0b 2s.7 3f 5s.7', bx='arp pipes 57-73 r1.5 | 2:1 5:2', kl='arp kalimba 60-80 r3 | 1:2 2:3 4:1 | 0:1 2:2 5:3', hp='arp harp 46-81 r3 | 0:0 1:1 2:2 3:3 4:4 5:3',
  k='kit tap 2:.25 5:.3 ; frame 0:.45', k2='kit frame 0:.7 3:.5 ; tap 2:.35 5:.45 ; shake 0:.25 2:.25 3:.25 5:.3 ; anvil 3:.07', k3='kit frame 0:.8 3:.6 ; tap 2:.4 5:.5 ; tamb 3:.4 5:.25 ; shake 0:.3 1:.15 2:.3 3:.3 4:.15 5:.35',
  form='''
  i : - / gt / dyn=.65
  A : clarinet / gt k / 
  A : tenor+clarinet / gt bx k / bass
  B : fiddle / l gt k2 / bass=bass:0,3 pad=soft
  A : ~horn-1 / gt kl k / bass
  B : ~cello / hp / pad=high dyn=.8
  A : recorder / l kl k2 / bass=bass:0,3
  A : pluck>gstac-1>kalimba>tenor / gt k / walk orn=.1
  B : violins+clarinet-1 / l hp k3 / bass=bass:0,3 pad=low
  A : fiddle+flute-1 / l gt bx k3 / bass=bass:0,3 pad=soft
  B+2 : violins+recorder / l hp kl k3 / bass=bass:0,3 pad=low ans=horn:51-63
  A+2 : pipes+clarinet / gt k2 / bass dyn=.85
  A+2 : tenor / gt / dyn=.65''', end='gut', roll=.05)

piece('foundry-14', 'What the Steam Was For', 'nobody remembers; it still goes up, and it still means it',
  speed=.33, size=9, beat=3, key='G minor', cut=3, hall=(2.5, .9), sway=.05, orn=0., air=1.,
  A='d4:3 g4:3 bb4:3 | a4:6 f4:3 | g4:3 bb4:3 eb5:3 | d5:9 | f5:3 d5:3 bb4:3 | c5:6 g4:3 | a4:3 bb4:3 f#4:3 | g4:9',
  B='g5:6 f5:3 | eb5:3 d5:3 c5:3 | f5:6 eb5:3 | d5:3 c5:3 bb4:3 | eb5:6 g5:3 | f5:3 d5:3 g4:3 | c5:3 eb5:3 a4:3 | d5:9',
  a='Gm Dm/Dm/F Eb Gm Bb Cm D/Gm/D Gm'.replace('Dm/Dm/F', 'F'), b='Gm Cm F Bb Cm Gm Cm/Cm/D Gm', i='Gm Eb F Gm',
  st='arp concert 43-84 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 | 0:0 2:2 4:4 6:5', mb='arp marimba 46-67 r2 | 0:0 3:1 5:2 6:3 | 0:0 2:1 3:2 8:1', ps='arp shiver 55-75 r3 | 6:2 | - | 3:1 | -', gl='arp vibes 62-86 r5 | 0:1 | 6:3 | 3:2 | -', cs='arp cspic 40-57 r1 | 0:0 3:0 5:1 6:0 8:2',
  k='kit shack 0:.2 3:.12 6:.18', k2='kit mallet 0:.45 6:.3 ; shack 0:.3 3:.25 6:.3 ; anvil 6:.07 ; frame 3:.3 5:.2', k3='kit giant 0:.65 6:.4 ; frame 3:.4 5:.3 8:.35 ; shack 0:.35 2:.2 3:.3 5:.2 6:.35 8:.25 ; anvil 3:.08 ; cymbal 0:.03'.replace(' ; cymbal 0:.03', ''),
  form='''
  i : - / gl ps / wind dyn=.5
  A : ~viola / mb k / 
  A : ~clarinet-1+viola / mb st k / pad=soft
  B : ~horn / st mb k2 / pad=low bass
  A : ~low_rec / gl ps / pad=trem dyn=.75
  B : ~violins / st cs k3 / pad=low bass=bass:0,6 ans=bone:46-58 swell
  A+12 : ~trumpet-1+viola-1 / st mb cs k3 / pad=brass bass=bass:0,6
  B : ~cello-0 / st gl / pad=glass dyn=.8
  A : ~clarinet-1 / mb ps k / dyn=.6'''.replace('cello-0', 'cello'), end='concert', roll=.14)

piece('foundry-15', 'Whistle at Six, Whistle at Six', 'nobody has told the whistle that there are two sixes',
  speed=.18, size=8, beat=2, key='G dorian', lilt=(0, .14), hall=(1.4, 1.), orn=.1,
  A='g4:2 bb4 c5 d5:2 d5:2 | f5 d5 c5 bb4 c5:4 | g4:2 bb4 c5 d5:2 f5:2 | g5:6 -:2 | f5:2 d5 bb4 c5:2 d5:2 | bb4 a4 g4 f4 g4:4 | e4 g4 c5 e5 d5 c5 bb4 a4 | g4:6 -:2',
  B='bb4:4 d5:4 | c5:2 d5 c5 a4:4 | g4:4 bb4:4 | a4:8 | bb4:4 f5:4 | e5:2 f5 e5 c5:4 | d5:3 c5 bb4:2 a4:2 | g4:8',
  a='Gm Bb/F Gm Gm Bb Gm C/F Gm', b='Gm F Eb F Bb C Gm/D Gm', i='Gm F C Gm',
  bs='arp cspic 38-54 r1 | 0:0 2:0 3:1 4:0 6:2 7:1', tu='arp tuba 28-43 r1 | 0:0 4:1 6:0', br='stab hstac:53-65 bstac:46-58 | 2:.6 6:.7 | 2:.6 5:.4 6:.7', mb='arp marimba 50-71 r1 | 0:0 1:1 3:2 4:3 6:2 7:1', wh='arp piccolo 74-88 r2 | - | - | - | 4:2 6:2',
  k='kit anvil 2:.13 6:.15 ; rim 0:.4 3:.25 4:.35 7:.25 ; frame 0:.6', k2='kit cajon 0:.7 3:.35 4:.5 ; brake 2:.25 6:.3 ; rim 0:.4 1:.2 2:.3 3:.25 4:.4 5:.2 6:.35 7:.3 ; anvil 6:.12', f='kit rim 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.75 7:.75 ; anvil 0:.14 4:.16 ; cajon 0:.7 4:.7 6:.7',
  form='''
  i : - / bs k wh / dyn=.65
  A : clarinet / bs k / 
  A : bassoon+clarinet-1 / bs tu k / fill=f
  B : ~horn / mb bs k2 / bass=bass:0,4 pad=soft
  A : trumpet-1 / bs br k2 / bass=bass:0,4
  A : fstac>gstac>ostac>hstac / k tu / orn=0
  B : ~viola+cello / mb k / pad=high bass=bass:0,4 dyn=.85
  A : bone / bs br mb k2 / bass=bass:0,4 fill=f
  B+2 : violins+horn-1 / mb bs k2 / bass=bass:0,4 pad=low ans=trumpet:62-74
  A+2 : violins+trumpet-1 / bs br tu mb k2 / bass=bass:0,4 pad=low
  A : clarinet / bs wh k / dyn=.7''', end='marimba', roll=.03)

piece('foundry-16', 'A Bridge, Seen as a Drawing', 'before the iron there was only a line, and before the line somebody who could not swim',
  speed=.3, size=8, beat=2, key='D major', hall=(2.1, .95), sway=.06, orn=0., slow=1.4,
  A='d4:3 f#4 a4:4 | b4:3 a4 e4:4 | g4:3 b4 d5:4 | c#5:8 | e5:3 d5 a4:4 | b4:3 d5 g4:4 | f#4:2 e4:2 g4:2 c#4:2 | d4:8',
  B='f#5:4 e5:4 | d5:3 e5 c#5:4 | b4:4 d5:4 | a4:8 | g5:4 f#5:4 | e5:3 f#5 d5:4 | c#5:2 e5:2 g5:2 e5:2 | f#5:8',
  a='D Em G A D/D G A D', b='D F#m Bm F#m Em/D Em A D', i='D G Bm A',
  pn='arp piano 38-69 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2', mb='arp marimba 50-74 r2 | 0:0 2:1 3:2 5:3 6:2', vs='arp vpizz 62-81 r1 | - | 2:1 4:2 6:3', gl='arp chime 66-78 r6 | 0:1 | - | - | -', cb='arp cspic 38-54 r1 | 0:0 2:0 4:1 6:0',
  k='kit block 0:.12 4:.1', k2='kit frame 0:.5 4:.3 ; brake 4:.12 ; tap 2:.2 6:.25 7:.12 ; shake 0:.2 2:.15 4:.2 6:.15', k3='kit mallet 0:.45 4:.3 ; rim 0:.3 2:.2 3:.2 4:.3 6:.25 7:.2 ; anvil 4:.08 ; tamb 2:.2 6:.3',
  form='''
  i : - / pn / dyn=.55
  A : ~cello-1 / pn / 
  A : ~clarinet / pn gl k / bass
  B : ~viola / pn mb k2 / bass pad=soft
  A : ~horn+cello / mb cb vs k2 / bass pad=low
  B : ~violins / pn mb cb k3 / bass pad=low ans=bassoon:49-61
  A : ~oboe-1 / pn gl / pad=high dyn=.75
  A+2 : ~violins+horn / pn cb vs k3 / bass=bass:0,4 pad=low swell
  B+2 : ~violins+trumpet-1 / pn mb cb k3 / bass=bass:0,4 pad=wide ans=horn:54-66
  A+2 : ~cello-1 / pn / dyn=.7''', end='piano', roll=.15)

piece('foundry-17', 'Cogs in Three, Belt in Two', 'it should not work, and it has not stopped since the king before last',
  speed=.17, size=12, beat=2, key='E minor', cut=2, hall=(1.5, .95), orn=.05,
  A='e4:2 g4:2 b4:2 a4:4 g4:2 | f#4:2 a4:2 d5:2 b4:6 | e4:2 g4:2 b4:2 c5:4 b4:2 | a4:6 f#4:6 | g4:2 b4:2 e5:2 d5:4 b4:2 | c5:2 a4:2 e4:2 g4:6 | f#4:2 g4:2 a4:2 b4:2 a4:2 f#4:2 | e4:12',
  B='b4:6 e5:6 | d5:4 c5:2 b4:6 | a4:6 c5:6 | b4:4 a4:2 f#4:6 | g4:6 b4:6 | e5:4 d5:2 c5:6 | b4:4 a4:2 f#4:4 d#4:2 | e4:12',
  a='Em/Am D/Bm Em/C D Em/G Am/Em D/B Em', b='Em G/Em Am D/Bm Em Am B Em', i='Em D C B',
  c3='arp kalimba 52-74 r1 | 0:0 3:2 6:3 9:2 | 0:1 3:3 6:4 9:2', c2='arp bspic 28-43 r1 | 0:0 4:0 8:1', cg='arp gstac 40-57 r1 | 0:0 2:1 4:2 6:0 8:1 10:2', pz='arp vpizz 59-79 r1 | 1:1 4:2 7:3 10:2 | 2:3 5:2 8:1 11:2', br='stab bone:46-58 horn:53-65 | - | 6:.6 10:.6',
  k='kit block 0:.25 3:.18 6:.22 9:.18 ; rim 0:.35 4:.3 8:.35', k2='kit block 0:.3 3:.2 6:.25 9:.2 ; cajon 0:.7 4:.4 8:.55 ; rim 2:.3 6:.35 10:.35 ; shack 0:.2 6:.18 ; brake 6:.15',
  form='''
  i : - / c3 c2 k / dyn=.6
  A : bassoon / c3 c2 k / 
  A : clarinet-1+pizz / c3 cg k / 
  B : ~cello / c3 pz k2 / bass=bass:0,4,8 pad=high
  A : ~horn / cg c2 k2 / pad=soft
  B : ~oboe-1 / c3 pz k / bass=bass:0,6 dyn=.85
  A : xylo-1>tuba>vpizz>bassoon / k c3 / orn=0
  A : violins-1 / cg c3 br k2 / bass=bass:0,4,8 with=B@~horn
  B+3 : ~violins / c3 pz c2 k2 / bass=bass:0,4,8 pad=low ans=clarinet:55-67
  A+3 : ~trumpet-1+horn / c3 cg pz k2 / bass=bass:0,4,8 pad=low
  A : bassoon / c3 k / dyn=.65''', end='kalimba', roll=.05)

piece('foundry-18', 'The Clerk Counts the Bolts Again', 'four thousand and six; yesterday, four thousand and seven; he does not sleep',
  speed=.203, size=7, beat=2, key='D harm', hall=(1.4, .95), orn=.1,
  A='a4 -:1 a4 bb4 a4 g4 f4 | e4 -:1 e4 g4 f4:3 | d4 f4 a4 d5 c#5 bb4 a4 | g#4 a4 bb4 g4 a4:3 | a4 -:1 a4 bb4 c5 d5 e5 | f5 e5 d5 c#5 d5:3 | bb4 a4 g4 f4 e4 c#4 e4 | d4:4 -:3',
  B='f5:2 d5 f5 a5:3 | g5:2 e5 c5 e5:3 | f5:2 d5 bb4 d5:3 | c#5 d5 e5 c#5 a4:3 | bb4:2 d5 g5 f5:3 | e5:2 c#5 a4 f5:3 | e5 d5 c#5 bb4 a4 g4 c#5 | d5:4 -:3',
  a='Dm A Dm A Dm Dm Gm/A Dm', b='Dm C Bb A Gm A A Dm', i='Dm Gm A Dm',
  bs='arp gstac 38-54 r1 | 0:0 2:1 4:2 6:1 | 0:0 3:1 4:0', mb='arp marimba 50-72 r1 | 1:1 3:2 5:3 | 1:2 3:3 5:1 6:2', ty='arp xylo 74-89 r1 | - | 4:1 5:1 6:2 | - | 4:2 5:2 6:3', pz='arp vpizz 60-79 r1 | 2:1 4:2 | 2:2 5:3',
  k='kit rim 0:.35 2:.2 4:.3 6:.2 ; block 1:.15 3:.15 5:.15', k2='kit cajon 0:.65 4:.5 ; rim 0:.3 1:.15 2:.35 3:.2 4:.3 5:.2 6:.35 ; brake 4:.15 ; anvil 0:.08', f='kit rim 0:.4 1:.4 2:.5 3:.5 4:.6 5:.7 6:.8 ; cajon 0:.7 2:.5 4:.7',
  form='''
  i : - / bs k / dyn=.6
  A : bassoon / bs k / 
  A : clarinet-1+pizz / bs ty k / 
  B : viola / bs mb k2 / bass=bass:0,4 pad=soft fill=f
  A : xylo / k bs / orn=0 bass
  B : ~cello-1 / mb pz k / bass=bass:0,4 pad=high dyn=.85
  A : tuba>piccolo-1>bassoon>vpizz / k ty / orn=.05
  A : trumpet-1 / bs mb k2 / bass=bass:0,4 fill=f
  B : violins / bs mb pz k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : violins+clarinet / bs mb ty k2 / bass=bass:0,4 pad=low
  A : bassoon / bs k / dyn=.65''', end='marimba', roll=.03)

piece('foundry-19', 'Copper Remembers the Mountain', 'when it is beaten thin it sounds of wind and goats',
  speed=.37, size=6, beat=2, key='F# minor', hall=(2.4, .95), sway=.08, orn=.05, slow=1.5, air=1.,
  A='c#5:2 f#5:2 e5:2 | d5:3 c#5 a4:2 | b4:2 c#5:2 e5:2 | c#5:6 | a4:2 d5:2 f#5:2 | e5:3 d5 b4:2 | c#5:2 a4:2 g#4:2 | f#4:6',
  B='a5:4 g#5:2 | f#5:3 e5 c#5:2 | d5:4 f#5:2 | e5:6 | f#5:4 d5:2 | c#5:3 b4 a4:2 | b4:2 d5:2 g#4:2 | c#5:6',
  a='F#m D E F#m D Bm/E/E F#m/F#m/C# F#m', b='F#m A D A Bm F#m Bm/Bm/C# C#', i='F#m D A E',
  vb='arp vibes 54-78 r4 | 0:0 2:2 4:3 | 0:1 3:3', hp='arp concert 42-78 r5 | 0:0 1:1 2:2 3:4 4:5 | 0:0 2:3 4:4', mb='arp marimba 49-69 r2 | 1:1 3:2 5:3 | 2:2 4:1', ch='arp chime 66-79 r6 | - | - | 0:1 | -',
  k='kit anvil 2:.06 | -', k2='kit mallet 0:.35 3:.15 ; anvil 2:.06 5:.05 ; shake 0:.13 2:.1 4:.13',
  form='''
  i : - / vb / dyn=.55
  A : ~horn-1 / vb k / 
  A : ~oboe-1 / vb hp k / bass
  B : ~cello / hp ch k2 / bass pad=high
  A : ~bone+cello / vb mb k / bass pad=soft dyn=.9
  B : ~violins / hp mb k2 / bass pad=low ans=clarinet:54-66
  A : ~horn+viola / vb hp ch k2 / bass pad=wide with=B@~flute swell
  A : ~horn-1 / vb / dyn=.65'''.replace('with=B@~flute ', ''), end='vibes', roll=.16)

piece('foundry-20', 'Overtime Boogie', 'the pay is the same, but the stairs are swinging',
  speed=.17, size=8, beat=2, key='G mixo', lilt=(0, .33), hall=(1.2, 1.), orn=.1,
  A='g4:2 b4 d5 f5:2 d5 b4 | g4 b4 d5 f5 e5 d5 b4:2 | c5:2 e5 g5 bb5:2 g5 e5 | c5 e5 g5 bb5 a5 g5 e5:2 | g5:2 f5 d5 f5:2 d5 b4 | d5:2 b4 g4 f4:2 g4:2 | a4 c5 e5 g5 f#5 e5 d5 c5 | b4:2 g4:2 g4:4',
  B='d5 -:1 d5 -:1 f5 d5 b4 d5 | g5 -:1 f5 -:1 d5:4 | e5 -:1 e5 -:1 g5 e5 c5 e5 | bb5 -:1 g5 -:1 e5:4 | d5 -:1 f5 -:1 g5 f5 d5 b4 | g4 b4 d5 f5 d5:4 | f#5 e5 d5 c5 a4 c5 d5 f#5 | g5:2 -:2 g4:4',
  a='G7 G7 C7 C7 G7 G7 Am/D7 G7', b='G7 G7 C7 C7 G7 G7 D7 G7'.replace('G7 G7 D7 G7', 'G7 G7 D7 G'), i='G7 C7 G7 D7',
  wk='arp tuba 29-48 r1.5 | 0:0 2:1 4:2 6:1', cp='stab hstac:53-65 bstac:47-59 | 1:.5 4:.6 | 1:.5 3:.4 6:.6', gt='hand gut | 0b 2s 4f 6s', mb='arp marimba 55-77 r1 | 1:1 2:2 5:3 7:2',
  k='kit rim 0:.25 2:.4 3:.2 4:.25 6:.4 7:.2 ; frame 0:.4 4:.4', k2='kit cajon 0:.65 3:.3 4:.55 7:.25 ; rim 2:.45 6:.5 ; shake 0:.25 1:.15 2:.25 3:.15 4:.25 5:.15 6:.25 7:.18 ; brake 2:.15 6:.18 ; anvil 6:.08', f='kit rim 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.8 7:.7 ; cajon 0:.7 4:.7',
  form='''
  i : - / wk k / dyn=.65
  A : clarinet / wk gt k / 
  A : trumpet-1 / wk gt cp k2 / fill=f
  B : ~horn / gt mb k2 / walk
  A : bassoon / wk mb k / 
  B : fiddle / gt cp k2 / walk fill=f
  A : bone / wk cp gt k2 / 
  B : piccolo-1+pizz / gt mb k / walk dyn=.9
  A : xylo-1 / wk k / orn=0 fill=f
  A+5 : clarinet+trumpet-1 / gt cp k2 / walk
  B+5 : violins+trumpet-1 / gt mb cp k2 / walk ans=bone:47-59 fill=f
  A : clarinet+bone-1 / wk gt cp k2 / '''.replace("  A : clarinet+bone-1", "  A : clarinet+horn-1"), end='marimba', roll=.02)

piece('foundry-21', 'The Bellows Take a Breath', 'in through the leather, out through the fire',
  speed=.29, size=6, beat=2, key='B dorian', hall=(2.2, .9), sway=.05, orn=.05, slow=1.4,
  A='b4:4 d5:2 | f#5:3 e5 d5:2 | c#5:4 a4:2 | b4:6 | d5:4 f#5:2 | a5:3 g#5 f#5:2 | e5:2 c#5:2 a4:2 | b4:6',
  B='f#5:3 g#5 a5:2 | b5:4 f#5:2 | e5:3 f#5 g#5:2 | a5:4 e5:2 | d5:3 e5 f#5:2 | g#5:4 e5:2 | c#5:2 d5:2 e5:2 | f#5:6',
  a='Bm Bm A Bm Bm D A Bm', b='Bm Bm E A Bm E A F#m', i='Bm A E Bm',
  lo='arp cello 35-52 r3 | 0:0 4:1 | 0:0 3:1', vb='arp vibes 59-81 r4 | 0:0 2:2 4:3 | 1:1 3:2 5:4', hp='arp concert 35-66 r4 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 4:4 5:3', br='arp hstac 47-64 r1 | - | - | 4:1 5:2 | -',
  k='kit shack 0:.12 3:.09 | anvil 4:.1', k2='kit mallet 0:.4 3:.25 ; anvil 2:.12 5:.1 ; shack 1:.1 4:.12 ; frame 0:.3 4:.25',
  form='''
  i : - / lo k / dyn=.55
  A : ~bone / lo k / 
  A : ~clarinet / lo vb k / 
  B : ~horn / hp br k2 / bass pad=soft
  A : ~viola / hp vb k / bass
  B : ~cello / lo vb k / bass pad=high dyn=.9
  A : ~trumpet-1 / hp br k2 / bass pad=low
  A+3 : ~violins / hp lo vb k2 / bass pad=soft
  B+3 : ~violins+horn / hp br k2 / bass pad=low swell ans=bone:47-59
  A : ~bone+clarinet / lo vb k / dyn=.75''', end='concert', roll=.12)

piece('foundry-22', 'A Kettle among Cauldrons', 'the smallest of them, and the only one that sings',
  speed=.175, size=8, beat=2, key='F major', lilt=(0, .13), hall=(1.3, 1.), orn=.2,
  A='f5 c5 a4 c5 f5:2 g5:2 | a5 g5 f5 d5 c5:4 | bb4 d5 f5 d5 g5:2 f5:2 | e5 d5 c5 b4 c5:4 | f5 c5 a4 c5 f5:2 a5:2 | bb5 a5 g5 f5 g5:4 | a5 f5 d5 f5 e5 c5 bb4 g4 | f4:4 -:4',
  B='d5:2 f5 a5 d6:2 a5:2 | g5 a5 g5 e5 c5:4 | bb4:2 d5 g5 bb5:2 g5:2 | f5 g5 f5 d5 a4:4 | d5:2 e5 f5 g5:2 a5:2 | bb5 g5 e5 g5 c5:4 | a5 g5 f5 e5 d5 g5 b4 d5 | c5:4 e5:4',
  a='F F/Am Bb C F Gm/C Dm/C F', b='Dm C Gm Dm Dm C F/G C', i='F Dm Gm C',
  tk='arp xylo 72-89 r1 | 2:1 6:2 | 2:2 5:3 6:1', bs='arp bstac 36-52 r1 | 0:0 4:1 | 0:0 4:1 6:2', gs='arp gstac 53-70 r1 | 0:0 1:1 2:2 4:1 5:2 6:3 | 0:2 2:1 3:0 4:1 6:2 7:3', cl='arp clarinet 57-74 r1 | - | 4:1 5:2 6:3 7:2', l='hand gut | 0b 2s 4f 6s',
  k='kit tap 0:.35 3:.2 4:.3 6:.2 ; anvil 2:.09 6:.12', k2='kit cajon 0:.6 3:.3 4:.45 ; rim 2:.35 6:.4 7:.15 ; anvil 2:.1 5:.08 6:.13 ; shake 0:.2 1:.12 2:.18 3:.12 4:.2 5:.12 6:.18 7:.15', f='kit rim 0:.3 1:.3 2:.4 3:.4 4:.5 5:.5 6:.6 7:.7 ; brake 4:.12 6:.15',
  form='''
  i : - / bs k / dyn=.65
  A : piccolo-1 / bs k / 
  A : ocarina+pluck / bs gs k / 
  B : fiddle / l tk k2 / walk fill=f
  A : clarinet / l bs k / bass=bass:0,4
  B : trumpet-1 / l gs k2 / bass=bass:0,4 pad=soft
  A : bone-1>xylo>pizz>bassoon / k bs / orn=.05
  B : recorder+clarinet-1 / l tk k2 / walk fill=f
  A+2 : fiddle+piccolo-1 / l bs cl k2 / bass=bass:0,4
  B+2 : violins+recorder / l gs tk k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A+2 : fiddle+clarinet+pluck / l bs gs k2 / bass=bass:0,4
  A : piccolo-1 / bs k / dyn=.7''', end='gut', roll=.03)

piece('foundry-23', 'Union Meeting of the Hammers', 'the vote was eleven clangs to one',
  speed=.18, size=10, beat=2, key='G minor', hall=(1.5, .95), orn=.1,
  A='g4:3 a4 bb4:2 d5:2 c5:2 | bb4:3 a4 g4:2 f4:4 | g4:3 a4 bb4:2 d5:2 f5:2 | g5:6 -:4 | eb5:3 f5 g5:2 eb5:2 c5:2 | d5:3 c5 bb4:2 g4:4 | a4:2 c5:2 f5:2 eb5:2 c5:2 | d5:6 -:4',
  B='d5:4 g5:2 bb5:4 | a5:4 f5:2 c5:4 | eb5:4 g5:2 bb5:4 | f5:6 d5:4 | c5:4 eb5:2 g5:4 | f5:4 d5:2 bb4:4 | c5:2 a4:2 f#4:2 a4:2 c5:2 | g4:10',
  a='Gm Gm/F Gm Gm Cm Gm F D', b='Gm F Eb Bb Cm Bb D Gm', i='Gm Eb F D',
  st='arp gstac 43-60 r1 | 0:0 3:1 4:0 6:2 8:1', bo='arp bone 38-53 r1 | 0:0 6:0 | 0:0 4:1 8:0', vs='arp vspic 62-79 r1 | 2:1 3:2 6:3 7:2 9:1 | 1:1 3:2 5:3 6:2 8:1', hp='arp concert 43-74 r3 | 0:0 1:1 2:2 4:3 6:4 8:3', hs='stab hstac:55-67 bstac:48-60 | - | 8:.7 9:.5',
  k='kit anvil 0:.16 6:.1 ; giant 0:.4 4:.25 6:.3', k2='kit giant 0:.65 4:.35 6:.5 ; anvil 0:.18 3:.1 6:.15 8:.1 ; brake 4:.1 9:.1 ; rim 2:.3 5:.2 8:.35 9:.2', f='kit rim 0:.4 1:.3 2:.4 3:.4 4:.5 5:.5 6:.6 7:.6 8:.7 9:.8 ; giant 0:.7 6:.7',
  form='''
  i : - / st k / dyn=.65
  A : bassoon / st k / 
  A : horn+bassoon / st bo k / 
  B : ~clarinet / hp vs k / bass=bass:0,6 fill=f
  A : fiddle / st hs k2 / bass=bass:0,6
  B : ~viola+cello-1 / hp st k / bass=bass:0,6 pad=soft
  A : tuba>xylo>bone>gstac / k bo / orn=0 fill=f
  B+2 : ~violins+trumpet-1 / hp vs k2 / bass=bass:0,6 pad=low
  A+2 : violins+horn / st bo hs k2 / bass=bass:0,6 pad=low
  A : bassoon / st k / dyn=.7''', end='concert', roll=.05)

piece('foundry-24', 'Molten, Poured, Forgiven', 'whatever it was before, it is a bell now',
  speed=.33, size=8, beat=2, key='D major', hall=(2.7, .9), sway=.06, orn=.05, slow=1.5, air=1.,
  A='f#4:3 a4 d5:4 | c#5:2 b4:2 a4:4 | b4:3 d5 g5:4 | f#5:8 | e5:3 f#5 g5:4 | f#5:2 d5:2 b4:4 | a4:2 b4:2 e5:2 c#5:2 | d5:8',
  B='a5:4 f#5:4 | g5:3 f#5 d5:4 | e5:4 b4:4 | c#5:8 | b4:4 d5:4 | f#5:3 e5 a4:4 | b4:2 d5:2 g5:2 e5:2 | a5:8',
  a='D A G D Em Bm A D', b='D G Em A Bm D G A', i='D G Em A',
  hp='arp concert 38-74 r5 | 0:0 1:1 2:2 3:3 4:4 6:5 | 0:0 2:2 3:3 4:4 7:3', bl='arp chime 62-78 r8 | 0:1 | - | - | -', vb='arp vibes 57-78 r5 | - | 2:1 5:2 | 3:2 | 1:3 4:1', br='arp horn 45-62 r6 | 0:0 | 0:1',
  k='kit mallet 0:.2 | -', k2='kit mallet 0:.35 4:.2 ; glint 6:.07 ; shack 2:.07',
  form='''
  i : - / hp bl / dyn=.5
  A : ~cello / hp k / 
  A : ~horn / hp vb k / bass
  B : ~clarinet / hp bl k / bass pad=soft
  A : ~viola / hp vb / bass pad=organ dyn=.9
  B : ~trumpet-1 / hp br k2 / bass pad=low
  A : ~violins+cello / hp bl vb k2 / bass pad=wide swell
  A : ~horn / hp bl / dyn=.6''', end='concert', roll=.17)

piece('foundry-25', 'Quality Control Has a Little Mallet', 'tink means good; tonk means again',
  speed=.195, size=9, beat=2, key='C major', hall=(1.2, 1.), orn=.15,
  A='c5:2 e5:2 g5:2 e5 f5 d5 | e5:2 c5:2 a4:2 b4:3 | c5:2 e5:2 a5:2 g5 f5 e5 | d5:4 g4:2 -:3 | e5:2 g5:2 c6:2 b5 a5 g5 | a5:2 f5:2 d5:2 f5:3 | e5:2 d5:2 b4:2 g4 a4 b4 | c5:6 -:3',
  B='a4:2 c5:2 e5:2 a5:3 | g5:2 f5:2 e5:2 d5:3 | f5:2 d5:2 a4:2 d5:3 | e5:2 g#5:2 b5:2 e5:3 | a5:2 g5:2 e5:2 c5:3 | f5:2 e5:2 d5:2 a4:3 | b4:2 d5:2 f#5:2 a5 f#5 d5 | g5:6 -:3',
  a='C Am/Am/G C/F/C G C Dm G C', b='Am G Dm E Am F D G', i='C Am Dm G',
  xy='arp xylo 72-91 r1 | 0:1 2:3 6:2 7:1 8:0 | 4:2 6:3', mb='arp marimba 53-74 r1 | 0:0 2:1 4:2 6:3 7:2 8:1 | 0:0 2:2 4:1 6:2 7:3', gs='arp gstac 41-57 r1 | 0:0 4:1 6:2', cl='arp clarinet 55-72 r1 | - | 6:1 7:2 8:3', pz='arp vpizz 60-79 r1 | 2:1 4:2 | 2:2 4:3 8:1',
  k='kit triangle 0:.09 ; block 2:.2 4:.25 6:.15 8:.12', k2='kit cajon 0:.6 4:.35 6:.4 ; rim 2:.3 6:.3 8:.25 ; anvil 4:.1 ; block 1:.12 3:.15 7:.18 ; shake 0:.17 2:.17 4:.17 6:.2 7:.12 8:.16',
  form='''
  i : - / gs k / dyn=.65
  A : xylo / gs k / 
  A : bassoon / gs mb k / 
  B : ~clarinet / mb pz k2 / bass=bass:0,4
  A : pluck+glock-1 / gs cl k / bass=bass:0,4
  B : ~horn / mb gs k2 / bass=bass:0,4 pad=soft
  A : tuba>xylo>pizz>piccolo-1 / k gs / orn=0
  B : ~viola+cello-1 / mb pz k / bass=bass:0,4 pad=high dyn=.9
  A : clarinet+recorder / gs mb xy k2 / bass=bass:0,4
  B+2 : ~violins+trumpet-1 / mb gs pz k2 / bass=bass:0,4 pad=low
  A+2 : violins+clarinet / gs mb cl k2 / bass=bass:0,4 pad=soft
  A : xylo / gs k / dyn=.7''', end='marimba', roll=.04)

piece('foundry-26', 'Night Shift at the Great Hammer', 'three, three, two, two; who loses count loses a boot',
  film=True, speed=.17, size=10, beat=2, key='F# minor', hall=(2.4, .85), orn=0, sway=.01, slow=1.4, air=2.,
  A='f#4:3 f#4:3 a4:2 b4:2 | a4:6 f#4:4 | e4:3 e4:3 f#4:2 a4:2 | f#4:10 | f#4:3 a4:3 c#5:2 b4:2 | a4:6 b4:4 | a4:3 g#4:3 f#4:2 e4:2 | f#4:10',
  C='c#5 c#5 f#4 c#5 b4 a4 b4:2 a4:2 | b4 b4 e4 b4 a4 g#4 a4:2 f#4:2 | a4 a4 d4 a4 f#4 e4 f#4:2 a4:2 | c#5 b4 a4 b4 a4 g#4 f#4:4',
  E='c#5:10 | a4:6 f#4:4 | b4:6 a4:4 | c#5:10 | f#5:10 | d5:6 f#5:4 | e5:10 | f#5:10',
  i='F#5 F#5 D F#5', a='F#m F#m/D E/F#m F#m F#m D/Bm A/E F#m', c='F#m E D F#m', z='F#m D F#5 F#5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 8:1 | 0:0 3:0 6:1 8:0', eng='arp cspic 42-61 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1 8:0 9:1', tick='arp aspic 57-73 r1 | 0:1 3:2 6:3 8:2 | 1:1 2:2 4:1 5:2 7:3 9:2',
  far='kit sub 0:.35 ; anvil 6:.3 8:.2 | sub 0:.35 3:.2 ; anvil 6:.3', k='kit war 0:1 3:.8 6:.7 8:.6 ; anvil 6:.35 ; clack 1:.25 2:.3 4:.25 5:.3 7:.4 9:.4 | war 0:1 3:.8 6:.7 ; anvil 6:.35 8:.25 ; tenors 8:.5 9:.6 ; clack 2:.3 5:.3 7:.4',
  k2='kit war 0:1 3:.9 6:.8 8:.8 ; sub 0:.6 ; tenors 1:.4 2:.5 4:.4 5:.5 7:.6 9:.6 ; brake 6:.5 ; anvil 6:.4 ; clack 0:.4 3:.4 6:.5 8:.5 | war 0:1 3:.9 5:.5 6:.8 8:.8 ; sub 0:.6 ; tenors 1:.4 2:.5 7:.6 9:.7 ; brake 6:.5 8:.4 ; anvil 6:.4 8:.3 ; clack 0:.4 3:.4 6:.5 8:.5',
  solo='kit war 0:1 3:.8 6:.9 8:.7 ; tenors 1:.4 2:.6 4:.4 5:.6 7:.6 9:.7 | tenors 0:.8 1:.4 2:.5 3:.8 4:.4 5:.5 6:.8 7:.5 8:.8 9:.6 ; anvil 6:.35 | war 0:1 1:.5 3:1 4:.5 6:1 8:1 ; brake 6:.5 8:.5 | war 0:1 3:.9 6:.9 7:.8 8:1 9:1 ; tenors 1:.5 2:.6 4:.7 5:.8 ; sub 0:.6',
  f='kit war 0:1 3:.9 6:1 7:.8 8:1 9:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.7 5:.8 6:.8 7:.9 8:1 9:1 ; brake 8:.5',
  form='''
  i : - / far / drone=ground:f#2 dyn=.45>.7
  i : - / far bas / drone=ground:f#2 dyn=.7>.9 fill=f
  A : ~men-1 / k bas / dyn=.85>.95
  C : clarinet+bassoon-1 / k bas / bass=bass:0,6 dyn=.9
  C : clarinet+bassoon-1 / k bas tick / bass=bass:0,6 dyn=.95>1 fill=f
  A : ~men-1+~cello-1 / k2 bas eng / with=E@~women dyn=1>1.1 fill=f rit=.25 hold=2
  A : ~clarinet-1>~low_rec / far / pad=hum tempo=.7 dyn=.45>.6
  i : - / solo / dyn=.7>1.1 swell=thunder
  C : clarinet+cspic-1 / k2 bas tick / bass=bass:0,6 dyn=1>1.05
  C : violins+clarinet / k2 bas tick / bass=bass:0,6 pad=low dyn=1.1>1.15 fill=f
  A+2 : ~men-1+~cello-1 / k2 bas eng tick / with=E@~women+~violins pad=low dyn=1.2>1.35 fill=f rit=.4
  z+2 : - / far / drone=ground:g#2 dyn=.6>.35''', end='anvil: war: sub: ground:g#2 men:g#3,d#4 cello:g#2', roll=.02)

piece('foundry-27', 'Haul, Said the Chain', 'one voice asks, forty answer; the bell for the end of the shift rang an hour ago and nobody has let go',
  film=True, speed=.142, size=12, beat=3, key='G dorian', hall=(2.4, .85), orn=.1, sway=.02, slow=1.4, air=2.,
  A='g4:3 bb4:2 c5 d5:6 | c5:3 bb4:2 g4 f4:6 | g4:3 bb4:2 c5 d5:3 f5:3 | d5:2 c5 bb4:3 g4:6',
  C='d5:6 f5:3 c5:3 | bb4:6 g4:6 | c5:6 a4:6 | g4:12 | f5:6 d5:6 | c5:6 a4:6 | bb4:6 a4:3 f4:3 | g4:12',
  E='bb4:12 | g4:6 d4:6 | a4:6 f4:6 | bb4:12 | d5:6 bb4:6 | a4:6 c5:6 | g4:6 f4:6 | bb4:12',
  i='G5 G5 F G5', a='Gm F Gm/Bb Gm', c='Gm/F Gm F Gm Bb F Eb/F Gm', z='Gm F G5 G5',
  bas='arp bass 31-48 r3 | 0:0 5:0 6:1 11:1 | 0:0 3:0 6:1 9:0', bs='arp bspic 28-43 r1 | 0:0 3:0 5:0 6:0 9:0 11:1', cn='arp cspic 43-62 r1 | 0:0 2:1 3:0 5:1 6:2 8:1 9:0 11:1', rd='stab clarinet:55-67 bassoon:43-55 | 3:.7 9:.8 | 3:.7 8:.5 9:.8',
  far='kit clack 3:.35 9:.4 ; anvil 9:.12 | clack 3:.35 9:.4 11:.2', k='kit war 0:.9 6:.6 ; clack 3:.45 9:.55 ; tap 2:.25 5:.3 8:.25 11:.3 ; anvil 9:.2 | war 0:.9 5:.45 6:.6 ; clack 3:.45 9:.55 ; tap 2:.25 8:.25 11:.35 ; anvil 9:.2',
  k2='kit war 0:1 5:.5 6:.8 11:.5 ; sub 0:.6 ; tenors 2:.4 3:.5 8:.4 9:.6 ; clack 3:.5 9:.6 ; clap 3:.4 9:.5 ; anvil 9:.3 | war 0:1 3:.5 6:.8 9:.6 ; sub 0:.6 ; tenors 2:.4 5:.6 8:.5 11:.7 ; clack 3:.5 9:.6 ; clap 3:.4 9:.5 ; anvil 9:.3 ; brake 6:.3',
  f='kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 2:.5 3:.7 5:.6 6:.8 7:.7 8:.8 9:1 10:.9 11:1 ; brake 6:.5',
  form='''
  i : - / far / drone=ground:g1 dyn=.5>.6
  A : ~men-1 / far / dyn=.7
  A : ~men-1 / k bas / dyn=.8>.9 fill=f
  C : ~men-1+~women / k bas rd / bass dyn=.95>1.05 fill=f
  A : clarinet+fiddle / k bas cn / dyn=.95
  A : clarinet+fiddle / k2 bas cn rd / dyn=1>1.05 fill=f
  C : ~women+~men-1 / k2 bs cn rd / pad=low with=E@~viola dyn=1.1>1.2 fill=f rit=.25 hold=6
  A : ~cello-1 / far / pad=hum tempo=.75 dyn=.5>.55
  A : ~maids / far bas / pad=soft tempo=.75 dyn=.55>.7
  i : - / k bs cn / dyn=.7>1 fill=f swell=thunder
  C : ~women+~men-1+~violins / k2 bs cn rd / pad=low with=E@~viola dyn=1.15>1.25 fill=f
  C+2 : ~women+~men-1+~violins / k2 bs cn rd / bass=tuba:0,6 pad=low with=E@~viola dyn=1.25>1.4 fill=f rit=.4
  z+2 : - / far / drone=ground:a1 dyn=.6>.35''', end='anvil: war: sub: ground:a1 men:a3,e4 women:a4,c#5 cello:a2', roll=.02)

piece('foundry-28', 'The Night Shift Does Not Clock Out', 'their names are still on the board and the hammers still fall in time; the day crew leaves them the good tongs',
  film=True, speed=.17, size=7, beat=7, key='C minor', hall=(2.2, .85), orn=0, sway=.01, slow=1.4, air=2.,
  A='c4:3 eb4:2 g4:2 | f4:3 eb4:2 d4:2 | eb4:3 g4:2 bb4:2 | g4:7 | c5:3 bb4:2 g4:2 | ab4:3 g4:2 f4:2 | eb4:3 d4:2 bb3:2 | c4:7',
  B='g4:5 ab4:2 | bb4:7 | ab4:5 g4:2 | f4:7 | eb5:5 d5:2 | c5:7 | bb4:3 ab4:2 bb4:2 | g4:7',
  C='c4 c4 eb4 c4 g4 c4 f4 | eb4 d4 eb4 c4:2 -:2 | c4 c4 eb4 g4 bb4 g4 c5 | bb4 g4 f4 g4:2 -:2 | c5 bb4 g4 f4 eb4 f4 g4 | ab4 g4 f4 eb4 d4 eb4 f4 | g4 f4 eb4 d4 c4 d4 bb3 | c4:5 -:2',
  E='eb4:7 | g4:7 | c4:7 | d4:7 | g4:7 | ab4:7 | f4:7 | eb4:7',
  i='C5 C5 Ab G', a='Cm Bb Eb Eb/G Ab Fm Bb C5', b='Cm Gm Fm Bb Cm Ab Bb Cm', c='Cm Cm Cm Gm Cm Fm Gm Cm', z='Cm Ab C5 C5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 5:0 | 0:0 3:0 5:1 6:0', mill='arp cspic 40-58 r1 | 0:0 1:0 2:1 3:0 4:1 5:2 6:1', mid='arp aspic 55-72 r1 | 0:0 1:2 2:1 3:3 4:1 5:2 6:0', cog='arp marimba 52-71 r2 | 0:0 2:1 3:2 5:3 | 0:0 1:1 3:2 4:1 5:3 6:2',
  far='kit anvil 0:.22 ; slit 3:.2 5:.18 | slit 0:.2 3:.2 5:.2 ; anvil 5:.14', k='kit war 0:.9 3:.55 5:.6 ; anvil 3:.25 ; clack 1:.25 2:.3 4:.3 6:.35 | war 0:.9 3:.55 ; tenors 5:.45 6:.5 ; anvil 3:.25 5:.2 ; clack 1:.25 2:.3 4:.3',
  k2='kit war 0:1 3:.75 5:.8 ; sub 0:.7 ; tenors 1:.4 2:.5 4:.5 6:.6 ; anvil 0:.25 3:.3 5:.25 ; clap 3:.4 5:.45 | war 0:1 2:.5 3:.75 5:.9 ; sub 0:.7 ; tenors 1:.4 4:.55 6:.7 ; anvil 3:.3 5:.3 ; brake 0:.25 ; clap 3:.4 5:.45',
  solo='kit anvil 0:.4 3:.35 5:.35 ; war 0:.8 ; clack 1:.4 2:.4 4:.45 6:.5 | war 0:.9 3:.7 5:.8 ; tenors 1:.5 2:.5 4:.6 6:.7 ; anvil 5:.35 | brake 0:.35 2:.3 3:.4 5:.4 ; tenors 0:.7 3:.7 5:.8 6:.6 ; sub 0:.7 | war 0:1 2:.7 3:1 5:1 6:.8 ; tenors 1:.7 4:.8 ; anvil 0:.3 3:.35 5:.4',
  f='kit war 0:1 3:.9 5:1 ; tenors 0:.6 1:.6 2:.7 3:.8 4:.8 5:.9 6:1 ; brake 3:.3 5:.35 ; sub 0:.7',
  form='''
  i : - / far / drone=ground:c2 dyn=.45>.6
  A : ~cello-1 / far cog / drone=ground:c2 dyn=.65>.75
  A : ~cello-1+~viola-1 / k bas cog / dyn=.8>.95 fill=f
  C : cspic-1+aspic / k bas / dyn=.9>1
  B : ~men-1 / k2 bas mill / pad=low dyn=1>1.1 fill=f swell=scrape
  B : ~women+~violins-1 / k2 bas mill / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f rit=.3 hold=4
  A : ~warm / far / pad=hum tempo=.72 dyn=.45>.55
  i : - / solo / dyn=.65>1.15 swell=thunder
  C : cspic-1+aspic+vspic / k2 bas / dyn=1.05>1.15 fill=f
  A : ~men-1+~cello-1 / k2 bas mill mid / pad=low with=B@~women dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas mill mid / pad=low+choir with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f rit=.45 hold=3
  z+2 : - / far cog / drone=ground:d2 dyn=.55>.3 tempo=.85''', end='anvil: war: sub: ground:d2 men:d3,a3 women:f4,a4 cello:d2', roll=.02)

piece('foundry-29', 'Song for the Long Pour', 'one voice at the ladle, thirty at the ropes; nobody wrote it down, because everybody who needs it has their hands full',
  film=True, speed=.23, size=8, beat=2, key='D dorian', lilt=(0, .08), hall=(2.8, .95), orn=0, sway=.03, slow=1.7, air=1.5,
  A='d4:3 f4 g4:2 a4:2 | c5:3 a4 g4:4 | a4:3 g4 f4:2 g4:2 | d4:6 -:2 | d4:3 f4 g4:2 a4:2 | c5:3 d5 c5:2 a4:2 | g4:2 a4:2 f4:2 e4:2 | d4:6 -:2',
  B='-:4 a4 a4 g4:2 | -:4 c5 b4 g4:2 | -:4 a4 a4 g4:2 | -:4 f4 e4 d4:2 | -:4 a4 a4 c5:2 | -:4 d5 c5 a4:2 | -:4 g4 a4 f4:2 | -:4 e4 e4 d4:2',
  C='f5:6 e5:2 | d5:4 c5:4 | b4:4 d5:4 | a4:8 | f5:6 g5:2 | e5:4 c5:4 | d5:4 b4:4 | a4:8',
  E='a4:8 | f4:4 g4:4 | g4:8 | e4:8 | a4:8 | g4:8 | g4:8 | f4:4 e4:4',
  i='D5 D5 C D5', a='Dm F/C F/G Dm Dm F/C G/Am Dm', c='F Dm/C G Am F C G F/Am', z='Dm G D5 D5',
  bas='arp bass 28-45 r4 | 0:0 4:1 | 0:0 3:0 4:1', sp='arp bspic 28-43 r1 | 0:0 2:0 4:1 6:0', low='arp cspic 40-58 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', cog='arp marimba 50-69 r2 | 0:0 3:1 6:2 | 0:0 3:2 5:1 6:3', hp='arp concert 41-77 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3',
  far='kit sub 0:.5 ; anvil 4:.16 | sub 0:.5 ; slit 6:.2', k='kit war 0:.8 ; clap 2:.35 6:.4 ; anvil 4:.22 ; clack 3:.25 7:.25 | war 0:.8 3:.4 ; clap 2:.35 6:.4 ; anvil 4:.22 ; clack 7:.3',
  k2='kit war 0:1 4:.8 ; sub 0:.75 ; tenors 3:.45 5:.4 7:.55 ; clap 2:.45 6:.5 ; anvil 4:.28 | war 0:1 3:.5 4:.8 ; sub 0:.75 ; tenors 5:.45 6:.5 7:.6 ; clap 2:.45 6:.5 ; anvil 4:.28 ; clack 1:.3 3:.3', f='kit war 0:1 2:.6 4:.9 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.85 6:.9 7:1 ; brake 4:.3 6:.35 ; sub 0:.7',
  form='''
  i : - / far / drone=ground:d2 dyn=.4>.55
  A : ~men-1 / far / drone=ground:d2 dyn=.6>.75
  A : ~men-1 / k / drone=ground:d2 with=B@chant-1 dyn=.75>.9 fill=f
  A : ~cello-1 / k bas cog / with=B@chant-1 dyn=.9>1 fill=f
  C : ~women / k bas cog / pad=low with=E@~men-1 dyn=.95>1.1 fill=f rit=.35 hold=4
  A : ~maids / cog far / pad=hum tempo=.85 dyn=.5>.65
  A : ~men-1+~cello-1 / k2 sp low / with=B@shout+chant-1 dyn=1.05>1.15 fill=f tempo=1.08 swell=thunder
  C : ~women+~violins / k2 sp low hp / pad=low with=E@~men-1+~cello-1 dyn=1.15>1.25 fill=f tempo=1.08
  A+2 : ~men-1+~violins+~cello-1 / k2 sp low / pad=low+choir with=B@shout+chant-1 dyn=1.25>1.4 fill=f tempo=1.1 rit=.5 hold=5
  A : ~monks-1 / far / drone=ground:d2 dyn=.5>.35 tempo=.85 rit=.4''', end='anvil: sub: ground:d2 monks:d3,a3 maids:f4', roll=.1)
