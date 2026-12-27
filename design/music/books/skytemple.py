"""The sky temple: harps, flutes, a small old organ, chimes, violins; light and height, with wind in it."""
from studio import piece

piece('skytemple-4', 'Kites for the Dead', 'one string each; they pull, gently, all day',
  speed=.215, size=9, beat=3, key='E major', cut=3, lilt=(0, .04, .02), hall=(1.9, 1.05), orn=.3,
  A='b4:2 e5 g#5:3 f#5 e5 c#5 | b4:2 e5 f#5:3 -:3 | c#5:2 e5 a5:3 g#5 f#5 e5 | f#5:6 -:3 | g#5:2 a5 b5:3 g#5 f#5 e5 | c#5:2 e5 a5:3 e5:3 | f#5 e5 d#5 b4:3 f#5:3 | e5:6 -:3',
  B='c#6:3 b5:2 g#5 e5:3 | f#5:3 g#5:2 f#5 d#5:3 | a5:3 g#5:2 e5 c#5:3 | b4:6 -:3 | c#5:3 e5:2 g#5 b5:3 | a5:3 f#5:2 e5 c#5:3 | d#5:3 f#5:2 a5 g#5:2 f#5 | e5:6 -:3',
  a='E E/B/B A B E A B E', b='C#m B F#m/F#m/A E C#m/C#m/E F#m B E', i='E A E B',
  up='arp concert 52-92 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 | 0:0 2:2 3:4 5:6 6:5 8:3', ky='arp fstac 75-93 r1 | - | 3:1 4:2 5:3 | - | 6:3 7:2 8:1', vp='arp vpizz 63-83 r1 | 0:0 3:2 6:1 | 0:1 2:2 3:3 6:2 8:1', cs='arp apizz 52-68 r1.5 | 0:0 5:2 6:1',
  k='kit triangle 0:.4 ; shake 0:.4 2:.3 3:.5 5:.3 6:.5 8:.3 ; tap 0:.4 6:.4', k2='kit frame 0:.7 6:.5 ; tap 3:.5 5:.3 8:.4 ; shake 0:.5 1:.3 2:.3 3:.5 4:.3 5:.3 6:.5 7:.3 8:.3 ; tamb 3:.4 6:.5',
  form='''
  i : - / up / dyn=.6 wind
  A : flute / up cs k / 
  A : flute+recorder / up vp cs k / bass=bass:0,6
  B : violins / up vp k2 / bass=bass:0,6 pad=soft
  B : fiddle+flute / up vp cs k2 / bass=bass:0,6 pad=soft ans=horn:52-64
  A : ~cello / ky cs / pad=high dyn=.75 with=A@~low_rec
  A : pluck>glock>fstac>kalimba / cs k / orn=0
  B : ~oboe+clarinet-1 / up ky k / bass=bass:0,6 pad=soft
  A+2 : violins+flute / up vp cs k2 / bass=bass:0,6 pad=low 2nd=clarinet
  B+2 : violins+recorder+flute / up vp cs ky k2 / bass=bass:0,6 pad=wide ans=horn:53-65
  A+2 : flute / up / pad=high dyn=.7''', end='concert', roll=.07)

piece('skytemple-5', 'The Bridge Is Made of Questions', 'you may cross when you stop asking whether it holds',
  speed=.38, size=8, beat=2, key='F# dorian', hall=(2.7, .95), sway=.08, orn=0.,
  A='c#5:4 b4:2 a4:2 | g#4:4 b4:4 | a4:3 b4 c#5:2 e5:2 | f#5:8 | e5:4 c#5:2 a4:2 | b4:3 a4 g#4:2 b4:2 | a4:4 g#4:2 e4:2 | f#4:8',
  B='f#5:4 g#5:2 a5:2 | g#5:4 e5:4 | f#5:3 e5 d#5:2 b4:2 | c#5:8 | a4:4 c#5:2 e5:2 | d#5:4 f#5:4 | e5:2 c#5:2 b4:2 g#4:2 | c#5:8',
  a='F#m E A/F#m F#m A E A/E F#m', b='F#m E B F#m A B C#m/E C#m', i='F#m A B F#m',
  org='arp pipes 54-78 r2 | 0:0 2:1 4:2 6:1 | 0:1 2:2 4:3 6:2', hp='arp concert 42-85 r6 | 0:0 1:2 2:3 4:5 6:4 | 0:0 3:4 5:6', cm='arp chime 66-88 r6 | 0:2 | - | 4:3 | -', bw='arp bowed 64-82 r7 | - | 0:2',
  k='kit gong 0:.3 | - | - | -', k2='kit frame 0:.5 5:.3 ; triangle 4:.2',
  form='''
  i : - / org / dyn=.55
  A : ~warm / org / pad=soft
  A : ~viola+warm / org hp k / bass
  B : ~violins / hp cm k2 / pad=pipes bass ans=cello:49-61
  A : ~oboe / org bw / pad=glass dyn=.8
  B : ~horn-1+cello-1 / hp cm k / pad=trem swell
  B : ~violins+warm / org hp k2 / pad=wide bass=bass:0,4 ans=horn:52-64
  A : ~clarinet / org cm / pad=soft dyn=.75
  i : - / org / dyn=.5''', end='concert', roll=.16)

piece('skytemple-6', 'Swifts', 'they sleep up there, they say, and drink the rain as it falls past',
  speed=.15, size=8, beat=2, key='D major', hall=(1.7, 1.1), sway=.02, orn=.15,
  A='f#5 a5 d6 a5 f#5 a5 e5 a5 | d5 a5 f#5 d5 e5:4 | g5 b5 d6 b5 g5 b5 f#5 b5 | e5 g5 c#5 e5 a5:4 | f#5 a5 d6 a5 b5 a5 f#5 d5 | e5 g5 b5 g5 a5 g5 e5 c#5 | d5 f#5 b4 d5 c#5 e5 a4 c#5 | d5:6 -:2',
  B='d5:6 e5:2 | f#5:6 a5:2 | g5:4 f#5:4 | e5:8 | b4:6 c#5:2 | d5:6 f#5:2 | e5:4 g5:4 | f#5:8',
  a='D D/A G A D Em Bm/A D', b='D D G/D A G Bm A7 D', c='Bm F#m G D Em Bm G A', i='D D G A',
  C='f#5:8 | c#5:6 a4:2 | b4:8 | a4:4 d5:4 | g5:8 | f#5:4 d5:4 | b4:6 d5:2 | c#5:8',
  vs='arp vspic 62-81 r1 | 0:0 1:1 2:2 3:1 4:0 5:1 6:2 7:1 | 0:1 1:2 2:3 3:2 4:1 5:2 6:3 7:2', as_='arp aspic 54-69 r1 | 0:0 2:1 4:0 6:1 | 0:0 3:1 6:2', cs='arp cspic 38-57 r1 | 0:0 4:1 | 0:0 3:0 4:1 7:1', hp='arp concert 50-90 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7', mb='arp xylo 74-93 r1 | - | 5:2 6:3 7:2',
  k='kit shake 0:.5 1:.3 2:.4 3:.3 4:.5 5:.3 6:.4 7:.3 ; triangle 0:.3', k2='kit frame 0:.7 3:.4 6:.5 ; shake 0:.6 1:.3 2:.5 3:.3 4:.6 5:.3 6:.5 7:.3 ; tamb 2:.4 6:.5 ; block 4:.2',
  form='''
  i : - / vs / dyn=.55
  A : flute / vs k / 
  A : flute+glock / vs as_ k / bass
  B : ~cello / vs as_ k / bass pad=high
  A : piccolo-1>fstac / vs as_ cs k2 / bass=bass:0,4 every=4 pad=soft
  B : ~violins+horn-1 / vs hp cs k2 / bass=bass:0,4 pad=soft
  C : ~clarinet / hp / pad=high dyn=.75
  C : ~warm / hp as_ / pad=trem with=C@~cello-1 swell dyn=.85
  B : ~violins / vs as_ cs hp k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A : pluck>fstac>glock>vpizz / as_ cs k / orn=0
  A : flute+violins / vs cs mb k2 / bass=bass:0,4 pad=soft
  B : ~trumpet+violins / vs as_ cs hp k2 / bass=bass:0,4 pad=wide ans=horn:52-64
  A : flute / vs k / dyn=.7''', end='concert', roll=.05)

