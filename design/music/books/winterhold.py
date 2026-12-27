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
  A='f4:3 a4 c5:2 | d5:2 bb4:4 | a4:3 c5 f5:2 | e5:2 g4:4 | d5:3 f5 bb5:2 | g5:2 e5:2 c5:2 | f5:2 c5:2 e5:2 | f5:6',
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

piece('winterhold-10', 'The Ale Has Frozen, Break It', 'an axe, a barrel, forty volunteers',
  speed=.19, size=8, beat=2, key='D dorian', lilt=(0, .08), hall=(1.3, .9), orn=.25,
  A='d4:2 a4 a4 g4 f4 e4:2 | f4 g4 a4 c5 a4:4 | d5:2 c5 a4 g4 a4 c5:2 | a4 g4 f4 e4 d4:4 | f4:2 c5 c5 a4 g4 f4:2 | g4 a4 b4 d5 g4:4 | a4 c5 d5 e5 f5 e5 c5 a4 | d5:4 d4:4',
  B='d5:3 e5 f5:2 d5:2 | e5:3 c5 g4:4 | a4:3 b4 c5:2 e5:2 | d5:3 b4 g4:4 | f5:3 e5 d5:2 a4:2 | c5:3 d5 e5:2 g5:2 | f5 e5 d5 c5 a4 g4 e4 g4 | d4:6 -:2',
  a='Dm F Dm/C Dm F G Am/F Dm', b='Dm C Am G Dm C Dm/Am Dm', i='Dm C G Dm',
  dr='arp cspic 38-52 r1 | 0:0 2:0 3:1 4:0 6:1 | 0:0 1:0 2:1 4:0 6:0 7:1', gt='hand lute | 0b 2s 4f 6s 7s.6', br='stab bstac:43-55 | 0:.6 6:.5 | 4:.6', hp='arp harp 43-79 r2.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', pp='arp pipes 57-72 r2 | 0:1 4:2',
  k='kit giant 0:.6 4:.35 ; sticks 2:.35 6:.45', k2='kit giant 0:.7 3:.3 4:.5 ; clap 2:.45 6:.55 ; tamb 2:.35 6:.45 7:.25 ; frame 0:.7 4:.5 6:.4', f='kit giant 0:.8 2:.5 4:.8 5:.5 6:.8 7:.7 ; clap 4:.5 6:.6', k3='kit giant 0:.8 3:.4 4:.6 7:.35 ; clap 2:.5 6:.6 ; brake 2:.25 6:.3 ; shake 0:.4 1:.2 2:.4 3:.2 4:.4 5:.2 6:.4 7:.25 ; tamb 2:.4 6:.5',
  form='''
  A : bone / k / 
  A : bone+cello / dr k / fill=f
  A : horn-1+bassoon / gt dr k2 / bass=bass:0,4
  B : fiddle / gt dr k2 / bass=bass:0,4 pad=soft
  A : pipes+tin-1 / dr br k2 / drone=cello:d2,a2 fill=f
  B : clarinet+viola-1 / gt hp k2 / bass=bass:0,4
  A : pluck>gstac>mute>xylo / k / walk orn=0
  B : ~horn / hp / pad=soft dyn=.8
  A : fiddle+oboe / gt dr k3 / bass=bass:0,4 pad=soft fill=f
  B : violins+horn-1 / gt hp dr k3 / bass=bass:0,4 pad=low ans=bone:45-57
  A+12 : violins+trumpet-1 / gt dr br k3 / bass=bass:0,4 pad=brass fill=f
  A : bone+tuba-0 / dr k / dyn=.8''', end='lute', roll=.02)

piece('winterhold-11', 'The Wolf at the Edge of the Lamp', 'it only wants to see what the warm ones do',
  speed=.36, size=7, beat=2, key='B minor', hall=(2.5, .8), sway=.07, orn=.05, air=1.,
  A='f#4:4 b4:3 | a4:2 b4:2 d5:3 | c#5:4 a4:3 | b4:7 | e5:4 d5:3 | c#5:2 b4:2 f#4:3 | g4:4 a4:3 | b4:7',
  B='d5:4 f#5:3 | e5:2 c#5:2 a4:3 | b4:4 g4:3 | f#4:7 | g4:4 d5:3 | c#5:2 d5:2 e5:3 | f#5:4 c#5:3 | b4:7',
  a='Bm D A Bm Em F#m Em Bm', b='D A G F#m G A F#m Bm', i='Bm G Em F#m',
  hp='arp harp 42-79 r5 | 0:0 2:2 4:3 5:4 | 0:0 1:1 2:3 4:4', bw='arp bowed 62-82 r6 | 0:2 | - | 2:1 | -', lo='arp tuba 26-41 r5 | 0:0 | -', gt='arp gut 43-64 r3 | 0:0 3:2 4:3 | 0:0 2:1 4:2 6:3', cs='arp shiver 52-71 r3 | - | 0:1',
  k='kit frame 0:.4 ; shack 4:.2', k2='kit mallet 0:.5 4:.3 ; frame 2:.3 6:.3 ; cabasa 0:.25 2:.2 4:.3 6:.2',
  form='''
  i : - / lo bw / wind pad=dark dyn=.5
  A : ~cello / hp k / wind
  A : ~clarinet-1+cello / hp gt k / pad=soft
  B : ~horn / hp gt lo k2 / pad=low bass
  A : ~viola / bw cs / pad=trem dyn=.75
  B : ~violins / hp gt k2 / pad=low bass ans=clarinet:53-65 swell
  A : ~low_rec+cello-1 / gt bw lo k / pad=high dyn=.85 with=B@~mute-1
  A : ~horn-1 / hp / wind dyn=.65''', end='harp', roll=.16)

piece('winterhold-12', 'Skates Made of Bone', 'the children go out on the lake at dusk, and the old ones pretend not to watch',
  speed=.2, size=6, beat=3, key='F major', lilt=(0, .05, .02), hall=(1.6, 1.), orn=.3,
  A='c5:3 f5:2 g5 | a5:3 f5:3 | g5:2 a5 bb5 a5 g5 | f5:3 c5:3 | d5:3 g5:2 a5 | bb5:3 g5:3 | a5 g5 f5 e5:2 c5 | f5:6',
  B='f5 a5 c6 a5 f5 c5 | d5 f5 bb5 f5 d5 bb4 | c5 e5 g5 bb5 g5 e5 | f5 a5 g5 f5:3 | a4 c5 f5 a5 f5 c5 | bb4 d5 g5 bb5 g5 d5 | c5 g5 f5 e5 d5 c5 | f5:3 -:3',
  C='a5:6 | g5:3 c5:3 | f5:6 | e5:3 a4:3 | d5:3 f5:3 | c5:3 e5:3 | bb4:3 d5:3 | c5:6',
  a='F F C F Gm Gm C F', b='F Bb C F F Gm C F', c='F C Dm Am Bb C Gm C', i='F Bb C F',
  gd='arp concert 50-86 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:1 1:2 2:3 3:4 4:3 5:2', bl='arp glock 77-98 r2 | 0:1 3:2 | - | 2:3 5:2 | -', pz='arp vpizz 58-77 r1 | 0:0 2:1 3:2 5:1', lo='arp pizz 36-54 r1.5 | 0:0 3:1', gt='hand lute | 0b 2s.7 3f 5s.7',
  k='kit sleigh 0:.35 3:.4 ; tap 2:.25 5:.3', k2='kit sleigh 0:.4 1:.2 2:.25 3:.45 4:.2 5:.3 ; frame 0:.7 3:.5 ; tap 2:.4 5:.45 ; tamb 3:.3',
  form='''
  i : - / gd / dyn=.6
  A : flute / gd k / 
  A : flute+recorder / gt lo k / bass
  B : clarinet / gt pz lo k / bass
  C : ~horn-1 / gd bl / pad=soft dyn=.85
  C : ~violins / gd pz k2 / pad=low bass with=C@~cello-1
  B : fiddle / gt pz bl k2 / bass=bass:0,3 pad=soft
  A : glock>pluck>psaltery>kstac / lo k / orn=0
  A : violins+flute / gd gt pz k2 / bass=bass:0,3 pad=low
  B+2 : fiddle+recorder / gt pz bl k2 / bass=bass:0,3 pad=soft
  C+2 : ~violins+horn-1 / gd gt lo k2 / pad=wide bass=bass:0,3 ans=clarinet:56-68 swell
  A+2 : violins+tin / gd gt pz bl k2 / bass=bass:0,3 pad=low 2nd=clarinet
  A+2 : flute / gd k / dyn=.65''', end='concert', roll=.06)

