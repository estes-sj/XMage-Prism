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
  A='f5:3 db5:3 bb4:3 | c5:3 db5:3 f4:3 | gb4:3 bb4:3 eb5:3 | db5:9 | f5:3 gb5:3 ab5:3 | gb5:3 eb5:3 b4:3 | c5:3 a4:3 eb5:3 | db5:9'.replace(' b4:3 | c5', ' bb4:3 | c5'),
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
  i : - / bl t3 / dyn=.45''', end='chime', roll=.2)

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
