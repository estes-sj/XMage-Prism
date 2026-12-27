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

piece('desert-9', 'Saffron, Cumin, Gossip', 'three stalls under one awning; only the third never runs out',
  speed=.17, size=10, beat=2, key='D hijaz', cut=2, hall=(1.2, .95), orn=.45, lilt=(0, .03),
  A='d5:2 eb5 f#5 eb5:2 d5 c5 bb4:2 | a4:2 bb4 c5 d5:2 c5 bb4 a4:2 | d5:2 f#5 g5 a5:2 g5 f#5 eb5:2 | d5:6 a4:4 | g5:2 f#5 eb5 d5:2 eb5 f#5 g5:2 | f#5:2 eb5 d5 c5:2 bb4:4 | c5:2 d5 eb5 f#5:2 eb5 d5 c5:2 | d5:6 -:4',
  B='a5:4 g5 f#5 g5:4 | f#5:4 eb5 d5 eb5:4 | g5:4 f#5 eb5 f#5:2 d5:2 | c5:6 bb4:4 | d5:2 g5:2 bb5:2 a5 g5 f#5:2 | a5:2 f#5:2 eb5:2 d5:4 | eb5 d5 c5 bb4 c5:2 eb5:2 f#5:2 | d5:6 -:4',
  a='D Gm/D D D Gm Eb Cm D'.replace('Gm/D D D', 'Gm D D').replace('Eb Cm', 'D/Gm Cm'), b='D Cm D/D Cm Gm D Cm D', i='D Gm Cm D',
  dr='riff gut d3:2 d3 a3 d3:2 a2 c3 d3:2 | d3:2 d3 a3 g3:2 f#3 eb3 d3:2', qu='arp zither 57-80 r1 | 0:0 1:1 2:2 3:3 4:2 6:3 7:4 8:3 | 0:2 2:3 3:4 4:3 6:2 8:1', mu='arp mute 54-68 r1 | - | 6:1 8:2', hp='arp harp 45-74 r1.2 | 0:0 1:1 2:2 3:3 4:4 6:5 7:4 8:3', l='hand lute | 0b 2s 3s.6 4f 6b 8s.8 9s.5',
  k='kit tumba 0:1 4:.6 6:.8 ; quinto 2:.5 3:.4 8:.6 9:.45', k2='kit tumba 0:1 4:.7 6:.9 ; conga 2:.6 3:.4 8:.7 9:.5 ; quinto 1:.3 5:.4 7:.4 ; tamb 2:.4 4:.35 8:.6 ; cabasa 0:.35 2:.35 4:.35 6:.35 8:.4', f='kit tumba 0:1 2:.7 4:.9 6:1 ; quinto 1:.5 3:.6 5:.7 7:.8 8:.8 9:.9 ; clap 6:.5 8:.6', k3='kit giant 0:.6 6:.45 ; tumba 0:.9 4:.7 6:.8 ; conga 2:.6 8:.7 9:.5 ; clap 2:.35 8:.5 ; tamb 2:.45 4:.4 8:.65 ; shake 0:.35 1:.2 2:.35 3:.25 4:.35 5:.2 6:.35 7:.2 8:.4 9:.3',
  form='''
  A : - / dr k / dyn=.65
  A : gut / dr k / fill=f
  A : wail / dr qu k2 / bass=bass:0,6
  B : fiddle / l qu k2 / bass=bass:0,6 fill=f
  A : oboe / dr mu k2 / bass=bass:0,6
  B : recorder / l hp k2 / bass=bass:0,6 pad=soft
  A : pluck>gut>zither>kalimba / k / drone=cello:d2,a2 orn=.1
  B : ~cello-1 / hp / pad=high dyn=.75
  A : violins+oboe / dr qu k3 / bass=bass:0,6 pad=soft fill=f
  B : violins+recorder / l hp qu k3 / bass=bass:0,6 pad=low ans=clarinet:54-66
  A : fiddle+tin / dr mu qu k3 / bass=bass:0,6 pad=low fill=f
  A : wail+gut / dr k / dyn=.7''', end='gut', roll=.03)

piece('desert-10', 'The Scorpion Is Asleep in the Good Shoe', 'step slowly; step around; or go barefoot, as he hoped',
  speed=.235, size=7, beat=2, key='G phrygian', hall=(1.5, .9), orn=.3, lilt=(0, .04),
  A='g4:2 ab4:2 bb4 ab4 g4 | f4:2 g4:2 c5:3 | bb4:2 db5:2 c5 bb4 ab4 | g4:4 d5:3 | eb5:2 db5:2 c5 bb4 c5 | db5:2 bb4:2 f4:3 | ab4 g4 f4 eb4 f4 ab4 bb4 | g4:4 -:3',
  B='d5:3 eb5 f5:3 | eb5:2 db5:2 c5:3 | bb4:3 c5 db5:3 | c5:4 g4:3 | eb5:3 f5 g5:3 | f5:2 eb5:2 db5:3 | c5 bb4 ab4 bb4 c5 db5 f4 | g4:4 -:3',
  a='Gm Fm Bbm Gm Cm Bbm Fm/Eb Gm', b='Gm Ab Bbm Cm Eb Db Ab/Fm Gm', i='Gm Ab Fm Gm',
  cr='arp pizz 38-55 r1 | 0:0 3:0 4:1 | 0:0 2:1 4:0 6:2', sc='arp slit 60-61 r1 | 0:0', gt='arp gut 43-64 r2 | 0:0 2:2 4:1 5:3 | 0:0 1:1 2:2 4:3 6:2', qu='arp zither 58-79 r2 | 1:2 3:3 5:4 | 2:1 4:3 5:2 6:4', xy='arp xylo 74-94 r1 | - | 5:2 6:3', cs='arp cspic 43-58 r1 | 0:0 1:0 2:1 4:0 6:1',
  k='kit block 0:.25 2:.15 4:.25 ; shack 5:.3', k2='kit tumba 0:.8 4:.5 ; conga 2:.45 5:.4 6:.5 ; block 1:.2 3:.2 ; shack 0:.35 4:.35', k3='kit frame 0:.9 4:.6 ; conga 2:.5 5:.5 6:.6 ; quinto 3:.4 ; tamb 2:.4 4:.5 6:.35 ; cabasa 0:.35 1:.2 2:.35 3:.2 4:.4 5:.25 6:.35',
  form='''
  i : - / cr k / dyn=.55
  A : bassoon / cr k / 
  A : bassoon+pluck / cr gt k / 
  B : ~cello-0 / gt k2 / bass pad=soft
  A : oboe / gt qu k2 / bass
  B : wail / gt cs k2 / bass=bass:0,4
  A : kstac>gstac>gut>mute / k / orn=0 drone=cello:g2
  B : ~low_rec / qu / pad=dark dyn=.75
  A : fiddle+oboe / gt cs qu k3 / bass=bass:0,4 pad=soft
  B : violins / gt cs qu k3 / bass=bass:0,4 pad=low ans=horn:50-62
  A+5 : violins+clarinet / gt cs xy k3 / bass=bass:0,4 pad=low
  A : bassoon / cr k / dyn=.6'''.replace('cello-0', 'cello'), end='gut', roll=.03)

piece('desert-11', 'A Letter Carried by Dust', 'it arrived with every word missing, and was understood',
  speed=.4, size=8, beat=2, key='A minor', hall=(2.5, .85), sway=.09, orn=.35, air=1., slow=1.4,
  A='e4:3 a4 b4:2 c5:2 | b4:3 a4 e4:4 | f4:3 a4 c5:2 d5:2 | e5:8 | d5:3 c5 b4:2 a4:2 | c5:3 b4 g4:4 | f4:2 e4:2 d4:2 b4:2 | a4:8',
  B='e5:4 f5:2 e5:2 | d5:3 c5 a4:4 | c5:4 d5:2 c5:2 | b4:8 | a4:4 e5:2 g5:2 | f5:3 e5 d5:4 | c5:2 a4:2 b4:2 g#4:2 | a4:8',
  a='Am Em F Am F/Dm C Dm/E Am', b='Am F Am/F E Am Dm F/E Am', i='Am F Dm E',
  hp='arp harp 40-77 r6 | 0:0 1:2 2:3 4:4 6:5 | 0:0 2:3 3:4 5:5', zi='arp zither 57-79 r6 | - | 4:2 6:3 | 2:1 | 0:0 5:3', gt='arp gut 40-62 r4 | 0:0 3:2 5:3 | 0:0 2:1 4:3', gl='arp glass 69-83 r7 | - | 0:2 | - | -', sh='arp shiver 52-72 r4 | 2:1 | - | - | 4:2',
  k='kit shack 0:.2 4:.15', k2='kit frame 0:.5 5:.3 ; shack 2:.3 4:.25 ; cabasa 6:.25 7:.15',
  form='''
  i : - / zi / wind drone=drone:a1 dyn=.5
  A : ~wail / hp k / drone=drone:a1
  A : ~viola / hp gt k / pad=soft
  B : ~cello / hp zi k2 / pad=high bass
  A : ~low_rec / gt gl / pad=dark dyn=.75 wind
  B : ~violins / hp gt k2 / pad=low bass ans=clarinet:53-65 swell
  A : ~wail+viola / hp zi gt k2 / pad=soft bass
  i : - / zi / wind drone=drone:a1 dyn=.45''', end='zither', roll=.18)

