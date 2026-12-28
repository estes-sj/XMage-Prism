"""An eighth and a ninth last-fight song for every room: each in a style the room does not have yet, and in two new ones,
a mass for choir and organ and a chase on broken beats."""
from books.finale2 import FORMS, ROCK8, over, row, styled

FORMS['requiem'] = '''
  l : - / lr / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~women+~men-1+~violins / og d1 ch / pad=low+organ bass=tuba:0 dyn=1.55 fill=fl
  A : ~men-1+~cello-1 / cs og d1 / bass=bass:0 dyn=1.35 fill=fl
  A : ~women+~violins / vs cs og d1 / with=H@~men-1 bass=tuba:0 dyn=1.45 fill=fl
  B : ~men-1+~women+~{hi} / vi cs bs d1 / pad=low+organ bass=tuba:0 dyn=1.5 fill=fl
  a : - / cs vs co d1 ch / dyn=1>1.2 fill=fl swell=thunder
  H=a : ~women+~men-1 / og d2 / pad=choir bass=pedal:0 dyn=1.4 fill=fl
  A+{m} : ~men-1+~women+~{hi} / vs cs bs og d2 / bass=tuba:0 dyn=1.55 tempo=1.06 fill=fl
  B+{m} : ~women+~violins+~men-1 / vi cs bs d2 ch / pad=low+organ bass=tuba:0 dyn=1.6 tempo=1.08 fill=fl
  A+{u} : ~women+~men-1+~violins+~{hi} / vs cs bs og d2 ch br / with=H@~{lo} pad=low+choir+organ bass=tuba:0 dyn=1.7 tempo=1.12 fill=fl'''
FORMS['breaks'] = '''
  l : - / lr a1 / pad=trem dyn=.15>1.3 swell=cymbal
  J=i : ~{hi}+~violins+~women / a1 bk st / pad=low bass=pulse:0 dyn=1.5 fill=fl
  A : ~{hi} / bk sb c1 / pad=soft dyn=1.35 fill=fl
  A : ~{hi}+~{lo} / bk sb a1 c1 / with=H@~women dyn=1.45 fill=fl
  B : ~women+~violins+~men-1 / b2 s2 a2 st / pad=wide dyn=1.5 fill=fl
  a : - / kd sb co c2 / dyn=1.05>1.2 fill=fl
  H=a : ~men-1+~women / hf sb a1 / pad=low dyn=1.35 fill=fl swell=cymbal
  A+{m} : ~laser+~{hi} / b2 sb a2 st c1 / with=H@~women dyn=1.5 fill=fl
  B+{m} : ~women+~violins+~men-1 / b2 s2 a2 st ch / pad=wide dyn=1.6 fill=fl
  A+{u} : ~laser+~{hi}+~women+~violins / b2 sb a2 a1 st cs ch / with=H@~men-1 pad=low dyn=1.7 fill=fl'''
OG = 'arp organ 48-76 r1 | ' + ' '.join(f'{k}:{s}' for k, s in enumerate((0, 2, 1, 3, 2, 4, 3, 1))) + ' | ' + ' '.join(f'{k}:{s}' for k, s in enumerate((4, 2, 3, 1, 2, 0, 1, 3)))
BEAT = dict(
    bk='kit kick 0:1 1:.8 5:.9 ; snare 2:1 3.5:.35 4.5:.35 6:1 ; hat 0:.6 1:.4 2:.6 3:.5 4:.6 5:.4 6:.6 7:.5 | kick 0:1 1:.8 4.5:.8 5:.8 ; snare 2:1 3.5:.35 6:1 7:.45 7.5:.35 ; hat 0:.6 1:.4 2:.6 3:.5 4:.6 5:.4 6:.6 7:.5',
    b2='kit kick 0:1 1:.9 5:1 ; snare 2:1 3.5:.45 4.5:.45 6:1 ; ride 0:.6 1:.5 2:.6 3:.5 4:.6 5:.5 6:.6 7:.5 ; crash 0:.6 ; war 0:.6 | kick 0:1 1:.9 4.5:.9 5:.9 ; snare 2:1 3.5:.45 6:1 7:.6 7.5:.5 ; ride 0:.6 1:.5 2:.6 3:.5 4:.6 5:.5 6:.6 7:.5 ; war 0:.5',
    hf='kit kick 0:1 3:.6 ; snare 4:1 ; war 0:.9 4:.5 ; sub 0:.8 ; hat 1:.4 2:.5 3:.4 5:.4 6:.5 7:.4 7.5:.3')


def requiem(*a, **k):
    styled(a[0], a[1], a[2], 'requiem', *a[3:], **ROCK8, og=OG, more=dict(kit=-1, arp=-7), **k)


def breaks(*a, bars=('0:1.5 -:0.5 0:1 -:2 0:1 7:1 10:1', '0:1.5 -:0.5 0:1 -:1 12:1 10:1 7:2'), **k):
    styled(a[0], a[1], a[2], 'breaks', *a[3:], **ROCK8, machine=True, sb=over('pulse', k['a'], bars, 33), s2=over('pulse', k['b'], bars, 33), **BEAT, **k)


