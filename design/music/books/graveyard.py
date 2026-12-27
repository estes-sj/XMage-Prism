"""The graveyard: a small organ, a thin violin, bells, low reeds, and dances for people who no longer tire."""
from studio import piece

piece('graveyard-4', 'The Worms Hold a Parliament', 'the motion is carried, slowly, underground',
  speed=.24, size=5, beat=5, key='C# minor', cut=1, lilt=(0, .04), hall=(1.7, .85), orn=.15, sway=.03,
  A='g#4:2 c#5:2 b4 | a4:3 g#4:2 | f#4:2 a4:2 c#5 | g#4:5 | e5:2 d#5:2 c#5 | b4:3 g#4:2 | a4:2 f#4:2 d#4 | c#4:5 | g#4:2 c#5:2 e5 | d#5:3 b4:2 | c#5:2 a4:2 f#4 | g#4:5 | a4:2 c#5:2 e5 | d#5:3 c#5:2 | c5:2 d#5:2 g#4 | c#5:5',
  B='e5:3 e5:2 | f#5:2 e5 c#5:2 | d#5:3 d#5:2 | e5:2 d#5 b4:2 | c#5:3 c#5:2 | d#5:2 c#5 a4:2 | g#4:3 b4:2 | c5:5 | c#5:3 e5:2 | a5:2 g#5 e5:2 | f#5:3 d#5:2 | b4:5 | a4:2 b4 c#5:2 | f#5:2 e5 c#5:2 | c5:2 d#5 g#4:2 | c#5:5',
  a='C#m A F#m C#m C#m E B C#m C#m B F#m E A G#m G# C#m', b='A F#m B E A A E G# C#m A B E A F#m G# C#m', i='C#m A F#m G# C#m A F#m G#',
  w1='arp gstac 37-56 r1 | 0:0 3:1 | 0:0 2:1 3:2', w2='arp pizz 37-56 r1.5 | 0:0 3:2 | 0:0 3:1', w3='arp apizz 54-71 r1 | 1:1 4:2 | 2:3 4:1', og='arp pipes 52-73 r1.5 | 0:1 3:2 | 0:2 3:1', gk='arp glock 80-100 r2 | - | 4:2 | - | 1:3 2:1',
  k='kit frame 0:.7 3:.4 ; block 4:.25', k2='kit frame 0:.9 3:.6 ; tap 1:.35 4:.5 ; shack 0:.4 3:.5 ; tamb 3:.35',
  form='''
  i : - / w1 k / dyn=.65
  A : bassoon-1 / w1 k / 
  A : clarinet+bassoon-1 / w1 w3 k / bass
  B : ~viola / og w2 k / bass pad=soft
  A : pluck>gstac-1>kstac-1>pizz / w1 k / orn=0 every=4
  B : violins / w2 w3 og k2 / bass pad=low
  A : oboe+bassoon-1 / w1 w3 gk k2 / bass pad=soft
  B : violins+clarinet / w1 w2 w3 k2 / bass pad=low ans=horn:49-61
  A : bassoon-1 / w1 k / dyn=.65''', end='harp', roll=.07)

piece('graveyard-5', 'Lullaby for the Gravedigger', 'he sings it to the ground; the ground is used to him',
  speed=.42, size=6, beat=2, key='A minor', hall=(2.2, .85), sway=.09, orn=.1, slow=1.5, air=1.,
  A='e5:4 c5:2 | d5:3 c5 a4:2 | b4:4 d5:2 | c5:6 | a4:4 c5:2 | f5:3 e5 c5:2 | b4:2 d5:2 g#4:2 | a4:6',
  B='c5:4 e5:2 | g5:3 f5 e5:2 | d5:4 f5:2 | e5:6 | f5:4 a5:2 | e5:3 c5 a4:2 | b4:2 c5:2 d5:2 | e5:6',
  a='Am Dm/Dm/Am G Am F F E Am', b='C C Dm C F Am G/Am/G E', i='Am F G Am',
  mb='arp vibes 57-81 r5 | 0:0 2:2 4:3 | 0:0 3:3 5:2', gt='arp gut 40-64 r4 | 0:0 2:2 4:1 | 0:0 1:1 3:2 5:3', og='arp organ 57-73 r5 | 0:1 | 0:2', cl='arp chime 69-88 r6 | - | 4:2 | - | -',
  k='kit boom 0:.3 | -', k2='kit frame 0:.4 4:.25 ; shack 2:.2',
  form='''
  i : - / gt / dyn=.55
  A : ~bassoon / gt / 
  A : ~fiddle / gt mb k / pad=soft
  B : ~cello / mb gt cl / pad=high bass
  A : ~clarinet-1 / og cl / pad=organ dyn=.8
  B : ~violins+cello-1 / gt mb k2 / pad=low bass ans=horn:50-62
  A : ~fiddle+low_rec / gt mb k / pad=soft dyn=.85
  i : - / gt cl / dyn=.5''', end='gut', roll=.16)

piece('graveyard-6', 'Polka of the Recently Deceased', 'still a little stiff, but keen',
  speed=.178, size=8, beat=2, key='D harm', lilt=(0, .09), hall=(1.4, .95), orn=.4,
  A='a4 d5 f5 a5 g5:2 e5:2 | f5 e5 d5 c#5 d5:2 a4:2 | bb4 d5 g5 bb5 a5:2 f5:2 | e5 f5 e5 d5 c#5:4 | a4 d5 f5 a5 g5:2 e5:2 | f5 e5 d5 c#5 d5:2 f5:2 | g5 f5 e5 d5 c#5 e5 a4 c#5 | d5:2 f5:2 d5:2 -:2',
  B='f5:2 f5 g5 a5:2 a5:2 | c6 bb5 a5 g5 f5:4 | e5:2 e5 f5 g5:2 g5:2 | bb5 a5 g5 f5 e5:4 | d5:2 d5 e5 f5:2 a5:2 | g5 f5 e5 d5 bb4:4 | a4 c#5 e5 g5 f5 e5 d5 c#5 | d5:4 a4:4',
  a='Dm Dm Gm A Dm Dm A7 Dm', b='F F C C Bb Gm A7 Dm', i='Dm A Dm A',
  om='arp gstac 38-57 r1 | 0:0 4:1', um='stab apizz:55-67 kstac:59-71 | 2:.7 6:.7 | 2:.7 6:.7 7:.4', pz='arp pizz 38-57 r1 | 0:0 2:1 4:2 6:1', xy='arp xylo 74-96 r1 | - | 4:3 5:2 6:1 | - | 2:1 3:2 4:3', hs='arp harpsi 50-78 r1 | 0:0 1:2 2:3 3:2 4:1 5:2 6:3 7:2',
  k='kit block 0:.3 2:.4 4:.3 6:.45 ; tap 2:.4 6:.5', k2='kit mallet 0:.45 4:.35 ; rope 2:.5 6:.5 7:.3 ; block 0:.3 2:.35 4:.3 6:.4 ; tamb 2:.3 6:.45', f='kit rope 0:.5 1:.4 2:.6 3:.4 4:.6 5:.5 6:.7 7:.6 ; mallet 0:.5 4:.5',
  form='''
  i : - / om um k / dyn=.65
  A : fiddle / om um k / 
  A : fiddle+xylo / om um pz k / bass=bass:0,4 fill=f
  B : tin / om um hs k2 / bass=bass:0,4
  A : clarinet+gstac-1 / pz um xy k2 / bass=bass:0,4 fill=f
  A : ~low_rec / hs / pad=organ dyn=.7
  B : ~horn-1 / xy pz / pad=dark dyn=.8 swell
  A : pluck>xylo>fstac>gstac-1 / om k / orn=0
  B : violins+oboe / om um hs k2 / bass=bass:0,4 pad=soft fill=f
  A+3 : fiddle+recorder / om um pz k2 / walk pad=soft
  B+3 : violins+tin / om um hs xy k2 / bass=bass:0,4 pad=low fill=f
  A+3 : violins+fiddle+piccolo-1 / om um pz xy k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : fiddle / om k / dyn=.6''', end='harpsi', roll=.02)