piece('skytemple-7', 'The Oldest Monk Laughs', 'at the bell, at the stairs, at the tea; nobody has asked him why since the spring',
  speed=.24, size=8, beat=2, key='G lydian', lilt=(0, .13), hall=(1.5, 1.), orn=.45,
  A='d5:2 b4 g4 d5:2 e5:2 | f#5:3 e5 c#5:4 | b4:2 d5 g5 f#5:2 d5:2 | e5:6 -:2 | d5:2 b4 g4 a4:2 b4:2 | c#5:3 e5 a5:4 | g5 f#5 e5 d5 b4:2 a4:2 | g4:6 -:2',
  B='g5:3 a5 b5:2 g5:2 | f#5:3 e5 d5:4 | e5:3 f#5 g5:2 e5:2 | c#5:6 -:2 | b4:3 d5 g5:2 f#5:2 | e5:3 c#5 a4:4 | b4 c#5 d5 e5 f#5:2 a5:2 | g5:6 -:2',
  a='G F#m G Em G A G/D G', b='G D Em A G A G/D G', i='G A G A',
  bn='arp gstac 43-59 r1 | 0:0 4:1 | 0:0 3:0 4:2 7:1', zt='arp zither 55-81 r2 | 0:0 2:2 3:3 6:1 | 1:1 2:2 5:3 6:2', kl='arp mbira 47-67 r3 | 0:0 3:2 5:1 6:3', bw='arp balafon 64-86 r1 | 2:2 3:3 6:1 | 1:1 2:2 5:2 7:3', ch='arp chime 71-88 r4 | 0:2 | -',
  k='kit slot 0:.7 3:.4 4:.6 ; block 2:.4 6:.5 ; triangle 0:.25', k2='kit slit 0:.8 4:.6 ; slot 3:.5 6:.5 ; block 2:.4 6:.5 7:.3 ; shake 0:.4 2:.6 3:.3 4:.4 6:.6 7:.3 ; tamb 6:.5',
  form='''
  i : - / bn k / dyn=.65
  A : ocarina / bn k / 
  A : ocarina+bassoon-1 / bn zt k / bass=bass:0,4
  B : clarinet / zt kl k2 / bass=bass:0,4 pad=soft
  A : pluck>gstac-1>ocarina>glock / bn k / orn=0
  B : flute>bassoon-1 / zt bw k2 / bass=bass:0,4 pad=soft
  A : ~low_rec / ch / pad=pipes dyn=.75
  A+5 : fiddle / bn zt kl k2 / walk
  B+5 : violins-1+recorder-1 / zt bw kl k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : ocarina+fiddle+clarinet-1 / bn zt bw kl k2 / bass=bass:0,4 pad=soft ans=horn:52-64
  A : bassoon-1 / bn k / dyn=.65''', end='zither', roll=.04)

piece('skytemple-8', 'First Light Pays the Debts', 'every window in turn, from the top down',
  speed=.33, size=6, beat=2, key='C major', hall=(2.5, 1.), sway=.05, orn=0., slow=1.4,
  A='g4:4 c5:2 | e5:3 d5 c5:2 | d5:4 g5:2 | e5:6 | f5:4 a5:2 | g5:3 e5 c5:2 | d5:2 f5:2 d5:2 | c5:6',
  B='a5:4 g5:2 | e5:3 f5 g5:2 | f5:4 d5:2 | a4:6 | c5:4 e5:2 | d5:3 e5 f5:2 | e5:2 d5:2 b4:2 | g5:6',
  a='C C G C F C Dm/Dm/G C', b='Am C Dm Am Am Dm Em/G G', i='C F C G',
  s1='arp glass 72-86 r6 | 0:1 | -', s2='arp vibes 60-79 r5 | 0:0 2:2 4:3 | 0:0 3:2', s3='arp harp 48-84 r4 | 0:0 1:2 2:3 3:4 4:5 5:4', s4='arp vpizz 67-86 r1 | 1:1 3:2 5:3 | 0:2 2:1 4:3', s5='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:0 5:1',
  k='kit mallet 0:.5 ; triangle 0:.3 3:.2', k2='kit mallet 0:.7 4:.4 ; sticks 2:.3 4:.4 ; triangle 0:.4 2:.2 4:.2 ; cabasa 0:.4 2:.4 4:.4',
  form='''
  i : - / s1 / pad=trem dyn=.45
  A : ~viola / s2 / dyn=.6
  A : ~cello-1+viola / s2 s3 / pad=high dyn=.72
  B : ~clarinet / s2 s3 s4 / pad=soft bass dyn=.82 ans=cello:46-58
  A : ~horn+cello-1 / s3 s4 k / pad=pipes bass dyn=.9 swell
  B : ~violins / s3 s4 s5 k2 / pad=wide bass=bass:0,4 ans=horn:52-64
  A : ~trumpet+violins / s3 s4 s5 k2 / pad=brass bass=bass:0,4 swell
  A : ~violins+trumpet+horn-1 / s2 s3 s4 s5 k2 / pad=wide bass=bass:0,4 ans=clarinet:60-72
  B : ~warm / s2 s1 / pad=soft dyn=.7
  A : ~fiddle / s3 / dyn=.6 pad=high
  i : - / s1 / pad=trem dyn=.45''', end='harp', roll=.14)

piece('skytemple-9', 'Tea at Nine Thousand Steps', 'water boils sooner up here, and conversation later',
  speed=.27, size=10, beat=2, key='Bb major', cut=2, hall=(1.7, 1.), sway=.04, orn=.35,
  A='f5:3 d5 bb4:2 c5:2 d5:2 | g5:4 f5:2 d5:4 | eb5:3 d5 c5:2 bb4:2 g4:2 | f4:6 -:4 | f5:3 g5 a5:2 bb5:2 a5:2 | g5:4 d5:2 bb4:4 | c5:3 d5 eb5:2 c5:2 a4:2 | bb4:6 -:4',
  B='d5:4 g5:2 f5:4 | c5:4 eb5:2 d5:4 | bb4:4 d5:2 g5:4 | f5:6 -:4 | eb5:4 g5:2 bb5:4 | a5:4 f5:2 c5:4 | d5:2 c5:2 bb4:2 g4:2 c5:2 | a4:6 -:4',
  a='Bb Gm Eb/Cm F Bb Gm F Bb', b='Gm/Bb Cm/Bb Gm Bb Eb F Bb/C F', i='Bb Eb Bb F',
  zt='arp zither 50-79 r3 | 0:0 1:2 3:3 4:4 6:2 8:3 | 0:0 2:2 4:3 6:4 7:3 9:2', ks='arp kalimba 62-82 r3 | 2:1 5:2 8:3 | 1:2 6:1 7:3', gt='arp gut 38-58 r3 | 0:0 6:1 | 0:0 4:2 6:1', vb='arp vibes 65-86 r4 | - | 4:2 | - | 6:3 8:2',
  k='kit slot 0:.5 6:.4 ; shake 4:.3 8:.3 ; triangle 0:.2', k2='kit frame 0:.6 6:.5 ; slot 4:.4 8:.3 ; shake 2:.4 4:.4 8:.4 ; block 9:.2',
  form='''
  i : - / zt / dyn=.6
  A : warm / zt gt k / 
  A : warm+pluck / zt gt ks k / pad=soft
  B : ~clarinet / zt vb k / bass=bass:0,6 pad=soft
  A : zither>flute>ocarina>warm / gt ks k / bass
  B : ~violins / zt ks k2 / bass=bass:0,6 pad=low ans=cello:46-58
  A : ~cello-1 / vb ks / pad=high dyn=.8
  A : fiddle+warm / zt gt ks vb k2 / bass=bass:0,6 pad=soft 2nd=clarinet
  i : - / zt / dyn=.55''', end='zither', roll=.1)

piece('skytemple-10', 'Prayer Flags, Slightly Out of Tune', 'five colors, one wind; each flag says the same word at a different time',
  speed=.24, size=9, beat=3, key='D major', cut=3, lilt=(0, .03, .01), hall=(2.3, 1.05), orn=.3,
  A='a4:2 d5 f#5:2 e5 d5:3 | b4:2 d5 e5:2 d5 b4:3 | a4:2 b4 d5:2 f#5 a5:3 | f#5:2 e5 d5:3 e5:3 | f#5:2 a5 b5:2 a5 f#5:3 | e5:2 f#5 d5:2 b4 a4:3 | b4:2 d5 a4:2 f#4 e4:3 | d4:6 -:3',
  B='d5:3 a5:3 f#5:3 | b5:6 a5:3 | f#5:3 e5:3 b4:3 | d5:9 | b4:3 d5:3 g5:3 | f#5:6 e5:3 | d5:3 b4:3 a4:3 | e5:9',
  a='D G D D/D/A D/Bm/D Em/G/A G/D/A D', b='D G Bm/Em/G D G D/D/A G/G/D A', i='D G D A',
  fl='arp psaltery 62-86 r4 | 0:0 1:1 3:2 4:3 6:4 7:5 | 1:1 2:2 4:3 5:4 7:2 8:3', wd='arp concert 50-86 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4', bl='arp chime 66-81 r6 | 0:1 | - | - | 3:2', pz='arp vpizz 62-79 r1 | 0:0 2:1 3:2 5:1 6:3 8:2', lo='arp pizz 36-54 r2 | 0:0 6:1', gg='arp glass 72-86 r6 | - | 0:2 | - | -',
  k='kit triangle 0:.12 ; tap 3:.15 6:.2', k2='kit frame 0:.6 3:.3 6:.4 ; tap 2:.2 5:.25 8:.3 ; triangle 0:.12 ; shake 0:.25 2:.15 3:.2 5:.15 6:.25 8:.2',
  form='''
  i : - / fl gg / wind dyn=.55
  A : flute / fl lo / 
  A : flute+ocarina / fl pz lo k / bass
  B : ~violins / wd lo k2 / pad=low bass=bass:0,6
  A : pluck / pz bl k / drone=cello:d2,a2 orn=0
  B : ~warm / wd gg / pad=glass dyn=.8
  A : recorder / fl wd lo k2 / bass=bass:0,6 pad=soft 2nd=clarinet
  B : ~violins+horn-1 / wd pz lo k2 / bass=bass:0,6 pad=wide ans=clarinet:56-68 swell
  A : flute+oboe-0 / fl wd bl lo k2 / bass=bass:0,6 pad=low
  A : ocarina / fl / wind dyn=.6''', end='concert', roll=.1)

