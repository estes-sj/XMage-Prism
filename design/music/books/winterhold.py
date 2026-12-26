"""Winterhold: big frame drums, horns, low strings, sleigh bells, and dances that keep people warm."""
from studio import piece

piece('winterhold-4', 'Boots Before the Fire', 'eleven pairs, steaming; somebody starts to stamp',
  speed=.19, size=8, beat=2, key='D minor', lilt=(0, .07), hall=(1.7, .85), orn=.45,
  A='d5:2 a4 d5 f5:2 e5 d5 | c5:2 g4 c5 e5:4 | d5:2 f5 a5 g5 f5 e5 c5 | d5:4 a4:4 | d5:2 a4 d5 f5:2 g5 a5 | bb5:2 a5 f5 d5:4 | c5 d5 e5 c5 a4:2 c#5:2 | d5:6 -:2',
  B='a5:3 a5 a5 g5 f5 a5 | g5:3 f5 e5:2 c5:2 | f5:3 f5 f5 e5 d5 f5 | e5:3 d5 c#5:2 a4:2 | bb4:2 d5 f5 bb5:2 a5 g5 | a5:2 f5 d5 a4:4 | c5 d5 e5 g5 e5:2 c#5:2 | d5:6 -:2',
  a='Dm C Dm Dm/A Dm Bb C/A Dm', b='Dm C Dm A Bb Dm C/A Dm', i='Dm Dm C Dm',
  l='hand lute | 0b 2s 3s.6 4f 6s 7s.6', cs='arp cspic 38-57 r1 | 0:0 2:0 3:1 4:0 6:2 7:1 | 0:0 1:0 2:1 4:0 6:1', hn='stab hstac:53-64 bstac:45-56 | - | 6:.8 7:.6 | - | 0:.8 2:.6', hp='arp harp 50-81 r3 | 0:0 1:2 2:3 3:4 4:5 6:3',
  k='kit frame 0:1 4:.7 ; tap 2:.5 6:.6 7:.4', k2='kit giant 0:.7 4:.5 ; frame 0:.8 3:.5 4:.8 ; tap 2:.6 6:.7 7:.5 ; clap 2:.5 6:.6 ; tamb 6:.6', f='kit giant 0:.8 2:.5 4:.7 6:.8 ; tap 1:.5 3:.6 5:.7 7:.8 ; clap 6:.8',
  form='''
  i : - / k cs / dyn=.65
  A : bassoon-1 / cs l k / bass
  A : fiddle+bassoon-1 / cs l k2 / bass=bass:0,4 fill=f
  B : fiddle / l hn k2 / bass=bass:0,4 pad=soft
  B : recorder+fiddle / l hn cs k2 / bass=bass:0,4 pad=soft fill=f
  A : ~cello-1 / hp / pad=high dyn=.75 with=A@~horn-1
  A : tenor>gut>oboe>pluck / l k / bass orn=.2
  B : violins / l cs hn k2 / bass=bass:0,4 pad=low 2nd=clarinet fill=f
  A+2 : fiddle+recorder+bassoon-1 / l cs hn k2 / bass=bass:0,4 pad=low
  B+2 : violins+fiddle+recorder / l cs hn hp k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A+2 : fiddle+tenor / l cs k2 / bass=bass:0,4''', end='lute', roll=.02)

