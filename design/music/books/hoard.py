"""The dragon's hoard: coins and small bells above, tuba, horns and low strings below; wealth, sleep, suspicion."""
from studio import piece

piece('hoard-4', 'Inventory', 'one crown, item; two crowns, item; a spoon, disputed',
  speed=.205, size=8, beat=2, key='Eb major', lilt=(0, .1), hall=(1.6, .95), orn=.2,
  A='eb4:2 g4:2 bb4 bb4 c5 bb4 | ab4:2 f4:2 bb4:4 | eb4:2 g4:2 bb4 c5 d5 eb5 | f5:2 d5:2 bb4:4 | eb5:2 c5:2 ab4 ab4 bb4 c5 | bb4:2 g4:2 eb4:4 | f4 g4 ab4 bb4 c5 d5 f5 d5 | eb5:6 -:2',
  B='g5 g5 eb5 g5 bb5:4 | ab5 ab5 f5 ab5 c5:4 | g5 g5 eb5 g5 c6:2 bb5:2 | a5 g5 f5 eb5 d5:4 | eb5 eb5 c5 eb5 g5:4 | f5 f5 db5 f5 ab5:4 | g5 f5 eb5 c5 bb4 d5 f5 ab5 | g5:4 eb5:4',
  a='Eb Bb Eb Bb Ab Eb Bb Eb', b='Eb Fm Cm F/Bb Cm Db Eb/Bb Eb', i='Eb Bb Eb Bb',
  tb='arp tuba 27-46 r1 | 0:0 4:1 | 0:0 4:1 6:2', cn='arp glock 79-102 r1.5 | 1:1 3:2 6:3 | 2:2 5:1 7:3', pz='arp vpizz 60-79 r1 | 2:1 6:2 | 2:2 3:1 6:3', bn='arp gstac 39-57 r1 | 0:0 2:1 4:2 6:1', hs='arp french 51-79 r1.5 | 0:0 1:1 2:2 3:3 4:4 6:3', st='stab hstac:53-65 bstac:46-58 | 2:.6 6:.7 | 2:.6 5:.5 6:.7',
  k='kit triangle 0:.3 4:.2 ; tap 2:.4 6:.45', k2='kit mallet 0:.5 4:.35 ; tap 2:.5 6:.55 7:.3 ; triangle 0:.35 3:.2 6:.25 ; tamb 2:.3 6:.45 ; glint 4:.2',
  form='''
  i : - / tb k / dyn=.65
  A : tuba-1 / cn k / orn=0
  A : bassoon-1+tuba-1 / tb cn k / orn=0
  B : glock+oboe / tb pz k / bass=bass:0,4
  A : clarinet+bassoon-1 / tb pz st k2 / bass=bass:0,4
  B : ~cello-1 / hs cn / pad=high dyn=.75
  A : gstac-1>glock>pluck>tuba-1 / k / walk orn=0
  B : violins+fstac / bn hs pz k2 / bass=bass:0,4 pad=soft
  A : horn-1+trumpet / tb bn st cn k2 / bass=bass:0,4 pad=low
  B : violins+recorder+glock / bn hs pz st k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : violins+horn-1 / tb hs cn pz k2 / bass=bass:0,4 pad=wide
  A : tuba-1 / cn k / orn=0 dyn=.6''', end='french', roll=.03)

piece('hoard-5', 'Warm Gold', 'after three hundred years it has taken his shape',
  speed=.4, size=8, beat=2, key='Db major', hall=(2.5, .85), sway=.09, orn=0., slow=1.5, air=1.,
  A='f4:4 ab4:2 db5:2 | c5:3 bb4 ab4:4 | gb4:4 bb4:2 db5:2 | ab4:8 | bb4:4 db5:2 f5:2 | eb5:3 db5 ab4:4 | gb4:2 bb4:2 ab4:2 eb4:2 | f4:8',
  B='ab4:4 c5:2 eb5:2 | db5:3 c5 bb4:4 | gb5:4 f5:2 db5:2 | eb5:8 | f5:4 eb5:2 db5:2 | bb4:3 db5 gb4:4 | ab4:2 bb4:2 c5:2 gb5:2 | f5:8',
  a='Db Ab/Db Gb Db Bbm Ab Ebm/Ab Db', b='Ab Gb/Bbm Gb Ab Bbm Gb Ab Db', i='Db Gb Db Ab',
  br='arp concert 37-80 r6 | 0:0 1:2 2:3 4:4 6:5 | 0:0 2:3 3:4 5:5', vb='arp vibes 60-84 r6 | 0:1 5:3 | 3:2', gk='arp glock 80-101 r4 | - | 6:2 7:3 | - | 3:1', bh='arp mute 49-63 r4 | - | 4:1',
  k='kit boom 0:.4 | -', k2='kit mallet 0:.5 5:.3 ; triangle 4:.12 ; shack 2:.2 6:.25',
  form='''
  i : - / br / dyn=.5
  A : ~horn / br / pad=soft
  A : ~cello+horn-1 / br vb k / pad=high
  B : ~violins / br gk k2 / pad=low bass
  A : ~clarinet-1 / vb bh / pad=glass dyn=.75
  B : ~violins+cello-1 / br gk vb k2 / pad=brass bass ans=clarinet:56-68 swell
  A : ~horn+warm / br gk k / pad=wide bass dyn=.85
  i : - / br vb / dyn=.45''', end='concert', roll=.18)

piece('hoard-6', 'The Thief Is Very Small', 'and very light, and has almost, almost reached the ring',
  speed=.19, size=6, beat=3, key='G harm', lilt=(0, .06, .02), hall=(1.7, 1.), orn=.1, tail=5,
  A='d5 -:2 g5 -:2 | f#5 g5 a5 d5:2 - | eb5 -:2 c5 -:2 | bb4 a4 g4 d5:2 - | g5 -:2 bb5 -:2 | a5 g5 f#5 eb5:2 - | c5 eb5 d5 c5 a4 f#4 | g4:3 -:3',
  B='bb4:2 d5 g5:2 d5 | c5:2 eb5 g5:3 | a4:2 c5 f#5:2 c5 | bb4:2 d5 g5:3 | bb5:2 a5 g5:2 f#5 | g5:2 eb5 c5:3 | d5 eb5 f#5 a5 f#5 d5 | g5:3 -:3',
  C='g3:6 | bb3:6 | c4:6 | d4:6 | eb4:6 | d4:6 | a3:6 | d4:6',
  a='Gm D Cm Gm Gm D Cm/D Gm', b='Gm Cm D Gm Gm Cm D Gm', c='Gm Gm Cm Gm Cm G/Cm D D', i='Gm D Gm D',
  tp='arp pizz 38-57 r1 | 0:0 3:1 | 0:0 3:2 5:1', sh='arp vpizz 65-84 r1 | - | 1:1 2:2 4:3 | - | 5:2', sn='arp tuba 27-43 r5 | 0:0 | -', gk='arp glock 81-102 r1.5 | - | 5:3 | 2:1 | -', ms='arp vspic 59-78 r1 | 0:0 1:1 2:2 3:1 4:2 5:3', gs='arp gstac 43-59 r1 | 0:0 3:1',
  k='kit block 0:.25 3:.2 ; tap 5:.25', k2='kit tap 0:.6 2:.3 3:.5 5:.5 ; frame 0:.6 ; block 1:.2 4:.25 ; triangle 0:.2 ; tamb 3:.3',
  form='''
  i : - / sn / pad=dark dyn=.5
  A : pluck / tp k / orn=0 dyn=.75
  A : kstac+pluck / tp sh k / orn=0
  B : clarinet / tp gs k2 / bass
  C : ~tuba / gk / pad=dark dyn=.65
  A : fstac>gstac-1 / tp sn / orn=0 dyn=.8
  B : oboe / tp ms gs k2 / bass pad=soft
  B : fiddle+flute / tp ms sh k2 / bass=bass:0,3 pad=soft
  C : ~bone-1 / sn gk sh / pad=dark dyn=.7 swell
  A : ostac>glock>pluck>kstac / tp k / orn=0
  B+2 : violins / ms gs sh k2 / bass=bass:0,3 pad=low 2nd=clarinet
  B+2 : violins+flute+oboe / tp ms gs gk k2 / bass=bass:0,3 pad=low ans=horn:50-62
  A : pluck / tp k / orn=0 dyn=.6
  C : ~tuba / gk / dyn=.5 pad=dark''', end='glock', roll=.05)

