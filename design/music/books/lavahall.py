"""The lava hall: big skins, low strings that boil, didgeridoo, brass, balafon; heat with a pulse."""
from studio import piece

piece('lavahall-4', 'The Salamander’s Wedding', 'dress: optional; footwear: advised against',
  speed=.168, size=8, beat=2, key='A phrygian', lilt=(0, .05), hall=(1.5, .9), orn=.4,
  A='e5:2 a5 g5 f5:2 e5 d5 | c5:2 e5 d5 bb4:4 | a4:2 c5 e5 f5 e5 c5 a4 | bb4:2 d5:2 f5:4 | e5:2 a5 g5 f5:2 g5 a5 | bb5:2 a5 g5 f5:2 d5:2 | c5 e5 g5 e5 d5 c5 bb4 d5 | a4:6 -:2',
  B='a5:3 a5 bb5 a5 g5 a5 | f5:3 g5 f5:2 d5:2 | g5:3 g5 a5 g5 f5 g5 | e5:3 f5 e5:2 c5:2 | f5:3 f5 g5 f5 e5 f5 | d5:3 e5 d5:2 bb4:2 | c5 e5 a5 g5 f5 d5 bb4 d5 | a4:6 -:2',
  a='Am C/Bb Am Bb Am Bb C/Bb Am', b='Am Bb C C F Bb Am/Bb Am', i='Am Bb Am Bb',
  l='hand lute | 0b 2s 3s.6 4f 5s.4 6s 7s.6', bal='arp balafon 61-85 r1 | 0:0 1:2 3:1 4:3 6:2 7:1 | 0:1 2:3 3:2 5:1 6:3', mb='arp mbira 47-69 r2 | 0:0 3:2 4:1 6:3 | 0:0 2:2 3:3 6:1', cs='arp cspic 33-52 r1 | 0:0 3:0 4:1 6:0 | 0:0 1:0 3:1 6:2', zt='arp zither 57-81 r1.5 | 2:2 3:3 6:4 | 1:1 2:3 5:4 7:2',
  k='kit tumba 0:1 3:.5 4:.4 6:.7 ; conga 2:.5 7:.5 ; shake 0:.5 1:.3 2:.5 3:.3 4:.5 5:.3 6:.5 7:.3', k2='kit tumba 0:1 3:.6 6:.8 ; conga 2:.6 4:.7 7:.6 ; quinto 1:.3 5:.5 ; giant 0:.5 ; tamb 2:.5 6:.6 ; clap 4:.4 ; shake 0:.5 1:.3 2:.5 3:.3 4:.5 5:.3 6:.5 7:.3', f='kit quinto 0:.7 1:.5 3:.7 5:.8 6:.6 7:.9 ; tumba 0:1 2:.7 4:.9 6:.8 ; giant 4:.6',
  form='''
  i : - / k / drone=drone:a1 dyn=.6
  i : - / mb k / drone=drone:a1 dyn=.8
  A : oboe / mb k / bass=bass:0,6
  A : oboe+recorder / l bal k2 / bass=bass:0,6 fill=f
  B : fiddle / l mb cs k2 / bass=bass:0,6
  B : trumpet-1+fiddle / l bal cs k2 / bass=bass:0,6 pad=soft fill=f
  A : ~cello-1 / mb zt / pad=trem dyn=.75
  A : balafon>gut>kstac>pluck / k / drone=cello:a2,e3 orn=0
  B : violins+oboe / l zt cs k2 / bass=bass:0,6 pad=soft 2nd=clarinet fill=f
  A+2 : fiddle+recorder+clarinet-1 / l bal mb cs k2 / bass=bass:0,6 pad=soft
  B+2 : violins+trumpet-1 / l bal zt cs k2 / bass=bass:0,6 pad=low fill=f
  A+2 : violins+oboe+recorder / l mb bal cs k2 / bass=bass:0,6 pad=low
  A : oboe / mb k / drone=drone:a1 dyn=.65''', end='lute', roll=.02)

