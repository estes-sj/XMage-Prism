"""The desert: plucked strings, hand drums, reeds and a long low pipe; scales with a step that leans."""
from studio import piece

piece('desert-4', 'The Salt Merchant Dances', 'nine quick steps on a carpet, a deal is made with the feet, everybody has been cheated a little',
  speed=.172, size=9, beat=2, key='E hijaz', cut=3, lilt=(0, .04), hall=(1.2, .9), orn=.5, stage=dict(oboe=(.12, 1.2, .4)),
  A='e4:2 f4:2 g#4:2 a4 g#4 f4 | g#4:2 a4:2 b4:2 b4:3 | c5:2 b4:2 a4:2 g#4 a4 b4 | a4:2 g#4:2 f4:2 e4:3 | e4:2 g#4:2 b4:2 c5 b4 a4 | b4:2 d5:2 c5:2 a4:3 | g#4:2 a4:2 f4:2 g#4 f4 e4 | e4:6 -:3',
  B='b4:2 e5:2 e5:2 d5 c5 b4 | c5:2 d5:2 c5:2 a4:3 | a4:2 d5:2 d5:2 c5 b4 a4 | b4:2 c5:2 b4:2 g#4:3 | g#4:2 b4:2 e5:2 f5 e5 d5 | d5:2 c5:2 a4:2 f4:3 | f4:2 a4:2 c5:2 b4 a4 g#4 | e4:6 -:3',
  a='E E Am E E Am E E', b='E F Dm E E F F E', i='E E F E',
  oud='arp gut 40-64 r2 | 0:0 2:2 4:1 6:3 7:2 8:1 | 0:0 2:3 4:2 6:0 8:2', zit='arp zither 52-76 r2 | 1:2 3:3 5:2 7:4 8:3 | 0:1 1:2 3:4 5:3 6:2', st='hand lute | 0b 2s 4s.8 6b 7s.6 8s.8',
  k='kit tumba 0:1 6:.7 ; conga 2:.6 4:.8 ; quinto 7:.5 8:.6 | tumba 0:1 6:.8 ; conga 2:.6 4:.7 8:.5 ; quinto 3:.3 5:.35', k2='kit frame 0:1 6:.6 ; tumba 0:.8 6:.8 ; conga 2:.6 4:.8 ; quinto 7:.5 8:.6 ; tamb 2:.5 4:.7 8:.8 ; cabasa 0:.4 1:.3 2:.4 3:.3 4:.5 5:.3 6:.4 7:.4 8:.5 ; clap 4:.5', f='kit tumba 0:.9 2:.6 4:.8 6:.9 ; quinto 1:.5 3:.6 5:.7 7:.8 8:.9',
  form='''
  i : - / oud / drone=drone:d2 dyn=.6
  i : - / oud zit k / drone=drone:d2 dyn=.75
  A : oboe / oud k / bass=bass:0,6
  A : oboe+recorder / oud zit k2 / bass=bass:0,6 fill=f
  B : fiddle / st zit k2 / bass=bass:0,6 pad=soft
  B : fiddle+oboe / st oud k2 / bass=bass:0,6 pad=soft
  A : wail>gut>pluck>wail / k / drone=cello:e2,b2 orn=0
  B : recorder / oud zit k / bass=bass:0,6 ans=cello:47-59 fill=f
  A : violins+oboe / st zit oud k2 / bass=bass:0,6 pad=low
  B : fiddle+recorder+bassoon-1 / st zit oud k2 / bass=bass:0,6 pad=low fill=f
  A : oboe / st oud k2 / walk pad=soft
  i : - / oud k / dyn=.6''', end='gut', roll=.03)

piece('desert-5', 'What the Dune Sings', 'at night the sand gives back a note; somebody answers it on a very low pipe',
  speed=.42, size=6, beat=2, key='D dorian', hall=(2.4, .8), sway=.09, air=1., stage=dict(drone=(0, .9, .4)),
  A='a4:4 g4:2 | f4:3 e4 d4:2 | c4:2 e4:2 g4:2 | a4:6 | c5:4 b4:2 | a4:3 g4 e4:2 | f4:2 a4:2 g4:2 | d4:6',
  B='d5:4 c5:2 | a4:3 c5 d5:2 | e5:4 c5:2 | a4:6 | f5:4 e5:2 | d5:3 c5 a4:2 | b4:4 g4:2 | a4:6',
  a='Dm Dm C Am Am Am Dm Dm', b='Dm Dm C Am F Dm G Dm', i='Dm Dm C Dm',
  sand='arp shiver 50-74 r5 | 0:1 | - | 2:2 | -', dots='arp kalimba 60-81 r4 | 1:1 4:3 | 2:2 | 0:0 3:2 5:3 | 4:1', z='arp zither 50-78 r5 | 0:0 2:2 3:3 5:4 | 0:1 3:3 | 0:0 1:2 4:4', low='arp mbira 46-62 r5 | 0:0 3:2 | 0:0 4:1',
  k='kit frame 0:.8 ; shack 4:.4 | frame 0:.6 5:.4 ; shack 2:.4', k2='kit frame 0:.9 4:.4 ; giant 0:.35 ; shack 2:.5 4:.5 | frame 0:.7 3:.4 5:.5 ; cabasa 2:.4 4:.4',
  form='''
  i : - / sand / drone=drone:d2 wind dyn=.6
  A : ~low_rec / dots k / drone=drone:d2
  A : ~low_rec+cello-1 / dots low k / drone=drone:d2 pad=soft
  B : ~warm / z low k2 / bass pad=low ans=clarinet:54-66
  A : ~mute / z sand / pad=dark dyn=.8 swell
  B : ~violins+warm / z dots low k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A : ~clarinet-1+low_rec / low dots k / drone=drone:d2 pad=soft dyn=.85
  i : - / z / drone=drone:d2 wind dyn=.55''', end='zither', roll=.16)