piece('winterhold-13', 'The Shield-Maiden Mends a Sock', 'songs exist about the war; this one is about the sock',
  speed=.29, size=8, beat=2, key='G major', lilt=(0, .06), hall=(1.5, .9), orn=.35, sway=.05,
  A='g4:2 b4 d5 e5:2 d5:2 | c5:2 b4 a4 b4:4 | g4:2 b4 d5 g5:2 f#5:2 | e5:2 d5 b4 a4:4 | c5:2 e5 g5 f#5:2 e5:2 | d5:2 b4 g4 e5:4 | d5 c5 b4 a4 g4:2 f#4:2 | g4:6 -:2',
  B='e5:3 g5 f#5:2 b4:2 | c5:3 e5 d5:4 | b4:3 d5 c5:2 g4:2 | a4:3 b4 c5:2 d5:2 | e5:3 f#5 g5:2 b5:2 | a5:3 g5 e5:4 | d5:2 b4:2 a4:2 c5:2 | b4:6 -:2',
  a='G Am/G G/D Em/D C G/Em G/D G', b='Em C/G G/C D Em Am G/D G', i='G C D G',
  gt='arp gut 43-66 r3 | 0:0 1:2 2:3 3:2 4:1 5:3 6:4 7:3', hp='arp harp 46-81 r4 | 0:0 2:2 3:3 5:4 6:5 | 0:0 1:1 3:3 4:4 7:5', pz='arp apizz 52-67 r1 | 2:1 6:2', ps='arp psaltery 64-83 r4 | - | 4:2 | - | 6:1',
  k='kit frame 0:.4 4:.25 ; tap 6:.2', k2='kit frame 0:.65 4:.4 ; tap 2:.3 3:.15 6:.35 ; tamb 6:.25 ; shake 0:.2 2:.25 4:.2 6:.25',
  form='''
  i : - / gt / dyn=.65
  A : ~tenor / gt / 
  A : lute+tenor / gt pz k / bass
  B : ~viola / hp gt k / pad=soft bass
  A : clarinet / gt ps k2 / bass
  B : ~violins / hp pz k2 / pad=low bass ans=cello:47-59
  A : ~horn-1 / hp ps / pad=glass dyn=.75
  A : fiddle+flute-1 / gt hp pz k2 / bass=bass:0,4 pad=soft
  B : ~violins+oboe / hp gt k2 / bass=bass:0,4 pad=low 2nd=clarinet
  A : ~tenor / gt / dyn=.65''', end='gut', roll=.08)

piece('winterhold-14', 'Drums Under the Snow', 'nobody knows who plays them, but the valley marches to them all the same',
  speed=.23, size=10, beat=2, key='C minor', cut=2, hall=(2.1, .8), sway=.02, orn=.1, air=1.,
  A='c4:4 g4:2 f4:2 eb4:2 | f4:4 d4:2 bb3:4 | eb4:4 g4:2 bb4:4 | g4:6 d4:4 | ab4:4 c5:2 bb4:2 ab4:2 | g4:4 eb4:2 c4:4 | f4:2 ab4:2 g4:2 d4:4 | c4:6 -:4',
  B='g4:2 c5:2 d5:2 eb5:4 | d5:2 bb4:2 f4:2 bb4:4 | c5:2 eb5:2 f5:2 g5:4 | f5:2 d5:2 bb4:2 d5:4 | eb5:2 c5:2 ab4:2 f5:4 | g5:2 eb5:2 c5:2 g4:4 | ab4:2 f4:2 ab4:2 b4:4 | c5:6 -:4',
  a='Cm Bb Eb G Ab Cm Fm/G Cm', b='Cm Bb Cm Bb Ab/Fm Cm Fm/G Cm', i='Cm Ab Bb Cm',
  o1='arp bspic 36-48 r1 | 0:0 3:0 6:0 8:1', o2='arp cspic 43-60 r1 | 0:0 1:0 3:1 4:0 6:0 7:0 8:2 9:1', br='stab bstac:43-58 | - | 6:.6 8:.7', hp='arp concert 43-82 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:2 9:1', og='arp organ 53-69 r3 | 0:1 6:2',
  k='kit giant 0:.5 6:.35 ; mallet 3:.3 8:.25', k2='kit giant 0:.7 6:.5 ; mallet 3:.4 8:.35 ; sticks 2:.3 4:.3 6:.3 8:.4 9:.3', k3='kit giant 0:.85 3:.4 6:.65 9:.4 ; rope 0:.45 1:.2 2:.3 3:.4 4:.25 6:.5 7:.25 8:.4 9:.35 ; tamb 6:.45 ; brake 8:.25 ; shack 0:.4 3:.3 6:.4',
  form='''
  i : - / k / wind dyn=.55
  A : ~bone / k / 
  A : ~cello+bone / o1 k / pad=dark
  B : ~horn / o1 og k2 / pad=soft bass
  A : ~viola+clarinet-1 / o1 o2 k2 / bass pad=soft
  B : ~violins / o1 o2 hp k2 / pad=low bass=bass:0,6 ans=bone:45-57
  A : ~low_rec / k / pad=trem dyn=.7
  A+12 : ~trumpet-1+horn-1 / o1 o2 br k3 / pad=brass bass=bass:0,6 swell
  B : ~violins+trumpet-1 / o1 o2 hp br k3 / pad=wide bass=bass:0,6 ans=horn:50-62
  A : ~bone / k / wind dyn=.6''', end='harp', roll=.1)

piece('winterhold-15', 'Knitting for a Troll', 'four sleeves; nobody dares to ask',
  speed=.2, size=8, beat=2, key='D minor', lilt=(0, .18), hall=(1.4, 1.), orn=.3,
  A='d4 f4 a4:2 a4 g4 f4 g4 | a4:2 f4:2 d4:4 | e4 g4 bb4:2 bb4 a4 g4 a4 | bb4:2 g4:2 e4:4 | f4 a4 d5:2 d5 c5 a4 c5 | bb4 a4 g4 f4 e4:2 c4:2 | d4 e4 f4 g4 a4 g4 e4 c#4 | d4:2 a4:2 d4:4',
  B='d5:2 c5 a4 f4:2 a4:2 | c5:2 bb4 g4 e4:4 | f4:2 a4 c5 f5:2 e5:2 | d5:2 c5 bb4 a4:4 | bb4:2 d5 f5 d5:2 bb4:2 | a4:2 c5 e5 c5:2 a4:2 | g4 bb4 d5 bb4 a4 c#5 e5 c#5 | d5:4 d5:4',
  a='Dm Dm Gm/C C Dm Gm/C Dm/A Dm', b='Dm C F Bb/F Bb Am Gm/A Dm', i='Dm C Bb A',
  l='hand lute | 0b 2s 4f 6s 7s.4', gs='arp gstac 38-55 r1 | 0:0 2:1 4:2 6:1', ps='arp psaltery 62-81 r2 | 1:1 3:2 5:3 7:1 | 1:2 4:3 6:1', bs='arp bstac 43-58 r1 | 2:1 6:2 | 2:2 5:1 6:2',
  k='kit tap 0:.35 2:.25 4:.35 6:.3 7:.15 ; sticks 3:.15', k2='kit frame 0:.75 4:.55 7:.25 ; sticks 2:.3 3:.15 6:.35 ; sleigh 2:.2 6:.25 ; clap 2:.2 6:.3', f='kit sticks 0:.4 1:.4 2:.5 3:.5 4:.6 5:.5 6:.7 7:.6 ; frame 0:.7 4:.7',
  form='''
  i : - / gs k / dyn=.65
  A : bassoon / gs k / 
  A : fiddle-1+bassoon / l gs k / fill=f
  B : fiddle / l ps k2 / bass=bass:0,4
  A : pluck+clarinet-1 / bs k / bass=bass:0,4
  B : ~horn / l ps k2 / bass=bass:0,4 pad=high dyn=.85
  A : recorder / ps bs k / walk
  A : gstac>ostac>kstac>tuba-1 / k / orn=0 dyn=.85 fill=f
  B+2 : fiddle+recorder / l ps gs k2 / bass=bass:0,4 pad=soft
  A+2 : fiddle+tin / l gs bs k2 / walk pad=low
  B+2 : violins+fiddle / l ps bs k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A : bassoon / l k / dyn=.7''', end='lute', roll=.03)