piece('skytemple-11', 'The Novice Rings the Wrong Bell', 'lunch is announced at midnight; forty monks come, and are grateful',
  speed=.2, size=8, beat=2, key='G major', lilt=(0, .1), hall=(1.7, 1.), orn=.15,
  A='g5 -:2 d5 -:2 b4:2 | d5 e5 g5 e5 d5:4 | a5 -:2 e5 -:2 c5:2 | e5 f#5 a5 f#5 d5:4 | b5 -:2 g5 -:2 d5:2 | c5 e5 g5 e5 c5 d5 e5 g5 | f#5 a5 d5 f#5 e5 d5 b4 a4 | g4:2 b4:2 g4:4',
  B='e5:3 f#5 g5:2 b4:2 | d5:3 e5 f#5:2 a4:2 | c5:3 d5 e5:2 g5:2 | f#5 e5 d5 c5 b4:4 | e5:3 f#5 g5:2 b5:2 | a5:3 g5 f#5:2 d5:2 | e5 g5 c5 e5 d5 c5 b4 a4 | g4:6 -:2',
  a='G G Am D G C D G', b='Em D C D/G Em D C/D G', i='G D C D',
  bl='arp chime 62-79 r3 | 0:0 3:1 6:2 | - | 0:1 3:2 6:0 | -', bb='arp glock 79-100 r2 | - | 1:0 2:1 3:2 | - | 1:2 3:1 5:0', pz='arp pizz 36-57 r1 | 0:0 4:1 | 0:0 3:1 4:2 6:1', kl='arp kalimba 60-82 r2 | 0:0 1:1 3:2 4:3 6:2 7:1', st='stab vpizz:62-75 apizz:54-66 | 2:.6 6:.6', hp='arp harp 48-83 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3',
  k='kit slit 0:.35 3:.25 6:.3 ; triangle 0:.15', k2='kit frame 0:.7 4:.5 ; tap 2:.4 6:.45 7:.2 ; slit 3:.25 6:.3 ; shake 0:.25 2:.3 4:.25 6:.35', k3='kit frame 0:.8 4:.6 ; tap 2:.45 3:.2 6:.5 7:.25 ; tamb 2:.3 6:.4 ; clap 6:.3 ; shake 0:.3 1:.2 2:.3 3:.2 4:.3 5:.2 6:.35 7:.25',
  form='''
  A : chime / k / dyn=.75 orn=0
  A : flute+chime-0 / pz k / 
  B : clarinet / kl pz k2 / bass pad=soft
  A : pluck+glock / pz st bl k2 / bass orn=0
  B : ~cello-1 / hp / pad=high dyn=.8
  A : bassoon-1>piccolo-1>gstac-1>kalimba / k / orn=0
  B : violins / hp kl k2 / pad=low bass=bass:0,4
  A : recorder+fiddle / kl pz st k3 / bass=bass:0,4 pad=soft
  B+2 : violins+flute / hp kl st k3 / bass=bass:0,4 pad=low ans=horn:51-63
  A+2 : violins+recorder+glock / kl pz st bb k3 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : flute / bl k / dyn=.7''', end='chime', roll=.05)

piece('skytemple-12', 'A Map of the Winds', 'north is an old man, south a door left open; west does not answer letters',
  speed=.35, size=10, beat=2, key='E mixo', cut=2, hall=(2.7, 1.), sway=.06, orn=.05, air=1.,
  A='b4:4 e5:2 g#5:4 | f#5:4 d5:2 a4:4 | b4:4 g#4:2 c#5:4 | b4:10 | c#5:4 e5:2 a5:4 | g#5:4 e5:2 b4:4 | d5:4 f#5:2 e5:4 | e5:10',
  B='g#5:6 b5:4 | a5:6 e5:4 | f#5:6 d5:4 | e5:6 b4:4 | c#5:6 a4:4 | b4:6 g#5:4 | f#5:4 e5:2 d5:4 | b4:10',
  a='E D E/C#m E A E D/A E', b='E A D E A E D E', i='E D A E',
  w1='arp concert 45-88 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 8:6 9:5 | 0:7 2:6 4:5 5:4 7:3 9:2', w2='arp shiver 60-81 r3 | - | 5:2 | - | 0:1', w3='arp vibes 62-85 r5 | 0:0 5:2 | 3:1 8:3', lo='arp cello 38-55 r6 | 0:0 | 0:1', mb='arp mbira 52-73 r4 | 0:0 3:2 5:1 8:3 | 0:0 2:1 5:3 7:2',
  k='kit shack 0:.2 5:.15', k2='kit mallet 0:.45 ; frame 4:.3 6:.35 ; shack 0:.3 2:.2 4:.25 6:.3 8:.25', k3='kit giant 0:.5 6:.35 ; frame 4:.35 8:.35 ; cabasa 0:.3 1:.15 2:.25 3:.15 4:.3 5:.15 6:.3 7:.15 8:.3 9:.2 ; triangle 0:.12',
  form='''
  i : - / w3 / wind dyn=.5
  A : ~low_rec / w3 k / drone=cello:e2,b2
  A : ~clarinet / mb w3 k / drone=cello:e2,b2 pad=soft
  B : ~violins / w1 k2 / pad=low bass=bass:0,6
  A : ~oboe / mb w2 k2 / pad=soft bass
  B : ~cello / w1 / pad=glass dyn=.8 with=A@~flute
  A : ~horn+violins / w1 mb k3 / pad=wide bass=bass:0,6 swell
  B : ~warm / w3 k / pad=glass wind dyn=.65''', end='concert', roll=.18)

piece('skytemple-13', 'Forty Drums, One Heart', 'the morning practice, heard from the next mountain',
  speed=.185, size=8, beat=2, key='A minor', hall=(2., .9), orn=.2, lilt=(0, .03),
  A='a4:2 c5 d5 e5:4 | g5:2 e5 d5 c5:4 | a4:2 c5 d5 e5:2 g5:2 | a5:4 e5:4 | f5:2 e5 d5 c5:2 a4:2 | g4:2 a4 c5 d5:4 | e5:2 d5 c5 a4:2 g4:2 | a4:4 -:4',
  B='a5:4 g5:2 e5:2 | d5:3 e5 g5:4 | c6:4 a5:2 g5:2 | e5:8 | f5:4 a5:2 f5:2 | e5:3 d5 c5:4 | d5:2 e5:2 g5:2 b4:2 | a4:8',
  a='Am C Am Am F G C/G Am', b='Am G F/C Am F Am G Am', i='Am G F G',
  ds='kit giant 0:.6 3:.4 6:.45', k='kit giant 0:.7 3:.5 6:.5 ; tumba 2:.3 4:.4 7:.3 ; sticks 0:.3 4:.3', k2='kit giant 0:.8 3:.6 6:.6 ; tumba 1:.3 2:.4 4:.5 5:.3 7:.4 ; conga 2:.4 6:.5 ; sticks 0:.4 2:.3 4:.4 6:.4 7:.3', k3='kit giant 0:.9 3:.7 6:.7 7:.35 ; tumba 1:.4 2:.5 4:.6 5:.4 ; conga 2:.5 3:.3 6:.6 7:.5 ; slit 0:.4 3:.4 6:.4 ; tamb 2:.3 6:.45 ; clap 4:.3', f='kit giant 0:.9 1:.5 2:.7 3:.6 4:.9 5:.7 6:.9 7:.9 ; sticks 4:.6 5:.5 6:.7 7:.7',
  hp='arp harp 45-81 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:5 7:4', cs='arp cspic 40-57 r1 | 0:0 3:1 4:0 6:2 | 0:0 1:0 3:1 6:0 7:2', kl='arp zither 57-81 r2 | 0:0 1:1 2:2 3:3 4:4 6:3 7:2', bl='arp balafon 55-76 r1 | 0:0 2:1 3:2 5:3 6:2',
  form='''
  i : - / ds / dyn=.6
  i : - / k bl / dyn=.75 fill=f
  A : low_rec+1 / bl k / drone=cello:a2,e3
  A : flute+low_rec / kl bl k2 / bass=bass:0,6 fill=f
  B : ~horn / cs bl k2 / bass=bass:0,6 pad=soft
  A : ocarina / kl cs k2 / bass=bass:0,6 fill=f
  B : ~cello-1 / hp / pad=high dyn=.75
  A : pluck>balafon>zither>xylo / ds / orn=0
  B : ~violins+horn-1 / hp cs k3 / pad=low bass=bass:0,6 fill=f
  A+3 : violins+flute / kl cs bl k3 / pad=soft bass=bass:0,6
  B+3 : ~violins+trumpet-1 / hp kl cs k3 / pad=wide bass=bass:0,6 ans=horn:51-63 fill=f
  A+3 : flute / bl k / dyn=.7''', end='zither', roll=.05)