piece('lavahall-5', 'Basalt', 'it was in no hurry when it was liquid either',
  speed=.44, size=6, beat=2, key='C minor', hall=(2.9, .75), sway=.08, orn=0., air=.5, tail=5,
  A='g4:4 c5:2 | bb4:3 ab4 f4:2 | ab4:4 eb5:2 | d5:6 | c5:4 ab4:2 | bb4:3 g4 eb4:2 | f4:2 ab4:2 d4:2 | g4:6',
  B='eb5:4 g5:2 | f5:3 eb5 c5:2 | db5:4 ab4:2 | c5:6 | bb4:4 eb5:2 | d5:3 bb4 g4:2 | ab4:2 f4:2 b4:2 | c5:6',
  a='Cm Bb/Bb/Fm Ab Gm Ab Eb Fm/Fm/D G'.replace('/D ', '/Bb '), b='Cm F/F/Cm Db Fm Eb Gm Fm/Fm/G Cm', i='Cm Ab Fm G',
  bo='arp btrem 24-40 r5 | 0:0 | -', tb='arp tuba 31-47 r5 | 0:0 | - | 3:1 | -', hp='arp concert 36-75 r6 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:3 4:4', cr='arp apizz 50-67 r1 | - | 4:1 | 2:2 5:1 | -', vb='arp vibes 55-79 r6 | 0:2 | 3:1',
  k='kit giant 0:.5 | boom 0:.3 ; giant 4:.25', k2='kit giant 0:.6 4:.35 ; boom 0:.3 ; sticks 2:.25 5:.25 ; shack 2:.2',
  form='''
  i : - / bo k / drone=drone:c2 dyn=.5
  A : ~bone / bo hp / 
  A : ~cello+bone / hp cr k / pad=soft
  B : ~horn / hp tb k2 / pad=trem bass
  A : ~low_rec / vb bo / pad=dark dyn=.7
  B : ~violins+horn-1 / hp tb cr k2 / pad=brass bass swell
  A : ~viola+bassoon-1 / hp vb k / pad=soft dyn=.8
  i : - / bo k / drone=drone:c2 dyn=.45''', end='concert', roll=.2)

piece('lavahall-6', 'Hammers of the Under-Smiths', 'they work in threes; the mountain keeps the fourth beat for itself',
  speed=.2, size=8, beat=2, key='E dorian', hall=(1.8, .85), orn=.1, sway=.02, stage=dict(anvil=(.55, 5., .9)),
  A='e4:3 g4 b4:4 | a4:3 f#4 d4:4 | g4:3 b4 e5:4 | d5:3 c#5 b4:4 | e5:3 g5 f#5:2 e5:2 | d5:3 b4 a4:4 | c#5:2 e5:2 a4:2 c#5:2 | b4:6 -:2',
  B='b4:2 e5:2 g5:4 | f#5:2 e5:2 a4:4 | b4:2 d5:2 g5:4 | a5:2 f#5:2 d5:4 | g5:2 e5:2 b5:4 | a5:2 e5:2 c#5:4 | d5:2 f#5:2 e5:2 d5:2 | e5:6 -:2',
  a='Em D Em G Em D A Em', b='Em A G D Em A D Em', i='Em D Em A',
  cs='arp cspic 40-59 r1 | 0:0 1:0 2:0 4:1 5:0 6:0 | 0:0 1:0 2:1 4:0 5:0 6:2', bs='arp bspic 28-46 r1 | 0:0 4:0 | 0:0 3:0 4:1', br='arp bstac 43-59 r1 | - | 6:1 7:2 | - | 4:0 6:2', vs='arp aspic 58-74 r1 | 1:1 2:2 5:1 6:3 | 0:2 2:1 5:3 7:2', hp='arp harp 52-83 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  k='kit anvil 0:.15 1:.08 2:.1 ; giant 0:.5 4:.4', k2='kit giant 0:.7 4:.5 ; anvil 0:.18 1:.1 2:.14 6:.08 ; brake 4:.5 6:.4 ; sticks 0:.4 2:.4 4:.5 6:.4 ; shack 0:.5 2:.4 4:.5 6:.4', f='kit giant 0:.7 1:.4 2:.5 4:.7 5:.5 6:.6 7:.7 ; brake 2:.5 4:.6 6:.7',
  form='''
  i : - / k / dyn=.6
  i : - / cs k / dyn=.8
  A : ~horn-1 / cs k / 
  A : ~horn-1+bone-1 / cs bs k2 / bass fill=f
  B : ~viola / cs vs k2 / bass=bass:0,4
  A : clarinet / vs bs k / bass
  B : ~violins / cs vs br k2 / bass=bass:0,4 pad=soft fill=f
  A : ~cello-1 / hp / pad=high dyn=.75
  B : ~warm / hp vs / pad=brass dyn=.85 swell
  A : bstac-1>gstac-1>kstac>marimba / k / bass orn=0
  A : ~trumpet+horn-1 / cs bs vs k2 / bass=bass:0,4 pad=soft fill=f
  B : ~violins+trumpet / cs vs br hp k2 / bass=bass:0,4 pad=brass ans=horn:52-64
  A : ~violins+horn-1+bone-1 / cs bs vs br k2 / bass=bass:0,4 pad=low
  i : - / cs k / dyn=.6''', end='pizz', roll=.03)