piece('winterhold-16', 'What the Snow Fell On', 'a cart, a gate, a name on a gate, the road to anywhere else',
  speed=.4, size=6, beat=2, key='E minor', hall=(2.4, .95), sway=.1, orn=.1, slow=1.6, air=1.,
  A='e4:2 g4:2 b4:2 | a4:4 f#4:2 | g4:2 b4:2 d5:2 | b4:6 | c5:2 b4:2 g4:2 | a4:3 b4 e4:2 | f#4:2 g4:2 d4:2 | e4:6',
  B='b4:2 e5:2 g5:2 | f#5:4 d5:2 | e5:2 c5:2 a4:2 | b4:6 | c5:2 e5:2 g5:2 | f#5:3 e5 b4:2 | d5:2 c5:2 a4:2 | b4:6',
  a='Em D G Em C Am D Em', b='Em D Am G C Em Am B', i='Em C G D',
  gt='arp gut 40-64 r4 | 0:0 2:2 3:3 4:4 | 0:0 1:1 2:2 4:3', hp='arp harp 40-79 r5 | 0:0 1:2 2:3 3:4 4:5 | 0:0 2:3 4:5', ps='arp psaltery 71-88 r5 | - | 2:2 | - | 4:1', bl='arp chime 64-79 r7 | 0:1 | - | - | -',
  k='kit frame 0:.25 | -', k2='kit frame 0:.4 4:.2 ; sleigh 2:.12 4:.14',
  form='''
  i : - / gt / wind dyn=.55
  A : ~viola / gt / 
  A : ~low_rec+viola / gt ps k / bass
  B : ~cello / hp k / bass pad=high
  A : ~fiddle-1 / gt bl k / pad=soft bass with=B@~horn-1
  B : ~violins / hp ps k2 / pad=low bass ans=clarinet:52-64
  A : ~oboe-1+cello / hp gt k2 / pad=soft bass swell
  A : ~viola / gt / dyn=.6 wind''', end='gut', roll=.18)

piece('winterhold-17', 'Nine Men Push the Sledge', 'eight push; one tells them how his grandfather pushed it',
  speed=.17, size=9, beat=3, key='G mixo', cut=3, lilt=(0, .04, .02), hall=(1.7, .95), orn=.2,
  A='d4:2 g4 g4:2 b4 d5:3 | c5:2 b4 a4:2 g4 a4:3 | b4:2 d5 d5:2 e5 f5:3 | d5:6 b4:3 | c5:2 e5 e5:2 d5 c5:3 | b4:2 d5 d5:2 b4 g4:3 | f4:2 a4 c5:2 a4 f4:3 | g4:9',
  B='g5:3 f5:2 d5 e5:3 | d5:3 c5:2 a4 b4:3 | e5:3 d5:2 b4 c5:3 | a4:6 d5:3 | g5:3 f5:2 d5 e5:3 | f5:3 e5:2 c5 d5:3 | c5:2 a4 f4:2 a4 c5:3 | b4:9',
  a='G F/F/D G G C G F G', b='G/F/C D/F/G Em/Em/C D G/F/C F/C/G F G', i='G F C G',
  dr='arp cspic 43-55 r1 | 0:0 2:0 3:1 5:0 6:0 8:1', l='hand lute | 0b 2s.6 3f 5s.6 6b 8s.6', ho='stab horn:55-67 bone:47-59 | - | 6:.6 8:.4', hp='arp harp 43-79 r3 | 0:0 1:1 2:2 3:3 5:4 6:5 8:3', bp='arp pipes 62-79 r1 | - | - | - | 3:1 5:2 6:3',
  k='kit frame 0:.7 3:.4 6:.5 8:.3 ; rim 2:.2 5:.2', k2='kit giant 0:.6 6:.4 ; frame 0:.7 2:.3 3:.5 5:.3 6:.6 8:.4 ; clap 3:.3 6:.35 ; sleigh 0:.25 3:.2 6:.25', f='kit frame 0:.6 1:.4 2:.5 3:.6 4:.5 5:.6 6:.8 7:.6 8:.8 ; giant 0:.6 6:.7',
  form='''
  i : - / dr k / dyn=.7
  A : tenor / dr k / 
  A : tenor+horn-1 / dr l k / drone=cello:g2,d3 fill=f
  B : fiddle / l dr k2 / bass=bass:0,3,6 
  A : bassoon+clarinet / dr k / bass=bass:0,3,6
  B : tin / hp dr k2 / bass=bass:0,3,6 pad=soft
  A : horn / l ho dr k2 / bass=bass:0,3,6 pad=low fill=f
  B : ~cello+viola / hp k / bass=bass:0,3,6 dyn=.8
  A+2 : violins+pipes / l dr k2 / bass=bass:0,3,6 fill=f
  B+2 : fiddle+tin / l hp dr k2 / bass=bass:0,3,6 pad=low ans=horn:53-65
  A+2 : violins+trumpet-1+horn-1 / l dr ho k2 / bass=bass:0,3,6 pad=low
  A : tenor / dr k / dyn=.7''', end='lute', roll=.04)

piece('winterhold-18', 'The Beard Contest', 'the winner has not been seen since; the beard has',
  speed=.18, size=8, beat=2, key='A minor', lilt=(0, .16), hall=(1.3, 1.), orn=.3,
  A='e5:2 a4 c5 e5 d5 c5:2 | f5:2 d5 a4 d5:2 b4:2 | g5:2 e5 c5 g4 c5 e5:2 | d5 f5 a5 f5 e5:4 | c6:2 b5 a5 e5 c5 a4:2 | g4 c5 e5 g5 e5:4 | g#4 b4 e5 d5 b4 g#4 e4 g#4 | a4:4 a4:4',
  B='e5:2 a5 g5 e5:2 c5:2 | d5:2 g5 f5 d5:2 b4:2 | c5:2 f5 e5 c5:2 a4:2 | b4 c5 d5 b4 g#4:4 | a5:2 a5 g5 e5:2 g5:2 | f5:2 f5 e5 d5:2 f5:2 | e5 d5 c5 b4 a4 c5 b4 g#4 | a4:4 a4:4',
  a='Am Dm/G C Dm/E Am C E Am', b='Am G F E Am Dm Am/E Am', i='Am Dm E Am',
  l='hand lute | 0b 2s 4f 6s', bs='arp bstac 40-57 r1 | 0:0 4:1 | 0:0 4:1 6:2', gs='arp gstac 45-62 r1 | 2:1 6:2 | 2:2 5:1 6:2', ps='arp psaltery 64-86 r2 | - | 4:1 5:2 6:3 7:4 | - | 4:4 5:3 6:2 7:1',
  k='kit frame 0:.6 4:.5 ; sticks 2:.25 6:.3', k2='kit frame 0:.75 3:.25 4:.6 7:.25 ; sticks 2:.35 6:.4 ; clap 2:.25 6:.35 ; sleigh 0:.2 2:.15 4:.2 6:.25', f='kit sticks 0:.45 1:.4 2:.5 3:.5 4:.6 5:.6 6:.8 ; frame 0:.7 2:.6 4:.7 6:.9 ; clap 6:.4',
  form='''
  i : - / bs k / dyn=.7
  A : bassoon-1 / bs k / 
  A : fiddle / l bs k / fill=f
  B : tin / l gs k2 / bass=bass:0,4
  A : pipes / bs k / drone=cello:a2,e3
  B : fiddle+viola-1 / l ps k2 / bass=bass:0,4 fill=f
  A : tuba-1+pluck / gs k / orn=.05
  B : recorder / l gs k2 / walk
  A : fiddle+clarinet-1 / l bs ps k2 / bass=bass:0,4 fill=f
  B+2 : fiddle+tin / l gs bs k2 / walk pad=soft
  A+2 : violins+trumpet-1 / l bs ps k2 / bass=bass:0,4 pad=low ans=horn:52-64 fill=f
  A+2 : fiddle+tin+recorder / l gs bs k2 / walk pad=low
  A : bassoon-1 / bs k / dyn=.75''', end='lute', roll=.02)