piece('hoard-7', 'Tribute from Seven Villages', 'cheese, mostly',
  speed=.26, size=7, beat=2, key='D mixo', hall=(1.9, .9), sway=.03, orn=.3,
  A='a4:2 d5:2 e5 f#5 g5 | f#5:2 d5:2 a4:3 | g4:2 c5:2 d5 e5 f5 | e5:4 c5:3 | f#5:2 a5:2 g5 f#5 e5 | d5:2 b4:2 g4:3 | a4 b4 c5 e5 d5 c5 a4 | d5:4 -:3',
  A2='a4:4 d5:3 | f#5:7 | e5:4 c5:3 | g4:7 | a4:4 f#5:3 | g5:4 d5:3 | e5:4 c5:3 | d5:7',
  a='D D C C D G Am D', a2='D D C C D G C D', i='D C G D',
  dr='arp cspic 38-57 r1 | 0:0 2:0 4:1 6:0 | 0:0 2:1 4:0 5:1', l='hand lute | 0b 2s 4f 5s.6 6s.8', hb='arp mbira 50-71 r3 | 0:0 2:2 4:3 6:1 | 1:1 3:3 5:2', bal='arp balafon 62-83 r1 | 2:1 3:2 6:3 | 1:2 4:1 5:3', hp='arp harp 45-81 r3 | 0:0 1:2 2:3 3:4 4:5 6:4', zt='arp zither 57-81 r2 | 0:0 1:1 2:2 4:3 5:4 | 0:2 2:3 3:4 6:2',
  k='kit frame 0:.8 4:.5 ; shake 2:.4 6:.4', k2='kit frame 0:.9 4:.6 ; tumba 0:.5 5:.4 ; conga 2:.5 6:.6 ; tamb 2:.35 4:.5 ; shake 0:.4 2:.4 4:.4 6:.4', k3='kit giant 0:.6 4:.4 ; sticks 2:.4 6:.5 ; tamb 4:.5 ; clap 2:.3 6:.35 ; shack 0:.4 2:.4 4:.5 6:.4',
  form='''
  i : - / dr k / dyn=.6
  A : recorder / l k / 
  A : bassoon-1 / dr hb k / bass
  A : oboe / zt k2 / bass=bass:0,4 
  A : fiddle / l bal k2 / bass=bass:0,4 pad=soft
  A2 : ~horn-1+bone-1 / hp / pad=brass dyn=.8
  A : ocarina / hb bal k2 / bass=bass:0,4
  A : clarinet+pluck / zt dr k2 / bass=bass:0,4 pad=soft
  A : trumpet-1+horn-1 / l dr k3 / bass=bass:0,4 pad=soft orn=0
  A : violins+fiddle+recorder / l hp dr bal k3 / bass=bass:0,4 pad=low ans=horn:52-64
  A2 : ~violins+horn-1+bone-1 / l hp dr k3 / bass=bass:0,4 pad=wide with=A@flute swell
  A : bassoon-1 / dr k / dyn=.6''', end='harp', roll=.05)

piece('hoard-8', 'A Knight, Lightly Toasted', 'the armor is staying',
  speed=.225, size=8, beat=2, key='B harm', lilt=(0, .12), hall=(1.6, .9), orn=.25,
  A='f#4:2 b4 c#5 d5:2 b4:2 | e5:3 d5 c#5:2 a#4:2 | f#4:2 b4 c#5 d5:2 f#5:2 | f#5:6 -:2 | g5:3 f#5 e5:2 b4:2 | f#5:3 e5 d5:2 b4:2 | c#5 d5 c#5 b4 a#4:2 f#4:2 | b4:6 -:2',
  B='d5:2 d5 e5 f#5:4 | a5:3 g5 f#5:2 d5:2 | e5:2 e5 f#5 g5:4 | b5:3 a5 g5:2 e5:2 | f#5:2 f#5 g5 b5:2 f#5:2 | g5:3 e5 b4:4 | c#5 e5 g5 e5 a#4:2 c#5:2 | b4:6 -:2',
  a='Bm Em/F# Bm Bm Em Bm F# Bm', b='D D Em Em Bm Em F# Bm', i='Bm F# Bm F#',
  mp='arp tuba 30-49 r1 | 0:0 4:1 | 0:0 3:0 4:1 6:2', ru='arp cspic 38-57 r1 | 0:0 2:0 3:1 4:0 6:0 7:1 | 0:0 2:1 4:0 5:0 6:2', ar='stab apizz:54-66 ostac:62-74 | 2:.6 6:.7 | 1:.4 2:.6 6:.7', hp='arp harpsi 48-76 r1.5 | 0:0 2:2 3:3 4:4 6:2 | 0:0 1:1 2:2 4:3 5:4 6:3', cl='arp xylo 73-94 r1 | - | - | 6:3 7:2 | -',
  k='kit rope 0:.4 2:.25 3:.2 4:.35 6:.25 7:.2 ; brake 2:.3', k2='kit rope 0:.5 2:.3 3:.3 4:.5 6:.4 7:.3 ; mallet 0:.5 4:.4 ; brake 2:.4 6:.5 ; tamb 2:.3 6:.4 ; anvil 6:.12',
  form='''
  i : - / mp k / dyn=.65
  A : horn-1 / mp k / orn=0
  A : clarinet+bassoon-1 / mp ar k / bass
  B : trumpet-1 / ru ar k2 / bass=bass:0,4 orn=.1
  A : fiddle / ru hp ar k2 / bass=bass:0,4 pad=soft
  A : ~bone-1 / mp / pad=dark dyn=.7
  B : ~cello-1 / hp / pad=high dyn=.8 with=B@~mute-1 swell
  A : gstac-1>ostac>brake>pluck / mp k / orn=0
  B : violins / ru hp ar k2 / bass=bass:0,4 pad=soft 2nd=clarinet
  A : violins+oboe / mp ru ar cl k2 / bass=bass:0,4 pad=low
  B : trumpet-1+violins / ru mp hp ar k2 / bass=bass:0,4 pad=brass
  A : bassoon-1 / mp k / dyn=.6''', end='harpsi', roll=.03)

piece('hoard-9', 'Pearls Do Not Keep Still', 'down every slope of the great heap, one by one, to the sea they remember',
  speed=.25, size=12, beat=3, key='A major', cut=2, hall=(2.3, 1.05), sway=.05, orn=.05,
  A='e5:3 c#5:3 a4:3 e5:3 | f#5:3 d5:3 a4:6 | b4:3 d5:3 g#5:3 e5:3 | c#5:9 -:3 | a5:3 e5:3 c#5:3 f#5:3 | e5:3 b4:3 g#4:6 | d5:3 f#5:3 b4:3 d5:3 | c#5:9 -:3',
  B='c#5:6 f#5:6 | e5:6 b4:6 | d5:6 a5:6 | g#5:9 -:3 | f#5:6 d5:6 | e5:6 a4:6 | b4:6 d5:3 g#4:3 | a4:9 -:3',
  a='A D E7 A A/F#m E D/Bm A', b='F#m E D E D A E7 A', i='A D E A',
  ro='arp concert 52-94 r3 | 0:7 1:6 2:5 3:6 4:5 5:4 6:5 7:4 8:3 9:4 10:3 11:2 | 0:8 1:7 2:6 3:5 4:4 5:3 6:6 7:5 8:4 9:3 10:2 11:1', vb='arp vibes 57-81 r4 | 0:0 6:2 9:3 | 0:0 3:2 6:1', kl='arp kalimba 61-81 r3 | 1:3 2:2 3:1 7:2 8:1 | 4:3 5:2 6:0 10:3 11:1', gk='arp glock 81-102 r2.5 | 11:3 | 2:2 | 5:1 | -', lo='arp pizz 33-56 r3 | 0:0 6:1',
  k='kit shack 0:.3 6:.25 ; triangle 0:.15', k2='kit frame 0:.6 6:.4 ; tap 3:.3 9:.35 11:.2 ; shake 0:.4 2:.2 3:.3 5:.2 6:.4 8:.2 9:.3 11:.2',
  form='''
  i : - / ro / dyn=.55
  A : ~warm / ro lo k / 
  B : ~cello-1 / ro vb lo k / pad=high
  A : ~oboe+clarinet-1 / kl vb lo k2 / pad=soft bass
  B : ~violins / ro kl lo k2 / pad=low bass=bass:0,6 ans=horn:52-64
  A : kalimba>glock>psaltery>vibes / lo / pad=glass orn=0 dyn=.8
  B : ~violins+warm / ro vb gk k2 / pad=wide bass=bass:0,6 ans=clarinet:57-69 swell
  A : ~warm / ro kl lo k / pad=soft dyn=.8''', end='concert', roll=.12)

piece('hoard-10', 'Rondo for a Rolling Crown', 'it slid off the king, off the chest, off the stairs; between two bounces the hoard tells other stories',
  speed=.205, size=6, beat=3, key='F major', lilt=(0, .06, .02), hall=(1.6, 1.), orn=.2,
  A='c5 f5 a5 c6:2 a5 | bb5 g5 e5 c5:3 | d5 g5 bb5 d6:2 bb5 | a5 f5 c5 a4:3 | c5 f5 a5 c6:2 a5 | bb5 g5 d5 bb4:3 | c5 e5 g5 bb5 a5 g5 | f5:3 -:3',
  B='d5:3 a4:2 d5 | f5:3 e5 d5 c#5 | d5:3 g5:3 | e5:3 c#5:3 | f5:3 d5:2 f5 | a5:3 g5 f5 e5 | f5 e5 d5 g5 e5 c#5 | d5:3 -:3',
  C='f5:3 db5:3 | eb5:3 c5:3 | db5:3 bb4:3 | c5:6 | ab5:3 f5:3 | gb5:3 eb5:3 | c5:3 eb5:2 gb5 | f5:6',
  a='F C Gm F F Bb/Gm C F', b='Dm Dm Gm A Dm Dm Dm/A Dm', c='Bbm Ab Bbm Fm Db Ebm F F', i='F C F C',
  rl='arp glock 77-101 r1.5 | 0:4 1:3 2:2 3:1 4:0 | - | 3:3 4:2 5:1 | -', pz='arp vpizz 58-77 r1 | 0:0 2:1 3:2 5:1 | 0:1 2:2 3:3 5:2', tb='arp tuba 29-48 r1 | 0:0 3:1', hs='arp french 50-79 r1.5 | 0:0 1:1 2:2 3:3 4:2 5:1', hp='arp concert 46-85 r3 | 0:0 1:1 2:2 3:3 4:4 5:5', cs='arp cspic 41-58 r1 | 0:0 1:0 2:1 3:0 5:2',
  k='kit triangle 0:.3 3:.2 ; tap 2:.35 5:.4', k2='kit frame 0:.8 3:.5 ; tap 2:.4 5:.5 ; triangle 0:.25 ; tamb 3:.4 5:.2', k3='kit mallet 0:.5 3:.35 ; tap 2:.45 5:.5 ; tamb 0:.3 2:.25 3:.5 5:.35 ; glint 0:.15 ; frame 0:.8 3:.5',
  form='''
  A : glock+flute / pz k / dyn=.8
  A : flute+clarinet / pz tb k / bass
  B : ~viola / hs pz k2 / bass pad=soft
  A : oboe+glock / rl pz tb k2 / bass=bass:0,3
  C : ~horn / hp / pad=dark dyn=.8
  C : ~violins / hp cs k2 / pad=low bass=bass:0,3 with=C@~cello-1 swell
  A : fstac>pluck>gstac-1>kalimba / k / walk orn=0
  B+2 : ~trumpet-1 / hs cs tb k3 / bass=bass:0,3 pad=soft
  B+2 : violins+oboe / hs hp cs k3 / bass=bass:0,3 pad=low
  A+2 : violins+flute+glock / rl pz cs tb k3 / bass=bass:0,3 pad=low ans=horn:52-64
  A+2 : clarinet+piccolo-1 / rl pz tb k3 / bass=bass:0,3 pad=soft
  A : glock / tb k / dyn=.65''', end='french', roll=.04)

