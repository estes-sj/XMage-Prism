"""The library: piano, viola, clarinet, soft mallets, pages; thinking music that has read a good deal."""
from studio import piece

piece('library-4', 'The Cat on the Atlas', 'asleep on the southern oceans, one paw in Patagonia',
  speed=.25, size=8, beat=2, key='Bb major', lilt=(0, .18), hall=(1.2, .95), orn=.2,
  A='f4:2 bb4 d5 f5:3 d5 | eb5:2 c5 a4 g4:4 | g4:2 bb4 eb5 g5:3 f5 | d5:6 -:2 | f5:2 d5 bb4 a4:3 bb4 | c5:2 eb5 g5 f5:2 d5:2 | c5:2 d5 c5 a4:2 f4:2 | bb4:6 -:2',
  B='g5:4 f5:2 d5:2 | eb5:3 d5 bb4:4 | c5:4 eb5:2 g5:2 | f5:6 -:2 | g5:3 bb5 a5:2 g5:2 | f5:3 d5 bb4:4 | e5:2 g5:2 c5:2 bb4:2 | a4:4 c5:4',
  a='Bb F/Eb Eb Bb Bb/F F F Bb', b='Gm Eb Cm Bb/F Gm Bb C F', i='Bb Gm Cm F',
  pn='hand piano | 0b 2s 3s.5 4f 6s 7s.4', w='arp vibes 58-79 r2.5 | 1:1 3:2 6:3 | 2:2 5:1 7:3', pz='arp vpizz 62-81 r1 | 2:2 5:3 | 3:1 6:2 7:3', gs='arp gstac 40-57 r1 | 0:0 3:1 4:2 | 0:0 4:1 7:2',
  k='kit shake 0:.4 1:.2 2:.6 3:.3 4:.4 5:.2 6:.6 7:.3 ; tap 2:.3 6:.4', k2='kit shake 0:.4 1:.2 2:.6 3:.3 4:.4 5:.2 6:.6 7:.3 ; frame 0:.7 3:.4 ; tap 2:.5 6:.6 ; block 7:.2',
  form='''
  i : - / pn / dyn=.6
  A : clarinet / pn k / walk
  A : clarinet+pluck / pn w k / walk
  B : ~viola / pn w k2 / walk pad=soft
  A : pluck>gstac>vibes>kstac / k / walk orn=0
  B : ~violins / pn w pz k2 / walk pad=low ans=cello:48-60
  A : tin / pn gs k2 / walk pad=soft 2nd=clarinet
  A : clarinet+violins / pn w pz k2 / walk pad=low
  i : - / pn w k / walk dyn=.55''', end='vibes', roll=.05)

piece('library-5', 'Letters Never Sent', 'tied with a ribbon, in order; the last one is only a date',
  speed=.41, size=6, beat=2, key='Db major', hall=(1.9, .95), sway=.1, orn=0., slow=1.5,
  A='ab4:4 f4:2 | bb4:3 ab4 f4:2 | gb4:4 bb4:2 | ab4:6 | db5:4 c5:2 | bb4:3 ab4 gb4:2 | f4:2 ab4:2 eb4:2 | db4:6',
  B='f5:4 eb5:2 | db5:3 c5 ab4:2 | bb4:4 db5:2 | c5:6 | gb5:4 f5:2 | eb5:3 db5 bb4:2 | ab4:2 c5:2 eb5:2 | db5:4 c5:2',
  a='Db Bbm Gb Ab/Db Bbm Gb Db/Db/Ab Db', b='Db Db Gb Ab Gb Ebm Ab Bbm/Bbm/Ab', i='Db Gb Ebm Ab',
  p1='arp piano 37-72 r5 | 0:0 1:2 2:3 3:4 4:3 | 0:0 1:2 3:4 5:3', p2='arp piano 37-84 r5 | 0:0 1:2 2:4 3:5 4:6 5:5', hp='arp concert 49-84 r5 | 0:1 3:4 | 2:3 4:5', gl='arp bowed 64-82 r6 | 0:1 | -',
  form='''
  i : - / p1 / dyn=.55
  A : ~piano+0 / p1 / dyn=.7
  A : ~cello-1 / p1 / pad=high
  B : ~viola / p2 hp / bass pad=soft ans=clarinet:56-68
  A : ~clarinet / p1 gl / pad=trem dyn=.8
  B : ~violins+cello-1 / p2 hp / bass pad=wide ans=horn:51-63 swell
  A : ~fiddle / p2 / pad=soft bass dyn=.85
  i : ~- / p1 / dyn=.5'''.replace('i : ~-', 'i : -').replace('piano+0', 'piano'), end='piano', roll=.16)