piece('winterhold-19', 'Letters Tied to a Goose', 'south in October; answers, if any, in April',
  speed=.33, size=8, beat=2, key='G major', hall=(2.2, .95), sway=.08, orn=.2, slow=1.5, air=1.,
  A='d4:2 g4:2 b4:3 a4 | g4:4 e4:4 | c5:2 b4:2 a4:3 g4 | d5:8 | e5:3 d5 b4:4 | c5:3 b4 g4:4 | a4:2 b4:2 a4:2 f#4:2 | g4:8',
  B='g5:3 f#5 e5:4 | d5:3 e5 b4:4 | c5:2 e5:2 g5:3 e5 | d5:8 | e5:3 f#5 g5:4 | b4:3 d5 g4:4 | c5:2 b4:2 a4:2 c5:2 | b4:8',
  a='G Em Am G/D C C/Em D G', b='Em G C G Em G Am/D G', i='G Em C D',
  gt='arp gut 43-67 r3 | 0:0 1:1 2:2 3:3 4:2 6:1 | 0:0 2:2 3:3 5:2 6:1', hp='arp harp 43-79 r5 | 0:0 2:2 4:4 6:5 | 0:0 1:1 2:3 4:5', ps='arp psaltery 67-86 r4 | - | 4:1 6:2 | - | 2:3 5:2',
  k='kit frame 0:.25 4:.13 | -', k2='kit frame 0:.4 3:.15 4:.28 ; sleigh 2:.1 6:.13 ; tap 6:.13',
  form='''
  i : - / gt / wind dyn=.55
  A : ~tenor / gt / 
  A : ~recorder-1+viola / gt ps k / bass
  B : ~tin-1 / hp gt k / bass pad=soft
  A : ~cello / gt ps k / bass pad=high with=B@~low_rec
  B : ~violins / hp gt k2 / bass pad=low ans=horn:52-64
  A : ~fiddle+viola / hp ps k2 / bass pad=soft 2nd=clarinet
  A : ~tenor / gt / dyn=.65 wind''', end='gut', roll=.15)

piece('winterhold-20', 'The Shield Wall Hums', 'to keep warm; to keep time; to keep from thinking',
  speed=.225, size=8, beat=4, key='D minor', hall=(2., .9), orn=.0,
  A='d4:4 a4:4 | g4:2 f4:2 e4:4 | f4:4 c5:4 | a4:8 | d5:4 c5:2 a4:2 | bb4:2 a4:2 g4:4 | f4:2 e4:2 g4:2 c4:2 | d4:8',
  B='a4:4 d5:4 | c5:2 bb4:2 a4:4 | g4:4 bb4:4 | a4:8 | f5:4 e5:2 c5:2 | d5:2 c5:2 bb4:4 | a4:2 g4:2 e4:2 c#4:2 | d4:8',
  a='Dm C F F Dm Gm C Dm', b='Dm F Gm Dm F Bb A Dm', i='Dm C Bb A',
  hm='arp cello 38-50 r3.6 | 0:0 4:1', o='arp cspic 45-60 r1 | 0:0 2:0 3:0 4:1 6:0 7:0 | 0:0 2:0 3:1 4:2 6:1', br='stab bone:46-58 horn:53-65 | 0:.7 | 4:.5 6:.5', hp='arp concert 38-74 r4 | 0:0 1:1 2:2 3:3 4:4 6:3',
  k='kit giant 0:.6 3:.3 4:.45', k2='kit giant 0:.75 3:.4 4:.55 6:.3 ; rim 2:.25 6:.35 7:.2 ; frame 0:.5 4:.4', k3='kit giant 0:.9 3:.5 4:.7 6:.45 ; rope 0:.45 2:.35 3:.3 4:.45 6:.45 7:.35 ; clap 4:.35 ; tamb 2:.2 6:.3',
  form='''
  i : - / k hm / dyn=.65
  A : ~tenor / hm k / 
  A : ~tenor+low_rec / hm k / drone=cello:d2,a2
  B : ~horn / hm o k2 / 
  A : ~bassoon+viola / o k2 / bass=bass:0,4
  B : ~cello / hp k / pad=high bass dyn=.8
  A : ~horn+bone / o br k3 / bass=bass:0,4
  B : ~violins+horn / o hp k3 / bass=bass:0,4 pad=low
  A : ~tenor+clarinet / hm hp k / with=B@~viola dyn=.85
  B+2 : ~violins+trumpet-1 / o br hp k3 / bass=bass:0,4 pad=wide
  A+2 : ~horn+trumpet-1+violins / o br k3 / bass=bass:0,4 pad=brass
  A : ~tenor / hm k / dyn=.65''', end='concert', roll=.1)

piece('winterhold-21', 'The Longship Sleeps in the Barn', 'upside down, full of hens, dreaming of England',
  speed=.33, size=6, beat=2, key='D dorian', hall=(2.3, .95), sway=.07, orn=.15, slow=1.4, air=.9,
  A='d5:3 e5 f5:2 | e5:2 d5:2 a4:2 | c5:3 d5 e5:2 | d5:6 | f5:3 g5 a5:2 | g5:2 f5:2 d5:2 | e5:3 c5 a4:2 | d5:6',
  B='a5:4 g5:2 | f5:3 e5 d5:2 | g5:4 e5:2 | c5:6 | f5:4 a5:2 | g5:3 e5 c5:2 | d5:2 b4:2 g4:2 | a4:6',
  a='Dm Dm C Dm F G Am Dm', b='Dm Dm C Am F C G Am', i='Dm C G Dm',
  hp='arp harp 38-69 r5 | 0:0 1:1 2:2 3:3 4:4 | 0:0 2:2 3:3 5:4', gt='arp gut 45-69 r3 | 0:0 2:1 4:2 | 0:0 1:1 2:2 4:3', dr='arp cello 38-55 r5 | 0:0 | 0:1', bn='arp horn 45-60 r4 | - | 0:0 4:1 | - | 0:1',
  k='kit mallet 0:.25 | mallet 4:.14', k2='kit giant 0:.4 4:.22 ; frame 2:.13 4:.18 ; shake 0:.09 3:.07',
  form='''
  i : - / hp / wind dyn=.55
  A : ~viola / hp k / wind
  A : ~tenor / gt hp k / 
  B : ~horn / hp k / bass pad=soft
  A : ~clarinet / gt dr k / 
  B : ~violins / hp gt k2 / bass pad=low
  A : ~cello / gt bn k / pad=high dyn=.9
  B : ~trumpet-1 / hp gt k2 / bass pad=wide
  A+3 : ~violins+viola / hp gt dr k2 / bass pad=low
  A : ~viola+horn-1 / hp k / wind dyn=.75''', end='harp', roll=.13)