piece('hoard-11', 'The Treasure Was Someone’s Kitchen', 'copper pans, mostly; they still remember soup',
  speed=.26, size=8, beat=2, key='G major', lilt=(0, .1), hall=(1.4, .95), orn=.35, sway=.05,
  A='b4:2 d5 b4 g4:2 a4 b4 | c5:2 e5 c5 a4:4 | b4:2 d5 g5 f#5:2 e5 d5 | e5:2 d5 b4 a4:4 | b4:2 d5 b4 g4:2 b4 d5 | e5:2 g5 e5 c5:2 e5:2 | d5 c5 b4 a4 g4 b4 a4 f#4 | g4:6 -:2',
  B='g5:3 f#5 e5:2 b4:2 | c5:3 d5 e5:4 | f#5:3 e5 d5:2 a4:2 | b4:3 c5 d5:4 | e5:3 f#5 g5:2 e5:2 | d5:3 b4 g4:4 | c5 d5 e5 c5 a4:2 d5:2 | b4:6 -:2',
  a='G Am G/D Em/D G C G/D G', b='Em C D G C G Am/D G', i='G C G D',
  pan='kit brake 0:.25 3:.15 6:.2 ; triangle 4:.2 ; tap 2:.35 6:.35', pn='arp xylo 71-91 r1 | 2:1 3:2 | 6:2 7:3 | 1:3 2:2 | -', gt='hand gut | 0b 2s 3s.5 4f 6s', mr='arp marimba 52-74 r1.5 | 0:0 1:2 3:3 4:1 6:2 7:3', bs='arp gstac 38-55 r1 | 0:0 4:1 | 0:0 3:0 4:2 7:1', hp='arp harp 46-81 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2',
  k2='kit cajon 0:.8 3:.4 4:.6 ; slap 2:.45 6:.55 ; brake 0:.15 5:.2 ; triangle 4:.2 ; shake 0:.3 2:.35 4:.3 6:.4', k3='kit cajon 0:.9 3:.5 4:.7 7:.35 ; slap 2:.5 6:.6 ; tamb 2:.35 6:.45 ; brake 5:.2 ; block 1:.2 3:.25 7:.25 ; shake 0:.35 2:.35 4:.35 6:.4',
  form='''
  i : - / bs pan / dyn=.65
  A : clarinet / bs pan / 
  A : clarinet+pluck / gt bs pan / bass
  B : ~cello-1 / gt mr k2 / pad=soft bass=bass:0,4
  A : recorder / gt pn bs k2 / walk
  B : fiddle / gt hp k2 / bass=bass:0,4 pad=soft ans=horn:50-62
  A : kstac>bassoon-1>glock>ostac / pan / orn=0 dyn=.85
  A : ~horn-1 / hp / pad=glass dyn=.75
  B : violins+clarinet-1 / gt hp mr k3 / bass=bass:0,4 pad=low
  A : fiddle+recorder / gt mr pn bs k3 / bass=bass:0,4 pad=soft
  A : clarinet / bs pan / dyn=.65''', end='gut', roll=.05)

piece('hoard-12', 'Dreaming of Larger Caves', 'the wings twitch; a candlestick falls; he is flying over a sea made of doors',
  speed=.33, size=9, beat=3, key='A dorian', cut=3, hall=(2.7, .9), sway=.08, orn=0., air=1.,
  A='e4:6 a4:3 | c5:6 b4:3 | d5:6 f#5:3 | e5:9 | g5:6 e5:3 | d5:6 b4:3 | c5:3 d5:3 b4:3 | a4:9',
  B='a5:6 g5:3 | e5:6 c5:3 | b4:3 d5:3 g5:3 | f#5:9 | e5:6 c5:3 | d5:6 g4:3 | f4:3 a4:3 c5:3 | b4:9',
  a='Am C D Am Em G C/G/G Am', b='Am C G D C G F Em', i='Am D Am G',
  wg='arp concert 40-86 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 | 0:0 2:2 3:4 5:5 6:6 8:4', sb='arp warm 50-64 r4 | 0:1 | 4:2', vb='arp vibes 60-84 r6 | 0:1 6:2 | 3:3', bb='arp tuba 26-42 r6 | 0:0 | -', mr='arp marimba 47-69 r2 | 0:0 3:2 5:3 6:1',
  k='kit boom 0:.35 | -', k2='kit mallet 0:.5 6:.3 ; frame 3:.3 ; shack 0:.3 3:.2 6:.3', k3='kit giant 0:.5 ; mallet 6:.4 ; frame 3:.4 5:.3 8:.3 ; shack 0:.35 3:.3 6:.35 ; cabasa 1:.2 4:.2 7:.2',
  form='''
  i : - / bb vb / pad=dark dyn=.5
  A : ~cello / bb k / 
  A : ~cello+horn-1 / wg k / pad=high
  B : ~violins / wg mr k2 / pad=low bass
  A : ~low_rec / vb bb / pad=trem dyn=.7
  B : ~warm+violins / wg vb mr k3 / pad=brass bass=bass:0,6 ans=horn:50-62 swell
  A+2 : ~trumpet-1+cello / wg mr k3 / pad=wide bass=bass:0,6
  A : ~clarinet-1 / wg vb k / pad=glass dyn=.75
  i : - / bb vb / pad=dark dyn=.45''', end='concert', roll=.18)

piece('hoard-13', 'Counterfeit', 'very good work; the dragon keeps it beside the real one, and changes them round to see if anybody knows',
  speed=.215, size=8, beat=2, key='D minor', lilt=(0, .05), hall=(1.5, .95), orn=.4,
  A='d5:2 a4 d5 f5 e5 d5 c#5 | d5 e5 f5 g5 a5:4 | bb5 a5 g5 f5 e5 g5 f5 e5 | f5 e5 d5 c#5 d5:4 | d5:2 a4 d5 f5 e5 f5 g5 | a5:2 f5:2 c5:4 | bb4 d5 g5 f5 e5 d5 c#5 e5 | d5:6 -:2',
  D='-:4 d4:2 a3 d4 | f4 e4 d4 c#4 d4 e4 f4 g4 | bb3 c4 d4 bb3 c#4 a3 c#4 e4 | d4:4 a3 g3 f3 e3 | d3 e3 f3 d3 a3 c4 bb3 a3 | f3 a3 c4 f4 e4 d4 c4 bb3 | g3:2 bb3:2 a3:4 | d4:6 -:2',
  B='f5:3 g5 a5:2 f5:2 | e5:3 f5 g5:2 c5:2 | d5:3 e5 f5:2 d5:2 | c5:4 a4:4 | bb4:3 c5 d5:2 g5:2 | a5:3 g5 f5:2 d5:2 | e5 f5 g5 e5 c#5:2 a4:2 | d5:6 -:2',
  a='Dm Dm Gm/A Dm Dm F Gm/A Dm', b='F C Bb F Gm Dm A Dm', i='Dm A Dm A',
  hs='arp harpsi 48-77 r1.5 | 0:0 2:1 3:2 4:3 6:2 7:1 | 0:0 1:1 2:2 4:3 5:2 6:1', pz='arp apizz 52-69 r1 | 2:1 6:2 | 2:2 3:1 6:1', cb='arp pizz 34-54 r1 | 0:0 4:1', gl='arp glock 79-100 r1.5 | - | 6:3 7:2 | - | 4:1', cs='arp vspic 60-77 r1 | 0:0 2:1 3:2 4:1 6:2 7:3',
  k='kit tap 2:.35 6:.4 ; tamb 0:.2', k2='kit frame 0:.7 4:.5 ; tap 2:.45 3:.25 6:.5 7:.3 ; tamb 0:.3 4:.35 ; triangle 0:.15',
  form='''
  A : harpsi / cb / dyn=.75 orn=.5
  A : oboe / cb k / with=D@bassoon
  B : violins / hs cb k / bass
  A : flute / hs k / with=D@cello
  B : ~horn / pz hs k2 / bass=bass:0,4 pad=soft
  A : pluck>gstac>fstac>kstac / cb k / orn=0
  B : ~cello-1 / hs gl / pad=high dyn=.8 with=B@~low_rec
  A : clarinet / cs cb k2 / with=D@bone pad=soft bass
  A : violins+oboe / hs cs pz k2 / with=D@horn bass=bass:0,4 pad=low
  B+2 : violins+trumpet-1 / hs cs gl k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A+2 : violins+recorder / hs cs pz k2 / with=D@bassoon bass=bass:0,4 pad=low
  A : harpsi / cb / dyn=.65''', end='harpsi', roll=.04)

