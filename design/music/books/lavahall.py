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
  a='Cm Bb/Bb/Fm Ab Gm Ab Eb Fm/Fm/Bb G', b='Cm F/F/Cm Db Fm Eb Gm Fm/Fm/G Cm', i='Cm Ab Fm G',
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

piece('lavahall-10', 'The Bellows-Boy Whistles', 'he is nine, he is sooty, and he keeps better time than the hammers',
  speed=.17, size=8, beat=2, key='A mixo', lilt=(0, .08), hall=(1.3, 1.), orn=.35,
  A='a5 e5 c#5 e5 a5:2 g5:2 | f#5 d5 a4 d5 f#5:2 e5:2 | g5 f#5 e5 d5 b4 d5 g5 b5 | a5 g5 e5 c#5 e5:4 | a5 e5 c#5 e5 a5:2 c#6:2 | b5 g5 d5 g5 b5:2 a5:2 | f#5 a5 g5 f#5 e5 g5 f#5 e5 | a4:2 c#5:2 a4:4',
  B='e5:2 a5:2 c#6:3 b5 | a5:2 f#5:2 d5:4 | g5:2 b5:2 d6:3 c#6 | b5:2 g5:2 e5:4 | c#6:2 a5:2 e5:3 f#5 | g5:2 d5:2 b4:4 | d5 e5 f#5 a5 g5 f#5 e5 g5 | a5:6 -:2',
  a='A D G A A G D/Em A', b='A D G Em A G D/Em A', i='A G D A',
  an='kit anvil 0:.4 3:.2 6:.3 ; brake 4:.35 | anvil 0:.4 2:.2 5:.25 ; brake 4:.35 7:.2', bs='arp bspic 28-46 r1 | 0:0 4:0 6:1', cs='arp cspic 40-57 r1 | 0:0 1:0 3:1 4:0 6:2 7:0', mb='arp marimba 50-73 r1.5 | 0:0 1:2 3:3 4:1 6:2 7:3', br='stab hstac:52-64 bstac:46-58 | 2:.5 6:.7 | 1:.4 3:.6 6:.7', l='hand lute | 0b 2s 3s.6 4f 6s 7s.6', hp='arp harp 46-81 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:5 7:4',
  k2='kit cajon 0:.9 3:.5 4:.7 ; slap 2:.5 6:.6 ; shake 0:.4 1:.2 2:.4 3:.2 4:.4 5:.2 6:.4 7:.3 ; anvil 6:.15', k3='kit giant 0:.6 4:.5 ; cajon 0:.8 3:.5 6:.4 ; brake 2:.35 6:.45 ; tamb 2:.4 6:.5 7:.3 ; shake 0:.4 2:.4 4:.4 6:.4', f='kit cajon 0:.9 1:.4 2:.7 3:.5 4:.9 6:.8 7:.7 ; brake 5:.4 7:.4 ; tamb 4:.6 6:.6',
  form='''
  A : piccolo-1 / an / dyn=.8
  A : piccolo-1 / bs an / fill=f
  A : tin+clarinet / l bs k2 / bass=bass:0,4
  B : fiddle / l cs k2 / bass=bass:0,4 fill=f
  A : bassoon-1 / mb bs k2 / bass
  B : ~horn-1 / hp cs k2 / bass=bass:0,4 pad=soft
  A : pluck>ostac>kalimba>glock / an / orn=0 dyn=.85
  B : ~cello-1 / hp mb / pad=high dyn=.85 with=A@piccolo-1
  A : fiddle+tin / l cs br k3 / bass=bass:0,4 pad=soft fill=f
  B : violins+trumpet-1 / hp cs br k3 / bass=bass:0,4 pad=low
  A+2 : violins+tin / l mb cs br k3 / bass=bass:0,4 pad=low 2nd=clarinet
  B+2 : violins+horn-1 / l hp cs br k3 / bass=bass:0,4 pad=brass fill=f
  A : piccolo-1 / bs an / dyn=.7''', end='gut', roll=.02)

piece('lavahall-11', 'Obsidian Remembers the Sea', 'it was a wave once, for one night only',
  speed=.37, size=8, beat=2, key='D phrygian', hall=(2.6, .85), sway=.07, orn=0., air=1.,
  A='a4:4 d5:4 | c5:3 bb4 a4:4 | g4:4 bb4:2 a4:2 | a4:8 | f5:4 eb5:4 | d5:3 c5 bb4:4 | g4:2 a4:2 bb4:2 c5:2 | d5:8',
  B='f5:3 g5 a5:4 | g5:3 f5 eb5:4 | d5:2 eb5:2 g5:4 | f5:8 | bb5:3 a5 g5:4 | f5:2 d5:2 bb4:4 | eb5:3 d5 c5:4 | d5:8',
  a='Dm F Gm Dm F/Cm Bb Gm/Cm Dm', b='F Eb Gm F Gm Bb Cm Dm', i='Dm Eb Dm Cm',
  wv='arp concert 38-82 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 | 0:0 2:2 4:4 6:3', gl='arp glass 69-85 r7 | - | 2:1 | - | 0:2', mb='arp mbira 45-66 r4 | 0:0 3:2 6:1 | 0:0 5:2', tr='arp btrem 28-43 r7 | 0:0 | -', kl='arp kalimba 62-81 r4 | 4:2 7:3 | - | 2:1 5:2 | -',
  k='kit mallet 0:.5 ; shack 4:.25', k2='kit mallet 0:.6 3:.3 6:.35 ; shack 0:.4 4:.35 ; tumba 2:.3 5:.35', k3='kit giant 0:.5 6:.3 ; mallet 3:.35 ; shack 0:.4 2:.25 4:.4 6:.3 ; triangle 4:.12',
  form='''
  i : - / tr gl / pad=dark dyn=.5
  A : ~low_rec / mb k / 
  A : ~clarinet-1+low_rec / mb kl k / pad=soft
  B : ~cello-1 / wv k2 / pad=high bass
  A : ~mute / tr gl mb / pad=dark dyn=.75
  B : ~violins / wv kl k3 / pad=low bass ans=horn:50-62 swell
  B : ~violins+trumpet-1 / wv mb k3 / pad=brass bass=bass:0,4 ans=bone:45-57
  A : ~bassoon / mb kl k / pad=glass
  i : - / tr gl / dyn=.45''', end='concert', roll=.18)