piece('graveyard-7', 'Ivy', 'it has read every stone, and is now holding them together',
  speed=.34, size=8, beat=2, key='F# phrygian', hall=(2.6, .9), sway=.07, orn=.05, air=1.,
  A='c#5:4 b4:2 a4:2 | b4:3 g4 f#4:4 | a4:3 b4 d5:2 c#5:2 | b4:8 | d5:4 c#5:2 a4:2 | g4:3 b4 e5:4 | d5:2 b4:2 a4:2 g4:2 | f#4:8',
  B='f#5:4 e5:2 c#5:2 | d5:3 e5 f#5:4 | g5:3 f#5 d5:2 b4:2 | c#5:8 | e5:4 d5:2 b4:2 | a4:3 c#5 f#5:4 | e5:2 d5:2 b4:2 g4:2 | c#5:8',
  a='F#m G/D D Em D Em G/Em F#m', b='F#m D G A Em F#m Em/G F#m', i='F#m G F#m Em',
  iv='arp harp 42-80 r5 | 0:0 1:2 3:3 4:4 6:3 | 0:0 2:3 3:4 5:5 7:4 | 0:0 1:1 2:3 4:5 6:4', ps='arp psaltery 60-83 r5 | 3:1 | 5:2 | - | 1:3', tr='arp shiver 54-78 r2.5 | 0:1 | - | 4:2 | -', lo='arp cello 37-55 r6 | 0:0',
  k='kit frame 0:.4 5:.25', k2='kit frame 0:.5 3:.3 5:.4 ; shack 2:.25 6:.3 ; giant 0:.3',
  form='''
  i : - / iv / dyn=.55 wind
  A : ~warm-1 / iv lo / 
  A : ~viola / iv ps k / pad=soft
  B : ~oboe / iv lo k / pad=high ans=clarinet:52-64
  A : ~low_rec+cello-1 / tr ps / pad=dark dyn=.8
  B : ~violins / iv ps k2 / pad=low bass=bass:0,5 ans=mute:49-61 swell
  A : ~fiddle / iv tr k2 / pad=soft bass
  B : ~cello / iv / pad=glass dyn=.75
  i : - / iv ps / dyn=.5''', end='harp', roll=.15)

piece('graveyard-8', 'All the Clocks That Stopped', 'each at its own hour; at midnight they compare notes',
  speed=.27, size=9, beat=3, key='Bb minor', cut=3, hall=(2., .95), orn=.05, sway=.04,
  A='f5:3 db5:3 bb4:3 | c5:3 db5:3 f4:3 | gb4:3 bb4:3 eb5:3 | db5:9 | f5:3 gb5:3 ab5:3 | gb5:3 eb5:3 bb4:3 | c5:3 a4:3 eb5:3 | db5:9',
  B='db5:6 f5:3 | eb5:6 ab4:3 | c5:6 eb5:3 | f5:9 | gb5:6 bb4:3 | db5:6 f5:3 | eb5:3 c5:3 a4:3 | bb4:9',
  a='Bbm F/Bbm/Bbm Ebm Bbm Db/Ebm/Db Ebm F7 Bbm', b='Bbm Ab Ab Db Gb Bbm F7 Bbm', i='Bbm Ebm F Bbm',
  t1='arp marimba 60-79 r1 | 0:1 3:1 6:1 | 0:2 3:2 6:2', t2='arp vpizz 63-82 r1 | 1:2 4:1 7:3 | 2:1 5:3 8:2', t3='arp glock 80-99 r3 | - | 8:1 | - | 4:2 5:1', hp='arp concert 46-84 r5 | 0:0 1:2 3:3 5:4 6:5 | 0:0 2:3 4:4 6:6', bl='arp chime 65-86 r6 | 0:1 | - | - | -', cs='arp pizz 34-54 r2 | 0:0 6:1',
  k='kit block 0:.35 1:.2 3:.3 4:.2 6:.3 7:.2', k2='kit block 0:.4 1:.2 2:.2 3:.35 4:.2 5:.2 6:.35 7:.2 8:.2 ; frame 0:.6 6:.4 ; tap 3:.4 8:.3',
  form='''
  i : - / t1 k / dyn=.5
  i : - / t1 t2 bl k / dyn=.65
  A : ~clarinet / t1 cs k / 
  A : ~viola+clarinet / t1 t2 cs k / pad=soft
  B : ~violins / hp t3 cs k2 / pad=low bass ans=horn:49-61
  A : glock / bl / pad=organ dyn=.7
  B : ~cello-1 / hp t2 / pad=high dyn=.8 with=B@~low_rec-1 swell
  A : ~oboe / t1 t2 hp cs k2 / bass pad=soft
  B : ~violins+warm / hp t1 t3 cs k2 / bass pad=wide ans=mute:51-63
  i : - / t1 t2 k / dyn=.55
  i : - / bl t1 t3 / dyn=.45''', end='chime', roll=.2)

piece('graveyard-9', 'Two Crows, One Joke', 'they have been telling it since the war',
  speed=.21, size=7, beat=2, key='E harm', lilt=(0, .08), hall=(1.4, .9), orn=.3,
  A='b4:2 e5:2 g5 f#5 e5 | f#5:2 d#5:2 b4:3 | a4:2 c5:2 e5 d#5 c5 | b4:4 -:3 | g5:2 e5:2 b5 a5 g5 | f#5:2 a5:2 e5:3 | d#5 e5 f#5 d#5 b4 c5 d#5 | e5:4 -:3',
  B='e5 e5 -:2 e5 g5 f#5 | d#5 d#5 -:2 b4:3 | c5 c5 -:2 c5 e5 d#5 | b4 b4 -:2 f#5:3 | a5 a5 -:2 a5 g5 f#5 | g5 g5 -:2 e5:3 | f#5 a5 g5 f#5 d#5 c5 b4 | e5:4 -:3',
  a='Em B Am B Em Am B Em', b='Em B Am B Am Em B Em', i='Em B Em B',
  bs='arp bspic 28-47 r1 | 0:0 4:1 | 0:0 2:0 4:1', cw='arp ostac 60-75 r1 | - | 5:1 6:1 | - | 2:2 3:2', pz='arp apizz 52-69 r1 | 2:1 5:2 | 2:2 4:1 6:3', l='hand gut | 0b 2s 4b 5s.7 6s.6', vb='arp vibes 59-83 r3 | 0:1 4:3 | 2:2 5:1',
  k='kit slap 2:.4 5:.5 ; cajon 0:.7 4:.5', k2='kit cajon 0:.9 4:.6 ; slap 2:.5 5:.4 6:.6 ; block 1:.3 3:.3 ; tamb 2:.35 4:.45 ; shake 0:.4 2:.4 4:.4 6:.5',
  form='''
  i : - / bs k / dyn=.65
  A : clarinet-1>oboe / bs k / 
  B : bassoon-1>oboe / bs pz k / bass
  A : clarinet-1+oboe / bs l pz k2 / bass=bass:0,4
  B : tin>gstac / l cw k2 / bass=bass:0,4
  A : ~cello-1 / vb / pad=trem dyn=.7
  B : pluck>ostac / vb bs k / orn=0 dyn=.85
  A : fiddle>recorder / l bs pz k2 / bass=bass:0,4 pad=soft
  B : violins+clarinet-1 / l bs cw pz k2 / walk pad=soft
  A : violins+oboe+bassoon-1 / l bs pz cw k2 / bass=bass:0,4 pad=low
  B : bassoon-1>oboe / bs k / dyn=.6''', end='gut', roll=.03)

piece('graveyard-10', 'Variations on a Creaking Gate', 'the wind plays the gate; five of the departed each have a better idea of how it should go',
  speed=.24, size=6, beat=3, key='D minor', lilt=(0, .05, .02), hall=(1.8, .9), orn=.2,
  A='d4:3 f4:2 e4 | d4:3 a4:3 | bb4:3 g4:2 f4 | e4:6 | f4:3 a4:2 g4 | f4:3 d5:3 | c5:2 bb4 a4:2 c#4 | d4:6',
  V1='d5 f5 e5 d5 a4 f4 | d5 e5 f5 a5:2 f5 | g5 bb5 a5 g5 d5 bb4 | a4 c#5 e5 a5:3 | f5 a5 g5 f5 c5 a4 | d5 f5 a5 d6:2 a5 | bb5 a5 g5 e5 c#5 e5 | d5:3 -:3',
  V2='a4:2 a4 f4:2 f4 | a4:2 a4 d5:3 | d5:2 d5 bb4:2 g4 | c#5:2 c#5 a4:3 | c5:2 c5 a4:2 a4 | a4:2 d5 f5:3 | g5:2 e5 c#5:2 e5 | d5:2 a4 f4:3',
  V3='f5:6 | a5:3 f5:3 | d5:6 | e5:3 c#5:3 | c5:6 | d5:3 f5:3 | e5:3 g4:2 a4 | f4:6',
  V4='d5 -:2 a4 -:2 | f5 e5 d5 a4:2 - | bb4 -:2 g4 -:2 | a4 b4 c#5 e5:2 - | f5 -:2 c5 -:2 | a5 g5 f5 d5:2 - | bb4 a4 g4 a4 e4 c#4 | d4:2 - d5:2 -',
  a='Dm Dm Gm A F Dm Gm/A Dm', i='Dm A Dm A',
  gate='arp bowed 62-80 r4 | - | 0:2 | - | 3:1', pz='arp pizz 38-57 r1.5 | 0:0 3:1 | 0:0 3:2 5:1', hp='arp harp 45-79 r4 | 0:0 1:2 2:3 3:4 4:3 5:2', hs='arp harpsi 50-77 r1.5 | 0:0 1:2 2:3 3:4 4:2 5:3', bx='stab gstac:46-58 kstac:58-70 | 2:.6 5:.7', xy='arp xylo 74-95 r1 | - | 4:2 5:3', mb='arp marimba 50-72 r2 | 0:0 2:2 3:3 5:1',
  k='kit block 0:.3 3:.2 ; frame 0:.4', k2='kit frame 0:.8 3:.5 ; tap 2:.4 5:.5 ; cabasa 0:.3 1:.2 2:.3 3:.3 4:.2 5:.35', k3='kit rim 0:.5 1:.2 2:.35 3:.5 4:.2 5:.4 ; mallet 0:.4 ; tamb 3:.5',
  form='''
  i : - / gate / wind dyn=.55
  A : ~bassoon / pz / 
  V1=a : flute / pz hp k / bass
  V2=a : clarinet+viola-1 / mb bx k2 / bass
  A : ~horn / hp gate / pad=dark dyn=.8
  V3=a : ~cello-1 / hp mb / pad=high bass with=A@~warm
  V4=a : kstac+pluck / pz xy k3 / orn=0
  V1=a : fiddle / hs pz bx k2 / bass=bass:0,3 pad=soft
  V3=a : ~violins / hp hs k2 / bass=bass:0,3 pad=low ans=horn:50-62
  V2=a : ostac>gstac-1>glock>kstac / bx k3 / walk orn=0
  A : ~violins+bassoon / hs mb pz k3 / bass=bass:0,3 pad=low with=V1@flute
  V3=a+1 : ~viola-1 / hp gate / pad=trem dyn=.7
  A : ~bassoon / pz / wind dyn=.55''', end='harp', roll=.1)

