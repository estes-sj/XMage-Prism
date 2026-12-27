"""The last fight: two songs for every room, played when two players are left and the next attack could end the game.
Each opens with the whole band and choir at once and never lets go: galloping low strings, a shouting choir, a stream of
drums, and an alarm that climbs by half steps where another song would rest. The room's own players color it. `groups` is how a bar is counted (3+3+2),
and the drums, the running strings and the short brass are written from it."""
from studio import piece
from tunes import chords

NAMES = 'c c# d eb e f f# g ab a bb b'.split()


def drive(groups):
    """The patterns of the band for a bar counted in these groups."""
    size, starts, at = sum(groups), [], 0
    for g in groups:
        starts.append(at)
        at += g
    row = lambda who, places: f'{who} ' + ' '.join(f'{e:g}:{w:.2f}' for e, w in places)
    halves = [k / 2 for k in range(2 * size)]
    war = [(e, 1 if e == 0 else .85) for e in starts]
    war2 = sorted(war + [(size - 1, .8), (starts[1] - 1, .6)])
    # a stream of small strokes that leans on the beats of the bar
    toms = [(e, .55 if e in starts else .4 if e % 1 == 0 else .25) for e in halves]
    roll = [(e, .4 + .6 * e / size) for e in halves]
    clack = [(e, .6 if e in starts else .3) for e in range(size)]
    # a gallop: long, short, short
    gallop = [e for e in halves if e % 1 == 0 or e % 2 == 1.5]
    up = lambda e: 2 if e == size - 1 else 1 if e in starts and e else 0
    off = [e for e in range(size) if e not in starts]
    return dict(
        hb=f"kit sub 0:1 1:.6 ; {row('war', [(0, .8), (1, .4), (starts[-1], .6)])} ; {row('clack', clack)} | sub 0:1 1:.6 ; {row('war', [(0, .8), (1, .4), (starts[-1], .7), (size - 1, .5)])} ; {row('tenors', roll[size:])}",
        d1=f"kit {row('war', war)} ; sub 0:.7 ; {row('tenors', toms[::2])} ; {row('clack', clack)} | {row('war', war2)} ; {row('tenors', toms)} ; {row('clack', clack)}",
        d2=f"kit {row('war', war)} ; sub 0:.9 ; crash 0:.7 ; {row('tenors', toms)} ; {row('clack', clack)} ; anvil {starts[-1]}:.35 | {row('war', war2)} ; sub 0:.7 ; {row('tenors', toms)} ; {row('clack', clack)} | {row('war', war)} ; sub 0:.9 ; crash 0:.5 ; {row('tenors', toms)} ; {row('clack', clack)} ; anvil {starts[-1]}:.35 | {row('war', war2)} ; sub 0:.7 ; {row('tenors', roll)} ; {row('clack', clack)}",
        e1=f"kit war 0:1 ; sub 0:1 ; crash 0:1 ; tamtam 0:.8 ; {row('tenors', roll[size:])} | {row('war', war)} ; sub 0:1 ; crash 0:.7 ; {row('tenors', roll[size:])}",
        fl=f"kit {row('war', [(e, .7 + .3 * e / size) for e in range(size)])} ; {row('tenors', roll)} ; sub 0:.8",
        cs='arp cspic 36-52 r.8 | ' + ' '.join(f'{e:g}:{up(e)}' for e in gallop) + ' | ' + ' '.join(f'{e:g}:{(0, 1, 2)[starts.index(max(s for s in starts if s <= e)) % 3]}' for e in gallop),
        bs='arp bspic 28-42 r.8 | ' + ' '.join(f'{e}:0' for e in range(size)),
        vs='arp aspic 55-72 r.8 | ' + ' '.join(f'{e:g}:{(0, 1, 0, 2)[k % 4]}' for k, e in enumerate(halves)) + ' | ' + ' '.join(f'{e:g}:{(2, 1, 0, 1)[k % 4]}' for k, e in enumerate(halves)),
        vi='arp vspic 62-84 r.8 | ' + ' '.join(f'{e:g}:{(0, 1, 2, 1, 3, 2)[k % 6]}' for k, e in enumerate(halves)),
        br='stab hstac:50-62 bstac:43-55 tstac:31-43 | ' + ' '.join(f'{e}:{w}' for e, w in war) + f' | 0:1 {starts[-1]}:.9 {size - 1}:.8',
        ch='stab chant:48-60 shout:60-72 | ' + ' '.join(f'{e}:{w}' for e, w in war) + f' | 0:1 {starts[1]}:.9 {size - 1}:1',
        co=f'stab chant:48-60 | ' + ' '.join(f'{e}:{1 if e in starts else .7}' for e in [0] + off[-3:]) + ' | ' + ' '.join(f'{e}:{w}' for e, w in war))


