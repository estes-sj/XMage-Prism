"""The sunken temple: thumb pianos, marimba, congas with sand in them, glass, muted horns, and the sea itself."""
from studio import piece

piece('sunken-5', 'Octopus, Locksmith', 'eight tools at once, no fingerprints',
  speed=.18, size=8, beat=2, key='B dorian', lilt=(0, .08), hall=(1.6, .9), orn=.15,
  A='f#4:2 b4 d5 c#5:2 b4 a4 | b4:2 g#4 e4 f#4:4 | f#4:2 b4 d5 f#5:2 e5 d5 | c#5:2 e5 c#5 b4:4 | d5:2 e5 f#5 a5:2 f#5 e5 | c#5:2 a4 c#5 e5:4 | d5 c#5 b4 a4 g#4:2 e4:2 | f#4:6 -:2',
  B='d5:3 d5 c#5 b4 a4 b4 | c#5:3 b4 a4:4 | b4:3 b4 a4 g#4 f#4 g#4 | e4:3 f#4 g#4:4 | f#5:3 f#5 e5 d5 c#5 d5 | e5:3 c#5 a4:4 | g#4 b4 e5 g#5 f#5 e5 d5 c#5 | b4:6 -:2',
  a='Bm E/F#m Bm F#m/Bm D A E F#m', b='Bm A E E Bm A E Bm', i='Bm E Bm F#m',
  m1='arp marimba 47-71 r1 | 0:0 1:2 3:1 4:0 6:3 7:2 | 0:0 2:2 3:3 4:1 6:2', mb='arp mbira 59-81 r2 | 2:1 3:2 5:3 6:4 | 1:2 3:4 4:3 7:1', pz='arp pizz 35-53 r1 | 0:0 3:1 4:0 6:2 | 0:0 3:0 4:1 7:1', xy='arp xylo 71-93 r1 | - | 6:2 7:3 | - | 3:1 4:2 5:3',
  k='kit tumba 0:.9 3:.5 6:.7 ; quinto 2:.5 4:.4 7:.5 ; cabasa 0:.4 2:.5 4:.4 6:.5', k2='kit tumba 0:1 3:.6 6:.8 ; conga 2:.5 4:.6 ; quinto 5:.4 7:.6 ; block 0:.3 3:.4 6:.4 ; cabasa 0:.5 1:.3 2:.6 3:.3 4:.5 5:.3 6:.6 7:.3', f='kit quinto 0:.6 1:.7 2:.5 3:.8 5:.6 6:.9 ; tumba 4:.9 7:.9',
  form='''
  i : - / m1 k / dyn=.6
  A : kstac / m1 pz k / orn=0
  A : clarinet+kstac / m1 pz mb k / orn=.1 fill=f
  B : oboe / mb pz k2 / pad=soft bass=bass:0,6
  A : pluck>marimba>kalimba>gstac / pz k / orn=0
  B : flute+clarinet-1 / m1 mb pz k2 / pad=soft bass=bass:0,6 fill=f
  A : ~mute / m1 / pad=dark sea dyn=.75
  B : tin / m1 pz xy k2 / bass=bass:0,6 ans=cello:47-59
  A : violins+oboe / m1 mb pz xy k2 / bass=bass:0,6 pad=low fill=f
  B : violins+flute+clarinet-1 / m1 mb pz xy k2 / bass=bass:0,6 pad=low
  A : clarinet+pluck / m1 pz k / dyn=.75
  i : - / m1 / dyn=.5''', end='marimba', roll=.03)

piece('sunken-6', 'Whale Road', 'a shape above, wider than the roof; the lamps lean after it',
  speed=.46, size=6, beat=2, key='C# minor', hall=(3., .75), sway=.1, orn=0., air=.5, tail=5,
  A='g#4:4 e4:2 | f#4:3 g#4 c#4:2 | e4:4 b4:2 | g#4:6 | a4:4 c#5:2 | b4:3 g#4 e4:2 | f#4:4 d#4:2 | c#4:6',
  B='c#5:4 e5:2 | d#5:3 c#5 g#4:2 | a4:4 e5:2 | c#5:6 | f#5:4 e5:2 | c#5:3 b4 g#4:2 | a4:4 f#4:2 | g#4:6',
  a='C#m F#m E C#m A E B/B/G# C#m'.replace('G#', 'G#m'), b='C#m G#m A C#m/C#m/E F#m C#m F#m G#m', i='C#m A F#m C#m',
  low='arp btrem 28-40 r5 | 0:0 | -', hp='arp concert 37-80 r6 | 0:0 1:1 2:3 3:4 4:5 | 0:0 2:2 4:4', gl='arp glass 72-86 r6 | 0:1 | - | 3:2 | -', vb='arp vibes 56-80 r6 | 0:2 3:3 | 4:1', kl='arp kalimba 61-80 r5 | - | 3:2 5:3 | - | 2:1',
  k='kit boom 0:.5 | -', k2='kit boom 0:.6 ; giant 3:.25 ; shack 4:.2 | tumba 4:.3',
  form='''
  i : - / low / sea dyn=.5
  A : ~mute-1 / hp / pad=soft sea
  A : ~cello-1 / hp gl k / pad=high
  B : ~horn-1+cello-1 / hp vb k2 / pad=trem bass swell
  A : ~low_rec / vb kl / pad=glass sea dyn=.75
  B : ~violins+mute-1 / hp vb k2 / pad=wide bass
  A : ~viola / hp kl / sea dyn=.7 pad=dark
  i : - / low gl / sea dyn=.45''', end='concert', roll=.2)

