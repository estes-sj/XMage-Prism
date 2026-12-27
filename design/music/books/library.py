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
  A : ~piano / p1 / dyn=.7
  A : ~cello-1 / p1 / pad=high
  B : ~viola / p2 hp / bass pad=soft ans=clarinet:56-68
  A : ~clarinet / p1 gl / pad=trem dyn=.8
  B : ~violins+cello-1 / p2 hp / bass pad=wide ans=horn:51-63 swell
  A : ~fiddle / p2 / pad=soft bass dyn=.85
  i : ~- / p1 / dyn=.5''', end='piano', roll=.16)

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

piece('library-10', 'Canon for Two Ladders', 'they roll along the shelves after each other, and only meet at the letter Q',
  speed=.225, size=8, beat=2, key='D major', hall=(1.7, .95), sway=.03, orn=.1,
  A='d5:2 f#5 e5 d5:2 a4:2 | b4 c#5 d5 b4 a4:4 | g4:2 b4 a4 g4:2 d5:2 | c#5 d5 e5 c#5 a4:4 | f#5:2 a5 g5 f#5:2 d5:2 | e5 f#5 g5 e5 d5:4 | b4:2 d5:2 c#5:2 e5:2 | d5:6 -:2',
  F='-:8 | d4:2 f#4 e4 d4:2 a3:2 | b3 c#4 d4 b3 g3:4 | a3 b3 c#4 e4 a4:4 | d4:2 f#4 e4 d4:2 b3:2 | g3 a3 b3 g3 d4:4 | g3:2 b3:2 a3:2 a3:2 | d4 e4 f#4 a4 d4:4',
  B='a5:3 g5 f#5:2 e5:2 | f#5:3 e5 d5:4 | g5:3 f#5 e5:2 d5:2 | e5:3 f#5 c#5:4 | d5:3 e5 f#5:2 b5:2 | a5:3 f#5 d5:4 | e5:2 g5:2 f#5:2 c#5:2 | d5:6 -:2',
  a='D D G A D G/D G/A D', b='D D G A Bm D Em/A D', i='D G D A',
  hs='arp harpsi 50-78 r1.5 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', pz='arp pizz 38-57 r1 | 0:0 4:1 | 0:0 2:1 4:2 6:1', cl='arp vpizz 62-81 r1 | 2:1 6:3 | 2:2 5:1 6:2', gl='arp glock 79-98 r2 | - | - | 4:3 6:2 | -', hp='arp harp 47-81 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', mr='arp marimba 52-72 r1.5 | 0:0 2:1 3:2 5:1 6:3',
  k='kit block 0:.2 4:.15 ; tap 2:.2 6:.25', k2='kit frame 0:.55 4:.35 ; tap 2:.35 6:.4 7:.2 ; cabasa 0:.2 2:.25 4:.2 6:.3',
  form='''
  A : recorder / hs / dyn=.75
  A : recorder / hs pz k / with=F@bassoon
  A : oboe / hs pz k / with=F@cello bass
  B : ~violins / hp pz k2 / pad=soft bass
  A : pluck / cl k / with=F@gstac orn=0
  B : ~cello-1 / hp gl / pad=high dyn=.85 with=F@~clarinet
  A : clarinet / mr cl k2 / with=F@horn bass
  B : violins+flute / hs hp pz k2 / bass=bass:0,4 pad=low
  A+2 : violins / hs cl mr k2 / with=F@cello bass=bass:0,4 pad=soft
  A+2 : flute+oboe / hs cl pz gl k2 / with=F@horn bass=bass:0,4 pad=low
  A : recorder / hs / with=F@bassoon dyn=.65''', end='harpsi', roll=.05)

piece('library-11', 'Overdue by Two Centuries', 'the fine has grown its own wing',
  speed=.255, size=7, beat=2, key='G minor', hall=(1.9, .9), orn=.25, sway=.04,
  A='g4:2 bb4:2 d5:3 | c5:2 bb4:2 a4:3 | bb4:2 d5:2 g5:3 | f5 eb5 d5 c5 bb4:3 | eb5:2 d5:2 c5:3 | d5:2 bb4:2 g4:3 | a4 bb4 c5 a4 f#4:3 | g4:4 -:3',
  B='d5:2 d5 eb5 f5:3 | eb5:2 c5:2 g5:3 | f5:2 f5 g5 a5:3 | bb5:4 f5:3 | g5:2 eb5:2 c5:3 | d5:2 g5:2 bb4:3 | a4 c5 eb5 d5 c5 bb4 a4 | g4:4 d5:3',
  a='Gm F Gm Bb Cm Gm D Gm', b='Bb Cm F Bb Cm Gm D Gm', i='Gm Cm D Gm',
  pn='arp piano 43-69 r2.5 | 0:0 2:2 4:3 5:4 | 0:0 1:1 2:2 4:4 6:3', pz='arp apizz 52-69 r1 | 2:1 4:2 6:1 | 2:2 4:1 5:2', lo='arp pizz 35-54 r1.5 | 0:0 4:1', cel='arp vibes 62-86 r4 | - | 4:3 | - | 2:2 5:1', cs='arp cspic 42-59 r1 | 0:0 2:0 4:1 5:0 6:1', gt='hand gut | 0b 2s 4f 5s.5 6s.7',
  k='kit block 0:.2 4:.2 ; tap 2:.2', k2='kit frame 0:.7 4:.5 ; tap 2:.4 5:.25 6:.4 ; cabasa 1:.2 3:.2 5:.25', k3='kit cajon 0:.8 4:.6 ; slap 2:.45 6:.5 ; shake 0:.3 1:.2 2:.3 3:.2 4:.35 5:.25 6:.35 ; tamb 4:.35',
  form='''
  i : - / pn / dyn=.6
  A : viola / pn lo k / 
  A : clarinet-1+viola / pn pz lo k / bass
  B : oboe / gt pz k2 / bass=bass:0,4 pad=soft
  A : pluck / gt lo cel k2 / bass orn=.1
  B : ~violins / pn cs k2 / pad=low bass=bass:0,4
  A : ~horn / pn cel / pad=trem dyn=.75
  B : ~cello-1 / pn / pad=high dyn=.8 with=A@~warm
  A : fiddle / gt cs pz k3 / bass=bass:0,4 pad=soft
  B : violins+oboe / pn gt cs k3 / bass=bass:0,4 pad=low ans=horn:50-62
  A : violins+clarinet-1 / pn gt pz cs k3 / bass=bass:0,4 pad=low
  A : viola / pn lo / dyn=.6''', end='piano', roll=.07)

piece('library-12', 'The Index Is Alphabetical, the Books Are Not', 'they sit by friendship',
  speed=.19, size=6, beat=2, key='A major', lilt=(0, .06), hall=(1.4, 1.), orn=.2,
  A='a4 c#5 e5 a5 e5 c#5 | b4 d5 f#5 b5 f#5 d5 | c#5 e5 a5 c#6 a5 e5 | b5:2 g#5:2 e5:2 | d5 f#5 a5 d6 a5 f#5 | c#5 e5 a5 e5 c#5 a4 | b4 d5 f#5 e5 d5 b4 | a4:4 -:2',
  B='e5:4 f#5:2 | g#5:4 b5:2 | a5:4 f#5:2 | c#5:6 | d5:4 e5:2 | f#5:4 a5:2 | g#5:2 f#5:2 d5:2 | e5:6',
  C='c#5:2 c#5:2 f#5:2 | e5:2 d5:2 b4:2 | d5:2 d5:2 g#5:2 | f#5:2 e#5:2 c#5:2 | a5:2 a5:2 f#5:2 | g5:2 f#5:2 d5:2 | c#5:2 e#5:2 g#5:2 | f#5:6',
  a='A Bm A E D A Bm/Bm/E A', b='A E F#m F#m D D E E', c='F#m Bm E C# F#m D C# F#m', i='A D E A',
  bx='arp vpizz 57-76 r1 | 0:0 2:1 4:2 | 0:1 2:2 4:3', pl='arp gut 45-69 r2 | 0:0 1:2 2:3 3:4 4:3 5:2', lo='arp pizz 36-54 r1 | 0:0 | 0:1 4:0', kl='arp kalimba 60-81 r2 | 0:1 1:2 3:3 4:2 | 1:3 2:2 4:1 5:2', hp='arp harp 48-83 r3 | 0:0 1:1 2:2 3:3 4:4 5:5', gl='arp glock 80-100 r2 | 5:2 | - | 3:3 | -',
  k='kit tap 2:.3 4:.35 ; block 0:.2', k2='kit frame 0:.6 ; tap 2:.4 4:.45 5:.25 ; shake 0:.3 1:.2 2:.3 3:.25 4:.35 5:.25', k3='kit frame 0:.8 3:.3 ; tap 2:.45 4:.5 5:.3 ; tamb 2:.35 4:.45 ; shake 0:.3 1:.2 2:.35 3:.25 4:.4 5:.25',
  form='''
  A : glock / bx / dyn=.75 orn=0
  A : flute / bx lo k / 
  A : flute+pluck / pl lo k / bass
  B : ~cello-1 / hp bx k2 / pad=high bass
  A : clarinet / pl kl k2 / bass
  C : bassoon / bx lo k / dyn=.85
  C : viola+bassoon / pl bx k2 / pad=soft bass
  B : ~violins / hp kl k2 / pad=low bass=bass:0,4 swell
  A : fstac>kstac>pluck>xylo / lo k / orn=0
  C : ~horn / hp / pad=dark dyn=.8
  B : ~violins+oboe / hp pl kl k3 / pad=low bass=bass:0,4 ans=clarinet:54-66
  A : violins+flute / pl bx gl k3 / bass=bass:0,4 pad=soft
  A : glock+piccolo-1 / bx k / dyn=.7 orn=0''', end='harp', roll=.05)

piece('library-13', 'Whispering Is Also Weather', 'a front moves in from Poetry; light rain over Law',
  speed=.375, size=8, beat=2, key='E major', hall=(2.4, 1.), sway=.08, orn=0., air=1.,
  A='g#4:3 a4 b4:4 | e5:3 d#5 c#5:4 | a4:3 b4 c#5:2 f#4:2 | g#4:8 | c#5:3 d#5 e5:4 | b5:3 a5 g#5:4 | f#5:2 e5:2 c#5:2 a4:2 | b4:8',
  B='g#5:4 b5:4 | e5:3 f#5 c#5:4 | a4:2 c#5:2 e5:4 | d#5:8 | e5:4 g#5:4 | f#5:3 e5 b4:4 | c#5:2 a4:2 f#4:2 d#5:2 | e5:8',
  a='E C#m F#m E C#m E F#m B', b='E C#m A B C#m E F#m/B E', i='E A F#m B',
  rn='arp psaltery 64-88 r4 | 1:2 4:3 7:1 | 0:1 3:2 | 2:3 5:2 6:1 | 4:0', pn='arp piano 44-71 r5 | 0:0 2:2 3:3 6:4 | 0:0 1:1 3:3 5:4', vb='arp vibes 60-83 r6 | 0:1 | 4:2 | 2:3 | -', pz='arp vpizz 64-81 r1 | 3:1 | 6:2 | 1:3 5:1 | 2:2 7:1', lo='arp pizz 36-52 r3 | 0:0',
  k='kit cabasa 0:.12 3:.1 6:.12', k2='kit frame 0:.4 ; cabasa 0:.2 1:.12 2:.18 3:.12 4:.2 5:.12 6:.18 7:.12 ; triangle 4:.08',
  form='''
  i : - / rn pn / wind dyn=.5
  A : ~flute-1 / rn pn k / 
  A : ~clarinet+flute-1 / pn pz lo k / pad=soft
  B : ~violins / pn vb k2 / pad=low bass
  A : ~viola / rn vb pz / pad=glass dyn=.8
  B : ~horn+cello / pn rn k2 / pad=high bass ans=clarinet:56-68 swell
  A : ~violins+warm / pn vb pz lo k2 / pad=wide bass
  A : ~oboe / rn k / pad=soft dyn=.75
  i : - / rn vb / dyn=.45''', end='psaltery', roll=.16)

piece('library-14', 'The Bookworm’s Grand Tour', 'in at Agriculture, out at Zoology, with a long stop in Pudding',
  speed=.175, size=8, beat=2, key='C major', lilt=(0, .11), hall=(1.2, 1.), orn=.2,
  A='c5 e5 g5 e5 f5:2 d5:2 | e5 g5 c6 g5 a5:2 f5:2 | g5 f5 e5 d5 c5 d5 e5 f5 | g5:2 e5:2 d5:4 | c5 e5 g5 e5 f5:2 a5:2 | g5 e5 c5 e5 d5:2 b4:2 | a4 c5 f5 e5 d5 g4 b4 d5 | c5:2 e5:2 c5:4',
  B='a5:2 a5 g5 e5:2 c5:2 | f5:2 f5 e5 d5:4 | g5:2 g5 f5 d5:2 b4:2 | e5:2 e5 d5 c5:4 | a4 b4 c5 e5 a5:2 g5:2 | f5 e5 d5 f5 a5:4 | g5 f#5 g5 a5 b5 a5 g5 f5 | e5 d5 c5 b4 g4:4',
  a='C/G C/F C G C/F C/G F/G C', b='Am Dm G C Am Dm G C/G', i='C F G C',
  bs='arp gstac 40-57 r1 | 0:0 4:1 | 0:0 3:1 4:2 6:1', st='stab vpizz:62-74 apizz:54-66 | 2:.6 6:.7 | 2:.6 3:.4 6:.7', gt='hand lute | 0b 2s 3s.5 4f 6s 7s.5', mr='arp marimba 53-76 r1 | 0:0 1:2 3:1 4:3 6:2 7:4', wh='arp vspic 62-81 r1 | 0:0 1:1 2:2 3:3 4:2 5:3 6:1 7:2',
  k='kit block 0:.3 3:.2 6:.3 ; tap 2:.35 6:.4', k2='kit cajon 0:.8 4:.6 ; slap 2:.5 6:.55 ; block 1:.2 3:.25 5:.2 7:.25 ; shake 0:.35 2:.35 4:.35 6:.4', f='kit block 0:.4 1:.3 2:.4 3:.3 4:.5 5:.4 6:.6 7:.5 ; slap 4:.5 6:.6 7:.5',
  form='''
  i : - / bs k / dyn=.65
  A : clarinet / bs k / 
  A : clarinet+bassoon-1 / bs st k / fill=f
  B : fiddle / gt st k2 / bass=bass:0,4
  A : xylo-1+pluck / bs mr k2 / bass orn=0
  B : bassoon-1 / gt bs k2 / bass fill=f
  A : tuba-1>piccolo-1>gstac-1>glock / k / walk orn=0
  A : ~cello / mr / pad=high dyn=.8
  B : recorder+fiddle / gt mr st k2 / bass=bass:0,4 pad=soft
  A : trumpet-1 / gt bs st k2 / bass=bass:0,4 pad=soft fill=f
  B+2 : violins / gt wh st k2 / bass=bass:0,4 pad=low ans=clarinet:54-66
  A+2 : violins+recorder+bassoon-1 / gt wh mr st k2 / bass=bass:0,4 pad=low fill=f
  A+2 : clarinet / bs k / dyn=.75''', end='lute', roll=.02)

piece('library-15', 'The Globe Has a Country Too Many', 'it was not there on Tuesday, and it has a coastline and a postal service',
  speed=.22, size=9, beat=3, key='B dorian', cut=3, hall=(1.7, .95), orn=.15,
  A='f#4 b4 c#5 d5:2 b4 a4:3 | f#4 a4 b4 c#5:2 a4 f#4:3 | b4 d5 e5 f#5:2 e5 d5 c#5 b4 | c#5:6 -:3 | g#4 b4 d5 e5:2 d5 c#5:3 | b4 c#5 d5 a4:3 f#4:3 | e4 f#4 a4 b4:2 a4 f#4 e4 c#4 | b3:6 -:3',
  B='d5:3 f#5:3 e5:3 | c#5:3 e5:3 d5:3 | b4:3 d5:3 g#5:3 | f#5:9 | a5:3 f#5:3 d5:3 | e5:3 c#5:3 a4:3 | b4:3 d5:3 c#5:3 | b4:9',
  a='Bm/Bm/D A/A/F#m Bm F#m E Bm/D/D A/A/F#m Bm', b='Bm/D/D A/A/D E F#m D A E/Bm/F#m Bm', i='Bm A E Bm',
  pn='arp piano 47-74 r1.5 | 0:0 2:2 3:1 5:3 6:2 8:4 | 0:0 1:1 3:3 4:2 6:4 7:3', pz='arp pizz 40-57 r1 | 0:0 3:1 6:2', kb='arp vibes 59-81 r3 | - | 1:2 4:3 7:4', cl='arp harpsi 59-78 r1 | - | - | - | 3:1 4:2 5:3 6:4',
  k='kit block 0:.2 3:.15 6:.2 | block 0:.2 3:.15 6:.2 8:.15', k2='kit tap 0:.35 2:.15 3:.25 5:.15 6:.3 8:.2 ; shake 0:.25 1:.12 2:.12 3:.22 4:.12 5:.12 6:.25 7:.12 8:.15 ; frame 0:.45 6:.3',
  form='''
  i : - / pn / dyn=.6
  A : clarinet / pn k / 
  A : viola+clarinet-1 / pn pz k / 
  B : ~flute-1 / pn kb k2 / bass pad=soft
  A : pizz+1 / kb k / bass orn=0
  B : ~cello / pn kb / bass pad=high dyn=.85
  A : bassoon>vpizz>oboe>clarinet / pz k2 / orn=.05
  A+2 : violins+flute-1 / pn pz cl k2 / bass pad=soft
  B+2 : ~violins+cello / pn kb k2 / bass pad=low ans=horn:51-63
  A : clarinet / pn k / dyn=.65''', end='piano', roll=.06)

piece('library-16', 'Two Professors, One Armchair', 'they agree on everything except who was sitting there',
  speed=.2, size=8, beat=2, key='F major', lilt=(0, .3), hall=(1.2, .95), orn=.2,
  A='c4 f4 a4 c5 d5:2 c5:2 | -:8 | d4 g4 bb4 d5 e5:2 d5:2 | -:8 | f5 e5 d5 c5 bb4:2 a4:2 | -:8 | g4 a4 bb4 g4 e4:2 c4:2 | f4:4 -:4',
  R='-:8 | c5 b4 c5 a4 f4:4 | -:8 | d5 c#5 d5 bb4 g4:4 | -:8 | a4 c5 f5 c5 d5:4 | -:8 | -:4 a4 c5 f5:2',
  B='a4:3 bb4 c5:4 | d5:3 c5 bb4:4 | g4:3 a4 bb4:4 | c5:3 bb4 a4:4 | d5:3 e5 f5:4 | eb5:3 d5 c5:4 | b4:3 d5 g5:2 f5:2 | e5:6 -:2',
  a='F F Gm Gm Bb F C7 F', b='F Bb Gm F Bb Cm/F7 G7 C7', i='F Dm Gm C7',
  w='stab vpizz:60-72 pizz:48-60 | 2:.5 6:.5 | 2:.5 5:.4 6:.5', pn='hand piano | 0b 2s.7 4f 6s.7 | 0b 2s.7 4f 5s.4 6s.7', cl='arp vibes 57-77 r2 | - | 1:2 3:3 6:1 | - | 2:3 5:2', bs='arp bassoon 38-55 r1 | 0:0 2:1 4:2 6:1',
  k='kit tap 2:.25 3:.12 6:.28 7:.14', k2='kit sticks 0:.3 2:.35 3:.2 4:.3 6:.35 7:.2 ; frame 0:.4 4:.25 ; tap 2:.25 6:.3',
  form='''
  i : - / pn / dyn=.6
  A : clarinet / pn k / with=R@bassoon
  A : clarinet / pn w k / with=R@bassoon walk
  B : viola / pn k2 / bass=bass:0,4 pad=soft
  A : oboe / w k / with=R@tuba-1 walk
  B : flute / pn cl k2 / walk with=B@~cello-1
  A : fiddle / w cl k2 / with=R@pizz walk dyn=.85
  A : piano / k / with=R@clarinet-1 dyn=.8 bass
  B+2 : violins+clarinet / pn cl k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A+2 : violins / pn w k2 / with=R@horn-1 walk
  A : clarinet / pn k / with=R@bassoon dyn=.7''', end='piano', roll=.03)

piece('library-17', 'Rain Reads Over Your Shoulder', 'it skips the descriptions and cries at the end',
  speed=.24, size=8, beat=2, key='A minor', hall=(2.2, .95), sway=.07, orn=0., slow=1.5, air=1.,
  A='e5:4 c5:4 | b4:3 c5 a4:4 | f4:4 a4:2 c5:2 | b4:8 | d5:4 b4:4 | a4:3 b4 c5:4 | e4:4 g#4:2 b4:2 | a4:8',
  B='a5:4 g5:4 | f5:3 e5 c5:4 | d5:4 f5:4 | e5:8 | f5:4 e5:4 | d5:3 c5 a4:4 | b4:4 d5:2 c5:2 | b4:8',
  a='Am Am F E G Am E Am', b='Am F Dm C F Dm E E', i='Am F Dm E',
  rn='arp piano 57-84 r2 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1 | 0:1 1:3 2:2 3:4 4:3 5:5 6:4 7:2', pd='arp piano 33-52 r5 | 0:0 4:1', hp='arp harp 45-76 r5 | 0:0 2:2 4:3 6:4', gl='arp glock 84-100 r4 | - | 5:2 | - | 3:1', vb='arp vibes 57-79 r5 | 0:1 4:2',
  k='kit shack 0:.13 4:.1 | -', k2='kit mallet 0:.25 ; shack 0:.15 2:.1 4:.13 6:.1',
  form='''
  i : - / rn pd / dyn=.6
  A : ~cello / rn pd / 
  A : ~cello+clarinet-1 / rn pd gl k / bass
  B : ~viola / rn hp k / bass pad=high
  A : ~oboe-1 / rn vb / pad=soft bass dyn=.85
  B : ~violins / rn hp pd k2 / pad=low bass ans=clarinet:55-67
  A : ~flute-1+viola-1 / rn vb gl k2 / pad=low bass
  A : ~cello / rn pd / dyn=.7
  i : - / rn / dyn=.45''', end='piano', roll=.2)

piece('library-18', 'The Dictionary Goes Dancing', 'aardvark, ballroom, cha-cha, dawn',
  speed=.175, size=8, beat=2, key='D minor', lilt=(0, .06), hall=(1.3, 1.), orn=.2,
  A='a4:2 d5 e5 f5:2 e5 d5 | c#5:2 e5 f5 e5:4 | a4:2 c#5 d5 e5:2 d5 c#5 | d5:2 f5 e5 d5:4 | d5:2 f5 g5 a5:2 g5 f5 | bb5 a5 g5 f5 g5:4 | e5 f5 g5 e5 c#5 e5 a4 c#5 | d5:4 a4:2 d5:2',
  B='f5:2 -:1 f5 a5 g5 f5:2 | e5:2 -:1 e5 g5 f5 e5:2 | d5:2 -:1 d5 f5 e5 d5:2 | c5 d5 e5 f5 g5:4 | bb5:2 -:1 bb5 a5 g5 f5:2 | a5:2 -:1 a5 g5 f5 e5:2 | g5 f5 e5 d5 c#5:2 e5:2 | d5:6 -:2',
  a='Dm A A Dm Dm Bb/Gm A Dm', b='Dm C Bb C Gm Dm/Am A Dm', i='Dm Bb Gm A',
  pn='riff piano d3 -:2 a3 d4 -:1 a3:2 | c#3 -:2 a3 e4 -:1 a3:2', gu='hand gut | 0b 3s 4s.4 6s | 0b 2s.4 3s 6s 7s.4', mb='arp marimba 53-74 r1 | 1:1 3:2 4:3 6:2 | 0:1 3:3 5:2 6:4', cl='arp clarinet 57-73 r1 | - | 2:1 3:2 5:3 6:2',
  k='kit conga 0:.4 3:.35 6:.45 7:.25 ; block 0:.25 3:.25 6:.25', k2='kit tumba 0:.55 3:.35 6:.5 ; quinto 2:.35 4:.25 7:.4 ; shake 0:.3 1:.15 2:.25 3:.2 4:.3 5:.15 6:.25 7:.2 ; block 0:.3 3:.3 6:.3', f='kit quinto 0:.45 1:.45 3:.6 4:.5 6:.7 7:.7 ; block 0:.35 3:.35 6:.4',
  form='''
  i : - / gu k / dyn=.65
  A : clarinet / gu k / bass=bass:0,3,6
  A : flute+clarinet-1 / gu mb k / bass=bass:0,3,6 fill=f
  B : trumpet-1 / gu k2 / bass=bass:0,3,6
  A : pizz+viola / mb k / bass=bass:0,3,6 orn=0
  B : violins / gu mb k2 / bass=bass:0,3,6 pad=soft
  A : piano / gu k2 / bass=bass:0,3,6 dyn=.85 orn=.05
  A : bassoon-1>oboe>xylo>tuba-2 / k mb / orn=0 fill=f
  B+3 : violins+flute / gu mb k2 / bass=bass:0,3,6 pad=low
  A+3 : violins+clarinet / gu mb cl k2 / bass=bass:0,3,6 pad=low ans=horn:52-64
  A+3 : flute+clarinet-1 / gu k2 / bass=bass:0,3,6 dyn=.8''', end='piano', roll=.03)

piece('library-19', 'Bookmarks of the Drowned Poet', 'pressed flowers, a ticket, half a sentence he was sure he would remember',
  speed=.33, size=9, beat=3, key='F minor', cut=3, hall=(2.3, .95), sway=.07, orn=0., slow=1.5, air=1.,
  A='c5:6 ab4:3 | bb4:3 ab4:3 g4:3 | f4:6 ab4:3 | c5:9 | db5:6 c5:3 | bb4:3 ab4:3 f4:3 | g4:3 bb4:3 e4:3 | f4:9',
  B='f5:6 eb5:3 | db5:3 c5:3 ab4:3 | eb5:6 db5:3 | c5:9 | ab4:3 c5:3 f5:3 | eb5:3 db5:3 bb4:3 | g4:3 c5:3 bb4:3 | c5:9',
  a='Fm Eb/Fm/Eb Fm Fm Bbm Bbm/Fm/Fm C Fm', b='Fm Bbm/Fm/Fm Ab Ab Fm Bbm/Bbm/Bbm C C', i='Fm Db Bbm C',
  pn='arp piano 41-72 r4 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 | 0:0 2:2 3:3 5:4 6:3', hp='arp harp 41-77 r5 | 0:0 3:2 6:4 | 0:0 2:2 4:3 7:5', vb='arp vibes 60-82 r5 | 3:1 6:3 | - | 2:2 | -',
  k='kit triangle 6:.06 | -', k2='kit mallet 0:.25 ; shake 3:.09 6:.1',
  form='''
  i : - / pn / dyn=.55
  A : ~viola / pn / 
  A : ~oboe-1 / pn vb k / bass
  B : ~cello / hp vb k / bass pad=high
  A : ~clarinet / pn / bass pad=soft with=B@~cello-1
  B : ~violins / hp pn k2 / bass pad=low ans=bassoon:48-60
  A : ~viola / pn / dyn=.6''', end='piano', roll=.18)

piece('library-20', 'The Mouse Who Read Footnotes First', 'and so knew how everything ended, and why, and who disagreed',
  speed=.185, size=8, beat=2, key='G major', lilt=(0, .13), hall=(1.3, 1.), orn=.15,
  A='b4 d5 g5 f#5 e5 d5 b4:2 | c5 e5 a5 g5 f#5:4 | b4 d5 g5 b5 a5 g5 e5:2 | f#5 e5 c#5 e5 d5:4 | c5 e5 g5 e5 c5:2 e5:2 | b4 d5 g5 d5 b4:4 | a4 c5 b4 d5 c5 e5 f#5 a5 | g5:4 -:4',
  B='e5:2 g5:2 b5:2 g5:2 | a5 g5 f#5 e5 d#5:4 | e5:2 g5:2 c6:2 a5:2 | b5 a5 g5 a5 b5:4 | c6:2 b5 a5 g5:2 e5:2 | b5:2 a5 g5 d5:4 | a5 g5 e5 c#5 a4 c#5 e5 g5 | f#5:4 d5:4',
  a='G Am/D G A/D C G Am/D G', b='Em B Am/C Em C G A7 D', i='G Em C D',
  pn='arp piano 43-62 r1 | 0:0 2:1 4:2 6:1 | 0:0 2:1 3:2 4:0 6:2', pz='arp vpizz 60-79 r1 | 1:1 3:2 5:3 7:1 | - | 1:2 3:3 5:1 7:2 | -', bn='arp bassoon 38-55 r1 | 0:0 4:1', vb='arp vibes 59-79 r2 | 2:1 6:2 | 2:3 5:2',
  k='kit block 0:.15 3:.12 6:.15 ; tap 2:.12 4:.15', k2='kit tap 0:.28 2:.25 4:.28 6:.3 7:.14 ; shake 0:.2 1:.1 2:.18 3:.1 4:.2 5:.1 6:.2 7:.12 ; frame 0:.45 4:.35 ; block 3:.13',
  form='''
  i : - / pn k / dyn=.6
  A : piccolo-1 / pn k / 
  A : clarinet+pizz / pn bn k / 
  B : ~flute-1 / pn vb k2 / bass=bass:0,4 pad=soft
  A : xylo / bn k / orn=0
  B : ~viola / vb pz k2 / bass=bass:0,4
  A : bassoon>recorder>tuba-1>vpizz / k pn / orn=.05
  A+2 : fiddle+flute-1 / pn pz k2 / bass=bass:0,4 pad=soft
  B+2 : ~violins+clarinet / pn vb k2 / walk pad=low ans=horn:52-64
  A+2 : piccolo-1+clarinet / pn pz bn k2 / bass=bass:0,4
  A : piano / k / dyn=.75''', end='piano', roll=.03)

piece('library-21', 'Chess Against the Stairwell', 'its openings are weak but it has all the time in the world',
  speed=.255, size=8, beat=2, key='C minor', hall=(1.9, .9), sway=.03, orn=.05,
  A='c4:2 g4:2 eb4:2 f4:2 | d4:4 g3:4 | c4:2 g4:2 ab4:2 bb4:2 | g4:8 | c5:2 bb4:2 ab4:2 f4:2 | g4:2 eb4:2 c4:4 | f4:2 d4:2 b3:2 d4:2 | c4:8',
  B='eb5:4 d5:2 c5:2 | bb4:2 c5:2 d5:4 | c5:4 bb4:2 ab4:2 | g4:8 | ab4:2 c5:2 eb5:4 | d5:2 bb4:2 g4:4 | ab4:2 f4:2 d4:2 b4:2 | c5:8',
  F='-:8 | -:8 | c5:2 eb5:2 c5:2 d5:2 | b4:4 d5:4 | f4:2 ab4:2 c5:2 ab4:2 | eb5:4 c5:4 | ab4:2 b4:2 g4:2 b4:2 | g4:8',
  a='Cm G Cm/Ab G Fm Cm Fm/G Cm', b='Cm Bb Ab G Ab Gm/Eb Fm/G Cm', i='Cm Ab Fm G',
  tk='arp piano 36-55 r1 | 0:0 2:1 4:2 6:1', pz='arp apizz 50-67 r1 | 2:1 6:2 | 0:1 4:2', hs='arp harpsi 60-82 r1.5 | 1:1 3:2 5:3 | 1:2 3:3 7:1', vb='arp vibes 55-77 r4 | 0:1 4:3 | 0:2',
  k='kit block 0:.16 4:.13', k2='kit sticks 0:.2 2:.15 4:.2 6:.18 7:.1 ; frame 0:.4 4:.3 ; block 0:.13 4:.13',
  form='''
  i : - / tk k / dyn=.55
  A : bassoon / tk k / 
  A : clarinet-1 / tk k / with=F@viola
  B : ~cello-1 / vb pz k2 / pad=high bass
  A : piano / k pz / with=F@~flute-1 bass
  B : ~oboe / tk hs k2 / bass pad=soft
  A : horn-1 / tk vb k2 / with=F@clarinet
  B : ~violins / hs vb tk k2 / bass pad=low ans=bassoon:47-59
  A+12 : violins / tk pz hs k2 / with=F@cello bass pad=low
  A : bassoon / tk k / dyn=.6''', end='piano', roll=.1)

piece('library-22', 'The Inkwell Is Deeper Than It Looks', 'a pen went in on Monday; bubbles came up on Thursday',
  speed=.27, size=8, beat=2, key='F# minor', hall=(2., .95), sway=.05, orn=.1, slow=1.3,
  A='c#5:2 a4:2 f#4:2 a4 b4 | c#5:3 d5 b4:4 | a4:2 f#4:2 d4:2 f#4 g#4 | a4:3 b4 g#4:4 | c#5:2 e5:2 a5:2 g#5 f#5 | e5:3 d5 c#5:4 | b4:2 d5:2 c#5:2 b4 g#4 | f#4:6 -:2',
  B='a4:2 d5:2 f#5:2 e5 d5 | c#5:3 b4 a4:4 | b4:2 e5:2 g#5:2 f#5 e5 | c#5:6 a4:2 | d5:2 f#5:2 b5:2 a5 g#5 | a5:3 g#5 f#5:4 | d5:2 c#5:2 b4:2 e#5:2 | f#5:6 -:2',
  a='F#m Bm D E A A Bm/C# F#m', b='D A E A Bm F#m Bm/C# F#m', i='F#m D Bm C#',
  pi='arp piano 42-73 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1 | 0:0 2:2 3:3 4:4 6:2', hp='arp harp 42-73 r4 | 0:0 2:2 4:3 6:4 | 0:0 3:2 4:3', vb='arp vibes 57-78 r3 | - | 5:2 6:3 | - | 2:3 6:1', pz='arp vpizz 61-78 r1 | 3:1 7:2 | 1:2 5:1',
  k='kit block 0:.08 5:.06 | -', k2='kit frame 0:.3 4:.2 ; block 2:.08 6:.1 ; shake 0:.08 2:.06 4:.09 6:.07',
  form='''
  i : - / pi / dyn=.6
  A : clarinet / pi k / 
  A : ~viola / pi pz k / bass
  B : ~oboe / hp vb k / bass pad=soft
  A : ~cello / pi k / bass pad=glass
  B : ~flute-1+clarinet / pi hp k2 / bass
  A : vibes>bassoon>pizz>clarinet / pi k / orn=0
  B : ~violins / hp pi vb k2 / bass pad=low ans=horn:50-62
  A : ~violins+oboe / pi hp pz k2 / bass pad=low
  A : clarinet / pi / dyn=.7''', end='piano', roll=.12)

piece('library-23', 'Return Desk, After the Ball', 'one glove, two masks, and a novel with champagne in it',
  speed=.215, size=6, beat=2, key='Eb major', lilt=(0, .06), hall=(1.7, 1.), orn=.25,
  A='g4 ab4 bb4:2 eb5:2 | d5 c5 bb4:4 | ab4 bb4 c5:2 f5:2 | eb5 d5 bb4:4 | g5 f5 eb5:2 c5:2 | d5 eb5 f5:4 | d5 c5 bb4:2 ab4:2 | g4:6',
  B='c5 d5 eb5:2 g5:2 | f5 eb5 d5:4 | bb4 c5 d5:2 f5:2 | eb5 d5 c5:4 | ab4 c5 eb5:2 ab5:2 | g5 f5 eb5:4 | d5 eb5 f5:2 d5:2 | eb5:6',
  a='Eb Bb Ab Eb Cm Bb Bb Eb', b='Cm Bb Bb Cm Ab Eb Bb Eb', i='Eb Cm Ab Bb',
  wz='arp gut 51-72 r1.5 | 2:1 4:2 | 2:2 4:1', bs='arp pizz 34-51 r1 | 0:0', pi='arp piano 51-77 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 | 0:0 2:2 3:3 5:1', gk='arp glock 82-97 r2 | - | 2:1 3:2 4:3 | - | 4:2', cl='arp clarinet 55-72 r2 | 0:0 3:1 | 0:1 3:2',
  k='kit tap 2:.13 4:.14', k2='kit frame 0:.4 ; tamb 2:.17 4:.18 ; tap 2:.14 4:.16 5:.09',
  form='''
  i : - / bs wz k / dyn=.6
  A : ~violins / bs wz k / dyn=.85
  A : oboe / bs wz pi k / 
  B : ~cello / pi k / bass=bass:0 pad=soft
  A : flute / bs wz gk k2 / 
  B : ~horn-1 / bs pi k2 / pad=high
  A : pluck>recorder>glock-1>bassoon / bs wz k / orn=.1
  B : ~clarinet+viola / pi wz k / bass=bass:0
  A+2 : ~violins / bs wz pi k2 / pad=soft
  B+2 : ~violins+horn-1 / bs pi cl k2 / pad=low
  A+2 : violins+flute / bs wz pi gk k2 / pad=low
  B+2 : ~violins+oboe / bs pi k2 / pad=wide
  A : oboe / bs wz k / dyn=.7''', end='piano', roll=.08)

piece('library-24', 'An Index of Sighs', 'see also: Autumn; Letters; Stairs, Footsteps on',
  speed=.36, size=8, beat=2, key='B minor', hall=(2.5, .9), sway=.09, orn=.1, slow=1.6, air=1.1,
  A='f#5:4 e5:2 d5:2 | c#5:3 d5 b4:4 | g4:4 b4:2 d5:2 | c#5:8 | e5:4 g5:2 f#5:2 | d5:3 e5 b4:4 | g4:2 b4:2 a4:2 c#5:2 | b4:8',
  B='d5:3 e5 f#5:4 | a5:3 g5 f#5:4 | e5:3 d5 b4:4 | c#5:8 | d5:3 f#5 b5:4 | a5:2 g5:2 e5:4 | f#5:2 d5:2 c#5:2 a#4:2 | b4:8',
  a='Bm Bm G A Em Bm Em/F# Bm', b='Bm D Em F# Bm Em F# Bm', i='Bm G Em F#',
  pi='arp piano 47-76 r5 | 0:0 1:1 2:2 3:3 4:4 6:3 | 0:0 2:2 3:3 4:4 7:2', hp='arp harp 42-73 r5 | 0:0 2:1 4:3 | 0:0 3:2 5:4', vl='arp cello 42-57 r6 | 0:0 | 0:1 4:0', gl='arp glass 73-86 r8 | - | - | 2:1 | -',
  k2='kit shack 0:.07 4:.05 ; mallet 0:.2',
  form='''
  i : - / pi / dyn=.5
  A : ~cello / pi / 
  A : ~clarinet / pi hp / 
  B : ~viola / pi vl / bass pad=soft
  A : ~oboe / hp gl / bass pad=glass
  B : ~violins / pi hp k2 / bass pad=low
  A : ~flute-1+cello / pi gl / bass
  A : ~cello / pi / dyn=.6''', end='piano', roll=.18)

piece('library-25', 'Everything Filed under Q', 'quills, quarrels, quinces, quiet; mostly quiet',
  speed=.188, size=7, beat=2, key='C dorian', hall=(1.4, 1.), orn=.2,
  A='g4:2 c5 d5 eb5:2 d5 | c5:2 bb4 g4 bb4:3 | f4:2 a4 c5 f5:2 eb5 | d5:4 g4:3 | g5:2 f5 eb5 d5:2 eb5 | f5:2 d5 bb4 c5:3 | eb5 d5 c5 a4 bb4:2 d5 | c5:4 -:3',
  B='eb5:4 g5:3 | f5:4 d5:3 | c5:4 a5:3 | g5:4 d5:3 | eb5:4 bb5:3 | a5:4 f5:3 | d5:2 f5:2 bb4:3 | g4:7',
  a='Cm Cm/Bb F Gm Cm Bb F/Gm Cm', b='Cm Bb F Gm Eb F Bb Gm', i='Cm Bb F Gm',
  ha='arp harpsi 48-72 r1.5 | 0:0 1:1 2:2 4:3 5:2 | 0:0 2:2 3:1 4:3 6:2', gt='arp gut 43-65 r2 | 0:0 2:1 4:2 6:1', pz='arp vpizz 60-79 r1 | 2:1 5:2 | 1:1 2:2 6:3', bn='arp bassoon 41-58 r1 | 0:0 4:1 | 0:0 2:1 4:2', mb='arp marimba 60-79 r1 | - | 4:1 5:2 6:3 | - | 4:3 5:1 6:2',
  k='kit block 0:.17 2:.1 4:.14 6:.09', k2='kit frame 0:.5 4:.35 ; block 0:.15 2:.13 4:.15 5:.1 6:.13 ; tamb 2:.15 5:.17 ; shake 0:.13 1:.08 2:.12 3:.08 4:.14 5:.09 6:.11',
  form='''
  i : - / gt k / dyn=.65
  A : bassoon / gt k / 
  A : recorder / ha gt k / 
  B : ~viola / ha pz k / bass=bass:0,4
  A : clarinet+pizz / gt bn k2 / 
  B : ~horn / ha pz k2 / bass=bass:0,4 pad=soft
  A : pluck>glock-1>oboe>tuba / gt k / orn=.05
  B : ~cello / gt ha k / bass=bass:0,4 pad=high dyn=.9
  A : fiddle+recorder / ha bn mb k2 / bass=bass:0,4
  B+2 : ~violins / ha gt pz k2 / bass=bass:0,4 pad=low
  A+2 : violins+clarinet / ha gt mb k2 / bass=bass:0,4 pad=soft
  A : recorder / gt k / dyn=.7''', end='harpsi', roll=.06)

piece('library-26', 'The Moon Reads the Globe Aloud', 'one theme, turned page by page: a slow dance, a race down the shelves, a night in A major, and then all of it at once',
  film=True, speed=.29, size=6, beat=2, key='A harm', cut=2, hall=(1.7, .9), orn=.25, sway=.05, slow=1.5,
  A='e4:2 a4:3 b4 | c5:3 b4 a4:2 | g#4:2 b4:3 d5 | c5:4 a4:2 | e5:3 d5 c5:2 | b4:3 a4 g4:2 | f4:2 a4:2 c5:2 | b4:6 | c5:2 e5:3 d5 | c5:3 b4 a4:2 | d5:2 c5:2 b4:2 | a4:6',
  C='a4 b4 c5 e5 d5 c5 | a4 c5 e5 a5 e5 c5 | b4 d5 e5 g#5 e5 d5 | c5 e5 a5 e5 c5 a4 | g4 c5 e5 g5 e5 c5 | b4 d5 g5 d5 b4 g4 | f4 a4 c5 d5 c5 a4 | g#4 b4 e5 b4 g#4 e4 | a4 c5 e5 a5 g5 e5 | f5 e5 c5 a4 g4 f4 | d4 f4 a4 g#4 b4 d5 | a4:4 -:2',
  H='a3:4 b3:2 | a3:2 c4:4 | b3:4 e4:2 | e4:2 a3:4 | g3:2 c4:4 | d4:2 b3:4 | a3:4 d4:2 | g#3:6 | a3:2 c4:4 | a3:4 f4:2 | f4:2 e4:2 d4:2 | c4:6',
  B='c#5:4 b4:2 | a4:3 b4 c#5:2 | e5:4 d5:2 | c#5:6 | f#4:3 g#4 a4:2 | d5:4 c#5:2 | b4:3 c#5 a4:2 | g#4:6 | a4:2 c#5:2 e5:2 | f#5:4 d5:2 | c#5:3 b4 a4:2 | b4:6',
  D='-:2 a5:2 f5:2 | e5:4 c5:2 | -:2 d5:2 b4:2 | g#4:4 b4:2 | c5:3 b4 a4:2 | e4:6',
  E='e4:2 a4:4 | c5:2 b4:4 | a4:6 | -:6',
  o='Am E Am E', a='Am Am E7 Am C G Dm7 E Am F Dm/E7 Am', b='Amaj7 F#m A F#m7 D Bm E/F#m E A7 D A/E E', d='F Am Bm7b5 E7 Am E', e='Am E Am A',
  lu='arp gut 45-69 r3 | 0:0 2:2 3:3 4:4 | 0:0 1:1 2:2 4:3 5:4', pn='arp piano 40-76 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 | 0:0 2:3 3:5 4:4', pz='arp pizz 45-60 r1.5 | 0:0 2:2 4:1 | 0:0 2:1 4:2', vp='arp vpizz 60-78 r1 | 2:1 4:2 | 2:2 3:3 4:1', st='arp aspic 52-69 r1 | 0:0 1:1 2:2 3:1 4:2 5:1', cl='arp glock 81-94 r4 | - | - | - | 4:1',
  tick='kit tap 0:.3 3:.2 ; sticks 2:.12 4:.15', run='kit tap 0:.6 2:.3 4:.4 ; shake 0:.3 1:.2 2:.3 3:.2 4:.35 5:.2 | tap 0:.6 3:.35 4:.4 ; shake 0:.3 1:.2 2:.3 3:.2 4:.35 5:.2', full='kit drum 0:.8 4:.4 ; frame 2:.4 4:.5 ; shake 0:.3 1:.2 2:.3 3:.25 4:.35 5:.25',
  form='''
  o : - / tick cl / drone=cello:a2,e3 dyn=.4 tempo=.9
  A : ~viola / lu tick / dyn=.6>.75 rit=.3
  A : ~viola-1+clarinet / lu pz cl / with=H@~cello bass=bass:0 dyn=.75>.9 rit=.35 hold=1
  C=a : harpsi>vpizz>fstac / pz run / tempo=1.32 dyn=.7>.95 every=4 orn=0
  C=a : violins+harpsi / pz vp run / bass=bass:0,4 ans=bassoon:48-60 tempo=1.34 dyn=.95>1.1 rit=.5 hold=2
  B : ~cello / pn / pad=high tempo=.8 dyn=.6>.85 orn=0
  D : ~clarinet>~warm / pn / pad=soft tempo=.86 dyn=.7>.5 rit=.6 hold=2
  A+3 : ~violins+oboe / st pz full / with=H@~viola bass=bass:0,4 pad=low tempo=1.08 dyn=.9>1.15 swell rit=.2
  A : ~violins+trumpet / st pz full / with=C@harpsi bass=bass:0,4 pad=low tempo=1.12 dyn=1.2>1 rit=.5 hold=2
  E : ~viola / lu tick cl / drone=cello:a2 tempo=.78 dyn=.55>.35''', end='piano:a1,e2,a2 cello:a2 viola:c#4 clarinet:e4 chime:a4,e5', roll=.05)

piece('library-27', 'Eight Steps down to the Oldest Shelf', 'the same eight steps every time, and every time there is more of the library around them',
  film=True, speed=.26, size=6, beat=2, cut=2, key='G harm', hall=(2.6, .95), orn=0, sway=.05, slow=1.7, air=2.,
  A='d5:4 bb4:2 | c5:4 a4:2 | bb4:4 g4:2 | f4:6 | eb4:2 g4:2 c5:2 | bb4:4 g4:2 | a4:6 | f#4:6',
  B='g4 bb4 d5 g5 d5 bb4 | a4 c5 f5 a5 f5 c5 | g4 bb4 eb5 g5 eb5 bb4 | f4 bb4 d5 f5 d5 bb4 | g4 c5 eb5 g5 eb5 c5 | g4 bb4 d5 g5 bb5 g5 | f#5:2 d5:2 a4:2 | d5:2 c5:2 a4:2',
  C='g5:6 | f5:6 | eb5:6 | d5:6 | c5:6 | d5:6 | d5:6 | d5:6',
  D='bb4:3 c5 d5:2 | c5:3 d5 f5:2 | eb5:3 d5 c5:2 | bb4:2 d5:2 f5:2 | g5:4 eb5:2 | d5:4 g5:2 | f#5:6 | a5:6',
  H='g4:6 | a4:6 | g4:6 | f4:6 | g4:6 | g4:6 | f#4:6 | d4:6',
  a='Gm F Eb Bb Cm Gm D D', z='Gm Eb Gm Gm',
  step='arp pizz 38-55 r2 | 0:0 | 0:0 4:1', lu='arp gut 45-69 r3 | 0:0 2:2 3:3 4:4 | 0:0 1:1 2:2 4:3 5:4', pn='arp piano 43-79 r4 | 0:0 1:2 2:3 3:4 4:5 5:4 | 0:0 1:1 2:3 3:5 4:4 5:3', cl='arp glock 81-96 r4 | - | 4:2 | - | 2:3', st='arp aspic 55-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:2', low='arp cspic 43-59 r1 | 0:0 2:1 3:0 4:2 | 0:0 1:0 2:1 4:2 5:1',
  tick='kit tap 0:.3 ; sticks 2:.12 4:.15', k='kit frame 0:.7 4:.3 ; shake 0:.2 2:.2 4:.25 | frame 0:.7 3:.35 ; shake 0:.2 2:.2 4:.25 5:.15', k2='kit war 0:.9 4:.5 ; sub 0:.5 ; tenors 2:.4 3:.35 5:.5 | war 0:.9 3:.5 4:.5 ; tenors 1:.35 2:.45 5:.6', f='kit war 0:.9 2:.7 4:.9 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1',
  form='''
  a : - / step tick / dyn=.5>.6
  A : ~cello-1 / step tick / dyn=.65>.75
  A : ~viola / step lu cl / with=H@~cello-1 dyn=.75>.85
  B=a : harpsi / step lu k / with=H@~clarinet-1 dyn=.8>.9
  D=a : ~clarinet / pn k step / with=H@~cello-1 dyn=.85>1 fill=f
  B=a : violins+harpsi / low k step / bass=bass:0 with=C@~maids-1 dyn=.95>1.05 rit=.35 hold=2
  C=a : ~maids / pn cl / pad=hum tempo=.72 dyn=.45>.6
  A : ~monks-1 / step tick / tempo=.8 dyn=.55>.7 swell=thunder
  D=a : ~cello-1+~men-1 / k2 low st / bass=bass:0 pad=low dyn=.95>1.1 fill=f
  D=a : ~violins+oboe / k2 low st / bass=bass:0,4 with=H@~men-1 pad=low dyn=1.1>1.2 fill=f
  C=a : ~women+~violins / k2 st pn low / bass=bass:0,4 with=A@~men-1+~cello-1 pad=low dyn=1.25>1.35 fill=f rit=.5 hold=3
  z : - / step cl tick / pad=hum tempo=.75 dyn=.5>.3''', end='piano:g1,d2,g2,d3 monks:d3,g3 maids:b4 cello:g2 glock:d6', roll=.09)

piece('library-28', 'The Shelf of Books Nobody Has Written Yet', 'take one down and the first page is blank and warm; put it back and somewhere somebody sits up in bed with an idea',
  film=True, speed=.2, size=8, beat=2, key='D major', hall=(2.4, .95), orn=0, sway=.05, slow=1.7, air=1.5,
  A='f#4:6 e4:2 | d4:8 | b4:6 a4:2 | f#4:8 | g4:6 b4:2 | a4:4 d5:4 | c#5:4 b4:2 a4:2 | e4:8',
  B='d5:4 f#5:4 | e5:6 c#5:2 | b4:4 d5:4 | a4:8 | g4:4 b4:4 | d5:4 e5:4 | f#5:4 e5:4 | e5:8',
  C='b4:4 c#5:2 d5:2 | f#5:8 | e5:4 d5:2 b4:2 | a4:8 | g4:4 a4:2 b4:2 | d5:4 b4:4 | c#5:4 e5:4 | f#5:8',
  H='a4:8 | f#4:8 | d4:8 | a4:8 | e4:8 | f#4:8 | e4:8 | c#5:8',
  E='f#4:8 | a4:8 | f#4:8 | c#4:8 | d4:8 | b4:4 a4:4 | a4:8 | c#5:8',
  F='f#4:8 | d4:8 | b4:8 | f#4:8 | b3:8 | f#4:8 | e4:8 | a#4:8',
  i='D Bm G D', a='D Bm G D Em D A A', b='D A Bm F#m G G/A D/A A', c='Bm Bm G D Em Bm A F#', z='D G D D',
  pn='arp piano 45-81 r5 | 0:0 1:2 2:3 3:5 4:4 5:3 6:6 7:4 | 0:0 1:3 2:4 3:2 4:5 5:4 6:3 7:5', pl='arp piano 38-62 r6 | 0:0 4:2', hp='arp concert 50-79 r5 | 0:0 2:2 3:4 5:3 6:5 | 0:0 1:1 3:3 4:4 6:2', st='arp aspic 57-76 r1 | 0:0 2:1 3:2 4:1 6:3 7:2', cs='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:0 5:2 6:1 7:0', gl='arp glock 81-98 r5 | - | 4:2 | - | 2:3 6:1', vp='arp vpizz 62-80 r1 | 2:1 5:2 | 3:3 6:1',
  q='kit sticks 0:.1 4:.08', k='kit frame 0:.6 3:.3 6:.35 ; shake 0:.18 2:.15 4:.2 6:.15 7:.1', k2='kit war 0:.85 3:.4 6:.5 ; sub 0:.4 ; tenors 2:.3 5:.35 7:.4 ; shake 0:.2 2:.2 4:.25 6:.2 | war 0:.85 4:.5 6:.5 ; tenors 2:.3 3:.35 5:.4 7:.45 ; shake 0:.2 2:.2 4:.25 6:.2', f='kit war 0:.9 4:.8 6:.8 ; tenors 0:.4 2:.5 3:.6 4:.7 5:.8 6:.9 7:1',
  form='''
  i : - / pn / dyn=.45>.55 tempo=.92
  A : ~cello-1 / pn pl / dyn=.55>.7
  A : ~clarinet / pn pl gl / with=H@~viola-1 dyn=.65>.8 rit=.2
  B : ~violins / pn hp vp k / with=E@~cello-1 dyn=.8>.95 fill=f
  C : ~viola+oboe / pn cs k / bass=bass:0,4 with=F@~clarinet-1 dyn=.9>1 rit=.4 hold=4
  A : ~maids / pl gl / pad=hum tempo=.75 dyn=.45>.6
  C : ~low_rec / hp pl q / with=F@~monks-1 pad=soft tempo=.85 dyn=.6>.75 swell=scrape
  B : ~violins+oboe / pn st cs k2 / bass=bass:0,4 with=E@~men-1 pad=low dyn=1>1.1 fill=f
  C : ~violins+~cello-1 / pn st cs k2 / bass=bass:0,4 with=F@~men-1 pad=low dyn=1.1>1.2 fill=f
  B+2 : ~women+~violins / pn st cs k2 hp / bass=bass:0,4 with=E@~men-1+~cello-1 pad=low dyn=1.2>1.35 fill=f rit=.5 hold=3
  A+2 : piano / pl gl / pad=hum tempo=.75 dyn=.5>.35''', end='piano:e1,b1,e2,g#2 cello:e2 maids:b4 glock:e6', roll=.12)

piece('library-29', 'The Mice Hold Their Reading Circle', 'every night at two, behind the atlases; they have reached chapter nine, and there is a great deal of squeaking about the cat',
  film=True, speed=.145, size=8, beat=2, key='G major', lilt=(0, .05), hall=(1.7, .85), orn=.1, sway=.02, slow=1.4, air=2.,
  A='g4 b4 d5 b4 e5:2 d5:2 | c5 b4 a4 b4 g4:2 -:2 | a4 c5 e5 c5 f#5:2 e5:2 | d5 c5 b4 a4 b4:2 -:2 | g4 b4 d5 b4 g5:2 e5:2 | d5 b4 c5 a4 b4:2 g4:2 | e5 d5 c5 b4 a4 b4 c5 a4 | g4:2 b4:2 g4:2 -:2',
  B='e5:2 -:2 e5 f#5 g5 e5 | b4:2 -:2 b4 c5 d5 b4 | c5 d5 e5 c5 a4 b4 c5 a4 | b4 a4 g4 a4 b4:4 | e5:2 -:2 e5 f#5 g5 e5 | d5:2 -:2 d5 e5 d5 b4 | a4 b4 c5 e5 d5 c5 b4 a4 | f#4:2 a4:2 d5:4',
  C='d5:6 b4:2 | g4:4 a4:4 | b4:6 c5:2 | d5:8 | e5:6 d5:2 | c5:4 e5:4 | d5:4 c5:2 b4:2 | a4:8',
  E='b4:8 | e4:8 | g4:8 | f#4:8 | g4:8 | a4:8 | g4:8 | f#4:8',
  i='G5 G5 C D', a='G C/G Am D/G G G C/D G', b='Em G Am Em Em G Am D', c='G Em G D C Am G/C D', z='G C G5 G5',
  oom='arp pizz 36-52 r2 | 0:0 4:1', pah='stab vpizz:62-74 apizz:55-66 | 2:.7 6:.65', mar='arp marimba 55-76 r1 | 0:0 1:1 3:2 4:3 6:2 | 0:0 2:1 3:3 5:2 6:1', cs='arp cspic 43-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:1 7:0', asp='arp aspic 57-74 r1 | 0:0 1:2 2:1 3:3 4:2 5:1 6:3 7:2', bas='arp bspic 28-43 r1 | 0:0 4:1 6:0', gl='arp glock 79-96 r4 | - | 3:2 6:3 | - | 7:1',
  tock='kit block 0:.16 4:.12 ; sticks 2:.12 6:.12', k='kit frame 0:.7 4:.45 ; sticks 1:.12 2:.25 3:.12 5:.12 6:.28 7:.15 ; block 7:.15 | frame 0:.7 3:.3 4:.45 ; sticks 1:.12 2:.25 5:.12 6:.28 ; block 7:.2',
  k2='kit war 0:.95 4:.65 ; tenors 3:.35 7:.45 ; clap 2:.35 6:.4 ; tamb 0:.2 2:.3 4:.2 6:.3 | war 0:.95 3:.4 4:.65 ; tenors 5:.4 6:.4 7:.5 ; clap 2:.35 6:.4 ; tamb 0:.2 2:.3 4:.2 6:.3', f='kit war 0:1 4:.85 6:.95 ; tenors 0:.4 1:.45 2:.5 3:.6 4:.7 5:.8 6:.9 7:1 ; tamb 0:.3 4:.35 6:.4',
  form='''
  i : - / tock / dyn=.5>.6
  A : vpizz / tock oom / dyn=.65>.75
  A : clarinet / tock oom pah / dyn=.75>.85
  B : bassoon-1+vpizz / k oom / dyn=.8>.9 fill=f
  A : recorder+clarinet / k oom pah mar / dyn=.9>1 fill=f
  C : ~cello-1 / mar gl / pad=soft tempo=.75 dyn=.7>.85 rit=.35 hold=5
  B : xylo+vpizz / tock / dyn=.45>.65 tempo=.9
  B : vspic+oboe / k bas cs / dyn=.95>1.1 fill=f tempo=1.05
  C : ~violins / k2 bas cs mar / pad=low with=E@~viola-1 dyn=1.05>1.15 fill=f tempo=1.05
  A : vspic+recorder+clarinet / k2 bas cs asp pah / with=C@~cello-1 dyn=1.15>1.2 fill=f tempo=1.1 hold=4
  A+2 : vspic+recorder+xylo / k2 bas cs asp pah / pad=low with=C@~women+~men-1 dyn=1.2>1.35 fill=f tempo=1.18
  z+2 : - / tock gl / dyn=.45>.3 tempo=.8''', end='pizz:a2,e3 vpizz:a4,c#5 glock:a6 block:', roll=.01)