piece('skytemple-14', 'What the Old Kite Knows', 'height is mostly a matter of being held',
  speed=.33, size=8, beat=2, key='Bb lydian', hall=(2.4, 1.), sway=.09, orn=.15, air=1., slow=1.4,
  A='f4:2 bb4 c5 d5:4 | e5:3 d5 c5:4 | a4:2 c5 d5 f5:4 | d5:8 | g5:3 f5 d5:4 | e5:3 c5 g4:4 | a4:2 bb4:2 d5:2 c5:2 | bb4:8',
  B='d5:3 f5 a5:4 | g5:3 e5 c5:4 | f5:3 d5 bb4:4 | c5:8 | bb4:3 d5 g5:4 | a5:3 f5 c5:4 | e5:2 d5:2 c5:2 e4:2 | f4:8',
  a='Bb C F Bb Gm C F Bb', b='Dm C Bb F Gm F C F', i='Bb C F Bb',
  ft='arp concert 46-89 r5 | 0:0 1:2 2:4 3:6 4:7 5:6 6:4 7:2 | 0:0 2:3 4:5 6:6', tl='arp psaltery 65-86 r5 | 3:2 | 6:1 | 2:3 5:2 | -', vb='arp vibes 60-84 r6 | 0:0 4:2 | 2:3', lo='arp pizz 34-55 r3 | 0:0 4:1', cs='arp vspic 60-76 r1 | 0:0 2:1 3:2 6:1',
  k='kit triangle 0:.1', k2='kit frame 0:.45 6:.25 ; cabasa 0:.2 2:.15 3:.15 6:.2 ; shack 4:.2',
  form='''
  i : - / vb tl / wind dyn=.5
  A : ~ocarina / ft k / 
  A : ~ocarina+clarinet-0 / ft lo k / pad=soft
  B : ~viola / ft vb lo k2 / pad=high bass
  A : ~cello / vb tl / pad=glass dyn=.75
  B : ~violins / ft cs lo k2 / pad=low bass ans=horn:51-63 swell
  A+2 : ~violins+flute / ft cs vb k2 / pad=wide bass=bass:0,4
  A+2 : ~low_rec / vb tl / wind dyn=.65''', end='concert', roll=.17)

piece('skytemple-15', 'The Stair That Goes On After the Top', 'most people stop at the top; the view is excellent; that is how they are caught',
  speed=.2, size=8, beat=2, key='F# dorian', hall=(2., .95), orn=.2,
  A='c#5:2 f#5:2 e5 c#5 b4:2 | a4 b4 c#5:2 f#4:4 | b4:2 d#5:2 e5 d#5 b4:2 | c#5:8 | c#5:2 f#5:2 g#5 f#5 e5:2 | d#5 e5 f#5:2 b4:4 | a4:2 b4 c#5 e5 c#5 b4 a4 | f#4:6 -:2',
  B='a5:4 g#5:2 f#5:2 | g#5:4 e5:4 | f#5:4 e5:2 d#5:2 | b4:4 c#5:4 | a5:4 b5:2 c#6:2 | b5:4 g#5:4 | f#5:2 e5:2 d#5:2 b4:2 | c#5:8',
  a='F#m F#m B C#m F#m B A/E F#m', b='A E B E/C#m F#m E B C#m', i='F#m E B C#m',
  up='arp harp 42-78 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7', pz='arp pizz 42-61 r1 | 0:0 3:1 6:2 | 0:0 2:1 5:2', vs='arp gut 54-75 r2 | 0:0 1:2 3:1 4:3 6:2 7:4', ch='arp chime 66-79 r5 | 0:1 | - | - | -', oc='arp ocarina 66-85 r1 | - | - | - | 2:0 3:1 4:2 5:3',
  k='kit frame 0:.5 3:.3 ; tap 2:.2 6:.25', k2='kit frame 0:.8 3:.45 4:.5 ; conga 2:.4 5:.3 6:.45 7:.25 ; shake 0:.3 1:.15 2:.3 3:.15 4:.3 5:.15 6:.3 7:.2 ; triangle 4:.2',
  form='''
  i : - / vs ch / wind dyn=.6
  A : flute-1 / vs k / 
  A : recorder+flute-1 / vs pz k / bass
  B : ~violins / up k2 / bass=bass:0,4 pad=soft
  A : zither / pz oc k / orn=.1 bass
  B : ~cello / up ch / pad=pipes dyn=.8
  A : ocarina>tin>recorder>piccolo / vs k / drone=cello:f#2,c#3
  A+2 : violins+tin / vs pz oc k2 / bass=bass:0,4 pad=soft
  B+2 : ~violins+horn-1 / up vs k2 / bass=bass:0,4 pad=low ans=flute:73-85
  A+2 : fiddle+recorder / up vs pz k2 / bass=bass:0,4 pad=low
  A : flute-1 / vs ch / dyn=.65 wind''', end='harp', roll=.09)

piece('skytemple-16', 'Cloud Shepherds', 'they whistle, and a whole valley of weather turns its head',
  speed=.4, size=6, beat=2, key='D mixo', hall=(2.8, .9), sway=.09, orn=.2, slow=1.5, air=1.,
  A='a4:2 d5:4 | e5:2 f#5:3 e5 | d5:2 c5:4 | a4:6 | b4:2 d5:2 g5:2 | f#5:3 e5 d5:2 | e5:2 c5:2 e5:2 | d5:6',
  B='f#5:2 a5:4 | g5:2 e5:4 | c5:2 e5:2 g5:2 | f#5:6 | b5:3 a5 g5:2 | f#5:2 d5:4 | e5:2 g5:2 c5:2 | a4:6',
  a='D D C D/F#m G Bm C D', b='D C C D G Bm C D', i='D C G D',
  dr='arp lute 38-62 r6 | 0:0 3:2 | 0:0 2:1 4:3', hp='arp concert 50-86 r5 | 0:0 1:2 2:4 3:5 4:6 | 0:1 2:3 4:5', vb='arp chime 69-83 r6 | - | 3:1 | - | 2:2', kb='arp kalimba 62-83 r3 | 1:1 3:3 5:2 | 2:4 4:3',
  k='kit frame 0:.3 | - | sleigh 2:.12 5:.15 | -', k2='kit mallet 0:.35 ; frame 3:.2 ; sleigh 2:.12 5:.15',
  form='''
  i : - / dr vb / wind dyn=.55
  A : ~tin-1 / dr k / drone=cello:d2,a2
  A : ~low_rec+tin-1 / dr kb k / drone=cello:d2,a2 ans=horn:50-62
  B : ~cello / hp vb / pad=high bass
  A : ~horn-1 / hp kb k2 / pad=pipes bass
  B : ~violins / hp dr k2 / pad=low bass ans=flute:69-81 swell
  A : ~oboe / dr kb vb / drone=cello:d2,a2 dyn=.8
  A : ~tin-1 / dr / drone=cello:d2,a2 dyn=.6 wind''', end='lute', roll=.2)