piece('library-6', 'The Shelf That Rearranges Itself', 'only when you blink; there is a system and it is not yours',
  speed=.214, size=7, beat=2, key='E dorian', hall=(1.4, 1.), sway=.02, orn=.1,
  A='b4 e5 g5 f#5 e5 d5 b4 | c#5:2 a4:2 e5:3 | b4 e5 g5 a5 g5 f#5 e5 | f#5:2 d5:2 a4:3 | g4 b4 d5 e5 d5 b4 g4 | a4:2 c#5:2 e5:3 | d5 e5 f#5 d5 b4 c#5 d5 | e5:4 -:3',
  B='b5:4 g5:3 | e5:4 b4:3 | c#5:4 e5:3 | a4:7 | b4:4 d5:3 | g5:4 e5:3 | f#5:2 e5:2 d5:3 | b4:7',
  a='Em A Em D G A Bm Em', b='Em Em A A G Em D Em/Bm', i='Em A Em D',
  m1='arp marimba 52-76 r1.5 | 0:0 1:2 2:3 3:1 4:4 5:3 6:2 | 0:0 1:3 2:2 4:1 5:4 6:3', m2='arp vibes 64-86 r2 | 1:1 4:3 | 2:2 5:1 | 0:3 3:2 6:1', pn='arp piano 40-59 r2 | 0:0 4:1 | 0:0 2:1 4:2', vs='arp vspic 62-79 r1 | 0:1 2:2 4:1 5:3 | 1:2 3:1 6:3', sl='arp apizz 52-69 r1.5 | 2:1 4:2 6:3 | 0:1 4:3',
  k='kit block 0:.4 4:.3 ; shake 2:.4 6:.5', k2='kit cajon 0:.8 4:.5 ; slap 2:.4 6:.5 ; block 1:.3 5:.35 ; shake 0:.5 2:.4 4:.5 6:.5',
  form='''
  i : - / m1 / dyn=.6
  i : - / m1 pn k / dyn=.75
  A : clarinet / m1 pn k / 
  A : kstac+flute / m1 m2 pn k2 / bass
  B : ~violins / m1 vs k2 / bass=bass:0,4 pad=soft ans=cello:47-59
  A : pluck>marimba>fstac>piano / pn sl k / orn=0
  B : ~cello / m2 sl / pad=glass dyn=.8 with=B@~warm swell
  A : oboe+clarinet-1 / m1 vs sl k2 / bass=bass:0,4 pad=soft
  B : ~violins+warm / m1 m2 vs sl k2 / bass=bass:0,4 pad=low ans=horn:52-64
  A : violins+clarinet / m1 m2 pn vs k2 / bass=bass:0,4 pad=low 2nd=viola
  i : - / m1 k / dyn=.6
  i : - / m2 / dyn=.5''', end='marimba', roll=.05)

piece('library-7', 'Dust in the Four O’Clock Light', 'one beam, one hour, every speck a planet for as long as it lasts',
  speed=.34, size=9, beat=3, key='F lydian', cut=3, hall=(2.2, 1.), sway=.07, orn=.05, stage=dict(warm=(.3, 1.05, .5)),
  A='c5:3 e5:3 a5:3 | g5:6 e5:3 | d5:3 b4:3 g4:3 | a4:9 | c5:3 f5:3 e5:3 | d5:6 a4:3 | b4:3 d5:3 g5:3 | e5:9',
  B='a5:6 g5:3 | e5:3 d5:3 c5:3 | f5:6 e5:3 | d5:9 | b4:6 d5:3 | g5:3 e5:3 b4:3 | c5:3 a4:3 g4:3 | a4:9',
  a='F Em/Em/Am G F F Dm G C', b='F/F/C C/G/C F/F/C Dm G Em F/F/C Dm', i='F G F Em',
  li='arp concert 53-93 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 | 0:0 2:2 3:4 5:5 6:7 8:6', pn='arp piano 41-77 r5 | 0:0 3:2 4:3 6:4 | 0:0 2:3 5:4 6:2', vb='arp vibes 65-88 r5 | 3:1 6:2 | 5:3 | 0:2 7:1 | -', gk='arp glock 84-101 r4 | - | 8:1 | - | 4:2',
  form='''
  i : - / li / dyn=.55 wind
  A : ~warm / li pn / 
  A : ~clarinet+warm / li pn vb / pad=soft bass
  B : ~violins / pn vb gk / pad=low bass ans=viola:55-67
  A : ~cello-1 / vb li / pad=glass dyn=.8
  B : ~violins+oboe / li pn gk / pad=wide bass ans=horn:53-65 swell
  A : ~piano / pn vb / pad=high dyn=.75
  i : - / li gk / dyn=.5''', end='concert', roll=.14)