piece('desert-12', 'Acrobats at the Oasis', 'a tower of nine; the smallest on top, eating a fig',
  speed=.155, size=8, beat=2, key='G mixo', hall=(1.1, 1.), orn=.3, lilt=(0, .05),
  A='g4 b4 d5 g5 f5 d5 b4 d5 | c5 e5 g5 e5 d5:4 | g4 b4 d5 g5 f5 g5 a5 b5 | c6 a5 f5 a5 g5:4 | b5:2 g5 b5 a5:2 f5 a5 | g5:2 e5 g5 f5:2 d5 f5 | e5 g5 c5 e5 d5 f5 a4 c5 | b4 d5 a4 c5 g4:4',
  B='d5:2 d5 d5 g5:2 d5:2 | f5:2 f5 f5 c5:4 | e5:2 e5 e5 a5:2 e5:2 | g5:2 f5 e5 d5:4 | b4:2 d5:2 g5:2 b5:2 | a5:2 f5:2 c5:4 | d5 e5 f5 a5 g5 f5 e5 c5 | d5:2 b4:2 g4:4',
  a='G C/G G F/G G/F C/Dm C/F G/F/G'.replace('G/F/G', 'G'), b='G F Am C/G G F F/C G', i='G F C G',
  th='arp mbira 48-72 r2 | 0:0 1:2 2:3 3:1 5:3 6:2 7:4 | 0:0 2:2 3:3 4:1 6:4 7:2', bl='arp balafon 57-79 r1 | 0:0 1:1 3:2 4:3 6:2 7:4 | 1:1 2:2 4:4 5:3 7:1', l='hand gut | 0b 2s 3s.6 4f 6s 7s.6', br='stab bstac:48-60 hstac:55-67 | 3:.5 6:.7 | 2:.5 3:.4 6:.7', cs='arp cspic 38-55 r1 | 0:0 3:1 4:0 6:2',
  k='kit tumba 0:.9 3:.5 6:.6 ; conga 2:.4 4:.6 7:.5', k2='kit tumba 0:1 3:.6 6:.7 ; conga 2:.5 4:.7 7:.6 ; quinto 1:.35 5:.45 ; shake 0:.4 1:.25 2:.4 3:.25 4:.4 5:.25 6:.4 7:.3 ; clap 2:.35 6:.45', f='kit tumba 0:1 2:.8 4:1 6:.9 ; quinto 1:.6 3:.7 5:.8 7:.9 ; clap 4:.5 5:.4 6:.6 7:.5', k3='kit cajon 0:.9 3:.6 6:.6 ; tumba 0:.8 3:.6 6:.7 ; conga 2:.6 4:.7 7:.6 ; quinto 1:.4 5:.5 ; tamb 2:.4 6:.5 ; shack 0:.4 2:.4 4:.4 6:.4 ; clap 2:.4 6:.5',
  form='''
  i : - / th k / dyn=.65
  i : - / th bl k2 / fill=f dyn=.8
  A : recorder / th k2 / bass=bass:0,6
  A : recorder+clarinet / l th k2 / bass=bass:0,6 fill=f
  B : fiddle / l bl k2 / bass=bass:0,6
  A : pluck>balafon>kalimba>xylo-1 / k / walk orn=0
  B : bassoon-1+oboe / l th k2 / bass=bass:0,6 fill=f
  A : tin / l cs bl k3 / bass=bass:0,6 pad=soft
  B : ~horn-1 / th / pad=high dyn=.8
  A : fiddle+recorder / l cs th k3 / bass=bass:0,6 fill=f
  B : violins+trumpet-1 / l cs bl br k3 / bass=bass:0,6 pad=soft
  A+2 : violins+tin / l cs th bl br k3 / bass=bass:0,6 pad=low fill=f
  B+2 : fiddle+recorder+clarinet / l cs th br k3 / bass=bass:0,6 pad=low
  A+2 : recorder / th k / dyn=.75''', end='gut', roll=.02)

piece('desert-13', 'The Sultan’s Second-Best Musicians', 'the best are at the palace; these ones are happier',
  speed=.205, size=8, beat=2, key='C hijaz', hall=(1.4, .9), orn=.5, lilt=(0, .06),
  A='g4:3 ab4 bb4:2 g4:2 | f4 g4 f4 e4 db4 e4 f4:2 | g4:3 bb4 c5:2 db5:2 | c5:6 -:2 | e5:3 f5 e5:2 db5:2 | c5 db5 c5 bb4 ab4 g4 f4:2 | e4 f4 g4 ab4 bb4 ab4 f4 db4 | c4:6 -:2',
  B='c5:2 e5 f5 g5:2 e5:2 | f5:2 e5 db5 c5:4 | bb4:2 db5 f5 ab5:2 f5:2 | g5:2 f5 e5 db5:2 c5:2 | c5:2 e5 f5 g5:2 bb5:2 | ab5:2 g5 f5 e5:4 | f5 e5 db5 c5 bb4 ab4 g4 bb4 | c5:6 -:2',
  a='C Db/Fm C/Bbm C C Fm C/Bbm C'.replace('Db/Fm', 'Fm/Bbm'), b='C Fm/C Bbm C C Fm/C Bbm C', i='C Db Bbm C',
  ud='riff gut c3:2 g3 c3 g3:2 c4 g3 | c3:2 g3 c4 g3:2 c3 g3', un='arp vpizz 58-76 r1 | 0:0 2:1 3:2 4:1 6:2 7:3', qa='arp zither 60-84 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', cs='arp cspic 41-58 r1 | 0:0 3:0 4:1 6:0', hp='arp harp 43-79 r3 | 0:0 2:2 3:3 4:4 6:5',
  k='kit tumba 0:.9 4:.7 ; quinto 1:.4 3:.6 6:.5', k2='kit tumba 0:1 4:.8 5:.4 ; quinto 1:.45 3:.65 6:.6 7:.4 ; tamb 3:.45 6:.6 7:.3 ; frame 0:.6', f='kit tumba 0:1 4:1 ; quinto 1:.6 2:.7 3:.8 5:.7 6:.9 7:.8 ; tamb 4:.6 6:.6', k3='kit giant 0:.5 4:.4 ; tumba 0:.9 4:.8 5:.5 ; quinto 1:.5 3:.7 6:.6 7:.5 ; tamb 1:.3 3:.5 6:.65 7:.35 ; clap 3:.35 6:.4 ; cabasa 0:.35 2:.35 4:.35 6:.35',
  form='''
  i : - / k / drone=drone:c2 dyn=.6
  A : gut / k / drone=drone:c2
  A : oboe+gut / ud k2 / fill=f
  B : fiddle / ud un k2 / bass=bass:0,4
  A : recorder / qa cs k2 / bass=bass:0,4 fill=f
  B : ~cello / hp qa / pad=high dyn=.8
  A : zither>oboe>mute>fiddle / ud k / drone=cello:c2,g2
  B : violins+recorder / ud qa cs k2 / bass=bass:0,4 pad=soft fill=f
  A+12 : violins / ud un qa cs k3 / bass=bass:0,4 pad=low
  B : violins+fiddle+oboe / hp ud qa cs k3 / bass=bass:0,4 pad=low 2nd=clarinet fill=f
  A : oboe+gut / ud k / dyn=.7''', end='zither', roll=.03)