piece('graveyard-11', 'The Widow Dances with Her Hat', 'a tango; he led badly in life, so nothing has changed',
  speed=.23, size=8, beat=2, key='A minor', lilt=(0, .03), hall=(1.4, .9), orn=.3,
  A='e4:3 a4 c5:2 b4:2 | a4:3 g#4 b4:4 | d5:3 c5 b4:2 a4:2 | g#4:6 e4:2 | a4:3 c5 e5:2 d5:2 | f5:3 e5 d5:4 | c5 b4 a4 c5 b4:2 g#4:2 | a4:6 -:2',
  B='e5:4 c5:2 a4:2 | f5:2 e5 d5 a4:4 | d5:4 b4:2 g4:2 | e5:2 d5 c5 g4:4 | c5:3 d5 f5:2 a5:2 | g#5:3 e5 b4:4 | d5 c5 b4 a4 g#4:2 b4:2 | a4:6 -:2',
  a='Am E Dm E Am Dm Am/E Am', b='Am Dm G C F E Dm/E Am', i='Am Dm E Am',
  tg='stab cspic:43-58 aspic:55-67 | 0:.8 3:.7 4:.5 6:.7 | 0:.8 2:.4 3:.7 6:.7 7:.4', hb='arp pizz 33-52 r1 | 0:0 3:1 4:0 6:1', gt='hand gut | 0b 3s 4f 6s.7 | 0b 2s.4 3s 6s 7s.5', hp='arp concert 45-81 r4 | 0:0 1:2 2:3 3:4 4:5 6:4', bx='arp pipes 57-72 r1 | 3:1 6:2', gs='arp chime 65-80 r5 | - | 6:2 | - | -',
  k='kit tap 0:.4 3:.45 6:.4 ; frame 0:.6', k2='kit cajon 0:.8 3:.5 4:.4 ; slap 3:.4 6:.6 7:.35 ; shake 0:.3 2:.3 4:.3 6:.4 ; tamb 6:.4', f='kit rim 0:.6 1:.3 2:.4 3:.6 4:.5 5:.4 6:.7 7:.6 ; cajon 0:.8 6:.8',
  form='''
  i : - / hb k / dyn=.6
  A : viola / tg k / 
  A : clarinet+viola / hb tg k / fill=f
  B : ~cello / gt hp k2 / bass pad=high
  A : pipes / hb gt k2 / bass
  B : fiddle / gt tg k2 / bass=bass:0,4 pad=soft fill=f
  A : ~mute / hp gs / pad=dark dyn=.75
  B : ~horn-1 / hp hb / pad=trem dyn=.85 with=B@~clarinet swell
  A : pluck>fstac>gstac-1>ostac / hb k / orn=0
  B : violins / gt hp tg k2 / bass=bass:0,4 pad=low ans=bassoon:46-58
  A : violins+pipes / gt hb tg bx k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : viola / hb tg k / dyn=.7''', end='gut', roll=.03)

piece('graveyard-12', 'Snow Has No Address', 'it falls on the known and the unknown with the same good manners',
  speed=.4, size=6, beat=2, key='Eb major', hall=(2.4, 1.), sway=.08, orn=0., air=1., slow=1.4,
  A='bb4:4 g4:2 | ab4:3 bb4 c5:2 | bb4:4 eb5:2 | d5:6 | c5:4 ab4:2 | bb4:3 g4 eb4:2 | f4:4 ab4:2 | g4:6',
  B='g5:4 f5:2 | eb5:3 d5 c5:2 | ab4:2 c5:2 f5:2 | d5:6 | eb5:4 g5:2 | ab5:3 g5 f5:2 | eb5:2 f5:2 d5:2 | eb5:6',
  a='Eb Fm Eb Bb Ab Cm Fm Eb', b='Cm Ab Fm Bb Cm Ab Bb Eb', i='Eb Ab Cm Bb',
  sn='arp vibes 65-89 r5 | 0:2 3:1 | 1:3 5:2 | 2:1 | 0:3 4:2', hp='arp concert 44-80 r6 | 0:0 1:2 2:4 3:5 4:4 5:3 | 0:0 2:3 4:5', pn='arp psaltery 60-82 r6 | 0:1 | 2:2 | 4:3 | -', lo='arp pizz 34-52 r3 | 0:0',
  k='kit triangle 0:.1 | -', k2='kit frame 0:.4 ; cabasa 2:.2 4:.25',
  form='''
  i : - / sn / dyn=.5
  A : ~clarinet / sn lo / 
  A : ~flute-1 / hp sn k / pad=soft
  B : ~cello-1 / hp lo k2 / pad=high bass
  A : ~warm / pn sn / pad=glass dyn=.8
  B : ~violins / hp pn k2 / pad=low bass ans=horn:51-63 swell
  A : ~oboe+cello-1 / hp sn lo k2 / pad=soft bass
  i : - / sn pn / dyn=.45''', end='vibes', roll=.2)

piece('graveyard-13', 'Bones, Neatly Folded', 'the sexton is proud of his shelves; the bones would rather be dancing, and after midnight they are',
  speed=.165, size=8, beat=2, key='C minor', lilt=(0, .12), hall=(1.2, .95), orn=.1,
  A='c5 -  g4 c5 eb5 - c5 - | d5 - g4 d5 f5 - d5 - | eb5 g5 f5 eb5 d5 c5 b4 d5 | c5:2 g4:2 c4:2 -:2 | ab4 - c5 ab4 eb5 - c5 - | g4 - c5 g4 eb5 - c5 - | f5 eb5 d5 c5 b4 g4 a4 b4 | c5:2 eb5:2 c5:2 -:2',
  B='g5:3 f5 eb5:2 c5:2 | f5:3 eb5 d5:2 bb4:2 | eb5:3 d5 c5:2 ab4:2 | b4 d5 f5 ab5 g5:4 | g5:3 f5 eb5:2 g5:2 | ab5:3 g5 f5:2 c5:2 | d5 f5 eb5 d5 c5 b4 a4 b4 | c5:6 -:2',
  a='Cm G Cm/G Cm Ab Cm Fm/G Cm', b='Cm Bb Ab G Cm Fm G Cm', i='Cm G Cm G',
  bn='arp xylo 62-86 r1 | 0:0 1:1 3:2 4:3 6:1 7:2 | 0:1 2:2 3:3 5:2 6:0', pz='arp pizz 36-54 r1 | 0:0 2:1 4:0 6:1', of='stab apizz:55-67 vpizz:64-76 | 2:.6 6:.6', cs='arp cspic 40-55 r1 | 0:0 1:0 2:1 4:0 6:2 7:0', bg='arp gstac 38-55 r1 | 0:0 4:1 | 0:0 3:0 4:2 6:1', hs='arp harpsi 52-79 r1 | 0:0 2:1 3:2 4:3 6:2 7:4',
  k='kit block 0:.4 3:.35 6:.4 ; tap 2:.35 6:.4', k2='kit block 0:.4 1:.2 3:.4 4:.3 6:.45 7:.25 ; tap 2:.5 6:.55 ; frame 0:.8 4:.6 ; tamb 2:.3 6:.4', k3='kit sticks 0:.5 1:.3 3:.45 4:.4 6:.5 7:.35 ; cajon 0:.8 4:.7 5:.3 ; slap 2:.5 6:.6 ; shake 0:.4 2:.4 4:.4 6:.4', f='kit block 0:.5 1:.4 2:.5 3:.4 4:.5 5:.5 6:.6 7:.5 ; frame 0:.8 6:.8',
  form='''
  A : xylo-1 / k / dyn=.8
  A : xylo-1+gstac-1 / pz k / fill=f
  B : clarinet / pz of k2 / bass=bass:0,4
  A : pluck+xylo-1 / bg of k2 / bass=bass:0,4 fill=f
  B : fiddle / cs bn k3 / bass=bass:0,4 pad=soft
  A : gstac-1>glock>kstac>pluck / k3 / walk
  B : ~bone-1 / pz / pad=dark dyn=.75 with=B@~low_rec
  A : hstac>ostac>fstac>xylo / pz of k / bass
  B : violins+recorder / cs hs bn k3 / bass=bass:0,4 pad=low fill=f
  A+2 : fiddle+xylo-1 / bg cs of k3 / bass=bass:0,4 pad=soft
  B+2 : violins+trumpet-1 / cs hs bn k3 / bass=bass:0,4 pad=low 2nd=clarinet fill=f
  A+2 : xylo-1+ostac / bg pz of k2 / bass=bass:0,4
  A+2 : xylo-1 / k / dyn=.7''', end='pizz', roll=.02)