piece('lavahall-12', 'Seven Ways to Say Hot', 'the smiths have a word for each; this is the list, in order, and the last one is only a look',
  speed=.19, size=7, beat=2, key='E phrygian', hall=(1.4, .9), orn=.3, lilt=(0, .03),
  A='e5:2 f5:2 e5 d5 c5 | b4:2 d5:2 e5:3 | e5:2 g5:2 f5 e5 d5 | e5:4 b4:3 | c5:2 e5:2 g5 f5 e5 | d5:2 f5:2 a5:3 | g5 f5 e5 d5 c5 b4 d5 | e5:4 -:3',
  B='b5:2 a5:2 g5:3 | a5:2 g5:2 f5:3 | g5 f5 e5 d5 e5:3 | f5:4 c5:3 | a5:2 g5:2 e5:3 | f5:2 d5:2 a4:3 | b4 c5 d5 f5 e5 d5 f5 | e5:4 -:3',
  a='Em G Em Em C Dm G/F Em', b='Em F C F Am Dm G/F Em', i='Em F G F',
  dr='arp cspic 40-55 r1 | 0:0 2:0 4:1 5:0 | 0:0 1:0 2:1 4:0 6:1', gt='hand gut | 0b 2s 4f 5s.6 6s.8 | 0b 2s.6 3s 4f 6s', br='stab bstac:46-57 hstac:53-64 | - | 4:.6 5:.5 6:.7', zt='arp zither 55-79 r2 | 0:0 1:1 2:2 4:3 5:2 | 0:2 2:3 4:4 6:3', bl='arp balafon 52-73 r1 | 0:0 2:1 3:2 4:3 6:1', hp='arp harp 45-80 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4',
  k='kit tumba 0:.9 4:.6 ; conga 2:.5 5:.5 6:.6', k2='kit tumba 0:1 4:.7 ; conga 2:.6 5:.5 6:.7 ; quinto 1:.3 3:.4 ; shake 0:.4 2:.4 4:.45 6:.35 ; clap 4:.4', k3='kit giant 0:.6 4:.5 ; tumba 0:.9 3:.4 4:.7 ; conga 2:.6 5:.6 6:.7 ; tamb 2:.4 4:.6 6:.4 ; anvil 0:.15 ; shake 0:.4 2:.4 4:.4 6:.4', f='kit tumba 0:1 2:.7 4:.9 6:.8 ; quinto 1:.5 3:.6 5:.8 ; clap 4:.5 6:.6',
  form='''
  i : - / dr k / dyn=.65
  A : oboe / dr k / drone=cello:e2
  A : oboe+pluck / gt dr k / fill=f drone=cello:e2
  B : recorder / gt zt k2 / bass=bass:0,4
  A : fiddle / gt dr bl k2 / bass=bass:0,4 fill=f
  B : ~horn / hp zt / pad=soft dyn=.8
  A : wail>pluck>mute>gut / k2 / drone=cello:e2 orn=.1
  B : ~cello-1 / hp bl k / pad=high
  A : violins+oboe / gt dr br k3 / bass=bass:0,4 pad=soft fill=f
  B : violins+recorder / gt hp zt br k3 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : fiddle+violins+trumpet-1 / gt dr bl br k3 / bass=bass:0,4 pad=low fill=f
  A+2 : oboe / dr k / drone=cello:e2 dyn=.65''', end='gut', roll=.03)

piece('lavahall-13', 'Mother of Furnaces', 'she was lit before the kingdom, and she does not care for the new chimney',
  speed=.3, size=8, beat=2, key='G minor', hall=(2.3, .8), sway=.04, orn=.05, air=1.,
  G='g2:4 d3:4 | eb3:4 d3:4 | c3:4 g3:4 | d3:8',
  A='bb4:4 d5:3 c5 | c5:2 bb4:2 a4:4 | g4:3 a4 bb4:2 eb5:2 | d5:8 | g5:4 f5:3 d5 | eb5:2 c5:2 a4:4 | c5:2 bb4:2 g4:2 eb4:2 | f#4:8',
  B='d5:3 eb5 f5:2 d5:2 | c5:3 d5 eb5:4 | eb5:3 f5 g5:2 c5:2 | d5:6 a4:2 | bb4:3 c5 d5:2 g5:2 | a5:3 g5 f#5:4 | g5:2 eb5:2 c5:2 bb4:2 | a4:8',
  C='g5:4 bb5:4 | a5:3 g5 f#5:4 | g5:4 eb5:4 | d5:8 | bb4:2 d5:2 g5:4 | c6:3 bb5 a5:4 | g5:2 f5:2 eb5:2 c5:2 | d5:8',
  g='Gm Eb/D Cm D', a='Gm Eb/D Cm D Gm Eb/D Cm D'.replace('Eb/D', 'F/D', 1).replace('Eb/D', 'Cm/D'), b='Gm Cm Cm D Gm D Cm D', c='Gm D Eb D Gm D Eb/Cm D',
  hh='arp bspic 31-46 r1 | 0:0 4:0 | 0:0 3:0 4:1', cs='arp cspic 43-58 r1 | 0:0 2:0 3:1 4:0 6:1 7:2', br='arp bstac 43-58 r1 | - | 4:0 6:1 7:2', hp='arp concert 43-82 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5', og='arp organ 55-70 r2 | 0:1 4:2',
  k='kit mallet 0:.6 4:.3', k2='kit giant 0:.6 4:.4 ; anvil 6:.15 ; shack 2:.3 6:.35', k3='kit giant 0:.8 3:.4 4:.6 ; mallet 6:.4 ; anvil 2:.15 6:.22 ; rope 0:.4 2:.25 3:.3 4:.45 6:.35 7:.3 ; shack 0:.4 2:.4 4:.4 6:.4',
  form='''
  G : bassoon / k / dyn=.6 orn=0
  A : ~viola / hh k / 
  A : ~clarinet-1+viola / hh og k2 / pad=soft
  B : ~horn / hh cs k2 / pad=low bass
  C : ~violins / hp cs k2 / pad=low bass=bass:0,4 ans=bone:46-58
  A : ~cello / og / pad=dark dyn=.75 with=B@~oboe-1
  B : ~trumpet-1+horn / hh cs br k3 / pad=soft bass=bass:0,4 swell
  C : ~violins+trumpet-1 / hp hh cs br k3 / pad=brass bass=bass:0,4 ans=bone:46-58
  G : bassoon / k / dyn=.6 orn=0''', end='concert', roll=.1)

piece('lavahall-14', 'A Dwarf Attempts a Waltz', 'the boots are wrong and the count is wrong and nobody who saw it will ever be as happy again',
  speed=.24, size=6, beat=2, key='C major', lilt=(0, .05), hall=(1.3, .95), orn=.25,
  A='g4:2 c5:2 e5:2 | d5:3 c5 a4:2 | b4:2 d5:2 f5:2 | e5:4 -:2 | a4:2 c5:2 f5:2 | e5:3 d5 c5:2 | b4 a4 g4 a4 b4 d5 | c5:4 -:2',
  B='e5:2 g5:2 g5:2 | f5:3 e5 d5:2 | d5:2 f5:2 f5:2 | e5:3 d5 c5:2 | c5:2 a5:2 a5:2 | g5:3 e5 c5:2 | d5 e5 f#5 a5 g5 f#5 | g5:4 -:2',
  C='a4:4 e5:2 | c5:4 a4:2 | d5:4 f5:2 | e5:6 | f5:4 d5:2 | e5:4 c5:2 | b4:2 c5:2 d5:2 | g#4:6',
  a='C Dm G C F C G C', b='C Dm G C F C D G', c='Am Am Dm Am Dm Am G E', i='C G C G',
  om='arp tuba 29-47 r1 | 0:0 | 0:1', pa='stab bstac:48-60 hstac:55-67 | 2:.6 4:.6', pz='arp apizz 53-70 r1 | 2:1 4:2 | 2:2 4:1 5:3', bn='arp gstac 41-58 r1 | 0:0 2:1 4:2 | 0:0 2:2 4:1', hp='arp harp 48-82 r3 | 0:0 1:1 2:2 3:3 4:4 5:3', an='arp glock 79-100 r1.5 | - | 4:2 | - | 2:1 3:2 4:3',
  k='kit giant 0:.5 ; anvil 2:.15 4:.18', k2='kit giant 0:.6 ; tamb 2:.4 4:.5 ; brake 2:.3 4:.35 ; tap 2:.4 4:.45 5:.3', k3='kit giant 0:.7 3:.3 ; tamb 2:.5 4:.6 ; anvil 4:.2 ; clap 2:.35 4:.4 ; tap 1:.3 2:.5 4:.5 5:.4',
  form='''
  i : - / om k / dyn=.7
  A : tuba / k / dyn=.85 orn=0
  A : tuba+bone-1 / om pa k / orn=0
  B : bassoon+horn-1 / om pa k2 / bass
  A : clarinet / bn pz k2 / bass
  C : ~cello-1 / hp / pad=high dyn=.85
  C : ~violins / hp pz k2 / bass pad=soft with=C@~cello-1
  A : glock>tuba>piccolo-1>gstac-1 / k / orn=0
  B : fiddle+recorder / om pz an k2 / bass pad=soft
  A : trumpet-1+horn-1 / om pa bn k3 / bass pad=soft
  B+2 : violins+trumpet-1 / hp om pa k3 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : violins+tin+tuba-1 / hp om pa an k3 / bass=bass:0,4 pad=low
  A : tuba / k / dyn=.7 orn=0''', end='horn', roll=.02)