piece('lavahall-7', 'Embers Tell Stories', 'each one very short',
  speed=.29, size=9, beat=3, key='F dorian', cut=3, lilt=(0, .05, .02), hall=(1.9, .95), orn=.2, sway=.05,
  A='c5:3 eb5:2 f5 ab5:3 | g5:2 f5 eb5:3 c5:3 | bb4:3 d5:2 eb5 f5:3 | c5:6 -:3 | ab5:3 g5:2 f5 eb5:3 | f5:2 d5 bb4:3 f4:3 | g4:3 bb4:2 c5 eb5:3 | c5:6 -:3',
  B='f5:3 c5:3 ab4:3 | bb4:3 d5:3 f5:3 | eb5:3 g5:3 bb5:3 | ab5:6 -:3 | g5:3 eb5:3 c5:3 | f5:3 ab5:3 d5:3 | eb5:3 c5:3 bb4:3 | c5:6 -:3',
  a='Fm Cm Bb Fm Fm/Fm/Cm Bb Cm/Eb Fm', b='Fm Bb Eb Fm Cm Bb/Fm/Bb Cm/Cm/Eb Fm', i='Fm Bb Fm Cm',
  gt='arp gut 41-65 r3 | 0:0 2:2 3:3 5:2 6:4 8:3 | 0:0 1:1 3:2 6:3 7:2', kl='arp kalimba 60-80 r3 | 1:1 4:2 5:3 | 2:2 7:1 8:3 | - | 0:3 4:1', sp='arp xylo 74-94 r1 | - | 7:2 8:3 | - | 4:3 5:1', hp='arp harp 46-82 r4 | 0:0 1:2 2:3 3:4 4:5 6:4', mb='arp mbira 47-66 r4 | 0:0 3:1 6:2 | 0:0 5:2 6:1',
  k='kit tumba 0:.7 6:.4 ; quinto 3:.3 8:.3 ; shake 0:.3 3:.3 6:.3', k2='kit tumba 0:.8 5:.4 6:.6 ; conga 3:.5 8:.5 ; quinto 2:.3 7:.3 ; shack 0:.4 3:.3 6:.4 ; giant 0:.3',
  form='''
  i : - / gt / dyn=.6
  A : clarinet / gt k / 
  A : low_rec+pluck / gt mb k / pad=soft
  B : ~viola / hp kl k2 / bass pad=soft
  A : kalimba>ocarina>gut>warm-1 / mb k / drone=drone:f2 orn=0
  B : ~violins / hp gt k2 / bass=bass:0,6 pad=low ans=clarinet:55-67
  A : ~cello-1 / kl sp / pad=dark dyn=.75
  B : ~oboe+clarinet-1 / hp mb kl k2 / bass=bass:0,6 pad=soft
  A : fiddle+low_rec / gt mb sp k2 / bass=bass:0,6 pad=low 2nd=clarinet
  i : - / gt k / dyn=.55''', end='gut', roll=.08)

piece('lavahall-8', 'The Bridge of One Stone', 'cross quickly, thank it loudly',
  speed=.22, size=5, beat=5, key='G minor', cut=1, hall=(2., .85), orn=.05, sway=.02,
  A='d5:3 g5:2 | f5:3 d5:2 | eb5:3 c5:2 | d5:5 | bb4:3 d5:2 | c5:3 a4:2 | bb4:3 g4:2 | a4:5 | d5:3 g5:2 | bb5:3 a5:2 | g5:3 eb5:2 | f5:5 | eb5:3 c5:2 | d5:3 bb4:2 | a4:3 f#4:2 | g4:5',
  B='bb5:3 g5:2 | a5:3 f5:2 | g5:3 eb5:2 | f5:5 | eb5:3 g5:2 | d5:3 f5:2 | c5:3 eb5:2 | d5:5 | c5:3 eb5:2 | f5:3 a5:2 | bb5:3 g5:2 | eb5:5 | c5:3 a4:2 | bb4:3 d5:2 | c5:3 f#4:2 | g4:5',
  a='Gm Bb Cm Gm Gm F Gm F Gm Gm Eb Bb Cm Gm D Gm', b='Gm F Eb Bb Eb Bb Cm Gm Cm F Gm Cm F Bb D7 Gm', i='Gm Gm Eb F Gm Gm Eb D',
  o1='arp cspic 31-50 r1 | 0:0 1:0 2:1 3:0 4:0 | 0:0 2:1 3:0 4:2', o2='arp vspic 58-77 r1 | 0:1 2:2 3:1 4:3 | 1:2 3:1 4:2', br='stab bstac:46-58 hstac:53-65 | 0:.7 | - | 3:.6 | -', hp='arp concert 43-82 r3 | 0:0 1:2 2:3 3:4 4:5', bs='arp bspic 28-47 r1 | 0:0 3:0 | 0:0 3:1',
  k='kit giant 0:.7 3:.5', k2='kit giant 0:.8 3:.6 ; sticks 2:.4 4:.5 ; tumba 0:.4 3:.4 ; shack 0:.5 1:.3 2:.4 3:.5 4:.4 ; brake 3:.3', f='kit giant 0:.8 1:.5 2:.6 3:.9 4:.7 ; sticks 1:.5 4:.7',
  form='''
  i : - / o1 k / dyn=.65
  A : ~clarinet / o1 k / 
  A : ~viola+clarinet / o1 bs k2 / bass fill=f
  B : ~violins / o1 o2 bs k2 / bass pad=soft
  A : ~horn-1 / hp / pad=trem dyn=.7
  A : ~cello / hp bs k / pad=high dyn=.85 swell
  B : ~trumpet-1 / o1 o2 br k2 / bass pad=soft fill=f
  A : ~violins+horn-1 / o1 o2 bs br k2 / bass pad=brass
  B : ~violins+oboe+trumpet-1 / o1 o2 hp br k2 / bass pad=low
  A : ~clarinet / o1 k / dyn=.65''', end='harp', roll=.04)