piece('graveyard-14', 'He Was a Ferryman, Mostly', 'on dry land they buried him, facing the river, with the oar',
  speed=.29, size=9, beat=3, key='F# minor', cut=3, hall=(2., .85), sway=.05, orn=.25,
  A='c#5:3 a4:3 f#4:3 | b4:3 c#5:2 b4 a4:3 | g#4:3 b4:3 e4:3 | f#4:9 | d5:3 c#5:3 a4:3 | e5:3 c#5:2 b4 a4:3 | b4:3 a4:3 g#4:3 | f#4:9',
  B='f#5:3 e5:3 c#5:3 | d5:3 f#5:3 a5:3 | g#5:3 e5:3 b4:3 | c#5:9 | f#5:3 a5:3 f#5:3 | e5:3 d5:2 c#5 b4:3 | a4:3 b4:3 e#4:3 | f#4:9',
  a='F#m Bm E F#m D A E F#m', b='F#m D E A F#m E Bm/Bm/C# F#m', i='F#m D A E',
  oar='arp cello 42-58 r3 | 0:0 | 0:1', rw='arp harp 42-78 r4 | 0:0 1:2 2:3 3:4 5:3 6:5 7:4 8:3 | 0:0 2:3 3:4 4:5 6:4 8:2', pz='arp apizz 52-69 r1.5 | 3:1 6:2 | 2:1 3:2 6:3 8:1', gt='arp gut 43-64 r3 | 0:0 3:2 6:3 | 0:0 2:1 3:2 5:3 6:2',
  k='kit frame 0:.5 6:.3 ; shack 3:.25', k2='kit frame 0:.7 3:.35 6:.45 8:.3 ; shack 0:.35 3:.3 6:.35 ; tap 5:.3 8:.35 ; mallet 0:.3',
  form='''
  i : - / gt k / wind dyn=.6
  A : ~tenor / gt / 
  A : ~tenor+low_rec / gt rw k / bass
  B : ~horn / rw pz k2 / pad=soft bass
  A : ~viola / gt pz / pad=glass dyn=.8
  B : ~violins / rw gt k2 / pad=low bass=bass:0,6 ans=clarinet:54-66
  A : ~cello / rw / pad=trem dyn=.75 with=B@~flute-1 swell
  B+3 : ~violins+horn / rw gt pz k2 / pad=wide bass=bass:0,6 ans=bone:47-59
  A+3 : ~fiddle+cello-1 / rw pz k2 / pad=soft bass=bass:0,6
  A+3 : ~tenor / gt / wind dyn=.6''', end='harp', roll=.14)

piece('graveyard-15', 'Moonrise over the Ink Merchants', 'they paid for black marble; the moon makes it silver every month at no charge',
  speed=.34, size=8, beat=2, key='B lydian', hall=(2.5, 1.), sway=.06, orn=.05, air=1.,
  A='f#4:3 b4 d#5:4 | e#5:3 d#5 c#5:4 | b4:2 d#5:2 f#5:4 | c#5:8 | g#5:3 f#5 d#5:4 | e#5:2 c#5:2 g#4:4 | a#4:2 c#5:2 f#4:4 | b4:8',
  B='d#5:4 g#5:4 | f#5:3 d#5 b4:4 | c#5:4 e#5:4 | f#5:8 | g#5:4 b5:4 | a#5:3 g#5 f#5:4 | e#5:2 d#5:2 c#5:2 g#4:2 | a#4:8',
  a='B C# B F# G#m C# F# B', b='G#m B C# B G#m F# C# F#', i='B C# B F#',
  mo='arp concert 47-90 r6 | 0:0 1:2 2:4 3:6 4:5 6:4 | 0:0 2:3 3:5 5:6 6:4', gl='arp glock 82-102 r4 | 3:2 | - | 5:1 | 1:3', vb='arp vibes 59-83 r6 | 0:0 4:2 | 2:1 6:3', pz='arp pizz 35-54 r3 | 0:0 4:1', ce='arp cspic 47-62 r1 | 0:0 2:1 4:2 6:1',
  k='kit triangle 0:.12 ; frame 0:.3', k2='kit frame 0:.5 4:.3 ; tap 3:.2 6:.3 ; shack 0:.3 2:.2 4:.3 6:.2', k3='kit mallet 0:.5 4:.3 ; shake 0:.35 1:.2 2:.3 3:.2 4:.35 5:.2 6:.3 7:.25 ; frame 0:.6 3:.3 4:.4',
  form='''
  i : - / mo / dyn=.5
  A : ~flute-1 / mo pz / 
  A : ~flute-1+viola / mo vb k / bass pad=soft
  B : ~cello-1 / vb gl pz k2 / pad=high bass
  A : ~horn / mo pz k2 / pad=glass bass dyn=.85
  B : ~violins / mo ce k3 / pad=low bass=bass:0,4 ans=clarinet:55-67
  A : ~violins+oboe / mo ce vb k3 / pad=wide bass=bass:0,4 swell
  B : ~warm / vb gl / pad=glass dyn=.7
  i : - / mo gl / dyn=.45''', end='concert', roll=.16)

piece('graveyard-16', 'The Gravestone Misspelled Him', 'he has written to the mason eleven times, in frost',
  speed=.21, size=8, beat=2, key='A harm', lilt=(0, .15), hall=(1.7, .95), orn=.3,
  A='e5:3 d5 c5 b4 a4:2 | f5:3 e5 d5 b4 g#4:2 | e4 g#4 b4 e5 c5:2 a4 c5 | b4:3 a4 g#4:4 | c5:3 e5 a5 g#5 a5:2 | f5:3 d5 c5 e5 a4:2 | d5 f5 a5 f5 e5 d5 b4 g#4 | a4:4 -:4',
  B='c5:2 e5 g5 e5:2 c5:2 | d5 e5 d5 b4 g4:4 | a4:2 c5 e5 a5:2 g5:2 | f5 e5 d5 c5 b4:4 | d5:2 f5 a5 f5:2 d5:2 | c5 e5 a5 e5 c5:4 | b4 d5 f5 e5 d5 c5 b4 g#4 | a4:4 a4:4',
  a='Am Dm/E E/Am E Am Dm/A Dm/E Am', b='C G Am Dm/E Dm Am E Am', i='Am Dm E Am',
  om='arp tuba 28-45 r1 | 0:0 4:1', pa='stab gstac:48-60 vpizz:60-72 | 2:.6 6:.6 | 2:.6 5:.35 6:.6', og='arp organ 57-74 r1 | 2:1 3:2 6:2 7:3 | 2:2 6:1', xy='arp xylo 74-94 r1 | - | - | - | 4:1 5:2 6:3 7:1', hs='arp harpsi 52-76 r1 | 1:1 3:2 5:3 7:2',
  k='kit block 0:.25 2:.2 4:.25 6:.25 7:.12 ; tap 2:.2 6:.25', k2='kit frame 0:.6 4:.45 ; tap 2:.35 3:.15 6:.4 7:.2 ; tamb 2:.2 6:.3 ; slot 0:.2 4:.2',
  form='''
  i : - / om pa k / dyn=.6
  A : clarinet / om pa k / 
  A : clarinet+bassoon-1 / om pa k / 
  B : fiddle / om pa og k2 / pad=soft
  A : wail / hs k / bass dyn=.85
  B : ~oboe / hs om k / bass pad=organ
  A : xylo / om pa k2 / orn=0 ans=bassoon:48-60
  A : tuba-1>fiddle>pizz>piccolo-1 / k / orn=.05
  B+2 : fiddle+clarinet / om pa hs k2 / bass pad=low
  A+2 : violins+fiddle / om pa xy hs k2 / bass pad=low ans=horn:51-63
  A : clarinet / om pa k / dyn=.7''', end='harpsi', roll=.03)