piece('desert-14', 'The Well at the End of the Map', 'the water is real; the map was a guess',
  speed=.37, size=8, beat=2, key='D hijaz', hall=(2.4, .95), sway=.08, orn=.35, slow=1.5, air=1.,
  A='a4:3 bb4 a4:2 g4:2 | f#4:2 g4:2 a4:4 | bb4:3 c5 bb4:2 a4:2 | g4:8 | c5:3 bb4 a4:2 f#4:2 | g4:2 a4:2 eb4:4 | f#4:2 g4:2 f#4:2 eb4:2 | d4:8',
  B='d5:4 eb5:2 d5:2 | c5:3 bb4 a4:4 | bb4:2 c5:2 d5:4 | a4:8 | g5:3 f5 eb5:2 d5:2 | c5:2 d5:2 bb4:4 | a4:2 bb4:2 g4:2 f#4:2 | a4:8',
  a='D D Gm Gm Cm/D Eb D D', b='D Cm/D Gm D Cm Gm Gm/D D', i='D Eb Cm D',
  ld='arp lute 38-62 r4 | 0:0 3:1 4:2 | 0:0 2:1 3:2 6:1', zt='arp zither 57-81 r4 | 4:1 5:2 6:3 | - | 2:2 3:3 7:4 | -', hp='arp concert 38-76 r5 | 0:0 1:1 2:2 4:4 | 0:0 3:2 6:3',
  k='kit frame 0:.35 5:.18 | frame 0:.3 3:.18 6:.2', k2='kit frame 0:.45 3:.2 4:.3 ; quinto 2:.2 6:.25 7:.13 ; tamb 6:.12',
  form='''
  i : - / ld / drone=cello:d2,a2 dyn=.55 wind
  A : ~low_rec / ld k / drone=cello:d2,a2
  A : ~clarinet / ld zt k / drone=cello:d2,a2
  B : ~viola / hp k2 / bass pad=high
  A : ~oboe / ld zt k2 / drone=cello:d2,a2 dyn=.9
  B : ~violins / hp zt k2 / bass pad=low ans=bassoon:48-60
  A : ~cello+low_rec / hp ld k2 / bass pad=soft
  A : ~low_rec / ld / drone=cello:d2,a2 dyn=.6 wind''', end='lute', roll=.18)

piece('desert-15', 'Brass Pots Falling Downstairs, Beautifully', 'the merchant has practiced; it always sells three',
  speed=.15, size=9, beat=2, key='G hijaz', cut=2, hall=(1.3, 1.), orn=.25,
  A='d5 c5 b4 ab4 g4:2 ab4:3 | b4 c5 d5 c5 b4:2 ab4:3 | c5 d5 eb5 d5 c5:2 b4:3 | d5:6 -:3 | f5 eb5 d5 c5 b4:2 d5:3 | c5 b4 ab4 g4 f4:2 ab4:3 | b4 ab4 g4 ab4 b4:2 ab4 g4 f4 | g4:6 -:3',
  B='eb5:2 g5:2 c5:2 d5 eb5 f5 | d5:2 b4:2 g4:2 b4:3 | c5:2 f5:2 ab5:2 g5 f5 eb5 | d5:6 g4:3 | c5:2 eb5:2 g5:2 ab5 g5 eb5 | f5:2 c5:2 ab4:2 c5:3 | b4 c5 d5 eb5 d5 c5 b4 ab4 f4 | g4:9',
  a='G Ab/G Cm G G Fm/Fm Ab/G G'.replace('Ab/G G', 'G/G G'), b='Cm G Fm G Cm/Ab Fm G G', i='G Ab Fm G',
  l='hand lute | 0b 2s 4b 6s 7s.6 8s.5', zt='arp zither 55-79 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:4 7:3 8:2', mb='arp marimba 43-62 r1 | 0:0 2:1 4:0 6:2 7:1', cs='arp gstac 43-58 r1 | 0:0 4:1 6:0 | 0:0 2:1 6:2 8:1',
  k='kit tumba 0:.6 4:.4 6:.5 ; quinto 2:.35 7:.35 8:.25', k2='kit frame 0:.8 4:.45 6:.65 ; quinto 1:.2 2:.45 3:.25 5:.3 7:.4 8:.45 ; brake 2:.2 6:.25 ; tamb 2:.3 4:.3 6:.4 8:.3', f='kit brake 0:.25 1:.2 3:.25 5:.25 6:.3 8:.35 ; quinto 0:.5 2:.5 4:.6 6:.7 7:.7 8:.7 ; frame 0:.7 6:.7',
  form='''
  i : - / cs k / dyn=.65
  A : clarinet / l k / bass=bass:0,4,6
  A : clarinet+oboe / l cs k / bass=bass:0,4,6 fill=f
  B : fiddle / l zt k2 / bass=bass:0,4,6
  A : zither / k mb / orn=.1 bass=bass:0,4,6 dyn=.85
  A : recorder+oboe-1 / l mb k2 / bass=bass:0,4,6 fill=f
  B : ~viola / zt k / bass=bass:0,4,6 pad=high dyn=.85
  A : xylo>gstac>marimba>vpizz / k / orn=0 drone=cello:g2,d3
  B : violins / l zt cs k2 / bass=bass:0,4,6 pad=soft
  A+2 : fiddle+clarinet / l zt mb k2 / bass=bass:0,4,6 fill=f
  B+2 : violins+oboe / l zt cs k2 / bass=bass:0,4,6 pad=low ans=bone:48-60
  A+2 : violins+recorder / l zt mb k2 / bass=bass:0,4,6 pad=low
  A : clarinet / l k / bass=bass:0,4,6 dyn=.7''', end='lute', roll=.02)

piece('desert-16', 'Sixty Donkeys at the Customs House', 'two of them have the right papers',
  speed=.19, size=8, beat=2, key='E phrygian', lilt=(0, .2), hall=(1.3, 1.), orn=.3,
  A='e4:2 g4 a4 b4:2 b4:2 | c5 b4 a4 g4 b4:4 | a4:2 b4 c5 d5:2 b4:2 | a4 g4 f4 g4 e4:4 | b4:2 d5 e5 f5:2 e5:2 | d5 c5 b4 a4 g4:4 | a4 c5 b4 a4 g4 f4 d4 f4 | e4:6 -:2',
  B='e5:3 f5 e5:2 d5:2 | c5:3 d5 b4:4 | a4:3 c5 e5:2 d5:2 | b4 c5 b4 a4 g4:4 | f5:3 e5 d5:2 c5:2 | b4:3 d5 g5:4 | a5 g5 f5 e5 d5 c5 a4 f4 | e4:2 b4:2 e5:4',
  a='Em Am/Em Am/G Dm/Em Em G Dm Em', b='Em Am/G Am Em Dm G F Em', i='Em F Dm Em',
  l='hand lute | 0b 3s 4f 6s', tu='arp bassoon 38-55 r1 | 0:0 3:1 4:0 | 0:0 4:1 6:2', zt='arp zither 55-76 r2 | 1:1 3:2 5:3 7:2', cl='arp clarinet 57-72 r1 | - | 5:1 6:2 7:1',
  k='kit tumba 0:.6 3:.35 4:.5 ; quinto 2:.3 6:.4 7:.2 ; block 0:.2 4:.2', k2='kit frame 0:.8 4:.6 ; quinto 2:.4 3:.3 6:.5 7:.3 ; tamb 2:.3 6:.4 ; block 0:.25 1:.15 4:.25 5:.15', f='kit quinto 0:.4 1:.4 2:.5 4:.6 5:.5 6:.8 ; frame 0:.7 3:.6 6:.8',
  form='''
  i : - / tu k / dyn=.65
  A : oboe / tu k / 
  A : oboe+pluck / l tu k / bass=bass:0,4 fill=f
  B : fiddle / l zt k2 / bass=bass:0,4
  A : tuba+bassoon / k zt / orn=.1 dyn=.9
  B : ~clarinet / l zt k / bass=bass:0,4 pad=high
  A : trumpet-1 / l cl k2 / bass=bass:0,4
  A : gstac>pluck>tuba-1>recorder / k / orn=0 drone=cello:e2,b2 fill=f
  B+2 : fiddle+recorder / l zt tu k2 / bass=bass:0,4 pad=soft
  A+2 : violins+oboe / l zt cl k2 / bass=bass:0,4 pad=low ans=bone:48-60
  A : oboe / l tu k / bass=bass:0,4 dyn=.75''', end='lute', roll=.03)