piece('winterhold-5', 'The Raven Brings No News', 'it only wanted the warm stone on the chimney',
  speed=.4, size=6, beat=2, key='E minor', hall=(2.4, .8), sway=.08, orn=.1, air=1.,
  A='b4:4 g4:2 | a4:3 b4 e4:2 | g4:2 b4:2 d5:2 | b4:6 | c5:4 e5:2 | d5:3 b4 g4:2 | a4:2 c5:2 f#4:2 | e4:6',
  B='e5:4 g5:2 | f#5:3 d5 a4:2 | c5:4 e5:2 | d5:6 | b4:4 e5:2 | c5:3 b4 a4:2 | g4:2 e4:2 a4:2 | b4:6',
  a='Em Am G Em C G Am/Am/D Em', b='Em D C G Em Am Em/Em/Am B', i='Em C Am Em',
  lo='arp cello 40-59 r5 | 0:0 4:2 | 0:0 3:1', hp='arp harp 47-79 r5 | 0:0 2:3 3:4 5:3 | 0:0 1:2 4:4', rk='arp low_rec 57-72 r2 | - | 4:3 5:2 | - | -', bl='arp chime 69-88 r5 | 0:2 | - | - | 3:3',
  k='kit giant 0:.5 ; shack 4:.25', k2='kit giant 0:.6 4:.3 ; frame 3:.4 ; sleigh 3:.3',
  form='''
  i : - / lo / dyn=.55 wind
  A : ~viola / lo hp / 
  A : ~tenor+viola / lo hp k / pad=soft
  B : ~horn-1 / hp bl k / pad=high bass
  A : ~cello-1 / bl rk / pad=trem dyn=.75
  B : ~violins+horn-1 / hp k2 / pad=wide bass=bass:0,4 ans=clarinet:52-64 swell
  A : ~fiddle / lo hp k / pad=soft dyn=.85
  i : - / lo bl / wind dyn=.5''', end='harp', roll=.15)

piece('winterhold-6', 'Three Brothers and One Coat', 'verse by verse, the coat gets smaller',
  speed=.21, size=6, beat=3, key='G dorian', lilt=(0, .09, .03), hall=(1.6, .9), orn=.4,
  A='d5:2 d5 bb4 c5 d5 | g4:3 g5:3 | f5:2 d5 c5 d5 c5 | a4:3 f4:3 | bb4:2 d5 g5:2 f5 | e5:2 c5 g4:3 | a4 bb4 c5 d5 c5 a4 | g4:3 -:3',
  B='g5:2 g5 f5 e5 d5 | e5:2 c5 g5:3 | f5:2 f5 d5 c5 bb4 | c5:3 a4:3 | g5:2 a5 bb5:2 a5 | g5:2 e5 c5:3 | d5 c5 bb4 a4 bb4 c5 | g4:3 -:3',
  a='Gm Gm Dm F Gm C F/D Gm', b='Gm C Bb F Gm C Dm/F Gm', i='Gm F Gm Dm',
  s1='arp pizz 38-57 r1.5 | 0:0 3:1 | 0:0 3:2 5:1', s2='arp apizz 53-69 r1 | 2:1 5:2 | 2:2 3:1 5:3', l='hand lute | 0b 2s.7 3f 5s.7', bs='arp bspic 31-50 r1 | 0:0 3:0 | 0:0 2:0 3:1',
  k='kit frame 0:.9 3:.5 ; tap 2:.4 5:.5', k2='kit frame 0:1 3:.7 ; giant 0:.5 ; tap 2:.5 5:.6 ; sleigh 3:.5 ; clap 3:.4', f='kit frame 0:1 1:.4 2:.6 3:.9 4:.5 5:.8 ; giant 0:.6 3:.7',
  form='''
  A : bone-1 / k / drone=cello:g2,d3 dyn=.7
  A : bone-1+horn-1 / s1 k / bass=bass:0,3
  B : bone-1+horn-1+trumpet-1 / s1 l k2 / bass=bass:0,3 fill=f
  A : clarinet / s1 s2 k / walk
  A : clarinet+bassoon-1 / l s2 bs k2 / bass=bass:0,3
  B : clarinet+oboe+bassoon-1 / l s1 k2 / bass=bass:0,3 pad=soft fill=f
  A : ~viola / s1 / pad=dark dyn=.75
  B : ~cello / s1 s2 / pad=high with=B@~viola dyn=.8 swell
  A+3 : fiddle / l s2 k / bass=bass:0,3
  A+3 : fiddle+viola / l s1 bs k2 / bass=bass:0,3 pad=soft fill=f
  B+3 : violins+fiddle+trumpet-1 / l s1 s2 bs k2 / bass=bass:0,3 pad=low 2nd=clarinet
  B+3 : violins+horn-1+recorder / l s1 s2 bs k2 / bass=bass:0,3 pad=low fill=f
  A : bone-1 / k / drone=cello:g2,d3 dyn=.65''', end='lute', roll=.03)