piece('hoard-14', 'The Smallest Coin', 'copper, a hole in the middle; it is the only one he ever takes out to look at',
  speed=.31, size=8, beat=2, key='Bb major', hall=(2.1, 1.), sway=.07, orn=.1, slow=1.3,
  A='d5:3 eb5 f5:2 bb4:2 | c5:3 d5 a4:4 | bb4:3 c5 d5:2 g4:2 | f4:8 | g4:3 a4 bb4:2 eb5:2 | d5:3 c5 bb4:4 | a4:2 c5:2 eb5:2 d5:2 | c5:8',
  A2='d5:3 eb5 f5:2 bb5:2 | a5:3 g5 f5:4 | g5:3 f5 d5:2 bb4:2 | c5:8 | eb5:3 d5 c5:2 g4:2 | f4:2 bb4:2 d5:4 | c5:3 bb4 a4:2 c5:2 | bb4:8',
  B='g5:4 f5:2 d5:2 | eb5:6 c5:2 | f5:4 eb5:2 c5:2 | d5:8 | c5:4 eb5:2 g5:2 | f5:4 bb4:4 | e5:3 f5 g5:2 bb4:2 | a4:8',
  a='Bb F Gm Bb Eb Bb F F', a2='Bb F Gm F Cm Bb F Bb', b='Gm Cm F Bb Cm Bb C F', i='Bb Eb Bb F',
  mb='arp glock 77-98 r3 | 0:0 3:1 5:2 | 0:2 4:1', kl='arp kalimba 60-80 r3 | 0:0 1:1 2:2 3:3 4:1 5:2 6:3 7:2 | 0:0 2:2 3:1 4:3 6:2', hp='arp harp 45-81 r5 | 0:0 1:2 2:3 3:4 4:5 6:4 | 0:0 2:3 4:4 5:5', pz='arp pizz 38-57 r2 | 0:0 4:1',
  k='kit triangle 0:.12', k2='kit frame 0:.5 4:.3 ; tap 2:.2 6:.3 ; cabasa 0:.25 2:.2 4:.25 6:.25',
  form='''
  A : ~kalimba / mb / dyn=.7
  A2 : ~clarinet / kl pz k / pad=soft
  B : ~cello / hp k / pad=high bass
  A : ~horn-1 / hp kl / pad=soft bass
  A2 : ~violins / hp pz k2 / pad=low bass ans=clarinet:55-67
  B : ~violins+oboe / hp kl k2 / pad=low bass=bass:0,4 swell
  A : ~warm / kl mb pz k / pad=glass dyn=.85
  A2 : ~kalimba / mb / dyn=.6''', end='glock', roll=.1)

piece('hoard-15', 'Do Not Wake', 'the thief counts his own heartbeats, and there is one too many',
  speed=.27, size=8, beat=2, key='C# phrygian', hall=(2.1, .85), sway=.04, orn=.05,
  A='c#4:2 -:2 d4:2 c#4:2 | e4:2 -:2 d4:2 b3:2 | c#4:2 -:2 f#4:2 e4:2 | g#4:4 -:4 | a4:2 -:2 g#4:2 e4:2 | f#4:2 -:2 e4:2 d4:2 | e4:2 d4:2 c#4:2 b3:2 | c#4:6 -:2',
  B='g#4:4 a4:4 | c#5:4 b4:2 a4:2 | g#4:4 e4:4 | f#4:8 | a4:4 b4:4 | d5:4 c#5:2 b4:2 | a4:4 d4:4 | c#4:8',
  a='C#m Bm F#m C#m A D Bm/D C#m', b='C#m A C#m D A Bm D C#m', i='C#m D C#m Bm',
  ht='arp bspic 25-38 r1 | 0:0 1:0:.6 | 0:0 1:0:.6 7:0:.4', tk='arp apizz 49-66 r1 | 2:1 6:2 | 3:2', cn='arp glock 85-99 r4 | - | - | 5:2 | -', hp='arp concert 40-76 r5 | 0:0 2:2 4:4 | 0:1 3:3 6:5', wd='arp clarinet 52-66 r2 | 0:0 4:1 | 0:1 4:0',
  k='kit glint 5:.15 | - | - | tap 6:.12 7:.15', k2='kit mallet 0:.45 1:.25 ; shake 3:.15 7:.2 ; glint 5:.15 | mallet 0:.45 1:.25 ; tap 6:.2 7:.2',
  form='''
  i : - / ht cn / dyn=.55
  A : pizz / ht k / 
  A : bassoon / ht tk k / 
  B : ~cello-1 / wd ht k2 / pad=trem
  A : ~mute-1 / tk ht k2 / bass pad=dark dyn=.85
  B : ~viola / hp wd k2 / bass pad=low ans=tuba:35-47
  A : zither-1 / ht hp cn / dyn=.75
  A : ~horn+cello / hp tk ht k2 / bass pad=trem with=B@~violins dyn=.8
  A : pizz / ht k / dyn=.55''', end='concert', roll=.12)

piece('hoard-16', 'Seven Crowns, One Head', 'she tries them all, and each time a different kingdom bows',
  speed=.2, size=6, beat=2, key='Bb major', lilt=(.02, -.02), hall=(1.8, .95), orn=.3,
  A='f5:3 eb5 d5:2 | bb4:2 c5:2 d5:2 | eb5:3 d5 c5:2 | f4:6 | g4:2 bb4:2 eb5:2 | d5:3 c5 bb4:2 | c5:2 d5 c5 a4:2 | bb4:6',
  B='bb5:3 a5 g5:2 | f5:2 d5:2 bb4:2 | g5:3 f5 eb5:2 | c5:6 | a4:2 c5:2 f5:2 | eb5:3 d5 c5:2 | bb4:2 c5:2 e5:2 | f5:6',
  C='d5:2 g5:2 f#5:2 | g5:3 a5 bb5:2 | a5:2 g5:2 d5:2 | eb5:6 | c5:2 f5:2 e5:2 | f5:3 g5 a5:2 | g5:2 f5:2 c5:2 | d5:6',
  a='Bb Bb Eb/Cm F Eb Bb F7 Bb', b='Gm Bb Eb F F F7 C7 F', c='D/D/D7 Gm D Cm C/C/C7 F C Bb', i='Bb Eb F Bb',
  cb='arp harpsi 46-77 r1.5 | 0:0 2:2 3:3 4:4 | 0:0 1:1 2:3 4:2', bn='arp gstac 34-53 r1 | 0:0 2:1 4:1', br='stab horn:53-65 bone:46-58 | 0:.7 | 2:.5 4:.5', hp='arp harp 46-82 r3 | 0:0 1:1 2:2 3:3 4:4 5:3', cn='arp glock 82-98 r3 | - | 4:2 5:3 | - | -',
  k='kit tap 0:.4 2:.25 4:.3 ; tamb 0:.25', k2='kit mallet 0:.5 ; rope 0:.4 2:.3 3:.2 4:.35 5:.25 ; tamb 2:.3 4:.4', f='kit rope 0:.4 1:.4 2:.5 3:.6 4:.7 5:.8 ; mallet 0:.7 4:.6',
  form='''
  i : - / bn k / dyn=.65
  A : oboe / cb k / 
  A : trumpet-1+oboe / cb bn k2 / bass fill=f
  B : ~violins / hp k2 / bass pad=soft
  A : tuba / cn k / dyn=.85 orn=.05
  C : clarinet / cb k / bass pad=high
  C : fiddle+viola-1 / hp cb k2 / bass pad=soft
  A : recorder>bassoon>harpsi>horn-1 / bn k / orn=.15
  B : ~cello-1 / hp cn / pad=high bass dyn=.85 with=A@~flute
  C+2 : violins+oboe / cb hp k2 / bass pad=low ans=horn:54-66 fill=f
  A+2 : violins+trumpet-1 / cb br bn k2 / bass pad=low
  B+2 : violins+horn / hp br cn k2 / bass pad=brass
  A : oboe / cb k / dyn=.7''', end='harpsi', roll=.05)