piece('desert-17', 'Shadow Selling Shade', 'two coins until noon, one coin after, free for lizards',
  speed=.225, size=8, beat=2, key='C hijaz', lilt=(0, .1), hall=(1.4, 1.), orn=.35,
  A='g4:2 ab4 g4 f4 e4 f4 g4 | e4:2 f4 e4 db4:4 | c4 db4 e4 f4 g4:2 bb4:2 | ab4 g4 f4 ab4 g4:4 | c5:2 bb4 ab4 g4:2 f4:2 | ab4:2 g4 f4 e4:4 | f4 g4 f4 e4 db4 e4 f4 db4 | c4:6 -:2',
  B='c5:3 db5 c5:2 bb4:2 | ab4 bb4 c5 bb4 ab4:4 | bb4:3 c5 bb4:2 ab4:2 | g4 ab4 bb4 ab4 g4:4 | e5:3 f5 e5:2 db5:2 | c5:2 bb4 ab4 bb4:4 | ab4 g4 f4 e4 f4 ab4 g4 e4 | c5:8',
  a='C Db C Fm/C Fm/C Db/C Db C', b='Fm Fm Bbm C C Fm/Bbm Fm/C C', i='C Db Bbm C',
  l='hand lute | 0b 3s 4f 6s 7s.4', bn='arp apizz 48-64 r1 | 0:0 3:1 4:0 6:2', zt='arp zither 55-79 r2 | - | 4:1 5:2 6:3 7:4 | - | 1:4 2:3 3:2', wd='arp bassoon 43-60 r2 | 0:0 4:1 6:2',
  k='kit frame 0:.5 3:.25 4:.35 6:.3 ; block 2:.15 7:.15', k2='kit tumba 0:.6 3:.35 4:.45 ; quinto 2:.35 6:.45 7:.3 ; tamb 0:.2 2:.25 3:.15 4:.2 6:.35 7:.2',
  form='''
  i : - / bn k / drone=cello:c2,g2 dyn=.6
  A : bassoon / bn k / drone=cello:c2,g2
  A : oboe / l bn k / drone=cello:c2,g2
  B : ~viola / l zt k2 / bass=bass:0,4
  A : pluck+low_rec / wd k / drone=cello:c2,g2
  B : clarinet / l wd k2 / bass=bass:0,4 pad=soft
  A : zither / k bn / orn=.15 drone=cello:c2,g2 dyn=.85
  A : fiddle+oboe-1 / l zt bn k2 / bass=bass:0,4
  B+5 : ~violins / l wd zt k2 / bass=bass:0,4 pad=low ans=clarinet:56-68
  A+5 : violins+oboe / l bn zt k2 / bass=bass:0,4 pad=low
  A : bassoon / bn k / drone=cello:c2,g2 dyn=.65''', end='lute', roll=.05)

piece('desert-18', 'Nomad Lullaby for a Bad-Tempered Camel', 'sing it from the left; never from behind',
  speed=.33, size=6, beat=2, key='G dorian', hall=(2.1, .95), sway=.09, orn=.25, slow=1.5, air=1.,
  A='g4:3 a4 bb4:2 | c5:2 d5:2 bb4:2 | a4:3 g4 f4:2 | g4:6 | d5:3 e5 f5:2 | e5:2 d5:2 c5:2 | bb4:3 a4 f4:2 | g4:6',
  B='bb4:2 d5:4 | c5:2 a4:4 | bb4:2 g4:2 f4:2 | d4:6 | f5:2 g5:4 | e5:2 c5:4 | d5:2 bb4:2 a4:2 | g4:6',
  a='Gm Gm F Gm Dm/Dm/Bb C F Gm', b='Gm F Gm/Gm/Bb Dm Bb C Dm Gm'.replace('Dm Gm', 'F Gm'), i='Gm F C Gm',
  ld='arp lute 43-67 r4 | 0:0 2:2 3:3 5:2 | 0:0 1:1 4:3', kb='arp kalimba 58-79 r3 | 1:1 3:2 4:3 | 2:3 5:2', hp='arp concert 43-79 r5 | 0:0 1:2 2:3 4:5 | 0:0 3:4',
  k='kit frame 0:.3 3:.13 4:.18', k2='kit frame 0:.4 3:.18 4:.28 ; quinto 2:.18 5:.18 ; shake 0:.12 2:.1 4:.13',
  form='''
  i : - / ld / drone=cello:g2,d3 dyn=.55
  A : ~low_rec / ld k / drone=cello:g2,d3
  A : ~viola / ld kb k / bass
  B : ~clarinet / hp k2 / bass pad=soft
  A : ~cello-1 / ld kb k / pad=high dyn=.9
  B : ~violins / hp kb k2 / bass pad=low ans=bassoon:47-59
  A : ~oboe+low_rec / ld hp k2 / bass pad=soft with=B@~cello-1
  A : ~low_rec / ld / drone=cello:g2,d3 dyn=.6''', end='lute', roll=.16)

piece('desert-19', 'The Mirage Runs a Restaurant', 'excellent reviews; nobody has ever paid, or eaten',
  speed=.18, size=7, beat=2, key='F hijaz', hall=(1.4, 1.), orn=.3,
  A='c5:2 db5 c5 bb4 a4 gb4 | a4:2 bb4 a4 f4:3 | gb4 a4 bb4 c5 db5:2 c5 | bb4:4 a4:3 | eb5:2 db5 c5 db5 c5 bb4 | c5:2 a4 bb4 c5:3 | bb4 a4 gb4 a4 bb4 a4 gb4 | f4:7',
  B='f5:4 eb5 db5 c5 | db5:2 eb5:2 c5:3 | bb4:4 db5 c5 bb4 | a4:2 bb4:2 c5:3 | f5:4 gb5 f5 eb5 | db5:2 c5:2 bb4:3 | a4 bb4 c5 bb4 gb4 a4 gb4 | f4:7',
  a='F F Gb/Bbm Bbm/F Ebm/Bbm F Gb F', b='Bbm Gb/F Bbm F Bbm Bbm F/Gb F', i='F Gb Bbm F',
  l='hand gut | 0b 2s 4f 5s.6 6s.6', cs='arp cspic 41-58 r1 | 0:0 2:0 4:1 6:0', zt='arp zither 58-82 r1.5 | 0:1 1:2 2:3 3:4 4:3 5:2 6:1', cl='arp clarinet 58-74 r1 | - | 4:1 5:2 6:3',
  k='kit tumba 0:.6 4:.45 ; quinto 2:.35 5:.2 6:.35', k2='kit frame 0:.75 3:.25 4:.55 ; quinto 1:.18 2:.4 3:.2 5:.3 6:.45 ; tamb 2:.25 4:.25 6:.3', f='kit quinto 0:.5 1:.5 2:.6 3:.5 4:.7 5:.7 6:.8 ; tumba 0:.6 4:.7',
  form='''
  i : - / cs k / dyn=.65
  A : clarinet / cs k / drone=cello:f2,c3
  A : recorder+clarinet-1 / l cs k / bass=bass:0,4 fill=f
  B : fiddle / l zt k2 / bass=bass:0,4
  A : pluck / zt k / drone=cello:f2,c3 orn=.1
  B : trumpet-1 / l cs k2 / bass=bass:0,4
  A : tuba-1>recorder>gstac>oboe / k / drone=cello:f2,c3 orn=.1 fill=f
  B : ~viola+cello / l zt k / bass=bass:0,4 pad=high dyn=.85
  A+2 : fiddle+recorder / l zt cs k2 / bass=bass:0,4
  B+2 : violins+oboe / l zt cl k2 / bass=bass:0,4 pad=low ans=horn:53-65 fill=f
  A+2 : violins+clarinet / l cs zt k2 / bass=bass:0,4 pad=low
  A : clarinet / l k / bass=bass:0,4 dyn=.7''', end='lute', roll=.02)