piece('graveyard-17', 'Candle, Bread, a Little Salt', 'the things one leaves; the things that are gone in the morning',
  speed=.38, size=8, beat=2, key='B minor', hall=(2.7, .9), sway=.09, orn=.1, slow=1.6, air=1.,
  A='f#4:3 g4 f#4:2 b4:2 | d5:4 c#5:4 | b4:3 a4 g4:2 e4:2 | f#4:8 | e4:3 f#4 g4:2 b4:2 | a4:4 d5:4 | c#5:2 b4:2 a#4:2 c#5:2 | b4:8',
  B='d5:4 f#5:4 | e5:3 d5 c#5:4 | d5:4 b4:4 | a4:8 | g4:4 b4:2 e5:2 | d5:3 c#5 b4:4 | g4:2 e4:2 f#4:2 a#4:2 | b4:8',
  a='Bm Bm/F# Em Bm Em D F# Bm', b='D A Bm D/D Em Bm Em/F# Bm', i='Bm G Em F#',
  og='arp organ 59-76 r5 | 0:0 4:2 | 2:1 6:3', gt='arp gut 42-66 r4 | 0:0 2:2 3:3 6:2 | 0:0 1:1 4:3', hp='arp concert 47-83 r6 | 0:0 1:2 2:3 4:4 | 0:1 3:3 6:5', bl='arp vibes 59-78 r6 | 0:0 4:2 | - | 2:1 6:3 | -', ps='arp psaltery 71-88 r5 | - | 5:2 | - | 3:1',
  k='kit mallet 0:.2 | - | - | -', k2='kit frame 0:.3 ; triangle 4:.1 | mallet 0:.3',
  form='''
  i : - / gt bl / dyn=.55 wind
  A : ~viola / gt / 
  A : ~clarinet / gt ps k / bass
  B : ~cello / hp k / bass pad=organ
  A : ~fiddle-1 / og bl k / bass dyn=.85
  B : ~violins / hp gt k2 / bass pad=low ans=bassoon:47-59
  A : ~oboe-1+cello / hp og ps k2 / bass pad=soft
  A : ~viola / gt bl / dyn=.6 wind''', end='gut', roll=.2)

piece('graveyard-18', 'Seventeen Black Umbrellas', 'it has not rained since; they are simply attached to them',
  speed=.236, size=6, beat=2, key='D minor', lilt=(.02, 0), hall=(1.9, .9), sway=.06, orn=.25,
  A='a4:2 d5:2 e5:2 | f5:3 e5 d5:2 | c#5:2 d5:2 bb4:2 | a4:6 | g4:2 bb4:2 d5:2 | f5:3 e5 d5:2 | c#5:2 e5:2 g4:2 | f4:6',
  A2='a4:2 d5:2 e5:2 | f5:3 g5 a5:2 | bb5:2 a5:2 g5:2 | f5:6 | e5:2 g5:2 bb4:2 | a4:3 d5 f5:2 | e5:2 g4:2 c#5:2 | d5:6',
  B='bb4:2 d5:2 f5:2 | f5:3 g5 f5:2 | e5:2 c5:2 g4:2 | a4:6 | bb4:2 d5:2 g5:2 | f5:3 e5 d5:2 | b4:2 d5:2 g#4:2 | a4:6',
  a='Dm Dm A/A/Gm Dm/Dm/A Gm Dm A Dm', a2='Dm Dm Gm Dm Gm/Gm/Gm Dm A Dm', b='Bb Bb C F Gm Dm E A', i='Dm Gm A Dm',
  om='arp pizz 38-55 r1.5 | 0:0 | 0:1', pa='stab kstac:57-70 | 2:.6 4:.6 | 2:.6 4:.6 5:.3', hs='arp harpsi 57-81 r1.5 | 2:1 4:2 | 2:2 3:3 4:4', hp='arp harp 45-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:3', gl='arp glock 81-98 r3 | - | - | - | 2:1 4:2',
  k='kit tap 2:.2 4:.25', k2='kit mallet 0:.35 ; tap 2:.3 4:.35 5:.15 ; triangle 2:.13 ; tamb 4:.2',
  form='''
  i : - / om pa k / dyn=.6
  A : bassoon / om pa k / 
  A2 : clarinet / om pa hs k / 
  B : ~viola / hp k2 / bass pad=soft
  A : ~oboe / om hs gl k / bass
  A2 : ~violins / hp pa k2 / bass pad=soft
  B : ~cello-1 / hp gl / bass pad=organ dyn=.8
  A : tuba / om k / orn=.05 dyn=.85
  B+2 : ~violins+horn-1 / hp hs k2 / bass pad=low ans=clarinet:56-68
  A2+2 : ~violins+fiddle / om pa hs hp k2 / bass pad=low
  A : bassoon / om pa k / dyn=.65''', end='harpsi', roll=.08)

piece('graveyard-19', 'The Undertaker’s Holiday Photographs', 'here is the sea; here is a very nice cemetery by the sea',
  speed=.2, size=8, beat=2, key='F minor', lilt=(0, .17), hall=(1.5, .95), orn=.25,
  A='c5 -:1 ab4 c5 f5:2 eb5:2 | db5 c5 bb4 ab4 g4:4 | bb4 -:1 g4 bb4 eb5:2 db5:2 | c5 bb4 ab4 g4 ab4:4 | f4 ab4 db5 f5 ab5:2 g5:2 | f5 eb5 c5 ab4 c5:4 | bb4 db5 g4 bb4 e4 g4 c5 bb4 | ab4:2 f4:2 f4:4',
  B='ab5:2 g5 f5 eb5:2 c5:2 | db5:2 eb5 f5 eb5:4 | g5:2 f5 eb5 db5:2 bb4:2 | c5:2 d5 e5 f5:4 | f5:2 gb5 f5 db5:2 bb4:2 | ab4:2 c5 f5 ab5:4 | g5 f5 db5 bb4 g4 c5 e5 g5 | f5:4 f4:4',
  a='Fm Bbm/C Eb Ab/Fm Db Ab Bbm/C Fm', b='Fm/Ab Db/Ab Eb C/Fm Bbm Fm Bbm/C Fm', i='Fm Db Bbm C',
  ty='arp bspic 29-46 r1 | 0:0 4:1', hs='stab vpizz:60-72 kstac:58-70 | 2:.6 6:.6 | 2:.6 5:.4 6:.6', og='arp organ 60-77 r1 | 1:1 3:2 5:3 | 2:2 7:1', hn='arp harpsi 53-77 r1 | - | - | - | 4:1 5:2 6:3 7:4',
  k='kit tap 2:.22 6:.27 7:.13 ; block 0:.18 4:.18', k2='kit frame 0:.55 4:.42 ; tap 2:.32 6:.37 7:.18 ; shake 0:.2 2:.15 4:.2 6:.2 ; slot 3:.15 7:.15',
  form='''
  i : - / ty hs k / dyn=.6
  A : bassoon / ty hs k / 
  A : oboe+clarinet-1 / ty hs k / 
  B : fiddle / ty og k2 / pad=soft
  A : tuba+pizz / hs k / orn=.05 dyn=.9
  B : ~clarinet / ty hs og k / bass
  A : vpizz>bassoon>xylo-1>clarinet-1 / ty k / orn=.05
  A+2 : fiddle+oboe / ty hs hn k2 / bass pad=soft
  B+2 : violins+clarinet / ty hs og k2 / bass pad=low ans=horn:52-64
  A+2 : fiddle+bassoon / ty hs hn k2 / bass pad=low
  A : bassoon / ty hs k / dyn=.7''', end='harpsi', roll=.03)

piece('graveyard-20', 'Unfinished, by the Late Composer', 'he comes back every full moon to change one note',
  speed=.36, size=6, beat=2, key='C# minor', hall=(2.7, .9), sway=.1, orn=.05, slow=1.7, air=1.,
  A='g#4:2 c#5:2 e5:2 | d#5:3 c#5 g#4:2 | a4:2 c#5:2 f#5:2 | e5:6 | f#5:2 e5:2 c#5:2 | b4:3 a4 e5:2 | d#5:2 c#5:2 c5:2 | c#5:6',
  B='g#5:4 f#5:2 | e5:3 d#5 c#5:2 | f#5:4 e5:2 | d#5:6 | e5:4 c#5:2 | a4:3 b4 c#5:2 | d#5:2 f#5:2 c5:2 | g#4:6',
  a='C#m G#/C#m/C#m F#m A F#m E G# C#m', b='C#m A F#m G# C#m A G# G#', i='C#m A F#m G#',
  pn='arp piano 37-68 r5 | 0:0 1:1 2:2 3:3 5:4 | 0:0 2:2 4:3', og='arp organ 61-79 r5 | 0:1 | -', hp='arp concert 37-76 r5 | 0:0 1:1 2:2 3:3 4:4 | 0:0 3:3 5:5', bl='arp chime 64-76 r8 | - | - | - | 2:0', ps='arp psaltery 71-90 r5 | 4:1 | - | 2:2 5:3 | -',
  k='kit block 0:.09 | -', k2='kit mallet 0:.3 ; triangle 2:.07',
  form='''
  i : - / pn / dyn=.5
  A : piano+1 / pn / 
  A : ~cello / pn ps k / bass
  B : ~viola / hp bl k / bass pad=high
  A : ~flute-1 / pn og / bass dyn=.85
  B : ~violins / hp pn k2 / bass pad=low ans=bassoon:49-61
  A : ~oboe+cello / hp ps bl k2 / bass pad=soft
  A : piano+1 / pn / dyn=.65''', end='piano', roll=.2)