piece('desert-6', 'Camels Have Right of Way', 'a slow wide sway, bells on harness, a bassoon with excellent posture',
  speed=.215, size=8, beat=2, key='A harm', lilt=(0, .14), hall=(1.4, .85), orn=.35,
  A='a4:3 b4 c5:2 a4:2 | e5:4 d5:2 c5:2 | b4:3 c5 d5:2 b4:2 | c5:6 -:2 | a4:3 b4 c5:2 e5:2 | f5:4 e5:2 d5:2 | e5 d5 c5 b4 g#4:2 b4:2 | a4:6 -:2',
  B='e5:3 f5 e5:2 c5:2 | d5:3 e5 d5:2 a4:2 | b4:3 d5 f5:2 d5:2 | e5:6 -:2 | a5:3 g#5 a5:2 e5:2 | f5:3 e5 d5:2 a4:2 | b4:2 c5 b4 g#4:2 e4:2 | a4:6 -:2',
  C='c5:4 a4:4 | d5:6 c5:2 | b4:4 g#4:4 | e4:8 | f4:4 a4:4 | d5:4 f5:4 | e5:6 d5:2 | b4:8',
  a='Am Am E7 Am Am Dm E Am', b='Am Dm E7 E Am Dm E Am', c='Am Dm E E F Dm Am E', i='Am Am E Am',
  g='arp gstac 40-60 r1 | 0:0 3:1 4:0 6:2 | 0:0 3:2 4:1 7:1', l='hand lute | 0b 3s.7 4f 6s 7s.5', z='arp zither 57-81 r2 | 2:2 3:3 6:4 7:3 | 1:1 2:3 5:2 6:3', p='arp apizz 50-67 r1.5 | 2:1 6:2 | 2:2 5:1 6:3',
  k='kit sleigh 0:.5 4:.8 ; frame 0:.9 4:.5 ; tap 3:.4 6:.6 ; shake 2:.5 6:.6', k2='kit sleigh 0:.4 4:.7 ; tumba 0:1 4:.6 ; conga 3:.5 6:.8 7:.4 ; shack 0:.6 2:.4 4:.6 6:.5 ; tamb 6:.5', k3='kit frame 0:.7 ; sleigh 4:.6',
  form='''
  i : - / g k / dyn=.65
  A : bassoon-1 / l k / 
  A : bassoon-1+clarinet / l g k / bass=bass:0,4
  B : oboe / l z p k2 / bass=bass:0,4 ans=cello:46-58
  A : fiddle / l g p k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  C : ~cello-1 / z k3 / pad=high dyn=.8
  C : ~violins / z p k3 / pad=low with=C@~horn-1 swell gliss=concert
  B : tin>oboe / l g k2 / bass=bass:0,4 pad=soft
  A : gstac-1>pluck>gut>kstac / g k / bass orn=0
  B : violins+oboe / l z p g k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : bassoon-1+fiddle+recorder / l z g p k2 / bass=bass:0,4 pad=low
  i : - / g k / dyn=.6''', end='gut', roll=.05)