piece('desert-20', 'Eleven Cushions, Twelve Guests', 'the poet stands, and makes sure that everyone knows it',
  speed=.165, size=11, beat=2, key='A hijaz', hall=(1.4, 1.), orn=.35,
  A='a4:2 bb4 c#5:2 d5:2 e5:2 d5 c#5 | bb4:2 c#5 bb4:2 a4:4 -:2 | e5:2 f5 e5:2 d5:2 c#5:2 d5 bb4 | c#5:7 -:4 | a5:2 g5 f5:2 e5:2 d5:2 e5 f5 | e5:2 d5 c#5:2 d5:2 bb4:4 | c#5:2 d5 c#5:2 bb4:2 g4:2 bb4 g4 | a4:7 -:4',
  B='e5:3 a5:2 g5:2 f5:4 | e5:3 d5:2 c#5:2 e5:4 | d5:3 f5:2 a5:2 g5:4 | f5:3 e5:2 d5:2 e5:4 | g5:3 bb5:2 a5:2 g5:4 | f5:3 e5:2 f5:2 d5:4 | c#5:3 e5:2 d5:2 bb4:4 | a4:7 -:4',
  a='A Gm A A Dm Gm A A', b='A A Dm A Gm Dm A A', i='A Gm Dm A',
  l='hand lute | 0b 2s 3b.7 5s 7b 9s 10s.4', zt='arp zither 57-81 r1.5 | 0:0 2:1 3:2 5:3 7:4 9:3 10:2 | 0:4 2:3 3:2 5:1 7:0 9:1 10:2', cs='arp cspic 38-55 r1 | 0:0 3:0 5:1 7:0 9:1', gt='arp gut 57-76 r1 | 2:1 5:2 7:3 9:4 10:3',
  k='kit tumba 0:.6 7:.4 ; quinto 3:.35 5:.3 9:.3 10:.2', k2='kit frame 0:.7 3:.35 5:.3 7:.55 ; quinto 2:.2 3:.35 5:.4 9:.45 10:.3 ; tamb 3:.25 5:.2 7:.3 9:.25 ; clap 5:.2', f='kit quinto 0:.4 1:.3 2:.4 3:.5 4:.4 5:.5 6:.5 7:.6 8:.6 9:.7 10:.75 ; tumba 0:.6 7:.6',
  form='''
  i : - / cs k / dyn=.65
  A : pluck / cs k / drone=cello:a2,e3
  A : fiddle / l cs k / 
  B : ~clarinet / l zt k / fill=f
  A : recorder+pluck / l gt k2 / bass=bass:0,3,7
  B : ~viola+cello-1 / zt cs k / pad=high dyn=.9
  A : oboe>gstac>tuba-1>recorder / k cs / orn=.1 fill=f
  B+2 : fiddle+clarinet-1 / l zt k2 / bass=bass:0,3,7
  A+2 : violins+recorder / l cs gt k2 / bass=bass:0,3,7 pad=soft fill=f
  A : pluck+fiddle / l cs k2 / bass=bass:0,3,7''', end='lute', roll=.03)

piece('desert-21', 'The Carpet Refuses to Fly Economy', 'negotiations at four hundred feet',
  speed=.162, size=8, beat=2, key='D phrygian', lilt=(0, .07), hall=(1.3, 1.), orn=.3,
  A='d5 eb5 f5 g5 a5:2 g5 f5 | eb5 f5 g5 f5 eb5:2 d5:2 | f5 g5 a5 bb5 a5 g5 f5 eb5 | d5:4 -:4 | a4 d5 eb5 f5 g5:2 f5 eb5 | f5 eb5 d5 c5 d5:4 | c5 d5 eb5 f5 eb5 d5 c5 bb4 | d5:4 a4:4',
  B='a5:3 bb5 a5:2 f5:2 | g5:3 a5 g5:2 eb5:2 | f5:3 g5 f5:2 d5:2 | eb5 f5 eb5 c5 d5:4 | bb5:3 a5 bb5:2 g5:2 | a5:3 g5 a5:2 f5:2 | g5 f5 eb5 g5 f5 eb5 d5 c5 | d5:8',
  a='Dm Eb Dm Dm Gm Dm Cm Dm', b='Dm Eb Dm Cm/Dm Gm Dm Cm Dm', i='Dm Eb Cm Dm',
  gt='arp gstac 38-55 r1 | 0:0 3:1 4:0 6:1 7:2', l='hand gut | 0b 2s 3s.5 4f 6s 7s.5', hp='arp harp 50-79 r2 | 0:0 1:1 2:2 3:3 4:4 6:5', kb='arp kalimba 62-84 r1.5 | 1:2 3:4 6:3 7:1 | 0:3 2:2 5:1', br='stab bstac:50-62 | - | 6:.5 7:.4',
  k='kit conga 0:.5 3:.35 6:.45 ; tap 2:.2 4:.25 7:.2', k2='kit cajon 0:.75 3:.4 6:.5 ; conga 2:.3 4:.45 5:.25 7:.35 ; shake 0:.2 1:.12 2:.2 3:.14 4:.22 5:.12 6:.2 7:.16 ; tamb 4:.3', f='kit conga 0:.5 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.8 ; clap 6:.4 7:.5',
  form='''
  i : - / gt k / dyn=.7
  A : zither / gt k / 
  A : zither+flute / l gt k / fill=f
  B : fiddle / l hp k2 / bass=bass:0,3,6
  A : clarinet / gt kb k / bass=bass:0,3,6
  B : ~horn / l kb k2 / bass=bass:0,3,6 pad=soft fill=f
  A : bassoon-1>piccolo>pluck>gstac / k gt / orn=.1
  B : ~cello / hp k / bass=bass:0,3,6 pad=high dyn=.85
  A : recorder+tin / l gt k2 / bass=bass:0,3,6 fill=f
  B+2 : fiddle+tin / l hp kb k2 / bass=bass:0,3,6 pad=soft
  A+2 : violins+recorder / l gt br k2 / bass=bass:0,3,6 pad=low fill=f
  B+2 : violins+clarinet / l hp gt k2 / bass=bass:0,3,6 pad=low
  A : zither+flute / l gt k / bass=bass:0,3,6 dyn=.8''', end='gut', roll=.02)

piece('desert-22', 'Cold Night, Many Stars, One Blanket', 'the desert gives the heat back, but not to you',
  speed=.36, size=7, beat=2, key='B phrygian', hall=(2.7, .9), sway=.08, orn=.2, slow=1.6, air=1.,
  A='b4:4 c5:3 | d5:2 c5:2 b4:3 | a4:2 b4:2 d5:3 | b4:7 | e5:4 f#5:3 | g5:2 f#5:2 d5:3 | c5:2 d5:2 a4:3 | b4:7',
  B='e5:3 g5 f#5:3 | e5:2 d5:2 e5:3 | c5:3 e5 d5:3 | b4:7 | g5:3 a5 b5:3 | a5:2 g5:2 e5:3 | f#5:2 d5:2 c5:3 | b4:7',
  a='Bm Am/Bm/Bm Am Bm Em G Am Bm', b='Em Em C Bm G Am D/D/C Bm', i='Bm C Am Bm',
  hp='arp concert 35-66 r5 | 0:0 2:1 4:2 | 0:0 2:2 4:3 5:4', zt='arp zither 59-81 r4 | - | 3:1 4:2 6:3 | - | 1:4 3:2', vb='arp vibes 59-78 r6 | 2:1 | - | 4:2 | -', gt='arp gut 47-69 r4 | 0:0 2:1 4:2 5:3 | 0:0 2:2 4:1',
  k='kit frame 0:.15 | - | frame 0:.12 4:.1 | -', k2='kit frame 0:.35 4:.2 ; tumba 2:.12 6:.14 ; shake 4:.08',
  form='''
  i : - / hp / wind dyn=.5
  A : ~low_rec / hp k / wind
  A : ~viola / gt k / drone=cello:b2
  B : ~clarinet / hp zt k / bass
  A : ~cello / gt vb k / pad=glass dyn=.9
  B : ~violins / hp k2 / bass pad=soft
  A : ~warm / hp zt / pad=dark
  B : ~violins+horn-1 / hp gt k2 / bass pad=low ans=bassoon:47-59
  A : ~low_rec / hp / wind dyn=.65''', end='concert', roll=.18)