piece('skytemple-17', 'Sweeping the Sky Court', 'a broom, a rhythm, and leaves that have climbed all this way',
  speed=.17, size=10, beat=2, key='G major', cut=2, hall=(1.7, .95), orn=.25,
  A='d5 e5 g5:2 b4:2 d5:2 b4:2 | a4 b4 d5:2 a4:2 g4:4 | e4 g4 a4:2 b4:2 d5:2 e5:2 | d5:6 -:4 | g5 a5 b5:2 g5:2 e5:2 d5:2 | e5 g5 a5:2 e5:2 d5:4 | b4 d5 e5:2 d5:2 b4:2 a4:2 | g4:6 -:4',
  B='b5:4 a5:2 g5:4 | a5:4 e5:2 d5:4 | g5:4 e5:2 c5:4 | d5:10 | b5:4 d6:2 b5:4 | a5:4 g5:2 e5:4 | f#5:4 e5:2 a4:4 | b4:10',
  a='G D/G Em G/D G C/G Em/D G', b='G D/G C G Em C D G', i='G Em C D',
  hp='arp harp 43-79 r3 | 0:0 1:1 2:2 3:3 4:4 6:3 7:5 8:4 | 0:0 2:2 4:4 5:3 6:5 8:3', pz='arp vpizz 59-79 r1 | 2:1 6:2 9:1 | 3:2 6:1 8:3', mb='arp marimba 47-67 r1 | 0:0 3:1 6:2 8:1 | 0:0 4:1 6:2', bl='arp glock 79-98 r3 | - | 8:1 9:2 | - | 6:3 8:2',
  k='kit shack 0:.4 2:.2 6:.35 8:.2 ; block 4:.2', k2='kit shack 0:.4 2:.25 6:.4 8:.25 ; frame 0:.7 6:.5 ; tap 3:.25 4:.35 8:.35 9:.25 ; cabasa 1:.2 3:.2 5:.2 7:.2 9:.25',
  form='''
  i : - / k mb / dyn=.6
  A : recorder / mb k / 
  A : recorder+pluck / mb pz k / bass=bass:0,6
  B : ~clarinet / hp k2 / bass=bass:0,6 pad=soft
  A : ocarina / pz bl k / bass=bass:0,6
  B : ~viola / hp / pad=pipes dyn=.8 bass
  A : xylo>flute>vpizz>oboe / mb k / orn=.05
  A+2 : fiddle / hp mb k2 / bass=bass:0,6 pad=soft
  B+2 : ~violins+recorder / hp pz bl k2 / bass=bass:0,6 pad=low ans=horn:53-65
  A+2 : fiddle+tin / hp mb pz k2 / bass=bass:0,6 pad=low
  A : recorder / k mb / dyn=.65''', end='harp', roll=.06)

piece('skytemple-18', 'Bell Without a Rope', 'it rings when it agrees with something',
  speed=.33, size=7, beat=2, key='Eb major', hall=(2.7, .9), sway=.06, orn=0., air=1.,
  A='bb4:4 eb5:3 | d5:2 c5:2 bb4:3 | g4:4 ab4:3 | bb4:7 | c5:4 f5:3 | eb5:2 d5:2 c5:3 | ab4:4 c5:3 | bb4:7',
  B='g5:4 f5:3 | eb5:2 f5:2 g5:3 | c5:4 eb5:3 | d5:7 | ab5:4 g5:3 | f5:2 eb5:2 c5:3 | d5:4 f5:3 | eb5:7',
  a='Eb Bb Ab Eb/Gm F/Bb Cm Ab Eb/Bb', b='Eb Cm Ab Bb Ab F/Bb Bb Eb', i='Eb Ab Cm Bb',
  ch='arp chime 63-82 r6 | 0:0 4:2 | 3:1 | 0:2 5:3 | -', hp='arp concert 39-82 r5 | 0:0 1:2 2:3 4:4 5:5 | 0:0 2:3 3:4 5:6', vb='arp vibes 55-79 r5 | 2:1 6:2 | 4:3', og='arp pipes 63-80 r4 | - | 4:1 5:2 6:3 | - | -',
  k='kit mallet 0:.25 | -', k2='kit mallet 0:.4 4:.25 ; frame 2:.2 6:.2 ; triangle 4:.12',
  form='''
  i : - / ch / dyn=.6 wind
  A : ~viola / ch k / 
  A : ~oboe-1 / hp ch k / bass
  B : ~violins / hp vb k2 / bass pad=soft
  A : ~horn-1 / hp og k / pad=organ bass dyn=.85
  B : ~flute-1+cello / vb hp k2 / pad=high bass ans=clarinet:56-68
  A : ~violins+horn-1 / hp ch og k2 / pad=wide bass swell
  A : ~viola / ch vb / dyn=.65''', end='chime', roll=.18)

piece('skytemple-19', 'The Wind Borrows a Flute', 'it is returned at dusk, slightly out of breath',
  speed=.22, size=10, beat=2, key='B minor', cut=2, hall=(2.2, .95), sway=.04, orn=.3,
  A='f#5:4 e5 f#5 b4:2 d5:2 | e5:4 d5 e5 a4:4 | b4:2 d5:2 f#5:2 e5 d5 e5:2 | f#5:8 -:2 | a5:4 g5 a5 f#5:2 d5:2 | e5:4 d5 b4 g4:4 | a4:2 b4:2 d5:2 c#5 b4 a#4:2 | b4:8 -:2',
  B='b5:4 a5:2 f#5:4 | g5:4 e5:2 c#5:4 | a5:4 g5:2 e5:4 | f#5:10 | g5:4 f#5:2 d5:4 | e5:4 b4:2 g4:4 | e5:4 d5:2 c#5:4 | f#5:10',
  a='Bm A Bm/Em Bm D Em Bm/F# Bm', b='Bm Em/A A Bm/D G Em Em/F# F#', i='Bm G Em F#',
  hp='arp harp 47-82 r3 | 0:0 1:1 2:2 4:3 6:4 7:3 8:2 | 0:0 2:2 3:3 4:4 6:5 8:3', gt='arp gut 47-69 r2 | 0:0 3:1 4:2 6:0 8:2', ch='arp chime 66-79 r6 | 0:1 | - | - | -', rc='arp recorder 71-88 r1 | - | - | - | 5:1 6:2 7:3 8:4 9:2',
  k='kit frame 0:.35 6:.25 ; shake 4:.13 8:.13', k2='kit frame 0:.6 3:.25 6:.45 ; conga 2:.25 4:.3 8:.35 9:.2 ; shake 0:.2 2:.13 4:.2 6:.2 8:.2',
  form='''
  i : - / gt ch / wind dyn=.55
  A : ~flute-1 / gt k / drone=cello:b1,f#2
  A : ~flute-1 / hp gt k / bass=bass:0,6 ans=cello:47-59
  B : ~viola / hp k2 / bass=bass:0,6 pad=soft
  A : tin / gt rc k2 / bass=bass:0,6
  B : ~oboe / hp ch k / bass=bass:0,6 pad=pipes dyn=.85
  A : ~cello / hp gt k2 / bass=bass:0,6 pad=high
  B : ~violins / hp gt k2 / bass=bass:0,6 pad=low ans=horn:54-66
  A+2 : ~flute+violins / hp gt rc k2 / bass=bass:0,6 pad=low
  A : ~flute-1 / gt / drone=cello:b1,f#2 dyn=.6 wind''', end='harp', roll=.12)

piece('skytemple-20', 'Goats of the Upper Air', 'they have the best views and the worst manners',
  speed=.172, size=8, beat=2, key='C lydian', lilt=(0, .1), hall=(1.5, 1.), orn=.25,
  A='g4 c5 e5 g5 f#5:2 e5:2 | d5 e5 f#5 a5 g5:4 | e5 g5 a5 g5 e5:2 c5:2 | d5:6 -:2 | g5 a5 b5 a5 g5:2 e5:2 | f#5 e5 d5 b4 e5:4 | a4 c5 e5 c5 b4 d5 f#5 a5 | g5:6 -:2',
  B='b5:2 a5 g5 f#5:2 d5:2 | e5:2 g5 b5 a5:4 | c6:2 b5 a5 g5:2 e5:2 | f#5 g5 a5 f#5 d5:4 | b5:2 a5 g5 a5:2 b5:2 | c6 b5 g5 e5 b4:4 | a4 b4 c5 e5 d5 e5 f#5 a5 | g5:4 c5:4',
  a='C D/G C/Am D/G C/Em D/Em Am/D C', b='G Em/Am C D G/D C/Em Am/D C', i='C D Em D',
  l='hand gut | 0b 2s 4f 6s | 0b 2s 3s.5 6s', kb='arp kalimba 60-83 r2 | 0:0 1:1 2:2 3:3 5:4 6:2 | 0:0 2:2 3:3 5:1 6:4', bl='arp glock 82-98 r2.5 | 0:2 | 6:1 | 3:2 | -', pz='arp pizz 40-58 r1 | 0:0 3:1 4:0 6:2',
  k='kit block 1:.12 4:.2 ; tap 2:.2 6:.25 7:.13', k2='kit frame 0:.65 3:.3 4:.45 ; tap 2:.3 6:.35 7:.2 ; tamb 2:.18 6:.28 ; block 0:.2 3:.15 5:.15',
  form='''
  i : - / kb k / dyn=.65
  A : recorder / kb k / 
  A : tin+recorder-1 / l pz k / bass=bass:0,4
  B : fiddle / l kb k2 / bass=bass:0,4 pad=soft
  A : pluck / kb bl k / bass=bass:0,4
  A : clarinet+flute / l pz k2 / bass=bass:0,4
  B : ~horn / l kb k2 / bass=bass:0,4 pad=soft dyn=.9
  A : bassoon>ocarina>pizz>piccolo-1 / k kb / orn=.05
  A+2 : fiddle+recorder / l kb pz k2 / bass=bass:0,4
  B+2 : violins+flute / l kb bl k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A+2 : tin+fiddle / l pz kb k2 / bass=bass:0,4 pad=low
  A : recorder / kb k / dyn=.7''', end='gut', roll=.03)