piece('sunken-7', 'The Tide Clock', 'two hands: one for in, one for out; between them the fish keep an hour of their own',
  speed=.2, size=12, beat=3, key='D dorian', cut=2, lilt=(0, .03, .02), hall=(2., .95), orn=.15,
  A='a4:3 d5:3 f5:3 e5:3 | c5:3 e5:3 g4:6 | b4:3 d5:3 g5:3 f5:3 | e5:9 -:3 | f5:3 e5:3 d5:3 a4:3 | c5:3 b4:3 g4:6 | a4:3 c5:3 e5:3 g4:3 | a4:9 -:3',
  B='d5:2 e5 f5:3 a5:6 | e5:2 d5 c5:3 g4:6 | f5:2 g5 a5:3 c6:6 | a5:9 -:3 | g5:2 f5 e5:3 d5:3 b4:3 | c5:2 d5 e5:3 a4:6 | b4:2 c5 d5:3 e5:3 c5:3 | d5:9 -:3',
  a='Dm C/G G Am Dm G/C Am/C Am'.replace('G/C Am/C', 'C/G Am/C'), b='Dm C F F/Am G C/Am G/Am Dm', i='Dm C Dm Am',
  t1='arp mbira 47-73 r3 | 0:0 1:2 2:3 3:1 4:3 5:4 6:0 7:2 8:4 9:1 10:3 11:2 | 0:0 2:2 3:3 5:1 6:0 8:3 9:4 11:2', t2='arp marimba 45-64 r2 | 0:0 3:1 6:0 9:2', t3='arp vibes 62-86 r4 | 0:3 6:2 | 3:1 9:3', t4='arp glock 81-100 r3 | 11:2 | 5:1 | 8:3 | -', hp='arp concert 45-88 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3 10:2 11:1',
  k='kit block 0:.4 3:.25 6:.35 9:.25 ; shack 0:.4 6:.3', k2='kit tumba 0:.8 6:.6 ; conga 3:.4 5:.3 9:.5 11:.4 ; block 0:.4 3:.3 6:.4 9:.3 ; shack 0:.5 3:.3 6:.5 9:.3',
  form='''
  i : - / t2 k / dyn=.55 sea
  A : ~clarinet / t1 t2 k / 
  B : ~oboe / t1 t2 t4 k / bass=bass:0,6 pad=soft
  A : ~cello-1 / hp t3 / pad=high bass
  B : ~warm / hp t2 t4 k2 / bass=bass:0,6 pad=soft ans=viola:53-65
  A : marimba>pluck>kalimba>glock / t2 k / sea orn=0 dyn=.85
  B : ~violins+clarinet-1 / t1 hp t3 k2 / bass=bass:0,6 pad=low ans=mute:52-64
  A : ~warm / t1 t2 t4 k / dyn=.75''', end='mbira', roll=.08)