piece('desert-23', 'The Snake Charmer’s Understudy', 'he knows the tune; the snake knows a better one',
  speed=.19, size=8, beat=2, key='E hijaz', lilt=(0, .09), hall=(1.5, 1.), orn=.45,
  A='e5:3 f5 g#5 f5 e5:2 | f5 e5 d5 c5 b4:4 | c5 d5 e5 f5 e5:2 d5 c5 | b4 a4 g#4 a4 b4:4 | e5:3 f5 g#5 a5 b5:2 | a5 g#5 f5 e5 f5:4 | e5 d5 c5 b4 c5 b4 a4 g#4 | e4:6 -:2',
  B='b5:2 a5 g#5 a5:4 | g#5 f5 e5 f5 g#5:4 | a5:2 g#5 f5 e5:4 | f5 e5 d5 c5 b4:4 | c5:2 e5 a5 c6:2 b5 a5 | g#5:2 b5 g#5 f5:2 e5:2 | f5 e5 d5 f5 e5 d5 c5 b4 | e5:6 -:2',
  a='E Dm/E Am E E Dm Am/E E', b='Am E Am Dm/E Am E Dm/Am E', i='E F Dm E',
  cs='arp cspic 40-56 r1 | 0:0 3:0 4:1 6:0', wd='arp bassoon 45-60 r1 | 2:1 3:2 6:1 7:2', ap='arp apizz 56-72 r1 | 2:1 4:2 6:3 | 1:1 3:2 6:1', hp='arp harpsi 52-74 r1.5 | 0:0 2:1 3:2 4:3 6:2 7:1',
  k='kit tumba 0:.55 4:.4 ; quinto 2:.3 3:.2 6:.35', k2='kit frame 0:.7 4:.55 ; quinto 1:.18 2:.4 3:.25 5:.2 6:.45 7:.3 ; tamb 0:.2 2:.15 4:.25 6:.2 7:.15', f='kit quinto 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.8 ; frame 0:.7 4:.6',
  form='''
  i : - / cs k / drone=cello:e2,b2 dyn=.65
  A : oboe / cs k / drone=cello:e2,b2
  A : oboe+recorder / cs ap k / drone=cello:e2,b2 fill=f
  B : clarinet / hp k2 / bass=bass:0,4
  A : fiddle / cs wd k / drone=cello:e2,b2
  B : ~viola / hp ap k / bass=bass:0,4 pad=high dyn=.9
  A : recorder>tuba-1>piccolo-1>bassoon / cs k / orn=.25 fill=f
  B : pluck+flute / hp wd k2 / bass=bass:0,4
  A+3 : fiddle+oboe / cs ap k2 / bass=bass:0,4 pad=soft
  B+3 : violins+recorder / hp cs wd k2 / bass=bass:0,4 pad=low fill=f
  A : oboe / cs k / drone=cello:e2,b2 dyn=.75''', end='harpsi', roll=.03)

piece('desert-24', 'Taxes on the Morning Wind', 'the collector holds out his hat, and for a moment it is full',
  speed=.24, size=9, beat=3, key='F# minor', cut=3, hall=(1.8, .95), orn=.25,
  A='f#4:2 a4 c#5:3 b4:2 a4 | b4:2 c#5 a4:3 f#4:3 | a4:2 b4 c#5:3 e5:2 d5 | c#5:6 -:3 | d5:2 e5 f#5:3 e5:2 d5 | c#5:2 d5 b4:3 a4:3 | b4:2 a4 g4:3 b4:2 g4 | f#4:6 -:3',
  B='c#5:3 f#5:3 e5:3 | d5:2 c#5 b4:3 d5:3 | a4:3 d5:3 f#5:3 | e5:6 c#5:3 | f#5:3 a5:3 g#5:3 | f#5:2 e5 d5:3 b4:3 | c#5:2 b4 a4:3 g4:3 | f#4:9',
  a='F#m Bm/F#m/F#m F#m/F#m/A F#m D Bm/Bm/A G F#m', b='F#m Bm D A F#m/F#m/E Bm A/A/G F#m', i='F#m D Bm G',
  gt='arp gut 42-69 r2.5 | 0:0 2:1 3:2 5:3 6:4 8:3 | 0:0 2:2 3:3 6:2', bl='arp balafon 54-76 r1 | - | 6:1 7:2 8:3 | - | 6:4 7:3 8:1', hp='arp harp 42-76 r3 | 0:0 1:1 2:2 3:3 5:4 6:5 | 0:0 3:3 4:4 6:2', pz='arp pizz 42-57 r1 | 0:0 3:1 6:0',
  k='kit frame 0:.4 3:.2 6:.25 8:.12', k2='kit frame 0:.6 3:.35 6:.4 8:.2 ; conga 2:.25 5:.3 7:.15 8:.25 ; shake 0:.15 2:.15 3:.18 5:.15 6:.18 8:.18',
  form='''
  i : - / gt k / dyn=.6
  A : tenor / gt k / 
  A : low_rec+pizz / gt bl k / 
  B : ~cello / hp k / bass=bass:0,6 pad=soft
  A : fiddle / gt pz k2 / bass=bass:0,6
  B : ~oboe / hp bl k2 / bass=bass:0,6
  A : clarinet>pluck>bassoon>recorder / pz k / orn=.1
  A+3 : ~viola+recorder / gt bl k2 / bass=bass:0,6 pad=soft
  B+3 : ~violins / hp gt k2 / bass=bass:0,6 pad=low ans=horn:51-63
  A : tenor / gt k / dyn=.7''', end='gut', roll=.06)

piece('desert-25', 'Everyone at the Well Is a Cousin', 'the bucket comes up with gossip; then with water',
  speed=.17, size=6, beat=3, key='G mixo', lilt=(0, .05, .03), hall=(1.3, 1.), orn=.35,
  A='g4 b4 d5 f5:2 e5 | d5 e5 d5 b4:3 | c5 d5 e5 g5:2 e5 | d5:3 b4:3 | g4 b4 d5 g5:2 f5 | e5 f5 e5 c5:3 | d5 c5 b4 a4 b4 f4 | g4:3 -:3',
  B='g5:2 f5 e5:3 | f5:2 e5 d5:3 | e5:2 d5 c5 d5 e5 | d5 b4 g4 d5:3 | g5:2 a5 b5:3 | a5:2 g5 f5 e5 d5 | c5 e5 g5 f5 d5 a4 | g4:3 -:3',
  C='b4:4 d5:2 | c5:3 a4:3 | b4:4 g5:2 | f5:6 | e5:4 g5:2 | d5:3 b4:3 | c5:3 a4:3 | g4:6',
  a='G G C G G C Dm/F G', b='C/C G C G G F C/Dm G', c='G F G Dm C G F G', i='G F C G',
  l='hand lute | 0b 1s.5 2s.7 3f 5s.6', mb='arp marimba 55-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 | 0:1 2:3 3:2 5:1', kb='arp kalimba 62-83 r1.5 | 1:1 2:3 4:2 | 0:4 2:2 3:3 5:1', pz='arp pizz 43-60 r1 | 0:0 3:1 5:0',
  k='kit conga 0:.45 2:.3 3:.4 5:.3 ; shake 0:.15 3:.15', k2='kit frame 0:.7 3:.5 ; conga 1:.2 2:.4 4:.25 5:.4 ; shake 0:.22 1:.13 2:.18 3:.22 4:.13 5:.18 ; clap 3:.3', f='kit conga 0:.5 1:.5 2:.5 3:.6 4:.7 5:.8 ; clap 3:.4 5:.5',
  form='''
  i : - / pz k / dyn=.7
  A : fiddle / l k / 
  A : fiddle+recorder / l pz k / fill=f
  B : tin / l mb k2 / bass=bass:0,3
  C : ~clarinet / kb pz k / bass=bass:0,3
  A : pluck / l kb k2 / bass=bass:0,3
  B : violins / l pz mb k2 / bass=bass:0,3 fill=f
  C : ~cello+viola / l kb / pad=high dyn=.9
  A : bassoon>tin>gstac>ocarina / k pz / orn=.1
  B : recorder+clarinet-1 / l mb k2 / bass=bass:0,3
  C+3 : ~violins+horn-1 / l kb pz k2 / bass=bass:0,3 pad=soft
  A+3 : fiddle+tin / l mb k2 / bass=bass:0,3 fill=f
  B+3 : violins+recorder / l mb pz k2 / bass=bass:0,3 pad=low
  A+3 : fiddle+recorder+clarinet-1 / l kb k2 / bass=bass:0,3
  A : fiddle / l k / dyn=.8''', end='lute', roll=.02)