piece('lavahall-15', 'Quench', 'red, orange, straw; the last note goes into the water',
  speed=.21, size=12, beat=3, key='F# dorian', cut=2, lilt=(0, .04, .02), hall=(1.9, .95), orn=.1,
  A='c#5:3 f#5:3 e5:3 c#5:3 | b4:3 d#5:3 f#5:6 | e5:3 c#5:3 a4:3 b4:3 | c#5:9 -:3 | a5:3 g#5:3 e5:3 c#5:3 | d#5:3 b4:3 f#4:6 | a4:3 b4:3 c#5:3 e5:3 | f#5:9 -:3',
  B='f#5:2 g#5 a5:3 g#5:2 f#5 e5:3 | d#5:2 e5 f#5:3 b4:6 | c#5:2 d#5 e5:3 a5:2 g#5 e5:3 | f#5:6 c#5:6 | a5:2 b5 c#6:3 b5:2 a5 g#5:3 | f#5:2 e5 d#5:3 b4:6 | c#5:2 e5 a5:3 g#5:2 e5 b4:3 | c#5:9 -:3',
  a='F#m B A F#m A B A/E F#m', b='F#m B A F#m A B A/E F#m', i='F#m B F#m A',
  o1='arp marimba 47-71 r2 | 0:0 1:2 2:3 3:1 4:3 5:2 6:0 7:2 8:4 9:3 10:2 11:1', o2='arp mbira 54-76 r3 | 0:0 4:2 6:1 10:3 | 1:1 3:3 7:2 9:0', cs='arp cspic 42-57 r1 | 0:0 3:0 5:1 6:0 9:1 11:0', hp='arp concert 44-86 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:5 10:4 11:3', br='stab hstac:52-64 bstac:45-57 | 3:.5 9:.7 | 3:.5 8:.4 9:.7',
  k='kit slit 0:.6 3:.3 6:.5 9:.35 ; shack 0:.3 6:.3', k2='kit tumba 0:.9 6:.6 ; conga 3:.4 5:.3 9:.5 11:.4 ; slit 0:.4 6:.4 ; shack 0:.4 3:.3 6:.4 9:.35 ; anvil 9:.12', k3='kit giant 0:.7 6:.5 ; tumba 0:.8 5:.4 6:.7 ; conga 3:.5 9:.6 11:.5 ; tamb 3:.4 9:.6 ; anvil 3:.15 9:.2 ; shake 0:.4 2:.2 3:.3 5:.2 6:.4 8:.2 9:.3 11:.3',
  form='''
  i : - / o1 k / dyn=.6
  A : ~clarinet / o1 k / 
  B : fiddle / o1 o2 k2 / bass=bass:0,6
  A : ~horn+clarinet / o2 cs k2 / bass=bass:0,6 pad=soft
  B : flute / o1 cs k2 / bass=bass:0,6
  A : ~cello / hp / pad=trem dyn=.75 swell
  B : violins / hp o2 cs k3 / bass=bass:0,6 pad=low ans=horn:51-63
  A : ~trumpet-1+violins / o1 cs br k3 / bass=bass:0,6 pad=brass with=B@flute
  A : marimba / k / dyn=.6 orn=0''', end='glock', roll=.08)

piece('lavahall-16', 'The Slow Red River', 'it has all the time in the world, and the world knows it',
  speed=.36, size=8, beat=2, key='E phrygian', hall=(2.4, .85), sway=.04, orn=0., air=1.,
  A='e4:6 f4:2 | g4:4 f4:2 e4:2 | d4:6 e4:2 | b3:8 | e4:4 a4:4 | g4:3 a4 f4:4 | e4:2 d4:2 f4:2 d4:2 | e4:8',
  B='b4:4 c5:4 | d5:6 c5:2 | a4:4 b4:4 | g4:8 | c5:4 e5:4 | d5:3 c5 b4:4 | a4:4 f4:4 | e4:8',
  a='Em Em/F Dm Em Am F Dm Em', b='Em G Am Em Am G F Em', i='Em F Em Dm',
  dg='arp tuba 28-41 r4 | 0:0 5:0 | 0:0 6:1', bb='arp btrem 28-40 r4 | 0:0 4:0', bl='arp balafon 52-72 r2 | 0:0 3:2 4:1 7:3 | 1:1 3:2 6:3', hp='arp concert 40-76 r5 | 0:0 1:1 2:2 3:3 4:4 | 0:0 3:3 5:5', gl='arp bowed 64-79 r7 | 0:1 | -',
  k='kit giant 0:.45 5:.25 | giant 0:.4 ; mallet 6:.3', k2='kit giant 0:.6 3:.3 5:.4 ; frame 2:.3 6:.35 ; shake 0:.2 2:.2 4:.2 6:.2 | giant 0:.6 6:.4 7:.3 ; frame 2:.3 4:.3',
  form='''
  i : - / dg k / dyn=.6 drone=e2
  A : ~bone / dg k / 
  A : ~horn+cello / dg bl k / pad=dark
  B : ~viola / bb bl k2 / bass pad=trem
  A : ~bassoon / dg gl k / dyn=.8
  B : ~cello+horn / hp bl k2 / bass pad=low ans=clarinet:53-65
  A : ~violins+bone / hp dg bl k2 / bass pad=brass with=B@~violins swell
  A : ~bone / dg k / dyn=.65''', end='concert', roll=.18)

piece('lavahall-17', 'Pepper Harvest', 'grown on the warm side of the volcano; the gloves are not optional',
  speed=.165, size=8, beat=2, key='A mixo', lilt=(0, .08), hall=(1.4, 1.), orn=.2,
  A='e5 c#5 a4 c#5 e5 g5 e5:2 | f#5 d5 a4 d5 f#5:2 e5:2 | g5 e5 c#5 e5 g5 a5 g5:2 | e5:6 -:2 | e5 c#5 a4 c#5 e5 g5 a5:2 | f#5 a5 f#5 d5 b4:2 d5:2 | c#5 e5 d5 b4 g4:2 b4:2 | a4:6 -:2',
  B='a5:2 g5 e5 g5:4 | f#5:2 e5 d5 e5:4 | g5:2 f#5 d5 b4:4 | d5 e5 g5 e5 c#5:4 | a5:2 g5 e5 g5:2 a5:2 | b5:2 a5 f#5 d5:4 | g5 f#5 e5 d5 b4 d5 e5 g5 | a5:6 -:2',
  a='A D A A A D/Bm A/G A', b='A D G A A D G A', i='A G D A',
  bl='arp balafon 57-79 r1 | 0:0 1:2 3:1 4:3 6:2 7:4 | 0:0 2:1 3:3 5:2 6:4', gt='hand gut | 0b 2s 3s.5 5s.7 6f', bs='arp bspic 33-49 r1 | 0:0 3:1 6:0 | 0:0 3:0 4:1 6:2', br='stab mute:60-72 bone:48-60 | 2:.6 5:.5 | 0:.6 3:.7', cl='arp clarinet 61-77 r1 | - | 3:1 4:2 6:3',
  k='kit conga 0:.6 3:.4 6:.5 7:.3 ; block 2:.3 5:.3', k2='kit tumba 0:.7 3:.45 6:.6 ; quinto 2:.4 4:.3 5:.4 7:.45 ; cabasa 0:.35 1:.15 2:.35 3:.15 4:.35 5:.15 6:.35 7:.2 ; brake 0:.2 3:.2 6:.25', f='kit quinto 0:.5 1:.5 2:.6 3:.7 5:.8 6:.8 ; tumba 4:.8 7:.9 ; brake 0:.25',
  form='''
  i : - / bl k / dyn=.65
  A : pluck / gt k / bass=bass:0,3,6
  A : flute-1+pluck / gt bl k / bass=bass:0,3,6
  B : trumpet-1 / gt bl k2 / bass=bass:0,3,6 fill=f
  A : balafon / k2 / bass=bass:0,3,6 orn=0
  B : clarinet+viola / gt bs k2 / pad=soft bass=bass:0,3,6
  A : fiddle / bl br k2 / bass=bass:0,3,6
  A : fstac>kstac>gstac>xylo / k / orn=0 fill=f bs
  A+3 : violins+trumpet-1 / gt bl br k2 / bass=bass:0,3,6
  B+3 : violins+tin / gt bl bs k2 / bass=bass:0,3,6 pad=low ans=bone:49-61
  A+3 : fiddle+clarinet / gt bl br cl k2 / bass=bass:0,3,6 pad=low
  A : pluck / gt k / bass=bass:0,3,6 dyn=.75''', end='gut', roll=.02)