piece('skytemple-21', 'The Cloud Has a Landing Fee', 'one coin, or an honest compliment',
  speed=.205, size=9, beat=2, key='D lydian', hall=(1.8, 1.), orn=.25,
  A='a4:2 d5:2 f#5:2 e5 d5 e5 | f#5:2 a5:2 g#5:2 f#5:3 | e5:2 d5:2 b4:2 c#5 d5 e5 | a4:6 -:3 | a5:2 b5:2 a5:2 g#5 f#5 e5 | f#5:2 e5:2 d5:2 b4:3 | c#5:2 e5:2 g#5:2 f#5 e5 c#5 | d5:6 -:3',
  B='b5:4 a5:2 f#5:3 | g#5:4 e5:2 b4:3 | a5:4 f#5:2 d5:3 | e5:6 c#5:3 | b4:4 d5:2 f#5:3 | e5:4 g#5:2 b5:3 | a5:2 f#5:2 e5:2 d5 c#5 b4 | a4:6 -:3',
  a='D D E A D Bm A D', b='Bm E D A Bm E D/A A', i='D E Bm A',
  kb='arp kalimba 62-84 r2 | 0:0 2:1 4:2 6:3 7:4 8:3 | 0:3 2:2 4:1 6:2 8:0', hp='arp harp 38-74 r3 | 0:0 2:1 4:2 6:3 | 0:0 2:2 4:3 6:4 8:5', pz='arp pizz 38-55 r1 | 0:0 4:1 6:0', gk='arp glock 86-102 r2 | - | 6:1 7:2 8:3 | - | -', zt='arp zither 57-79 r2 | 0:0 1:1 3:2 4:3 6:4 8:2 | 1:3 3:2 5:1 6:0',
  k='kit triangle 0:.07 ; shake 2:.09 4:.1 6:.12 8:.08', k2='kit frame 0:.5 4:.3 6:.4 ; shake 0:.15 1:.08 2:.13 3:.08 4:.15 5:.08 6:.15 7:.1 8:.12 ; tamb 4:.13 6:.17',
  form='''
  i : - / kb k / dyn=.6
  A : flute / kb k / 
  A : flute+zither / pz kb k / 
  B : ~viola / hp k / bass=bass:0,6 pad=soft
  A : recorder / zt pz k2 / 
  B : ~horn-1 / hp gk k / bass=bass:0,6 pad=pipes
  A : ocarina>pluck>glock-1>clarinet / kb pz k / orn=.1
  A+2 : fiddle+flute / zt hp k2 / bass=bass:0,6 
  B+2 : ~violins / hp kb k2 / bass=bass:0,6 pad=low ans=clarinet:60-72
  A+2 : violins+recorder / hp zt gk k2 / bass=bass:0,6 pad=low
  A : flute / kb k / dyn=.7''', end='harp', roll=.08)

piece('skytemple-22', 'Echo, Please Hold', 'your shout is important to the mountain',
  speed=.3, size=8, beat=2, key='A minor', hall=(3., .95), sway=.04, orn=.05, air=1.,
  A='a4 c5 e5:2 -:4 | g5 e5 d5:2 -:4 | c5 d5 e5:2 a5:2 g5:2 | e5:6 -:2 | f5 e5 c5:2 -:4 | d5 c5 a4:2 -:4 | b4 c5 d5:2 g5:2 e5:2 | a4:6 -:2',
  B='c5:4 f5:4 | e5:3 d5 c5:4 | d5:4 g5:4 | e5:8 | a5:4 f5:4 | g5:3 e5 c5:4 | d5:2 b4:2 g4:2 b4:2 | a4:8',
  a='Am G Am Am F Dm G Am', b='F C G C F C G Am', i='Am F C G',
  hp='arp harp 45-79 r4 | 0:0 2:2 4:3 6:4 | 0:0 1:1 3:3 6:5', gl='arp glass 72-88 r7 | 0:1 | - | 4:2 | -', bl='arp chime 64-79 r8 | - | 4:1 | - | -', lo='arp low_rec 57-70 r4 | 0:0 | 0:1',
  k='kit glint 0:.06 | mallet 0:.18', k2='kit mallet 0:.35 4:.2 ; shake 2:.07 6:.09 ; triangle 4:.05',
  form='''
  i : - / hp / wind dyn=.5
  A : horn-1 / hp k / ans=mute:60-72 wind
  A : flute / hp gl k / ans=low_rec:60-72
  B : ~viola / hp k / bass pad=soft
  A : trumpet-1 / hp bl k / ans=flute:69-81 pad=glass
  B : ~cello / hp gl k2 / bass pad=pipes
  A : violins / hp k2 / ans=horn:57-69 bass pad=low
  B : ~violins+horn-1 / hp bl gl k2 / bass pad=wide swell
  A : flute / hp / wind ans=low_rec:60-72 dyn=.65''', end='harp', roll=.15)

piece('skytemple-23', 'The Rope Bridge Sings in Seven', 'cross on the even beats; there are three of them',
  speed=.18, size=7, beat=2, key='G mixo', hall=(1.6, 1.), orn=.3,
  A='g4 b4 d5:2 f5:2 e5 | d5:2 c5 b4 g4:3 | c5 e5 g5:2 a5:2 g5 | f5:2 d5:2 b4:3 | g5 a5 b5:2 g5:2 e5 | d5:2 e5 f5 d5:3 | c5 d5 e5 c5 a4:2 f4 | g4:4 -:3',
  B='b5:3 a5 g5:3 | a5:3 f5 c5:3 | g5:3 e5 c5:3 | d5:7 | e5:3 g5 b5:3 | a5:3 g5 e5:3 | f5:2 e5 c5 a4:3 | d5:7',
  a='G G C G G Dm F G', b='G F C G Em Am F D', i='G F C G',
  l='hand gut | 0b 2s 3s.5 4f 6s', kb='arp kalimba 62-84 r1.5 | 0:0 1:1 3:2 4:3 6:4 | 1:3 2:2 4:1 5:2 6:0', pz='arp vpizz 59-78 r1 | 0:0 2:1 4:2 6:3 | 1:1 2:2 5:3', bs='arp pizz 38-55 r1 | 0:0 4:1', fl='arp fstac 74-91 r1 | - | 4:1 5:2 6:3 | - | 4:3 5:2 6:1',
  k='kit tap 0:.3 2:.18 4:.28 6:.18 ; shake 0:.13 4:.13', k2='kit frame 0:.65 2:.2 4:.5 ; tap 1:.15 2:.3 3:.15 5:.3 6:.35 ; shake 0:.17 1:.1 2:.13 3:.1 4:.18 5:.1 6:.14 ; tamb 4:.22', f='kit tap 0:.4 1:.4 2:.5 3:.5 4:.6 5:.6 6:.7 ; frame 0:.6 4:.6',
  form='''
  i : - / bs k / dyn=.65
  A : recorder / bs k / 
  A : recorder+vpizz / l bs k / fill=f
  B : fiddle / l kb k2 / bass=bass:0,4
  A : ocarina / l pz k / bass=bass:0,4
  B : ~horn / l kb k2 / bass=bass:0,4 pad=soft fill=f
  A : zither>tin>clarinet>flute / bs k / orn=.15
  B : ~cello / l pz k / bass=bass:0,4 pad=pipes dyn=.9
  A : fiddle+tin / l kb k2 / bass=bass:0,4 fill=f
  B+2 : violins / l kb pz k2 / bass=bass:0,4 pad=low
  A+2 : fiddle+recorder+clarinet-1 / l pz fl k2 / bass=bass:0,4 pad=soft fill=f
  A+2 : violins+tin / l kb bs k2 / bass=bass:0,4
  A : recorder / l bs k / dyn=.75''', end='gut', roll=.04)