piece('winterhold-7', 'Northern Lights, Told by Hand', 'grandmother has only one hand free, so the green parts are large and the red parts small',
  speed=.29, size=9, beat=3, key='A lydian', cut=3, hall=(2.5, 1.), sway=.06, orn=.05,
  A='e5:6 c#5:3 | b4:3 d#5:3 f#5:3 | e5:3 g#5:3 b5:3 | a5:9 | g#5:6 e5:3 | f#5:3 d#5:3 b4:3 | c#5:3 e5:3 b4:3 | c#5:9',
  B='a4:3 c#5:3 f#5:3 | e5:9 | b4:3 d#5:3 g#5:3 | f#5:9 | c#5:3 e5:3 a5:3 | g#5:6 e5:3 | e5:3 c#5:3 d#5:3 | e5:9',
  a='A B E A E B A/A/E A', b='F#m A G#m/G#m/E B A E A/A/B E', i='A B A E',
  wv='arp concert 45-92 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:7 8:8 | 0:8 1:7 2:6 3:5 4:4 5:3 6:2 7:1 8:0', sh='arp shiver 57-81 r3 | 0:1 | 3:3 | 6:2 | -', gk='arp glock 80-101 r4 | 2:2 5:3 | - | 7:1 | 1:3 4:2', vb='arp vibes 57-81 r5 | 0:0 3:2 6:3 | 0:0 4:3', lo='arp pizz 40-57 r3 | 0:0 6:2 | 0:0 3:1',
  k='kit giant 0:.4 ; sleigh 6:.3', k2='kit giant 0:.6 6:.4 ; frame 3:.5 8:.3 ; sleigh 3:.4 6:.5 ; triangle 0:.3',
  form='''
  i : - / sh / pad=trem dyn=.55
  i : - / wv / dyn=.65 swell
  A : ~horn-1 / wv lo k / pad=high
  A : ~violins+horn-1 / wv lo gk k2 / pad=low bass
  B : ~warm / vb sh lo / pad=soft dyn=.85
  B : ~clarinet+cello-1 / vb gk lo k / pad=high bass ans=mute:52-64 swell
  A : ~violins+trumpet / wv vb lo k2 / pad=wide bass=bass:0,6 ans=horn:52-64
  B : ~cello / sh vb / pad=glass dyn=.75
  A : ~warm+glock / wv lo / pad=trem dyn=.8
  i : - / sh / pad=trem dyn=.5''', end='concert', roll=.12)