GAL = ('0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 3:1.5 2:1.5 0:1',)
# --- eighth songs: a style of finale2.py that the room was still missing
styled('bard-fight-8', 'Fists on the Tables', 'left fist, right fist, somebody else’s mug', 'stomp', 'E minor', .185, **ROCK8, hi='fiddle', lo='tenor-1', u=2, riff=('0:1.5 0:0.5 0:1 3:1 0:1.5 0:0.5 5:1 3:1', '0:1.5 0:0.5 0:1 7:1 5:1 3:1 0:2'), hall=(1.4, .94),
  A='e5:2 e5 g5 b5:2 a5 g5 | a5:2 f#5 d5 a4:4 | e5:2 e5 g5 b5:2 d6:2 | b5:8 | c6:2 b5 a5 g5:2 e5:2 | d6:2 b5 g5 d5:4 | c6 b5 a5 e5 f#5:2 d#5:2 | e5:8', a='Em D Em Em C G B Em',
  B='g5:4 b5:3 a5 | a5:4 f#5:4 | g5:4 e5:3 g5 | b5:8 | c6:4 g5:4 | d6:4 b5:4 | a5:3 b5 c6:2 a5:2 | b5:4 f#5:4', b='G D C G C G Am B', c1='arp gut 47-71 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
styled('graveyard-fight-8', 'The Hearse Takes the Corner', 'on two wheels, with the band still on the roof', 'waltz', 'C minor', .158, (3, 3), (2, 4), hi='fiddle', lo='clarinet-1', u=2, push=(0, 1.5), hall=(2., .92),
  A='c5:2 g5:2 eb5:2 | d5 eb5 d5 c5 b4:2 | c5:2 ab5:2 f5:2 | eb5 f5 eb5 d5 c5:2 | ab4:2 f5:2 c5:2 | g5 ab5 g5 f5 eb5:2 | d5:2 f5:2 ab5:2 | g5:4 b4:2', a='Cm G Fm Cm Fm Cm Ddim G',
  B='eb5:4 g5:2 | bb5:4 f5:2 | ab5:4 eb5:2 | c5:6 | f5:4 ab5:2 | c6:4 g5:2 | eb5:2 d5:2 c5:2 | b4:4 d5:2', b='Eb Bb Ab Cm Fm Cm Ab G', c1='arp organ 48-74 r1 | 0:0 1:1 2:2 3:3 4:4 5:3', c2='arp xylo 69-90 r1 | 0:0 1:1 2:2 3:3 4:2 5:1')
styled('lavahall-fight-8', 'The Floor Is the Drum', 'which is bad news for anyone standing on it', 'stomp', 'C minor', .205, **ROCK8, hi='bone', lo='bassoon-1', u=1, riff=('0:1.5 0:0.5 0:1 1:1 0:1.5 0:0.5 3:1 1:1', '0:1.5 0:0.5 0:1 6:1 5:1 3:1 0:2'), hall=(2.5, .84), air=2.,
  A='c5:2 c5 eb5 g5:2 f5 eb5 | ab5:2 g5 f5 c5:4 | c5:2 c5 eb5 g5:2 bb5:2 | g5:8 | ab5:2 g5 f5 eb5:2 c5:2 | bb5:2 ab5 g5 eb5:4 | f5 eb5 d5 c5 b4:2 d5:2 | c5:8', a='Cm Fm Cm Cm Ab Eb G Cm',
  B='eb5:4 g5:3 bb5 | ab5:4 c6:4 | bb5:4 g5:3 eb5 | f5:8 | ab5:4 f5:4 | g5:4 eb5:4 | d5:3 f5 ab5:2 f5:2 | g5:4 b4:4', b='Eb Ab Eb Bb Fm Cm Ddim G', c1='kit giant 0:.6 2:.5 ; anvil 4:.3')
styled('hoard-fight-8', 'Return What You Took', 'she knows it by weight', 'folk', 'E minor', .172, **ROCK8, hi='oboe', lo='bassoon-1', u=2, riff=('0:1 0:0.5 0:0.5 0:1 0:1 3:1 2:1 0:1 -2:1', '0:1 0:0.5 0:0.5 0:1 0:1 7:1 5:1 3:1 2:1'), hall=(2.3, .9),
  A='e5 g5 b5 g5 a5 g5 f#5:2 | g5 e5 c5 e5 g5:4 | a5 g5 f#5 e5 d5 f#5 a5:2 | b5:4 g5:4 | e5 g5 b5 e6 d6 b5 g5:2 | c6 b5 a5 g5 e5:4 | f#5 a5 b5 a5 f#5 d#5 b4:2 | e5:8', a='Em C D G Em Am B Em',
  B='b5:6 g5:2 | a5:6 f#5:2 | g5:6 c6:2 | b5:8 | c6:6 a5:2 | b5:6 g5:2 | a5:3 c6:3 e5:2 | d#5:4 f#5:4', b='Em D C G Am Em Am B', c1='arp harp 45-76 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', c2='kit glint 0:.25 3:.2 6:.25 ; tamb 2:.4 6:.4')
styled('manor-fight-8', 'The Door That Was a Wall', 'something is walking behind the paper, at your pace', 'dark', 'G minor', .202, **ROCK8, hi='viola', lo='cello-1', u=3, machine=True, hall=(2.2, .9),
  A='g4:3 bb4 d5:4 | eb5:3 d5 bb4:4 | c5:3 eb5 g5:2 f5:2 | d5:8 | g5:3 f5 d5:4 | eb5:3 g5 bb4:4 | a4:3 c5 eb5:2 f#5:2 | g5:8', a='Gm Eb Cm Gm Gm Eb D7 Gm',
  B='bb5:4 g5:4 | a5:4 f5:4 | g5:4 eb5:4 | d5:8 | c6:4 g5:4 | bb5:4 d5:4 | g5:3 a5 eb5:4 | f#5:4 a5:4', b='Gm F Eb Bb Cm Gm Cm D', c1='arp harpsi 50-77 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp toll 67-79 r5 | 0:0 | -')
styled('foundry-fight-8', 'Every Hammer Falls Together', 'and the roof lifts, a little, each time', 'stomp', 'A minor', .195, **ROCK8, hi='bone', lo='bassoon-1', u=2, riff=('0:1.5 0:0.5 0:1 3:1 0:1.5 0:0.5 5:1 3:1', '0:1.5 0:0.5 0:1 7:1 5:1 5:1 3:2'), hall=(1.8, .88),
  A='a4:2 a4 c5 e5:2 d5 c5 | g5:2 e5 c5 g4:4 | a4:2 a4 c5 e5:2 g5:2 | a5:8 | f5:2 e5 d5 c5:2 a4:2 | g5:2 f5 e5 c5:4 | d5 e5 f5 d5 b4:2 g#4:2 | a4:8', a='Am C Am Am F C E Am',
  B='c6:4 a5:3 g5 | b5:4 g5:4 | a5:4 f5:3 a5 | e5:8 | f5:4 a5:4 | e5:4 c6:4 | b5:3 a5 f5:2 d5:2 | e5:4 g#5:4', b='F G F C Dm Am Bdim E', c1='kit anvil 0:.4 2:.4 ; brake 4:.3 6:.2', c2='arp marimba 45-69 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
styled('grove-fight-8', 'The Hedge Has Teeth', 'and a very good sense of rhythm', 'reel', 'A dorian', .155, **ROCK8, hi='recorder', lo='fiddle', u=2, hall=(1.8, .94),
  A='a5 e5 c5 e5 a5 b5 c6 a5 | g5 d5 b4 d5 g5 a5 b5 g5 | a5 e5 c5 e5 a5 c6 b5 a5 | f#5 a5 d6 a5 f#5:2 d5:2 | c6 g5 e5 g5 c6 d6 e6 c6 | b5 g5 d5 g5 b5:2 g5:2 | a5 g5 e5 d5 c5 b4 g4 b4 | a4:2 e5:2 a5:4', a='Am G Am D C G Em Am',
  B='c6:3 b5 a5:2 e5:2 | b5:3 a5 g5:2 d5:2 | a5:3 g5 f#5:2 d5:2 | e5:8 | f5:3 g5 a5:2 c6:2 | g5:3 a5 b5:2 d6:2 | e6 d6 c6 b5 a5 g5 e5 g5 | a5:4 e5:4', b='Am G D Em F G Am Am',
  C='a5:4 e5:4 | g5:4 d5:4 | c5:2 e5:2 a5:4 | f#5:8 | c6:4 g5:4 | b5:4 g5:4 | e5:2 g5:2 b5:4 | a5:8', c='Am G Am D C G Em Am', c1='arp kalimba 57-81 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
styled('icehall-fight-8', 'Avalanche, Counted In', 'one flake, two flakes', 'taiko', 'D minor', .175, (3, 3, 2), (3, 6), hi='oboe', lo='cello', u=2, hall=(3., .9), air=3.2, riff=('0:1 0:0.5 0:0.5 0:1 0:1 3:1 2:1 0:1 -2:1',),
  A='d5:3 f5:3 a5:2 | g5 f5 e5 c5:3 e5:2 | d5:3 bb4:3 f5:2 | a5:8 | d5:3 a5:3 c6:2 | bb5 a5 g5 d5:3 g5:2 | e5:3 g5:3 c#5:2 | d5:8', a='Dm C Bb F Dm Gm A7 Dm',
  B='f5:6 a5:2 | g5:6 c6:2 | bb5:6 f5:2 | a5:8 | g5:6 bb5:2 | a5:6 f5:2 | e5:3 g5:3 bb5:2 | a5:4 c#5:4', b='F C Bb F Gm Dm Edim A', i='Dm Bb C Dm', c1='arp glock 76-98 r2 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit sleigh 0:.4 1:.25 2:.25 3:.4 4:.25 5:.25 6:.4 7:.25')
styled('skytemple-fight-8', 'The Prayer Wheels Spin by Themselves', 'faster, and faster, and one has left the wall', 'waltz', 'B minor', .165, (3, 3), (2, 4), hi='flute', lo='warm', u=2, push=(0, 1.5), hall=(2.7, .95), air=3.2,
  A='b4:2 f#5:2 d5:2 | c#5 d5 e5 f#5 a5:2 | g5:2 e5:2 b4:2 | f#5 g5 f#5 e5 d5:2 | g5:2 b5:2 d6:2 | c#6 b5 a5 g5 e5:2 | f#5:2 e5:2 c#5:2 | b4:6', a='Bm A Em Bm G A F# Bm',
  B='d6:4 b5:2 | c#6:4 a5:2 | b5:4 g5:2 | f#5:6 | e5:4 g5:2 | f#5:4 b5:2 | e5:2 g5:2 c#5:2 | a#4:4 f#5:2', b='Bm A G D Em Bm C#dim F#', c1='arp zither 54-81 r1.5 | 0:0 1:1 2:2 3:3 4:4 5:3', c2='arp chime 66-85 r4 | 0:1 | 3:2')
styled('library-fight-8', 'Index, Appendix, Explosion', 'please return the book to any fire', 'synth', 'G minor', .2, **ROCK8, hi='clarinet', lo='cello-1', u=3, machine=True, hall=(1.8, .92),
  A='g4 bb4 d5 g5 f5:2 d5:2 | eb5:3 d5 bb4:4 | c5 eb5 g5 bb5 a5:2 f5:2 | d5:8 | g5 bb5 d6 bb5 g5:2 d5:2 | c6:3 bb5 g5:4 | a5 g5 f#5 d5 eb5:2 c5:2 | g5:8', a='Gm Eb Cm/F Bb Gm Cm D7 Gm',
  B='bb5:4 d6:4 | a5:4 c6:4 | g5:4 bb5:4 | f5:8 | eb5:4 g5:4 | d5:4 bb5:4 | g5:3 c6 eb5:4 | f#5:8', b='Gm F Eb Bb Cm Gm Cm D', c1='arp harpsi 55-79 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp piano 43-67 r1 | 0:0 3:2 6:1')
styled('sunken-fight-8', 'Hang Ten Thousand Fathoms', 'the wave is going up; so are you', 'surf', 'A harm', .155, **ROCK8, hi='sax-1', lo='cello-1', u=2, riff=('0 0 7 0 12 0 7 5', '0 0 7 0 3 2 0:2'), hall=(2.7, .9),
  A='a4 a4 c5 e5 a5:2 g#5 e5 | f5 e5 d5 c5 d5:4 | b4 b4 d5 f5 g#5:2 f5 d5 | e5:4 c5:4 | a4 c5 e5 a5 c6:2 b5 a5 | f5 a5 d6 a5 f5:4 | e5 d5 b4 d5 g#4 b4 d5 e5 | a4:8', a='Am Dm E7 Am Am Dm E7 Am',
  B='c6:4 a5:4 | b5:4 g5:4 | a5:4 f5:4 | e5:8 | d5:4 f5:4 | c5:4 e5:4 | b4:3 d5 f5:2 a5:2 | g#5:8', b='Am G F C Dm Am Bdim E', c1='arp organ 52-72 r1 | 1:1 3:2 5:3 7:2', c2='arp vibes 60-84 r2 | 0:0 1:2 2:3 3:1 4:4 5:3 6:2 7:1')
styled('desert-fight-8', 'The Dune Moves Tonight', 'all of it, all at once, with you on it', 'taiko', 'G hijaz', .17, (3, 3, 2), (3, 6), hi='oboe', lo='clarinet-1', u=2, hall=(2.5, .9), air=2.8, riff=('0:1 0:0.5 0:0.5 0:1 0:1 1:1 0:1 4:1 1:1',),
  A='g5:3 d5:3 b5:2 | c6 b5 ab5 g5:3 eb5:2 | f5 g5 ab5 f5:3 c5:2 | d5:8 | g5:3 b5:3 d6:2 | c6 b5 ab5 c6:3 g5:2 | ab5 g5 f5 d5:3 b4:2 | g5:8', a='G Cm Fm G G Cm Ddim G',
  B='c6:6 g5:2 | bb5:6 f5:2 | ab5:6 eb5:2 | g5:8 | ab5:6 c6:2 | g5:6 eb5:2 | f5:3 ab5:3 d5:2 | b4:4 d5:4', b='Cm Bb Ab Eb Fm Cm Ddim G', i='G Fm Cm G', c1='arp zither 52-81 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit frame 0:.8 3:.5 6:.6 ; rim 1:.3 1.5:.25 2:.4 4:.35 5:.3 7:.4 ; tamb 3:.35 6:.35')
styled('blackspire-fight-8', 'The Count Requests the Pleasure', 'it is not a request', 'waltz', 'F# harm', .162, (3, 3), (2, 4), hi='fiddle', lo='cello-1', u=1, push=(0, 1.5), hall=(2.8, .86), air=2.2,
  A='f#5:2 c#6:2 a5:2 | g#5 a5 g#5 f#5 f5:2 | f#5:2 d6:2 b5:2 | a5 b5 a5 g#5 f#5:2 | d5:2 b5:2 g#5:2 | f#5 g#5 f#5 f5 c#5:2 | b4:2 d5:2 g#5:2 | c#6:4 f5:2', a='F#m C# Bm F#m G#dim F#m G#dim C#',
  B='a5:4 c#6:2 | b5:4 g#5:2 | f#5:4 a5:2 | e5:6 | d5:4 f#5:2 | c#5:4 a5:2 | b5:2 a5:2 g#5:2 | f5:4 c#6:2', b='A E D A Bm F#m G#dim C#', c1='arp organ 47-74 r1 | 0:0 1:1 2:2 3:3 4:4 5:3', c2='arp harpsi 49-78 r1 | 0:4 1:3 2:2 3:1 4:2 5:3')
styled('winterhold-fight-8', 'Shields Up, Voices Up', 'if we must fall, then in tune', 'metal', 'D minor', .17, **ROCK8, hi='tenor', lo='men', u=2, hall=(2.3, .9), push=(1, 1.5, 3, 5.5), riff=GAL,
  A='d5:3 f5 a5:4 | c6:3 a5 g5:4 | bb5:3 a5 f5:2 d5:2 | a5:8 | d5:3 f5 a5:4 | g5:3 a5 bb5:4 | a5:3 g5 e5:2 c#5:2 | d5:8', a='Dm C Bb F Dm Gm A Dm',
  B='f5:4 a5:3 c6 | g5:4 c6:4 | d6:4 bb5:3 a5 | a5:8 | bb5:4 g5:4 | a5:4 f5:4 | e5:3 g5 bb5:4 | a5:4 e5:4', b='F C Bb Dm Gm Dm Edim A', c1='arp psaltery 57-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
styled('sanctum-fight-8', 'The Pentagram Is Upside Down', 'nobody had checked; something has noticed', 'dark', 'C# minor', .2, **ROCK8, hi='clarinet', lo='viola', u=3, machine=True, hall=(2.4, .92), air=3.,
  A='c#5:3 e5 g#5:4 | a5:3 g#5 e5:4 | f#5:3 a5 c#6:2 a5:2 | g#5:8 | c#6:3 b5 g#5:4 | a5:3 c#6 e5:4 | d#5:3 f#5 a5:2 d#5:2 | c#5:8', a='C#m A F#m C#m C#m A D#dim C#m',
  B='e5:4 b5:4 | d#5:4 b5:4 | c#5:4 a5:4 | g#5:8 | a5:4 c#6:4 | g#5:4 e5:4 | f#5:3 g#5 a5:4 | g#5:4 c5:4', b='E B A E F#m C#m F#m G#', c1='arp harp 49-80 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp glock 80-98 r3 | 0:1 3:3 | 6:2')
styled('colosseum-fight-8', 'Eight Gates Open', 'nobody has said what is behind the other seven', 'taiko', 'A minor', .172, (3, 3, 2), (3, 6), hi='trumpet', lo='bone-1', u=2, hall=(2.8, .86), riff=('0:1 0:0.5 0:0.5 0:1 0:1 0:1 3:1 5:1 3:1',),
  A='a4:3 c5:3 e5:2 | f5 e5 d5 c5:3 a4:2 | g4:3 b4:3 d5:2 | e5:8 | a5:3 e5:3 c5:2 | d5 e5 f5 a5:3 f5:2 | e5:3 b4:3 g#4:2 | a4:8', a='Am F G Am Am Dm E Am',
  B='c5:6 e5:2 | d5:6 g5:2 | f5:6 c5:2 | e5:8 | f5:6 a5:2 | e5:6 c5:2 | d5:3 f5:3 b4:2 | e5:4 g#5:4', b='C G F C Dm Am Bdim E', i='Am F G Am', c1='kit rope 0:.6 1:.3 1.5:.35 2:.4 3:.6 4:.3 4.5:.35 5:.4 6:.6 7:.5', c2='arp gut 45-72 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
styled('galleon-fight-8', 'Broadside', 'forty guns, one match', 'metal', 'E minor', .168, **ROCK8, hi='fiddle', lo='men', u=2, hall=(1.9, .92), push=(1, 1.5, 3, 5.5), riff=('0:1 0:0.5 0:0.5 0:1 0:0.5 0:0.5 7:1 5:1 3:1 2:1', GAL[0]),
  A='e5 g5 b5 e6 d6 b5 g5:2 | a5 f#5 d5 f#5 a5:4 | g5 e5 c5 e5 g5 b5 c6:2 | b5:8 | e5 g5 b5 e6 d6 b5 a5:2 | c6 b5 a5 g5 e5:4 | f#5 g5 a5 b5 a5 f#5 d#5:2 | e5:8', a='Em D C G Em Am B Em',
  B='b5:4 d6:3 b5 | a5:4 f#5:4 | g5:4 c6:3 g5 | b5:8 | a5:4 c6:4 | g5:4 e5:4 | f#5:3 a5 c6:2 a5:2 | b5:4 d#5:4', b='G D C G Am Em F#dim B', c1='arp gut 47-71 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
styled('shrine-fight-8', 'Paper Tiger, Neon Teeth', 'it was a parade until a minute ago', 'synth', 'D minor', .19, **ROCK8, hi='flute', lo='zither', u=3, machine=True, hall=(2., .94), air=3.,
  A='d5 f5 g5 a5 c6:2 a5 g5 | f5 g5 a5 f5 d5:4 | c5 d5 f5 g5 a5:2 g5:2 | a5:8 | d6 c6 a5 g5 a5:2 f5:2 | g5 a5 bb5 g5 d5:4 | e5 g5 a5 g5 e5:2 c#5:2 | d5:8', a='Dm Bb F F Dm Gm A Dm',
  B='a5:4 d6:4 | c6:4 g5:4 | bb5:4 f5:4 | a5:8 | g5:4 bb5:4 | f5:4 a5:4 | e5:3 g5 bb5:4 | a5:4 c#5:4', b='Dm C Bb F Gm Dm Edim A', c1='arp zither 57-81 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit clack 0:.4 3:.4 6:.4 ; block 2:.3 5:.3 7:.3')
styled('stardeck-fight-8', 'Reactor at One Hundred and Ten', 'the engineer has stopped apologizing', 'metal', 'F# minor', .175, **ROCK8, hi='laser', lo='cello', u=3, hall=(2., .94), air=3., push=(1, 3, 5, 7), riff=(' '.join(['0:0.5'] * 12) + ' 3:1 5:1', ' '.join(['0:0.5'] * 12) + ' 7:1 6:1'),
  A='f#5:3 a5 c#6:4 | b5:3 a5 e5:4 | d5:3 f#5 a5:2 b5:2 | c#6:8 | f#5:3 a5 c#6:4 | d6:3 c#6 b5:4 | g#5:3 b5 d6:2 b5:2 | f#5:8', a='F#m E D A F#m Bm E7 F#m',
  B='a5:4 e5:4 | b5:4 g#5:4 | a5:4 f#5:4 | c#6:8 | d6:4 b5:4 | c#6:4 a5:4 | b5:3 a5 g#5:4 | f5:4 g#5:4', b='A E D A Bm F#m E C#', c1='arp blip 60-84 r.5 | 0:0 0.5:2 1:1 1.5:3 2:2 2.5:4 3:3 3.5:1 4:0 4.5:2 5:1 5.5:3 6:2 6.5:4 7:3 7.5:1')
styled('skyline-fight-8', 'Rooftop to Rooftop, Mind the Gap', 'spies, twelve floors up, in good shoes', 'surf', 'E minor', .158, **ROCK8, hi='trumpet', lo='sax-1', u=2, riff=('0 0 7 0 8 0 9 8', '0 0 7 0 10 9 8 7'), hall=(1.9, .92),
  A='e5 e5 g5 b5 d#6:2 b5:2 | c6 b5 a5 g5 e5:4 | f#5 f#5 a5 c6 b5:2 a5:2 | g5:4 b4:4 | e5 g5 b5 e6 d6:2 b5:2 | c6 a5 e5 a5 c6:4 | b5 a5 f#5 a5 d#5 f#5 a5 b5 | e5:8', a='Em Am B7 Em Em Am B7 Em',
  B='g5:4 b5:4 | a5:4 d6:4 | c6:4 g5:4 | b5:8 | a5:4 c6:4 | g5:4 b5:4 | f#5:3 a5 c6:2 a5:2 | b5:8', b='G D C G Am Em F#dim B', c1='arp vibes 59-83 r1.5 | 0:0 1:2 2:3 3:1 4:4 5:3 6:2 7:1', c2='arp piano 52-76 r1 | 1:1 3:2 5:3 7:2')
# --- ninth songs: the two new styles
requiem('bard-fight-9', 'Hymn of the Broken Chair', 'the choir only knows this one and the rude one', 'G minor', .175, hi='fiddle', lo='tenor', u=2, hall=(1.8, .92),
  A='g5:3 a5 bb5:2 g5:2 | f5:3 g5 d5:4 | eb5:3 f5 g5:2 c5:2 | d5:8 | g5:3 a5 bb5:2 d6:2 | c6:3 bb5 g5:4 | a5:3 g5 f#5:2 d5:2 | g5:8', a='Gm Bb Cm Gm Gm Cm D Gm',
  B='bb5:4 f5:4 | c6:4 a5:4 | g5:4 bb5:4 | f5:8 | eb5:4 g5:4 | d5:4 bb5:4 | c5:3 eb5 g5:4 | f#5:8', b='Bb F Eb Bb Cm Gm Cm D')
requiem('graveyard-fight-9', 'Mass for the Newly Awake', 'everybody rise; no, everybody', 'D minor', .185, hi='violins', lo='bassoon-1', u=1, hall=(3., .86), air=2.2,
  A='d5:4 e5:2 f5:2 | g5:3 f5 d5:4 | e5:4 g5:2 c#5:2 | d5:8 | a5:4 bb5:2 a5:2 | g5:3 a5 bb5:4 | a5:2 g5:2 e5:2 c#5:2 | d5:8', a='Dm Gm A7 Dm Dm Gm A Dm',
  B='f5:4 a5:4 | c6:4 g5:4 | bb5:4 f5:4 | a5:8 | bb5:4 g5:4 | a5:4 f5:4 | e5:3 g5 bb5:4 | a5:4 c#5:4', b='F C Bb F Gm Dm Edim A')
breaks('lavahall-fight-9', 'Faster Than the Lava', 'which is, today, extremely fast', 'E phrygian', .172, hi='bone', lo='bassoon', u=2, hall=(1.9, .86), air=2.2,
  A='e5:3 f5 e5:2 b4:2 | c5:3 d5 e5:4 | d5:3 f5 a5:2 f5:2 | e5:8 | g5:3 a5 b5:2 g5:2 | a5:3 g5 f5:4 | f5:2 d5:2 a4:2 d5:2 | e5:8', a='Em Am Dm Em Em F Dm Em',
  B='c6:4 a5:4 | b5:4 g5:4 | a5:4 f5:4 | e5:8 | d5:4 f5:4 | c5:4 e5:4 | f5:3 e5 d5:4 | b4:8', b='Am G F Am Dm C Dm Em', c1='kit giant 0:.5 5:.4 ; anvil 6:.3', c2='arp marimba 45-69 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
requiem('hoard-fight-9', 'Gloria for a Very Large Lizard', 'she wrote the words herself', 'B minor', .18, hi='oboe', lo='cello-1', u=1, hall=(2.7, .88),
  A='b4:3 c#5 d5:2 f#5:2 | g5:3 f#5 e5:4 | c#5:3 e5 a5:2 g5:2 | f#5:8 | b5:3 a5 f#5:2 d5:2 | g5:3 b5 e5:4 | c#5:2 e5:2 g5:2 a#4:2 | b4:8', a='Bm Em A D Bm Em F# Bm',
  B='d5:4 a5:4 | b5:4 g5:4 | a5:4 c#6:4 | d6:8 | b5:4 g5:4 | f#5:4 b5:4 | e5:3 g5 c#6:4 | a#5:4 f#5:4', b='D G A D Em Bm C#dim F#')
requiem('manor-fight-9', 'The Family Is Assembled', 'eleven generations, on the stairs, holding hands', 'E minor', .182, hi='clarinet', lo='cello-1', u=2, hall=(2.6, .88),
  A='e5:4 f#5:2 g5:2 | a5:3 g5 e5:4 | f#5:4 a5:2 d#5:2 | e5:8 | b5:4 a5:2 g5:2 | c6:3 b5 a5:4 | f#5:2 a5:2 b4:2 d#5:2 | e5:8', a='Em Am B Em Em Am B Em',
  B='g5:4 d5:4 | a5:4 f#5:4 | c6:4 g5:4 | b5:8 | a5:4 e5:4 | b5:4 g5:4 | c6:3 a5 f#5:4 | d#5:4 b5:4', b='G D C G Am Em F#dim B')
breaks('foundry-fight-9', 'Conveyor Belt, Wrong Direction', 'run', 'G dorian', .17, hi='bassoon', lo='bone', u=3, hall=(1.5, .9),
  A='g4:2 bb4:2 d5:3 f5 | e5:3 d5 c5:4 | bb4:2 d5:2 f5:3 a5 | g5:8 | g5:2 a5:2 bb5:3 g5 | c6:3 bb5 g5:4 | a5:2 f5:2 c5:2 a4:2 | g4:8', a='Gm C Bb Gm Gm C F Gm',
  B='d5:4 g5:4 | f5:4 bb5:4 | e5:4 c6:4 | a5:8 | bb5:4 d5:4 | a5:4 f5:4 | g5:3 a5 bb5:4 | a5:4 f#5:4', b='Gm Bb C F Gm F Eb D', c1='kit anvil 3:.35 7:.3 ; brake 1:.25', c2='arp xylo 65-88 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1')
breaks('grove-fight-9', 'Hunted by a Clearing', 'it has closed behind you twice', 'E dorian', .168, hi='recorder', lo='cello', u=2, hall=(2., .93),
  A='e5:2 g5 b5 a5:2 f#5:2 | g5 f#5 e5 d5 b4:4 | c#5:2 e5 a5 g5:2 e5:2 | f#5:4 d5:4 | e5:2 g5 b5 d6:2 b5:2 | c#6 b5 a5 e5 a5:4 | g5:2 f#5:2 d5:2 a4:2 | e5:8', a='Em G A D Em A D Em',
  B='b5:4 g5:4 | a5:4 f#5:4 | c#6:4 a5:4 | b5:8 | g5:4 e5:4 | f#5:4 a5:4 | a5:3 g5 c#6:4 | b5:8', b='Em D A G Em D A Em', c1='arp kalimba 57-81 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit cajon 0:.7 3:.5 5:.4 ; shake 0:.4 1:.2 2:.3 3:.4 4:.2 5:.3 6:.4 7:.2')
requiem('icehall-fight-9', 'Kings under the Glass', 'they are knocking, in order of age', 'C minor', .19, hi='violins', lo='cello-1', u=1, hall=(3.2, .88), air=3.,
  A='c5:4 d5:2 eb5:2 | g5:3 f5 eb5:4 | ab5:4 g5:2 f5:2 | g5:8 | c6:4 bb5:2 g5:2 | ab5:3 g5 eb5:4 | f5:2 eb5:2 d5:2 b4:2 | c5:8', a='Cm Eb Fm Cm Cm Ab G Cm',
  B='eb5:4 bb5:4 | ab5:4 c6:4 | bb5:4 f5:4 | g5:8 | ab5:4 eb5:4 | g5:4 c5:4 | f5:3 ab5 d5:4 | b4:4 g5:4', b='Eb Ab Bb Eb Ab Cm Ddim G')
requiem('skytemple-fight-9', 'The Sky Closes Its Gates', 'politely, and with thunder', 'E minor', .178, hi='flute', lo='warm-1', u=3, hall=(2.9, .93), air=3.2,
  A='b4:3 d5 e5:2 g5:2 | a5:3 g5 e5:4 | f#5:3 g5 d5:2 a4:2 | b4:8 | e5:3 g5 b5:2 d6:2 | c6:3 b5 g5:4 | b5:3 a5 f#5:2 d#5:2 | e5:8', a='Em Am D G Em C B Em',
  B='g5:4 b5:4 | f#5:4 a5:4 | e5:4 g5:4 | d5:8 | c6:4 a5:4 | b5:4 g5:4 | a5:3 f#5 c5:4 | b4:4 d#5:4', b='G D C G Am Em F#dim B')
breaks('library-fight-9', 'Ten Thousand Pages a Minute', 'speed reading, under fire', 'D harm', .165, hi='clarinet', lo='viola', u=2, hall=(1.6, .93),
  A='d5 f5 a5 f5 e5:2 a4:2 | bb4 d5 g5 d5 bb4:4 | c#5 e5 g5 e5 a5:2 g5:2 | f5:8 | d5 f5 a5 d6 c6:2 a5:2 | bb5 g5 d5 g5 bb5:4 | a5 g5 e5 c#5 e5:2 c#5:2 | d5:8', a='Dm/A Gm A7 Dm Dm Gm A7 Dm',
  B='a5:4 f5:4 | bb5:4 g5:4 | c6:4 a5:4 | f5:8 | g5:4 bb5:4 | a5:4 d5:4 | e5:3 g5 bb5:4 | a5:4 c#5:4', b='Dm Gm F Bb Gm Dm Edim A', c1='arp harpsi 55-79 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit tap 0:.4 1:.3 2:.3 3:.4 4:.3 5:.3 6:.4 7:.3')
requiem('sunken-fight-9', 'What the Deep Bell Is For', 'it is not for telling the time', 'F minor', .19, hi='oboe', lo='cello-1', u=1, hall=(3.1, .87), air=2.3,
  A='f5:4 g5:2 ab5:2 | db5:3 eb5 f5:4 | bb4:4 db5:2 f5:2 | e5:8 | c6:4 ab5:2 f5:2 | bb5:3 ab5 f5:4 | g5:2 bb5:2 e5:2 c5:2 | f5:8', a='Fm Db Bbm C Fm Bbm C7 Fm',
  B='ab5:4 c6:4 | bb5:4 g5:4 | ab5:4 f5:4 | c5:8 | db5:4 bb5:4 | c5:4 ab5:4 | g5:3 bb5 db5:4 | e5:4 g5:4', b='Ab Eb Db Ab Bbm Fm Gdim C')
requiem('desert-fight-9', 'The Buried Choir', 'it takes a deep breath of sand', 'A hijaz', .18, hi='oboe', lo='cello-1', u=1, hall=(3., .88), air=2.6,
  A='a4:3 bb4 c#5:2 e5:2 | f5:3 e5 d5:4 | g5:3 f5 d5:2 bb4:2 | c#5:8 | a5:3 g5 e5:2 c#5:2 | f5:3 a5 d5:4 | bb4:2 d5:2 g5:2 f5:2 | e5:8', a='A Dm Gm A A Dm Gm A',
  B='d5:4 f5:4 | e5:4 g5:4 | f5:4 bb5:4 | a5:8 | bb5:4 g5:4 | a5:4 f5:4 | g5:3 f5 d5:4 | c#5:4 e5:4', b='Dm C Bb F Gm Dm Gm A')
requiem('blackspire-fight-9', 'Black Mass, Full House', 'standing room only; nobody here can sit anyway', 'C# minor', .188, hi='violins', lo='bassoon-1', u=1, hall=(3.4, .84), air=2.,
  A='c#5:4 d#5:2 e5:2 | f#5:3 e5 c#5:4 | d#5:4 f#5:2 a5:2 | g#5:8 | c#6:4 b5:2 g#5:2 | a5:3 g#5 f#5:4 | d#5:2 g#5:2 f#5:2 c5:2 | c#5:8', a='C#m F#m D#dim G# C#m F#m G# C#m',
  B='e5:4 g#5:4 | f#5:4 b5:4 | c#5:4 a5:4 | e5:8 | a5:4 f#5:4 | g#5:4 e5:4 | d#5:3 f#5 a5:4 | g#5:4 c5:4', b='E B A E F#m C#m D#dim G#')
requiem('winterhold-fight-9', 'The Hall Sings Them Home', 'and then it goes with them', 'A minor', .182, hi='tenor', lo='cello-1', u=2, hall=(2.7, .88),
  A='a4:3 b4 c5:2 e5:2 | c5:3 d5 a4:4 | g4:3 b4 d5:2 g5:2 | e5:8 | a5:3 g5 e5:2 c5:2 | f5:3 e5 d5:4 | e5:2 d5:2 b4:2 g#4:2 | a4:8', a='Am F G C Am Dm E Am',
  B='c5:4 g5:4 | b4:4 d5:4 | a5:4 f5:4 | e5:8 | f5:4 c6:4 | e5:4 g5:4 | d5:3 f5 a5:4 | g#5:4 b5:4', b='C G F C F C Dm E')
breaks('sanctum-fight-9', 'Counterspell the Counterspell', 'and then that one too', 'B minor', .168, hi='clarinet', lo='vibes', u=3, hall=(2., .93), air=3.,
  A='b4 d5 f#5 b5 a5:2 f#5:2 | g5 f#5 e5 d5 b4:4 | c#5 e5 a5 c#6 b5:2 a5:2 | f#5:8 | d6 b5 f#5 b5 d6:2 b5:2 | e5 g5 b5 g5 e5:4 | f#5 e5 c#5 a#4 c#5:2 e5:2 | b4:8', a='Bm G A D Bm Em F# Bm',
  B='f#5:4 d6:4 | e5:4 c#6:4 | d5:4 b5:4 | a5:8 | g5:4 b5:4 | f#5:4 d5:4 | e5:3 g5 c#6:4 | a#5:4 f#5:4', b='D A G D Em Bm C#dim F#', c1='arp harp 47-78 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp glock 78-98 r2 | 0:0 3:2 6:3')
requiem('colosseum-fight-9', 'We Who Are About to Win', 'a correction, from the sand to the high seats', 'F minor', .178, hi='trumpet', lo='bone-1', u=2, hall=(2.9, .85),
  A='f4:3 g4 ab4:2 c5:2 | db5:3 c5 ab4:4 | bb4:3 c5 db5:2 f5:2 | c5:8 | f5:3 g5 ab5:2 f5:2 | eb5:3 g5 bb5:4 | ab5:2 g5:2 e5:2 c5:2 | f5:8', a='Fm Db Bbm Fm Fm Eb C Fm',
  B='ab5:4 eb5:4 | bb5:4 g5:4 | f5:4 ab5:4 | c5:8 | db5:4 f5:4 | c5:4 ab5:4 | bb4:3 db5 g5:4 | e5:4 g5:4', b='Ab Eb Db Ab Bbm Fm Gdim C')
requiem('galleon-fight-9', 'Psalm for the Hundredth Wave', 'the ninety-nine before it were practice', 'D minor', .172, hi='fiddle', lo='men', u=2, hall=(2.3, .92),
  A='d5:3 e5 f5:2 d5:2 | c5:3 d5 g5:4 | f5:3 e5 d5:2 bb4:2 | a4:8 | d5:3 f5 a5:2 d6:2 | c6:3 a5 f5:4 | g5:2 e5:2 bb5:2 c#5:2 | d5:8', a='Dm C Bb Dm Dm F A7 Dm',
  B='a5:4 f5:4 | g5:4 c6:4 | bb5:4 d5:4 | f5:8 | g5:4 bb5:4 | f5:4 a5:4 | e5:3 g5 bb5:4 | a5:4 c#5:4', b='F C Bb F Gm Dm Edim A')
breaks('shrine-fight-9', 'A Thousand Cranes, Folded in Flight', 'mind the creases, they are sharp', 'G minor', .167, hi='flute', lo='zither', u=2, hall=(2.1, .94), air=3.,
  A='d5 g5 a5 bb5 a5:2 g5:2 | f5 d5 c5 d5 f5:4 | eb5 g5 bb5 g5 eb5:2 bb4:2 | d5:8 | g5 a5 bb5 d6 c6:2 a5:2 | bb5 g5 eb5 g5 c5:4 | d5 f#5 a5 c6 a5:2 f#5:2 | g5:8', a='Gm Bb Eb Gm F Cm D7 Gm',
  B='bb5:4 d6:4 | c6:4 a5:4 | bb5:4 g5:4 | f5:8 | eb5:4 g5:4 | d5:4 g5:4 | g5:3 a5 eb5:4 | f#5:4 a5:4', b='Gm F Eb Bb Cm Gm Cm D', c1='arp zither 55-79 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='kit slit 0:.6 3:.4 5:.4 ; block 2:.3 4:.3 7:.3')
breaks('stardeck-fight-9', 'Asteroid Field, Manual Steering', 'the computer has asked not to be involved', 'E minor', .165, hi='violins', lo='viola', u=3, hall=(2.1, .95), air=3.2,
  A='e5:3 g5 b5:4 | a5:3 b5 f#5:4 | g5:3 e5 c5:2 g5:2 | b4:8 | e5:3 d6 b5:4 | c6:3 b5 e5:4 | f#5:3 a5 c6:2 a5:2 | b5:8', a='Em D C Em Em Am D Em',
  B='c6:4 e5:4 | b5:4 d5:4 | a5:4 c5:4 | g5:8 | c6:4 a5:4 | d6:4 b5:4 | a5:3 b5 f#5:4 | d#5:4 f#5:4', b='C G Am Em Am G D B', c1='arp vibes 60-84 r1.5 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp glock 78-98 r2 | 0:0 3:2 6:3')
breaks('skyline-fight-9', 'Helicopter, Searchlight, No Plan', 'the plan was in the other coat', 'C minor', .17, hi='sax-1', lo='cello', u=2, hall=(1.9, .92), air=2.6,
  A='g5:3 eb5 c5:2 eb5:2 | f5:3 g5 ab5:4 | bb5:3 ab5 g5:2 eb5:2 | d5:8 | c6:3 bb5 g5:2 eb5:2 | ab5:3 g5 f5:4 | d5:2 f5:2 ab5:2 b4:2 | c5:8', a='Cm Fm Eb Bb Cm Fm G7 Cm',
  B='c6:4 g5:4 | bb5:4 f5:4 | ab5:4 c6:4 | g5:8 | ab5:4 eb5:4 | g5:4 c5:4 | f5:3 ab5 d5:4 | b4:4 d5:4', b='Cm Bb Ab Eb Ab Cm Ddim G', c1='arp piano 48-72 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3 7:1', c2='arp vibes 60-84 r1.5 | 0:0 1.5:2 3:3 4.5:1 6:2')