def alarm(root, groups):
    """What plays while nobody sings: a low figure that grinds on the half step over the root, and strings that climb by half steps above it."""
    n, size, low, high = NAMES.index(root), sum(groups), [], []
    at = lambda m: NAMES[m % 12] + str(m // 12 - 1)
    base = 36 + n
    for bar in range(4):
        row = []
        for k, g in enumerate(groups):
            turn = base + (1, 6, 1, 8)[bar] if k == len(groups) - 1 else base
            row += [f'{at(base)}:1', f'{at(base)}:0.5', f'{at(base)}:0.5'] + [f'{at(turn + (k + bar) % 2)}:1'] * (g - 2) if g > 2 else [f'{at(turn)}:1', f'{at(base)}:0.5', f'{at(base)}:0.5']
        low.append(' '.join(row))
        high.append(at(67 + (n - 7) % 12 + bar) + f':{size}')
    line = ' | '.join(low)
    five = root[0].upper() + root[1:] + '5'
    return dict(l=f'{five} {five}', lr='kit ' + ' | '.join('tenors ' + ' '.join(f'{k / 2:g}:{.35 + .65 * (k + 2 * size * b) / (4 * size):.2f}' for k in range(2 * size)) + (' ; sub 0:.6' if b == 0 else f' ; war {size - 2}:.6 {size - 1}:.9') for b in range(2)), P=' | '.join(high), p=' '.join([five] * 4), mo='riff cspic ' + line, ml='riff bspic ' + line, mt='riff tstac ' + ' | '.join(f'{at(base)}:{size - 1} {at(base + 1)}:1' for _ in range(4)))


def hit(root, minor=True):
    """The last blow, for the whole band."""
    n = NAMES.index(root)
    at = lambda octave, step=0: NAMES[(n + step) % 12] + str(octave + (n + step) // 12)
    return f'war: sub: tamtam: tuba:{at(2)} bone:{at(3)} cello:{at(2)},{at(2, 7)} men:{at(3)},{at(3, 7)} women:{at(4, 3 if minor else 4)},{at(5)} violins:{at(5)} harp:{at(2)},{at(3)}'


def rise(harmony, size):
    """The tune of the entrance: long notes of the chords, each bar higher than the one before, and the last bar climbs on."""
    out, now = [], 68
    for k, (_, notes) in enumerate(row[0] for row in chords(harmony)):
        up = [m for m in range(now + 1, now + 13) if m % 12 in notes]
        now = up[0] if up[0] - now > 1 or len(up) < 2 else up[1]
        name = lambda m: NAMES[m % 12] + str(m // 12 - 1)
        long = size - size // 3
        out.append(f'{name(now)}:{size}' if k in (0, 2) else f'{name(now)}:{long} {name(next(m for m in range(now + 1, now + 13) if m % 12 in notes))}:{size - long}')
        now = min(now, 76)
    return ' | '.join(out)


# Every form opens with everybody at once, then never lets go: the speed ({t1}, {t2}, {t3}) and the key climb, and the alarm
# (P) stands where another song would rest. The tavern's bard cannot change his speed.
# two bars that rise out of the silence into the first blow
LEAD = '''
  l : - / lr / pad=trem dyn=.12>1.3 {broad} swell=cymbal'''
FORMS = dict(
    # an assault: the men, the strings, the whole choir, each time closer
    burn='''
  J=i : ~women+~violins+~men-1+~cello-1 / e1 br {c1} / pad=low+choir bass=tuba:0 dyn=1.55 {broad} fill=fl
  P : ~vtrem / mo ml hb / pad=dark dyn=1>1.2 fill=fl swell=thunder
  A : ~men-1+~{lo} / cs bs d1 {c1} / bass=tuba:0 dyn=1.2>1.3 fill=fl
  A : ~violins+~viola-1 / cs bs vs ch d2 / with=H@~cello-1 bass=tuba:0 dyn=1.3>1.4 fill=fl
  B : ~women+~men-1 / cs bs vi br d2 {c2} / bass=tuba:0 pad=low dyn=1.4 fill=fl
  P+{m} : ~vtrem+atrem-1 / mo ml mt co hb / pad=dark {t1} dyn=1>1.5 fill=fl swell=thunder
  A+{m} : ~{hi}+~violins / cs bs vs br d2 {c1} / with=H@~women+~men-1 bass=tuba:0 {t1} dyn=1.4>1.5 fill=fl
  B+{m} : ~violins+~viola-1 / cs bs vi ch br d2 / bass=tuba:0 pad=low {t2} dyn=1.5 fill=fl
  P+{u} : ~vtrem+~women / mo ml mt ch d1 / pad=trem {t2} dyn=1.2>1.6 fill=fl swell=dread
  A+{u} : ~violins+~men-1+~cello-1 / cs bs vs vi ch br d2 {c2} / with=H@~women bass=tuba:0 pad=low {t3} dyn=1.55>1.6 fill=fl
  B+{u} : ~violins+~women+~men-1 / cs bs vs vi br ch d2 {c1} / bass=tuba:0 pad=low+choir {t3} dyn=1.6>1.7 fill=fl''',
    # the choir shouts it before anyone plays it
    storm='''
  J=i : ~men-1+~cello-1+~viola-1 / e1 ch / pad=low bass=tuba:0 dyn=1.5 {broad} fill=fl
  J=i : ~women+~violins+~men-1+~cello-1 / e1 br ch {c1} / pad=low+choir bass=tuba:0 dyn=1.6 {broad} fill=fl
  i : - / co ch bs d1 / dyn=1>1.15 fill=fl
  B : ~men-1+~{lo} / cs bs vs d1 / bass=tuba:0 dyn=1.2>1.3 fill=fl
  A : ~violins+~viola-1 / cs bs vi br d2 {c1} / with=H@~men-1 bass=tuba:0 dyn=1.35>1.45 fill=fl
  P+{m} : ~vtrem / mo ml mt co hb / pad=dark {t1} dyn=1>1.45 fill=fl swell=thunder
  A+{m} : ~women+~{hi} / cs bs vs ch d2 / with=H@~cello-1 bass=tuba:0 {t1} dyn=1.4>1.5 fill=fl
  B+{m} : ~violins+~men-1+~cello-1 / cs bs vi br d2 {c2} / bass=tuba:0 pad=low {t2} dyn=1.5 fill=fl
  P+{u} : ~vtrem+~women / mo ml mt ch br d1 / pad=trem {t2} dyn=1.2>1.6 fill=fl swell=dread
  B+{u} : ~{hi}+~violins+~women / cs bs vs vi br d2 {c1} / bass=tuba:0 pad=low {t3} dyn=1.6 fill=fl
  A+{u} : ~violins+~women+~men-1 / cs bs vs vi ch br d2 / with=H@~cello-1 bass=tuba:0 pad=low+choir {t3} dyn=1.6>1.7 fill=fl''',
    # two sides, blow for blow: two bars each, then both at once
    duel='''
  J=i : ~violins+~violins-1+~women / e1 vi br / pad=low+choir bass=tuba:0 dyn=1.6 {broad} fill=fl
  A : ~{lo}>~men-1+~{lo} / cs bs hb {c1} / bass=tuba:0 dyn=1.15>1.3 fill=fl
  B : ~violins+~viola-1>~men-1+~cello-1 / cs bs vs d1 / bass=tuba:0 dyn=1.3>1.4 fill=fl
  A : ~women+~{hi}>~men-1+~bone-1 / cs bs vs ch d2 / bass=tuba:0 dyn=1.4 fill=fl
  P+{m} : ~vtrem+atrem-1 / mo ml mt co hb / pad=dark {t1} dyn=1>1.45 fill=fl swell=thunder
  B+{m} : ~violins+~women>~cello-1+~men-1 / cs bs vi br d2 {c2} / bass=tuba:0 {t1} dyn=1.45>1.5 every=1 fill=fl
  A+{m} : ~violins+~viola-1 / cs bs vs vi ch d2 / with=H@~men-1+~cello-1 bass=tuba:0 {t2} dyn=1.5 fill=fl
  P+{u} : ~vtrem+~women / mo ml mt ch br d1 / pad=trem {t2} dyn=1.2>1.6 fill=fl swell=dread
  A+{u} : ~violins+~men-1+~cello-1 / cs bs vs vi br ch d2 {c1} / with=H@~women bass=tuba:0 pad=low {t3} dyn=1.55>1.6 fill=fl
  B+{u} : ~women+~violins+~men-1 / cs bs vs vi br ch d2 {c2} / bass=tuba:0 pad=low+choir {t3} dyn=1.6>1.7 fill=fl''',
    # a chant like a wall of water, higher at each return
    tide='''
  J=i : ~women+~men-1 / e1 {c2} br / pad=organ+low bass=tuba:0 dyn=1.6 {broad}
  J=i : ~violins+~women+~viola-1+~men-1 / e1 vs br {c1} / pad=low+choir bass=tuba:0 dyn=1.6 {broad} fill=fl
  H=a : ~men-1+~cello-1 / cs bs d1 / with=A@~{lo} bass=tuba:0 dyn=1.15>1.3 fill=fl
  A : ~{hi}+~violins / cs bs vs d2 / with=H@~men-1+~women bass=tuba:0 dyn=1.3>1.4 fill=fl
  P+{m} : ~vtrem / mo ml mt co hb / pad=dark {t1} dyn=1>1.45 fill=fl swell=thunder
  B+{m} : ~violins+~viola-1 / cs bs vi br d2 {c2} / bass=tuba:0 pad=choir {t1} dyn=1.4>1.5 fill=fl
  H=a : ~women+~men-1 / cs bs vs vi ch d2 / with=A@~{lo} bass=tuba:0 {t2} dyn=1.45>1.5 fill=fl
  P+{u} : ~vtrem+~women / mo ml mt ch br d1 / pad=trem {t2} dyn=1.2>1.6 fill=fl swell=dread
  B+{u} : ~violins+~men-1+~{lo} / cs bs vs vi br d2 {c1} / bass=tuba:0 pad=low {t3} dyn=1.55>1.6 fill=fl
  A+{u} : ~violins+~women+~viola-1 / cs bs vs vi br ch d2 {c2} / with=H@~men-1+~cello-1 bass=tuba:0 pad=low+choir {t3} dyn=1.6>1.7 fill=fl''')


# the drums, the racing strings and the shouts stand as near as the tune
LEVELS = dict(kit=-2, bass=-4.5, stab=-5, arp=-6.5, riff=-3, pad=-13)


def last(name, title, about, form, key, speed, groups, lo, hi, u=2, **own):
    root, mode = key.lower().split()
    still = name.startswith('bard')
    pace = dict(broad='', t1='', t2='', t3='') if still else dict(broad='tempo=.85 rit=.2', t1='tempo=1.05', t2='tempo=1.09', t3='tempo=1.14')
    piece(name, title, about, film=True, loud=-16.5, levels=LEVELS, bite=6., speed=speed, size=sum(groups), beat=2, cut=2, key=key, hall=own.pop('hall', (2.6, .85)), orn=0, sway=0, slow=.3, air=own.pop('air', 2.5) + 1,
          form=(LEAD + FORMS[form]).format(lo=lo, hi=hi, u=u, m=u - 1, c1='c1', c2='c2', **pace), J=rise(own['i'], sum(groups)), end=hit(root, mode not in ('hijaz', 'mixo')), tail=4, **{**drive(groups), **alarm(root, groups), **own})


last('manor-fight-1', 'Midnight, and Every Clock Agrees', 'the portraits have stopped pretending to be paint', 'burn', 'D harm', .185, (3, 3), 'cello', 'oboe+~viola-1',
  A='d5:3 f5:3 | e5:3 c#5:3 | d5:2 e5:2 f5:2 | a5:4 g5:2 | f5:3 d5:3 | bb4:3 g5:3 | e5:2 f5:2 e5:2 | c#5:6', a='Dm A Dm A7 Dm Gm A A',
  B='a5:3 f5 g5 a5 | bb5:3 g5:3 | g5:3 e5 f5 g5 | a5:3 f5:3 | f5:3 d5 e5 f5 | g5:3 bb4:3 | a4 bb4 c#5 d5 e5 g5 | f5:2 e5:4', b='Dm Gm C F Bb Gm A A',
  H='a4:6 | a4:6 | a4:6 | c#5:6 | d5:6 | d5:6 | c#5:6 | e5:6', i='Dm Bb Gm A',
  c1='arp harpsi 50-77 r2 | 0:0 1:2 2:4 3:3 4:4 5:2 | 0:1 1:3 2:5 3:4 4:3 5:2', c2='arp toll 72-85 r7 | 0:0 | -')
last('manor-fight-2', 'The Will Is Read by Whoever Is Left', 'two heirs, one candle, and a great deal of organ', 'storm', 'G minor', .165, (3, 3, 2), 'bassoon', 'trumpet-1', u=1,
  A='g5:3 d5:3 g5:2 | f5:3 eb5:3 d5:2 | c5:3 eb5:3 g5:2 | f#5:6 d5:2 | bb5:3 a5:3 g5:2 | f5:3 g5:3 bb4:2 | eb5:3 d5:3 c5:2 | d5:8', a='Gm Bb Cm D Gm Bb Cm D',
  B='bb4:2 d5 g5:3 d5:2 | c5:2 eb5 g5:3 eb5:2 | a4:2 c5 f5:3 c5:2 | bb4:2 d5 f5:3 d5:2 | g4:2 bb4 eb5:3 g5:2 | a4:2 c5 eb5:3 g5:2 | f#5:3 g5:3 a5:2 | f#5:4 d5:4', b='Gm Cm F Bb Eb Cm D D',
  H='d5:8 | d5:8 | g4:8 | a4:8 | g4:8 | bb4:8 | g4:8 | f#4:8', i='Gm Eb Cm D',
  c1='arp organ 48-72 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', c2='arp harpsi 55-82 r2 | 0:4 2:3 3:2 5:3 6:4 | 0:5 3:4 6:2')

last('foundry-fight-1', 'The Safety Valve Is Not Coming Back', 'every needle on the wall has gone past the red', 'storm', 'E minor', .16, (4, 4), 'bone-1', 'viola', u=2,
  A='e5:2 e5 f#5 g5:2 e5:2 | d5:2 d5 e5 f#5:2 d5:2 | c5:2 c5 d5 e5:2 g5:2 | f#5:4 d#5:4 | e5:2 e5 g5 b5:2 a5:2 | g5:2 e5 f#5 g5:2 b5:2 | a5:2 g5 f#5 e5:2 c5:2 | b4:8', a='Em D C B Em C Am B',
  B='b4:4 g5:4 | a4:4 f#5:4 | g4:4 e5:4 | f#5:4 b4:4 | b4:4 g5:4 | c5:4 a5:4 | g5:4 e5:4 | d#5:8', b='Em D C Bm G Am C B',
  H='g4:8 | f#4:8 | g4:8 | b4:8 | b4:8 | c5:8 | c5:8 | b4:8', i='Em Em C B',
  c1='kit anvil 0:.5 4:.4 6:.25 | anvil 2:.35 4:.5 7:.3', c2='arp marimba 48-72 r1 | 0:0 1:2 2:1 3:2 4:3 5:2 6:1 7:2')
last('foundry-fight-2', 'Seven Pistons and a Prayer', 'the machine was built to count to eight; it is no longer interested', 'burn', 'C# minor', .175, (2, 2, 3), 'viola-1', 'clarinet+~violins', u=2,
  A='g#4:4 c#5:3 | e5:4 d#5:3 | c#5:2 b4:2 a4:3 | g#4:7 | a4:4 c#5:3 | e5:4 f#5:3 | e5:2 d#5:2 c#5:3 | d#5:7', a='C#m C#m A G#m A F#m C#m G#',
  B='g#5:2 e5:2 c#5:3 | f#5:2 d#5:2 b4:3 | e5:2 c#5:2 a4:3 | d#5:4 b4:3 | g#5:2 e5:2 c#5:3 | a5:2 f#5:2 c#5:3 | g#5:2 f#5:2 e5:3 | d#5:4 g#5:3', b='C#m B A B C#m F#m C#m G#',
  H='e4:7 | g#4:7 | e4:7 | d#4:7 | e4:7 | a4:7 | g#4:7 | g#4:7', i='C#m A F#m G#',
  c1='kit brake 0:.3 2:.2 4:.4 ; anvil 4:.3 | brake 0:.3 2:.2 5:.35 ; anvil 6:.25', c2='arp xylo 68-92 r1 | 0:0 1:1 2:2 3:1 4:3 5:2 6:1')

last('grove-fight-1', 'The Roots Remember an Older War', 'nothing here has moved for a hundred years, and now all of it does', 'duel', 'A dorian', .185, (3, 3), 'low_rec', 'violins', u=2,
  A='a4:3 c5 d5 e5 | g5:3 e5:3 | f#5:3 e5 d5 b4 | a4:6 | c5:3 d5 e5 g5 | f#5:3 d5:3 | e5:2 d5:2 b4:2 | e5:6', a='Am C D Am C D Em E5',
  B='e5:2 a5 a5 g5 e5 | d5:2 f#5 f#5 e5 d5 | c5:2 e5 g5 e5 c5 | b4:3 e5:3 | e5:2 a5 a5 b5 a5 | g5:2 e5 c5:3 | d5:2 f#5 a5 f#5 d5 | e5:6', b='Am D C Em Am C D E5',
  H='e4:6 | g4:6 | a4:6 | c5:6 | c5:6 | a4:6 | b4:6 | b4:6', i='Am C D Em',
  c1='arp gut 45-69 r3 | 0:0 1:2 2:3 3:4 4:3 5:2', c2='kit shack 0:.2 2:.12 3:.18 5:.12 ; frame 0:.5 3:.35')
last('grove-fight-2', 'Antlers at the Edge of the Firelight', 'five steps closer every time you look away', 'tide', 'F# minor', .175, (3, 2, 3, 2), 'cello', 'recorder', u=1,
  A='f#5:3 e5:2 c#5:3 e5:2 | d5:3 c#5:2 b4:3 a4:2 | b4:3 d5:2 f#5:3 e5:2 | c#5:10 | a5:3 g#5:2 f#5:3 e5:2 | d5:3 f#5:2 a5:3 f#5:2 | e5:3 g#5:2 b4:3 d5:2 | c#5:10', a='F#m D Bm C#m F#m D E C#',
  B='c#5:5 f#5:5 | e5:5 b4:5 | d5:5 a5:5 | g#5:5 e5:5 | f#5:5 a5:5 | b5:5 f#5:5 | g#5:5 c#5:5 | f5:5 g#5:5', b='F#m E D C#m D Bm C# C#',
  H='a4:10 | a4:10 | f#4:10 | g#4:10 | a4:10 | a4:10 | g#4:10 | g#4:10', i='F#m D Bm C#',
  c1='arp harp 42-73 r4 | 0:0 2:2 3:3 5:4 7:3 8:2', c2='arp kalimba 57-81 r2 | 0:0 1:2 3:3 5:1 6:3 8:4')

last('icehall-fight-1', 'The Ice Has Started Counting Backward', 'one crack runs from throne to throne', 'tide', 'B minor', .165, (3, 3, 2), 'viola', 'violins', u=2, air=3.5,
  A='f#5:6 b5:2 | a5:6 f#5:2 | g5:6 e5:2 | f#5:8 | d5:6 e5:2 | f#5:6 a5:2 | g5:3 f#5:3 e5:2 | c#5:8', a='Bm D Em Bm G D Em F#',
  B='b4:3 d5:3 f#5:2 | g5:3 f#5:3 d5:2 | a4:3 d5:3 f#5:2 | e5:3 c#5:3 a4:2 | b4:3 d5:3 g5:2 | b5:3 g5:3 e5:2 | f#5:3 b5:3 d5:2 | c#5:3 e5:3 a#4:2', b='Bm G D A G Em Bm F#',
  H='d5:8 | d5:8 | b4:8 | b4:8 | b4:8 | a4:8 | b4:8 | a#4:8', i='Bm G Em F#',
  c1='arp glock 78-96 r3 | 0:2 3:1 6:0 | 0:3 3:2 6:1', c2='arp piano 47-83 r3 | 0:0 1:2 2:3 3:5 4:4 5:3 6:2 7:4')
last('icehall-fight-2', 'Two Kings Wake at Once', 'there was only ever room for one of them', 'storm', 'F minor', .19, (3, 3), 'cello', 'bowed+~violins', u=1, air=3.,
  A='f5:3 ab5:3 | g5:2 f5:2 eb5:2 | db5:3 f5:3 | c5:6 | f5:3 c6:3 | bb5:2 ab5:2 g5:2 | ab5:3 f5:3 | e5:6', a='Fm Eb Db C5 Fm Eb Db C',
  B='c5 f5 g5 ab5 g5 f5 | bb4 eb5 f5 g5 f5 eb5 | ab4 db5 eb5 f5 eb5 db5 | c5:3 g5:3 | c5 f5 g5 ab5 g5 f5 | db5 f5 ab5 bb5 ab5 f5 | g5:2 ab5:2 bb5:2 | g5:3 e5:3', b='Fm Eb Db Cm Fm Bbm C7 C',
  H='c5:6 | bb4:6 | ab4:6 | g4:6 | ab4:6 | g4:6 | f4:6 | g4:6', i='Fm Db Bbm C',
  c1='arp bowed 65-84 r6 | 0:2 | 3:1', c2='arp harp 41-77 r3 | 0:0 1:1 2:3 3:4 4:3 5:2')

last('lavahall-fight-1', 'The Floor Is Now a Suggestion', 'whoever stands last may keep the bridge', 'storm', 'D phrygian', .16, (3, 3, 2), 'bassoon', 'trumpet-1', u=1, air=1.5,
  A='d5:3 eb5:3 d5:2 | c5:3 d5:3 bb4:2 | a4:3 bb4:3 d5:2 | d5:8 | f5:3 g5:3 f5:2 | eb5:3 f5:3 g5:2 | a5:3 g5:3 eb5:2 | d5:8', a='Dm Cm Gm Dm Bb Eb Cm D5',
  B='a4 d5 d5 d5 eb5 d5 c5:2 | bb4 eb5 eb5 eb5 f5 eb5 d5:2 | g4 c5 c5 c5 d5 c5 bb4:2 | a4:4 d5:4 | f5 a5 a5 a5 bb5 a5 f5:2 | eb5 g5 g5 g5 ab5 g5 eb5:2 | c5 eb5 eb5 eb5 f5 eb5 c5:2 | d5:4 a5:4', b='Dm Eb Cm Dm F Eb Cm D5',
  H='f4:8 | g4:8 | g4:8 | a4:8 | d5:8 | bb4:8 | g4:8 | a4:8', i='D5 Eb Cm D5',
  c1='kit giant 0:.6 3:.4 6:.5 ; anvil 6:.3', c2='arp tstac 33-46 r1 | 0:0 3:0 6:1 | 0:0 3:1 6:0')
last('lavahall-fight-2', 'Breathe In, Said the Mountain', 'a very large chest, filling', 'burn', 'G phrygian', .2, (3, 3), 'men', 'horn-1', u=2, hall=(3., .8), air=1.5,
  A='g4:4 ab4:2 | g4:6 | bb4:4 c5:2 | d5:6 | eb5:4 d5:2 | c5:4 bb4:2 | ab4:4 c5:2 | g4:6', a='Gm Eb Gm Bb Cm Cm Ab G5',
  B='d5:3 g5:3 | f5:2 eb5:2 d5:2 | eb5:3 ab5:3 | g5:6 | f5:3 bb5:3 | ab5:2 g5:2 f5:2 | eb5:3 c5:3 | d5:6', b='Gm Bb Ab Eb Bb Fm Cm G5',
  H='bb4:6 | bb4:6 | d5:6 | f5:6 | g5:6 | eb5:6 | c5:6 | d5:6', i='G5 Ab Fm G5',
  c1='kit giant 0:.7 5:.35 | giant 0:.7 3:.4', c2='arp trem 43-55 r5 | 0:1 | 0:2')

last('skytemple-fight-1', 'The Wind Takes Both Names', 'it will only bring one of them back', 'tide', 'E minor', .17, (3, 3, 2), 'oboe', 'violins', u=2, hall=(3., .95), air=3.5,
  A='b4:3 e5:3 f#5:2 | g5:3 f#5:3 d5:2 | e5:3 g5:3 b5:2 | a5:8 | b5:3 a5:3 g5:2 | f#5:3 g5:3 d5:2 | e5:3 d5:3 c5:2 | b4:8', a='Em G Em D G Bm Am Em',
  B='g5:6 a5:2 | b5:6 g5:2 | f#5:6 e5:2 | d5:8 | e5:6 g5:2 | c5:6 e5:2 | a4:3 c5:3 e5:2 | f#5:4 d#5:4', b='C G D Bm Em C Am B',
  H='g4:8 | b4:8 | b4:8 | a4:8 | b4:8 | b4:8 | c5:8 | g4:8', i='Em C Am B',
  c1='arp chime 64-83 r6 | 0:2 | 3:1 | 0:3 | 6:0', c2='arp psaltery 52-81 r3 | 0:0 1:2 3:3 4:4 6:5')
last('skytemple-fight-2', 'A Hundred Prayer Wheels, Running', 'nobody is turning them', 'duel', 'C# dorian', .18, (2, 2, 3), 'warm', 'violins', u=2, hall=(3., .9), air=3.,
  A='c#5:2 e5:2 g#5:3 | f#5:2 e5:2 c#5:3 | b4:2 e5:2 f#5:3 | g#5:7 | a#5:2 g#5:2 f#5:3 | e5:2 f#5:2 b4:3 | c#5:2 d#5:2 e5:3 | c#5:7', a='C#m F# B E F# B C#m C#5',
  B='g#5:4 b5:3 | a#5:4 f#5:3 | g#5:4 e5:3 | f#5:7 | e5:4 g#5:3 | f#5:4 d#5:3 | e5:4 c#5:3 | d#5:7', b='E F# C#m B E B C#m G#m',
  H='e4:7 | f#4:7 | f#4:7 | g#4:7 | a#4:7 | b4:7 | g#4:7 | g#4:7', i='C#m E F# G#m',
  c1='arp bowed 64-83 r5 | 0:1 | 4:2', c2='arp zither 49-80 r3 | 0:0 1:2 2:3 3:4 4:5 5:4 6:3')

last('library-fight-1', 'The Last Page Is Being Written', 'the ink is not yet dry, and it already has your name in it', 'duel', 'A harm', .16, (3, 3, 2), 'clarinet', 'violins', u=2,
  A='a4 c5 e5 a5:3 g#5:2 | f5 d5 f5 a5:3 f5:2 | e5 b4 e5 g#5:3 b5:2 | a5:4 e5:4 | c5 e5 g5 c6:3 b5:2 | a5 f5 a5 d5:3 f5:2 | e5:3 d5:3 b4:2 | g#4:8', a='Am Dm E Am C Dm E7 E',
  B='e5:3 f5:3 e5:2 | d5:3 c5:3 b4:2 | c5:3 d5:3 e5:2 | f5:4 a5:4 | g#5:3 a5:3 b5:2 | a5:3 e5:3 c5:2 | d5:3 f5:3 b4:2 | e5:8', b='Am G Am F E Am Bdim E',
  H='c5:8 | d5:8 | b4:8 | c5:8 | e5:8 | d5:8 | b4:8 | e5:8', i='Am F Dm E',
  c1='arp vpizz 57-81 r1 | 0:0 1:2 3:3 4:1 6:4 | 0:1 2:3 3:2 5:4 7:3', c2='arp piano 45-81 r2 | 0:0 1:2 2:4 3:5 4:4 5:2 6:3 7:1')
last('library-fight-2', 'Silence, Please, Both of You', 'the librarian has put down the pen', 'burn', 'C harm', .185, (3, 3), 'bassoon', 'warm+~viola-1', u=1,
  A='c5:2 eb5:2 g5:2 | f5:2 d5:2 b4:2 | c5:2 g5:2 eb5:2 | d5:6 | ab5:2 g5:2 f5:2 | eb5:2 f5:2 g5:2 | d5:2 eb5:2 f5:2 | b4:6', a='Cm G7 Cm G Fm Cm G7 G',
  B='g5:4 c5:2 | ab5:4 c5:2 | bb5:4 g5:2 | eb5:6 | f5:4 ab5:2 | g5:4 eb5:2 | f#5:4 a5:2 | g5:6', b='Cm Ab Eb Cm Fm Cm D G',
  H='eb4:6 | d4:6 | g4:6 | g4:6 | ab4:6 | g4:6 | g4:6 | g4:6', i='Cm Ab Fm G',
  c1='kit tap 0:.35 3:.2 ; sticks 1:.12 2:.12 4:.12 5:.12', c2='arp harpsi 48-79 r2 | 0:0 1:2 2:3 3:5 4:3 5:2')

last('sunken-fight-1', 'The Tide Has Chosen a Side', 'it was never going to be yours or mine', 'tide', 'Bb minor', .19, (3, 3), 'cello', 'warm+~violins', u=2, hall=(3.2, .95), air=1.5,
  A='bb4:4 db5:2 | f5:6 | eb5:4 db5:2 | c5:6 | db5:4 f#5:2 | f5:4 db5:2 | eb5:4 f#5:2 | f5:6', a='Bbm Bbm Ab F F# Bbm Ebm F5',
  B='f5:3 bb5:3 | ab5:3 eb5:3 | f#5:3 bb4:3 | c5:3 f5:3 | db5:3 ab5:3 | f#5:3 eb5:3 | f5:3 db5:3 | c5:3 a4:3', b='Bbm Ab F# F Db Ebm Bbm F',
  H='db5:6 | db5:6 | c5:6 | a4:6 | bb4:6 | bb4:6 | bb4:6 | c5:6', i='Bbm F# Ebm F',
  c1='arp harp 34-72 r4 | 0:0 1:1 2:2 3:3 4:4 5:5', c2='arp glass 70-88 r5 | 0:1 | 3:2')
last('sunken-fight-2', 'What Was Asleep Is Holding Its Breath', 'the bubbles have stopped', 'burn', 'E phrygian', .175, (4, 3), 'men', 'low_rec+~viola', u=1, hall=(3.2, .9), air=1.5,
  A='e4:4 f4:3 | e4:7 | g4:4 a4:3 | b4:7 | c5:4 b4:3 | a4:4 g4:3 | f4:4 a4:3 | e4:7', a='Em C Em G Am Am F E5',
  B='b4:4 e5:3 | d5:4 b4:3 | c5:4 f5:3 | e5:7 | g5:4 e5:3 | f5:4 c5:3 | d5:4 a4:3 | b4:7', b='Em G F C C F Dm E5',
  H='g4:7 | g4:7 | b4:7 | d5:7 | e5:7 | c5:7 | c5:7 | b4:7', i='E5 F Dm E5',
  c1='arp toll 60-76 r7 | 0:0 | - | 0:1 | -', c2='arp trem 48-60 r4 | 0:1 4:2')

last('graveyard-fight-1', 'One Open Grave, Two Volunteers', 'the bell has been told to hurry', 'storm', 'C minor', .165, (3, 3, 2), 'cello', 'oboe', u=2,
  A='c5:3 g5:3 eb5:2 | ab5:3 g5:3 f5:2 | eb5:3 d5:3 c5:2 | g4:8 | c5:3 g5:3 bb5:2 | ab5:3 f5:3 c5:2 | d5:3 f5:3 ab5:2 | g5:8', a='Cm Fm Cm G5 Eb Fm Ddim G',
  B='eb5:2 eb5 d5 c5:2 g4:2 | f5:2 f5 eb5 c5:2 ab4:2 | g5:2 g5 f5 eb5:2 bb4:2 | d5:4 b4:4 | eb5:2 eb5 f5 g5:2 c5:2 | ab5:2 ab5 g5 f5:2 c5:2 | g5:2 f5 eb5 d5:2 c5:2 | b4:4 d5:4', b='Cm Fm Eb G Cm Fm Cm G',
  H='g4:8 | ab4:8 | g4:8 | b4:8 | bb4:8 | c5:8 | d5:8 | d5:8', i='Cm Ab Fm G',
  c1='arp toll 60-79 r7 | 0:0 | 0:2', c2='arp apizz 48-70 r1 | 0:0 1:2 3:1 4:3 6:2')
last('graveyard-fight-2', 'The Fog Has Learned to March', 'left, left, and nothing on the right', 'tide', 'F# minor', .18, (3, 3), 'bassoon', 'violins', u=1, hall=(3., .95),
  A='c#5:3 f#5:3 | e5:2 d5:2 c#5:2 | b4:3 d5:3 | c#5:6 | a5:3 f#5:3 | g#5:2 f#5:2 e5:2 | d5:3 b4:3 | f5:6', a='F#m A Bm F#m D E Bm C#',
  B='f#5 g#5 a5 c#5:3 | e5 f#5 g#5 b4:3 | d5 e5 f#5 a4:3 | g#4:3 c#5:3 | f#5 g#5 a5 c#5:3 | b5 a5 f#5 d5:3 | c#5:3 a5:3 | g#5:6', b='F#m E D C#m F#m Bm F#m C#',
  H='a4:6 | a4:6 | f#4:6 | a4:6 | a4:6 | b4:6 | f#4:6 | g#4:6', i='F#m D Bm C#',
  c1='arp gut 42-66 r3 | 0:0 2:2 3:1 5:3', c2='arp bowed 66-85 r6 | 0:1 | -')

last('desert-fight-1', 'The Sandstorm Knows the Way', 'it has been coming since before the city', 'duel', 'D hijaz', .16, (3, 3, 2), 'oboe', 'fiddle+~violins', u=2, air=3.,
  A='d5:3 eb5 f#5 g5 f#5:2 | eb5:3 d5:3 c5:2 | bb4:3 c5 d5 eb5 d5:2 | d5:8 | a5:3 g5 f#5 eb5 f#5:2 | g5:3 a5:3 bb5:2 | a5 g5 f#5 eb5:3 c5:2 | d5:8', a='D Cm Gm D D Gm Cm D',
  B='f#5 g5 a5 a5 a5 bb5 a5:2 | g5 f#5 g5 eb5:3 d5:2 | c5 d5 eb5 eb5 eb5 f5 eb5:2 | d5:6 a4:2 | f#5 g5 a5 a5 c6 bb5 a5:2 | bb5:3 a5:3 g5:2 | f#5 eb5 c5 eb5:3 c5:2 | d5:8', b='D Eb Cm D D Gm Cm D',
  H='a4:8 | g4:8 | g4:8 | f#4:8 | a4:8 | bb4:8 | c5:8 | a4:8', i='D Eb Cm D',
  c1='kit frame 0:.8 3:.5 6:.6 ; tamb 1:.15 2:.2 4:.15 5:.2 7:.25', c2='arp lute 50-74 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:2 7:1')
last('desert-fight-2', 'Seven Riders, Then Six', 'count them again', 'storm', 'A ukrainian', .165, (3, 2, 2), 'low_rec', 'violins', u=2, air=3.,
  A='a4:3 c5:2 d#5:2 | e5:5 c5:2 | f#5:3 e5:2 d#5:2 | e5:7 | a5:3 g5:2 f#5:2 | e5:3 d#5:2 c5:2 | b4:3 d#5:2 f#5:2 | e5:7', a='Am Am B Em Am Am B7 E5',
  B='e5 f#5 g5 e5:2 c5:2 | d#5 e5 f#5 d#5:2 b4:2 | c5 d#5 e5 a4:2 c5:2 | b4:7 | e5 f#5 g5 b5:2 g5:2 | f#5 g5 a5 f#5:2 d#5:2 | e5:3 c5:2 a4:2 | b4:7', b='C B7 Am E5 Em B7 Am E5',
  H='c5:7 | c5:7 | b4:7 | g4:7 | c5:7 | c5:7 | a4:7 | b4:7', i='Am C B Em',
  c1='kit conga 0:.6 3:.35 5:.45 ; tamb 1:.15 2:.2 4:.2 6:.25', c2='arp gut 45-69 r2 | 0:0 1:2 2:3 3:2 4:4 5:3 6:2')

last('blackspire-fight-1', 'The Tower Leans In to Watch', 'all its windows are on this side now', 'burn', 'C harm', .17, (3, 3, 2), 'men', 'trumpet-1', u=1, hall=(3., .85),
  A='c5:6 d5:2 | eb5:6 c5:2 | ab4:6 c5:2 | b4:8 | c5:6 eb5:2 | g5:6 f5:2 | eb5:3 d5:3 c5:2 | g4:8', a='Cm Cm Ab G Cm Eb Cm G5',
  B='g5:3 ab5:3 g5:2 | f5:3 c5:3 ab4:2 | eb5:3 f5:3 g5:2 | d5:8 | ab5:3 bb5:3 ab5:2 | g5:3 eb5:3 c5:2 | f5:3 eb5:3 d5:2 | b4:8', b='Cm Fm Eb G Fm Cm Ddim G',
  H='eb5:8 | g5:8 | eb5:8 | d5:8 | eb5:8 | eb5:8 | g4:8 | d5:8', i='Cm Ab Fm G',
  c1='arp organ 36-60 r3 | 0:0 3:1 6:2 | 0:0 3:2 6:1', c2='arp toll 72-84 r7 | 0:0 | -')
last('blackspire-fight-2', 'Kneel, or Be Carried', 'the invitation did not mention a third choice', 'storm', 'Eb minor', .2, (2, 2, 2), 'bone-1', 'violins', u=2, hall=(3., .85),
  A='eb5:4 bb4:2 | f#5:4 f5:2 | eb5:2 f5:2 f#5:2 | bb5:6 | b5:4 bb5:2 | ab5:4 f#5:2 | f5:2 f#5:2 ab5:2 | bb5:6', a='Ebm Ebm B Bb5 B Abm Bbm Bb5',
  B='bb4:2 eb5:2 bb4:2 | b4:2 eb5:2 f#5:2 | ab4:2 eb5:2 ab5:2 | f5:4 d5:2 | eb5:2 f#5:2 bb5:2 | b5:2 ab5:2 eb5:2 | f#5:2 f5:2 eb5:2 | d5:6', b='Ebm B Abm Bb Ebm Abm Ebm Bb',
  H='f#4:6 | bb4:6 | b4:6 | d5:6 | eb5:6 | eb5:6 | db5:6 | f5:6', i='Ebm B Abm Bb',
  c1='arp pipes 51-75 r2 | 0:0 1:1 2:2 3:3 4:2 5:1', c2='kit anvil 0:.3 4:.25 ; giant 0:.5')

last('winterhold-fight-1', 'Shields Up, the Door Is Going', 'the oldest song in the hall is also the shortest', 'duel', 'D minor', .19, (3, 3), 'cello', 'fiddle+~violins', u=2,
  A='d5:3 a4:3 | d5:2 e5:2 f5:2 | g5:3 f5:3 | e5:6 | f5:3 c5:3 | f5:2 g5:2 a5:2 | bb5:3 g5:3 | a5:6', a='Dm Dm Gm A5 F F Gm A5',
  B='a5:2 f5 a5:2 f5 | g5:2 e5 g5:2 c5 | f5:2 d5 f5:2 bb4 | a4:3 e5:3 | a5:2 f5 a5:2 d5 | bb5:2 g5 d5:3 | f5:2 e5 d5:2 c5 | d5:6', b='Dm C Bb A5 Dm Gm Bb Dm',
  H='f4:6 | a4:6 | bb4:6 | a4:6 | c5:6 | c5:6 | d5:6 | e5:6', i='Dm Bb C Dm',
  c1='arp bow 50-69 r2 | 0:0 2:1 3:0 5:1', c2='kit clap 3:.25 ; tamb 0:.2 3:.25 5:.15')
last('winterhold-fight-2', 'Neither of Us Will See the Thaw', 'said almost kindly', 'tide', 'G minor', .165, (4, 4), 'viola', 'horn-1', u=2,
  A='g4:4 bb4:2 c5:2 | d5:6 c5:2 | bb4:4 g4:2 bb4:2 | a4:8 | bb4:4 d5:2 eb5:2 | f5:6 d5:2 | eb5:4 d5:2 c5:2 | d5:8', a='Gm Gm Eb F Gm Bb Cm G5',
  B='g5:4 d5:4 | f5:4 c5:4 | eb5:4 g5:4 | f5:4 d5:4 | g5:4 bb5:4 | a5:4 f5:4 | eb5:4 c5:4 | d5:8', b='Gm F Eb Bb Gm F Cm D5',
  H='d5:8 | bb4:8 | g4:8 | f4:8 | g4:8 | bb4:8 | g4:8 | g4:8', i='Gm Eb F G5',
  c1='arp gut 43-67 r3 | 0:0 2:2 3:3 4:1 6:3 7:2', c2='arp toll 67-80 r7 | 0:0 | - | - | -')

last('bard-fight-1', 'Nobody Leaves until It Is Settled', 'the bard has moved closer to the door', 'burn', 'E minor', .18, (3, 3), 'bow', 'fiddle+~violins', u=2,
  A='e5 f#5 g5 b5 g5 e5 | d5 e5 f#5 a5 f#5 d5 | c5 d5 e5 g5 e5 c5 | b4:3 d#5:3 | e5 f#5 g5 b5 g5 e5 | a5 g5 f#5 e5 c5 a4 | b4 c5 d#5 f#5 d#5 b4 | e5:6', a='Em D C B Em Am B Em',
  B='b5:3 g5:3 | a5:3 f#5:3 | g5:3 e5:3 | f#5:3 b4:3 | b5:3 g5:3 | c6:3 a5:3 | b5 a5 g5 f#5 g5 a5 | f#5:3 d#5:3', b='Em D C Bm G Am Em B',
  H='g4:6 | f#4:6 | g4:6 | f#4:6 | g4:6 | a4:6 | f#4:6 | g4:6', i='Em C Am B',
  c1='hand lute | 0b 2s.6 3s 5s.6 | 0b 2s.6 3f 4s.5 5s.7', c2='kit cajon 0:.6 3:.4 ; slap 2:.3 5:.35 ; tamb 1:.15 4:.15')
last('bard-fight-2', 'The Whole Tavern Holds Its Beer', 'not one table is still sitting', 'duel', 'A minor', .165, (4, 4), 'tenor', 'fiddle', u=2,
  A='a4:2 c5:2 e5:2 a5:2 | g5:2 e5:2 c5:4 | f5:2 e5:2 d5:2 f5:2 | e5:8 | a5:2 g5:2 e5:2 c5:2 | d5:2 e5:2 g5:4 | f5:2 d5:2 b4:2 d5:2 | e5:8', a='Am C Dm E Am G G7 E',
  B='e5 a5 a5 b5 c6:2 a5:2 | g5 g5 e5 g5 b5:2 g5:2 | f5 f5 a5 f5 c5:2 f5:2 | e5:4 g#4:4 | e5 a5 a5 b5 c6:2 e5:2 | d5 f5 a5 f5 d5:2 f5:2 | e5 d5 c5 b4 c5:2 e5:2 | e5:4 g#5:4', b='Am Em F E Am Dm Am E',
  H='c5:8 | g4:8 | a4:8 | b4:8 | c5:8 | b4:8 | b4:8 | b4:8', i='Am F Dm E',
  c1='hand gut | 0b 1s.4 2s 3s.5 4f 5s.4 6s 7s.5', c2='kit cajon 0:.7 3:.3 4:.5 ; slap 2:.4 6:.45 ; clap 2:.2 6:.25')

last('galleon-fight-1', 'Broadside at Arm’s Length', 'close enough to be introduced', 'storm', 'B minor', .18, (3, 3), 'tenor', 'fiddle+~violins', u=2,
  A='b4:2 b4 d5:2 e5 | f#5:3 d5:3 | e5:2 e5 g5:2 e5 | f#5:6 | b5:2 a5 f#5:2 d5 | a5:3 f#5:3 | g5:2 f#5 e5:2 c#5 | b4:6', a='Bm Bm Em Bm Bm D Em Bm',
  B='f#5:3 b5:3 | a5:2 f#5 d5:3 | g5:3 b5:3 | a5:2 e5 c#5:3 | b4:3 f#5:3 | g5:2 e5 b4:3 | c#5:2 d5 e5:2 g5 | f#5:6', b='Bm D G A Bm Em F#7 F#5',
  H='f#4:6 | d5:6 | b4:6 | d5:6 | d5:6 | d5:6 | b4:6 | d5:6', i='Bm G Em F#',
  c1='kit rope 0:.5 1:.2 2:.25 3:.45 4:.2 5:.3', c2='arp zither 47-74 r2 | 0:0 1:2 2:3 3:4 4:3 5:2')
last('galleon-fight-2', 'The Kraken Would Like a Word', 'with whichever of you is winning', 'burn', 'F minor', .165, (3, 3, 2), 'cello', 'clarinet+~viola', u=1, hall=(2.8, .9),
  A='f5:3 e5:3 f5:2 | ab5:3 g5:3 f5:2 | db5:3 c5:3 db5:2 | c5:8 | bb4:3 db5:3 f5:2 | ab5:3 f5:3 c5:2 | g5:3 bb5:3 g5:2 | e5:8', a='Fm Fm Db C5 Bbm Fm C7 C',
  B='c5:4 ab5:4 | g5:4 eb5:4 | f5:4 bb5:4 | ab5:4 f5:4 | db5:4 f5:4 | eb5:4 c5:4 | db5:4 bb4:4 | g5:4 e5:4', b='Fm Eb Bbm Fm Db Ab Bbm C',
  H='ab4:8 | c5:8 | ab4:8 | g4:8 | f4:8 | ab4:8 | bb4:8 | g4:8', i='Fm Db Bbm C',
  c1='kit giant 0:.5 3:.3', c2='arp trem 41-60 r2 | 0:0 3:1 6:2')

last('shrine-fight-1', 'The Moon Gate Closes at Dawn', 'and it is very nearly dawn', 'duel', 'A minor', .17, (3, 3, 2), 'low_rec', 'violins', u=2, air=3.,
  A='e5:3 d5:3 a4:2 | c5:3 d5:3 e5:2 | g5:3 e5:3 d5:2 | e5:8 | a5:3 g5:3 e5:2 | d5:3 e5:3 g5:2 | a4:3 c5:3 d5:2 | e5:8', a='Am Am C E5 Am G Dm7 E5',
  B='a4 c5 d5 e5:3 g5:2 | a5 g5 e5 d5:3 c5:2 | d5 e5 g5 a5:3 g5:2 | e5:8 | c5 d5 e5 g5:3 a5:2 | c6 a5 g5 e5:3 d5:2 | c5 d5 c5 a4:3 g4:2 | a4:8', b='Am F G Em C Am F A5',
  H='c5:8 | c5:8 | g4:8 | b4:8 | c5:8 | b4:8 | a4:8 | b4:8', i='A5 F G A5',
  c1='kit giant 0:.8 3:.5 6:.6 ; sticks 1:.15 2:.2 4:.15 5:.2 7:.25', c2='arp psaltery 57-81 r2 | 0:0 1:1 2:3 3:4 5:3 6:2')
last('shrine-fight-2', 'Petals, Then Steel', 'one breath between the two', 'storm', 'B minor', .185, (3, 3), 'warm', 'violins', u=1, air=3.,
  A='f#5:3 e5:3 | d5:2 e5:2 b4:2 | a4:3 d5:3 | b4:6 | f#5:3 a5:3 | b5:2 a5:2 f#5:2 | e5:3 c#5:3 | f#5:6', a='Bm G D Bm D G A F#5',
  B='b4 d5 e5 f#5 e5 d5 | a4 b4 d5 e5 d5 b4 | g4 b4 d5 g5 f#5 d5 | e5:3 f#5:3 | b5 a5 f#5 e5 f#5 a5 | g5 e5 d5 b4 d5 e5 | f#5 e5 d5 b4 a4 b4 | c#5:6', b='Bm G G F#5 Bm Em Bm F#5',
  H='d5:6 | b4:6 | f#4:6 | f#4:6 | a4:6 | d5:6 | c#5:6 | c#5:6', i='Bm G Em F#5',
  c1='arp zither 47-78 r3 | 0:0 1:2 2:3 3:5 4:4 5:3', c2='kit giant 0:.6 4:.3 5:.4 ; block 2:.15')

last('colosseum-fight-1', 'The Crowd Has Stopped Eating', 'thumbs are being considered', 'burn', 'D minor', .16, (4, 4), 'bone-1', 'trumpet-1', u=2,
  A='d5:2 d5 d5 f5:2 a5:2 | g5:3 f5 e5:4 | f5:2 f5 f5 a5:2 c6:2 | bb5:3 a5 g5:4 | a5:4 f5:4 | g5:2 f5:2 d5:4 | e5:2 e5 f5 g5:2 e5:2 | a5:8', a='Dm C F Gm Dm Bb C A5',
  B='f5:6 e5:2 | d5:6 a4:2 | bb4:4 d5:4 | c5:8 | f5:6 g5:2 | a5:6 f5:2 | g5:4 bb5:4 | a5:4 c#5:4', b='Bb Dm Gm C F Dm Gm A',
  H='f4:8 | g4:8 | a4:8 | bb4:8 | d5:8 | bb4:8 | c5:8 | a4:8', i='Dm Bb C A',
  c1='kit drum 0:.6 2:.3 3:.3 4:.5 6:.35 7:.35', c2='arp kettle 38-50 r1 | 0:0 4:0 6:1 7:1')
last('colosseum-fight-2', 'Two Shadows on the Sand', 'the sun is in both their eyes', 'tide', 'Ab minor', .175, (3, 3, 3), 'cello', 'oboe+~violins', u=2,
  A='g#4:3 b4:3 d#5:3 | e5:6 d#5:3 | c#5:3 e5:3 g#5:3 | f#5:9 | g#5:3 f#5:3 e5:3 | d#5:6 b4:3 | c#5:3 d#5:3 e5:3 | d#5:9', a='G#m E C#m B E G#m C#m G#m',
  B='d#5:3 g#5:6 | f#5:3 b5:6 | e5:3 g#5:6 | d#5:3 f#5:6 | c#5:3 e5:6 | b4:3 g#5:6 | a#5:3 f#5:3 c#5:3 | d#5:6 g5:3', b='G#m B E B C#m E F# D#',
  H='b4:9 | b4:9 | g#4:9 | b4:9 | b4:9 | b4:9 | g#4:9 | b4:9', i='G#m E C#m D#',
  c1='kit tamb 0:.3 3:.2 6:.25 ; frame 0:.5 5:.3', c2='arp harp 44-75 r3 | 0:0 1:1 2:2 3:3 4:2 5:1 6:4 7:3 8:2')

last('sanctum-fight-1', 'The Circle Was Drawn for One', 'and it has begun to glow', 'duel', 'F# minor', .165, (3, 2, 2), 'warm', 'violins', u=2, hall=(3., .95), air=3.,
  A='f#5:3 g#5:2 a5:2 | f5:5 g#5:2 | e5:3 f#5:2 g#5:2 | d#5:7 | d5:3 f#5:2 a5:2 | c#5:5 f#5:2 | b4:3 d5:2 f#5:2 | f5:7', a='F#m C# E D#dim D F#m Bm C#',
  B='c#5:3 a5:4 | b4:3 g#5:4 | a4:3 f#5:4 | g#4:3 f5:4 | f#5:3 d5:4 | b5:3 f#5:4 | a5:3 c#5:4 | g#5:7', b='F#m E D C# D Bm F#m C#',
  H='a4:7 | g#4:7 | b4:7 | a4:7 | a4:7 | a4:7 | d5:7 | c#5:7', i='F#m D Bm C#',
  c1='arp vibes 54-81 r4 | 0:0 1:1 2:3 3:4 5:3', c2='arp bowed 66-86 r5 | 0:2 | 3:1')
last('sanctum-fight-2', 'Both Spells Are Already in the Air', 'the candles have gone out to make room', 'tide', 'C minor', .19, (3, 3), 'viola', 'violins', u=2, hall=(3., .95), air=3.,
  A='g5:3 eb5:3 | f5:3 c5:3 | eb5:2 f5:2 g5:2 | bb5:6 | ab5:3 g5:3 | f5:2 eb5:2 d5:2 | eb5:3 f#5:3 | g5:6', a='Cm Fm Cm Eb Ab Fm Cm G5',
  B='c5 eb5 g5 c6 g5 eb5 | c5 f5 ab5 c6 ab5 f5 | bb4 eb5 g5 bb5 g5 eb5 | b4 d5 g5 b5 g5 d5 | ab4 c5 eb5 ab5 eb5 c5 | c5 f5 ab5 c6 ab5 f5 | f#5:2 g5:2 a5:2 | g5:3 b4:3', b='Cm Fm Eb G Ab Fm D G',
  H='c5:6 | c5:6 | g4:6 | g4:6 | c5:6 | ab4:6 | c5:6 | b4:6', i='Cm Ab Fm G',
  c1='arp glock 79-96 r3 | 0:0 1:1 2:2 3:3', c2='arp organ 48-72 r2 | 0:0 1:1 2:2 3:3 4:2 5:1')

last('hoard-fight-1', 'She Has Opened the Other Eye', 'the gold is sliding, slowly, toward the door', 'storm', 'E phrygian', .17, (3, 3, 2), 'bassoon', 'low_rec', u=1, hall=(2.9, .85),
  A='e5:3 f5:3 e5:2 | d5:3 e5:3 b4:2 | c5:3 d5:3 f5:2 | e5:8 | g5:3 a5:3 g5:2 | f5:3 g5:3 a5:2 | c6:3 b5:3 a5:2 | b5:8', a='Em G F Em C F Am E5',
  B='b4:3 c5:3 b4:2 | a4:3 f5:3 c5:2 | d5:3 g5:3 b4:2 | c5:8 | e5:3 g5:3 b5:2 | a5:3 f5:3 d5:2 | c5:3 a4:3 f5:2 | e5:8', b='Em F G C Em Dm F E5',
  H='g4:8 | g4:8 | a4:8 | g4:8 | e5:8 | c5:8 | e5:8 | e5:8', i='E5 F Dm E5',
  c1='kit gong 0:.3 | - | tamb 3:.2 6:.25 | -', c2='arp harp 40-76 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
last('hoard-fight-2', 'One Coin Left on the Scale', 'and the scale is made of teeth', 'burn', 'Bb harm', .185, (3, 3), 'tuba', 'oboe', u=2, hall=(2.9, .85),
  A='bb4:3 db5:3 | f5:3 e5:3 | f5:2 f#5:2 f5:2 | db5:6 | eb5:3 f#5:3 | f5:3 db5:3 | c5:2 eb5:2 a4:2 | bb4:6', a='Bbm F Bbm Bbm Ebm Bbm F7 Bbm',
  B='f5:2 bb5:2 f5:2 | f#5:4 eb5:2 | c5:2 f5:2 a5:2 | bb5:4 f5:2 | db5:2 f#5:2 bb5:2 | ab5:4 eb5:2 | f#5:2 eb5:2 c5:2 | a4:3 f5:3', b='Bbm Ebm F Bbm F# Ab Cdim F',
  H='f4:6 | a4:6 | bb4:6 | bb4:6 | bb4:6 | bb4:6 | a4:6 | f4:6', i='Bbm F# Ebm F',
  c1='arp pizz 34-55 r1 | 0:0 2:1 3:2 5:1', c2='arp glint 70-94 r3 | 0:0 | 3:2')

last('stardeck-fight-1', 'The Hull Has Begun to Sing', 'one long note, and everyone aboard knows what it means', 'storm', 'F# minor', .165, (3, 3, 2), 'viola-1', 'trumpet-1', u=2, hall=(2.9, .9), air=3.,
  A='c#5:3 f#5:3 g#5:2 | a5:3 g#5:3 f#5:2 | f#5:3 d5:3 a4:2 | g#5:6 e5:2 | c#5:3 f#5:3 a5:2 | b5:3 a5:3 f#5:2 | d5:3 f#5:3 a5:2 | g#5:8', a='F#m D D E F#m Bm D C#',
  B='f#5:2 a5 f#5 d5:4 | g#5:2 b5 g#5 e5:4 | c#5:2 e5 a5 g#5:4 | f#5:4 c#5:4 | d5:2 f#5 b5 a5:4 | c#5:2 f#5 a5 g#5:4 | g5:2 b5 g5 d5:4 | f5:4 g#5:4', b='D E A F#m Bm F#m G C#',
  H='a4:8 | f#4:8 | a4:8 | b4:8 | a4:8 | b4:8 | a4:8 | c#5:8', i='F#m D Bm C#',
  c1='arp bowed 66-84 r6 | 0:2 | 3:1', c2='arp glock 79-96 r3 | 0:0 2:1 3:2 6:3 | 0:3 3:2 5:1')
last('stardeck-fight-2', 'Both Ships Turn at the Same Moment', 'the rings are bright, the guns are out, and there is no more room to be polite', 'tide', 'C minor', .18, (3, 3), 'viola-1', 'violins', u=2, hall=(2.9, .9), air=3.,
  A='g5:4 f5:2 | eb5:3 g5:3 | ab5:4 g5:2 | f5:6 | g5:2 ab5:2 bb5:2 | bb5:3 g5:3 | f5:2 g5:2 ab5:2 | g5:6', a='Cm Eb Ab Bb Eb Eb Fm G',
  B='c5 eb5 g5 g5 eb5 c5 | d5 f5 bb5 bb5 f5 d5 | c5 eb5 ab5 ab5 eb5 c5 | b4 d5 g5 g5 d5 b4 | eb5 g5 bb5 bb5 g5 eb5 | c5 f5 ab5 ab5 f5 c5 | c#5 f5 g#5 g#5 f5 c#5 | d5:3 g5:3', b='Cm Bb Ab G Eb Fm C# G',
  H='eb5:6 | bb4:6 | c5:6 | d5:6 | g4:6 | eb5:6 | c5:6 | b4:6', i='Cm Ab Fm G',
  c1='arp vibes 55-80 r3 | 0:0 1:1 2:2 3:3 4:2 5:1', c2='arp chime 72-88 r6 | 0:0 | 3:2')

last('skyline-fight-1', 'Every Window Goes Dark at Once', 'somewhere below, a hundred thousand people look up', 'burn', 'D minor', .16, (4, 4), 'viola-1', 'trumpet-1', u=2,
  A='d5:3 e5 f5:4 | bb5:4 a5:2 f5:2 | g5:3 f5 e5:4 | a5:6 e5:2 | d5:3 e5 f5:2 a5:2 | bb5:3 a5 g5:4 | g5:2 e5:2 c5:2 e5:2 | c#5:8', a='Dm Bb C A Dm Gm C A',
  B='a4:2 d5 f5 a5:4 | bb4:2 d5 g5 bb5:4 | g4:2 c5 e5 g5:4 | a5:2 f5:2 c5:4 | bb4:2 d5 f5 bb5:4 | g4:2 bb4 eb5 g5:4 | e5:2 a5:2 g5:2 e5:2 | c#5:4 e5:4', b='Dm Gm C F Bb Eb A A',
  H='a4:8 | d5:8 | c5:8 | c#5:8 | a4:8 | d5:8 | g4:8 | a4:8', i='Dm Bb Gm A',
  c1='arp piano 38-62 r1 | 0:0 1:0 2:2 3:0 4:0 5:3 6:2 7:1', c2='kit rope 2:.5 6:.55 ; anvil 6:.2 | rope 2:.5 5:.3 6:.55 7:.35')
last('skyline-fight-2', 'Two Capes on the Same Ledge', 'one of them is about to find out how far down the street is', 'duel', 'E minor', .17, (3, 3, 2), 'cello-1', 'trumpet-1', u=1,
  A='e5:3 f#5:3 g5:2 | a5:3 g5:3 e5:2 | f#5:3 d5:3 a4:2 | b4:8 | e5:3 g5:3 b5:2 | a5:3 c5:3 e5:2 | d5:3 f#5:3 a5:2 | g5:3 f#5:3 d#5:2', a='Em Am D G Em Am D B',
  B='g5:3 e5:3 c5:2 | f#5:3 a5:3 d5:2 | g5:3 b5:3 d5:2 | e5:6 b4:2 | c5:3 e5:3 a5:2 | b5:3 g5:3 e5:2 | f5:3 a5:3 c5:2 | d#5:3 f#5:3 b5:2', b='C D G Em Am Em F B',
  H='g4:8 | a4:8 | f#4:8 | g4:8 | b4:8 | c5:8 | a4:8 | b4:8', i='Em C Am B',
  c1='kit conga 1:.5 2:.4 4:.5 5:.4 7:.55 ; slap 3:.5 6:.5 | conga 1:.5 2:.4 4:.5 7:.55 ; slap 3:.5 6:.5 ; tumba 5:.5', c2='arp piano 40-64 r1 | 0:0 1:1 2:2 3:0 4:1 5:3 6:2 7:1')