piece('lavahall-18', 'The Anvil Dreams of Rain', 'cool, grey, patient, and not a hammer for miles',
  speed=.33, size=6, beat=2, key='G dorian', hall=(2.5, .95), sway=.08, orn=0.05, slow=1.5, air=1.,
  A='d5:4 bb4:2 | c5:3 d5 a4:2 | bb4:4 g4:2 | f4:6 | g4:2 a4:2 bb4:2 | c5:2 e5:2 d5:2 | c5:3 a4 f4:2 | g4:6',
  B='g5:4 f5:2 | e5:3 d5 c5:2 | d5:4 bb4:2 | a4:6 | eb5:4 d5:2 | c5:3 bb4 g4:2 | a4:2 bb4:2 c5:2 | d5:6',
  a='Gm F Gm Bb Gm C F Gm', b='Gm C Gm F Eb Cm F Gm', i='Gm F C Gm',
  rn='arp marimba 55-79 r3 | 0:0 1:2 2:1 3:3 4:2 5:4 | 0:1 1:3 2:2 3:4 4:3 5:2', hp='arp harp 43-79 r5 | 0:0 2:2 3:3 5:5 | 0:0 1:2 4:4', an='arp chime 67-79 r6 | 0:1 | - | - | -', gl='arp glass 72-86 r6 | 3:1 | -', pn='arp piano 43-70 r5 | 0:0 2:2 4:3',
  k='kit shack 0:.2 3:.15 | -', k2='kit mallet 0:.35 ; shack 0:.2 2:.12 4:.18 ; anvil 3:.05',
  form='''
  i : - / rn k / dyn=.55
  A : ~cello-1 / rn an / 
  A : ~low_rec+cello / rn pn k / bass
  B : ~viola / hp k2 / pad=high bass
  A : ~clarinet / pn gl k / pad=soft bass
  B : ~violins / hp rn k2 / pad=low bass ans=horn:50-62 swell
  A : ~horn-1+viola / hp rn an k2 / pad=glass bass
  A : ~cello-1 / rn / dyn=.65''', end='piano', roll=.18)

piece('lavahall-19', 'Chili for Forty Smiths', 'stir with the sword; the good one',
  speed=.17, size=8, beat=2, key='D dorian', lilt=(0, .2), hall=(1.3, 1.), orn=.15,
  A='d4:2 f4 a4 g4:2 f4 d4 | c4 d4 f4 g4 a4:4 | d4:2 f4 a4 c5:2 a4 g4 | f4 g4 f4 e4 d4:4 | a4:2 c5 d5 f5:2 d5 c5 | b4 a4 g4 b4 a4:4 | g4 a4 c5 a4 g4 f4 e4 c4 | d4:4 -:4',
  B='f5:2 e5 d5 a4:2 d5:2 | c5:2 a4 g4 c5:4 | f5:2 g5 f5 d5:2 a4:2 | g4 b4 d5 b4 g4:4 | f5:2 e5 d5 a5:2 f5:2 | g5:2 e5 c5 g4:4 | a4 c5 e5 g5 f5 e5 d5 c5 | d5:4 d4:4',
  a='Dm Dm/F Dm Dm Dm G/Dm C Dm', b='Dm C Dm G Dm C Am Dm', i='Dm C G Dm',
  bl='arp balafon 53-74 r1 | 0:0 1:1 3:2 4:3 6:2 7:1 | 1:2 2:3 4:1 5:2 7:4', bs='arp cspic 38-53 r1 | 0:0 3:1 4:0 7:2 | 0:0 2:0 4:1 6:2', br='stab hstac:53-65 bone:46-58 mute:60-72 | 2:.6 7:.4 | 2:.6 5:.6', gt='hand gut | 0b 2s 4f 6s',
  k='kit conga 0:.55 2:.25 3:.3 6:.45 7:.35 ; brake 4:.13', k2='kit tumba 0:.65 4:.4 7:.4 ; quinto 2:.45 3:.25 6:.5 ; frame 0:.6 4:.5 ; shake 0:.25 1:.15 2:.25 3:.15 4:.25 5:.15 6:.25 7:.18 ; anvil 6:.08', f='kit quinto 0:.5 1:.5 2:.6 3:.6 5:.8 6:.8 ; tumba 4:.8 7:.9 ; anvil 7:.12',
  form='''
  i : - / bs k / dyn=.65
  A : bassoon / bs k / 
  A : bone+bassoon / bs gt k / fill=f
  B : trumpet-1 / gt bl k2 / bass=bass:0,3,6
  A : balafon / k2 / bass=bass:0,3,6 orn=0
  B : clarinet / gt bs k2 / bass=bass:0,3,6 fill=f
  A+12 : fiddle / bs br bl k2 / 
  A : tuba / k bl / orn=.05
  B : ~horn / gt bl bs k2 / pad=soft fill=f
  B+2 : violins+trumpet-1 / gt bs bl k2 / bass=bass:0,3,6 pad=low
  A+14 : violins+clarinet / bs br bl k2 / bass=bass:0,3,6 pad=low
  A : bone+bassoon / bs gt k / dyn=.75''', end='gut', roll=.02)