piece('sunken-8', 'Divers’ Wages', 'a pearl for the man who goes down, a song for the one who holds the rope',
  speed=.23, size=6, beat=3, key='F mixo', lilt=(0, .08, .02), hall=(1.6, .9), orn=.35,
  A='c5:2 f5 a5 g5 f5 | eb5:2 c5 bb4:3 | a4:2 c5 f5 eb5 d5 | c5:3 -:3 | bb4:2 d5 f5 g5 f5 | eb5:2 g5 bb5:3 | a5 g5 f5 eb5 d5 c5 | f5:3 -:3',
  B='f5:3 f5:2 eb5 | d5:3 bb4:3 | eb5:3 eb5:2 d5 | c5:3 a4:3 | bb4:2 c5 d5:2 f5 | g5:2 f5 eb5:3 | c5:2 d5 eb5:2 g4 | a4:3 c5:3',
  a='F Eb F F Bb Eb F F', b='F Bb Eb F Bb Eb Cm F', i='F Eb F Eb',
  rp='arp cspic 41-58 r1 | 0:0 2:0 3:1 5:1 | 0:0 3:2 4:1 5:0', l='hand lute | 0b 2s.7 3f 5s.7', mr='arp marimba 53-77 r1.5 | 1:2 2:3 4:1 5:2 | 0:1 2:2 3:3 5:4', hp='arp concert 48-84 r3 | 0:0 1:2 2:3 3:4 4:5 5:4',
  k='kit tumba 0:.9 3:.6 ; conga 2:.4 5:.6 ; shack 0:.5 3:.5', k2='kit tumba 0:1 3:.7 ; conga 2:.5 4:.4 5:.7 ; shack 0:.5 2:.3 3:.6 5:.4 ; slit 0:.5 3:.5 ; clap 3:.35', f='kit tumba 0:1 2:.6 3:.9 ; conga 1:.6 4:.8 5:.9',
  form='''
  i : - / rp k / dyn=.65 sea
  A : ~horn-1 / rp k / orn=0
  B : clarinet+oboe+bassoon-1 / rp l k / bass=bass:0,3
  A : ~horn-1 / rp l mr k2 / bass=bass:0,3 fill=f
  B : violins+clarinet / l mr k2 / bass=bass:0,3 pad=soft
  A : pluck / hp / dyn=.75 pad=high orn=.1
  B : ~cello / hp mr / pad=high dyn=.8 with=B@~low_rec swell
  A : fiddle / l mr k2 / walk
  B : recorder+fiddle+clarinet-1 / l rp mr k2 / bass=bass:0,3 pad=soft fill=f
  A+2 : trumpet-1+horn-1 / l rp mr hp k2 / bass=bass:0,3 pad=low orn=0
  B+2 : violins+recorder+clarinet-1 / l rp mr k2 / bass=bass:0,3 pad=low ans=horn:52-64 fill=f
  A+2 : violins+fiddle+trumpet-1 / l rp mr hp k2 / bass=bass:0,3 pad=low
  A : ~horn-1 / rp / dyn=.6 sea orn=0''', end='lute', roll=.04)

piece('sunken-9', 'Jellyfish Lanterns', 'nobody lit them and nobody can put them out',
  speed=.31, size=8, beat=2, key='Ab lydian', hall=(2.7, 1.), sway=.07, orn=0.,
  A='eb5:3 c5 bb4:2 g4:2 | ab4:4 d5:4 | f5:3 eb5 c5:2 ab4:2 | bb4:8 | g5:3 f5 d5:2 bb4:2 | c5:4 eb5:4 | f5:2 d5:2 bb4:2 f4:2 | g4:8',
  B='c5:6 eb5:2 | d5:4 bb4:4 | g5:6 f5:2 | eb5:8 | ab5:6 g5:2 | f5:4 d5:4 | eb5:4 c5:4 | bb4:8',
  a='Ab/Eb Ab/Bb Fm Eb Gm Ab Bb Eb', b='Ab Bb Eb Ab Fm Bb Cm Eb', i='Ab Bb Ab Eb',
  d1='arp vibes 60-86 r4 | 0:0 3:2 5:3 | 1:1 4:3 7:2', d2='arp kalimba 60-82 r4 | 2:2 6:3 | 0:1 5:2', d3='arp glock 80-100 r3 | 7:2 | - | 4:3 | 2:1', d4='arp glass 72-86 r7 | 0:2 | -', hp='arp concert 44-87 r5 | 0:0 1:2 2:3 3:5 4:6 6:4 | 0:0 2:4 5:5', lo='arp pizz 36-55 r3 | 0:0 5:1',
  k='kit shack 0:.3 5:.2 ; tumba 0:.4', k2='kit tumba 0:.6 3:.3 6:.4 ; shack 0:.4 3:.3 6:.4 ; triangle 4:.15',
  form='''
  i : - / d1 d4 / sea dyn=.5
  A : ~warm / d1 lo / 
  A : ~warm+vibes / d2 hp lo k / pad=soft
  B : ~viola / hp d3 k / pad=glass bass
  A : ~kalimba+pluck / d1 lo / pad=trem dyn=.75 sea
  B : ~violins / hp d2 k2 / pad=low bass=bass:0,6 ans=clarinet:56-68 swell
  A : ~oboe+clarinet-1 / d1 d2 hp k2 / pad=soft bass=bass:0,6
  B : ~cello-1 / d1 d3 lo / pad=glass dyn=.75
  i : - / d1 d4 / sea dyn=.45''', end='vibes', roll=.14)
