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