piece('winterhold-22', 'Axe-Throwing, Ladies’ Final', 'the beam above the door has never recovered',
  speed=.16, size=8, beat=2, key='E dorian', lilt=(0, .08), hall=(1.4, 1.), orn=.35,
  A='e5 g5 f#5 e5 b4:2 e5:2 | d5 e5 f#5 d5 a4:4 | e5 g5 f#5 e5 b5:2 a5:2 | g5 f#5 e5 d5 e5:4 | b5 a5 g5 f#5 g5:2 e5:2 | a5 g5 f#5 e5 f#5:2 d5:2 | c#5 d5 e5 c#5 a4 b4 c#5 d5 | e5:4 b4:4',
  B='b4 e5 g5 b5 a5 g5 f#5 e5 | a4 d5 f#5 a5 g5 f#5 e5 d5 | b5:3 a5 g5:2 e5:2 | c#5:3 e5 a5:4 | b5:2 b5 a5 g5 a5 b5 g5 | a5:2 a5 g5 f#5 g5 a5 f#5 | e5:2 c#5 e5 d5:2 f#5:2 | e5:4 b4:4',
  a='Em D Em Em Em D A Em', b='Em D Em A Em D A/Bm Em', i='Em D A Em',
  l='hand lute | 0b 2s 3s.4 4f 6s 7s.4', cs='arp cspic 40-55 r1 | 0:0 3:0 4:1 6:0', pl='arp gut 52-74 r1.5 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', br='stab hstac:52-64 bstac:47-59 | - | - | - | 4:.7 6:.6',
  k='kit frame 0:.55 3:.3 4:.4 6:.3', k2='kit giant 0:.7 4:.5 ; frame 2:.4 3:.25 6:.45 7:.25 ; clap 2:.3 6:.4 ; tamb 0:.17 2:.2 4:.17 6:.25', f='kit frame 0:.6 1:.4 2:.6 3:.5 4:.7 5:.6 6:.8 7:.8 ; clap 4:.4 6:.5',
  form='''
  i : - / cs k / dyn=.7
  A : pipes / k / drone=cello:e2,b2
  A : fiddle / l cs k / bass=bass:0,4 fill=f
  B : fiddle+tin / l pl k2 / bass=bass:0,4
  A : clarinet / l cs k / bass=bass:0,4
  B : tenor / l pl k / bass=bass:0,4 fill=f
  A : bone-1>fstac>gstac>tuba / k cs / orn=.05
  B : recorder+pluck / l pl k2 / bass=bass:0,4
  A : ~cello+viola / l cs k / pad=high dyn=.9 fill=f
  B : violins+trumpet-1 / l pl k2 / bass=bass:0,4 pad=soft
  A+5 : fiddle+tin / l cs br k2 / bass=bass:0,4 fill=f
  B+5 : violins+fiddle / l pl cs k2 / bass=bass:0,4 pad=low
  A+5 : fiddle+recorder+clarinet-1 / l cs br k2 / bass=bass:0,4 fill=f
  A : pipes+fiddle / l k2 / drone=cello:e2,b2''', end='lute', roll=.02)

piece('winterhold-23', 'The Seer Drops Her Runes in the Stew', 'the future is mostly carrots',
  speed=.225, size=8, beat=2, key='A phrygian', hall=(1.7, .95), sway=.02, orn=.25,
  A='a4:2 bb4 a4 e5:2 d5:2 | c5:2 d5 c5 bb4:4 | g4:2 a4 bb4 d5:2 c5:2 | a4:6 -:2 | e5:2 f5 e5 a5:2 g5:2 | f5:2 g5 f5 d5:4 | c5:2 bb4 a4 g4:2 bb4:2 | a4:6 -:2',
  B='d5:4 f5:2 a5:2 | g5:3 f5 e5:4 | c5:4 e5:2 g5:2 | f5:3 e5 d5:4 | bb4:4 d5:2 f5:2 | e5:3 d5 c5:4 | d5:2 c5:2 bb4:2 g4:2 | a4:8',
  a='Am Bb Gm Am Am Dm Gm Am', b='Dm C C Dm Bb Am Gm Am', i='Am Bb Gm Am',
  gt='arp gut 45-67 r2 | 0:0 2:1 3:2 6:1 | 0:0 1:1 4:2 6:1', bn='arp bassoon 41-57 r1 | 0:0 4:1 6:0', vt='arp vtrem 57-74 r2.5 | - | 4:1 | - | 4:2', mb='arp marimba 52-73 r1 | 0:0 1:1 2:2 4:1 5:3 6:2 | 1:1 2:3 4:2 7:1',
  k='kit slot 0:.17 3:.12 6:.15 ; frame 0:.3 4:.18', k2='kit frame 0:.55 3:.25 4:.4 7:.18 ; slot 2:.15 5:.13 6:.2 ; shake 0:.15 2:.13 4:.16 6:.14 ; tamb 2:.12 6:.17',
  form='''
  i : - / gt k / dyn=.6
  A : low_rec / gt k / 
  A : bassoon / gt vt k / 
  B : ~viola / mb gt k / bass=bass:0,4 pad=soft
  A : pluck+recorder / gt bn k2 / 
  B : ~horn-1 / mb gt k2 / bass=bass:0,4 pad=high
  A : tuba>clarinet>pizz>ocarina / gt k / orn=.05
  B : ~cello / mb k / bass=bass:0,4 pad=soft
  A+3 : fiddle / gt mb bn k2 / 
  B+3 : ~violins / mb gt k2 / bass=bass:0,4 pad=low
  A : low_rec / gt k / dyn=.7''', end='gut', roll=.07)

piece('winterhold-24', 'Snowed In with the In-Laws', 'day four; the songs are getting pointed',
  speed=.176, size=8, beat=2, key='G major', lilt=(0, .15), hall=(1.3, 1.), orn=.3,
  A='d5:2 b4 d5 g5:2 f#5 e5 | d5 e5 d5 b4 g4:4 | a4:2 c5 e5 d5:2 b4:2 | a4 b4 a4 g4 e4:4 | d5:2 b4 d5 g5:2 a5 b5 | c6 b5 a5 g5 e5:4 | d5 b5 a5 g5 f#5 e5 d5 f#5 | g5:4 -:4',
  B='e5:2 g5 e5 c5:2 e5:2 | d5 g5 b5 g5 d5:4 | e5:2 c#5 e5 a5:2 g5:2 | f#5 a5 f#5 e5 d5:4 | e5:2 g5 b5 c6:2 b5 a5 | b5 g5 e5 g5 b4:4 | c5 e5 a5 g5 f#5 d5 e5 f#5 | g5:4 d5:4',
  a='G G Am Am G C D G', b='C G A D C Em Am/D G', i='G C D G',
  l='hand lute | 0b 2s 4f 6s 7s.4', ha='arp clarinet 55-72 r1 | 2:1 6:1 7:2 | 2:2 5:1 6:3', pz='arp pizz 38-55 r1 | 0:0 4:1', hp='arp harp 50-79 r2 | 0:0 1:1 2:2 3:3 4:4 6:3',
  k='kit tap 2:.3 6:.35 ; frame 0:.4 4:.25', k2='kit frame 0:.65 3:.25 4:.5 ; tap 2:.35 6:.4 7:.18 ; tamb 2:.2 4:.13 6:.25 ; shake 0:.15 2:.15 4:.15 6:.15', f='kit tap 0:.4 1:.3 2:.5 3:.4 4:.5 5:.5 6:.7 7:.5 ; clap 4:.3 6:.45',
  form='''
  i : - / pz k / dyn=.65
  A : fiddle / l pz k / 
  A : recorder+fiddle / l pz k / fill=f
  B : recorder / l ha k2 / walk
  A : bassoon+pluck / l k / bass=bass:0,4
  B : ~horn / hp pz k / pad=soft fill=f
  A : tin>tuba>clarinet>bone / k pz / orn=.1
  B : ~cello / hp l k / pad=high dyn=.9
  A : clarinet+recorder / l pz k2 / walk fill=f
  B+5 : violins / l hp ha k2 / walk pad=soft
  A+5 : fiddle+tin / l pz hp k2 / bass=bass:0,4 fill=f
  A : fiddle / l pz k / dyn=.8''', end='lute', roll=.03)