piece('skytemple-24', 'Snow Leopard, Teaching Patience', 'lesson one is lying still; there is no lesson two',
  speed=.37, size=10, beat=2, key='F# minor', hall=(2.9, .9), sway=.06, orn=.1, slow=1.5, air=1.1,
  A='c#5:4 a4:2 b4:4 | c#5:4 e5:2 f#5:4 | e5:4 c#5:2 b4:4 | c#5:8 -:2 | a4:4 d5:2 f#5:4 | e5:4 c#5:2 a4:4 | b4:4 g#4:2 c#5:4 | f#4:8 -:2',
  B='f#5:4 a5:2 c#6:4 | b5:4 a5:2 e5:4 | f#5:4 d5:2 b4:4 | c#5:10 | d5:4 f#5:2 a5:4 | g#5:4 f#5:2 c#5:4 | b4:4 d5:2 e5:4 | f#5:10',
  a='F#m F#m A F#m D A C#m F#m', b='F#m A Bm F#m D C#m Bm F#m', i='F#m D A C#m',
  hp='arp harp 42-78 r6 | 0:0 1:1 2:2 4:3 6:4 | 0:0 4:3 6:4 7:5', zt='arp zither 57-80 r5 | - | 6:3 7:2 8:1 | - | 2:1 3:2', gl='arp glass 73-88 r8 | 4:1 | - | - | -', lo='arp cello 42-57 r6 | 0:0 | 0:1 6:0',
  k='kit glint 6:.05 | -', k2='kit mallet 0:.25 ; shake 4:.06 8:.06',
  form='''
  i : - / hp / wind dyn=.5
  A : ~low_rec / hp k / wind
  A : ~viola / hp zt k / 
  B : ~flute-1 / hp lo k / pad=pipes
  A : ~clarinet / hp gl zt / pad=glass dyn=.9
  B : ~violins / hp lo k2 / bass=bass:0,6 pad=low
  A : ~violins+low_rec / hp zt gl k2 / bass=bass:0,6 pad=low
  A : ~low_rec / hp / wind dyn=.6''', end='harp', roll=.18)

piece('skytemple-25', 'Lantern Kite, Last of the Evening', 'let go; it knows the way',
  speed=.255, size=6, beat=2, key='E major', hall=(2.3, 1.), sway=.05, orn=.2, slow=1.5, air=1.,
  A='b4:2 e5:2 f#5:2 | g#5:3 f#5 e5:2 | c#5:2 e5:2 b5:2 | g#5:6 | a5:3 g#5 f#5:2 | g#5:3 f#5 e5:2 | c#5:2 b4:2 d#5:2 | e5:6',
  B='c#6:4 b5:2 | g#5:4 e5:2 | f#5:3 g#5 a5:2 | f#5:6 | e5:4 c#5:2 | b4:4 e5:2 | a5:3 g#5 f#5:2 | b5:6',
  C='g#4:4 a4:2 | b4:6 | c#5:4 b4:2 | f#4:6 | a4:4 b4:2 | c#5:4 e5:2 | d#5:4 c#5:2 | b4:6',
  a='E E A E F#m E B E', b='A E F#m B A E F#m B', c='E E A B F#m A B E', i='E A F#m B',
  hp='arp harp 40-76 r4 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 4:4', kb='arp kalimba 64-85 r2.5 | 0:0 2:1 3:2 5:3 | 1:3 3:2 4:1', gk='arp glock 83-100 r3 | - | 4:1 5:2 | - | 1:3 2:2 3:1', gt='arp gut 52-71 r3 | 0:0 2:1 4:2 | 0:1 2:2 3:3',
  k='kit triangle 0:.06 | shake 2:.07 4:.08', k2='kit frame 0:.38 4:.22 ; shake 0:.12 1:.06 2:.1 3:.07 4:.12 5:.08 ; tamb 4:.1',
  form='''
  i : - / hp / dyn=.55
  A : ~flute-1 / hp k / 
  A : ~recorder+vibes / kb gt k / bass
  B : ~oboe / hp k / bass pad=soft
  C : ~cello / gt gk / bass pad=pipes dyn=.9
  A : ~clarinet / hp kb k2 / bass
  B : ~violins / hp gt k2 / bass pad=low
  C : ~horn / hp gk k / bass pad=high
  A : ~violins+flute-1 / hp kb k2 / bass pad=low
  B : ~violins+trumpet-1 / hp gt gk k2 / bass pad=wide
  A : ~flute-1 / hp k / dyn=.65''', end='harp', roll=.13)

piece('skytemple-26', 'The Choir the Wind Keeps', 'the pillars are hollow and each has its note; on a clear day the wind remembers all of them in order',
  film=True, speed=.24, size=6, beat=2, cut=2, key='G lydian', hall=(3.6, 1.), orn=0, sway=.05, slow=1.8, air=3.,
  A='d5:4 e5:2 | f#5:6 | e5:2 d5:2 b4:2 | a4:6 | b4:4 c#5:2 | d5:4 f#5:2 | e5:6 | e5:6 | d5:4 e5:2 | g5:6 | f#5:4 e5:2 | c#5:6 | d5:2 e5:2 f#5:2 | e5:4 b4:2 | a4:4 b4:2 | d5:6',
  B='b4:6 | d5:6 | c#5:6 | a4:6 | e5:6 | d5:4 b4:2 | c#5:6 | d5:6',
  i='G D Em A', a='G D Em A G Bm A A G Em D A Bm Em A G', b='G Bm A D Em G A D', z='G A G G',
  hp='arp concert 43-81 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 1:2 2:3 3:4 4:5 5:6', hs='arp harp 55-79 r4 | 0:1 2:2 4:3 | 1:3 3:2 5:4', ch='arp chime 74-88 r8 | 0:2 | - | 4:3 | -', bas='arp bass 31-47 r5 | 0:0 | 0:0 4:1',
  mid='arp aspic 55-72 r1 | 0:0 1:1 2:2 3:1 4:3 5:2', q='kit sub 0:.12 | -', k='kit frame 0:.7 4:.35 ; giant 0:.4 | frame 0:.7 3:.3 5:.35', k2='kit war 0:.9 4:.5 ; sub 0:.5 ; tenors 2:.4 3:.4 5:.5 | war 0:.9 3:.5 5:.5 ; tenors 1:.35 2:.45 4:.5', f='kit war 0:.9 2:.7 4:.9 5:.9 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1',
  form='''
  i : - / hp ch / wind dyn=.4>.55
  A : ~maids / hp q / wind tempo=.88 dyn=.55>.7 rit=.2
  B : ~cello-1 / hs k bas / pad=soft dyn=.7>.85
  A : ~women+~warm / hp k bas / pad=high dyn=.85>1 swell=scrape rit=.3 hold=2
  B : ~monks-1 / hs ch / pad=hum tempo=.75 dyn=.45>.6
  B : ~men-1+~cello-1 / mid k2 hp / bass=bass:0,3 pad=low dyn=.8>1.1 fill=f swell=thunder
  A+2 : ~women+~violins / mid k2 hp / bass=bass:0,3 pad=low+choir dyn=1.1>1.3 fill=f rit=.45
  z+2 : - / hp ch / wind pad=hum dyn=.55>.3 tempo=.8''', end='concert:a2,e3,a3,c#4,e4,a4 maids:a4,e5 monks:a3 chime:a5', roll=.09)