piece('lavahall-20', 'The Glass Is Still Soft', 'you may change your mind for eleven more seconds',
  speed=.28, size=7, beat=2, key='F# phrygian', hall=(2.2, .9), sway=.04, orn=.05,
  A='c#5:4 b4:3 | a4:2 b4:2 g4:3 | f#4:4 a4:3 | c#5:7 | d5:4 e5:3 | c#5:2 b4:2 a4:3 | g4:4 b4:3 | f#4:7',
  B='f#5:4 e5:3 | d5:2 c#5:2 b4:3 | a4:4 d5:3 | c#5:7 | e5:4 g5:3 | f#5:2 d5:2 b4:3 | a4:2 g4:2 b4:3 | c#5:7',
  a='F#m G D F#m Bm F#m G F#m', b='D Bm D A Em Bm G F#m', i='F#m G Em F#m',
  gl='arp glass 69-85 r5 | 0:1 4:2 | 2:3', mb='arp marimba 49-71 r2 | 0:0 1:1 2:2 4:3 5:2 | 0:0 2:2 3:3 5:1', bb='arp bspic 30-42 r1 | 0:0 4:0 | 0:0 3:0 5:1', hp='arp concert 42-78 r4 | 0:0 1:1 2:2 3:3 4:4 5:5', vb='arp bowed 62-79 r6 | 0:1 | -',
  k='kit frame 0:.4 4:.25 ; shake 2:.12 5:.12', k2='kit giant 0:.5 4:.35 ; conga 2:.25 3:.18 5:.25 6:.3 ; shake 0:.2 1:.1 2:.16 3:.1 4:.2 5:.12 6:.16 ; brake 4:.08',
  form='''
  i : - / bb gl / dyn=.55
  A : ~cello / bb k / 
  A : ~clarinet / bb mb k / bass
  B : ~horn / hp k2 / bass pad=soft
  A : ~viola / mb gl k / bass pad=trem dyn=.85
  B : ~bone+cello / hp bb k2 / bass pad=dark
  A : ~oboe / mb vb gl k / bass dyn=.9
  B : ~violins / hp mb k2 / bass pad=low ans=bassoon:48-60
  A : ~violins+horn-1 / bb mb hp k2 / bass pad=low swell
  A : ~cello / bb gl / dyn=.6''', end='concert', roll=.14)

piece('lavahall-21', 'The Forge Goblin’s Birthday', 'he is given a hammer; he is always given a hammer',
  speed=.165, size=8, beat=2, key='C phrygian', lilt=(0, .09), hall=(1.5, .95), orn=.2,
  A='c5:2 db5 c5 g5:2 f5 eb5 | f5:2 eb5 db5 c5:4 | bb4:2 c5 db5 eb5:2 db5 c5 | db5 c5 bb4 ab4 g4:4 | c5:2 db5 c5 ab5:2 g5 f5 | g5:2 f5 eb5 f5:4 | eb5 db5 c5 bb4 db5 c5 bb4 g4 | c5:4 -:4',
  B='f5:3 g5 ab5 g5 f5:2 | eb5:3 f5 g5:4 | db5:3 eb5 f5 eb5 db5:2 | c5:3 bb4 c5:4 | f5:3 g5 ab5 bb5 c6:2 | bb5:3 ab5 g5:4 | f5 eb5 db5 f5 eb5 db5 bb4 db5 | c5:8',
  a='Cm Db/Cm Bbm Bbm/Cm Fm Eb/Fm Bbm Cm', b='Fm Cm Db Cm Fm Eb Bbm Cm', i='Cm Db Bbm Cm',
  bs='arp bstac 36-53 r1 | 0:0 3:1 4:0 6:2', gs='arp gstac 48-67 r1 | 0:0 1:1 3:2 4:1 6:2 | 0:2 2:1 3:0 5:1 7:2', bl='arp balafon 60-80 r1 | - | 4:1 5:2 6:3 7:2 | - | 4:3 5:1 6:2', hn='stab hstac:55-67 bone:43-55 | - | 6:.6 7:.4', l='hand gut | 0b 2s 4f 6s',
  k='kit anvil 0:.12 4:.08 ; conga 2:.3 3:.2 6:.35', k2='kit giant 0:.65 3:.35 4:.5 ; anvil 2:.09 6:.12 ; conga 1:.18 2:.35 5:.25 6:.4 7:.3 ; shake 0:.15 2:.15 4:.16 6:.15 ; clap 6:.25', f='kit conga 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 7:.8 ; anvil 4:.1 6:.14 ; giant 0:.6 4:.6',
  form='''
  i : - / bs k / dyn=.65
  A : clarinet / bs k / 
  A : bassoon+pluck / bs gs k / fill=f
  B : fiddle / l bs k2 / 
  A : trumpet-1 / bs gs hn k2 / fill=f
  B : ~horn / l bl k / bass=bass:0,3,6 pad=soft
  A : tuba>piccolo-1>bone>xylo / bs k / orn=.05
  B : ~viola+cello / l bs k / pad=high dyn=.9 fill=f
  A : recorder+clarinet / bs gs bl k2 / 
  B+2 : violins / l bs gs k2 / pad=low fill=f
  A+2 : violins+trumpet-1 / bs gs hn k2 / pad=low
  A+2 : fiddle+clarinet / l bs bl k2 / fill=f
  A : clarinet+pluck / bs k / dyn=.75''', end='gut', roll=.03)

piece('lavahall-22', 'Ash Falls Like the First Snow', 'the children catch it on their tongues, once',
  speed=.36, size=7, beat=2, key='F minor', hall=(2.8, .9), sway=.07, orn=.1, slow=1.5, air=1.,
  A='c5:4 ab4:3 | bb4:2 ab4:2 f4:3 | g4:4 bb4:3 | c5:7 | db5:4 c5:3 | ab4:2 bb4:2 c5:3 | bb4:2 g4:2 e4:3 | f4:7',
  B='f5:4 eb5:3 | db5:2 c5:2 ab4:3 | bb4:4 db5:3 | c5:7 | ab4:4 f5:3 | eb5:2 db5:2 bb4:3 | c5:2 db5:2 e5:3 | f5:7',
  a='Fm Fm Eb Ab Db Fm C Fm', b='Db Ab Bbm Ab Fm Bbm C Fm', i='Fm Db Bbm C',
  hp='arp concert 41-72 r5 | 0:0 1:1 2:2 4:3 | 0:0 2:2 3:3 5:4', gl='arp glass 72-87 r8 | - | 4:1 | - | 0:2', lo='arp bone 41-56 r5 | 0:0 | 0:0 4:1', kb='arp kalimba 60-80 r3 | 2:1 5:3 | - | 1:2 4:1 | -',
  k='kit shack 0:.09 4:.06 | shack 0:.09', k2='kit giant 0:.35 4:.2 ; shack 2:.07 6:.08 ; shake 3:.06',
  form='''
  i : - / hp / wind dyn=.5
  A : ~bassoon / hp k / 
  A : ~clarinet / hp kb k / bass=bass:0,4
  B : ~cello / hp lo k / pad=dark
  A : ~viola / hp gl k / bass=bass:0,4
  B : ~horn-1 / hp kb k2 / bass=bass:0,4 pad=soft
  A : ~violins / hp lo k2 / pad=low
  B : ~violins+cello / hp gl k2 / bass=bass:0,4 pad=low
  A : ~bassoon+flute / hp kb / wind dyn=.65''', end='concert', roll=.16)