piece('winterhold-25', 'The Hearth Goes Down to One Red Eye', 'it watches until everyone is asleep, then it sleeps',
  speed=.37, size=8, beat=2, key='C major', hall=(2.5, .95), sway=.08, orn=.1, slow=1.6, air=1.1,
  A='g4:3 a4 c5:4 | b4:2 a4:2 g4:4 | e4:3 g4 a4:4 | g4:8 | c5:3 d5 e5:4 | d5:2 c5:2 a4:4 | g4:2 a4:2 d5:2 b4:2 | c5:8',
  B='e5:4 d5:2 c5:2 | a4:4 c5:4 | f5:4 e5:2 c5:2 | d5:8 | e5:4 g5:2 e5:2 | d5:3 c5 a4:4 | b4:2 d5:2 c5:2 b4:2 | c5:8',
  a='C G Am C C F Dm/G C', b='C F F G C Dm G C', i='C F Am G',
  gt='arp gut 43-67 r4 | 0:0 1:1 2:2 3:3 4:4 6:2 | 0:0 2:2 3:3 5:1 6:2', hp='arp harp 43-76 r5 | 0:0 2:2 4:4 | 0:0 3:3 5:5', vl='arp cello 40-57 r5 | 0:0 | 0:1 4:0', gk='arp glass 72-86 r8 | - | 2:1 | - | -',
  k='kit shack 0:.07 5:.05 | shack 3:.06', k2='kit frame 0:.22 4:.13 ; shack 2:.06 7:.06',
  form='''
  i : - / gt / dyn=.5
  A : ~cello / gt k / 
  A : ~low_rec / gt vl k / 
  B : ~clarinet / hp gt k / bass pad=soft
  A : ~viola / gt gk / bass pad=glass
  B : ~violins / hp gt k2 / bass pad=low ans=horn:48-60
  A : ~oboe+cello-1 / gt hp vl k / bass
  A : ~cello / gt / dyn=.6''', end='gut', roll=.17)

piece('winterhold-26', 'The Sword on the Empty Throne', 'a horn asks, the benches answer; by the fire somebody still sets a place for the king',
  film=True, speed=.29, size=8, beat=2, key='D minor', hall=(2.8, 1.), orn=.15, sway=.05, slow=1.6,
  O='d4:3 a4:5 | -:2 g4:2 f4:2 e4:2 | f4:3 c5:5 | -:2 bb4:2 a4:2 g4:2 | a4:8',
  A='d4:3 a4 g4:2 f4:2 | f4:3 e4 d4:4 | f4:3 c5 bb4:2 a4:2 | g4:6 a4:2 | bb4:3 d5 c5:2 bb4:2 | a4:3 g4 f4:4 | g4:2 f4:2 e4:2 c4:2 | d4:2 e4:2 f4:2 g4:2 | a4:6 -:2',
  B='d4:2 d4 e4 f4:2 d4:2 | g4:2 f4 e4 d4:4 | f4:2 f4 g4 a4:2 f4:2 | c5:2 bb4 a4 g4:4 | a4:2 a4 bb4 c5:2 a4:2 | d5:3 c5 bb4:4 | c5:2 bb4 a4 g4:2 bb4:2 | a4:8 | bb4:3 a4 g4:2 d4:2 | a4:3 g4 f4:2 d4:2 | g4:2 f4:2 e4:2 c#4:2 | d4:6 -:2',
  C='a4:3 g4 f4:4 | c5:3 d5 c5:4 | bb4:3 a4 g4:2 d4:2 | c4:2 d4:2 e4:4 | f4:3 g4 a4:4 | d5:3 c5 a4:4 | g4:2 a4:2 bb4:2 d5:2 | c5:8 | a4:3 g4 f4:2 d4:2 | g4:4 e4:4',
  D='d4:3 a4 g4:2 f4:2 | e4:2 f4:2 g4:2 e4:2 | a4:3 e5 d5:2 c5:2 | b4:2 c5:2 d5:2 b4:2 | c5:3 g5 f5:2 e5:2 | d5:2 e5:2 f5:2 d5:2 | e5:4 f5:4 | e5:4 c#5:4',
  E='-:8 | -:8 | a3:4 c4:4 | d4:4 g3:4 | c4:3 g4 f4:2 e4:2 | d4:4 bb3:2 a3:2 | a3:4 a3:4 | g3:4 a3:4',
  F='f4:4 d4:4 | a4:4 f4:4 | a4:4 f4:4 | e4:4 c5:4 | d5:4 g4:2 bb4:2 | c5:4 a4:4 | e4:4 e4:4 | f4:4 e4:4 | f4:8',
  G='d4:3 a4:5 | -:2 g4:2 f4:2 e4:2 | d4:8',
  o='Dm Dm F Gm A', a='Dm Dm/Bb F C Gm F/Dm C/Am Bb/C Dm', b='Dm Gm/Bb F C F Bb Gm/C7 F Gm Dm/Bb A7 Dm', c='F F/Am Gm C Dm Dm7 Gm/Bb C/F Bbmaj7 C', d='Dm C Am G C Bb/Dm A5/Dm A7', g='Dm Gm/C D',
  h='arp concert 38-74 r5 | 0:0 2:2 3:3 4:4 6:3 | 0:0 1:1 2:2 4:4 5:3 6:5', fire='arp harp 50-79 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3 7:2 | 0:1 2:3 3:4 4:5 6:4', low='arp cspic 45-62 r1 | 0:0 1:0 2:2 3:0 4:1 5:0 6:2 7:1 | 0:0 1:0 2:1 3:2 4:0 5:0 6:2 7:3',
  up='arp vspic 62-81 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2 | 0:1 1:2 2:3 3:2 4:4 5:3 6:2 7:1', br='stab hstac:50-62 bstac:38-50 | 0:1 3:.6 4:.8 | 0:1 4:.8 6:.5 7:.7',
  k='kit drum 0:1 4:.7 ; rope 2:.35 3:.25 6:.45 7:.3 | drum 0:1 3:.4 4:.7 ; rope 2:.35 6:.5 7:.4', k2='kit giant 0:1 4:.6 ; drum 0:.8 3:.5 4:.8 ; rope 1:.2 2:.45 3:.3 5:.2 6:.5 7:.4 ; tamb 2:.4 6:.5 | giant 0:1 3:.4 6:.6 ; drum 0:.8 4:.8 ; rope 2:.45 3:.3 6:.5 7:.5 ; tamb 2:.4 6:.5', slowk='kit giant 0:.6 ; frame 4:.3', f='kit giant 0:.8 4:.9 6:.8 ; drum 0:.7 2:.6 4:.8 5:.6 6:.9 7:1 ; rope 4:.3 5:.4 6:.5 7:.6',
  form='''
  O : ~horn-1 / - / drone=drone:d2 wind tempo=.8 dyn=.45>.7 hold=2
  A : ~cello-1 / h / pad=dark dyn=.6>.85
  B : hstac-1+bassoon / low k / bass=bass:0,4 dyn=.7>1 fill=f
  B : violins+oboe / low br k2 / bass=bass:0,4 pad=low ans=bone:45-57 dyn=1>1.15 rit=.35
  C : ~clarinet>~warm / fire / bass pad=soft tempo=.82 dyn=.65 every=4 ans=cello:46-58 rit=.3 hold=2
  D : ~viola>~violins / low / with=E@~cello pad=trem every=2 dyn=.55>1.1 swell gliss=concert rit=.25
  A : ~violins+trumpet / up low br k2 / bass=bass:0,4 pad=brass with=F@~viola dyn=1.15>1.25 tempo=.94 fill=f rit=.4
  G : ~horn-1 / h slowk / drone=cello:d2,a2 tempo=.72 dyn=.6>.4 hold=2''', end='kettle:d2 horn:a3,d4 viola:f#4 cello:d3 bass:d2 concert:d2,a2,d3,f#3,a3,d4', roll=.09)