piece('skytemple-27', 'Racing the Cranes to the Last Pillar', 'they win every year; every year the novices run the whole bridge anyway, robes flying',
  film=True, speed=.176, size=8, beat=2, key='D major', hall=(3.2, .95), orn=0, sway=.01, slow=1.8, air=3.,
  A='d5:6 e5:2 | f#5:8 | e5:4 d5:4 | a4:8 | b4:6 d5:2 | f#5:4 e5:4 | d5:4 b4:4 | a4:8',
  B='f#5:2 e5 d5 a5:4 | g5:2 f#5 e5 d5:4 | b4:2 d5 e5 f#5:4 | e5:8 | f#5:2 e5 d5 b5:4 | a5:4 f#5:4 | g5:2 f#5:2 e5:4 | d5:8',
  E='a4:8 | b4:4 g4:4 | f#4:8 | a4:4 c#5:4 | b4:8 | a4:4 d5:4 | b4:4 a4:4 | f#4:8',
  i='D5 G D5 A', a='D Bm A/D D G D/A G A', b='D G Bm A Bm D G/A D', z='D G D5 D5',
  run='arp vspic 62-83 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:2', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:1 4:0 5:1 6:2 7:1', bas='arp bspic 28-43 r1 | 0:0 3:0 6:1 | 0:0 3:0 4:0 6:1',
  hp='arp concert 45-81 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 4:3 6:4', ch='arp chime 74-88 r8 | 0:2 | - | 4:3 | -',
  far='kit tap 0:.25 3:.15 6:.2 | tap 0:.25 4:.15', k='kit war 0:.8 3:.45 6:.5 ; tap 2:.3 4:.35 7:.3 | war 0:.8 3:.45 ; tap 2:.3 5:.3 6:.35 ; tenors 7:.3', k2='kit war 0:1 3:.6 6:.7 ; sub 0:.5 ; tenors 1:.35 2:.45 4:.5 7:.5 ; clack 4:.35 | war 0:1 3:.6 4:.5 6:.7 ; tenors 1:.35 2:.45 5:.5 7:.6 ; clack 4:.35 7:.3',
  f='kit war 0:1 3:.8 6:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / mid ch / wind dyn=.45>.6
  A : ~warm / mid far hp / dyn=.7>.8
  A : ~maids+~viola-1 / mid run k bas / dyn=.8>.95 fill=f
  B : ~violins / mid k bas hp / pad=soft dyn=.9>1 fill=f
  A : ~women+~cello-1 / run mid k2 bas / pad=low dyn=1>1.15 fill=f swell=scrape rit=.25 hold=4
  A : ~oboe / hp ch / wind pad=hum tempo=.7 dyn=.45>.55
  i : - / mid k run / dyn=.55>1 fill=f swell=thunder
  B : ~violins+~warm / run mid k2 bas / pad=low with=E@~men-1 dyn=1.05>1.15 fill=f
  A+2 : ~women+~violins-1 / run mid k2 bas / pad=low+choir with=E@~men-1+~cello-1 dyn=1.15>1.25 fill=f
  B+2 : ~violins+~trumpet-1 / run mid k2 bas / bass=tuba:0 pad=low+choir with=E@~women dyn=1.25>1.4 fill=f rit=.4
  z+2 : - / hp ch / wind pad=hum dyn=.55>.3 tempo=.8''', end='concert:e2,b2,e3,g#3,b3,e4,b4 maids:b4,e5 monks:e3 chime:b5', roll=.08)

piece('skytemple-28', 'The Bell below the Clouds', 'it fell a hundred years ago and has not landed yet; on still evenings you can hear it turning over',
  film=True, speed=.26, size=6, beat=2, key='G lydian', hall=(3.8, 1.), orn=0, sway=.05, slow=1.9, air=1.5,
  A='d5:4 b4:2 | e5:4 d5:2 | c#5:4 a4:2 | b4:6 | d5:4 g5:2 | f#5:4 d5:2 | e5:2 d5:2 a4:2 | b4:6',
  B='g5:4 f#5:2 | e5:6 | f#5:4 e5:2 | d5:6 | e5:4 g5:2 | f#5:4 a5:2 | g5:2 f#5:2 d5:2 | e5:6',
  E='b4:6 | c#5:6 | a4:6 | b4:6 | b4:6 | a4:6 | b4:6 | c#5:6',
  i='G D A G', a='G Em A G G D A G', b='Em A D Bm Em D G A', z='G A G G',
  bl='arp toll 55-67 r9 | 0:0 | - | - | -', ch='arp chime 72-88 r8 | - | 2:2 | - | 4:1', hp='arp concert 43-81 r6 | 0:0 1:1 2:2 3:3 4:5 5:6 | 0:0 1:2 2:3 3:5 4:6', wat='arp vibes 62-81 r6 | 0:0 3:2 | 1:3 4:1', bas='arp bass 31-48 r5 | 0:0 4:1 | 0:0 3:0', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', run='arp vspic 64-83 r1 | 0:0 1:2 2:1 3:3 4:2 5:4', low='arp bspic 28-43 r1 | 0:0 2:0 3:0 5:1',
  far='kit sub 0:.35 | -', k='kit sub 0:.5 ; frame 0:.5 3:.3 4:.35 ; tap 2:.2 5:.2 | frame 0:.5 4:.35 ; tap 2:.2 3:.2 5:.2',
  k2='kit war 0:1 3:.5 4:.6 ; sub 0:.7 ; tenors 1:.35 2:.45 5:.5 ; clack 2:.25 4:.3 | war 0:1 2:.5 4:.7 ; sub 0:.7 ; tenors 1:.35 3:.5 5:.6 ; clack 2:.25 4:.3', f='kit war 0:1 2:.7 4:1 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / bl ch / wind dyn=.4>.55
  A : ~maids / bl wat / wind pad=hum dyn=.55>.7
  A : ~cello-1 / hp far bl / pad=soft dyn=.7>.8 with=E@~warm
  B : ~oboe>~viola / hp k bas / pad=soft dyn=.8>.95 every=4 fill=f rit=.25 hold=2
  A : ~women+~violins-1 / k2 low mid hp / pad=low dyn=1>1.1 fill=f tempo=1.12 swell=scrape
  B : ~violins / k2 low mid / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f tempo=1.12 rit=.5 hold=6
  A : ~low_rec / wat bl / wind drone=viola:g3,d4 dyn=.4>.55 tempo=.9
  B : ~monks-1+~maids / hp far / pad=glass dyn=.6>.85 swell=thunder rit=.3
  A+2 : ~women+~violins / k2 low mid run / pad=low+choir with=E@~men-1+~cello-1 dyn=1.2>1.3 fill=f tempo=1.12
  B+2 : ~women+~violins / k2 low mid run / pad=low+choir with=E@~men-1+~cello-1 dyn=1.3>1.4 fill=f tempo=1.12 rit=.55 hold=5
  z+2 : - / bl ch wat / wind pad=hum dyn=.45>.25 tempo=.9''', end='toll:a3 concert:a2,e3,a3,c#4,e4,b4 maids:e5 monks:a3', roll=.15)

piece('skytemple-29', 'The Tea Is Poured for the Wind First', 'then for the mountain, then for the guests; nobody speaks until the steam has finished what it was saying',
  film=True, speed=.28, size=8, beat=2, key='A dorian', hall=(3.2, 1.), orn=.35, sway=.06, slow=1.8, air=1.5,
  A='e5:3 d5 b4:4 | a4:2 b4:2 d5:4 | e5:3 g5 e5:2 d5:2 | b4:8 | a4:3 b4 d5:2 e5:2 | g5:4 e5:4 | d5:2 b4:2 a4:2 g4:2 | a4:8',
  B='g4:4 a4:4 | b4:6 d5:2 | e5:4 d5:4 | b4:4 a4:4 | c5:4 e5:4 | d5:6 b4:2 | a4:4 b4:4 | e4:8',
  E='c5:8 | f#4:8 | g4:8 | d4:8 | c5:8 | b4:8 | g4:4 d4:4 | c5:8',
  F='e4:8 | g4:8 | g4:8 | f#4:8 | g4:8 | a4:8 | e4:8 | b3:8',
  i='Am Em Am G', a='Am D Em G Am G G/D Am', b='C Em C D C D Am Em', z='Am G Am A5',
  zi='arp zither 57-81 r6 | 0:0 1:2 3:3 4:4 6:5 | 0:0 2:2 3:4 5:3', ps='arp concert 45-81 r7 | 0:0 1:2 2:3 3:5 4:6 | 0:0 2:3 4:5 6:4', dr='arp kalimba 69-88 r5 | 5:2 | 3:4 | - | 1:3 6:2', bl='arp toll 57-69 r9 | 0:0 | - | - | -', bas='arp bass 31-48 r6 | 0:0 4:1 | 0:0',
  far='kit block 0:.1 | -', k='kit sub 0:.35 ; tap 2:.12 4:.18 7:.1 | tap 0:.2 3:.12 6:.15',
  form='''
  i : - / bl dr zi / wind drone=viola:a3 dyn=.4>.5
  A : ~low_rec / dr zi / wind dyn=.55>.65
  A : zither / dr bl / pad=hum dyn=.65>.75 rit=.2
  B : ~viola / zi ps / bass=bass:0 dyn=.7>.85
  A : ~low_rec+zither / ps k / pad=soft with=E@~viola dyn=.8>.95 rit=.25 hold=2
  B : ~maids / ps dr k bas / pad=soft with=F@~monks dyn=.85>1.05
  A : ~cello-1 / zi bl / wind dyn=.6>.7 tempo=.92
  B : ~violins-1+~maids / ps zi k bas / pad=soft with=F@~cello dyn=.95>1.15 swell=scrape
  A : ~low_rec+~violins / ps zi k bas / pad=soft with=E@~maids dyn=1.1>.9 rit=.4 hold=4
  A : zither / bl dr / wind drone=viola:a3 dyn=.5>.35 tempo=.88 rit=.5''', end='toll:a3 zither:a3,e4,a4,b4,e5 maids:e5', roll=.2)