piece('lavahall-9', 'Steam Whistles for the Cook', 'soup of the day: day',
  speed=.187, size=6, beat=3, key='D major', lilt=(0, .1, .03), hall=(1.3, 1.), orn=.45,
  A='a4 d5 f#5 a5:2 f#5 | g5:2 e5 c#5:3 | b4 d5 g5 b5:2 g5 | a5:3 f#5:3 | d5 f#5 a5 d6:2 a5 | b5:2 g5 e5:3 | f#5 e5 d5 c#5 e5 a4 | d5:3 -:3',
  B='f#5:2 f#5 e5 d5 e5 | f#5:2 d5 b4:3 | g5:2 g5 f#5 e5 f#5 | g5:2 e5 b4:3 | a5:2 a5 g5 f#5 g5 | a5:2 f#5 d5:3 | e5 g5 b5 a5 g5 c#5 | d5:3 -:3',
  a='D A G D D G/Em/Em A D', b='D Bm Em Em D D A D', i='D A D A',
  l='hand lute | 0b 2s.7 3f 5s.7', bn='arp gstac 38-57 r1 | 0:0 3:1 | 0:0 2:2 3:1', bal='arp balafon 62-86 r1 | 1:1 2:2 4:3 5:1 | 0:0 2:3 3:2 5:1', pi='arp piccolo 74-88 r1 | - | - | 4:2 5:3 | -', cs='arp cspic 38-57 r1 | 0:0 1:0 2:1 3:0 5:2', st='stab hstac:54-66 kstac:60-72 | 2:.5 5:.7 | 3:.6 5:.6',
  k='kit slit 0:.7 3:.5 ; block 2:.3 5:.4', k2='kit cajon 0:.9 3:.6 ; slap 2:.4 5:.6 ; slit 0:.4 3:.4 ; brake 2:.3 5:.35 ; tamb 3:.5 ; shake 0:.5 1:.3 2:.4 3:.5 4:.3 5:.4', f='kit slap 0:.6 1:.5 2:.7 3:.6 4:.8 5:.9 ; cajon 0:1 3:.9 ; brake 5:.6',
  form='''
  i : - / bn k / dyn=.65
  A : bassoon-1 / bn k / 
  A : ocarina-1+bassoon-1 / l bn k / bass=bass:0,3 fill=f
  B : clarinet / l bal k2 / bass=bass:0,3
  A : fiddle+piccolo-1 / l bn st k2 / bass=bass:0,3 fill=f
  B : gstac-1>ostac>fstac>xylo / bn k / orn=0
  A : ~low_rec / bal / pad=high dyn=.75
  B : ~cello / bal pi / pad=trem dyn=.85 swell
  A+2 : pluck+clarinet / l bn k2 / walk
  B+2 : recorder+fiddle / l bal st cs k2 / bass=bass:0,3 pad=soft fill=f
  A+2 : violins+oboe / l bn cs st k2 / bass=bass:0,3 pad=soft 2nd=clarinet
  B+2 : violins+piccolo-1+clarinet-1 / l bal cs st pi k2 / bass=bass:0,3 pad=low fill=f
  A+2 : fiddle+recorder+trumpet-1 / l bn bal st k2 / bass=bass:0,3 pad=low
  A : bassoon-1 / bn k / dyn=.65''', end='lute', roll=.02)