piece('library-8', 'A Footnote Runs Away', 'down the margin, over the page, out under the door, pursued by an editor',
  speed=.158, size=6, beat=3, key='G major', lilt=(0, .05, .02), hall=(1.1, 1.05), orn=.3, tail=5,
  A='d5 g5 b5 a5 g5 d5 | e5 g5 c6 b5 g5 e5 | d5 f#5 a5 c6 a5 f#5 | g5:2 d5 b4:3 | e5 a5 c6 b5 a5 e5 | d5 g5 b5 g5 d5 b4 | c5 e5 a5 g5 f#5 a4 | g4:3 -:3',
  B='b5:2 b5 a5 g5 f#5 | e5:2 g5 b4:3 | c6:2 c6 b5 a5 g5 | f#5:2 a5 d5:3 | e5:2 e5 f#5 g5 a5 | b5:2 g5 e5:3 | a5 g5 e5 c#5 e5 a5 | d5:3 -:3',
  C='g4:6 | b4:6 | a4:6 | f#4:6 | e4:6 | g4:6 | a4:6 | d5:6',
  a='G C D G Am G Am/D G', b='Em Em C D C Em A D', c='G Em Am D C Em A D', i='G D G D',
  pn='arp piano 43-67 r1 | 0:0 2:2 3:1 5:3', gs='arp gstac 41-60 r1 | 0:0 3:1 | 0:0 3:2 5:1', vp='arp vpizz 62-81 r1 | 2:2 5:3 | 1:1 2:2 5:2', cs='arp cspic 43-62 r1 | 0:0 1:1 2:2 3:1 4:2 5:1', st='stab kstac:57-69 ostac:65-77 | 3:.7 | 0:.6 3:.8', hp='arp harp 50-86 r3 | 0:0 1:2 2:3 3:4 4:5 5:6',
  k='kit block 0:.5 3:.4 ; shake 2:.4 3:.6 5:.4', k2='kit frame 0:.9 3:.6 ; tap 2:.5 5:.6 ; tamb 3:.5 5:.3 ; block 0:.3',
  form='''
  i : - / pn / dyn=.65
  A : fstac / pn k / orn=0
  A : flute+kstac-1 / pn gs k / bass=bass:0,3
  B : clarinet / pn gs vp k / bass=bass:0,3
  A : fiddle / pn cs vp k2 / bass=bass:0,3 pad=soft
  B : oboe>gstac-1 / pn st k2 / walk
  C : ~horn / hp / pad=high dyn=.7
  C : ~cello / hp vp k / pad=high with=C@~low_rec dyn=.8 swell
  A : pluck>glock>kstac>fstac / gs k / orn=0
  B : violins / pn cs st k2 / bass=bass:0,3 pad=low ans=clarinet:55-67
  A+2 : flute+oboe / pn gs vp st k2 / bass=bass:0,3 pad=soft
  B+2 : violins+flute / pn cs vp st k2 / bass=bass:0,3 pad=low 2nd=clarinet
  C : ~cello / hp vp / pad=trem dyn=.7
  A+2 : fiddle>flute>oboe>violins / pn cs k2 / bass=bass:0,3 pad=soft
  A+2 : violins+flute+oboe / pn cs gs vp st k2 / bass=bass:0,3 pad=low ans=horn:52-64
  A : fstac / pn k / orn=0 dyn=.65''', end='piano', roll=.03)

piece('library-9', 'The Night Librarian', 'slippers, lamp, a list of the overdue; knows who took it and when they will be sorry',
  speed=.29, size=8, beat=2, key='C minor', lilt=(0, .15), hall=(1.6, .85), sway=.03, orn=.15, air=1.,
  A='g4:3 bb4 c5:4 | eb5:2 d5 c5 g4:4 | ab4:3 c5 eb5:3 d5 | c5:6 -:2 | f5:3 eb5 c5:4 | eb5:2 d5 c5 g4:4 | ab4:2 g4 f4 d4:2 f4:2 | eb4:6 -:2',
  B='c5:4 d5:2 eb5:2 | f5:3 g5 f5 eb5 d5:2 | d5:4 eb5:2 f5:2 | g5:6 -:2 | ab5:3 g5 f5:2 eb5:2 | d5:3 eb5 d5:2 bb4:2 | c5:2 bb4 ab4 f#4:2 ab4:2 | g4:6 -:2',
  a='Cm Cm Ab Cm Fm Cm Fm/Bb Eb', b='Cm Fm Bb Eb Fm Gm Ab G', i='Cm Ab Fm G',
  pn='arp piano 48-72 r2 | 1:2 3:3 5:2 | 2:3 5:1 7:3', w='arp vibes 60-80 r3 | 2:2 | 5:3 7:2 | - | 1:1', gl='arp pluck 55-75 r1.5 | 3:1 6:2 | 7:3', bsn='arp gstac 40-55 r1 | - | 6:1 7:2',
  k='kit shake 0:.5 2:.3 3:.3 4:.5 6:.3 7:.4 ; cajon 0:.6 5:.35 ; tap 2:.35 6:.45', k2='kit shake 0:.5 2:.4 3:.3 4:.5 6:.4 7:.4 ; cajon 0:.8 3:.3 5:.5 ; slap 2:.35 6:.5 ; triangle 4:.25',
  form='''
  i : - / k / walk dyn=.55
  i : - / pn k / walk dyn=.7
  A : ~clarinet / pn k / walk
  A : tin / pn w k / walk
  B : ~viola / pn w k2 / walk pad=soft
  A : pluck>gstac>mute-1>vibes / k / walk orn=0
  B : ~violins / pn w gl k2 / walk pad=soft ans=clarinet:55-67
  A : ~cello-1 / pn gl bsn k2 / walk pad=high
  A : clarinet+tin / pn w bsn k2 / walk pad=soft
  i : - / pn k / walk dyn=.55''', end='vibes', roll=.08)