piece('hoard-17', 'The Dragon Learned the Lute', 'one string at a time, and always the same mistake, now a feature',
  speed=.215, size=7, beat=2, key='D dorian', hall=(1.8, .95), orn=.2,
  A='d3:2 a3:2 d4 e4 f4 | e4 d4 c4 a3 c4:3 | f3:2 c4:2 f4 g4 a4 | g4:4 e4:3 | d4:2 f4:2 a4 g4 f4 | e4 f4 g4 e4 c4:3 | a3 c4 e4 d4 c4 a3 b3 | d4:7',
  B='a4:4 c5:3 | b4:2 g4:2 e4:3 | f4:4 a4:3 | g4 a4 b4 d5 e5:3 | f5:4 e5:3 | d5:2 b4:2 g4:3 | a4:2 g4:2 f4 e4 c4 | d4:7',
  a='Dm Am F C Dm C Am/G Dm', b='Am Em F G Dm G Am/C Dm', i='Dm C F G',
  gu='arp gut 38-62 r3 | 0:0 2:1 4:2 5:3 | 0:0 2:2 4:3 6:1', bn='arp bspic 26-41 r1 | 0:0 4:0 | 0:0 3:0 4:1', cn='arp psaltery 74-91 r3 | - | - | 4:1 5:2 6:3 | -', mb='arp marimba 45-65 r1 | 0:0 2:1 3:2 4:1 6:3', hp='arp concert 38-79 r4 | 0:0 1:1 2:2 3:3 4:4 5:5',
  k='kit frame 0:.5 4:.35 ; glint 6:.12', k2='kit giant 0:.55 4:.35 ; frame 2:.35 5:.3 6:.4 ; shake 0:.3 1:.15 2:.3 3:.15 4:.35 5:.15 6:.25', k3='kit giant 0:.75 4:.5 ; conga 2:.45 3:.25 5:.35 6:.5 ; tamb 2:.3 4:.4 6:.35 ; glint 0:.2',
  form='''
  i : - / bn k / dyn=.6
  A : lute+1 / k / drone=cello:d2,a2
  A : lute+1 / bn cn k / bass=bass:0,4
  B : ~cello / gu k2 / bass=bass:0,4 pad=high
  A : bassoon+gut / bn mb k2 / bass=bass:0,4
  A : tuba+pizz / mb cn k / dyn=.85
  B : ~horn+cello / hp gu k2 / bass=bass:0,4 pad=soft
  A+12 : fiddle / gu mb k3 / bass=bass:0,4 pad=soft
  B+5 : ~violins+horn / hp mb k3 / bass=bass:0,4 pad=low ans=clarinet:57-69
  A+17 : ~violins+clarinet / hp gu bn k3 / bass=bass:0,4 pad=low
  A : lute+1 / bn k / dyn=.65 drone=cello:d2,a2''', end='lute', roll=.1)

piece('hoard-18', 'A Small Fire, for Reading', 'she keeps one book among the gold, and it is about a village',
  speed=.36, size=8, beat=2, key='G major', hall=(2.2, .95), sway=.08, orn=.05, slow=1.5, air=1.,
  A='b4:3 a4 g4:4 | d4:2 g4:2 b4:4 | c5:3 b4 a4:2 e4:2 | d4:8 | e4:2 g4:2 c5:3 b4 | b4:2 a4:2 f#4:4 | g4:2 b4:2 a4:2 c#5:2 | d5:8',
  A2='b4:3 a4 g4:4 | d4:2 g4:2 b4:4 | c5:3 d5 e5:2 c5:2 | b4:8 | e5:3 d5 c5:2 a4:2 | b4:2 g4:2 e4:4 | a4:2 c5:2 b4:2 f#4:2 | g4:8',
  B='d5:4 g5:4 | f#5:3 e5 b4:4 | c5:4 e5:4 | d5:8 | bb4:4 eb5:4 | d5:3 c5 g4:4 | a4:4 c5:4 | b4:8',
  a='G G Am G C D G/A D', a2='G G Am G C Em Am/D G', b='G Em C G Eb Cm D G', i='G Em C D',
  hp='arp harp 43-76 r4 | 0:0 1:2 2:3 4:4 5:3 6:2 | 0:0 2:2 3:3 4:4 6:3', gt='arp gut 43-67 r4 | 0:0 2:2 3:3 5:1 6:2 | 0:0 1:1 2:3 4:2 6:3', vb='arp vibes 59-81 r5 | - | 2:1 6:3 | - | 4:2', wm='arp glass 71-84 r7 | 0:1 | - | - | -',
  k='kit frame 0:.25 | -', k2='kit frame 0:.35 4:.2 ; shake 2:.12 6:.15 ; glint 0:.1',
  form='''
  i : - / gt / dyn=.6
  A : ~horn-1 / gt / 
  A2 : ~horn-1+cello-1 / gt hp k / bass
  B : ~clarinet / hp vb k / pad=high bass
  A : ~cello / gt vb / pad=soft bass
  A2 : ~violins / hp gt k2 / pad=low bass ans=bassoon:46-58
  B : ~oboe+viola / hp vb wm k2 / pad=low bass swell
  A2 : ~horn-1 / gt hp / bass dyn=.75''', end='harp', roll=.16)

piece('hoard-19', 'The Accountant Is Not Afraid of Her', 'she finds it restful; they have tea, at a distance, on the last day of the quarter',
  speed=.195, size=8, beat=2, key='F major', lilt=(0, .12), hall=(1.6, .95), orn=.15,
  A='a4 c5 f5 e5 d5:2 c5:2 | bb4 d5 g5 f5 e5:4 | f5 a5 g5 f5 d5:2 e5:2 | f5 e5 d5 b4 c5:4 | a4 c5 f5 e5 d5:2 f5:2 | g5 bb5 a5 g5 d5:4 | c5 e5 g5 f5 e5 d5 c5 bb4 | a4:2 c5:2 f4:4',
  B='d5:3 f5 a5:4 | g5:3 e5 c5:4 | bb4:3 d5 f5:4 | e5:3 d5 c5:4 | d5:3 f5 a5:2 d6:2 | c6:3 a5 f5:4 | g5:2 b4:2 d5:2 f5:2 | e5:4 c5:4',
  a='F Gm/C Bb/Dm G/C F Gm C F', b='Dm C Bb C Dm F G C', i='F Dm Bb C',
  ab='arp xylo 72-91 r1 | 2:1 3:2 6:3 | 2:2 5:1 6:2 7:3', bn='arp gstac 41-57 r1 | 0:0 2:1 4:2 6:1', cb='arp harpsi 53-76 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', tu='arp tuba 29-46 r1.3 | 0:0 4:1', cn='arp glock 84-98 r3 | - | - | - | 6:2 7:3',
  k='kit block 0:.18 2:.12 4:.18 6:.14 7:.1 ; glint 4:.08', k2='kit tap 0:.28 2:.28 4:.28 6:.33 7:.15 ; frame 0:.45 4:.35 ; shake 0:.2 1:.1 2:.18 3:.1 4:.2 5:.1 6:.2 7:.12 ; glint 0:.1',
  form='''
  i : - / bn k / dyn=.6
  A : bassoon / bn k / 
  A : clarinet+bassoon / bn cn k / bass
  B : ~viola / cb k2 / bass=bass:0,4 pad=soft
  A : tuba+pizz / ab k / dyn=.9 orn=.05
  B : flute / cb bn k2 / walk
  A : harpsi / bn cn k / orn=.3
  B : ~horn+cello / cb ab k2 / walk pad=soft dyn=.9
  A+2 : violins+clarinet / bn cb k2 / bass=bass:0,4 pad=soft
  B+2 : violins+flute / cb bn ab k2 / bass=bass:0,4 pad=low ans=horn:53-65
  A : bassoon+clarinet / bn cn k / bass dyn=.7''', end='harpsi', roll=.04)

piece('hoard-20', 'A Song from Before the Mountains', 'she hums it asleep; no one alive knows what the words were',
  speed=.39, size=8, beat=4, key='B minor', hall=(2.7, .85), sway=.06, orn=0., slow=1.6, air=1.,
  A='f#4:6 e4:2 | d4:4 b3:4 | e4:6 f#4:2 | g4:8 | f#4:4 b4:4 | a4:6 f#4:2 | e4:4 c#4:4 | b3:8',
  B='b4:6 c#5:2 | d5:4 b4:4 | a4:6 g4:2 | f#4:8 | g4:4 b4:4 | a4:4 e4:4 | g4:4 f#4:4 | f#4:8',
  a='Bm Bm Em/A G Bm D/F#m A/F# Bm', b='Bm Bm D F#m Em A Em/F# F#', i='Bm G Em F#',
  br='arp btrem 28-42 r5 | 0:0 5:0', hp='arp concert 35-74 r7 | 0:0 2:2 4:4 | 0:0 3:3 6:5', gl='arp glass 70-85 r8 | 0:1 | - | 4:2 | -', cn='arp glock 85-99 r5 | - | 6:1 | - | - | 3:2 | - | - | -', wd='arp clarinet 50-64 r3.5 | 0:0 | 4:1',
  k='kit mallet 0:.35 1:.18 | - ', k2='kit giant 0:.4 1:.2 ; shake 4:.1 | mallet 0:.3',
  form='''
  i : - / br gl / dyn=.55
  A : ~tuba / k gl / 
  A : ~bassoon+cello / br cn k / 
  B : ~horn-1 / hp k2 / bass pad=high
  A : ~viola / hp wd cn / bass pad=soft
  B : ~violins / hp br k2 / bass pad=low ans=bone:45-57
  A : ~cello+low_rec / hp gl k / bass pad=glass
  A : ~tuba / br cn / dyn=.6''', end='concert', roll=.2)

