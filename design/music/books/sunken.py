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
  a='C#m F#m E C#m A E B/B/G#m C#m', b='C#m G#m A C#m/C#m/E F#m C#m F#m G#m', i='C#m A F#m C#m',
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
  i : - / low hp / sea dyn=.45''', end='concert', roll=.2)

piece('sunken-7', 'The Tide Clock', 'two hands: one for in, one for out; between them the fish keep an hour of their own',
  speed=.2, size=12, beat=3, key='D dorian', cut=2, lilt=(0, .03, .02), hall=(2., .95), orn=.15,
  A='a4:3 d5:3 f5:3 e5:3 | c5:3 e5:3 g4:6 | b4:3 d5:3 g5:3 f5:3 | e5:9 -:3 | f5:3 e5:3 d5:3 a4:3 | c5:3 b4:3 g4:6 | a4:3 c5:3 e5:3 g4:3 | a4:9 -:3',
  B='d5:2 e5 f5:3 a5:6 | e5:2 d5 c5:3 g4:6 | f5:2 g5 a5:3 c6:6 | a5:9 -:3 | g5:2 f5 e5:3 d5:3 b4:3 | c5:2 d5 e5:3 a4:6 | b4:2 c5 d5:3 e5:3 c5:3 | d5:9 -:3',
  a='Dm C/G G Am Dm C/G Am/C Am', b='Dm C F F/Am G C/Am G/Am Dm', i='Dm C Dm Am',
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

piece('sunken-10', 'The Mermaid Gives Directions', 'left at the anchor; left again at the other anchor; if you see the first anchor, wave',
  speed=.21, size=9, beat=3, key='E major', cut=3, lilt=(0, .06, .02), hall=(1.8, 1.), orn=.3,
  A='b4:2 e5 g#5:2 f#5 e5:3 | c#5:2 e5 b4:2 g#4 b4:3 | a4:2 c#5 e5:2 a5 g#5:3 | f#5:2 e5 d#5:3 b4:3 | b4:2 e5 g#5:2 b5 a5:3 | g#5:2 e5 c#5:2 e5 f#5:3 | e5:2 c#5 a4:2 f#4 d#5:3 | e5:6 -:3',
  B='g#5:3 b5:3 e5:3 | f#5:2 g#5 a5:3 c#5:3 | e5:3 g#5:3 c#5:3 | d#5:2 e5 f#5:3 b4:3 | c#5:3 e5:3 a5:3 | g#5:2 f#5 e5:3 b4:3 | a4:2 c#5 f#5:3 d#5:3 | e5:6 -:3',
  a='E A/E/E A B E/E/A C#m/C#m/F#m A/A/B E', b='E F#m/F#m/A C#m B A E F#m/F#m/B E', i='E A E B',
  wv='arp concert 47-86 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3 8:2', mb='arp marimba 52-76 r1.5 | 0:0 2:1 3:2 5:3 6:1 8:2', gl='arp glock 79-100 r2.5 | - | 8:3 | - | 2:1 5:2', pz='arp pizz 38-56 r1 | 0:0 3:1 6:2', gt='hand gut | 0b 2s.6 3f 5s.7 6b 8s.8', kl='arp kalimba 62-83 r3 | 1:1 2:2 4:3 | 5:2 7:1 8:3',
  k='kit shack 0:.3 3:.2 6:.3 ; tap 5:.25 8:.3', k2='kit tumba 0:.8 6:.5 ; conga 2:.35 3:.4 5:.45 8:.5 ; shack 0:.35 3:.3 6:.35 ; tamb 8:.3', k3='kit tumba 0:.9 6:.6 ; conga 2:.45 3:.5 5:.5 8:.6 ; clap 3:.3 8:.35 ; tamb 3:.35 6:.3 8:.4 ; shack 0:.4 3:.35 6:.4',
  form='''
  i : - / kl pz / sea dyn=.6
  A : tin-1 / gt k / 
  A : flute+pluck / gt mb k / bass=bass:0,6
  B : ~violins / wv pz k2 / pad=soft bass=bass:0,6
  A : bassoon-1 / mb gl pz k2 / bass
  B : ~horn-1 / wv kl / pad=glass dyn=.8 sea
  A : recorder / gt mb k2 / bass=bass:0,6
  A : pluck>vibes>kalimba>gstac-1 / pz k / orn=0
  B : ~violins+cello-1 / wv gt k3 / bass=bass:0,6 pad=low swell
  A+3 : fiddle+tin / gt mb pz k3 / bass=bass:0,6 pad=soft
  B+3 : ~violins+trumpet-1 / wv gt mb gl k3 / bass=bass:0,6 pad=low ans=horn:51-63
  A+3 : flute / gt pz k / dyn=.7''', end='concert', roll=.07)

piece('sunken-11', 'Rust in Eight Colors', 'the chandelier still hangs, although the word for it now is reef',
  speed=.39, size=8, beat=2, key='B dorian', hall=(2.8, .95), sway=.07, orn=0., air=1.,
  A='f#4:3 b4 d5:4 | c#5:3 b4 g#4:4 | a4:2 c#5:2 e5:4 | f#5:8 | e5:3 d5 b4:4 | c#5:3 e5 g#4:4 | a4:2 b4:2 a4:2 f#4:2 | b4:8',
  B='d5:4 a5:4 | g#5:3 f#5 e5:4 | f#5:4 d5:2 b4:2 | c#5:8 | b4:4 g#5:4 | f#5:3 e5 c#5:4 | d5:2 b4:2 e5:2 c#5:2 | f#5:8',
  a='Bm E A Bm Bm C#m A/F#m Bm', b='D E Bm A E F#m Bm/A Bm', i='Bm E A Bm',
  hp='arp concert 41-83 r7 | 0:0 1:2 3:3 4:5 6:4 | 0:0 2:3 5:6', vb='arp vibes 60-83 r7 | 0:1 5:2 | 3:3', gl='arp glass 70-86 r7 | - | 0:1 | - | 4:2', lo='arp mbira 45-64 r5 | 0:0 4:1 | 0:0 6:2', dp='arp glock 82-101 r4 | 6:2 | - | 3:1 | -',
  k='kit shack 0:.18 4:.15', k2='kit mallet 0:.4 ; shack 0:.25 3:.18 6:.22 ; tumba 4:.25',
  form='''
  i : - / vb gl / sea dyn=.45
  A : ~cello / lo hp / 
  A : ~clarinet-1+cello / hp vb k / pad=soft
  B : ~violins / hp lo k2 / pad=low bass sea
  A : ~low_rec / vb dp / pad=trem dyn=.75
  B : ~horn / hp gl k2 / pad=high bass ans=clarinet:54-66 swell
  A : ~violins+cello / hp lo vb k2 / pad=wide bass
  A : ~bassoon / lo dp / pad=glass sea dyn=.65''', end='concert', roll=.2)

piece('sunken-12', 'Shrimp Parade', 'eight hundred of them; it takes four seconds, and they rehearse all year',
  speed=.15, size=8, beat=2, key='G major', lilt=(0, .06), hall=(1.2, 1.05), orn=.15,
  A='d5 b4 g4 b4 d5:2 d5:2 | e5 c5 g4 c5 e5:2 e5:2 | f#5 d5 a4 d5 f#5 g5 a5 f#5 | g5:2 d5:2 b4:4 | d5 b4 g4 b4 d5 e5 f5 d5 | e5 c5 g4 c5 e5 f#5 g5 e5 | d5 g5 b5 g5 f#5 e5 d5 c5 | b4:2 d5:2 g4:4',
  B='g5 g5 e5 g5 b5:2 e5:2 | f#5 f#5 d5 f#5 a5:2 d5:2 | e5 e5 c5 e5 g5:2 c5:2 | d5 c5 b4 a4 b4:4 | c5 e5 g5 c6 b5:2 g5:2 | a5 g5 f#5 e5 d5:4 | e5 g5 a4 c5 d5 f#5 c5 a4 | g4:2 g5:2 g4:4',
  a='G C D G G7 C G/D G', b='Em D C G C D Am/D G', i='G C D G',
  mr='arp marimba 55-79 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1 7:2', kl='arp kalimba 62-84 r1.5 | 0:0 3:2 4:3 7:1', of='stab vpizz:62-76 | 2:.7 6:.7', bs='arp pizz 38-55 r1 | 0:0 4:1', gt='hand lute | 0b 2s 4f 6s', xy='arp xylo 76-96 r1 | - | - | 2:1 3:2 4:3 5:2 | -', cs='arp cspic 43-59 r1 | 0:0 1:0 2:1 4:0 5:0 6:2',
  k='kit shake 0:.3 1:.2 2:.35 3:.2 4:.3 5:.2 6:.35 7:.25 ; block 0:.2 4:.2', k2='kit tumba 0:.8 4:.6 ; conga 2:.4 6:.5 7:.35 ; shake 0:.35 1:.2 2:.4 3:.25 4:.35 5:.2 6:.4 7:.3 ; block 3:.2 5:.2', f='kit tumba 0:.9 2:.6 4:.9 6:.8 ; conga 1:.5 3:.6 5:.7 7:.8', k3='kit tumba 0:.9 3:.4 4:.7 ; conga 2:.5 6:.6 7:.45 ; tamb 2:.35 6:.45 ; clap 2:.25 6:.35 ; shake 0:.4 1:.25 2:.4 3:.25 4:.4 5:.25 6:.45 7:.3',
  form='''
  i : - / mr k / dyn=.6
  A : ostac / bs k / dyn=.85
  A : ostac+gstac / bs of k / fill=f
  B : flute / gt mr k2 / bass=bass:0,4
  A : xylo-1+pluck / bs of kl k2 / orn=0 fill=f
  B : clarinet / gt cs k2 / bass=bass:0,4
  A : fstac>kstac>ostac>gstac-1 / mr k / walk orn=0
  B : ~cello-1 / kl mr / pad=high dyn=.8
  A : trumpet-1 / gt of cs k3 / bass=bass:0,4 pad=soft fill=f
  B : violins+flute / gt cs mr k3 / bass=bass:0,4 pad=soft
  A+2 : violins+xylo-1 / gt of cs xy k3 / bass=bass:0,4 pad=low fill=f
  B+2 : violins+piccolo-1+clarinet-1 / gt mr cs k3 / bass=bass:0,4 pad=low ans=horn:52-64
  A+2 : violins+tin / gt mr of cs k3 / bass=bass:0,4 pad=low fill=f
  A+2 : ostac+gstac / bs of k / dyn=.75''', end='marimba', roll=.02)

piece('sunken-13', 'Pressure', 'it does not push; it leans, like an old friend at a bar',
  speed=.31, size=7, beat=2, key='C minor', hall=(2.5, .8), sway=.04, orn=0., air=1.,
  A='g3:4 c4:3 | eb4:2 d4:2 c4:3 | ab3:4 eb4:3 | d4:7 | f4:4 eb4:3 | c4:2 d4:2 eb4:3 | g4:2 f4:2 b3:3 | c4:7',
  B='c5:4 g5:3 | f5:2 eb5:2 bb4:3 | c5:4 ab4:3 | g4:7 | ab4:4 f5:3 | eb5:2 d5:2 c5:3 | d5:2 g4:2 b4:3 | c5:7',
  a='Cm Cm Ab G Fm Cm G Cm', b='Cm Bb/Eb Ab Eb Fm Cm G Cm', i='Cm Ab Fm G',
  lo='arp tuba 24-41 r5 | 0:0 | -', mb='arp mbira 45-65 r3 | 0:0 2:1 4:2 5:1 | 0:0 3:2 5:3', bl='arp bspic 31-46 r1 | 0:0 4:0 | 0:0 2:0 4:1', hp='arp concert 41-80 r5 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 2:3 4:5', gl='arp vibes 62-85 r5 | - | 2:2 | - | 4:1', og='arp organ 53-68 r4 | 0:1 | -',
  k='kit mallet 0:.4 ; shack 4:.2', k2='kit mallet 0:.55 4:.35 ; tumba 2:.3 5:.35 ; shack 0:.3 4:.3', k3='kit giant 0:.7 4:.45 ; tumba 2:.4 5:.5 6:.35 ; shack 0:.35 2:.25 4:.35 6:.25 ; anvil 4:.08',
  form='''
  i : - / lo og / pad=dark sea dyn=.5
  A : ~cello+bassoon / lo mb k / 
  B : ~clarinet-1 / mb hp k / pad=soft bass
  A : ~bone / bl og k2 / pad=dark
  B : ~violins / hp mb bl k2 / pad=low bass ans=horn:49-61
  A+12 : ~low_rec / gl lo / pad=glass dyn=.7 sea
  B : ~cello / hp gl k2 / pad=trem with=A@~horn dyn=.85 swell
  A+12 : ~horn+trumpet-1 / bl mb hp k3 / pad=brass bass=bass:0,4
  B : ~violins+trumpet-1 / bl hp k3 / pad=wide bass=bass:0,4 ans=bone:45-57
  A : ~cello+bassoon / lo k / sea dyn=.6''', end='concert', roll=.14)

piece('sunken-14', 'The Lighthouse Seen from Below', 'a slow white wing going over, again, again',
  speed=.3, size=12, beat=3, key='Ab major', cut=2, hall=(2.6, 1.), sway=.06, orn=.05, air=1.,
  A='eb5:6 c5:3 ab4:3 | db5:6 bb4:6 | c5:3 eb5:3 f5:6 | eb5:9 -:3 | ab5:6 g5:3 eb5:3 | f5:6 db5:6 | c5:3 bb4:3 g4:6 | ab4:9 -:3',
  B='c5:3 f5:3 ab5:6 | g5:3 eb5:3 bb4:6 | db5:3 f5:3 bb5:6 | ab5:9 -:3 | f5:3 db5:3 ab4:6 | bb4:3 db5:3 g5:6 | f5:3 eb5:3 c5:3 bb4:3 | eb5:9 -:3',
  a='Ab Bbm Fm Ab Ab/Cm Db/Bbm Eb Ab', b='Fm Eb Bbm Fm Db Eb Fm/Eb Ab', i='Ab Db Fm Eb',
  sw='arp concert 44-87 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:6 7:5 8:4 9:3 10:2 11:1', lt='arp glass 71-87 r6 | 0:2 | -', vb='arp vibes 60-84 r5 | 0:0 3:1 6:2 | 0:1 6:3', lo='arp pizz 34-53 r3 | 0:0 6:1', gl='arp glock 82-101 r3 | - | 9:2 | - | 3:1',
  k='kit shack 0:.2 6:.18', k2='kit frame 0:.5 6:.35 ; shack 0:.3 3:.2 6:.3 9:.2 ; tap 9:.2 11:.15',
  form='''
  i : - / vb lt / sea dyn=.5
  A : ~warm / sw / 
  B : ~cello-1 / sw lo k / pad=high bass
  A : ~clarinet+viola / vb gl lo k2 / pad=soft bass
  B : ~violins / sw vb k2 / pad=low bass=bass:0,6 ans=horn:51-63 swell
  A : ~oboe / vb lt / pad=glass sea dyn=.75
  A : ~violins+horn-1 / sw gl lo k2 / pad=wide bass=bass:0,6
  i : - / vb lt / sea dyn=.45''', end='concert', roll=.16)

piece('sunken-15', 'The Sea Horse Is Late Again', 'and arrives sideways, with a very long excuse',
  speed=.18, size=8, beat=2, key='C dorian', lilt=(0, .1), hall=(1.7, 1.), orn=.15,
  A='g4 c5 eb5 d5 c5:2 g4:2 | bb4 c5 d5 bb4 f4:4 | g4 c5 eb5 f5 g5:2 eb5:2 | d5 c5 bb4 c5 d5:4 | f5 eb5 d5 c5 a4:2 c5:2 | bb4 a4 g4 f4 g4:4 | eb4 g4 bb4 d5 c5 bb4 a4 f4 | g4:2 eb4:2 c4:4',
  B='c5:3 eb5 g5:4 | f5:3 d5 bb4:4 | eb5:3 g5 bb5:4 | a5 g5 f5 eb5 f5:4 | g5:3 f5 eb5:2 c5:2 | d5:3 c5 bb4:2 g4:2 | a4 c5 eb5 c5 d5 b4 g4 b4 | c5:6 -:2',
  a='Cm Bb Cm Gm F Gm Eb/F Cm', b='Cm Bb Eb F Cm Gm F/G Cm', i='Cm Bb F Gm',
  mb='arp mbira 60-81 r2 | 0:0 1:2 3:1 4:3 6:2 7:4 | 0:1 2:2 3:4 5:3 7:2', ma='arp marimba 48-69 r1 | 0:0 3:1 4:2 6:3 | 0:0 2:1 3:3 6:2', gt='hand gut | 0b 3s 4f 6s 7s.5', gl='arp glass 72-86 r5 | 0:1 | - | - | -', cl='arp clarinet 55-72 r1 | 2:1 3:2 7:3 | 2:2 5:1 6:2',
  k='kit tumba 0:.55 3:.35 6:.45 ; shake 2:.2 4:.2 6:.25', k2='kit tumba 0:.7 3:.45 6:.6 7:.3 ; quinto 2:.35 4:.3 5:.35 ; cabasa 0:.3 1:.15 2:.3 3:.15 4:.3 5:.15 6:.3 7:.15 ; block 2:.25 5:.25', f='kit quinto 0:.5 1:.4 2:.5 3:.6 5:.7 6:.7 7:.5 ; tumba 0:.6 4:.7 7:.8',
  form='''
  i : - / mb k / sea dyn=.6
  A : flute-1 / mb k / bass=bass:0,3,6
  A : clarinet+flute-1 / mb ma k / bass=bass:0,3,6 fill=f
  B : ~mute / gt ma k2 / bass=bass:0,3,6
  A : kalimba+marimba / gl k / bass=bass:0,3,6 orn=0
  B : ~viola / gt cl k2 / bass=bass:0,3,6 pad=glass
  A : bassoon>ocarina>pizz>tuba / k mb / orn=.05 fill=f
  A+2 : flute+clarinet-1 / gt mb k2 / bass=bass:0,3,6
  B+2 : ~violins+mute-1 / gt ma cl k2 / bass=bass:0,3,6 pad=soft ans=horn:51-63
  A+2 : flute+pluck / gt mb ma k2 / bass=bass:0,3,6
  A : flute-1 / mb k / sea dyn=.7''', end='kalimba', roll=.04)

piece('sunken-16', 'Coral Takes the Statue’s Side', 'an argument with the current, now in its ninth century',
  speed=.35, size=6, beat=2, key='F# minor', hall=(2.7, .9), sway=.08, orn=0., air=1.,
  A='c#5:3 b4 a4:2 | f#4:4 a4:2 | b4:3 c#5 d5:2 | c#5:6 | e5:3 d5 c#5:2 | a4:4 b4:2 | g#4:2 b4:2 f4:2 | f#4:6',
  B='f#5:4 e5:2 | c#5:4 a4:2 | d5:3 e5 f#5:2 | g#5:6 | a5:4 f#5:2 | e5:4 c#5:2 | d5:2 b4:2 g#4:2 | f4:6',
  a='F#m F#m Bm F#m A F#m C# F#m', b='F#m A D E D A Bm C#', i='F#m D Bm C#',
  mb='arp marimba 50-74 r4 | 0:0 2:2 3:3 | 0:0 1:1 3:2 5:4', kb='arp kalimba 61-81 r3 | 1:1 4:3 | 0:2 2:3 5:4', hp='arp concert 42-78 r5 | 0:0 1:1 2:2 3:4 5:5 | 0:0 2:3 4:5', gl='arp bowed 66-81 r7 | 0:2 | -', wh='arp cello 50-66 r3 | - | - | - | 2:2 4:1',
  k='kit mallet 0:.25 ; shake 3:.12', k2='kit mallet 0:.4 3:.2 ; tumba 2:.25 4:.2 5:.25 ; shake 0:.16 3:.16', 
  form='''
  i : - / mb / sea dyn=.55
  A : ~horn-1 / mb k / sea
  A : ~viola / mb kb k / bass
  B : ~cello / hp gl k2 / bass pad=glass
  A : ~clarinet / mb wh k / pad=dark bass
  B : ~violins / hp kb k2 / bass pad=low ans=bassoon:46-58
  A : ~mute+cello / hp mb k2 / bass pad=trem swell sea
  B : ~low_rec+viola / hp gl k / bass pad=high dyn=.85
  A : ~horn-1 / mb / sea dyn=.6''', end='concert', roll=.18)

piece('sunken-17', 'Bubble Orchestra, First Rehearsal', 'the conductor is a turtle; everybody has time to look at the notes again',
  speed=.205, size=10, beat=2, key='G lydian', lilt=(0, .08), hall=(1.7, .95), cut=2, orn=.1,
  A='d4 g4 b4:2 a4:2 b4 d5 c#5:2 | b4:4 g4:2 e4:4 | e4 g4 b4:2 a4:2 e5 d5 b4:2 | a4:6 -:4 | c#5 d5 e5:2 d5:2 b4 a4 g4:2 | b4:4 f#4:2 d4:4 | e4 g4 a4:2 b4:2 c#5 b4 a4:2 | g4:6 -:4',
  B='g5:4 f#5:2 d5:4 | e5:4 b4:2 d5:4 | c#5:4 e5:2 a5:4 | f#5:10 | e5:4 g5:2 b5:4 | a5:4 f#5:2 d5:4 | e5:4 c#5:2 a4:4 | d5:10',
  a='G Em/Em Em D A/G Bm A G', b='G Em A D Em Bm A D', i='G A Em D',
  bu='arp block 60-62 r1 | 0:0 6:0', xy='arp xylo 67-88 r1 | 1:1 4:2 7:3 | 2:2 5:1 8:3', mb='arp mbira 55-76 r2 | 0:0 2:1 3:2 5:3 6:1 8:4 | 0:0 1:2 4:3 6:2 7:4 9:1', pz='arp pizz 43-59 r1 | 0:0 4:1 6:2', vb='arp vibes 59-81 r3 | - | 2:1 6:3 8:4',
  k='kit block 2:.2 5:.25 8:.2 ; shack 0:.2 6:.15', k2='kit slit 0:.4 3:.25 6:.4 8:.25 ; shake 0:.25 2:.2 4:.25 6:.25 8:.25 9:.12 ; block 2:.2 5:.25 8:.2 ; tumba 0:.4 6:.35',
  form='''
  i : - / mb k / dyn=.6
  A : tuba / pz k / dyn=.85
  A : ocarina+tuba / mb pz k / 
  B : ~clarinet / mb vb k2 / bass=bass:0,6 pad=soft
  A : xylo / pz k / orn=0 bass=bass:0,6
  B : ~cello / vb mb k / pad=high bass=bass:0,6 dyn=.85
  A : pizz>glock>bassoon>kalimba / k / orn=0
  A+2 : violins+ocarina / mb pz xy k2 / bass=bass:0,6 pad=soft
  B+2 : ~violins+flute / mb vb pz k2 / bass=bass:0,6 pad=low ans=horn:52-64
  A : tuba / mb k / dyn=.7''', end='marimba', roll=.05)

piece('sunken-18', 'The Anchor’s Long Way Down', 'it sees everything once, politely, and keeps going',
  speed=.37, size=8, beat=2, key='D minor', hall=(2.8, .85), sway=.07, orn=0., slow=1.6, air=1.,
  A='f5:6 e5:2 | d5:6 c5:2 | bb4:6 a4:2 | a4:8 | g4:4 bb4:4 | f4:4 a4:4 | e4:4 g4:2 c#4:2 | d4:8',
  B='a4:4 d5:4 | c5:4 f5:4 | e5:6 d5:2 | c5:8 | bb4:4 d5:4 | a4:4 f5:4 | g4:4 bb4:4 | a4:8',
  a='Dm Dm Gm Dm Gm Dm A Dm', b='Dm F C F Gm Dm Gm A', i='Dm Bb Gm A',
  ds='arp concert 38-82 r5 | 0:7 1:6 2:5 3:4 4:3 5:2 6:1 7:0 | 0:6 2:4 4:2 6:1', vb='arp vibes 57-81 r6 | 0:3 4:1 | 2:2', tu='arp tuba 26-41 r5 | 0:0 | -', gl='arp glass 74-89 r7 | - | 3:2 | - | 5:1', mb='arp mbira 57-77 r3 | 2:2 5:1 | 1:3 4:2 6:1',
  k='kit gong 0:.1 | - | - | -', k2='kit mallet 0:.35 5:.18 ; shack 2:.14 6:.14',
  form='''
  i : - / ds / sea dyn=.55
  A : ~cello / ds k / sea
  A : ~clarinet / ds mb k / bass
  B : ~viola / vb mb k2 / bass pad=high
  A : ~mute / tu gl vb / pad=dark dyn=.85
  B : ~violins / ds mb k2 / bass pad=low ans=horn:50-62 sea
  A : ~horn-1+cello-1 / ds vb gl k2 / bass pad=soft swell
  A : ~bassoon / tu ds / sea dyn=.6''', end='concert', roll=.2)

piece('sunken-19', 'The Clam Will Consider It', 'please come back in forty years, and bring the form again',
  speed=.24, size=8, beat=2, key='Bb mixo', lilt=(0, .2), hall=(1.6, .95), orn=.1,
  A='f4:2 bb4 d5 c5:2 ab4:2 | g4:2 bb4 g4 f4:4 | f4:2 bb4 d5 eb5:2 d5:2 | c5:6 -:2 | f5:2 d5 bb4 c5:2 ab4:2 | g4 bb4 eb5 d5 c5:4 | bb4 ab4 g4 f4 eb4 g4 bb4 c5 | bb4:6 -:2',
  B='d5:3 eb5 f5:4 | eb5:3 d5 bb4:4 | c5:3 d5 eb5:4 | f5:8 | ab5:3 g5 f5:2 d5:2 | eb5:3 d5 c5:4 | bb4:2 c5:2 a4:2 c5:2 | bb4:8',
  a='Bb Eb/Bb Bb F Bb/Ab Eb/F Eb/F Bb', b='Bb Eb Ab Bb Bb Cm/F Gm/F Bb', i='Bb Ab Eb F',
  ma='arp marimba 46-69 r1.5 | 0:0 3:1 4:2 6:3 | 0:0 2:1 5:3 6:2', kb='arp mbira 58-79 r2 | 1:1 4:3 7:2 | 2:2 5:4', gu='hand gut | 0b 3s 6s | 0b 3s 4f 6s', gl='arp bowed 65-79 r6 | 0:1 | -', tu='arp tuba 27-44 r1.5 | 0:0 4:1',
  k='kit tumba 0:.5 6:.35 ; block 3:.2 5:.13 ; shake 2:.15 6:.18', k2='kit tumba 0:.6 3:.3 6:.5 7:.25 ; quinto 2:.3 4:.25 5:.3 ; shake 0:.25 1:.12 2:.22 3:.12 4:.25 5:.12 6:.25 7:.14',
  form='''
  i : - / ma k / dyn=.6
  A : bassoon / ma k / bass=bass:0,3,6
  A : ~mute+bassoon / ma gu k / bass=bass:0,3,6
  B : ~clarinet / gu kb k2 / bass=bass:0,3,6 pad=soft
  A : kalimba+pizz / tu k / orn=0
  B : ~flute-1 / ma gl kb k / bass=bass:0,3,6 pad=glass
  A : tuba+ocarina-1 / ma k / dyn=.9
  A+2 : clarinet+viola / gu ma kb k2 / bass=bass:0,3,6
  B+2 : ~violins+mute-1 / gu ma kb k2 / bass=bass:0,3,6 pad=low ans=horn:51-63
  A : bassoon / ma k / bass=bass:0,3,6 dyn=.7''', end='marimba', roll=.05)

piece('sunken-20', 'Echo Returns a Lost Song', 'three hundred fathoms, one small box, all the notes still in it',
  speed=.31, size=8, beat=2, key='E minor', hall=(3., .9), sway=.06, orn=0., slow=1.6, air=1.,
  A='b4:3 g4 e4:4 | -:4 a4:2 b4:2 | c5:3 b4 g4:4 | -:8 | d5:3 b4 g4:4 | -:4 a4:2 c5:2 | b4:3 a4 f#4:4 | e4:8',
  R='-:4 b5:3 g5 | e5:4 -:4 | -:4 c6:3 b5 | g5:4 e5:4 | -:4 d6:3 b5 | g5:4 -:4 | -:4 b5:3 a5 | g5:4 e5:4',
  B='e5:4 g5:4 | f#5:3 e5 d5:4 | c5:4 e5:4 | b4:8 | a4:4 c5:4 | b4:3 d5 g5:4 | f#5:2 e5:2 d#5:2 b4:2 | e5:8',
  a='Em Am C Em G Am B Em', b='Em D Am Em Am G B Em', i='Em C Am B',
  kb='arp kalimba 52-76 r4 | 0:0 1:1 3:2 6:3 | 0:0 2:2 5:4', hp='arp concert 40-79 r6 | 0:0 2:2 4:4 | 0:1 3:3 6:5', vb='arp vibes 59-79 r6 | - | 4:2 | 2:1 | -', gl='arp glass 71-88 r7 | 6:1 | - | - | 4:3',
  k='kit shack 0:.13 | -', k2='kit mallet 0:.3 5:.13 ; shack 0:.13 4:.1',
  form='''
  i : - / kb / sea dyn=.55
  A : ~cello / kb k / with=R@glock-1
  A : ~viola / kb hp k / with=R@~flute-1 bass
  B : ~clarinet / hp vb k2 / bass pad=glass
  A : ~horn-1 / kb gl k / with=R@~mute-1 pad=soft bass
  B : ~violins / hp kb k2 / bass pad=low
  A : ~low_rec+cello / hp vb k2 / with=R@vibes-1 bass pad=soft sea
  A : ~cello / kb / with=R@glock-1 dyn=.6 sea''', end='kalimba', roll=.17)

piece('sunken-21', 'The Eel Reads Palms', 'he has none of his own, and is sensitive about it',
  speed=.225, size=7, beat=2, key='F# phrygian', hall=(2., .9), sway=.04, orn=.35,
  A='f#4:2 g4 a4:2 b4:2 | c#5:2 b4 a4:2 g4:2 | a4:2 b4 c#5:2 e5:2 | c#5:5 -:2 | d5:2 c#5 b4:2 d5:2 | c#5:2 a4 f#4:4 | g4:2 b4 a4:2 g4:2 | f#4:5 -:2',
  B='c#5:3 f#5:4 | e5:3 d5:2 b4:2 | c#5:3 a4:4 | g4:3 b4:2 d5:2 | f#5:3 a5:4 | g5:3 e5:2 c#5:2 | d5:2 b4 g4:2 b4:2 | c#5:7',
  a='F#m A F#m F#m Bm F#m G F#m', b='F#m Bm A G D Em G F#m', i='F#m G Bm F#m',
  mb='arp marimba 42-66 r2 | 0:0 2:1 3:2 5:3 | 0:0 1:1 3:2 5:1 6:2', vb='arp vibes 61-81 r3 | - | 3:1 5:2 | 0:3 2:2 | 5:1', bs='arp bassoon 37-52 r1.5 | 0:0 3:1 5:0', hp='arp concert 42-73 r4 | 0:0 2:1 3:2 5:3 | 0:0 1:1 3:3 5:4',
  k='kit slot 0:.2 3:.15 5:.12 ; shake 2:.08 6:.09', k2='kit frame 0:.5 3:.3 5:.35 ; slot 1:.12 3:.2 4:.1 6:.18 ; shake 0:.15 2:.12 3:.16 5:.14 6:.1',
  form='''
  i : - / mb k / dyn=.6
  A : clarinet / mb k / 
  A : bassoon / mb vb k / 
  B : ~viola / hp k / bass=bass:0,3 pad=soft
  A : flute-1+pizz / mb bs k2 / 
  B : ~horn / hp vb k2 / bass=bass:0,3 pad=dark
  A : vibes>bassoon>pluck>low_rec / mb k / orn=.1
  B : ~cello / hp mb k / pad=glass dyn=.85
  A+3 : ~violins+clarinet / mb bs vb k2 / pad=soft
  B+3 : ~violins / hp mb k2 / bass=bass:0,3 pad=low ans=bone:47-59
  A : clarinet / mb k / dyn=.7''', end='marimba', roll=.08)

piece('sunken-22', 'Chandelier, Now a Reef', 'the candles went out; the fish moved in',
  speed=.36, size=9, beat=3, key='D lydian', cut=3, hall=(3., .85), sway=.06, orn=.05, slow=1.5, air=1.2,
  A='f#5:3 e5:3 a4:3 | b4:3 c#5:3 d5:3 | e5:3 g#5:3 f#5:3 | e5:9 | d5:3 f#5:3 a5:3 | b5:3 a5:3 e5:3 | c#5:3 d5:3 b4:3 | a4:9',
  B='b4:3 d5:3 f#5:3 | a5:6 f#5:3 | g#5:3 e5:3 b4:3 | c#5:9 | b4:3 e5:3 g#5:3 | f#5:6 c#5:3 | d5:3 e5:3 g#4:3 | a4:9',
  a='D Bm E A D A E D', b='Bm D E A E F#m E D', i='D E Bm A',
  hp='arp harp 38-74 r7 | 0:0 1:1 2:2 3:3 4:4 5:5 | 0:0 3:3 4:4 6:5', gl='arp glass 73-88 r8 | 6:1 | - | 3:2 | -', gk='arp glock 85-102 r3 | - | 2:3 3:2 4:1 | - | 6:1 7:2 8:4', lo='arp tuba 26-41 r7 | 0:0 | 0:0 6:1',
  k='kit glint 3:.07 | -', k2='kit mallet 0:.28 ; triangle 6:.05 ; shake 3:.06',
  form='''
  i : - / hp gl / sea dyn=.5
  A : ~horn-1 / hp k / sea
  A : ~clarinet / hp gk lo k / 
  B : ~cello / hp gl k / pad=glass
  A : ~viola / hp gk / bass=bass:0 pad=dark dyn=.9
  B : ~violins / hp lo k2 / pad=low
  A : ~violins+flute / hp gl gk k2 / bass=bass:0 pad=soft
  A : ~horn-1 / hp / sea dyn=.6''', end='harp', roll=.2)

piece('sunken-23', 'Crab Tango, Sideways of Course', 'he leads; she leads; they arrive somewhere else',
  speed=.23, size=8, beat=2, key='C harm', hall=(1.7, .95), orn=.2,
  A='c5:3 b4 c5 d5 eb5:2 | d5:3 c5 ab4:4 | g4:3 ab4 b4 d5 f5:2 | eb5:6 -:2 | g5:3 f5 eb5 d5 c5:2 | f5:3 eb5 c5:4 | d5 eb5 d5 c5 b4:2 g4:2 | c5:6 -:2',
  B='eb5:2 g5:2 c6:2 b5 ab5 | g5:3 f5 eb5:4 | f5:2 ab5:2 d5:2 eb5 f5 | b4:4 g4:4 | ab4:2 c5:2 f5:2 eb5 d5 | eb5:3 d5 c5:4 | ab5 g5 f5 eb5 d5 c5 b4 d5 | c5:8',
  a='Cm Fm G Cm Cm Fm G Cm', b='Cm Cm Fm G Fm Cm G Cm', i='Cm Fm G Cm',
  tg='stab pizz:45-60 vpizz:55-70 | 0:.7 3:.4 4:.6 6:.6', mb='arp marimba 48-70 r1.5 | 0:0 3:1 4:2 6:3 | 0:0 3:2 4:1 6:2 7:3', bs='arp bspic 26-43 r1 | 0:0 3:0 4:1 6:1', vb='arp vibes 63-82 r3 | - | 4:1 6:2 | - | 2:3 4:2 6:1',
  k='kit block 0:.22 3:.18 4:.2 6:.2', k2='kit frame 0:.6 3:.35 4:.45 6:.45 ; block 0:.15 2:.15 3:.2 6:.22 7:.14 ; tamb 4:.2 ; shake 0:.15 2:.12 4:.16 6:.13',
  form='''
  i : - / tg k / dyn=.6
  A : clarinet / tg k / 
  A : ~cello / tg mb k / 
  B : ~oboe / mb bs k / pad=soft
  A : fiddle-1 / tg bs k2 / 
  B : ~viola / mb bs vb k2 / pad=high
  A : bassoon>flute>bone>glock-1 / tg k / orn=.05
  B : ~violins / tg mb bs k2 / pad=low
  A : ~trumpet-1+clarinet / tg bs vb k2 / pad=soft
  A : clarinet+pizz / tg k / dyn=.7''', end='marimba', roll=.05)

piece('sunken-24', 'A Message in the Wrong Bottle', 'dear sir, please return the brandy',
  speed=.2, size=8, beat=2, key='A major', lilt=(0, .1), hall=(1.7, 1.), orn=.25,
  A='c#5 e5 a5 e5 f#5:2 e5:2 | d5 c#5 b4 c#5 a4:4 | b4 d5 f#5 d5 g#5:2 f#5:2 | e5:6 -:2 | a5 g#5 f#5 e5 c#6:2 a5:2 | f#5 e5 d5 c#5 b4:4 | d5 f#5 e5 d5 c#5 b4 g#4 b4 | a4:6 -:2',
  B='f#5:3 g#5 a5:2 c#5:2 | b4:3 c#5 d5:4 | e5:3 f#5 g#5:2 b5:2 | a5:4 e5:4 | f#5:3 a5 c#6:2 b5 a5 | b5:3 a5 f#5:4 | d5:2 c#5:2 b4:2 d#5:2 | e5:8',
  a='A D/A Bm E A D E A', b='F#m Bm E A F#m Bm E E' , i='A F#m Bm E',
  mb='arp marimba 45-69 r1.5 | 0:0 1:1 3:2 4:1 6:3 | 0:0 2:2 3:1 5:3 6:2', hp='arp harp 45-76 r3 | 0:0 1:1 2:2 3:3 4:4 6:5 | 0:0 2:2 4:4 5:5 6:3', ob='arp vpizz 61-80 r1 | 2:1 4:2 7:3 | 1:3 4:1 6:2', bs='arp pizz 38-55 r1 | 0:0 4:1',
  k='kit slot 0:.2 3:.15 6:.18 ; shake 2:.12 4:.15 7:.1', k2='kit cajon 0:.55 3:.3 4:.4 ; slot 1:.13 3:.2 6:.22 7:.14 ; shake 0:.18 1:.1 2:.16 3:.1 4:.18 5:.1 6:.16 7:.12 ; tamb 2:.18 6:.22',
  form='''
  i : - / bs k / sea dyn=.6
  A : ocarina / mb k / 
  A : ocarina+vpizz / mb bs k / 
  B : ~horn / hp k / bass=bass:0,4
  A : clarinet / mb ob bs k2 / 
  B : ~cello / hp mb k / bass=bass:0,4 pad=high
  A : xylo>tin>bassoon>vibes / bs k / orn=.1
  B : ~oboe+viola / hp ob k2 / bass=bass:0,4 pad=soft
  A : fiddle+recorder / mb hp k2 / bass=bass:0,4
  B+3 : ~violins / hp mb k2 / bass=bass:0,4 pad=low
  A+3 : violins+recorder / mb ob hp k2 / bass=bass:0,4 pad=soft
  A : ocarina / mb k / sea dyn=.7''', end='marimba', roll=.06)

piece('sunken-25', 'The Bell of the Drowned Village', 'it still rings for weddings; the fish have learned to dress',
  speed=.41, size=8, beat=2, key='G minor', hall=(3., .85), sway=.07, orn=.05, slow=1.6, air=1.3,
  A='g4:4 bb4:4 | a4:3 g4 d4:4 | eb4:4 g4:4 | f4:8 | g4:4 c5:4 | bb4:3 a4 g4:4 | a4:2 c5:2 bb4:2 a4:2 | g4:8',
  B='d5:4 g5:4 | f5:3 eb5 d5:4 | c5:4 eb5:4 | d5:8 | eb5:4 g5:4 | d5:3 c5 bb4:4 | c5:2 bb4:2 a4:2 f#4:2 | g4:8',
  a='Gm Gm Eb F Cm Gm F Gm', b='Gm Bb Cm Gm Eb Gm D Gm', i='Gm Eb Cm D',
  bl='arp chime 55-70 r9 | 0:0 | -', hp='arp concert 36-72 r7 | 0:0 2:2 4:4 | 0:0 3:3 4:4 6:5', gl='arp glass 72-86 r8 | - | 4:1 | - | 2:2', vb='arp vibes 58-79 r6 | 2:1 6:2 | - | 4:3 | -',
  k='kit mallet 0:.2 | -', k2='kit mallet 0:.35 4:.18 ; shack 6:.07',
  form='''
  i : - / bl hp / sea dyn=.45
  A : ~viola / hp bl k / sea
  A : ~low_rec+cello / hp vb k / 
  B : ~clarinet / hp gl k / pad=dark
  A : ~horn / bl vb k / bass pad=organ dyn=.9
  B : ~violins / hp gl k2 / bass pad=low
  A : ~violins+cello / hp bl vb k2 / bass pad=low
  A : ~viola / bl hp / sea dyn=.6''', end='concert', roll=.2)

piece('sunken-26', 'The Statue Breathes Once a Day', 'for as long as one breath lasts the columns stand again, and people cross the square with baskets',
  film=True, speed=.28, size=10, beat=2, key='C minor', hall=(3., 1.2), orn=.1, sway=.1, slow=1.8, air=.8,
  A='g4:6 eb4:4 | f4:4 g4:2 c4:4 | eb4:6 d4:2 c4:2 | bb3:4 c4:2 eb4:4 | g4:6 bb4:4 | ab4:4 g4:2 f4:4 | g4:10',
  B='c5:3 bb4 ab4:2 bb4:2 c5:2 | eb5:4 db5:2 c5:4 | f4:3 g4 ab4:2 c5:2 bb4:2 | g4:6 eb4:4 | ab4:3 bb4 c5:2 eb5:2 f5:2 | eb5:4 c5:2 ab4:4 | db5:4 c5:2 bb4:2 g4:2 | ab4:6 c5:4',
  C='c4:4 d4:2 eb4:4 | d4:4 eb4:2 f4:4 | eb4:4 f4:2 g4:4 | f4:4 g4:2 ab4:4 | g4:4 ab4:2 c5:4 | bb4:4 c5:2 d5:4 | eb5:6 d5:4 | c5:6 b4:4 | c5:10',
  D='eb4:6 g4:4 | c4:4 eb4:2 f4:4 | c4:6 g4:4 | g4:4 eb4:2 g4:4 | bb4:6 eb5:4 | c5:4 bb4:2 ab4:4 | d5:6 b4:4',
  E='g4:6 eb4:4 | c4:10 | -:4 g4:6',
  F='ab4:4 c5:6 | c5:4 ab4:6 | ab4:4 f4:6 | bb4:4 g4:6 | c5:4 ab4:6 | c5:4 eb5:6 | f5:4 db5:6 | c5:6 ab4:4',
  i='Cm9 Abmaj7 Cm9 Fm', a='Cm Fm Abmaj7 Eb Eb Fm Gm', r='Abmaj7 Fm Abmaj7 Eb Cm7 Dbmaj7 G', b='Fm Ab Fm Eb Ab Ab Bbm/Eb7 Ab', c='Cm Bb Cm Fm Abmaj7 Bb Cm/G Fm6/G7 Ab', e='Cm Abmaj7 C',
  tide='arp concert 36-80 r7 | 0:0 1:1 2:2 3:4 4:5 5:7 6:8 8:6 | 0:8 1:7 2:5 3:4 4:2 6:1 8:3', drip='arp kalimba 62-86 r4 | 3:2 8:4 | 1:5 6:1 | 4:3 | 0:4 5:2 9:3', bub='arp marimba 48-72 r2 | 0:0 2:2 3:3 5:1 6:2 8:3 9:4 | 0:1 2:3 4:2 5:4 7:3 8:1', lyr='arp gut 48-72 r2 | 0:0 2:1 3:2 4:3 6:2 8:1 9:2 | 0:0 1:2 3:3 5:1 6:3 8:2',
  press='arp cspic 43-58 r1 | 0:0 1:0 2:1 3:0 4:2 5:0 6:0 7:1 8:0 9:2',
  heart='kit giant 0:.6 1:.3 | -', walk='kit frame 0:.8 6:.5 ; tamb 4:.35 8:.4 ; cabasa 0:.3 2:.25 4:.3 6:.3 8:.35 | frame 0:.7 4:.3 6:.5 ; tamb 4:.35 8:.4 9:.25 ; cabasa 0:.3 2:.25 4:.3 6:.3 8:.35', surge='kit giant 0:1 6:.7 ; mallet 4:.4 8:.5 | giant 0:1 4:.5 6:.8 ; mallet 8:.5 9:.4',
  form='''
  i : - / tide heart / drone=deep:c2 sea dyn=.35>.75 tempo=.85
  A : ~low_rec / tide drip / pad=dark dyn=.6>.8
  A : ~cello-1+low_rec / tide drip heart / pad=dark with=D@~bowed dyn=.75>.9 rit=.3 sea
  B : oboe / lyr walk / bass=bass:0,6 tempo=1.18 dyn=.7>.85
  B : ~violins+oboe / lyr bub walk / bass=bass:0,6 with=F@~clarinet-1 pad=low tempo=1.18 dyn=.9>1.05 rit=.2
  C : ~cello+~bone-1 / press surge / pad=trem bass=bass:0,6 tempo=1.08 dyn=.6>1.25 swell rit=.5 hold=4
  A=r : ~violins+horn-1 / tide bub surge / bass=bass:0,6 pad=low with=D@~viola tempo=.95 dyn=1.15>.8 sea rit=.3
  E : ~low_rec / tide heart drip / pad=glass tempo=.75 dyn=.6>.35 sea''', end='gong: cello:c2,g2 viola:e4 bowed:g4,e5 concert:c2,g2,e3,g3,c4,e4,g4', roll=.16)

piece('sunken-27', 'What the Leviathan Hums', 'it is older than the city and has only the one tune; the bells learned it from below',
  film=True, speed=.27, size=8, beat=2, cut=2, key='F minor', hall=(3.6, 1.05), orn=0, sway=.05, slow=1.8, air=1.5,
  A='f4:8 | ab4:6 g4:2 | f4:4 eb4:4 | c4:8 | db4:4 f4:4 | ab4:4 bb4:4 | c5:6 bb4:2 | g4:8',
  B='c5:8 | eb5:6 db5:2 | c5:4 ab4:4 | bb4:8 | ab4:4 c5:4 | f5:4 eb5:4 | db5:4 bb4:4 | c5:8',
  E='ab4:8 | ab4:4 c5:4 | ab4:4 f4:4 | g4:8 | f4:4 ab4:4 | ab4:4 c5:4 | bb4:4 f4:4 | g4:8',
  i='F5 F5 Db Fm', a='Fm Fm Fm/Ab Fm Db Db/Eb Ab Cm', b='Fm Ab Fm/Db Eb Fm Db/Ab Bbm C', z='Fm Db F5 F5',
  tide='arp concert 41-80 r7 | 0:0 1:1 2:2 3:3 4:5 5:6 6:7 7:5 | 0:7 1:6 2:5 3:3 4:2 6:1', drip='arp kalimba 65-86 r4 | 3:2 | 1:4 6:1 | 5:3 | 0:4 7:2', bl='arp toll 53-65 r9 | 0:0 | - | - | -', low='arp cspic 41-58 r1 | 0:0 1:0 2:1 3:0 4:0 5:1 6:2 7:1', mid='arp aspic 56-73 r1 | 0:0 1:2 2:1 3:3 4:0 5:2 6:1 7:3',
  heart='kit sub 0:.5 1:.3 | -', k='kit war 0:.8 5:.4 ; sub 0:.5 ; mallet 4:.3 | war 0:.8 3:.4 6:.5 ; mallet 4:.3', k2='kit war 0:1 3:.6 6:.8 ; sub 0:.7 ; tenors 2:.4 4:.5 5:.5 7:.6 | war 0:1 3:.6 4:.7 6:.8 ; sub 0:.7 ; tenors 1:.4 2:.4 5:.5 7:.7', f='kit war 0:1 2:.7 4:.9 6:1 7:.8 ; tenors 0:.5 1:.5 2:.6 3:.7 4:.8 5:.8 6:.9 7:1',
  form='''
  i : - / heart drip / sea drone=ground:f2 dyn=.4>.6 tempo=.85
  A : ~monks-1 / heart drip / sea drone=ground:f2 dyn=.6>.75 tempo=.85 rit=.2
  A : ~cello-1+~low_rec / tide bl k / pad=dark dyn=.7>.85
  B : ~maids / tide k drip / bass=bass:0,4 pad=soft dyn=.8>.95 fill=f rit=.25 hold=2
  A : ~men-1+~cello-1 / k2 low / bass=bass:0,4 pad=low dyn=.95>1.1 fill=f tempo=1.15
  B : ~violins / k2 low mid / bass=bass:0,4 with=E@~men-1 pad=low dyn=1.1>1.2 fill=f tempo=1.15 rit=.4 hold=4
  A : ~glass+~low_rec / drip heart / sea pad=hum tempo=.7 dyn=.4>.55 swell=thunder
  B : ~women+~violins / k2 low mid tide / bass=bass:0,4 with=E@~men-1 pad=low dyn=1.2>1.35 fill=f tempo=1.1 rit=.5 hold=3
  z : - / heart tide bl / sea pad=hum tempo=.75 dyn=.5>.3''', end='tamtam: sub: ground:f1 monks:f3,c4 maids:ab4 bowed:c5', roll=.12)

piece('sunken-28', 'Tide-Bells of the Lower City', 'nobody pulls the ropes any more; twice a day the water does, and twice a day the drowned get up for work',
  film=True, speed=.24, size=6, beat=2, key='G minor', hall=(3.8, 1.05), orn=0, sway=.05, slow=1.9, air=1.5,
  A='g4:4 bb4:2 | a4:4 f4:2 | g4:2 bb4:2 d5:2 | c5:6 | eb5:4 d5:2 | c5:4 a4:2 | bb4:2 a4:2 f4:2 | g4:6',
  B='d5:6 | f5:4 eb5:2 | d5:4 bb4:2 | c5:6 | eb5:6 | g5:4 f5:2 | d5:2 c5:2 a4:2 | bb4:6',
  E='bb4:6 | a4:6 | bb4:6 | a4:6 | g4:6 | eb5:6 | f4:4 a4:2 | g4:6',
  i='Gm F Gm D5', a='Gm F Gm F Cm F Dm Gm', b='Gm Bb Gm F Cm Eb F Gm', z='Gm Eb G5 G5',
  bl='arp toll 55-67 r9 | 0:0 | - | 0:2 | -', ch='arp chime 70-84 r8 | - | 4:1 | - | 2:2', tide='arp concert 43-79 r6 | 0:0 1:1 2:2 3:4 4:5 5:6 | 0:6 1:5 2:4 3:2 4:1', bub='arp kalimba 65-86 r3 | 1:3 | 4:2 5:4 | 2:1 | 0:4 3:2', bas='arp bass 31-48 r5 | 0:0 4:1 | 0:0', low='arp cspic 43-60 r1 | 0:0 1:1 2:0 3:2 4:1 5:0', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:1 5:2', sp='arp bspic 28-43 r1 | 0:0 2:0 4:0 5:1',
  far='kit sub 0:.4 1:.22 | -', k='kit frame 0:.6 4:.35 ; mallet 2:.25 ; shake 0:.1 2:.08 4:.1 | frame 0:.6 3:.3 ; mallet 2:.25 4:.25 ; shake 0:.1 2:.08 4:.1',
  k2='kit war 0:1 3:.45 4:.6 ; sub 0:.7 ; tenors 2:.45 5:.5 ; frame 1:.3 3:.35 | war 0:1 2:.55 4:.65 ; sub 0:.7 ; tenors 1:.35 3:.5 5:.6', f='kit war 0:1 2:.8 4:1 ; tenors 0:.5 1:.6 2:.7 3:.8 4:.9 5:1 ; sub 0:.7',
  form='''
  i : - / bl far / sea dyn=.4>.55
  A : ~maids / bl bub / sea drone=ground:g1 dyn=.55>.7
  A : ~cello-1 / tide bl k / pad=dark dyn=.7>.85
  B : ~viola>~low_rec / tide bub k / bass pad=soft dyn=.85>.95 every=4 fill=f rit=.25 hold=2
  A : ~women+~violins-1 / k2 sp low / pad=low with=E@~men-1 dyn=1>1.1 fill=f tempo=1.12
  B : ~violins / k2 sp low mid / pad=low with=E@~men-1 dyn=1.1>1.2 fill=f tempo=1.12 rit=.5 hold=5
  A : ~glass+~monks-1 / bl bub / sea pad=hum dyn=.4>.55 tempo=.85 swell=thunder
  B : ~maids / tide bl / sea pad=hum dyn=.55>.75 rit=.3
  A+2 : ~women+~violins / k2 sp low mid / pad=low+choir with=E@~men-1+~cello-1 dyn=1.15>1.25 fill=f tempo=1.12
  B+2 : ~women+~violins / k2 sp low mid tide / pad=low+choir with=E@~men-1+~cello-1 dyn=1.25>1.4 fill=f tempo=1.12 rit=.55 hold=4
  z+2 : - / bl ch far / sea dyn=.5>.3 tempo=.85''', end='toll:a3 tamtam: ground:a1 monks:a3 maids:e5 concert:a2,e3,a3,c4,e4', roll=.13)

piece('sunken-29', 'Ballet for Nine Jellyfish', 'the roof fell in long ago, so there is a skylight now, and every noon the company rehearses in the beam',
  film=True, speed=.21, size=6, beat=2, key='Ab major', hall=(3., 1.), orn=0, sway=.06, slow=1.7, air=2.,
  A='c5:4 eb5:2 | ab5:4 g5:2 | f5:4 c5:2 | eb5:6 | db5:4 f5:2 | eb5:4 c5:2 | bb4:2 c5:2 db5:2 | c5:6 | c5:4 eb5:2 | ab5:4 bb5:2 | c6:4 ab5:2 | g5:6 | f5:4 db5:2 | eb5:4 c5:2 | bb4:2 db5:2 g4:2 | ab4:6',
  B='f5:6 | e5:4 g5:2 | ab5:6 | eb5:6 | db5:4 f5:2 | c5:4 eb5:2 | bb4:4 d5:2 | eb5:6 | f5:6 | g5:4 bb5:2 | ab5:6 | c5:6 | db5:4 eb5:2 | f5:4 ab5:2 | g5:4 f5:2 | eb5:6',
  E='ab4:6 | c5:6 | ab4:6 | g4:6 | ab4:6 | ab4:6 | g4:6 | ab4:6 | ab4:6 | eb4:6 | ab4:6 | bb4:6 | ab4:6 | ab4:6 | g4:6 | eb4:6',
  F='ab4:6 | g4:6 | ab4:6 | c5:6 | ab4:6 | ab4:6 | f4:6 | g4:6 | ab4:6 | bb4:6 | c5:6 | ab4:6 | f4:6 | ab4:6 | bb4:6 | g4:6',
  i='Ab Fm Db Eb', a='Ab Ab Fm Eb Db Ab Eb Ab Ab Ab Ab Eb Db Ab Eb Ab', b='Fm C Fm Ab Db Ab Bb Eb Fm Eb Fm Ab Bbm Db Eb Eb', z='Ab Db Ab Ab',
  oom='arp bass 31-48 r5 | 0:0', pah='stab vpizz:62-75 apizz:55-66 | 2:.65 4:.55', bub='arp kalimba 67-88 r3 | 1:3 | 4:2 5:4 | 2:1 | 0:4 3:2', vib='arp vibes 60-80 r5 | 0:0 2:2 4:3 | 1:1 3:3', hp='arp concert 44-80 r5 | 0:0 1:1 2:2 3:4 4:5 5:6 | 0:6 1:5 2:4 3:3 4:2 5:1', mid='arp aspic 55-73 r1 | 0:0 1:1 2:2 3:3 4:2 5:1',
  far='kit triangle 0:.08 | -', k='kit tap 0:.35 2:.2 4:.18 ; triangle 0:.08 | tap 0:.35 2:.2 4:.18 5:.15', k2='kit frame 0:.8 2:.35 4:.35 ; sub 0:.5 ; tamb 2:.18 4:.16 ; tap 1:.15 3:.2 5:.2 | frame 0:.8 2:.35 4:.35 5:.3 ; sub 0:.5 ; tamb 2:.18 4:.16', f='kit frame 0:.8 2:.6 4:.8 ; mallet 1:.4 2:.5 3:.6 4:.7 5:.8',
  form='''
  i : - / bub hp / sea dyn=.45>.55
  A : ~clarinet / oom pah bub / dyn=.65>.8
  B : ~viola / oom pah vib k / dyn=.8>.9 fill=f
  A : ~violins-1 / oom pah hp k / pad=soft dyn=.9>1.05 fill=f rit=.3 hold=3
  A : glock / bub vib / sea pad=glass tempo=.8 dyn=.45>.6
  B : ~cello-1 / oom hp k / pad=soft with=F@~maids dyn=.8>1 fill=f
  A : ~violins+~oboe / oom pah hp k2 mid / pad=low with=E@~women dyn=1.1>1.2 fill=f tempo=1.06
  B : ~violins / oom pah hp k2 mid / pad=low+choir with=F@~women+~cello-1 dyn=1.2>1.3 fill=f tempo=1.06 rit=.45 hold=4
  A : ~clarinet / oom bub / sea dyn=.6>.4 tempo=.9 rit=.4''', end='concert:ab2,eb3,ab3,c4,eb4 vibes:ab5 maids:eb5', roll=.14)
