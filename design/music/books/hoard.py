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
  a='Gm D Cm Gm Gm D Cm/D Gm', b='Gm Cm D Gm Gm Cm D Gm', c='Gm Gm Cm Gm Cm D/Am D D'.replace('D/Am', 'G/Cm'), i='Gm D Gm D',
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
  A : bassoon-1 / mp k / dyn=.6'''.replace('>brake>', '>kstac>'), end='harpsi', roll=.03)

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