piece('hoard-21', 'The Mimic Is Trying Its Best', 'chests do not usually say good evening',
  speed=.195, size=8, beat=2, key='A minor', lilt=(0, .1), hall=(1.7, .95), orn=.2,
  A='a4 c5 e5 c5 d5:2 b4:2 | c5 a4 g#4 b4 a4:4 | a4 c5 e5 a5 g5:2 e5:2 | f5 e5 d5 f5 e5:4 | g5 e5 c5 e5 f5:2 d5:2 | e5 c5 a4 c5 d5:4 | b4 d5 f5 d5 g#4 b4 e5 d5 | c5:2 a4:2 -:4',
  B='e5:3 f5 e5:2 c5:2 | d5:3 e5 d5:2 b4:2 | c5:3 d5 e5:2 a5:2 | g#5:4 e5:4 | f5:3 a5 c6:2 a5:2 | e5:3 g5 b5:2 g5:2 | f5:2 d5:2 b4:2 g#4:2 | a4:8',
  a='Am E/Am Am Dm/Am C Am/Dm E Am', b='Am G Am E F Em Dm/E Am', i='Am Dm E Am',
  gs='arp gstac 40-57 r1 | 0:0 3:1 4:0 7:1', bl='arp balafon 57-79 r1 | 1:1 2:2 5:3 6:2 | 0:1 2:3 3:2 6:1', gk='arp glock 81-98 r1.5 | 6:2 7:3 | - | 6:3 7:1 | 4:4 5:2 6:1', hp='arp harpsi 52-76 r1.5 | 0:0 1:1 2:2 4:3 6:2 | 0:3 2:2 4:1 5:2 6:0', bn='arp bassoon 41-57 r1 | 0:0 2:1 4:0 6:1',
  k='kit block 0:.17 3:.13 4:.15 7:.11 ; triangle 6:.06', k2='kit frame 0:.55 3:.25 4:.4 7:.18 ; tap 2:.25 6:.3 ; triangle 0:.06 6:.08 ; shake 0:.14 1:.08 2:.13 3:.08 4:.15 5:.08 6:.14 7:.1',
  form='''
  i : - / gs k / dyn=.6
  A : bassoon / gs k / 
  A : clarinet / gs bl k / 
  B : ~viola / hp k / bass=bass:0,4 pad=soft
  A : pluck+recorder / gs bn k2 / 
  B : ~horn / hp gk k2 / bass=bass:0,4 pad=high
  A : tuba>piccolo-1>xylo>oboe / gs k / orn=.05
  B : ~cello / hp bl k / bass=bass:0,4 pad=soft dyn=.9
  A+3 : fiddle+clarinet-1 / gs bl gk k2 / bass=bass:0,4
  B+3 : ~violins / hp gs k2 / bass=bass:0,4 pad=low
  A+3 : violins+recorder / gs hp gk k2 / bass=bass:0,4 pad=low
  A : bassoon+pizz / gs k / dyn=.7''', end='harpsi', roll=.06)

piece('hoard-22', 'Moonlight Finds the Emerald', 'and the whole cave turns to forest for an hour',
  speed=.38, size=6, beat=2, key='Gb major', hall=(3., .9), sway=.08, orn=.1, slow=1.6, air=1.1,
  A='db5:3 bb4 gb4:2 | ab4:4 bb4:2 | cb5:3 db5 eb5:2 | db5:6 | gb5:3 f5 eb5:2 | db5:4 bb4:2 | ab4:2 cb5:2 f4:2 | gb4:6',
  B='eb5:4 gb5:2 | f5:3 eb5 db5:2 | eb5:4 cb5:2 | bb4:6 | eb5:3 f5 gb5:2 | ab5:4 f5:2 | eb5:2 db5:2 cb5:2 | db5:6',
  a='Gb Db Cb Gb Ebm Gb Db Gb', b='Ebm Bbm Cb Gb Ebm Db Cb Db', i='Gb Cb Ebm Db',
  hp='arp harp 42-78 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:3 4:5', gl='arp glass 73-90 r8 | 4:1 | - | 1:2 | -', vb='arp vibes 58-80 r5 | - | 0:1 3:2 | - | 2:3 4:1', kb='arp kalimba 66-85 r3 | 2:1 3:2 4:3 | - | 1:4 2:3 3:1 | -',
  k='kit glint 2:.07 | - | glint 5:.06 | -', k2='kit mallet 0:.22 ; triangle 3:.04 ; shake 4:.05',
  form='''
  i : - / hp gl / dyn=.5
  A : ~clarinet / hp k / 
  A : ~cello / hp vb k / bass
  B : ~flute-1 / hp kb k / bass pad=glass
  A : ~horn-1 / hp gl k / bass
  B : ~viola / hp vb k2 / bass pad=soft
  A : ~violins / hp kb k2 / bass pad=low
  B : ~violins+oboe / hp vb gl k2 / bass pad=low
  A : ~cello+flute / hp kb k / bass pad=high dyn=.85
  A : ~clarinet / hp gl / dyn=.6''', end='harp', roll=.18)

piece('hoard-23', 'Spoons of Eleven Kingdoms', 'she does not even like soup',
  speed=.158, size=9, beat=3, key='C major', cut=3, lilt=(0, .03, .04), hall=(1.4, 1.), orn=.25,
  A='c5 e5 g5 e5:2 c5 d5:2 e5 | f5 e5 d5 c5:2 a4 g4:3 | a4 c5 f5 a5:2 f5 e5:2 c5 | d5 e5 f5 d5:3 g4:3 | c5 e5 g5 c6:2 b5 a5:2 g5 | f5 a5 g5 f5:2 e5 d5:3 | b4 d5 g5 f5:2 d5 b4:2 g4 | c5:3 c5:3 -:3',
  B='e5:3 a5:3 g5:2 e5 | f5:3 d5:3 a4:3 | d5:3 g5:3 f5:2 d5 | e5:3 c5:3 g4:3 | a4:2 b4 c5:3 e5:3 | f5:2 e5 d5:3 f#5:3 | g5:2 a5 b5:2 a5 g5:2 f5 | e5:3 d5:3 b4:3',
  a='C F/F/C F G C F G C', b='Am Dm G C Am Dm/Dm/D G C/G/G', i='C Am F G',
  sp='arp xylo 72-91 r1 | 2:1 5:2 8:3 | - | 2:3 5:2 8:1 | 6:1 7:2 8:4', gt='arp gut 48-70 r2 | 0:0 2:1 3:2 5:3 6:2 8:1', bs='arp pizz 36-53 r1 | 0:0 3:1 6:2 | 0:0 3:1 6:0', wd='arp clarinet 55-72 r1 | 1:1 2:2 4:1 5:2 7:1 8:2',
  k='kit triangle 0:.08 6:.06 ; tap 3:.2 6:.22 8:.12', k2='kit frame 0:.6 3:.35 6:.4 8:.2 ; block 2:.14 5:.14 7:.1 8:.17 ; shake 0:.15 1:.08 2:.13 3:.15 4:.08 5:.13 6:.16 7:.09 8:.13 ; tamb 3:.17 6:.2', f='kit block 0:.2 1:.2 2:.25 3:.25 4:.3 5:.3 6:.35 7:.4 8:.45 ; frame 0:.55 3:.55 6:.6',
  form='''
  i : - / bs k / dyn=.65
  A : flute / bs k / 
  A : flute+pluck / gt bs k / 
  B : ~clarinet / gt k / bass=bass:0,3,6
  A : fiddle / gt sp k2 / bass=bass:0,3,6 fill=f
  B : ~horn / gt wd k2 / bass=bass:0,3,6 pad=soft
  A : xylo-1>tuba>recorder>glock-1 / bs k / orn=.05
  B : ~oboe+viola / gt bs k / pad=high dyn=.9 fill=f
  A : recorder+vpizz / gt sp bs k2 / 
  B+2 : violins / gt wd k2 / bass=bass:0,3,6 pad=soft fill=f
  A+2 : violins+flute / gt sp bs k2 / pad=low
  A+2 : fiddle+clarinet / gt wd bs k2 / 
  A : flute+pluck / bs k / dyn=.75''', end='gut', roll=.04)

piece('hoard-24', 'The Tapestry Moves When You Are Not Looking', 'yesterday the hunter was on the left',
  speed=.26, size=8, beat=2, key='D minor', hall=(2.1, .95), sway=.05, orn=.25, slow=1.3,
  A='d5:3 e5 f5 e5 d5:2 | c5:3 d5 a4:4 | bb4:3 c5 d5 c5 bb4:2 | a4:6 -:2 | f5:3 g5 a5 g5 f5:2 | e5:3 f5 c5:4 | d5 c5 bb4 a4 g4:2 c#5:2 | d5:6 -:2',
  B='a4:2 d5:2 f5:3 e5 | g5:2 f5:2 d5:4 | bb4:2 d5:2 g5:3 f5 | e5:6 c5:2 | a5:3 g5 f5:2 e5:2 | f5:3 e5 d5:4 | c5:2 bb4:2 a4:2 g4:2 | a4:8',
  a='Dm Am Gm Dm F C Gm/A Dm', b='Dm Bb Gm C F Dm C/Gm A', i='Dm Bb C A',
  lu='arp lute 50-72 r2.5 | 0:0 1:1 2:2 3:3 4:2 6:1 | 0:0 2:2 3:3 5:2 7:1', hp='arp harp 38-74 r4 | 0:0 2:2 4:3 6:4 | 0:0 1:1 2:2 4:4 5:3', vl='arp viola 50-66 r4 | 0:0 | 0:1 4:0', ps='arp psaltery 65-84 r2.5 | - | 4:1 5:2 6:3 | - | 4:3 5:2 6:1',
  k='kit frame 0:.2 4:.12 ; tamb 6:.06', k2='kit frame 0:.42 3:.17 4:.28 7:.12 ; tamb 2:.09 6:.13 ; shake 0:.1 2:.08 4:.11 6:.09',
  form='''
  i : - / lu / dyn=.6
  A : recorder / lu k / 
  A : low_rec+recorder / lu vl k / 
  B : ~viola / hp lu k / bass=bass:0,4
  A : pluck+clarinet / hp ps k2 / bass=bass:0,4
  B : ~cello / hp lu k / bass=bass:0,4 pad=high
  A : ~oboe / lu vl ps / pad=soft dyn=.9
  B : ~violins / hp lu k2 / bass=bass:0,4 pad=low
  A : ~violins+recorder / hp lu ps k2 / bass=bass:0,4 pad=low
  A : recorder / lu k / dyn=.7''', end='lute', roll=.11)