piece('graveyard-21', 'The Sexton Whistles So They Know It Is Him', 'manners matter, even down there',
  speed=.215, size=8, beat=2, key='G minor', lilt=(0, .13), hall=(1.7, 1.), orn=.25,
  A='d5:2 g4 a4 bb4:2 d5:2 | c5 bb4 a4 c5 g4:4 | eb5:2 d5 c5 bb4:2 g4:2 | a4:4 d4:4 | d5:2 g5 f5 eb5:2 d5:2 | c5 d5 eb5 c5 d5:4 | bb4:2 a4 g4 a4:2 f#4:2 | g4:6 -:2',
  B='g5:3 f5 d5:2 bb4:2 | eb5:3 d5 c5:4 | f5:3 eb5 c5:2 a4:2 | d5:6 -:2 | eb5:3 f5 g5:2 eb5:2 | d5:3 c5 bb4:4 | c5 d5 eb5 g5 f#5 eb5 c5 a4 | g4:6 -:2',
  a='Gm Cm/Gm Eb D Gm Cm/Gm Gm/D Gm', b='Gm Cm F D Eb Gm Cm/D Gm', i='Gm Eb Cm D',
  bs='arp pizz 38-55 r1 | 0:0 4:1', gt='arp gut 50-70 r1.5 | 2:1 3:2 6:3 | 2:2 5:1 6:3', bn='arp bassoon 43-58 r1 | 0:0 4:1 | 0:1 4:0 6:1', vb='arp vibes 62-82 r2 | - | 4:1 6:2 | - | 2:3 4:2 5:1',
  k='kit block 2:.13 6:.15 7:.08', k2='kit frame 0:.45 4:.32 ; block 2:.13 5:.08 6:.17 7:.12 ; shake 0:.12 2:.1 3:.07 4:.13 6:.11 7:.08 ; tamb 6:.12',
  form='''
  i : - / bs k / dyn=.6
  A : tin-1 / bs gt k / 
  A : ocarina / bs gt k / 
  B : ~clarinet / bs gt bn k / 
  A : pluck+vpizz / bs gt vb k2 / 
  B : ~viola / bs gt k2 / pad=soft
  A : tuba>glock-1>oboe>pizz / gt k / orn=.1
  B : ~cello / bs gt k / pad=high dyn=.9
  A+2 : fiddle+recorder / bs gt vb k2 / 
  B+2 : ~violins / bs gt bn k2 / pad=low ans=horn:51-63
  A : tin-1 / bs gt k / dyn=.7''', end='gut', roll=.08)

piece('graveyard-22', 'Mausoleum with a View', 'three sides ocean, one side regret',
  speed=.34, size=6, beat=2, key='D minor', hall=(3., .9), sway=.07, orn=.1, slow=1.5, air=1.,
  A='a4:3 bb4 a4:2 | f4:4 d4:2 | g4:3 a4 bb4:2 | a4:6 | d5:3 e5 f5:2 | e5:3 d5 c5:2 | bb4:2 a4:2 g4:2 | a4:6',
  B='f5:4 e5:2 | d5:4 a4:2 | bb4:3 d5 g5:2 | f5:6 | e5:4 c5:2 | f5:3 e5 d5:2 | c#5:2 d5:2 e5:2 | d5:6',
  a='Dm Dm Gm Dm Bb C Gm A', b='Bb Dm Gm Bb C Dm A Dm', i='Dm Bb Gm A',
  hp='arp concert 38-69 r5 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:3 4:4', pi='arp piano 50-77 r4 | - | 2:2 3:1 4:3 | - | 1:3 3:2', lo='arp cello 38-55 r5 | 0:0 | 0:1', gl='arp glass 72-87 r8 | 2:1 | - | - | -',
  k='kit shack 0:.07 | -', k2='kit mallet 0:.3 4:.16 ; shack 3:.07',
  form='''
  i : - / hp / wind dyn=.5
  A : ~cello / hp k / 
  A : ~oboe / hp pi k / 
  B : ~viola / hp lo k / pad=soft
  A : ~low_rec+pizz / hp gl k / pad=organ dyn=.9
  B : ~clarinet / hp pi k2 / bass pad=high
  A : ~violins / hp lo k2 / pad=low
  B : ~violins+horn-1 / hp pi k2 / bass pad=low swell
  A : ~cello+flute / hp gl k / bass dyn=.85
  A : ~oboe / hp / wind dyn=.6''', end='concert', roll=.17)

piece('graveyard-23', 'Rummage Sale at the Crypt', 'gently used shroud; one owner',
  speed=.172, size=7, beat=2, key='B harm', hall=(1.4, 1.), orn=.25,
  A='b4 c#5 d5:2 f#5:2 e5 | d5 c#5 b4:2 a#4:3 | b4 c#5 d5:2 g5:2 f#5 | f#5:4 -:3 | g5 f#5 e5:2 b5:2 g5 | f#5 e5 d5:2 b4:3 | c#5 e5 d5 c#5 a#4:2 c#5 | b4:4 -:3',
  B='d5:4 f#5 e5 d5 | e5:4 g5:3 | c#5:4 e5 d5 c#5 | d5:4 f#5:3 | b5:4 a5 g5 f#5 | g5:4 e5:3 | f#5:2 g5:2 e5 c#5 a#4 | b4:7',
  a='Bm Bm/F# Bm Bm Em Bm F# Bm', b='Bm Em A D Bm Em F# Bm', i='Bm Em F# Bm',
  l='hand gut | 0b 2s 4f 6s', st='arp gstac 40-57 r1 | 0:0 2:1 4:0 6:1', xy='arp xylo 71-90 r1 | - | 4:1 5:2 6:3 | - | 0:4 1:3 2:2', cl='arp clarinet 55-72 r1 | 2:1 6:2 | 2:2 5:1', pz='arp vpizz 59-78 r1 | 0:0 1:1 2:2 4:3 6:2 | 0:3 2:2 4:1 5:2',
  k='kit block 0:.2 4:.17 6:.12 ; tap 2:.18', k2='kit frame 0:.55 4:.42 ; tap 2:.3 3:.12 5:.15 6:.32 ; block 0:.14 4:.15 ; tamb 2:.15 6:.2 ; shake 0:.13 1:.08 3:.09 4:.14 5:.09', f='kit tap 0:.35 1:.35 2:.45 3:.45 4:.55 5:.6 6:.7 ; frame 0:.55 4:.55',
  form='''
  i : - / st k / dyn=.65
  A : bassoon / st k / 
  A : clarinet+pluck / l st k / fill=f
  B : ~oboe / l pz k2 / bass=bass:0,4
  A : xylo-1 / st cl k / 
  B : fiddle / l st k2 / bass=bass:0,4 fill=f
  A : piccolo-1>tuba>pizz>bone / st k / orn=.05
  B : ~cello+viola / l pz k / bass=bass:0,4 pad=high dyn=.9
  A : recorder+vpizz / l st xy k2 / fill=f
  B+3 : violins / l pz cl k2 / bass=bass:0,4 pad=soft
  A+3 : violins+clarinet / l st xy k2 / bass=bass:0,4 pad=low fill=f
  B+3 : ~violins+trumpet-1 / l pz st k2 / bass=bass:0,4 pad=low
  A : bassoon+pizz / st k / dyn=.75''', end='gut', roll=.04)

piece('graveyard-24', 'Fog Lamp for Lost Relations', 'left at the third angel, past the uncle',
  speed=.28, size=9, beat=3, key='E minor', cut=3, hall=(2.4, .95), sway=.06, orn=.2, slow=1.3,
  A='e5:3 g5:3 f#5:3 | e5:2 d5 b4:6 | c5:3 e5:3 d5:3 | b4:6 -:3 | a4:3 c5:3 e5:3 | d5:2 b4 g4:6 | a4:3 b4:3 f#4:3 | e4:6 -:3',
  B='g4:3 b4:3 e5:3 | d5:6 f#5:3 | e5:3 c5:3 a4:3 | b4:6 g4:3 | c5:3 e5:3 g5:3 | f#5:6 d5:3 | c5:3 b4:3 a4:3 | b4:9',
  a='Em Em C Em Am G Am/B/B Em', b='Em D Am Em C D Am B', i='Em C Am B',
  gt='arp gut 40-67 r3 | 0:0 1:1 2:2 3:3 5:2 6:4 8:3 | 0:0 3:2 4:3 6:4', hp='arp harp 40-74 r5 | 0:0 3:2 6:4 | 0:0 2:1 3:3 6:5', gk='arp glock 83-98 r4 | - | 6:2 | - | 3:1', bn='arp bassoon 43-58 r3 | 0:0 | 0:1 6:0',
  k='kit shack 0:.07 6:.05 | -', k2='kit frame 0:.32 3:.13 6:.2 ; shake 0:.09 2:.06 3:.09 5:.06 6:.1 8:.07',
  form='''
  i : - / gt / dyn=.55
  A : ~low_rec / gt k / 
  A : ~clarinet / gt bn k / 
  B : ~cello / hp gt k / bass=bass:0,6 pad=soft
  A : ~viola / gt gk k / pad=organ dyn=.9
  B : ~oboe / hp bn k2 / bass=bass:0,6 pad=high
  A : ~violins / gt hp k2 / bass=bass:0,6 pad=low
  B : ~violins+horn-1 / gt hp gk k2 / bass=bass:0,6 pad=low
  A : ~low_rec+cello-1 / gt k / dyn=.7''', end='gut', roll=.13)