piece('desert-26', 'The Dune That Sings at Dusk', 'the sand lets go of the day all at once; the camels have heard it before and do not look up',
  film=True, speed=.18, size=8, beat=2, key='A hijaz', lilt=(0, .06), hall=(2.4, .9), orn=.35, sway=.03, slow=1.6, air=2.,
  A='a4:2 bb4 c#5 d5:2 c#5 bb4 | c#5:3 bb4 a4:4 | d5:2 e5 f5 e5:2 d5 c#5 | d5:6 c#5 bb4 | c#5:2 d5 e5 f5:2 e5 d5 | c#5:3 d5 bb4:4 | a4:2 bb4 c#5 bb4:2 a4 g4 | a4:8',
  B='e5:6 f5:2 | e5:4 d5:4 | c#5:4 d5:2 e5:2 | d5:8 | g5:4 f5:4 | e5:4 c#5:4 | d5:2 c#5:2 bb4:4 | a4:8',
  i='A5 A5 Bb A5', a='A A Dm Dm A A/Gm A/Gm A', b='A A/Dm A Dm Gm/Dm A Gm A', z='A Bb A5 A5',
  bas='arp bass 33-50 r2 | 0:0 3:0 6:1 | 0:0 3:2 4:0 6:1', gu='arp gut 52-72 r3 | 0:0 1:1 2:2 3:1 4:3 6:2 | 0:0 2:2 3:1 4:3 5:2 6:1', low='arp cspic 45-62 r1 | 0:0 3:1 4:0 6:2 7:1',
  far='kit frame 0:.5 | frame 0:.5 6:.3', k='kit frame 0:1 4:.5 ; rim 3:.5 6:.55 7:.3 ; tamb 2:.2 6:.25 | frame 0:1 4:.5 5:.3 ; rim 1:.25 3:.5 6:.55 ; tamb 2:.2 6:.25',
  k2='kit war 0:.9 4:.6 ; frame 0:.6 3:.4 6:.5 ; rim 1:.35 3:.6 5:.35 6:.6 7:.45 ; clap 4:.4 ; tamb 2:.3 6:.35 | war 0:.9 3:.5 4:.6 ; sub 0:.5 ; frame 0:.6 6:.5 7:.4 ; rim 1:.35 2:.3 3:.6 6:.6 7:.45 ; clap 4:.4 6:.3 ; tamb 2:.3 6:.35',
  f='kit war 0:.9 3:.7 6:.9 ; frame 0:.6 1:.4 2:.5 3:.7 4:.6 5:.7 6:.9 7:.9 ; rim 1:.5 2:.5 4:.6 5:.6 7:.8',
  form='''
  i : - / far / drone=ground:a1 wind dyn=.4>.6
  A : lead / - / drone=ground:a1 wind tempo=.78 dyn=.7
  A : lead / k bas / dyn=.8>.95 fill=f
  B : ~women / k bas gu / dyn=.85>1
  A : lead+tenor / k bas gu / pad=soft dyn=.95>1.05 fill=f
  B : ~women+~viola / k2 bas low / pad=low dyn=1.05>1.15 fill=f rit=.35 hold=3
  B : ~low_rec / far / drone=ground:a1 pad=hum tempo=.72 dyn=.45>.6 orn=.1
  i : - / k bas / drone=ground:a1 dyn=.6>1 fill=f
  A : lead+fiddle / k2 bas low gu / pad=low dyn=1.05>1.15 fill=f
  B : ~women+~men-1+~violins / k2 bas low gu / pad=low+choir dyn=1.15>1.3 fill=f
  A : lead+fiddle / k2 bas low gu / pad=low dyn=1.2>1.3 fill=f rit=.4
  z : - / far / drone=ground:a1 wind pad=hum dyn=.5>.3 tempo=.8''', end='war: ground:a1 lead:a4 maids:a4,e5 men:a3,e4', roll=.05)

piece('desert-27', 'Forty Camels Ahead of the Storm', 'the sky behind is the wrong color; nobody says run, but the drums have started to',
  film=True, speed=.18, size=7, beat=7, key='D hijaz', hall=(2.2, .8), orn=.3, sway=.02, slow=1.6, air=2.,
  A='d4:3 eb4:2 f#4:2 | g4:3 f#4:2 eb4:2 | f#4:3 g4:2 a4:2 | a4:5 bb4 a4 | c5:3 bb4:2 a4:2 | g4:3 a4:2 f#4:2 | eb4:3 f#4:2 eb4:2 | d4:7',
  B='a4:7 | bb4:5 a4:2 | g4:7 | f#4:5 g4:2 | a4:7 | c5:5 bb4:2 | a4:4 g4:3 | a4:7',
  C='d4 d4 -:1 d4 eb4 f#4:2 | g4 g4 -:1 f#4 eb4 d4:2 | d4 d4 -:1 f#4 g4 a4:2 | bb4 a4 g4 f#4 eb4 d4:2',
  i='D5 D5 Eb D5', a='D Gm D D Cm Gm Eb D', b='D Gm Cm D D Cm D/Gm D', c='D Gm D Gm/D', z='D Eb D5 D5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 5:1 | 0:0 3:0 5:0 6:1', gu='arp gut 52-72 r2 | 0:0 1:1 2:2 3:1 5:3 6:2 | 0:0 2:2 3:1 4:3 5:2 6:1', low='arp cspic 45-62 r1 | 0:0 1:0 2:1 3:0 4:1 5:2 6:1',
  hoof='kit frame 0:.6 ; tap 3:.4 5:.35 | frame 0:.6 5:.3 ; tap 3:.4 6:.3', k='kit frame 0:1 3:.6 5:.5 ; rim 2:.45 4:.4 6:.5 ; tamb 3:.25 5:.25 | frame 0:1 3:.6 ; rim 1:.3 2:.45 5:.5 6:.4 ; tamb 3:.25 5:.25',
  k2='kit war 0:1 3:.7 5:.6 ; frame 0:.5 4:.4 ; rim 1:.4 2:.55 4:.4 6:.6 ; clap 3:.45 5:.4 | war 0:1 3:.7 5:.8 ; sub 0:.5 ; rim 1:.4 2:.55 4:.5 6:.6 ; clap 3:.45 5:.4 ; tamb 1:.3 6:.35',
  f='kit war 0:1 3:.8 5:1 ; frame 0:.6 1:.5 2:.6 3:.7 4:.7 5:.8 6:.9 ; rim 1:.5 2:.6 4:.7 6:.9',
  form='''
  i : - / hoof / drone=ground:d2 wind dyn=.45>.6
  A : lead / hoof / drone=ground:d2 wind dyn=.7>.8
  A : lead+~cello-1 / k bas / dyn=.85>.95 fill=f
  C : chant-1 / k2 bas / dyn=.95
  C : chant-1+lute-1 / k2 bas gu / dyn=1>1.1 fill=f
  B : ~women+~viola / k2 bas low / pad=low dyn=1>1.15 fill=f rit=.3 hold=3
  A : ~low_rec / gu hoof / drone=ground:d2 tempo=.85 dyn=.55>.65
  B : tenor / gu / drone=ground:d2 wind tempo=.75 dyn=.5>.65
  i : - / k low / drone=ground:d2 dyn=.6>1 fill=f swell=scrape
  A : ~violins+lead / k2 bas low gu / pad=low dyn=1.05>1.15 fill=f
  B : ~women+~violins / k2 bas low / pad=low dyn=1.1>1.2 fill=f
  C : chant-1+shout / k2 bas low / dyn=1.15>1.2 fill=f
  A : ~violins+~men-1 / k2 bas low gu / pad=low with=B@~women dyn=1.2>1.35 fill=f rit=.35
  z : - / hoof / drone=ground:d2 wind dyn=.55>.3 tempo=.85''', end='war: sub: ground:d2 lead:d4 men:d3,a3 women:a4,d5', roll=.03)