piece('hoard-25', 'Asleep on Everything She Owns', 'breathing in, the coins rise; breathing out, they ring',
  speed=.43, size=8, beat=2, key='E major', hall=(3., .9), sway=.07, orn=.05, slow=1.7, air=1.3,
  A='g#4:4 b4:4 | c#5:3 b4 g#4:4 | a4:4 e4:4 | f#4:8 | g#4:4 e5:4 | d#5:3 c#5 b4:4 | a4:2 c#5:2 b4:2 f#4:2 | g#4:8',
  B='e5:4 g#5:4 | f#5:3 e5 c#5:4 | b4:4 d#5:4 | e5:8 | c#5:4 e5:4 | b4:3 a4 g#4:4 | a4:2 g#4:2 f#4:2 d#4:2 | e4:8',
  a='E C#m A B E B A/B E', b='E A B E C#m E F#m/B E', i='E A C#m B',
  hp='arp concert 40-76 r7 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 4:4 5:5', gl='arp glass 71-88 r9 | - | 4:1 | - | 2:2', vb='arp vibes 56-80 r6 | 4:1 | 2:2 | 6:3 | -', lo='arp tuba 28-41 r8 | 0:0 | -',
  k='kit glint 6:.06 | -', k2='kit mallet 0:.22 ; triangle 4:.035 ; sleigh 6:.03',
  form='''
  i : - / hp lo / dyn=.5
  A : ~horn-1 / hp lo k / 
  A : ~cello / hp gl k / 
  B : ~clarinet / hp vb k / bass pad=soft
  A : ~viola / hp gl lo / pad=organ
  B : ~violins / hp vb k2 / bass pad=low
  A : ~violins+cello / hp gl vb k2 / bass pad=low swell
  A : ~horn-1 / hp lo / dyn=.6''', end='concert', roll=.2)

piece('hoard-26', 'The Gold Breathes In', 'and the coins on its flank slide down, one, then forty; then the whole hill opens an eye',
  film=True, speed=.3, size=8, beat=2, key='D phrygian', hall=(3.4, .75), orn=0, sway=.03, slow=1.8, air=1.5,
  A='d4:6 eb4:2 | d4:8 | f4:4 eb4:4 | d4:8 | g4:6 a4:2 | bb4:4 a4:4 | g4:4 f4:2 eb4:2 | d4:8',
  B='a4:4 bb4:4 | d5:8 | c5:4 bb4:4 | a4:8 | d5:4 eb5:4 | f5:6 eb5:2 | d5:4 c5:4 | d5:8',
  i='D5 D5 Eb D5', a='D5 D5 Bb/Eb Dm Gm Gm/F Eb Dm', b='Dm/Gm Bb Cm/Gm Dm Gm/Cm Bb Gm/Cm D5', z='D5 Eb D5 D5',
  coin='arp glock 74-93 r5 | 1:3 5:5 | 2:4 | 3:5 6:2 7:4 | -', drip='arp apizz 57-75 r3 | 2:1 5:3 | 3:2 6:0', eng='arp cspic 36-55 r1 | 0:0 1:0 2:0 3:1 4:0 5:0 6:2 7:1', eb='arp bspic 28-43 r1 | 0:0 2:0 3:0 4:0 6:0 7:0',
  q='kit sub 0:.14 | - | - | sub 4:.12', far='kit war 0:.45 1:.25 | - | war 0:.45 1:.25 ; glint 6:.2 | -', k='kit war 0:1 3:.5 4:.8 ; tenors 6:.4 7:.4 | war 0:1 1:.4 4:.8 6:.5 ; glint 4:.2',
  k2='kit war 0:1 2:.5 3:.6 4:.9 6:.6 ; sub 0:.7 ; tenors 1:.4 3:.4 5:.5 7:.6 ; clack 4:.5 | war 0:1 1:.5 4:1 6:.6 7:.6 ; sub 0:.7 ; tenors 2:.4 3:.5 5:.6 ; clack 4:.5 6:.4', f='kit war 0:1 2:.8 4:1 5:.8 6:1 7:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.9 6:1 7:1 ; tamtam 0:.2',
  form='''
  i : - / q coin / drone=ground:d2 dyn=.4>.55 swell=dread
  A : ~monks-1 / q coin / drone=ground:d2 pad=dark tempo=.9 dyn=.55>.65
  B : ~maids / far drip coin / bass=bass:0 pad=hum dyn=.6>.75 rit=.2
  A : ~men-1+~cello-1 / far drip / bass=bass:0,4 pad=dark dyn=.7>.95 swell=thunder rit=.35 hold=3
  i : - / eb eng k / dyn=.8>1.05 fill=f tempo=1.15
  A : ~men-1+~cello-1 / eb eng k2 / bass=bass:0,4 dyn=1.05>1.15 fill=f tempo=1.15
  B : ~women+~violins / eb eng k2 / bass=bass:0,4 pad=low+choir dyn=1.15>1.3 fill=f tempo=1.15 rit=.45 hold=3 swell=dread
  z : - / q coin / drone=ground:d2 pad=hum tempo=.8 dyn=.55>.3''', end='sub: ground:d2 monks:d3,a3 maids:a4', roll=.05)

piece('hoard-27', 'One Coin, Just One, Who Would Notice', 'on tiptoe in, past the tail, past the elbow; it had been counting them in its sleep',
  film=True, speed=.195, size=8, beat=2, key='C harm', hall=(2.6, .8), orn=0, sway=.02, slow=1.5, air=2.,
  A='c4 -:1 eb4 -:1 g4 -:1 f#4 g4 | ab4:2 g4:2 eb4:4 | d4 -:1 f4 -:1 ab4 -:1 g4 f4 | eb4:2 d4:2 c4:4 | c4 -:1 g4 -:1 c5 -:1 b4 c5 | d5:2 c5:2 ab4:4 | g4 f4 eb4 d4 b3:2 d4:2 | c4:6 -:2',
  B='c5 d5 eb5 g5 f5 eb5 d5 c5 | b4 c5 d5 f5 eb5 d5 c5 b4 | c5 eb5 g5 c6 bb5 ab5 g5 eb5 | f5 ab5 g5 f5 d5:2 b4:2 | ab4 c5 eb5 ab5 g5 f5 eb5 c5 | bb4 d5 f5 bb5 ab5 g5 f5 d5 | eb5 g5 f5 eb5 d5 c5 b4 d5 | c5:6 -:2',
  G='c5:8 | b4:8 | eb5:8 | c5:4 d5:4 | eb5:8 | f5:8 | g5:4 d5:4 | eb5:8',
  D='c4:6 db4:2 | c4:8 | eb4:4 db4:4 | c4:8 | f4:6 g4:2 | ab4:4 g4:4 | f4:4 db4:4 | c4:8',
  i='Cm Cm G Cm', a='Cm Fm/Cm Fm/G Cm Cm Fm Cm/G Cm', b='Cm G Cm Fm/G Ab Bb Cm/G Cm', d='C5 C5 Ab/Db C5 Fm Fm Db C5', z='Cm Db C5 C5',
  pz='arp pizz 36-55 r1 | 0:0 4:1 | 0:0 3:2 4:1', tip='stab apizz:55-70 | 2:.6 6:.6 | 2:.6 6:.6 7:.4', coin='arp glock 79-96 r4 | - | 5:3 | - | 2:4 3:2', cb='arp cspic 40-58 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:2', bb='arp bspic 28-43 r1 | 0:0 2:0 3:0 4:0 6:1 7:0', vb='arp aspic 58-75 r1 | 0:1 1:2 2:3 3:2 4:1 5:3 6:2 7:1', gl='arp bowed 62-80 r7 | 0:1 | 4:2', mb='arp marimba 48-70 r1.5 | 0:0 2:2 3:1 4:3 6:2 | 0:0 1:1 3:2 4:3 6:1 7:2',
  q='kit tap 0:.25 ; sticks 4:.12 | tap 0:.25 6:.12 ; sticks 4:.12', deep='kit sub 0:.6 ; war 0:.5 | war 4:.35 5:.25', k='kit war 0:.9 3:.5 6:.5 ; clack 2:.3 4:.4 7:.3 ; shake 0:.25 2:.2 4:.25 6:.2 | war 0:.9 3:.5 5:.4 ; clack 2:.3 4:.4 6:.35 ; shake 0:.25 2:.2 4:.25 6:.2',
  k2='kit war 0:1 3:.7 6:.7 ; sub 0:.6 ; tenors 1:.4 2:.5 4:.6 5:.45 7:.6 ; clack 2:.4 4:.5 6:.4 ; glint 0:.15 | war 0:1 3:.7 4:.6 6:.8 ; sub 0:.6 ; tenors 1:.4 2:.5 5:.6 7:.7 ; clack 2:.4 4:.5 6:.4', f='kit war 0:1 2:.7 4:.9 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.8 6:.9 7:1',
  form='''
  i : - / q gl / drone=ground:c2 dyn=.4>.5 tempo=.85
  A : pizz / q coin / dyn=.55>.6
  A : bassoon / pz tip q coin / dyn=.6>.7
  A : bassoon+clarinet / pz tip mb q coin / with=G@~viola-1 dyn=.7>.8 rit=.4 hold=8
  D=d : ~monks-1 / deep gl / drone=ground:c2 tempo=.6 dyn=.5>.75 swell=dread
  B : vspic+aspic-1 / cb bb k / dyn=.9>1 fill=f
  B : ~violins+vspic / cb bb mb k2 / with=G@~women dyn=1.05>1.15 fill=f rit=.35 hold=4
  A : clarinet / pz q coin / tempo=.9 dyn=.55>.6
  D=d : ~men-1+~cello-1 / deep bb / pad=dark tempo=.72 dyn=.75>1.1 swell=thunder fill=f
  B : vspic+~violins / cb bb vb k2 / bass=bass:0,4 with=G@~women pad=low tempo=1.06 dyn=1.15>1.25 fill=f
  B+2 : vspic+~violins+clarinet / cb bb vb k2 / bass=tuba:0,4 with=G@~women+~men-1 pad=low tempo=1.08 dyn=1.25>1.4 fill=f rit=.35
  A+2 : pizz / q coin / tempo=.85 dyn=.5>.4''', end='pizz:d2,d3 glock:d6 sub:', roll=.06)