piece('winterhold-27', 'An Oath over the Long Fire', 'the drums start outside in the snow; one fiddle speaks for the dead, then every bench stands up',
  film=True, speed=.21, size=8, beat=2, key='D minor', hall=(3., 1.), orn=.35, sway=.03, slow=1.6, air=1.,
  A='d4:6 a4:2 | g4:4 f4:4 | e4:6 c4:2 | d4:8 | d4:6 a4:2 | c5:4 bb4:4 | a4:6 f4:2 | g4:8 | bb4:6 a4:2 | g4:4 bb4:4 | a4:6 f4:2 | d4:8 | g4:4 f4:4 | e4:4 c4:4 | d4:8 | d4:8',
  E='a4:8 | bb4:4 d5:4 | g4:8 | f4:8 | f5:8 | f5:4 d5:4 | c5:8 | e5:8 | d5:8 | d5:8 | f5:8 | f5:4 d5:4 | d5:4 bb4:4 | g4:8 | a4:8 | a4:8',
  B='a4:3 bb4 a4:2 g4 f4 | g4:3 a4 f4:2 d4:2 | f4:2 g4 a4 c5:2 a4:2 | g4:6 e4 f4 | a4:3 c5 d5:3 c5 | a4:2 g4:2 f4:2 d4:2 | e4:2 f4:2 g4:2 e4:2 | d4:8 | d5:3 e5 f5:2 e5 d5 | c5:3 d5 a4:4 | bb4:2 a4:2 g4:2 f4 e4 | d4:8',
  C='d4 d4 a4 d4 f4 d4 e4 f4 | g4 d4 bb4 a4 g4:2 f4:2 | e4 c4 g4 c4 e4 c4 d4 e4 | f4 e4 d4 c4 d4:4 | d4 d4 a4 d4 f4 g4 a4 c5 | bb4:2 a4:2 g4:2 f4:2 | g4 a4 bb4 a4 g4 f4 e4 c4 | d4:6 -:2',
  D='a4:4 f4:4 | g4:4 e4:4 | f4:4 d4:4 | e4:8 | f4:4 a4:4 | c5:4 bb4:4 | a4:4 g4:4 | a4:8',
  i='D5 D5 Bb C D5 D5 Bb C', a='Dm Gm/Bb C Dm Dm F/Bb F C Bb Gm Dm Bb Gm/Bb C D5 D5', b='Dm Dm F C Dm Dm C Dm Dm F Gm Dm', c='Dm Gm C Bb/Dm Dm Bb C Dm', d='Dm C Bb Am F F/Bb F/C A', z='D5 Bb C D5',
  low='arp cspic 38-57 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1 | 0:0 1:0 2:1 3:0 4:2 5:1 6:0 7:1', deepr='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 6:1', mid='arp aspic 57-74 r1 | 0:0 1:1 2:2 3:1 4:3 5:1 6:2 7:1',
  hits='stab tstac:33-45 bstac:45-56 hstac:53-65 | 0:1 3:.8 6:.9 | 0:1 6:.8', hp='arp concert 38-70 r6 | 0:0 2:2 4:3 6:4 | 0:0 3:3 6:2',
  far='kit war 0:.6 ; sub 0:.4 | - | war 0:.6 6:.35 | -', k='kit war 0:1 3:.6 6:.75 ; clack 2:.3 4:.45 5:.25 7:.35 | war 0:.9 3:.6 ; tenors 5:.4 6:.6 7:.5 ; clack 2:.3 4:.45', k2='kit war 0:1 3:.7 6:.85 ; sub 0:.6 ; tenors 1:.3 2:.5 4:.5 5:.35 7:.5 ; clack 0:.4 2:.4 4:.6 6:.4 | war 0:1 3:.7 4:.5 6:.85 ; sub 0:.6 ; tenors 1:.3 2:.5 5:.5 7:.6 ; clack 2:.4 4:.6 6:.4 7:.35',
  f='kit war 0:.9 2:.7 4:.9 6:1 7:1 ; tenors 0:.5 1:.5 2:.6 3:.6 4:.7 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / far / drone=ground:d2 wind dyn=.35>.6 tempo=.9 swell=scrape
  B : fiddle / far hp / drone=viola:d3,a3 pad=dark+hum dyn=.6>.85 tempo=.82 rit=.4 hold=2
  A : ~cello-1+~men-1 / low deepr k / pad=dark dyn=.75>.95
  C : fiddle+cspic-1 / low deepr k / bass=bass:0,4 dyn=.85>1 fill=f
  C : ~violins+fiddle / low mid deepr k2 hits / bass=bass:0,4 pad=choir dyn=1>1.15 fill=f swell=thunder rit=.3 hold=1
  D : ~maids+~clarinet-1 / hp / pad=soft+hum tempo=.7 dyn=.5>.7 orn=0 swell=thunder rit=.3
  A+2 : ~men-1+~cello-1+~violins+~bone-1 / low mid deepr k2 hits / bass=tuba pad=low with=E@~viola+~women dyn=1.05>1.3 fill=f rit=.35
  z+2 : - / far hp / drone=ground:e2 wind dyn=.6>.35 tempo=.8''', end='war: sub: ground:e2 cello:b2 horn:b3 viola:e4 men:e3,b3 women:e4,b4 concert:e2,b2,e3,b3,e4', roll=.05)

piece('winterhold-28', 'The Piper Stayed Behind on the Pass', 'the others went down with the wounded; he said he would follow when the tune was finished',
  film=True, speed=.2, size=8, beat=2, key='B mixo', hall=(3., .9), orn=0, sway=.02, slow=1.6, air=1.,
  A='b4:4 c#5:2 d#5:2 | f#5:6 e5:2 | d#5:3 c#5 b4:4 | a4:8 | b4:4 d#5:2 f#5:2 | g#5:4 f#5:4 | e5:3 d#5 c#5:4 | b4:8',
  B='b4:2 b4 d#5 f#5:2 f#5 g#5 | a5:2 g#5 f#5 e5:2 d#5 c#5 | d#5:2 d#5 e5 f#5:2 d#5 b4 | c#5:2 a4 c#5 e5:4 | b4:2 b4 d#5 f#5:2 f#5 g#5 | a5:2 f#5 a5 b5:2 a5 g#5 | f#5:2 e5 d#5 c#5:2 a4 c#5 | b4:8',
  C='b4:4 a4:4 | g#4:4 e4:4 | f#4:4 d#4:4 | e4:6 c#4:2 | b4:4 a4:4 | g#4:4 b4:4 | c#5:4 a4:4 | b4:8',
  E='f#5:8 | d#5:8 | f#5:4 d#5:4 | e5:8 | f#5:8 | g#5:4 f#5:4 | e5:8 | f#5:8',
  i='B5 B5 A B5', a='B B B A B E/B A B', b='B A/E B A B A/B B/A B', c='B/A E B E/A B/A E A B', z='B A B B5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 6:0 | 0:0 3:0 6:1', low='arp cspic 42-61 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1', hp='arp concert 47-75 r6 | 0:0 2:2 4:3 6:4 | 0:0 3:3 6:2',
  far='kit sub 0:.1 | - | war 0:.2 6:.14 | -', call='kit war 0:.7 3:.4 6:.5 ; rope 2:.3 4:.4 5:.3 7:.4 | war 0:.8 3:.5 4:.4 6:.6 ; rope 2:.4 3:.3 4:.5 5:.4 6:.5 7:.6',
  k='kit war 0:1 3:.6 6:.7 ; rope 2:.35 3:.2 4:.5 6:.3 7:.4 | war 0:1 3:.6 ; tenors 5:.4 6:.5 7:.5 ; rope 2:.35 4:.5 6:.4', k2='kit war 0:1 3:.7 6:.9 ; sub 0:.6 ; tenors 1:.3 2:.5 4:.5 7:.5 ; rope 2:.45 3:.3 4:.6 5:.3 6:.4 7:.5 | war 0:1 3:.7 4:.5 6:.9 ; sub 0:.6 ; tenors 1:.3 2:.5 5:.5 7:.6 ; rope 2:.45 4:.6 5:.4 6:.5 7:.6',
  f='kit war 0:1 2:.7 4:.9 6:1 7:1 ; tenors 0:.5 1:.6 2:.6 3:.7 4:.8 5:.8 6:.9 7:1 ; sub 0:.6',
  form='''
  i : - / far / drone=bag:b2 wind dyn=.4>.6 tempo=.8
  A : chanter / far / drone=bag:b2 wind tempo=.72 dyn=.7
  A : chanter / far hp / drone=bag:b2 pad=hum tempo=.78 dyn=.75>.85 rit=.2
  C : ~men-1 / bas k / bass=bass:0,4 dyn=.8>.95 fill=f
  B : chanter / bas k / drone=bag:b2 bass=bass:0,4 dyn=.9>1
  B : chanter / bas low k2 / drone=bag:b2 pad=low bass=bass:0,4 dyn=1>1.1 fill=f rit=.3 hold=2
  C : ~maids>~viola / hp / pad=hum tempo=.72 dyn=.45>.6
  i : - / call bas / drone=bag:b2 dyn=.6>1. swell=thunder
  B : chanter+~viola-1 / bas low k2 / drone=bag:b2 pad=low bass=bass:0,4 dyn=1.05>1.15 fill=f
  A : chanter+~cello-1 / bas low k2 / drone=bag:b2 pad=low+choir with=E@~women+~viola tempo=.88 dyn=1.15>1.3 rit=.4
  z : - / far / drone=bag:b2 wind dyn=.55>.3 tempo=.8''', end='sub: ground:b1 men:b2,f#3 maids:d#4,f#4,b4', roll=.05)

piece('winterhold-29', 'Beacon to Beacon, All Night Long', 'a spark on the far ridge, then ours, then theirs behind us; by dawn the whole north is awake and saddling up',
  film=True, speed=.165, size=12, beat=3, key='A dorian', hall=(2.7, .95), orn=.1, sway=.02, slow=1.6, air=2.5,
  A='a4:3 e4:3 a4:3 b4:3 | c5:6 b4:3 a4:3 | g4:3 b4:3 d5:3 b4:3 | a4:9 -:3 | c5:3 e5:3 d5:3 c5:3 | b4:6 g4:6 | f#4:3 a4:3 b4:3 g4:3 | a4:9 -:3',
  B='e5:9 d5:3 | c5:6 e5:6 | d5:9 b4:3 | g4:6 b4:6 | a4:6 c5:6 | f#5:6 e5:3 d5:3 | e5:6 d5:3 b4:3 | a4:9 -:3',
  C='a4 b4 c5 e5 c5 b4 a4 b4 c5 a4:3 | g4 a4 b4 d5 b4 a4 g4 a4 b4 g4:3 | a4 b4 c5 e5 c5 a4 f#4 a4 d5 f#5 e5 d5 | e5 d5 b4 g4 a4 b4 a4:3 -:3',
  E='c5:12 | a4:6 c5:6 | b4:12 | g4:12 | e4:12 | a4:12 | g4:6 g4:6 | e4:12',
  i='A5 A5 G A5', a='Am Am G Am Am G D/G Am', b='Am Am G G Am D Em/G Am', c='Am G Am/D G/Am', z='Am G A5 A5',
  bas='arp bspic 28-43 r1 | 0:0 3:0 5:0 6:0 9:0 11:1 | 0:0 3:0 6:0 8:0 9:1 11:0', low='arp cspic 43-60 r1 | 0:0 2:1 3:0 5:1 6:2 8:1 9:0 11:1', mid='arp aspic 55-72 r1 | 0:0 1:1 2:2 3:1 4:2 5:3 6:2 7:1 8:0 9:1 10:2 11:1', zi='arp zither 57-76 r3 | 0:0 3:2 6:3 9:4 | 0:0 3:1 6:3 8:2 9:4',
  far='kit giant 0:.4 ; shake 0:.08 6:.08 | tap 9:.25 11:.2', k='kit frame 0:1 5:.4 6:.75 11:.4 ; tap 2:.3 3:.4 8:.3 9:.45 ; sleigh 3:.1 9:.12 | frame 0:1 3:.4 6:.75 9:.5 ; tap 2:.3 5:.35 8:.3 11:.35 ; sleigh 3:.1 9:.12',
  k2='kit war 0:1 5:.5 6:.85 11:.55 ; sub 0:.6 ; tenors 2:.45 3:.55 8:.5 9:.6 ; clap 3:.4 9:.5 ; frame 0:.4 6:.4 | war 0:1 3:.5 6:.85 9:.65 ; sub 0:.6 ; tenors 2:.45 5:.6 8:.5 10:.5 11:.7 ; clap 3:.4 9:.5', f='kit war 0:1 3:.8 6:1 9:1 ; tenors 0:.5 1:.4 2:.5 3:.7 5:.6 6:.8 7:.6 8:.8 9:.9 10:.9 11:1 ; sub 0:.7',
  form='''
  i : - / far / wind drone=ground:a1 dyn=.45>.6
  A : tenor / far / wind drone=ground:a1 dyn=.6>.7 tempo=.85
  A : ~low_rec+~viola-1 / k zi / bass=bass:0,6 dyn=.75>.85
  C : fiddle / k zi bas / dyn=.9>.95
  C : fiddle+recorder / k bas low / dyn=.95>1.05 fill=f
  B : ~women / k2 bas low / pad=low with=E@~men-1 dyn=1.05>1.15 fill=f rit=.3 hold=6
  A : ~cello-1 / far / wind pad=hum tempo=.7 dyn=.45>.55
  i : - / k bas low / dyn=.6>1.05 fill=f swell=thunder
  C : fiddle+vspic / k2 bas low mid / dyn=1.05>1.15 fill=f
  A : ~men-1+~cello-1 / k2 bas low mid / pad=low with=B@~women dyn=1.15>1.25 fill=f
  B+2 : ~women+~violins / k2 bas low mid / pad=low+choir with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f rit=.45
  z+2 : - / far zi / wind drone=ground:b1 pad=hum dyn=.6>.35 tempo=.85''', end='war: sub: ground:b1 men:b3,f#4 women:b4,d5 cello:b2 fiddle:b4', roll=.02)

piece('winterhold-30', 'Last One Awake Banks the Fire', 'boots in a row, dogs in a heap, snow at the shutters; somebody plays the old one, very low, so as not to wake a single snore',
  film=True, speed=.27, size=6, beat=3, key='D dorian', hall=(2.4, .95), orn=.3, sway=.05, slow=1.8, air=1.,
  A='a4:2 d5 c5:2 a4 | g4:2 a4 f4:3 | e4:2 g4 c5:2 b4 | a4:6 | a4:2 d5 e5:2 f5 | e5:2 c5 d5:3 | c5:2 a4 g4:2 e4 | d4:6',
  B='f5:3 e5:2 d5 | c5:3 a4:3 | b4:2 c5 d5:2 b4 | a4:6 | f5:3 g5:2 f5 | e5:2 c5 a4:3 | b4:2 a4 g4:2 e4 | d4:6',
  E='a4:6 | f4:3 e4:3 | g4:6 | e4:6 | a4:6 | g4:3 f4:3 | d4:3 e4:3 | f4:6',
  i='Dm C G Dm', a='Dm F C Am Dm C/Dm F/C Dm', b='Dm F G Am Dm C/Am G/C Dm', z='Dm C D5 D5',
  gt='arp gut 45-67 r5 | 0:0 1:2 2:3 3:1 4:3 5:2 | 0:0 1:1 2:2 3:3 4:2 5:1', hp='arp harp 43-76 r6 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:2 3:3 5:4', ce='arp cello 38-55 r5 | 0:0 3:1', zi='arp zither 60-79 r5 | - | 2:3 4:2 | - | 1:2 5:4',
  one='kit tap 0:.16 3:.1', k='kit frame 0:.5 3:.3 ; tap 2:.15 5:.18', k2='kit frame 0:.75 3:.5 ; sub 0:.4 ; tap 1:.18 2:.22 4:.18 5:.25',
  form='''
  i : - / gt / dyn=.45>.55
  A : ~low_rec / gt / dyn=.6>.7
  A : fiddle-1 / gt ce / dyn=.7>.8 rit=.2
  B : ~viola / gt hp ce one / dyn=.75>.9
  A : fiddle-1+~low_rec / hp gt k / bass with=E@~viola-1 dyn=.85>.95
  B : ~maids / hp k / bass pad=soft with=E@~monks-1 dyn=.9>1.05 rit=.35 hold=3
  A : tenor / gt / dyn=.6>.7 tempo=.92
  B : ~cello-1+~maids / hp gt k2 / bass pad=soft with=E@~monks-1 dyn=1>1.15
  A : ~violins-1+fiddle-1 / hp gt k2 / bass pad=soft with=E@~monks-1 dyn=1.1>.95 rit=.35 hold=3
  B : ~low_rec / gt zi / dyn=.6>.5 tempo=.9
  A : fiddle-1 / gt / dyn=.5>.35 tempo=.85 rit=.5''', end='gut:d2,a2,d3,f3,a3 maids:a4 cello:d2', roll=.18)