piece('lavahall-23', 'Eleven Smiths, Ten Hammers', 'the eleventh keeps time, and complains',
  speed=.168, size=11, beat=2, key='D mixo', hall=(1.4, .95), orn=.1,
  A='d4:2 d4 f#4:2 a4 g4:2 e4:3 | f#4:2 e4 d4:2 c4 d4:5 | d4:2 f#4 a4:2 c5 b4:2 g4:3 | a4:6 -:5 | d5:2 c5 b4:2 g4 a4:2 f#4:3 | g4:2 f#4 e4:2 d4 c4:5 | e4:2 g4 c5:2 b4 a4:2 e4:3 | d4:6 -:5',
  B='a4:3 d5:3 f#5:2 d5:3 | e5:3 c5:3 g4:5 | b4:3 d5:3 g5:2 f#5:3 | e5:3 d5:3 a4:5 | d5:3 f#5:3 a5:2 f#5:3 | g5:3 e5:3 c5:5 | b4:3 a4:3 g4:2 e4:3 | d4:6 -:5',
  a='D D G D D C C D', b='D C G D D C G D', i='D C G D',
  bs='arp bspic 26-43 r1 | 0:0 3:0 6:1 8:0', gs='arp gstac 43-62 r1 | 0:0 2:1 3:2 5:1 6:3 8:2 10:1', bl='arp balafon 57-79 r1 | 1:1 2:2 4:3 5:2 7:1 9:3 10:2 | 0:4 2:3 3:2 5:1 6:2 8:3 9:1', hn='stab hstac:54-66 bone:42-54 | - | 6:.6 8:.7',
  k='kit anvil 0:.13 3:.08 6:.1 8:.09 ; frame 0:.4 6:.25', k2='kit giant 0:.65 3:.35 6:.5 ; anvil 0:.13 3:.09 6:.12 8:.1 ; conga 2:.25 5:.3 8:.4 9:.25 10:.3 ; shake 1:.1 2:.12 4:.1 5:.12 7:.1 9:.12 10:.12', f='kit conga 0:.4 1:.3 2:.4 3:.5 4:.4 5:.5 6:.6 7:.5 8:.7 9:.7 10:.8 ; anvil 6:.12 8:.14 ; giant 0:.6 6:.6',
  form='''
  i : - / bs k / dyn=.65
  A : horn / bs k / orn=0
  A : bassoon+horn / bs gs k / fill=f
  B : ~clarinet / bs bl k / pad=soft
  A : tuba>bone>tuba>bone / gs k2 / orn=0
  B : ~cello+viola-1 / bs gs k / pad=high dyn=.9 fill=f
  A+5 : fiddle+pluck / bs bl k2 / 
  B+5 : ~violins-1 / bs gs bl k2 / pad=low fill=f
  A+5 : trumpet+clarinet / bs gs hn k2 / pad=low
  A : horn+bassoon / bs k / dyn=.75''', end='concert', roll=.05)

piece('lavahall-24', 'Warm Stones under the Blanket', 'grandmother forge, the one who only bakes',
  speed=.31, size=6, beat=2, key='Bb major', hall=(2.1, 1.), sway=.07, orn=.15, slow=1.5, air=.9,
  A='d5:3 c5 bb4:2 | c5:4 f4:2 | g4:3 bb4 d5:2 | c5:6 | f5:3 eb5 d5:2 | eb5:3 d5 c5:2 | bb4:2 a4:2 c5:2 | bb4:6',
  B='g5:3 f5 d5:2 | f5:3 eb5 c5:2 | d5:3 c5 bb4:2 | a4:6 | g4:3 a4 bb4:2 | c5:3 d5 eb5:2 | d5:2 f5:2 a4:2 | bb4:6',
  a='Bb F Gm F Bb Cm F Bb', b='Gm F Bb F Gm Cm Bb/F/F Bb', i='Bb Gm Eb F',
  gt='arp gut 43-67 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 5:1', hp='arp harp 43-77 r4.5 | 0:0 2:2 4:4 | 0:0 1:1 3:3 4:5', kb='arp kalimba 62-82 r3 | - | 2:1 3:2 4:3 | - | 1:3 2:2 3:1', bn='arp bassoon 43-58 r3 | 0:0 | 0:1 3:0',
  k='kit shack 0:.08 3:.05', k2='kit frame 0:.3 4:.17 ; shake 0:.09 2:.07 4:.1 5:.06 ; shack 3:.06',
  form='''
  i : - / gt / dyn=.55
  A : ~tenor / gt k / 
  A : ~clarinet / gt kb k / bass
  B : ~cello / hp gt k / bass
  A : ~horn-1 / gt bn k / bass pad=soft
  B : ~oboe / hp kb k2 / bass pad=high
  A : ~viola / hp gt k2 / bass=bass:0
  B : ~violins / hp gt k2 / bass pad=low ans=flute:69-81
  A : ~violins+tenor / hp gt kb k2 / bass pad=low
  A : ~tenor / gt / dyn=.65''', end='gut', roll=.13)

piece('lavahall-25', 'The Volcano Clears Its Throat', 'a word is coming; it has been coming for nine centuries',
  speed=.27, size=8, beat=2, key='B phrygian', hall=(2.5, .9), sway=.04, orn=.1,
  A='b3:3 c4 e4:2 d4:2 | c4:2 b3:2 -:4 | b3:3 c4 f#4:2 e4:2 | d4:4 -:4 | e4:3 f#4 g4:2 f#4:2 | e4:2 d4:2 c4:4 | d4:2 e4:2 c4:2 a3:2 | b3:6 -:2',
  B='e5:3 f#5 g5:4 | f#5:2 e5:2 d5:4 | c5:3 d5 e5:4 | d5:2 c5:2 b4:4 | g4:3 b4 e5:4 | d5:2 b4:2 g4:4 | a4:2 c5:2 e5:2 d5:2 | b4:8',
  a='Bm C/Bm Bm D Em C Am Bm', b='Em D C G/Bm Em G Am Bm', i='Bm C Am Bm',
  dr='arp bspic 28-43 r1 | 0:0 3:0 4:1', hp='arp concert 35-66 r4 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 5:4', gt='arp gut 47-69 r2.5 | 0:0 2:1 3:2 4:3 6:2 | 0:1 2:2 4:3 5:1', gl='arp glass 71-86 r7 | - | 4:1 | - | 4:2', br='arp bone 40-55 r2 | - | 4:0 6:1',
  k='kit giant 0:.45 3:.2 4:.25 | giant 0:.45 5:.2', k2='kit giant 0:.6 3:.3 4:.4 6:.25 ; frame 2:.2 5:.17 6:.25 7:.15 ; shake 0:.12 2:.1 4:.13 6:.1 ; anvil 4:.05',
  form='''
  i : - / dr k / dyn=.55
  A : ~tuba / dr k / orn=0
  A : ~bassoon / dr gl k / 
  B : ~clarinet / hp gt k / bass=bass:0,4 pad=soft
  A : ~horn / dr br k2 / pad=dark
  B : ~viola / hp gt k2 / bass=bass:0,4 pad=high
  A : ~cello / dr gl gt k / dyn=.9
  B : ~violins / hp gt k2 / bass=bass:0,4 pad=low swell
  A : ~violins+trumpet / hp dr br k2 / pad=low
  A : ~tuba / dr k / orn=0 dyn=.7''', end='concert', roll=.1)