piece('desert-28', 'The Well That Remembers Rain', 'lean over it after dark and it will tell you what the clouds used to say here',
  film=True, speed=.25, size=8, beat=2, key='A harm', hall=(2.8, .95), orn=.3, sway=.05, slow=1.7, air=1.5,
  A='e4:3 a4 b4:2 c5:2 | b4:3 a4 g#4:4 | a4:2 c5:2 d5:3 c5 | b4:6 -:2 | c5:3 d5 e5:2 c5:2 | d5:3 c5 a4:4 | f4:2 a4:2 b4:2 g#4:2 | a4:6 -:2',
  B='e5:6 f5:2 | e5:4 d5:4 | c5:2 d5:2 e5:2 a4:2 | b4:8 | f5:6 e5:2 | d5:4 a4:4 | c5:2 b4:2 a4:2 b4:2 | g#4:4 b4:4',
  E='c5:8 | c5:4 a4:4 | a4:8 | g#4:8 | a4:8 | f4:8 | e4:4 f4:4 | e4:8',
  i='A5 A5 Dm E', a='Am E Am/Dm E Am Dm F/E Am', b='Am C/Dm Am E F Dm Am/F E', z='Am Dm A5 A5',
  gu='arp gut 45-69 r4 | 0:0 1:2 2:3 4:4 6:3 | 0:0 2:2 3:3 5:4 6:2', hp='arp concert 45-79 r6 | 0:0 1:2 2:3 3:4 4:5 6:4 | 0:0 2:3 4:5 5:4', dr='arp kalimba 64-84 r4 | 3:2 | 5:3 7:1 | 1:4 | 6:2', bas='arp bass 31-50 r4 | 0:0 4:1 | 0:0 3:0 6:1', low='arp cspic 45-62 r1 | 0:0 2:1 3:0 4:2 6:1 7:0',
  far='kit tap 0:.2 5:.15', k='kit frame 0:.8 3:.35 6:.45 ; tap 2:.2 4:.3 7:.25 ; shake 0:.12 2:.1 4:.12 6:.1 | frame 0:.8 4:.4 7:.3 ; tap 2:.25 3:.2 6:.3 ; shake 0:.12 2:.1 4:.12 6:.1',
  k2='kit war 0:.9 3:.5 6:.6 ; sub 0:.6 ; frame 2:.4 4:.5 7:.45 ; rim 2:.25 4:.35 ; tamb 4:.25 | war 0:.9 3:.5 4:.5 6:.6 ; sub 0:.6 ; frame 2:.4 5:.45 7:.5 ; rim 2:.25 4:.35 ; tamb 4:.25', f='kit war 0:.9 4:.8 6:.9 ; frame 0:.5 1:.5 2:.6 3:.6 4:.7 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / dr far / drone=ground:a1 wind dyn=.4>.55
  A : ~low_rec / dr far / drone=ground:a1 dyn=.6>.7
  A : lute+~maids / gu k / bass dyn=.75>.85
  B : ~viola / gu k bas / pad=soft dyn=.85>.95 fill=f rit=.25 hold=2
  A : ~women+lute / k2 bas gu / pad=low dyn=.95>1.05 fill=f swell=scrape
  B : ~violins+~women / k2 bas low hp / pad=low with=E@~men-1 dyn=1.1>1.25 fill=f rit=.45 hold=5
  A : tenor / gu dr / drone=ground:a1 wind tempo=.85 dyn=.5>.6
  B : ~cello-1 / hp far / pad=hum tempo=.85 dyn=.55>.75 with=E@~maids rit=.2
  B+2 : ~women+~violins / k2 bas low hp / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.35 fill=f rit=.45 hold=3
  z+2 : - / dr far / wind pad=hum dyn=.45>.25 tempo=.8''', end='gut:b2,f#3,b3,d4,f#4 maids:b4 ground:b1', roll=.16)

piece('desert-29', 'The Night Market Closes When the Moon Does', 'saffron, brass lamps, a parrot that insults in six languages; by midnight nobody is selling and everybody is dancing',
  film=True, speed=.17, size=8, beat=2, key='D hijaz', lilt=(0, .04), hall=(1.8, .85), orn=.35, sway=.015, slow=1.4, air=2.5,
  A='d5:2 eb5 d5 c5:2 bb4 a4 | bb4:2 c5 bb4 a4:2 g4 f#4 | g4 a4 bb4 a4 g4 f#4 eb4 f#4 | a4:6 -:2 | d5:2 eb5 d5 f#5:2 eb5 d5 | c5:2 d5 c5 bb4:2 a4 g4 | f#4 g4 a4 bb4 a4 g4 f#4 eb4 | d4:6 -:2',
  B='g5:3 f#5 eb5:2 d5:2 | c5:3 d5 eb5:4 | d5:3 c5 bb4:2 a4:2 | bb4:2 a4:2 g4:4 | g5:3 f#5 eb5:2 d5:2 | c5:3 d5 eb5:2 f#5:2 | g5 f#5 eb5 d5 c5 bb4 a4 g4 | a4:6 -:2',
  C='d4 d4 -:2 f#4 g4 a4:2 | bb4 a4 g4 f#4 g4:2 -:2 | d4 d4 -:2 f#4 g4 a4:2 | c5 bb4 a4 g4 a4:2 -:2',
  E='bb4:8 | g4:8 | f#4:8 | g4:8 | bb4:8 | g4:4 eb4:4 | g4:4 eb4:4 | f#4:8',
  i='D5 D5 Eb D5', a='D Gm Gm/Eb D D Cm/Gm D/Eb D', b='Gm Cm D Gm Gm Cm Gm/Cm D', c='D Gm D Cm/D', z='D Eb D5 D5',
  gu='arp gut 45-69 r2 | 0:0 1:2 3:3 4:1 6:2 7:3 | 0:0 1:1 3:2 4:0 5:3 6:2', bas='arp bass 31-50 r2 | 0:0 1:0 4:0 6:1 | 0:0 3:1 4:0 6:0', sp='arp bspic 28-43 r1 | 0:0 1:0 4:0 6:1', cs='arp cspic 45-62 r1 | 0:0 1:1 2:0 3:2 4:0 5:1 6:2 7:0', asp='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:3 6:1 7:2',
  one='kit frame 0:.5 4:.45 ; rim 1:.25 3:.25 6:.3', k='kit frame 0:.9 4:.7 ; rim 1:.4 3:.4 6:.45 ; tap 2:.2 5:.2 7:.25 ; shake 0:.15 2:.12 4:.15 6:.12 | frame 0:.9 4:.7 ; rim 1:.4 3:.4 6:.45 7:.35 ; tap 2:.2 5:.25 ; tamb 6:.25',
  k2='kit war 0:1 4:.8 ; frame 1:.5 3:.5 6:.55 ; rim 1:.4 3:.4 6:.5 7:.35 ; clap 2:.3 6:.5 ; tamb 0:.25 2:.2 4:.25 6:.35 | war 0:1 3:.45 4:.8 ; frame 1:.5 6:.55 ; tenors 5:.45 7:.55 ; rim 1:.4 3:.4 6:.5 ; clap 2:.3 6:.5 ; tamb 0:.25 2:.2 4:.25 6:.35',
  solo='kit frame 0:.9 4:.7 ; rim 1:.4 2:.25 3:.45 5:.3 6:.5 7:.35 | frame 0:.8 3:.5 4:.7 6:.5 ; rim 1:.45 2:.35 5:.45 7:.5 ; clap 6:.4 | tenors 0:.6 3:.5 4:.6 ; rim 1:.4 2:.4 5:.4 6:.5 7:.5 ; frame 0:.8 6:.6 | war 0:1 3:.8 6:.9 ; frame 1:.6 2:.6 4:.7 5:.7 7:.9 ; clap 0:.5 3:.5 6:.6',
  f='kit war 0:1 3:.8 6:1 ; frame 0:.6 1:.6 2:.7 3:.7 4:.8 5:.8 6:.9 7:1 ; clap 3:.5 6:.6',
  form='''
  i : - / one gu / drone=ground:d2 dyn=.5>.65
  A : lead / one gu / drone=ground:d2 dyn=.7>.8
  A : lead+fiddle / k bas gu / dyn=.85>.95 fill=f
  B : ~viola+tin / k bas gu / dyn=.9>1 fill=f
  C : chant-1 / k bas / dyn=.95>1
  C : chant-1+shout / k2 bas cs / dyn=1.05>1.1 fill=f
  A : fiddle+tin / k2 bas cs gu / dyn=1.1>1.15 fill=f rit=.3 hold=4
  B : ~low_rec / gu / drone=ground:g1 wind tempo=.68 dyn=.45>.6
  i : - / solo / dyn=.65>1.1
  A : lead+fiddle / k2 sp cs gu / dyn=1.05>1.15 fill=f tempo=1.05
  B : ~women+~violins / k2 sp cs asp gu / pad=low with=E@~men-1 dyn=1.15>1.25 fill=f tempo=1.05
  A+2 : ~violins+fiddle+lead / k2 sp cs asp gu / pad=low with=C@chant-1 dyn=1.25>1.35 fill=f tempo=1.12
  z+2 : - / one gu / drone=ground:e2 wind dyn=.5>.3 tempo=.85''', end='war: clap: gut:e2,b2,e3,g#3,b3,e4 lead:e5 men:e3,b3', roll=.03)