piece('graveyard-25', 'Epitaph: He Was Usually Early', 'and here he is, waiting for the rest of us',
  speed=.262, size=6, beat=2, key='Ab major', hall=(2.1, 1.), sway=.06, orn=.2, slow=1.4,
  A='eb5:2 c5:2 ab4:2 | bb4:3 c5 db5:2 | c5:2 ab4:2 f4:2 | eb4:6 | ab4:2 c5:2 f5:2 | eb5:3 db5 c5:2 | bb4:2 g4:2 bb4:2 | ab4:6',
  B='f5:3 eb5 c5:2 | db5:3 c5 bb4:2 | eb5:3 db5 bb4:2 | c5:6 | f4:3 ab4 c5:2 | bb4:3 ab4 f4:2 | bb4:2 db5:2 g5:2 | ab5:6',
  a='Ab Eb Fm Ab Fm Ab Eb Ab', b='Fm Bbm Eb Ab Fm Bbm Eb Ab', i='Ab Fm Db Eb',
  wz='arp gut 51-70 r1.5 | 2:1 4:2 | 2:2 4:1', bs='arp pizz 34-51 r1 | 0:0', pi='arp piano 51-77 r2.5 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:3 4:2', hp='arp harp 44-76 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 4:4', gk='arp glock 80-96 r3 | - | - | - | 2:1 4:2',
  k='kit tap 2:.09 4:.1', k2='kit frame 0:.35 ; tap 2:.11 4:.13 ; tamb 2:.09 4:.12 5:.06',
  form='''
  i : - / bs wz k / dyn=.6
  A : ~tenor / bs wz k / 
  A : ~clarinet / bs wz pi k / 
  B : ~cello / hp k / bass=bass:0 pad=soft
  A : vibes+pluck / bs wz gk k2 / 
  B : ~horn-1 / hp bs k2 / pad=high
  A : ~oboe / bs pi k / pad=glass dyn=.9
  B : ~violins / hp wz k2 / bass=bass:0 pad=low
  A : ~violins+clarinet / bs wz pi gk k2 / pad=low
  A : ~tenor / bs wz k / dyn=.7''', end='gut', roll=.1)

piece('graveyard-26', 'The Stones Hum after Midnight', 'one row begins, the next row knows the second voice; a waltz for people who have all night',
  film=True, speed=.3, size=6, beat=2, key='B harm', hall=(3.2, .7), orn=0, sway=.05, slow=1.7, air=1.,
  A='f#4:4 g4:2 | f#4:6 | b4:4 c#5:2 | d5:6 | e5:4 d5:2 | c#5:4 b4:2 | a#4:4 c#5:2 | b4:6 | d5:4 e5:2 | f#5:6 | g5:4 e5:2 | c#5:6 | d5:4 b4:2 | g4:4 e4:2 | f#4:4 a#4:2 | b4:6',
  B='b4:2 a4:2 g4:2 | f#4:6 | g4:2 f#4:2 e4:2 | d4:4 e4:2 | f#4:2 g4:2 a4:2 | b4:4 d5:2 | c#5:2 b4:2 a#4:2 | b4:6',
  i='Bm Bm G F#', a='Bm Bm Bm Bm Em F# F# Bm G Bm Em F# Bm Em F# Bm', b='G Bm Em Bm D G F# Bm', z='G Em Bm B',
  pz='arp apizz 54-70 r2 | 2:1 4:2 | 2:2 4:1', bell='arp toll 74-88 r6 | 0:0 | - | - | -', hp='arp concert 47-71 r5 | 0:0 2:2 4:3',
  heart='kit sub 0:.24 1:.14 | sub 0:.2', w='kit giant 0:.6 ; tap 2:.35 4:.3 | giant 0:.55 5:.25 ; tap 2:.35 4:.3', w2='kit war 0:.8 ; giant 0:.5 3:.3 ; tap 2:.5 4:.45 | war 0:.75 5:.4 ; tap 2:.5 3:.25 4:.45 ; sub 0:.5',
  form='''
  i : - / heart bell / pad=hum dyn=.45>.6
  A : ~maids / w pz / bass=bass:0 dyn=.6>.75 rit=.2
  B : ~monks-1+~cello-1 / w hp / bass=bass:0,4 dyn=.7>.85
  A : ~women+~viola / w2 pz hp / bass=bass:0,4 pad=choir dyn=.85>1.1 rit=.35 hold=3 swell=thunder
  B : ~monks-1 / heart / tempo=.8 pad=hum dyn=.45>.55
  A+2 : ~women+~violins / w2 hp pz / bass=bass:0,2,4 pad=low+choir dyn=.95>1.25 rit=.4
  z+2 : - / heart bell / pad=hum tempo=.8 dyn=.55>.35''', end='toll:c#6 maids:g#4,c#5 monks:c#3,g#3 ground:c#2', roll=.05)

piece('graveyard-27', 'The Bell-Ringer Is Late, So They Dance', 'an hour with no owner between midnight and one; bones keep better time than drums, and they do not get tired',
  film=True, speed=.165, size=6, beat=3, key='G harm', hall=(2.4, .85), orn=.15, sway=.03, slow=1.5, air=1.5,
  A='d5 g4 d5 eb5:2 d5 | c5 a4 c5 d5:3 | bb4 g4 bb4 c5:2 bb4 | a4 f#4 a4 d4:3 | g4 bb4 d5 g5:2 f5 | eb5 c5 eb5 g5:3 | f#5 d5 c5 a4 bb4 c5 | bb4 a4 g4:4',
  B='g5:3 f5:3 | eb5:3 d5:3 | c5:3 eb5:3 | d5:6 | bb4:3 d5:3 | c5:3 a4:3 | bb4 a4 g4 f#4 g4 a4 | d5:6',
  C='g4:6 | bb4:6 | a4:6 | d5:6 | c5:6 | bb4:6 | a4:6 | a4:6',
  H='bb3:6 | a3:6 | bb3:6 | a3:6 | bb3:6 | c4:6 | d4:3 f#4:3 | g4:6',
  E='d4:6 | g4:3 bb4:3 | g4:6 | bb4:6 | g4:6 | f4:3 a4:3 | g4:3 f#4:3 | f#4:6',
  i='Gm Gm D Gm', a='Gm D7 Gm D Gm Cm D Gm', b='Gm/Bb Cm/Gm Cm Gm Gm F/D Gm/D D', c='Gm Eb F Bb Cm Gm D D', z='Gm Cm G5 G5',
  pz='arp pizz 38-55 r1.5 | 0:0 3:1 | 0:0 3:2 5:1', ap='stab apizz:55-70 vpizz:67-79 | 2:.7 5:.7 | 2:.7 3:.4 5:.7', bones='arp xylo 72-91 r1 | 0:1 2:2 3:3 5:2 | 1:3 2:2 4:1 5:0', hc='arp harpsi 50-74 r2 | 0:0 1:2 2:3 3:4 4:3 5:2', cs='arp cspic 43-60 r1 | 0:0 2:1 3:0 4:1 5:2 | 0:0 1:0 2:1 3:2 5:1', bl='arp toll 67-79 r9 | 0:0 | - | - | -', gl='arp glock 79-94 r4 | - | 3:2',
  q='kit tap 0:.25 ; clack 3:.15 | clack 3:.15 5:.12', k='kit frame 0:.8 3:.45 ; clack 2:.3 3:.35 5:.35 ; shake 0:.2 2:.15 3:.2 5:.15 | frame 0:.8 3:.45 5:.3 ; clack 2:.3 4:.25 5:.35 ; shake 0:.2 2:.15 3:.2 5:.15',
  k2='kit war 0:.9 3:.6 ; tenors 2:.4 5:.5 ; clack 0:.4 2:.4 3:.45 5:.5 ; tamb 3:.35 | war 0:.9 3:.6 5:.4 ; tenors 1:.35 2:.45 4:.4 5:.6 ; clack 0:.4 2:.4 3:.45 5:.5 ; tamb 3:.35', f='kit war 0:1 3:.9 ; tenors 0:.5 1:.6 2:.6 3:.8 4:.9 5:1',
  form='''
  i : - / bl q / wind dyn=.45>.55 tempo=.8
  A : pizz / q pz / dyn=.6>.65 orn=0
  A : fiddle / pz ap k / dyn=.7>.8
  A : fiddle+xylo / pz ap k gl / with=H@~clarinet-1 dyn=.8>.9 orn=0 fill=f
  B : ~violins / cs pz k ap / with=E@~cello-1 dyn=.9>1
  B : ~violins+oboe / cs hc k2 / bass=bass:0,3 with=E@~viola-1 pad=soft dyn=1>1.1 fill=f rit=.3 hold=3
  C : ~maids / bl gl / pad=hum tempo=.55 dyn=.45>.55
  C : ~maids / bl pz / with=E@~monks-1 pad=hum tempo=.55 dyn=.55>.7 rit=.3 hold=2
  A : bassoon+xylo / pz q / tempo=.8 dyn=.6>.7 orn=0
  A : fiddle+vspic / cs pz bones k2 / with=H@~cello-1 tempo=1.05 dyn=.95>1.05 orn=0 fill=f
  B : ~women+~violins / cs hc bones k2 / bass=bass:0,3 with=E@~men-1 pad=low tempo=1.08 dyn=1.1>1.2 fill=f
  A+2 : fiddle+vspic+~violins / cs hc bones k2 / bass=bass:0,3 pad=low with=H@~men tempo=1.12 dyn=1.2>1.35 orn=0 fill=f rit=.3''', end='war: clack: pizz:a2 cspic:a2,e3 vspic:a4,c5,e5 toll:a4', roll=.01)