piece('hoard-28', 'Do Not Count the Breaths', 'in, and the coins slide down the heap; out, and they slide back; on the hundredth it stops, and so should you',
  film=True, speed=.21, size=8, beat=2, key='F minor', hall=(3.4, 1.), orn=0, sway=.02, slow=1.7, air=2.,
  A='f4:6 g4:2 | ab4:4 f4:4 | db5:6 c5:2 | c5:8 | f4:4 ab4:4 | eb5:4 db5:2 c5:2 | bb4:4 g4:4 | f4:8',
  B='c5:4 f5:4 | eb5:6 db5:2 | c5:4 ab4:4 | bb4:8 | db5:4 f5:4 | g5:4 eb5:4 | f5:2 eb5:2 db5:2 eb5:2 | c5:8',
  C='f4 f4 -:2 ab4 f4 bb4:2 | c5 bb4 ab4:2 f4 eb4 f4:2 | f4 f4 -:2 ab4 bb4 c5:2 | eb5 db5 c5 bb4 ab4 g4 f4:2',
  E='ab4:8 | ab4:4 bb4:4 | ab4:4 f4:4 | f4:4 g4:4 | f4:8 | bb4:8 | bb4:4 g4:4 | g4:8',
  i='F5 Db F5 Eb', a='Fm Fm Db Ab Fm Ab Eb Fm', b='Fm Ab Fm Bbm/Eb Db Eb Bbm/Eb C5', c='F5 Fm Fm Cm/F5', z='Fm Db F5 F5',
  coin='arp kalimba 65-88 r2 | 3:4 5:2 | - | 1:3 2:5 6:1 | 7:2', gl='arp glock 77-93 r4 | - | 2:3 5:1 | - | 4:2', br='arp bowed 60-75 r12 | 0:1 | - | 0:2 | -', bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 4:1 6:0', low='arp cspic 40-58 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1', mid='arp aspic 55-72 r1 | 0:0 1:2 2:1 3:3 4:0 5:2 6:1 7:3', hp='arp concert 41-77 r5 | 0:0 2:2 3:3 4:4 6:5 | 0:0 1:1 3:3 4:5 6:4',
  bre='kit sub 0:.6 1:.35 | -', k='kit war 0:.8 6:.4 ; sub 0:.5 ; mallet 3:.3 4:.35 | war 0:.8 3:.45 ; mallet 4:.35 6:.3', k2='kit war 0:1 3:.65 6:.8 ; sub 0:.8 ; tenors 1:.4 2:.5 4:.55 5:.5 7:.6 ; clack 4:.4 | war 0:1 3:.65 4:.6 6:.8 ; sub 0:.8 ; tenors 1:.4 2:.5 5:.6 7:.7 ; clack 4:.4 7:.3', f='kit war 0:1 2:.7 3:.8 5:.8 6:1 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.85 6:.9 7:1 ; sub 0:.8',
  form='''
  i : - / bre coin br / drone=ground:f1 dyn=.4>.55
  A : ~monks-1 / bre coin / drone=ground:f1 dyn=.55>.7 tempo=.85
  A : ~cello-1 / k coin hp / pad=dark dyn=.7>.85
  B : ~maids>~viola / k hp gl / bass=bass:0,4 pad=soft dyn=.8>.95 every=4 rit=.25 hold=2
  i : - / bre coin / dyn=.4>.45 tempo=.8
  C : cspic-1 / k bas / dyn=.9>1.05 swell=dread
  C : cspic-1+aspic / k2 bas / dyn=1.05>1.15 fill=f
  A : ~men-1+~cello-1 / k2 bas low / pad=low dyn=1.1>1.2 fill=f tempo=1.12 swell=thunder
  B : ~women+~violins / k2 bas low mid / pad=low with=E@~men-1 dyn=1.2>1.3 fill=f tempo=1.12
  A+2 : ~men-1+~violins+~cello-1 / k2 bas low mid / pad=low+choir with=B@~women dyn=1.3>1.4 fill=f tempo=1.12 rit=.55 hold=6
  A : ~low_rec / bre coin gl / drone=ground:f1 dyn=.4>.3 tempo=.75 rit=.4''', end='sub: tamtam: ground:f1 monks:f3,c4 kalimba:f5,c6', roll=.12)

piece('hoard-29', 'Burglars, on Tiptoe, with a Tuba', 'three of them, one sack, felt slippers; the tuba was the youngest one’s idea, and nobody has had the heart to ask',
  film=True, speed=.19, size=8, beat=2, key='C minor', lilt=(0, .1), hall=(1.8, .85), orn=.1, sway=.02, slow=1.4, air=2.,
  A='g4 -:1 c5 -:1 eb5 d5 c5 -:1 | b4 -:1 d5 -:1 g4:2 -:2 | ab4 -:1 c5 -:1 f5 eb5 d5 -:1 | eb5 c5 b4 c5 g4:2 -:2 | g4 -:1 c5 -:1 eb5 d5 c5 -:1 | f5 eb5 d5 c5 ab4:2 -:2 | g4 b4 d5 f5 eb5 d5 b4 g4 | c5:2 g4:2 c4:2 -:2',
  B='eb5:3 d5 c5:2 g4:2 | ab4:3 bb4 c5:4 | f5:3 eb5 d5:2 bb4:2 | g4:8 | eb5:3 f5 g5:2 eb5:2 | c5:3 d5 eb5:2 ab4:2 | d5 eb5 f5 d5 b4 c5 d5 b4 | c5:4 -:4',
  E='g4:8 | ab4:8 | f4:8 | eb4:8 | g4:8 | ab4:8 | f4:8 | eb4:8',
  i='C5 C5 Ab G', a='Cm G Fm Cm/G Cm Fm G Cm', b='Cm Ab Bb Eb Cm Ab G Cm', z='Cm Ab C5 C5',
  oom='arp tstac 31-48 r1 | 0:0 4:1 | 0:0 4:1 6:0', pah='stab vpizz:62-74 apizz:55-66 | 2:.6 6:.6', coin='arp glock 77-96 r3 | - | 3:2 7:3 | - | 5:1', mar='arp marimba 50-69 r1 | 0:0 3:1 5:2 | 0:0 2:1 6:2 7:1', bas='arp bspic 28-43 r1 | 0:0 4:1 6:0', cs='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', asp='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2',
  tip='kit sticks 0:.12 2:.1 4:.12 6:.1 ; block 7:.1', k='kit frame 0:.6 4:.4 ; sticks 2:.22 3:.12 6:.25 7:.15 ; block 5:.15 | frame 0:.6 3:.25 4:.4 ; sticks 2:.22 6:.25 7:.18',
  k2='kit war 0:.95 4:.65 ; tenors 3:.35 7:.5 ; clack 2:.35 6:.4 ; tamb 2:.2 6:.25 | war 0:.95 4:.65 ; tenors 3:.4 5:.4 6:.45 7:.55 ; clack 2:.35 6:.4 ; tamb 2:.2 6:.25', f='kit war 0:1 4:.85 6:.95 ; tenors 0:.4 1:.5 2:.5 3:.6 4:.7 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / tip oom / dyn=.5>.6
  A : bassoon-1 / tip oom / dyn=.65>.75
  A : clarinet+vpizz / tip oom pah / dyn=.75>.85
  B : ~viola / k oom mar coin / dyn=.85>.95 fill=f
  A : xylo+bassoon-1 / k oom pah coin / dyn=.9>1 fill=f rit=.35 hold=5
  i : - / tip coin / drone=ground:c2 dyn=.4>.5 tempo=.75 swell=dread
  B : ~monks-1 / tip mar / drone=ground:c2 dyn=.5>.7 tempo=.9
  A : bassoon-1+cspic / k2 bas cs / dyn=1>1.1 fill=f tempo=1.08 swell=thunder
  B : ~violins+~men-1 / k2 bas cs oom / pad=low with=E@~viola dyn=1.1>1.2 fill=f tempo=1.12
  A+2 : vspic+xylo+clarinet / k2 bas cs asp oom pah / with=E@~men-1 dyn=1.2>1.35 fill=f tempo=1.18
  z+2 : - / tip oom coin / dyn=.5>.3 tempo=.8''', end='tstac:d2 vpizz:a4,d5 glock:d6', roll=.02)