piece('desert-7', 'The Astronomer’s Tent', 'cloth walls, a brass circle, and more stars than he has numbers',
  speed=.3, size=10, beat=2, key='C# phrygian', hall=(2.2, 1.), sway=.05, cut=2,
  A='g#4:4 a4:2 g#4:4 | e4:4 f#4:2 g#4:4 | b4:4 a4:2 f#4:4 | g#4:8 -:2 | c#5:4 d5:2 c#5:4 | a4:4 b4:2 c#5:4 | b4:2 a4:2 f#4:2 d4:4 | c#4:8 -:2',
  B='e5:4 d5:2 b4:4 | c#5:8 -:2 | d5:4 c#5:2 a4:4 | b4:8 -:2 | a4:4 b4:2 c#5:4 | d5:4 e5:2 f#5:4 | e5:2 d5:2 b4:2 g#4:4 | c#5:8 -:2',
  a='C#m C#m Bm C#m C#m A D C#m', b='E C#m D E A D E C#m', i='C#m D C#m D',
  stars='arp vibes 64-88 r5 | 0:1 4:3 7:2 | 2:2 6:4 | 0:0 3:2 8:3', z='arp zither 49-80 r4 | 0:0 2:2 3:3 4:4 6:3 8:2 | 0:0 1:2 4:3 6:4 7:5', b1='arp glock 80-98 r4 | 5:2 | - | 9:1 | -', hp='arp concert 45-90 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 8:8 | 0:2 4:4 6:3 8:5',
  k='kit frame 0:.7 6:.4 ; glint 4:.25 | frame 0:.6 ; tap 6:.4 8:.3', k2='kit tumba 0:.8 6:.6 ; conga 4:.5 8:.6 ; cabasa 0:.4 2:.3 4:.5 6:.4 8:.3 ; glint 4:.25',
  form='''
  i : - / z / dyn=.6 drone=drone:c#2 wind
  A : ~oboe / z k / bass
  A : ~oboe+cello-1 / z stars k / bass pad=soft
  B : ~warm / hp stars b1 k2 / bass=bass:0,6 pad=low ans=viola:52-64
  A : wail / stars k / pad=dark orn=0 dyn=.85
  B : ~violins+warm / hp z b1 k2 / bass=bass:0,6 pad=low ans=horn:50-62
  A : ~clarinet / z stars / pad=high dyn=.8
  i : - / z b1 / drone=drone:c#2 dyn=.55''', end='concert', roll=.12)

piece('desert-8', 'Market Day in the City of Tents', 'everything for sale, nothing with a price on it; a flute sells itself twice',
  speed=.173, size=8, beat=2, key='G mixo', lilt=(0, .06), hall=(1.1, .95), orn=.4,
  A='d5:2 b4 d5 g5:2 f5 d5 | c5:2 a4 c5 f5:4 | e5 d5 c5 b4 c5:2 d5 b4 | a4:2 b4 a4 g4:4 | d5:2 b4 d5 g5:2 a5 b5 | a5:2 f5 a5 c5:4 | b4 c5 d5 b4 c5 a4 f4 a4 | g4:6 -:2',
  B='g5:3 g5 a5 g5 f5 d5 | f5:3 f5 g5 f5 c5 a4 | c5:3 c5 e5 d5 c5 b4 | d5:2 d5 c5 b4:4 | g5:3 a5 b5 a5 g5 d5 | f5:2 g5 f5 c5:2 a4:2 | e5 d5 c5 b4 a4 b4 c5 f#4 | g4:6 -:2',
  C='g4:4 d4:4 | f4:6 e4 d4 | c4:4 e4:4 | d4:8 | g4:4 b4:4 | a4:4 f4:4 | e4:4 c4:4 | d4:8',
  a='G F C G G F F G', b='G F C G G F Am/D G', c='G F C G G F C D', i='G G F G',
  l='hand lute | 0b 2s 3s.6 4f 6s 7s.6', bal='arp balafon 62-86 r1 | 0:0 1:2 2:1 3:3 4:2 6:1 7:2 | 0:1 2:2 3:0 5:3 6:2', mb='arp mbira 47-70 r3 | 0:0 2:2 3:1 5:3 6:2 | 0:0 1:2 3:3 4:1 6:2 7:3', cs='arp cspic 36-55 r1 | 0:0 3:0 6:1 | 0:0 3:1 5:2 6:0',
  k='kit tumba 0:1 3:.6 6:.8 ; quinto 2:.4 4:.6 7:.5 ; shake 0:.6 1:.3 2:.5 3:.3 4:.6 5:.3 6:.5 7:.3', k2='kit tumba 0:1 3:.6 6:.8 ; conga 2:.5 4:.7 7:.6 ; tamb 2:.6 6:.8 ; clap 4:.5 ; slot 0:.4 3:.6 6:.5 ; shake 0:.6 1:.3 2:.5 3:.3 4:.6 5:.3 6:.5 7:.3', f='kit quinto 0:.6 1:.5 2:.7 4:.8 5:.6 ; tumba 3:.8 6:1 7:.8',
  form='''
  i : - / mb k / dyn=.65
  i : - / mb l k / bass dyn=.8
  A : flute / l mb k / bass=bass:0,6
  A : flute+recorder / l bal k2 / bass=bass:0,6 fill=f
  B : fiddle / l mb cs k2 / bass=bass:0,6 pad=soft
  B : oboe+fiddle / l bal cs k2 / bass=bass:0,6 pad=soft fill=f
  C : ~cello / mb k / pad=high dyn=.8
  C : ~clarinet / mb bal k / pad=high with=C@~low_rec swell
  A : pluck>kalimba>kstac>fstac / l k / walk orn=0
  A+2 : violins+flute / l bal cs k2 / bass=bass:0,6 pad=low 2nd=clarinet
  B+2 : recorder+fiddle / l mb cs k2 / bass=bass:0,6 pad=low ans=horn:52-64 fill=f
  A+2 : violins+oboe+flute / l bal mb k2 / bass=bass:0,6 pad=low 2nd=clarinet''', end='lute', roll=.02)