piece('graveyard-28', 'Midnight, by the Bones', 'on the twelfth stroke they put on their good hats; the fiddler tunes one string flat, for old times’ sake',
  film=True, speed=.165, size=6, beat=2, key='A harm', hall=(2., .9), orn=.15, sway=.03, slow=1.5, air=2.,
  A='e5:2 c5:2 a4:2 | b4:2 c5:2 d5:2 | e5:2 f5:2 e5:2 | b4:6 | d5:2 b4:2 g#4:2 | a4:2 b4:2 c5:2 | b4:2 a4:2 g#4:2 | a4:4 -:2 | e5:2 c5:2 a4:2 | b4:2 c5:2 d5:2 | e5:2 g#5:2 a5:2 | f5:6 | e5:2 d5:2 c5:2 | b4:2 e5:2 g#4:2 | a4:2 b4:2 g#4:2 | a4:4 -:2',
  B='a4 b4 c5 d5 e5 f5 | e5 d5 c5 b4 a4 c5 | b4 c5 d5 e5 f5 g#5 | a5:2 e5:2 c5:2 | d5 e5 f5 d5 a4 d5 | c5 d5 e5 c5 a4 c5 | b4 d5 c5 b4 a4 g#4 | a4:2 e5:2 a4:2',
  C='c5:6 | b4:4 a4:2 | f4:6 | e4:6 | f4:4 a4:2 | c5:4 e5:2 | d5:4 b4:2 | c5:6 | e5:6 | d5:4 c5:2 | a4:6 | f5:6 | e5:4 c5:2 | b4:4 g#4:2 | a4:6 | a4:6',
  i='A5 A5 E A5', a='Am E Am E E Am E Am Am E Am Dm Am E E Am', b='Am Am E Am Dm Am E Am', c='Am E Dm Am Dm Am Bdim Am Am Dm Dm Dm Am E Am Am', z='Am E A5 A5',
  oom='arp bass 31-48 r3 | 0:0 | 0:1', pah='stab vpizz:62-74 apizz:55-66 | 2:.7 4:.6', bo='arp xylo 67-86 r1 | 2:1 3:2 4:3 | - | 1:3 2:2 4:1 | -', bl='arp toll 57-69 r9 | 0:0', cs='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:1', bas='arp bspic 28-43 r1 | 0:0 2:1 4:1 | 0:0 4:1', asp='arp aspic 55-72 r1 | 0:0 1:1 2:2 3:3 4:2 5:1',
  tock='kit block 0:.2 ; slit 2:.12 4:.1', k='kit frame 0:.8 ; clack 2:.4 4:.35 ; block 3:.15 5:.2 | frame 0:.8 3:.3 ; clack 2:.4 4:.35', k2='kit war 0:1 ; sub 0:.5 ; clack 1:.25 2:.5 4:.45 5:.3 ; tenors 3:.4 5:.5 ; tamb 2:.3 4:.3 | war 0:1 4:.5 ; sub 0:.5 ; clack 2:.5 4:.45 ; tenors 1:.35 3:.5 5:.55 ; tamb 2:.3 4:.3', f='kit war 0:1 2:.8 4:.95 ; tenors 0:.5 1:.55 2:.65 3:.75 4:.85 5:1 ; clack 0:.5 2:.5 4:.6',
  form='''
  i : - / bl / wind dyn=.5>.6 tempo=.7
  B : fiddle-1 / tock / dyn=.6>.7
  A : fiddle / oom pah tock / dyn=.75>.85
  A : xylo+fiddle / oom pah k / dyn=.85>.95 fill=f
  B : vspic+xylo / k bas cs / dyn=.95>1.05 fill=f
  C : ~men-1 / k bas cs bo / pad=low dyn=1>1.1 fill=f rit=.3 hold=3
  C : ~maids / tock bl / wind pad=hum tempo=.7 dyn=.45>.6
  B : fiddle+xylo / oom pah k / dyn=.8>1 fill=f swell=scrape
  A : ~violins+fiddle / k2 bas cs pah / pad=low dyn=1.1>1.2 fill=f tempo=1.06
  B : vspic+aspic+xylo / k2 bas cs / dyn=1.15>1.2 fill=f tempo=1.1
  A : ~violins+fiddle / k2 bas cs asp pah / pad=low with=C@~women+~men-1 dyn=1.25>1.4 fill=f tempo=1.12 rit=.35
  z : - / bl tock / wind dyn=.45>.25 tempo=.7''', end='toll:a3 fiddle:a4 xylo:a5 cello:a2,e3', roll=.05)

piece('graveyard-29', 'The Gravedigger Sings to the New Ones', 'low, so the old ones do not get jealous; it is mostly about the weather, and who is feeding their cats',
  film=True, speed=.27, size=6, beat=3, key='E minor', hall=(2.6, .95), orn=.2, sway=.06, slow=1.8, air=1.,
  A='b4:2 e5 d5:2 b4 | a4:2 b4 g4:3 | f#4:2 a4 d5:2 c5 | b4:6 | b4:2 e5 f#5:2 g5 | f#5:2 d5 e5:3 | c5:2 a4 b4:2 f#4 | e4:6',
  B='g5:3 f#5:2 e5 | d5:3 b4:3 | c5:2 d5 e5:2 c5 | b4:6 | a4:3 c5:2 e5 | d5:2 b4 g4:3 | a4:2 g4 f#4:2 b4 | e4:6',
  E='g4:6 | e4:3 d4:3 | f#4:6 | g4:6 | e4:6 | a4:3 g4:3 | e4:3 d#4:3 | g4:6',
  i='Em C G B', a='Em Am/G D Em Em D/Em Am/B Em', b='C G Am Em Am G Am/B Em', z='Em C E5 E5',
  gt='arp gut 40-66 r5 | 0:0 1:2 2:3 3:1 4:3 5:2 | 0:0 1:1 2:2 3:3 4:2 5:1', hp='arp harp 40-76 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:4 5:3', bl='arp toll 57-69 r9 | 0:0 | - | - | -', ce='arp cello 38-55 r5 | 0:0 3:1', vb='arp vibes 62-81 r5 | - | 2:3 5:1 | - | 1:2 4:3',
  k='kit frame 0:.4 3:.22 ; tap 2:.12 5:.14', k2='kit frame 0:.65 3:.4 ; sub 0:.35 ; tap 1:.14 2:.2 4:.14 5:.22',
  form='''
  i : - / gt bl / wind dyn=.45>.55
  A : tenor-1 / gt / wind dyn=.6>.7
  A : ~cello-1 / gt vb / dyn=.7>.8 rit=.2
  B : ~viola / hp gt ce / dyn=.75>.9
  A : tenor-1 / hp gt k / bass dyn=.85>.95 with=E@~viola-1
  B : ~monks-1+~cello-1 / gt k / bass dyn=.85>1 rit=.3 hold=3
  A : ~low_rec / vb bl / wind pad=hum dyn=.45>.6 tempo=.92
  B : ~maids+~viola / hp gt k2 / bass pad=soft dyn=.95>1.1 with=E@~monks-1
  A : ~violins-1+~cello-1 / hp gt k2 / bass pad=soft dyn=1.1>.95 with=E@~maids rit=.35 hold=3
  A : tenor-1 / gt bl / wind dyn=.6>.35 tempo=.88 rit=.5''', end='gut:e2,b2,e3,g3,b3 toll:e4 maids:b4', roll=.18)