piece('winterhold-8', 'The Bear Dance', 'nobody has seen the bear dance; everybody can show you how it went',
  speed=.225, size=7, beat=2, key='C phrygian', lilt=(0, .06), hall=(1.7, .8), orn=.25, air=1.,
  A='c4:2 c4:2 g4 f4 eb4 | db4:2 f4:2 ab4:3 | c4:2 eb4:2 g4 ab4 g4 | f4:2 eb4:2 db4:3 | c4:2 c4:2 c5 bb4 ab4 | g4:2 f4:2 ab4:3 | g4 f4 eb4 db4 f4 eb4 db4 | c4:4 -:3',
  B='g4:2 c5:2 c5 bb4 ab4 | bb4:2 g4:2 eb4:3 | ab4:2 db5:2 db5 c5 bb4 | c5:2 ab4:2 f4:3 | eb5:2 c5:2 ab4 bb4 c5 | bb4:2 g4:2 eb4:3 | f4 g4 ab4 f4 db4 f4 bb4 | g4:4 -:3',
  a='Cm Db Cm Db Cm Db/Fm Bbm Cm', b='Cm Eb Db Fm Ab Eb Bbm Cm', i='Cm Db Cm Db',
  paw='arp tuba 28-46 r1 | 0:0 4:1 | 0:0 2:0 4:1', cs='arp cspic 36-55 r1 | 0:0 2:0 4:1 5:2 6:1 | 0:0 1:1 2:0 4:0 6:2', vs='arp aspic 58-75 r1 | 2:1 4:2 | 2:2 5:1 6:3', st='stab bstac:46-58 hstac:53-65 | 4:.8 | 2:.6 4:.8',
  k='kit giant 0:.9 4:.6 ; frame 2:.5 6:.4', k2='kit giant 0:1 4:.7 6:.3 ; frame 2:.6 5:.4 ; sticks 0:.5 2:.3 4:.5 ; tamb 2:.4 6:.5 ; clap 4:.5', f='kit giant 0:.9 1:.5 2:.7 4:.9 5:.6 6:.8 ; sticks 0:.6 3:.6 6:.7',
  form='''
  i : - / paw k / dyn=.7
  A : bassoon / paw k / 
  A : bassoon+clarinet / paw cs k2 / bass fill=f
  B : fiddle / cs vs k2 / bass=bass:0,4 pad=soft
  A+12 : oboe-1 / paw vs k / bass 2nd=bassoon
  B : trumpet / cs vs st k2 / bass=bass:0,4 pad=soft fill=f
  A : gstac / paw / dyn=.65 pad=dark orn=0
  A+12 : pluck>kstac>recorder-1>vpizz / paw k / orn=0
  A+12 : fiddle+oboe-1 / cs vs st k2 / bass=bass:0,4 pad=low fill=f
  B : violins+fiddle / paw cs vs k2 / bass=bass:0,4 pad=low ans=horn:51-63
  A+12 : violins+recorder-1+horn-1 / paw cs vs st k2 / bass=bass:0,4 pad=low 2nd=clarinet fill=f
  i : - / paw k / dyn=.6''', end='pizz', roll=.02)

piece('winterhold-9', 'Milk for the House Spirit', 'a saucer by the door, and nobody looks',
  speed=.26, size=6, beat=2, key='F major', hall=(1.5, 1.), sway=.05, orn=.3, slow=1.2,
  A='c5:2 f5:2 a5:2 | g5:3 f5 d5:2 | c5:2 a4:2 f4:2 | g4:6 | bb4:2 d5:2 f5:2 | e5:3 d5 c5:2 | a4:2 bb4:2 g4:2 | f4:6',
  B='d5:4 f5:2 | e5:3 f5 g5:2 | a5:4 f5:2 | d5:6 | bb4:4 d5:2 | c5:3 bb4 a4:2 | g4:2 bb4:2 d5:2 | c5:6',
  a='F Gm F C Bb C F/F/C F', b='Dm C F Bb Bb F Gm C', i='F C Bb C',
  ps='arp psaltery 60-82 r4 | 0:0 2:2 4:3 | 0:1 3:3 4:2', kl='arp kalimba 60-81 r3 | 1:1 3:2 5:3 | 2:2 4:1', hp='arp harp 41-77 r4 | 0:0 2:2 4:3 | 0:0 3:2 5:3', fs='arp fstac 72-89 r1 | - | - | 4:2 5:3 | 2:3 3:2',
  k='kit tap 0:.4 4:.3 ; triangle 0:.25', k2='kit frame 0:.6 ; tap 2:.4 4:.4 ; sleigh 4:.35 ; shake 0:.3 2:.4 4:.4',
  form='''
  i : - / ps / dyn=.55
  A : recorder / ps hp / 
  A : recorder+psaltery / kl hp k / bass
  B : ~cello / hp ps k / pad=high bass
  A : ~clarinet / kl fs k / bass pad=soft ans=viola:55-65
  B : ~violins / hp kl k2 / pad=low bass=bass:0,4 swell
  A : glock>pluck>kalimba>psaltery / hp / orn=0 dyn=.8
  A : fiddle+recorder / hp kl fs k2 / bass=bass:0,4 pad=low 2nd=clarinet
  B : ~horn-1 / ps / pad=trem dyn=.75
  A : ~violins+recorder / hp ps kl k2 / bass pad=wide
  i : - / ps / dyn=.5''', end='psaltery', roll=.12)