piece('lavahall-26', 'What the Mountain Counts In', 'it does not count in years; the men below keep time for it with whatever is heavy',
  film=True, speed=.26, size=6, beat=3, cut=2, key='G ukrainian', hall=(2.8, .75), orn=.15, sway=.02, slow=1.5, air=1.5,
  A='g4:3 a4 bb4:2 | d5:5 c#5 | bb4:3 a4:3 | g4:6 | bb4:3 c#5:3 | d5:4 e5:2 | f5:3 e5:3 | d5:6 | d5:3 c#5 bb4:2 | a4:3 bb4:3 | a4:3 f4:3 | g4:6',
  B='d5:6 | f5:3 e5:3 | d5:3 bb4:3 | a4:6 | bb4:6 | d5:3 g5:3 | f5:3 e5:3 | d5:6',
  C='g4:2 g4 bb4:2 a4 | g4:3 -:3 | g4:2 g4 d5:2 c#5 | d5:3 -:3 | f5:2 e5 d5:2 bb4 | a4:3 -:3 | bb4:2 a4 f4:2 a4 | g4:6',
  i='G5 G5 Gm A', a='Gm Gm Gm/Dm Gm Gm/A Dm/A F/A Dm Gm Dm/Gm Dm/F Gm', b='Gm F/A Gm Dm Gm Gm F/A D5', c='Gm Gm Gm D5 Dm/Gm Dm Gm/F Gm', z='Gm A Gm G5',
  bas='arp bspic 28-43 r1 | 0:0 2:0 3:1 5:0', boil='arp cspic 38-57 r1 | 0:0 1:0 2:1 3:0 4:2 5:1', bal='arp balafon 55-74 r2 | 0:0 2:1 3:2 5:1 | 0:0 1:1 3:3 4:2',
  far='kit sub 0:.7 ; giant 0:.6 3:.4 | giant 0:.6 2:.35 3:.5', k='kit war 0:1 3:.7 5:.5 ; slit 1:.4 2:.5 4:.5 | war 0:1 2:.5 3:.8 ; slit 1:.4 4:.5 5:.4',
  k2='kit war 0:1 2:.6 3:.9 5:.7 ; sub 0:.7 ; tenors 1:.5 2:.5 4:.6 5:.6 ; clack 0:.4 3:.5 | war 0:1 3:.9 4:.6 5:.8 ; sub 0:.7 3:.4 ; tenors 1:.5 2:.7 4:.6 ; clack 0:.4 2:.4 3:.5',
  f='kit war 0:1 1:.7 2:.8 3:1 4:.9 5:1 ; tenors 0:.6 1:.7 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / far / drone=ground:g1 dyn=.4>.65 swell=dread
  i : - / far bal / drone=ground:g1 pad=hum dyn=.55>.75
  A : ~cello-1 / far bal / drone=ground:g1 dyn=.7>.85
  C : ~men-1 / bas k bal / dyn=.85>1 fill=f
  C : ~men-1+cspic / bas boil k2 / dyn=1>1.1 fill=f swell=thunder
  B : ~women / boil bas k2 / pad=low dyn=1>1.1 rit=.3 hold=2
  B : ~maids / bal far / pad=hum tempo=.8 dyn=.45>.6
  i : - / boil k / drone=ground:g1 dyn=.6>1. fill=f swell=thunder
  A : ~men-1+~cello-1+~viola / boil bas k2 / bass=bass:0,3 pad=choir dyn=1.05>1.2 fill=f
  C : ~men-1+~women / boil bas bal k2 / pad=low dyn=1.2>1.35 fill=f rit=.4
  z : - / far bal / drone=ground:g1 pad=hum dyn=.6>.35 tempo=.85''', end='war: sub: tamtam: ground:g1 men:g3,d4 women:g4,d5 cello:g2,d3', roll=.02)

piece('lavahall-27', 'Nine Hundred Steps, All of Them Down', 'the torch goes out at the four hundredth; after that they sing, so that the dark knows how many they are',
  film=True, speed=.235, size=8, beat=2, key='E phrygian', hall=(3.2, .95), orn=0, sway=.01, slow=1.6, air=1.5,
  A='e4:3 e4 f4:2 e4:2 | g4:3 f4 e4:4 | e4:3 e4 g4:2 b4:2 | a4:3 g4 f4:4 | b4:3 b4 c5:2 b4:2 | d5:3 c5 b4:2 g4:2 | a4:2 g4:2 f4:2 g4:2 | e4:8',
  B='b4:8 | c5:8 | d5:4 b4:4 | c5:8 | e5:8 | d5:4 b4:4 | c5:4 a4:4 | b4:8',
  D='e4 e4 -:2 e4 f4 e4:2 | g4 g4 -:2 f4 g4 e4:2 | b4 b4 -:2 a4 b4 g4:2 | f4 g4 f4 e4 e4:4',
  i='E5 E5 F E5', a='Em Em Em F Em G Am/F Em', b='Em Am G F C G F Em', d='E5 Em Em F/E5', z='Em F E5 E5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 4:0 6:1', boil='arp cspic 40-57 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1', mid='arp aspic 52-67 r1 | 0:0 1:2 2:1 3:2 4:0 5:2 6:1 7:2',
  step='kit war 0:.7 4:.5 ; sub 0:.5 | war 0:.7 4:.5 7:.3', k='kit war 0:1 4:.8 7:.4 ; sub 0:.6 ; slit 2:.45 3:.3 6:.5 | war 0:1 3:.4 4:.8 ; slit 1:.3 2:.45 6:.5 7:.35 ; anvil 4:.2',
  k2='kit war 0:1 3:.6 4:.9 6:.6 ; sub 0:.8 4:.5 ; tenors 1:.4 2:.6 5:.5 7:.6 ; clack 2:.4 6:.5 | war 0:1 2:.5 4:.9 7:.7 ; sub 0:.8 ; tenors 1:.4 3:.6 5:.6 6:.6 ; clack 2:.4 6:.5 ; anvil 4:.3',
  f='kit war 0:1 2:.8 4:1 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.9 6:.9 7:1 ; sub 0:.7 4:.6',
  form='''
  i : - / step / drone=drone:e2 dyn=.45>.65 swell=dread
  A : ~monks-1 / step / drone=ground:e1 dyn=.65>.75
  A : ~men-1 / k bas / dyn=.8>.95 fill=f
  D : chant-1 / k bas boil / dyn=.95>1
  D : chant-1+cspic-1 / k2 bas boil / dyn=1>1.1 fill=f
  B : ~women / k2 bas boil / pad=low dyn=1>1.15 fill=f rit=.3 hold=4
  B : ~cello-1 / step / pad=hum drone=ground:e1 tempo=.78 dyn=.5>.6
  i : - / k boil / drone=drone:e2 dyn=.6>1 swell=thunder fill=f
  A : ~men-1+~cello-1 / k2 bas boil / pad=low dyn=1.05>1.15 fill=f
  D : chant-1+shout / k2 bas boil mid / dyn=1.15>1.2 fill=f
  A : ~men-1+~cello-1+~violins / k2 bas boil mid / pad=low with=B@~women dyn=1.25>1.4 fill=f rit=.4
  z : - / step / drone=drone:e2 dyn=.6>.35 tempo=.85''', end='war: sub: tamtam: ground:e2 men:e3,b3 women:e4,g#4,b4 cello:e2', roll=.03)

piece('lavahall-28', 'The Mountain Clears Its Throat', 'first the dust, then the low note, then everybody who lives here starts counting under their breath',
  film=True, speed=.155, size=12, beat=3, key='D phrygian', hall=(2.9, .95), orn=0, sway=.01, slow=1.5, air=2.,
  A='d4:6 a4:6 | bb4:3 a4:3 g4:6 | f4:3 g4:3 a4:3 f4:3 | eb4:6 d4:6 | d4:6 c5:6 | bb4:3 a4:3 g4:3 bb4:3 | a4:3 g4:3 f4:3 eb4:3 | d4:9 -:3',
  B='d5:9 c5:3 | bb4:6 a4:6 | c5:9 bb4:3 | a4:12 | f5:9 eb5:3 | d5:6 bb4:6 | c5:6 eb5:6 | d5:9 -:3',
  D='d4:2 d4 eb4 d4 c4 d4:3 -:3 | f4:2 f4 g4 f4 eb4 d4:3 -:3 | a4:2 a4 bb4 a4 g4 f4:3 g4:3 | eb4 f4 eb4 d4 c4 eb4 d4:3 -:3',
  E='f4:12 | d4:6 f4:6 | g4:12 | f4:12 | a4:12 | g4:6 g4:6 | g4:12 | f4:12',
  i='D5 D5 Eb D5', a='Dm Gm Dm Eb/D5 Dm Gm Dm/Eb Dm', b='Dm Bb/Dm Cm Dm F Gm Cm Dm', d='D5 Dm Dm Eb/D5', z='Dm Eb D5 D5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 5:0 6:0 9:0 11:0 | 0:0 3:0 6:0 8:0 9:1', boil='arp cspic 40-57 r1 | 0:0 2:0 3:1 5:0 6:0 8:1 9:2 11:1', gal='arp aspic 52-68 r1 | 0:0 2:0 3:1 5:1 6:2 8:2 9:1 11:0', bone='stab bstac:36-50 | 0:.7 6:.5',
  far='kit sub 0:.6 ; war 9:.25 11:.3 | sub 0:.6', k='kit war 0:1 5:.4 6:.75 11:.45 ; slit 2:.25 3:.35 8:.25 9:.4 ; tenors 9:.35 | war 0:1 3:.4 6:.75 9:.5 ; slit 2:.25 5:.3 8:.3 11:.35 ; tenors 10:.4 11:.45',
  k2='kit war 0:1 3:.5 5:.5 6:.9 9:.5 11:.6 ; sub 0:.8 6:.4 ; tenors 2:.45 3:.55 8:.5 9:.6 ; clack 3:.4 9:.5 ; anvil 6:.2 | war 0:1 3:.5 6:.9 8:.5 9:.7 ; sub 0:.8 6:.4 ; tenors 2:.45 5:.6 8:.5 10:.6 11:.7 ; clack 3:.4 9:.5',
  f='kit war 0:1 3:.9 6:1 9:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.6 5:.7 6:.8 7:.7 8:.8 9:.9 10:1 11:1 ; sub 0:.8 6:.6',
  form='''
  i : - / far / drone=ground:d1 dyn=.5>.7 swell=dread
  A : ~monks-1 / far / drone=ground:d1 dyn=.6>.75
  D : chant-1 / k bas / dyn=.85>.95
  D : chant-1+shout / k bas boil / dyn=.95>1.05 fill=f
  A : ~men-1+~cello-1 / k2 bas boil / pad=low dyn=1>1.1 fill=f
  B : ~women / k2 bas boil / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f rit=.3 hold=6
  A : ~cello-1 / far / drone=ground:d1 pad=hum tempo=.7 dyn=.45>.55
  i : - / k gal / dyn=.6>1.1 swell=thunder fill=f
  D : chant-1+shout+cspic-1 / k2 bas boil gal / dyn=1.1>1.2 fill=f
  A : ~men-1+~cello-1+~violins / k2 bas boil gal / pad=low dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas boil gal bone / pad=low+choir with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f rit=.45 hold=3
  z+2 : - / far / drone=ground:e1 dyn=.6>.35 swell=dread''', end='war: sub: tamtam: ground:e1 men:e3,b3 women:e4,b4 cello:e2,b2', roll=.02)

piece('lavahall-29', 'Conga Line of the Fire Newts', 'they come out when the smiths go home, tail in teeth, forty at a time, and the last one always wears the oven glove',
  film=True, speed=.16, size=8, beat=2, key='E phrygian', lilt=(0, .05), hall=(1.7, .85), orn=.1, sway=.01, slow=1.4, air=2.5,
  A='e4:2 g4 a4 -:1 b4 a4 g4 | b4:2 a4 g4 -:1 f4 e4:2 | e4:2 g4 a4 -:1 b4 d5 b4 | c5 b4 a4 g4 b4:4 | e5:2 d5 b4 -:1 d5 b4 a4 | c5:2 b4 a4 -:1 g4 f4:2 | a4 g4 f4 a4 g4 f4 d4 f4 | e4:4 -:4',
  B='b4:3 c5:3 b4:2 | a4:3 g4:3 a4:2 | g4:3 a4:3 c5:2 | b4:8 | e5:3 f5:3 e5:2 | d5:3 c5:3 b4:2 | a4:3 c5:3 a4:2 | b4:8',
  E='g4:8 | f4:8 | e4:8 | g4:8 | c5:8 | g4:8 | f4:8 | e4:8',
  i='E5 E5 F E5', a='Em Em/F Em Am/Em Em Am/F Dm Em', b='Em F C Em Am G Dm Em', z='Em F E5 E5',
  mar='arp marimba 52-74 r1 | 0:0 2:2 3:3 5:1 6:3 | 0:0 1:1 3:2 4:3 6:1 7:2', bala='arp balafon 57-76 r1 | 1:2 2:1 4:3 7:2 | 2:3 3:2 5:1', bas='arp bass 28-45 r2 | 0:0 3:0 6:1 | 0:0 3:1 6:0 7:0', sp='arp bspic 28-43 r1 | 0:0 3:0 6:1', cs='arp cspic 40-59 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', asp='arp aspic 55-72 r1 | 0:0 1:2 2:1 3:3 4:2 5:1 6:3 7:2',
  one='kit slit 0:.25 3:.2 6:.25 ; shake 0:.12 2:.1 4:.12 6:.1', k='kit conga 0:.3 2:.35 3:.25 6:.5 7:.45 ; frame 0:.7 3:.4 ; slit 0:.25 3:.25 6:.25 ; shake 0:.15 1:.08 2:.12 3:.08 4:.15 5:.08 6:.12 7:.08 | conga 1:.25 2:.4 4:.3 6:.5 7:.5 ; frame 0:.7 6:.4 ; slit 2:.25 4:.25 ; shake 0:.15 1:.08 2:.12 3:.08 4:.15 5:.08 6:.12 7:.08',
  k2='kit war 0:1 3:.6 6:.65 ; conga 1:.3 2:.45 4:.35 6:.5 7:.5 ; clap 2:.35 6:.4 ; slit 0:.3 3:.3 6:.3 ; shake 0:.2 2:.15 4:.2 6:.15 | war 0:1 3:.6 ; tenors 5:.4 6:.5 7:.6 ; conga 1:.3 2:.45 4:.4 ; clap 2:.35 6:.4 ; slit 2:.3 4:.3 ; shake 0:.2 2:.15 4:.2 6:.15',
  solo='kit conga 0:.5 1:.3 2:.5 3:.4 5:.35 6:.6 7:.6 ; slit 0:.3 3:.3 6:.3 | conga 0:.4 1:.4 3:.5 4:.35 6:.6 7:.6 ; frame 0:.7 3:.5 ; slit 2:.3 4:.3 | tenors 0:.6 3:.6 6:.6 ; conga 1:.4 2:.5 4:.5 5:.4 7:.6 ; anvil 0:.2 | war 0:1 3:.8 6:1 ; tenors 1:.5 2:.6 4:.7 5:.7 7:.9 ; clap 0:.5 3:.5 6:.6',
  f='kit war 0:1 3:.9 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.7 5:.8 6:.9 7:1 ; clap 0:.4 3:.5 6:.6',
  form='''
  i : - / one / dyn=.5>.65
  i : - / one mar bas / dyn=.65>.75
  A : bassoon-1 / one mar bas / dyn=.75>.85
  A : clarinet-1+bassoon-1 / k mar bas / dyn=.85>.95 fill=f
  B : ~cello / k bala bas / dyn=.9>1 fill=f
  A : cspic+xylo / k mar bas bala / dyn=.95>1.05 fill=f
  B : ~men-1 / k2 mar bas / pad=low with=E@~viola dyn=1.05>1.15 fill=f rit=.25 hold=2
  i : - / solo / dyn=.7>1.1
  A : shout+vspic / k2 sp cs mar / dyn=1.05>1.15 fill=f tempo=1.04
  B : ~women+~violins / k2 sp cs mar / pad=low with=E@~men-1 dyn=1.15>1.25 fill=f tempo=1.04
  A+2 : ~violins+shout+xylo / k2 sp cs asp mar / pad=low with=E@~men-1 dyn=1.2>1.35 fill=f tempo=1.08
  z+2 : - / one bas / dyn=.55>.3''', end='war: clap: slit: marimba:f#2,c#3 bspic:f#1 men:f#3,c#4', roll=.01)
