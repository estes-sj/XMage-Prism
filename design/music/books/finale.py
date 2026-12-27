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
        # drums that carry a part alone, and the heavy tread of a slow march
        dr=f"kit {row('war', war2)} ; sub 0:.9 ; {row('tenors', [(e, .8 if e in starts else .5 if e % 1 == 0 else .32) for e in halves])} ; {row('giant', [(e, .5) for e in starts[1:]])} ; {row('clack', clack)} | {row('war', war)} ; sub 0:.7 ; {row('tenors', roll)} ; {row('clack', [(e, .7) for e in starts])}",
        mh=f"kit war 0:1 {starts[-1]}:.9 ; sub 0:1 {starts[-1]}:.6 ; anvil {starts[-1]}:.35 ; {row('tenors', [(e, .3 + .3 * e / size) for e in halves if e >= starts[1]])} ; crash 0:.4 | war 0:1 {starts[-1]}:.9 {size - 1}:.6 ; sub 0:1 ; anvil {starts[-1]}:.35 ; {row('tenors', roll)}",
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


FORMS.update(
    # drums and voices, hardly anything else, until the strings come in for the end
    ritual='''
  J=i : ~men-1+~women / e1 ch / pad=choir bass=tuba:0 dyn=1.6 {broad} fill=fl
  i : - / dr ch / dyn=1.15>1.3 fill=fl
  A : ~men-1 / dr co / bass=tuba:0 dyn=1.25>1.35 fill=fl
  A : ~women+~men-1 / dr ch {c1} / bass=tuba:0 dyn=1.35>1.45 fill=fl
  i : - / dr co mt {c2} / {t1} dyn=1.2>1.4 fill=fl swell=thunder
  B+{m} : ~men-1+~{lo} / dr bs ch {c1} / bass=tuba:0 {t1} dyn=1.4>1.5 fill=fl
  P+{m} : ~women / dr mt co / pad=choir {t2} dyn=1.1>1.5 fill=fl swell=dread
  B+{m} : ~women+~men-1 / dr bs cs ch {c2} / pad=choir bass=tuba:0 {t2} dyn=1.5 fill=fl
  i+{u} : - / dr ch br mt / {t2} dyn=1.4>1.6 fill=fl swell=thunder
  A+{u} : ~men-1+~{hi} / dr bs cs ch br {c1} / with=H@~women bass=tuba:0 {t3} dyn=1.55>1.6 fill=fl
  A+{u} : ~women+~violins+~men-1 / dr bs cs vs ch br {c1} / with=H@~cello-1 bass=tuba:0 pad=low+choir {t3} dyn=1.6>1.7 fill=fl''',
    # one tune, again and again, each time a step higher and faster
    climb='''
  J=i : ~violins+~men-1+~cello-1 / e1 br / pad=low bass=tuba:0 dyn=1.55 {broad} fill=fl
  A : ~{lo}+~cello-1 / cs bs hb / bass=tuba:0 {t0} dyn=1.15>1.25 fill=fl
  A : ~men-1+~viola-1 / cs bs d1 {c1} / with=H@~cello-1 bass=tuba:0 dyn=1.25>1.3 fill=fl
  A+1 : ~violins+~viola-1 / cs bs vs d1 / with=H@~men-1 bass=tuba:0 {t1} dyn=1.3>1.4 fill=fl
  B+1 : ~women+~men-1 / cs bs vi br d2 {c2} / bass=tuba:0 pad=low {t1} dyn=1.4 fill=fl
  A+2 : ~{hi} / cs bs vs ch d2 {c1} / with=H@~cello-1 bass=tuba:0 {t2} dyn=1.4>1.5 fill=fl
  A+3 : ~women+~men-1+~cello-1 / cs bs vi br d2 {c2} / with=H@~viola bass=tuba:0 {t3} dyn=1.5 fill=fl
  A+4 : ~violins+~violins-1+~{lo} / cs bs vs vi ch d2 {c1} / with=H@~women bass=tuba:0 pad=low {t4} dyn=1.5>1.6 fill=fl
  A+5 : ~violins+~women+~men-1 / cs bs vs vi ch br d2 {c1} / with=H@~cello-1 bass=tuba:0 pad=low+choir {t5} dyn=1.6>1.7 fill=fl''',
    # nobody has breath to sing: strings, short brass and the room's own players
    chase='''
  J=i : ~violins+~violins-1+~viola-1 / e1 vi br / pad=trem bass=tuba:0 dyn=1.6 {broad} fill=fl
  A : ~{hi} / cs bs hb {c1} / bass=tuba:0 dyn=1.2>1.3 fill=fl
  A : ~violins+~viola-1 / cs bs vs d1 {c1} / with=H@~cello-1 bass=tuba:0 dyn=1.3>1.4 fill=fl
  B : ~{lo}+~cello-1 / cs bs vi d1 / bass=tuba:0 dyn=1.35>1.4 fill=fl
  P+{m} : ~vtrem+atrem-1 / mo ml mt hb / pad=dark {t1} dyn=1>1.45 fill=fl swell=thunder
  B+{m} : ~violins+~{hi} / cs bs vs br d2 {c2} / bass=tuba:0 {t1} dyn=1.45 fill=fl
  A+{m} : ~{lo}+~cello-1>~{hi} / cs bs vi d2 {c1} / bass=tuba:0 {t2} dyn=1.45>1.5 fill=fl
  P+{u} : ~vtrem+~violins-1 / mo ml mt br d1 / pad=trem {t2} dyn=1.2>1.6 fill=fl swell=dread
  A+{u} : ~violins+~{hi} / cs bs vs vi br d2 {c1} / with=H@~viola-1+~cello-1 bass=tuba:0 {t3} dyn=1.55>1.6 fill=fl
  B+{u} : ~violins+~violins-1+~{hi} / cs bs vs vi br d2 {c2} / bass=tuba:0 pad=low {t3} dyn=1.6>1.7 fill=fl''',
    # slow and very large: every step lands
    march='''
  J=i : ~men-1+~cello-1+~viola-1 / e1 br / pad=low bass=tuba:0 dyn=1.55 {broad} fill=fl
  A : ~men-1+~{lo} / mh cs bs {c1} / bass=tuba:0 dyn=1.25>1.35 fill=fl
  A : ~cello-1+~viola-1+~{lo} / mh cs bs ch / with=H@~women bass=tuba:0 dyn=1.35>1.4 fill=fl
  B : ~women+~men-1 / mh cs bs br {c2} / pad=low bass=tuba:0 dyn=1.4>1.5 fill=fl
  P+{m} : ~vtrem+~women / mo ml mt co mh / pad=dark {t1} dyn=1.1>1.5 fill=fl swell=dread
  B+{m} : ~violins+~{hi} / mh cs bs vs ch {c2} / with=H@~men-1 bass=tuba:0 {t1} dyn=1.45>1.55 fill=fl
  A+{u} : ~women+~men-1+~cello-1 / mh cs bs vs br {c1} / pad=low bass=tuba:0 {t2} dyn=1.55>1.6 fill=fl
  A+{u} : ~violins+~men-1+~cello-1 / mh cs bs vs vi ch br {c1} / with=H@~women pad=low+choir bass=tuba:0 {t3} dyn=1.6>1.7 fill=fl'''.replace('with=H@~men-1 ', ''))


# the drums, the racing strings and the shouts stand as near as the tune
LEVELS = dict(kit=-2, bass=-4.5, stab=-5, arp=-6.5, riff=-3, pad=-13)


def last(name, title, about, form, key, speed, groups, lo, hi, u=2, **own):
    root, mode = key.lower().split()
    still = name.startswith('bard')
    pace = dict.fromkeys(('broad', 't0', 't1', 't2', 't3', 't4', 't5'), '') if still else dict(broad='tempo=.85 rit=.2', t1='tempo=1.05', t2='tempo=1.09', t3='tempo=1.14', t0='tempo=.92', t4='tempo=1.2', t5='tempo=1.27')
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

last('manor-fight-3', 'The House Has Locked Itself', 'from the attic down; one can hear the doors getting closer', 'climb', 'B minor', .185, (3, 3, 2), 'bassoon-1', 'oboe+~violins',
  A='b4:3 d5:3 f#5:2 | g5:3 f#5:3 d5:2 | e5:3 g5:3 e5:2 | f#5:6 c#5:2 | b4:3 d5:3 f#5:2 | e5:3 d5:3 b4:2 | c#5:3 e5:3 a#4:2 | b4:8', a='Bm G Em F# Bm G F#7 Bm',
  B='d5:4 f#5:4 | c#5:4 e5:4 | b4:4 d5:4 | c#5:4 a#4:4 | d5:4 g5:4 | e5:4 g5:4 | f#5:4 d5:4 | c#5:8', b='D A Bm F# G Em Bm F#',
  H='f#4:8 | g4:8 | g4:8 | a#4:8 | f#4:8 | g4:8 | f#4:8 | f#4:8', i='Bm G Em F#',
  c1='arp harpsi 52-78 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:4 7:3', c2='arp toll 72-85 r7 | 0:0 | -')
last('foundry-fight-3', 'Past Red, Past White', 'the needle fell off some time ago; the pressure did not', 'climb', 'G minor', .19, (3, 3), 'bone-1', 'clarinet+~violins',
  A='g4 a4 bb4 d5:3 | eb5:3 d5:3 | c5 d5 eb5 g5:3 | f#5:3 d5:3 | g5:3 f5 eb5 d5 | c5:3 eb5:3 | d5:2 c5:2 a4:2 | g4:6', a='Gm Eb Cm D Gm Cm D Gm',
  B='bb4:3 d5:3 | a4:3 c5:3 | g4:3 bb4:3 | a4:3 f#4:3 | eb5:3 g5:3 | d5:3 bb4:3 | c5:2 eb5:2 a4:2 | d5:6', b='Bb F Gm D Eb Gm Adim D',
  H='d5:6 | g4:6 | g4:6 | a4:6 | bb4:6 | g4:6 | f#4:6 | d5:6', i='Gm Eb Cm D',
  c1='kit anvil 0:.45 3:.35 5:.25 | anvil 0:.45 2:.3 3:.35 ; brake 4:.3 5:.35', c2='arp marimba 48-72 r1 | 0:0 1:2 2:1 3:3 4:2 5:1')
last('grove-fight-3', 'The Whole Wood Leans This Way', 'without any wind', 'climb', 'D dorian', .18, (2, 2, 3), 'low_rec-1', 'recorder+~violins',
  A='d5:2 e5:2 f5:3 | g5:2 e5:2 c5:3 | a4:2 c5:2 d5:3 | e5:7 | f5:2 e5:2 d5:3 | g5:2 d5:2 b4:3 | c5:2 d5:2 e5:3 | d5:7', a='Dm C Dm Am Dm G Am Dm',
  B='a4:2 d5:2 a5:3 | g5:2 e5:2 c5:3 | f5:2 d5:2 a4:3 | b4:4 d5:3 | c5:2 f5:2 a5:3 | g5:2 d5:2 b4:3 | e5:2 c5:2 a4:3 | c#5:4 e5:3', b='Dm C Dm G F G Am A',
  H='a4:7 | g4:7 | f4:7 | c5:7 | a4:7 | b4:7 | a4:7 | a4:7', i='Dm C G A',
  c1='kit slit 0:.45 2:.3 4:.4 ; slot 1:.25 3:.3 5:.3 6:.35', c2='arp kalimba 62-86 r3 | 0:0 1:1 2:2 3:3 4:2 5:4 6:1')
last('library-fight-3', 'Overdue by One Life', 'the stamp comes down harder every time', 'climb', 'F# minor', .175, (4, 4), 'clarinet', 'warm+~violins',
  A='c#5:2 d5 c#5 a4:2 f#4:2 | b4:2 c#5 d5 f#5:4 | e5:2 d5 c#5 b4:2 g#4:2 | a4:4 c#5:4 | d5:2 e5 f#5 d5:4 | c#5:2 b4 a4 f#4:4 | g#4:2 b4:2 c#5:2 f5:2 | f#5:8', a='F#m Bm E A D F#m C#7 F#m',
  B='a5:4 f#5:4 | g#5:4 e5:4 | f#5:4 d5:4 | c#5:4 f5:4 | f#5:4 a5:4 | e5:4 c#5:4 | d5:4 b4:4 | c#5:8', b='F#m E D C# F#m A Bm C#',
  H='a4:8 | f#4:8 | g#4:8 | e4:8 | a4:8 | a4:8 | g#4:8 | a4:8', i='F#m D Bm C#',
  c1='arp piano 38-62 r1 | 0:0 1:0 2:1 3:2 4:0 5:3 6:2 7:1', c2='kit block 0:.4 1:.2 2:.3 3:.2 4:.4 5:.2 6:.3 7:.3')
last('skyline-fight-3', 'Floor by Floor, All the Way Up', 'there are still ninety of them, and then there is the sky', 'climb', 'G minor', .172, (3, 3, 2), 'viola-1', 'trumpet-1+~violins',
  A='d5:3 g4:3 bb4:2 | c5:3 d5:3 eb5:2 | f5:3 eb5:3 c5:2 | d5:6 bb4:2 | eb5:3 bb4:3 g4:2 | c5:3 eb5:3 g5:2 | f#5:3 a4:3 c5:2 | d5:8', a='Gm Cm F Bb Eb Cm D7 Gm',
  B='g5:4 d5:4 | f5:4 c5:4 | eb5:4 g5:4 | d5:4 f#5:4 | g5:4 bb5:4 | a5:4 f5:4 | eb5:4 c5:4 | d5:8', b='Gm F Eb D Gm F Cm D',
  H='bb4:8 | g4:8 | a4:8 | bb4:8 | g4:8 | g4:8 | a4:8 | bb4:8', i='Gm Eb Cm D',
  c1='arp piano 36-60 r1 | 0:0 1:0 2:1 3:0 4:2 5:1 6:3 7:2', c2='kit rope 3:.5 6:.4 7:.35 | rope 2:.3 3:.5 5:.3 6:.45 7:.4')

last('desert-fight-3', 'Drums from Both Sides of the Dune', 'the camels have already decided to leave', 'ritual', 'E hijaz', .165, (3, 2, 3), 'oboe-1', 'fiddle+~violins', u=2,
  A='e5:3 f5:2 g#5:3 | a5:3 g5:2 f5:3 | f5:3 e5:2 d5:3 | e5:8 | a4:3 d5:2 f5:3 | e5:3 d5:2 c5:3 | f5:3 d5:2 a4:3 | e5:8', a='E F Dm E Dm Am Dm E',
  B='g#5:3 a5:2 b5:3 | a5:3 f5:2 c5:3 | f5:3 g5:2 a5:3 | g#5:5 e5:3 | c5:3 e5:2 a5:3 | f5:3 d5:2 a4:3 | b4:3 f5:2 d5:3 | e5:8', b='E F Dm E Am Dm G7 E',
  H='b4:8 | c5:8 | a4:8 | b4:8 | a4:8 | c5:8 | a4:8 | g#4:8', i='E F Dm E',
  c1='kit tumba 0:.6 5:.5 ; conga 2:.4 3:.5 7:.45 ; tamb 3:.3 5:.25 | tumba 0:.6 4:.45 ; quinto 2:.4 3:.5 6:.45 7:.5 ; tamb 3:.3 5:.25', c2='arp zither 52-76 r2 | 0:0 1:1 2:2 3:3 4:1 5:4 6:3 7:2')
last('shrine-fight-3', 'The Great Drum Has Been Uncovered', 'it takes four to carry and it is only struck for one reason', 'ritual', 'D minor', .19, (3, 3), 'low_rec-1', 'warm+~violins', u=2, hall=(3., .9),
  A='d5:3 f5:3 | g5:2 a5:4 | g5:3 f5:3 | d5:6 | c5:3 d5:3 | f5:2 g5:4 | a5:3 e5:3 | d5:6', a='Dm Dm Gm Dm F Bb A Dm',
  B='a5:6 | g5:3 a5:3 | f5:6 | d5:3 c5:3 | bb4:6 | d5:3 f5:3 | e5:3 g5:3 | a5:6', b='Dm C F Bb Gm Bb C A',
  H='a4:6 | a4:6 | bb4:6 | a4:6 | a4:6 | bb4:6 | c#5:6 | a4:6', i='Dm Bb C A',
  c1='kit gong 0:.25 ; block 2:.4 5:.45 | block 1:.3 2:.4 4:.3 5:.45', c2='arp shiver 60-79 r3 | 0:1 3:2 | 0:3')
last('colosseum-fight-3', 'Thirty Thousand Voices, One Word', 'and it is not anybody’s name', 'ritual', 'B phrygian', .17, (3, 3, 2), 'bone-1', 'trumpet-1+~violins', u=1,
  A='f#5:3 f#5:3 g5:2 | f#5:3 e5:3 d5:2 | e5:3 e5:3 f#5:2 | g5:6 e5:2 | f#5:3 f#5:3 b5:2 | a5:3 g5:3 e5:2 | d5:3 e5:3 g5:2 | f#5:8', a='Bm Bm Em C Bm Am G Bm',
  B='b4:3 d5:3 f#5:2 | c5:3 e5:3 g5:2 | b4:3 e5:3 g5:2 | f#5:8 | d5:3 f#5:3 b5:2 | c5:3 g5:3 e5:2 | a4:3 c5:3 e5:2 | d#5:4 f#5:4', b='Bm C Em Bm Bm C Am B',
  H='d5:8 | d5:8 | b4:8 | c5:8 | d5:8 | c5:8 | b4:8 | d5:8', i='Bm C Em F#',
  c1='kit clap 0:.5 3:.5 6:.55 | clap 0:.5 3:.5 5:.3 6:.55 7:.4', c2='kit rope 0:.5 1:.3 2:.35 3:.5 4:.3 5:.35 6:.55 7:.45')
last('galleon-fight-3', 'Every Fist on the Deck', 'the ship is going down, but not in silence', 'ritual', 'G dorian', .172, (4, 4), 'tenor', 'fiddle+~violins', u=2,
  A='g4:2 g4 a4 bb4:2 d5:2 | c5:2 c5 bb4 a4:2 f4:2 | g4:2 g4 a4 bb4:2 c5:2 | d5:8 | f5:2 f5 d5 c5:2 d5:2 | bb4:2 bb4 a4 g4:2 bb4:2 | a4:2 c5:2 f#4:2 a4:2 | g4:8', a='Gm F Gm Gm Bb Gm D7 Gm',
  B='d5:4 g5:4 | c5:4 f5:4 | bb4:4 eb5:4 | a4:4 d5:4 | g5:4 bb5:4 | f5:4 a5:4 | eb5:4 c5:4 | d5:8', b='Gm F Eb D Gm F Cm D',
  H='d5:8 | a4:8 | d5:8 | bb4:8 | bb4:8 | d5:8 | a4:8 | d5:8', i='Gm F Eb D',
  c1='kit cajon 0:.7 4:.6 7:.4 ; slap 2:.5 6:.55 ; clap 2:.35 6:.4', c2='arp pizz 36-55 r1 | 0:0 2:1 4:0 6:2 7:1')
last('winterhold-fight-3', 'Axes on Shields, Slowly Then Not', 'the whole hall is doing it, even the ones on the other side', 'ritual', 'E minor', .195, (3, 3), 'cello-1', 'fiddle+~violins', u=2,
  A='e5:3 b4:3 | g5:3 e5:3 | f#5:2 g5:2 a5:2 | b5:6 | a5:3 e5:3 | e5:3 c5:3 | d5:2 e5:2 f#5:2 | e5:6', a='Em Em D Bm Am C D Em',
  B='b4:3 g4:3 | c5:3 g4:3 | d5:3 a4:3 | e5:6 | g5:3 e5:3 | f#5:3 d5:3 | c5:2 e5:2 a5:2 | b5:3 d#5:3', b='G C D Em C D Am B',
  H='g4:6 | b4:6 | a4:6 | f#4:6 | c5:6 | g4:6 | a4:6 | g4:6', i='Em C D B',
  c1='kit anvil 0:.35 3:.4 ; brake 0:.3 3:.35 | anvil 0:.35 3:.4 5:.25 ; brake 0:.3 2:.25 3:.35', c2='arp cspic 40-52 r1 | 0:0 1:0 2:1 3:0 4:0 5:1')

last('bard-fight-3', 'Out the Window, over the Roofs', 'the lute goes first; the bill can wait', 'chase', 'D dorian', .165, (4, 4), 'tenor', 'fiddle+~violins', u=2,
  A='d5 e5 f5 g5 a5:2 f5:2 | g5 f5 e5 c5 g4:4 | a4 c5 d5 e5 f5:2 d5:2 | e5:4 a4:4 | d5 e5 f5 g5 a5:2 d5:2 | bb5 a5 g5 f5 d5:4 | e5 f5 g5 e5 c#5:2 a4:2 | d5:8', a='Dm C Dm Am Dm Gm A Dm',
  B='a5:2 a5 g5 f5:4 | g5:2 g5 f5 e5:4 | f5:2 f5 e5 d5:4 | c#5:2 e5:2 a5:4 | bb5:2 a5:2 g5:2 d5:2 | a5:2 g5:2 f5:2 c5:2 | g5:2 e5:2 bb4:2 g4:2 | a4:4 c#5:4', b='F C Dm A Gm F C7 A',
  H='a4:8 | g4:8 | a4:8 | c5:8 | a4:8 | bb4:8 | a4:8 | a4:8', i='Dm Bb Gm A',
  c1='hand lute | 0b 1s.4 2s.7 3s.4 4f 5s.4 6s.7 7s.5', c2='kit cajon 0:.6 4:.5 ; slap 2:.4 6:.45 7:.3 ; tamb 2:.2 6:.2')
last('icehall-fight-3', 'Cracks Run Faster than Feet', 'do not look down, do not look back, do not weigh anything', 'chase', 'C minor', .17, (3, 2, 3), 'viola-1', 'oboe+~violins', u=2, hall=(3., .9), air=3.,
  A='c5:3 eb5:2 g5:3 | ab5:3 g5:2 eb5:3 | f5:3 eb5:2 c5:3 | d5:5 g4:3 | bb4:3 eb5:2 bb5:3 | ab5:3 f5:2 db5:3 | g5:3 d5:2 b4:3 | c5:8', a='Cm Ab Fm G Eb Db G Cm',
  B='g5:3 c5:2 g5:3 | f5:3 bb4:2 f5:3 | eb5:3 ab4:2 eb5:3 | d5:3 b4:2 g4:3 | ab5:3 f5:2 c5:3 | bb5:3 g5:2 eb5:3 | ab5:3 f5:2 c5:3 | g5:8', b='Cm Bb Ab G Fm Eb Fm G',
  H='g4:8 | c5:8 | ab4:8 | b4:8 | g4:8 | ab4:8 | b4:8 | g4:8', i='Cm Ab Fm G',
  c1='arp glock 80-98 r2 | 0:0 1:1 2:2 3:3 4:1 5:4 6:2 7:0', c2='arp xylo 72-92 r1 | 0:0 1:1 2:0 3:2 4:1 5:3 6:2 7:1')
last('skytemple-fight-3', 'Down the Bell Rope, Hand over Hand', 'and every pull rings, so everybody knows exactly where', 'chase', 'B minor', .188, (3, 3), 'viola-1', 'warm+~violins', u=2, hall=(3., .9), air=3.,
  A='f#5 e5 d5 b4:3 | d5 e5 f#5 a5:3 | g5 f#5 e5 d5:3 | f#5:6 | b5 a5 f#5 d5:3 | e5 d5 c#5 a4:3 | b4 c#5 d5 e5:3 | f#5:3 a#4:3', a='Bm D G F# Bm A Em F#',
  B='b4:2 f#5:4 | a4:2 e5:4 | g4:2 d5:4 | f#4:2 c#5:4 | e5:2 g5:4 | d5:2 f#5:4 | c#5:2 e5:2 g5:2 | f#5:6', b='Bm A G F# Em D C#dim F#',
  H='d5:6 | a4:6 | b4:6 | c#5:6 | d5:6 | a4:6 | g4:6 | c#5:6', i='Bm G Em F#',
  c1='arp toll 71-85 r4 | 0:0 3:2 | 0:1', c2='arp concert 47-78 r3 | 0:0 1:1 2:2 3:3 4:4 5:5')
last('sunken-fight-3', 'The Current Pulls Both Ways', 'the columns go by faster and faster', 'chase', 'D minor', .178, (3, 4), 'bassoon-1', 'clarinet+~violins', u=1, hall=(3., .95),
  A='d5:3 a4:4 | f5:3 c5:4 | g5:3 d5:4 | c#5:7 | d5:3 f5:4 | bb5:3 f5:4 | g5:3 e5:4 | a5:7', a='Dm F Gm A Dm Bb C A',
  B='a5 g5 f5 d5:4 | g5 f5 e5 c5:4 | f5 e5 d5 bb4:4 | e5:3 c#5:4 | bb4 d5 f5 bb5:4 | a4 c5 f5 a5:4 | g4 bb4 d5 g5:4 | e5:7', b='Dm C Bb A Bb F Gm A',
  H='f4:7 | a4:7 | bb4:7 | e4:7 | a4:7 | bb4:7 | c5:7 | c#5:7', i='Dm Bb Gm A',
  c1='arp vibes 55-79 r3 | 0:0 1:1 2:2 3:3 4:4 5:2 6:1', c2='arp marimba 50-74 r1 | 0:0 1:2 2:1 3:3 4:2 5:4 6:3')
last('stardeck-fight-3', 'Between the Engines of the Big One', 'our ship fits; we measured; we measured roughly', 'chase', 'E minor', .168, (2, 3, 3), 'viola-1', 'trumpet-1+~violins', u=2, hall=(2.7, .85), air=3.,
  A='e5:2 g5:3 b5:3 | a5:2 f#5:3 d5:3 | c5:2 e5:3 g5:3 | f#5:5 b4:3 | e5:2 b5:3 g5:3 | a5:2 e5:3 c5:3 | f5:2 a5:3 c5:3 | b4:8', a='Em D C B Em Am F Em',
  B='b5:2 g5:3 e5:3 | bb5:2 g5:3 eb5:3 | a5:2 f#5:3 d5:3 | g5:5 d5:3 | c5:2 g5:3 e5:3 | b4:2 f#5:3 d5:3 | c5:2 e5:3 a5:3 | f#5:5 d#5:3', b='Em Eb D G C Bm Am B',
  H='g4:8 | a4:8 | g4:8 | f#4:8 | b4:8 | c5:8 | a4:8 | g4:8', i='Em C Am B',
  c1='arp glock 79-97 r2 | 0:0 1:1 2:3 3:2 5:4 6:3', c2='arp piano 40-64 r1 | 0:0 1:1 2:0 3:2 4:1 5:0 6:3 7:2')

last('lavahall-fight-3', 'The Mountain Stands Up', 'it has been sitting all this time', 'march', 'F phrygian', .235, (4, 4), 'bone-1', 'horn-1+~violins', u=2,
  A='f4:4 ab4:4 | f#4:6 bb4:2 | ab4:4 c5:4 | f4:8 | db5:4 ab4:4 | bb4:6 f#4:2 | eb5:4 bb4:4 | c5:8', a='Fm F# Fm Fm Db F# Ebm Fm',
  B='f5:8 | f#5:6 eb5:2 | f5:4 c5:4 | db5:8 | ab5:8 | f#5:4 bb4:4 | c5:4 e5:4 | f5:8', b='Fm Ebm Fm Db Fm F# C Fm',
  H='c5:8 | c#5:8 | c5:8 | ab4:8 | f4:8 | c#5:8 | f#4:8 | ab4:8', i='Fm F# Bbm C',
  c1='kit gong 0:.35 ; anvil 4:.3 | anvil 2:.25 4:.35 7:.3', c2='arp organ 48-72 r3 | 0:0 2:1 4:2 6:3')
last('blackspire-fight-3', 'All the Bells Are Ringing Inward', 'and the stairs have started going down in both directions', 'march', 'F# harm', .235, (4, 4), 'bassoon', 'trumpet-1+~violins', u=1, hall=(3.2, .85),
  A='f#4:4 a4:4 | d5:6 f#4:2 | b4:4 d5:4 | c#5:8 | f#5:4 c#5:4 | d5:6 b4:2 | a4:4 g#4:4 | f#4:8', a='F#m D Bm C# F#m Bm F#m/C# F#m',
  B='c#5:8 | d5:6 f#5:2 | e5:4 b4:4 | c#5:8 | a5:8 | g#5:6 e5:2 | f5:4 g#5:4 | c#5:8', b='F#m D E A F#m E C# C#',
  H='c#5:8 | a4:8 | f#4:8 | f4:8 | a4:8 | f#4:8 | c#5:8 | a4:8', i='F#m D Bm C#',
  c1='arp toll 72-85 r6 | 0:0 4:1 | 0:2', c2='arp pipes 54-78 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
last('hoard-fight-3', 'Each Footstep Rings Like Coin', 'she is not hurrying; she has never had to', 'march', 'D phrygian', .235, (3, 3, 2), 'bassoon-1', 'oboe+~violins', u=2, hall=(2.9, .85),
  A='d5:3 d5:3 eb5:2 | c5:3 e5:3 a4:2 | bb4:3 bb4:3 c5:2 | d5:8 | f5:3 f5:3 g5:2 | eb5:3 c5:3 g4:2 | a4:3 c5:3 eb5:2 | d5:8', a='Dm Am Bb D5 Bb Cm Adim D5',
  B='a5:6 g5:2 | f5:6 d5:2 | eb5:6 g5:2 | f5:8 | bb5:6 a5:2 | g5:6 eb5:2 | c5:3 eb5:3 a4:2 | d5:8', b='Dm Dm Eb Bb Gm Cm Adim D5',
  H='a4:8 | a4:8 | f4:8 | a4:8 | d5:8 | g4:8 | a4:8 | a4:8', i='Dm Eb Gm A',
  c1='kit glint 0:.5 3:.35 6:.4 ; gong 0:.25 | glint 0:.5 2:.3 3:.35 6:.4 7:.35', c2='arp harp 38-74 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3')
last('graveyard-fight-3', 'Everyone You Buried, in Step', 'some of them are even smiling, in the way that they do', 'march', 'B harm', .222, (3, 3, 3), 'cello', 'oboe+~violins', u=2, hall=(3., .85),
  A='b4:3 d5:3 f#5:3 | g5:6 d5:3 | e5:3 g5:3 e5:3 | f#5:9 | d5:3 b4:3 f#4:3 | e5:6 c5:3 | c#5:3 a#4:3 c#5:3 | b4:9', a='Bm G Em F# Bm C F# Bm',
  B='f#5:6 b5:3 | a5:6 d5:3 | g5:6 b4:3 | a#4:9 | b4:3 e5:3 g5:3 | d5:3 f#5:3 b5:3 | c#5:3 e5:3 a#4:3 | f#5:9', b='Bm D G F# Em Bm F#7 F#',
  H='f#4:9 | b4:9 | b4:9 | a#4:9 | f#4:9 | g4:9 | f#4:9 | f#4:9', i='Bm G Em F#',
  c1='kit clack 0:.5 3:.3 6:.4 ; block 1:.2 2:.25 4:.2 5:.25 7:.25 8:.3', c2='arp organ 47-71 r3 | 0:0 3:1 6:2')
last('sanctum-fight-3', 'The Seal Turns One Last Time', 'all nine rings of it, and every rune is reading aloud', 'march', 'E harm', .235, (3, 3, 2), 'viola', 'violins', u=1, hall=(3.1, .95), air=3.,
  A='e5:3 b4:3 g4:2 | c5:6 g4:2 | a4:3 c5:3 e5:2 | d#5:8 | g5:3 e5:3 b4:2 | a5:6 e5:2 | f5:3 c5:3 a4:2 | b4:8', a='Em C Am B Em Am F B',
  B='b5:6 g5:2 | g5:6 e5:2 | f#5:6 d5:2 | e5:8 | c5:3 e5:3 g5:2 | a5:3 e5:3 c5:2 | f#5:3 d#5:3 b4:2 | e5:8', b='Em C D Em C Am B Em',
  H='g4:8 | e5:8 | e4:8 | f#4:8 | b4:8 | c5:8 | a4:8 | f#4:8', i='Em C Am B',
  c1='arp vibes 55-81 r4 | 0:0 1:1 2:3 3:4 5:3 6:2', c2='arp glock 79-97 r4 | 0:0 1:1 2:2 3:3 4:2 5:4 6:3 7:1')

# the fourth and the fifth: every room gets two of the plans it does not have yet
last('desert-fight-4', 'The Mirage Has a Knife', 'and it was thirsty first', 'chase', 'G harm', .165, (3, 3, 2), 'oboe-1', 'fiddle+~violins', u=2,
  A='g5:3 d5:3 bb4:2 | a4:3 c5:3 eb5:2 | d5:3 f#5:3 a5:2 | g5:6 d5:2 | eb5:3 g5:3 bb5:2 | a5:3 g5:3 eb5:2 | d5:3 c5:3 a4:2 | g4:8', a='Gm Cm D Gm Eb Cm D Gm',
  B='bb5 a5 g5 f#5 g5:2 d5:2 | eb5 d5 c5 b4 c5:2 g4:2 | f#4 a4 c5 eb5 d5:4 | bb4:4 d5:4 | c5 eb5 g5 eb5 c5:4 | bb4 d5 g5 d5 bb4:4 | a4 c5 eb5 f#5 a5:2 c5:2 | d5:8', b='Gm Cm D7 Gm Cm Gm D7 D',
  H='bb4:8 | g4:8 | a4:8 | bb4:8 | g4:8 | c5:8 | f#4:8 | d5:8', i='Gm Eb Cm D',
  c1='kit tamb 0:.4 1:.2 3:.35 4:.2 6:.4 7:.25 ; tumba 0:.5 5:.4', c2='arp zither 52-76 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:4')
last('desert-fight-5', 'The Sphinx Gets Up', 'the riddle was only ever to keep us here until dark', 'march', 'C hijaz', .235, (3, 3, 2), 'cello', 'oboe+~violins', u=2, hall=(2.9, .85),
  A='c5:3 db5:3 e5:2 | f5:6 e5:2 | db5:3 c5:3 bb4:2 | c5:8 | g5:3 ab5:3 g5:2 | f5:6 db5:2 | e5:3 db5:3 bb4:2 | c5:8', a='C Db Bbm C C Db Edim C',
  B='g5:6 ab5:2 | f5:6 c5:2 | bb5:6 f5:2 | g5:8 | ab5:6 f5:2 | e5:6 c5:2 | db5:3 f5:3 bb4:2 | c5:8', b='C Fm Bbm C Db C Bbm C',
  H='e5:8 | f4:8 | f4:8 | g4:8 | e4:8 | ab4:8 | g4:8 | g4:8', i='C Db Bbm C',
  c1='kit gong 0:.35 ; tamb 3:.35 6:.3 | tamb 0:.2 3:.35 6:.3 7:.25', c2='arp concert 40-76 r4 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3')
last('shrine-fight-4', 'Rooftop to Rooftop, Lantern to Lantern', 'they go out one after another, always the one just behind', 'chase', 'E minor', .188, (3, 3), 'low_rec-1', 'warm+~violins', u=2, hall=(2.7, .85),
  A='e5 g5 a5 b5:3 | a5 g5 e5 d5:3 | e5 d5 b4 a4:3 | b4:6 | c5 d5 e5 g5:3 | a5 b5 a5 e5:3 | g5 e5 d5 b4:3 | e5:6', a='Em D Am Em C Am G Em',
  B='b5:3 a5 g5 e5 | a5:3 g5 e5 d5 | g5:3 e5 d5 b4 | d5:3 b4:3 | e5:3 d5 b4 a4 | g4:3 b4:3 | c5 e5 g5 a5:3 | b5:6', b='Em D Em G Am G Am B',
  H='g4:6 | a4:6 | c5:6 | b4:6 | g4:6 | a4:6 | b4:6 | g4:6', i='Em C D B',
  c1='arp pluck 60-83 r2 | 0:0 1:1 2:2 3:3 4:2 5:1'.replace('pluck', 'zither'), c2='kit block 0:.4 1:.2 2:.3 3:.4 4:.2 5:.3 ; gong 0:.2')
last('shrine-fight-5', 'The Stone Lions Leave Their Posts', 'left foot first, as tradition demands', 'march', 'G minor', .235, (4, 4), 'low_rec-1', 'warm+~violins', u=2, hall=(3., .9),
  A='g4:4 bb4:4 | d5:6 c5:2 | bb4:4 g4:4 | a4:8 | bb4:4 d5:4 | f5:6 d5:2 | c5:4 a4:4 | g4:8', a='Gm Gm Eb D Gm Bb F Gm',
  B='g5:8 | f5:6 d5:2 | eb5:4 c5:4 | d5:8 | bb5:8 | a5:6 f5:2 | g5:4 eb5:4 | d5:8', b='Gm Bb Cm Gm Gm F Cm D',
  H='bb4:8 | bb4:8 | g4:8 | f#4:8 | bb4:8 | bb4:8 | a4:8 | bb4:8', i='Gm Eb Cm D',
  c1='kit gong 0:.4 ; block 6:.35 7:.4 | block 2:.3 4:.35 6:.35', c2='arp shiver 60-79 r5 | 0:1 | 0:2 4:3')
last('colosseum-fight-4', 'Four Horses, One Wheel Left', 'nobody has told the horses', 'chase', 'F# minor', .165, (3, 3, 2), 'bone-1', 'trumpet-1+~violins', u=1,
  A='f#5:3 c#5:3 f#5:2 | g#5:3 e5:3 b4:2 | a4:3 d5:3 f#5:2 | c#5:8 | f#5:3 a5:3 g#5:2 | b5:3 f#5:3 d5:2 | g#5:3 f5:3 c#5:2 | f#5:8', a='F#m E D C# F#m Bm C# F#m',
  B='a5:3 a5:3 e5:2 | g#5:3 g#5:3 b4:2 | f#5:3 f#5:3 a4:2 | f5:3 g#5:3 c#5:2 | d5:3 f#5:3 b5:2 | c#5:3 f#5:3 a5:2 | b4:3 d5:3 g5:2 | g#5:8', b='A E F#m C# Bm F#m G C#',
  H='a4:8 | g#4:8 | f#4:8 | g#4:8 | a4:8 | b4:8 | g#4:8 | a4:8', i='F#m D Bm C#',
  c1='kit clack 0:.5 1:.25 2:.35 3:.5 4:.25 5:.35 6:.5 7:.35 ; rope 3:.35 6:.4', c2='arp kettle 38-54 r1 | 0:0 3:1 6:0 7:1')
last('colosseum-fight-5', 'The Emperor Has Stood Up', 'he never stands up', 'march', 'C minor', .24, (4, 4), 'bone-1', 'trumpet-1+~violins', u=2, hall=(2.8, .85),
  A='c5:4 c5:2 d5:2 | eb5:6 c5:2 | ab4:4 c5:4 | b4:8 | c5:4 eb5:2 f5:2 | g5:6 eb5:2 | f5:4 d5:4 | c5:8', a='Cm Cm Fm G Cm Eb G7 Cm',
  B='eb5:8 | f5:6 bb4:2 | g5:4 eb5:4 | c5:8 | ab5:8 | g5:6 c5:2 | f5:4 ab5:4 | g5:8', b='Cm Bb Eb Fm Ab Cm Fm G',
  H='g4:8 | g4:8 | f4:8 | g4:8 | g4:8 | bb4:8 | b4:8 | g4:8', i='Cm Ab Fm G',
  c1='kit rope 0:.5 2:.35 3:.3 4:.5 6:.35 7:.4 ; clap 4:.4', c2='stab blare:60-74 bray:48-60 | 0:1 2:.6 3:.6 4:.9 | 0:1 4:.8')
last('galleon-fight-4', 'Cut the Anchor, Mind the Leg', 'wind from behind, guns from behind, everything from behind', 'chase', 'E minor', .185, (3, 3), 'tenor', 'fiddle+~violins', u=2,
  A='e5 f#5 g5 a5 b5 g5 | a5 f#5 d5 f#5:3 | g5 e5 c5 e5:3 | d#5:3 b4:3 | e5 f#5 g5 a5 b5 e5 | c6 b5 a5 e5:3 | f#5 a5 f#5 d#5 b4 d#5 | e5:6', a='Em D C B Em Am B Em',
  B='g5:3 d5:3 | f#5:3 a4:3 | e5:3 g4:3 | b4 d5 g5:4 | c5 e5 a5:4 | b4 e5 g5:4 | a5 g5 f#5 e5 d#5 c#5 | b4:6', b='G D Em G Am Em B B',
  H='b4:6 | a4:6 | g4:6 | f#4:6 | b4:6 | a4:6 | b4:6 | g4:6', i='Em C Am B',
  c1='hand lute | 0b 1s.4 2s.7 3f 4s.4 5s.7', c2='kit drum 0:.6 2:.35 3:.5 5:.4 ; tamb 1:.2 2:.3 4:.2 5:.3')
last('galleon-fight-5', 'What the Fog Was Towing', 'it is bigger than we are, and all its lamps are green', 'march', 'D minor', .235, (3, 3, 2), 'cello-1', 'clarinet+~violins', u=2, hall=(3., .95),
  A='d5:3 a4:3 d5:2 | f5:6 e5:2 | d5:3 bb4:3 g4:2 | a4:8 | c5:3 a4:3 f4:2 | bb4:6 d5:2 | c#5:3 e5:3 g5:2 | f5:8', a='Dm Dm Gm Am F Bb A7 Dm',
  B='a5:6 f5:2 | g5:6 d5:2 | e5:6 c5:2 | f5:8 | d5:3 f5:3 bb5:2 | a5:6 f5:2 | g5:3 e5:3 c#5:2 | d5:8', b='Dm Gm C F Bb Dm A7 Dm',
  H='f4:8 | a4:8 | bb4:8 | c5:8 | a4:8 | f4:8 | g4:8 | a4:8', i='Dm Bb Gm A',
  c1='kit sea 0:.4 ; drum 0:.6 6:.4 | drum 0:.6 3:.35 6:.5'.replace('sea 0:.4 ; ', ''), c2='arp toll 72-85 r7 | 0:0 | 3:1')
last('winterhold-fight-4', 'Wolves on the Long Ice', 'they are not chasing us; they are chasing what is chasing us', 'chase', 'A dorian', .168, (3, 3, 2), 'cello-1', 'fiddle+~violins', u=2,
  A='a4:3 e5:3 c5:2 | d5:3 f#5:3 a5:2 | g5:3 e5:3 c5:2 | b4:6 e5:2 | a5:3 g5:3 e5:2 | f#5:3 d5:3 a4:2 | c5:3 b4:3 g4:2 | a4:8', a='Am D C Em Am D G Am',
  B='e5:3 a5:3 e5:2 | g5:3 b4:3 d5:2 | c5:3 e5:3 a5:2 | f#5:6 d5:2 | c5:3 g5:3 e5:2 | d5:3 b4:3 g5:2 | f5:3 a5:3 c5:2 | b4:4 g#4:4', b='Am G Am D C G F E',
  H='c5:8 | a4:8 | g4:8 | g4:8 | c5:8 | a4:8 | b4:8 | c5:8', i='Am F Dm E',
  c1='kit frame 0:.6 2:.3 3:.5 5:.3 6:.5 7:.35', c2='hand lyre | 0b 2s.5 3s 5s.5 6s 7s.5'.replace('lyre', 'lute'))
last('winterhold-fight-5', 'The King under the Glacier Opens His Hand', 'the ice has been holding it shut; the ice is tired', 'march', 'F minor', .24, (4, 4), 'viola-1', 'horn-1+~violins', u=2, hall=(3.1, .9),
  A='f4:4 c5:4 | db5:6 c5:2 | ab4:4 bb4:4 | c5:8 | f5:4 c5:4 | eb5:6 bb4:2 | db5:4 g4:4 | ab4:8', a='Fm Db Fm/Bbm C5 Fm Eb Bbm/C Fm',
  B='ab5:8 | g5:6 eb5:2 | f5:4 db5:4 | c5:8 | bb4:4 db5:4 | c5:4 f5:4 | g5:4 e5:4 | f5:8', b='Fm Eb Db Fm Bbm Fm C Fm',
  H='ab4:8 | f4:8 | f4:8 | g4:8 | ab4:8 | g4:8 | f4:8 | c5:8', i='Fm Db Bbm C',
  c1='kit anvil 0:.35 4:.45 ; gong 0:.3 | anvil 2:.2 4:.45', c2='arp bowed 64-84 r7 | 0:2 | 4:1')

last('manor-fight-4', 'The Suits of Armor Come Downstairs', 'one step at a time, forty of them, all left feet', 'march', 'E harm', .23, (3, 3, 2), 'bassoon-1', 'oboe+~violins', u=2, hall=(2.8, .85),
  A='e5:3 e5:3 g5:2 | f#5:3 d#5:3 b4:2 | c5:3 c5:3 e5:2 | b4:8 | a4:3 c5:3 e5:2 | g5:3 e5:3 b4:2 | f#5:3 a5:3 d#5:2 | e5:8', a='Em B C B Am Em B7 Em',
  B='b5:6 g5:2 | a5:6 e5:2 | g5:6 c5:2 | f#5:8 | e5:6 c5:2 | b4:3 e5:3 g5:2 | c5:3 a4:3 f#5:2 | d#5:8', b='Em Am C B Am Em F#dim B',
  H='g4:8 | f#4:8 | g4:8 | f#4:8 | c5:8 | b4:8 | b4:8 | g4:8', i='Em C Am B',
  c1='kit brake 0:.4 3:.35 6:.35 ; anvil 3:.25 | brake 0:.4 3:.35 6:.35 7:.3 ; anvil 6:.3', c2='arp harpsi 52-78 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
last('manor-fight-5', 'Séance for an Audience of One', 'knock once for yes, and do please stop knocking', 'ritual', 'C minor', .188, (3, 3), 'cello-1', 'fiddle+~violins', u=2,
  A='c5:3 g4:3 | ab4:3 c5:3 | f5:3 eb5:3 | d5:6 | eb5:3 c5:3 | ab5:3 f5:3 | d5:2 b4:2 g4:2 | c5:6', a='Cm Ab Fm G Cm Fm G Cm',
  B='g5:6 | f5:3 ab5:3 | g5:3 eb5:3 | d5:6 | c5:3 ab4:3 | bb4:3 eb5:3 | f#5:3 c5:3 | b4:6', b='Cm Fm Eb G Ab Eb Adim G',
  H='eb5:6 | ab4:6 | ab4:6 | g4:6 | g4:6 | c5:6 | g4:6 | eb5:6', i='Cm Ab Fm G',
  c1='kit block 0:.5 1:.35 2:.4 ; clack 3:.5 | block 0:.5 3:.45 4:.35 5:.4', c2='arp glock 80-97 r3 | 0:0 1:1 2:2 3:3 4:2 5:1')
last('foundry-fight-4', 'The Great Hammer Has Been Let Off Its Chain', 'it only knows one word', 'march', 'B phrygian', .235, (4, 4), 'bone-1', 'clarinet+~violins', u=2,
  A='b4:4 b4:4 | c5:6 b4:2 | g4:4 e5:4 | f#5:8 | d5:4 d5:4 | e5:6 c5:2 | g5:4 a4:4 | b4:8', a='Bm C Em Bm Bm C Am Bm',
  B='f#5:8 | g5:6 e5:2 | a5:4 e5:4 | b4:8 | d5:8 | c5:6 g5:2 | f#5:4 a#4:4 | b4:8', b='Bm C Am Bm G C F# Bm',
  H='f#4:8 | e4:8 | g4:8 | f#4:8 | f#4:8 | g4:8 | e4:8 | f#4:8', i='Bm C Em F#',
  c1='kit anvil 0:.7 4:.6 ; brake 2:.3 6:.35 | anvil 0:.7 4:.6 6:.4 ; brake 2:.3 7:.35', c2='arp marimba 47-71 r1 | 0:0 2:1 4:0 6:2')
last('foundry-fight-5', 'Shift Bell, and Nobody Goes Home', 'every hand on the floor is beating on something', 'ritual', 'D minor', .165, (3, 2, 3), 'bone-1', 'clarinet+~violins', u=2,
  A='d5:3 d5:2 f5:3 | e5:3 c5:2 a4:3 | bb4:3 d5:2 g5:3 | a5:5 f5:3 | d5:3 d5:2 a5:3 | g5:3 f5:2 d5:3 | e5:3 g5:2 c#5:3 | d5:8', a='Dm Am Gm Dm Dm Bb A7 Dm',
  B='f5:3 c5:2 a4:3 | g5:3 e5:2 c5:3 | f5:3 d5:2 bb4:3 | a4:8 | bb4:3 g4:2 d5:3 | c5:3 a4:2 f5:3 | e5:3 bb4:2 g5:3 | a5:8', b='F C Bb Dm Gm F Edim A',
  H='a4:8 | c5:8 | d5:8 | a4:8 | f4:8 | bb4:8 | a4:8 | a4:8', i='Dm Bb Gm A',
  c1='kit anvil 0:.5 3:.35 5:.45 ; brake 1:.2 2:.25 4:.25 6:.25 7:.3', c2='kit slit 0:.5 2:.3 3:.45 5:.4 ; slot 1:.3 4:.35 6:.35 7:.4')
last('grove-fight-4', 'The Oldest Tree Takes a Step', 'and then, after some thought, another', 'march', 'G minor', .24, (4, 4), 'low_rec-1', 'horn-1+~violins', u=2, hall=(3., .95),
  A='g4:6 a4:2 | bb4:4 d5:4 | c5:6 bb4:2 | g4:8 | eb5:6 d5:2 | c5:4 a4:4 | bb4:4 f#4:4 | g4:8', a='Gm Gm Cm Eb Eb F Gm/D Gm',
  B='d5:4 g5:4 | f5:6 c5:2 | eb5:4 g5:4 | d5:8 | g5:4 bb5:4 | a5:6 f5:2 | d5:4 c5:4 | d5:8', b='Gm F Cm Gm Eb F Gm/D D',
  H='d5:8 | g4:8 | g4:8 | bb4:8 | g4:8 | f4:8 | d4:8 | d5:8', i='Gm Eb Cm D',
  c1='kit slit 0:.6 4:.5 7:.35 ; slot 2:.35 6:.35', c2='arp mbira 47-69 r3 | 0:0 2:1 3:2 5:3 6:1')
last('grove-fight-5', 'Circle of Antlers, Closing', 'they stamp, and the mushrooms ring', 'ritual', 'E dorian', .188, (3, 3), 'low_rec-1', 'recorder+~violins', u=2,
  A='e5:3 g5:3 | f#5:2 e5:4 | d5:3 b4:3 | e5:6 | a5:3 g5:3 | f#5:2 a5:2 c#5:2 | b4:3 d5:3 | e5:6', a='Em Em G Em Am A G Em',
  B='b4:6 | c#5:3 e5:3 | d5:6 | b4:3 g4:3 | e5:6 | f#5:3 a5:3 | g5:3 b4:3 | a4:3 d#5:3', b='Em A G Em Em D G B',
  H='g4:6 | b4:6 | b4:6 | b4:6 | c5:6 | a4:6 | g4:6 | g4:6', i='Em A G B',
  c1='kit frame 0:.7 2:.35 3:.55 5:.4 ; shack 1:.2 4:.25', c2='arp kalimba 62-86 r3 | 0:0 1:2 2:1 3:3 4:4 5:2')
last('library-fight-4', 'The Bookcases Have Closed Ranks', 'A to M on the left, N to Z on the right, and both advancing', 'march', 'D harm', .23, (4, 4), 'clarinet-1', 'warm+~violins', u=2, hall=(2.8, .85),
  A='d5:4 f5:4 | e5:6 c#5:2 | d5:4 bb4:4 | a4:8 | g4:4 bb4:4 | d5:6 a4:2 | c#5:4 e5:4 | d5:8', a='Dm A Bb Dm Gm Dm A Dm',
  B='a5:8 | bb5:6 g5:2 | f5:4 d5:4 | e5:8 | f5:8 | d5:6 bb4:2 | g5:4 c#5:4 | a4:8', b='Dm Gm Bb A Dm Gm A7 A',
  H='a4:8 | a4:8 | f4:8 | f4:8 | d5:8 | f4:8 | g4:8 | f4:8', i='Dm Bb Gm A',
  c1='kit clack 0:.55 4:.5 ; block 2:.3 6:.3 7:.25 | clack 0:.55 3:.3 4:.5 ; block 6:.35', c2='arp piano 38-62 r3 | 0:0 2:1 3:2 4:3 6:2 7:1')
last('library-fight-5', 'Read Aloud What Must Not Be Read Aloud', 'every book in the building has joined in, some of them in tune', 'ritual', 'G harm', .165, (3, 3, 2), 'bassoon-1', 'warm+~violins', u=2,
  A='g4:3 a4:3 bb4:2 | c5:3 bb4:3 g4:2 | eb5:3 d5:3 c5:2 | d5:8 | g5:3 f#5:3 d5:2 | eb5:3 c5:3 g4:2 | a4:3 c5:3 f#5:2 | g5:8', a='Gm Cm Cm Gm D Cm D7 Gm',
  B='d5:3 bb4:3 g4:2 | eb5:3 bb4:3 g4:2 | c5:3 eb5:3 g5:2 | f#5:8 | bb5:3 g5:3 d5:2 | ab5:3 eb5:3 c5:2 | f#5:3 a5:3 c5:2 | d5:8', b='Gm Eb Cm D Gm Ab D7 D',
  H='d5:8 | eb5:8 | g4:8 | bb4:8 | a4:8 | g4:8 | a4:8 | bb4:8', i='Gm Ab Cm D',
  c1='kit block 0:.5 2:.25 3:.45 5:.25 6:.45 ; frame 0:.6', c2='arp organ 48-72 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2')
last('skyline-fight-4', 'Something Tall Is Walking down Fifth', 'the traffic lights are still trying their best', 'march', 'B minor', .24, (4, 4), 'viola-1', 'trumpet-1+~violins', u=2, hall=(2.9, .85),
  A='b4:4 f#5:4 | g5:6 f#5:2 | e5:4 b4:4 | c#5:8 | d5:4 f#5:4 | a5:6 f#5:2 | g5:4 e5:4 | f#5:8', a='Bm G Em F# Bm D Em Bm',
  B='b5:8 | a5:6 e5:2 | g5:4 d5:4 | f#5:8 | e5:4 g5:4 | d5:4 f#5:4 | c#5:4 e5:4 | a#4:8', b='Bm A G Bm Em Bm F#7 F#',
  H='f#4:8 | b4:8 | g4:8 | a#4:8 | f#4:8 | a4:8 | b4:8 | d5:8', i='Bm G Em F#',
  c1='kit rope 4:.6 7:.35 ; brake 2:.25 6:.25 | rope 3:.3 4:.6 ; brake 2:.25 6:.25', c2='arp piano 35-59 r3 | 0:0 3:1 4:0 6:2 7:1')
last('skyline-fight-5', 'The Whole Block Is at the Windows', 'and every one of them has a pot and a spoon', 'ritual', 'F minor', .168, (3, 3, 2), 'viola-1', 'trumpet-1+~violins', u=1,
  A='f5:3 f5:3 ab5:2 | g5:3 eb5:3 bb4:2 | f5:3 db5:3 ab4:2 | c5:8 | f5:3 f5:3 c5:2 | db5:3 bb4:3 f5:2 | e5:3 g5:3 c5:2 | f5:8', a='Fm Eb Db C Fm Bbm C Fm',
  B='ab4:3 c5:3 f5:2 | bb4:3 eb5:3 g5:2 | ab5:3 eb5:3 c5:2 | f5:3 db5:3 ab4:2 | bb4:3 db5:3 f5:2 | c5:3 f5:3 ab5:2 | g5:3 bb5:3 e5:2 | g5:8', b='Fm Eb Ab Db Bbm Fm C7 C',
  H='c5:8 | bb4:8 | ab4:8 | g4:8 | ab4:8 | db5:8 | c5:8 | ab4:8', i='Fm Db Bbm C',
  c1='kit brake 0:.35 1:.25 3:.4 4:.25 6:.45 ; clap 3:.35 6:.4', c2='kit conga 0:.5 2:.35 3:.5 5:.35 6:.5 7:.45 ; tumba 1:.4 4:.45 ; slap 3:.45 6:.5')

last('bard-fight-4', 'Fists on the Table, All of Them', 'the plates have started to dance on their own', 'ritual', 'G minor', .168, (4, 4), 'bow', 'fiddle+~violins', u=2,
  A='g5:2 g5 f5 d5:2 bb4:2 | c5:2 c5 d5 eb5:2 g5:2 | f5:2 f5 eb5 c5:2 a4:2 | bb4:4 d5:4 | g5:2 g5 a5 bb5:2 g5:2 | g5:2 eb5 d5 c5:2 g4:2 | a4:2 c5 d5 f#5:2 a4:2 | g4:8', a='Gm Cm F Bb Gm Cm D7 Gm',
  B='bb4:2 d5:2 f5:4 | a4:2 c5:2 f5:4 | g4:2 bb4:2 eb5:4 | f#4:2 a4:2 d5:4 | bb4:2 d5:2 g5:4 | c5:2 eb5:2 g5:4 | a5:2 g5:2 eb5:2 c5:2 | d5:8', b='Bb F Eb D Gm Cm Adim D',
  H='bb4:8 | g4:8 | c5:8 | f4:8 | bb4:8 | g4:8 | f#4:8 | d5:8', i='Gm Eb Cm D',
  c1='kit clap 2:.5 6:.55 ; cajon 0:.6 3:.35 4:.55 ; slap 7:.35', c2='hand lute | 0b 2s 3s.5 4f 6s 7s.5')
last('bard-fight-5', 'One More Verse and the Roof Comes Off', 'he goes up a step each time; the roof is counting too', 'climb', 'B minor', .162, (4, 4), 'tenor', 'fiddle+~violins', u=2,
  A='b4:2 d5 c#5 b4:2 f#4:2 | g4:2 b4 d5 g5:4 | f#5:2 e5 d5 c#5:2 e5:2 | d5:4 f#5:4 | b4:2 d5 c#5 b4:2 d5:2 | e5:2 g5 f#5 e5:2 b4:2 | a#4:2 c#5 e5 f#5:4 | b4:8', a='Bm G A D Bm Em F# Bm',
  B='f#5:2 a5 f#5 d5:4 | e5:2 a5 e5 c#5:4 | d5:2 g5 d5 b4:4 | c#5:2 f#5 c#5 a#4:4 | b4:2 e5 g5 e5:4 | a4:2 d5 f#5 d5:4 | c#5:2 e5:2 g5:2 e5:2 | f#5:8', b='D A G F# Em D C#dim F#',
  H='f#4:8 | b4:8 | a4:8 | a4:8 | f#4:8 | g4:8 | c#5:8 | f#4:8', i='Bm G Em F#',
  c1='hand lute | 0b 1s.4 2s.7 3s.4 4b 5s.4 6s.7 7s.5', c2='kit cajon 0:.6 3:.4 4:.55 ; slap 2:.4 6:.45 ; tamb 1:.15 3:.15 5:.15 7:.2')
last('icehall-fight-4', 'The Frozen Court Begins to Clap', 'very slowly, with hands that have not moved since the crown was new', 'ritual', 'E minor', .192, (3, 3), 'viola-1', 'oboe+~violins', u=2, hall=(3.1, .9), air=3.,
  A='b4:3 e5:3 | d5:3 g5:3 | f#5:3 e5:3 | b4:6 | c5:3 e5:3 | g5:3 a5:3 | f#5:3 d#5:3 | e5:6', a='Em G Em Em C Am B Em',
  B='g5:6 | f#5:3 a5:3 | e5:6 | g5:3 d5:3 | c5:6 | e5:3 a5:3 | a#5:3 e5:3 | b4:3 d#5:3', b='Em D Am G C Am F# B',
  H='g4:6 | b4:6 | b4:6 | g4:6 | g4:6 | c5:6 | a4:6 | g4:6', i='Em C Am B',
  c1='kit clap 0:.45 3:.45 ; glint 0:.4 | clap 0:.45 3:.45 5:.3 ; glint 3:.35', c2='arp glock 80-97 r3 | 0:0 1:2 2:1 3:3 4:2 5:4')
last('icehall-fight-5', 'The Icicles Fall in Order of Size', 'smallest first', 'climb', 'G minor', .17, (3, 3, 2), 'clarinet-1', 'oboe+~violins', u=2, hall=(2.9, .9), air=3.,
  A='g5:3 d5:3 eb5:2 | c5:3 g4:3 c5:2 | bb4:3 d5:3 f5:2 | d5:8 | g5:3 d5:3 bb4:2 | ab4:3 c5:3 eb5:2 | f#5:3 eb5:3 a4:2 | g4:8', a='Gm Cm Bb D5 Gm Ab D7 Gm',
  B='d5:3 g5:3 bb4:2 | c5:3 f5:3 a4:2 | bb4:3 eb5:3 g4:2 | a4:8 | eb5:3 g5:3 c5:2 | d5:3 g5:3 bb4:2 | c5:3 eb5:3 a4:2 | d5:8', b='Gm F Eb D Cm Gm Adim D',
  H='bb4:8 | g4:8 | f4:8 | a4:8 | d5:8 | ab4:8 | a4:8 | d5:8', i='Gm Ab Cm D',
  c1='arp glock 80-98 r2 | 0:4 1:3 2:2 3:3 4:2 5:1 6:2 7:0', c2='arp xylo 72-92 r1 | 0:0 1:1 2:2 3:0 4:1 5:2 6:3 7:2')
last('skytemple-fight-4', 'All Hundred Monks, One Breath', 'the mountain breathes in as well', 'ritual', 'A minor', .17, (3, 3, 2), 'viola-1', 'warm+~violins', u=2, hall=(3.2, .95), air=3.,
  A='a4:3 e5:3 e5:2 | d5:3 c5:3 a4:2 | g4:3 b4:3 d5:2 | e5:8 | a5:3 g5:3 e5:2 | f5:3 e5:3 c5:2 | d5:3 b4:3 g#4:2 | a4:8', a='Am Am G Em Am F E7 Am',
  B='c5:3 e5:3 g5:2 | d5:3 g5:3 b4:2 | c5:3 f5:3 a5:2 | e5:8 | a5:3 e5:3 c5:2 | f5:3 d5:3 a4:2 | b4:3 e5:3 g#5:2 | b4:8', b='C G F Am Am Dm E E',
  H='c5:8 | e5:8 | b4:8 | g4:8 | c5:8 | a4:8 | b4:8 | c5:8', i='Am F Dm E',
  c1='kit gong 0:.35 ; block 3:.3 6:.35 | block 0:.35 3:.3 6:.35 7:.25', c2='arp toll 71-84 r5 | 0:0 3:1 | 0:2')
last('skytemple-fight-5', 'Ten Thousand Steps, and Then the Sword', 'he has been counting them out loud', 'climb', 'D minor', .188, (3, 3), 'cello-1', 'warm+~violins', u=2, hall=(3., .9), air=3.,
  A='d5 e5 f5 a5:3 | g5 f5 d5 c5:3 | bb4 c5 d5 f5:3 | e5:6 | d5 e5 f5 a4:3 | bb4 d5 g5 d5:3 | c#5 e5 g5 e5:3 | d5:6', a='Dm C Bb Am Dm Gm A7 Dm',
  B='a5:3 f5:3 | g5:3 e5:3 | f5:3 d5:3 | e5:3 c5:3 | d5:3 bb4:3 | f5:3 c5:3 | e5:3 g5:3 | a5:6', b='Dm C Bb Am Gm F C A',
  H='f4:6 | g4:6 | f4:6 | c5:6 | f4:6 | bb4:6 | a4:6 | a4:6', i='Dm Bb Gm A',
  c1='arp concert 45-78 r3 | 0:0 1:1 2:2 3:3 4:2 5:1', c2='arp toll 72-85 r5 | 0:0 | 3:1')
last('sunken-fight-4', 'The Drowned Bells Are Ringing Themselves', 'and the choir has not needed air for some centuries', 'ritual', 'G minor', .19, (3, 3), 'bassoon-1', 'clarinet+~violins', u=2, hall=(3.3, 1.),
  A='g4:3 bb4:3 | d5:2 c5:4 | eb5:3 c5:3 | d5:6 | f5:3 d5:3 | eb5:2 g5:4 | f#5:3 a4:3 | g4:6', a='Gm F Cm Gm Bb Eb D Gm',
  B='g5:6 | a5:3 f5:3 | eb5:6 | d5:3 f#5:3 | bb5:6 | a5:3 c5:3 | g5:3 eb5:3 | d5:6', b='Gm F Eb D Gm F Cm D',
  H='d5:6 | a4:6 | g4:6 | bb4:6 | bb4:6 | bb4:6 | a4:6 | bb4:6', i='Gm Eb Cm D',
  c1='arp toll 71-84 r5 | 0:0 3:2 | 0:1', c2='arp vibes 55-79 r4 | 0:0 1:1 2:2 3:3 4:4 5:3')
last('sunken-fight-5', 'The Water Is up to the Second Balcony', 'now the third', 'climb', 'C minor', .172, (3, 3, 2), 'cello-1', 'clarinet+~violins', u=2, hall=(3., .95),
  A='c5:3 d5:3 eb5:2 | f5:3 eb5:3 c5:2 | bb4:3 c5:3 d5:2 | eb5:8 | g5:3 f5:3 eb5:2 | c5:3 ab4:3 f5:2 | d5:3 b4:3 g4:2 | c5:8', a='Cm Fm Bb Eb Eb Fm G Cm',
  B='g5:3 eb5:3 c5:2 | f5:3 d5:3 bb4:2 | eb5:3 c5:3 ab4:2 | d5:3 b4:3 g4:2 | c5:3 eb5:3 g5:2 | c5:3 f5:3 ab5:2 | b4:3 d5:3 f5:2 | g5:8', b='Cm Bb Ab G Cm Fm G7 G',
  H='g4:8 | ab4:8 | f4:8 | g4:8 | bb4:8 | ab4:8 | f4:8 | eb5:8', i='Cm Ab Fm G',
  c1='arp concert 41-78 r3 | 0:0 1:1 2:2 3:3 4:4 5:5 6:4 7:3', c2='arp marimba 48-72 r1 | 0:0 1:1 2:2 3:1 4:2 5:3 6:2 7:1')
last('stardeck-fight-4', 'Every Station Answers at Once', 'red light in the corridors, and boots on every deck', 'ritual', 'A minor', .165, (3, 2, 3), 'viola-1', 'trumpet-1+~violins', u=2, hall=(2.7, .85), air=3.,
  A='a4:3 b4:2 c5:3 | e5:3 d5:2 b4:3 | c5:3 e5:2 a5:3 | g#5:5 e5:3 | f5:3 e5:2 c5:3 | d5:3 f5:2 a5:3 | g5:3 e5:2 b4:3 | e5:8', a='Am G Am E F Dm Em Am',
  B='e5:3 c5:2 a4:3 | d5:3 b4:2 g4:3 | bb4:3 d5:2 f5:3 | e5:8 | a5:3 f5:2 c5:3 | g5:3 e5:2 c5:3 | f#5:3 d#5:2 b4:3 | g#4:3 b4:2 e5:3', b='Am G Bb E F C B E',
  H='e5:8 | g4:8 | e4:8 | b4:8 | a4:8 | a4:8 | g4:8 | c5:8', i='Am F Bb E',
  c1='kit clack 0:.5 3:.45 5:.5 ; brake 2:.25 7:.3', c2='arp glock 79-97 r2 | 0:0 1:3 2:1 3:2 4:4 5:3 6:1 7:2')
last('stardeck-fight-5', 'Fall In toward the Sun', 'they will not follow us; they are following us', 'climb', 'F minor', .175, (3, 3, 2), 'cello-1', 'trumpet-1+~violins', u=2, hall=(2.8, .9), air=3.,
  A='f4:3 c5:3 ab4:2 | db5:3 f5:3 c5:2 | eb5:3 bb4:3 g4:2 | c5:8 | f5:3 c5:3 ab4:2 | bb4:3 db5:3 f5:2 | e5:3 g5:3 bb4:2 | f5:8', a='Fm Db Eb Ab Fm Bbm C7 Fm',
  B='ab5:3 f5:3 c5:2 | g5:3 eb5:3 bb4:2 | f5:3 db5:3 ab4:2 | e5:3 c5:3 g4:2 | db5:3 f5:3 bb4:2 | c5:3 f5:3 ab5:2 | g5:3 d5:3 b4:2 | c5:8', b='Fm Eb Db C Bbm Fm G C',
  H='ab4:8 | f4:8 | g4:8 | eb5:8 | ab4:8 | f4:8 | g4:8 | ab4:8', i='Fm Db Bbm C',
  c1='arp bowed 65-85 r5 | 0:2 | 3:1', c2='arp piano 36-60 r1 | 0:0 1:1 2:2 3:0 4:1 5:2 6:3 7:2')

last('lavahall-fight-4', 'The Bridge Is Shorter Every Time You Look', 'and the lava is higher, and louder, and closer', 'climb', 'A phrygian', .172, (3, 3, 2), 'bone-1', 'clarinet+~violins', u=2,
  A='a4:3 bb4:3 a4:2 | c5:3 d5:3 e5:2 | f5:3 e5:3 d5:2 | e5:8 | a5:3 g5:3 e5:2 | f5:3 d5:3 bb4:2 | g4:3 bb4:3 d5:2 | a4:8', a='Am C Dm Am Am Bb Gm Am',
  B='e5:3 a5:3 e5:2 | f5:3 bb4:3 d5:2 | e5:3 c5:3 g5:2 | d5:8 | c5:3 f5:3 a5:2 | bb4:3 g5:3 d5:2 | c5:3 e5:3 g5:2 | e5:8', b='Am Bb C Dm F Gm C E',
  H='e5:8 | g4:8 | a4:8 | c5:8 | c5:8 | bb4:8 | bb4:8 | c5:8', i='Am Bb Dm E',
  c1='kit anvil 0:.45 3:.4 6:.35 ; gong 0:.2', c2='arp organ 45-69 r2 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2')
last('lavahall-fight-5', 'Outrun the Fire, Said the Fire', 'it laughs like a chimney', 'chase', 'E phrygian', .17, (4, 4), 'bone-1', 'clarinet+~violins', u=2,
  A='e5 f5 e5 d5 e5:2 b4:2 | f5 g5 f5 e5 c5:4 | d5 e5 f5 g5 a5:2 f5:2 | e5:8 | g5 a5 b5 g5 e5:4 | a5 g5 f5 e5 c5:4 | d5 c5 b4 d5 f5:2 d5:2 | e5:8', a='Em F Dm Em Em Am G Em',
  B='b4:4 e5:4 | c5:4 f5:4 | d5:4 g5:4 | e5:4 b5:4 | a5:4 f5:4 | g5:4 c5:4 | f5:4 d5:4 | b4:8', b='Em F G Em F C Dm E5',
  H='g4:8 | a4:8 | a4:8 | g4:8 | b4:8 | c5:8 | b4:8 | g4:8', i='Em F Dm E5',
  c1='kit anvil 0:.4 4:.35 ; tamb 2:.3 6:.35', c2='arp harpsi 52-77 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2')
last('blackspire-fight-4', 'No Stairs, So We Climb the Organ', 'the pipes are hot and somebody is still playing', 'climb', 'G harm', .17, (4, 4), 'cello-1', 'oboe+~violins', u=2, hall=(3.1, .85),
  A='g4:4 d5:4 | eb5:2 d5:2 c5:2 bb4:2 | c5:4 g5:4 | f#5:8 | g5:4 d5:4 | eb5:2 g5:2 c5:4 | a4:2 c5:2 d5:2 f#5:2 | g5:8', a='Gm Eb Cm D Gm Cm D7 Gm',
  B='bb4:4 g5:4 | a4:4 f5:4 | g4:4 eb5:4 | f#4:4 d5:4 | g5:2 eb5:2 c5:4 | d5:2 bb4:2 g4:4 | eb5:2 c5:2 a4:4 | d5:8', b='Gm F Eb D Cm Gm Adim D',
  H='bb4:8 | g4:8 | eb5:8 | a4:8 | bb4:8 | g4:8 | f#4:8 | d5:8', i='Gm Eb Cm D',
  c1='arp pipes 55-79 r1 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', c2='arp toll 71-84 r6 | 0:0 | 4:1')
last('blackspire-fight-5', 'The Bats Know a Faster Way Down', 'it involves not being afraid of the ground', 'chase', 'D harm', .188, (3, 3), 'bassoon-1', 'oboe+~violins', u=2, hall=(2.8, .85),
  A='d5 a4 d5 f5 e5 d5 | c#5 a4 c#5 e5:3 | d5 bb4 d5 g5 f5 d5 | e5:3 a5:3 | f5 d5 f5 a5 g5 f5 | g5 d5 g5 bb5:3 | a5 g5 e5 c#5 e5 g5 | f5:6', a='Dm A Gm A Dm Gm A7 Dm',
  B='a5:3 f5:3 | g5:3 e5:3 | f5:3 bb4:3 | c#5:3 e5:3 | d5 f5 a5 f5 d5 a4 | bb4 d5 g5 d5 bb4 g4 | e5 g5 bb5 g5 e5 bb4 | a4:3 c#5:3', b='Dm C Bb A Dm Gm Edim A',
  H='f4:6 | a4:6 | bb4:6 | c#5:6 | a4:6 | bb4:6 | a4:6 | a4:6', i='Dm Bb Gm A',
  c1='arp harpsi 54-80 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', c2='arp pipes 56-80 r1 | 0:0 1:1 2:2 3:3 4:4 5:2')
last('hoard-fight-4', 'Up the Mountain of Other People’s Money', 'for every two steps up, one slides back, jingling', 'climb', 'C harm', .185, (3, 3), 'bassoon-1', 'oboe+~violins', u=2, hall=(2.8, .85),
  A='c5:2 eb5 g5:3 | ab5:2 g5 eb5:3 | d5:2 f5 ab5:3 | g5:6 | eb5:2 d5 c5:3 | f5:2 eb5 c5:3 | b4:2 d5 f5:3 | eb5:6', a='Cm Ab Fm G Cm Fm G7 Cm',
  B='g5:3 c5:3 | f5:3 bb4:3 | eb5:3 ab4:3 | d5:3 g4:3 | c5:2 eb5 ab5:3 | bb4:2 eb5 g5:3 | f#5:2 eb5 c5:3 | b4:6', b='Cm Bb Ab G Ab Eb Adim G',
  H='g4:6 | c5:6 | ab4:6 | b4:6 | g4:6 | ab4:6 | g4:6 | g4:6', i='Cm Ab Fm G',
  c1='kit glint 0:.5 1:.25 2:.3 3:.5 4:.25 5:.35', c2='arp harp 41-77 r3 | 0:0 1:1 2:2 3:3 4:4 5:5')
last('hoard-fight-5', 'She Lets You Reach the Tunnel First', 'it is more fun for her that way', 'chase', 'F# phrygian', .168, (3, 3, 2), 'bassoon-1', 'oboe+~violins', u=1, hall=(2.8, .85),
  A='f#5:3 g5:3 f#5:2 | e5:3 d5:3 b4:2 | c#5:3 e5:3 g5:2 | f#5:8 | b5:3 a5:3 f#5:2 | g5:3 d5:3 b4:2 | e5:3 g5:3 b4:2 | c#5:8', a='F#m Bm Em F#m Bm G Em F#m',
  B='c#5:3 f#5:3 a5:2 | d5:3 g5:3 b5:2 | c#5:3 e5:3 a5:2 | b4:3 d5:3 f#5:2 | e5:3 b4:3 g5:2 | d5:3 a4:3 f#5:2 | b4:3 g4:3 e5:2 | c#5:8', b='F#m G A Bm Em D Em F#5',
  H='a4:8 | f#4:8 | g4:8 | a4:8 | f#4:8 | b4:8 | g4:8 | a4:8', i='F#m G Bm F#',
  c1='kit glint 0:.4 3:.3 6:.35 ; tamb 1:.2 4:.2 7:.25', c2='arp concert 42-78 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1')
last('graveyard-fight-4', 'Hands on Every Rung', 'and only two of them are ours', 'climb', 'E harm', .185, (3, 3), 'cello-1', 'oboe+~violins', u=2,
  A='e5 d#5 e5 g5:3 | f#5 e5 d#5 b4:3 | c5 b4 c5 e5:3 | d#5:6 | e5 g5 e5 b4:3 | a4 c5 e5 a5:3 | f#5 d#5 b4 a4:3 | g4:6', a='Em B C B Em Am B7 Em',
  B='g5:3 e5:3 | a5:3 e5:3 | f#5:3 d5:3 | g5:3 d5:3 | c5 e5 g5:4 | b4 e5 g5:4 | c5 e5 a5:4 | f#5:6', b='Em Am D G C Em Am B',
  H='g4:6 | f#4:6 | g4:6 | f#4:6 | g4:6 | c5:6 | b4:6 | b4:6', i='Em C Am B',
  c1='arp xylo 71-91 r1 | 0:0 1:1 2:2 3:3 4:2 5:1', c2='kit clack 0:.5 2:.3 3:.45 5:.35 ; block 1:.25 4:.25')
last('graveyard-fight-5', 'The Gate Was Open When We Came In', 'the hearse is faster than it looks, and it looks very fast', 'chase', 'A harm', .165, (3, 3, 2), 'clarinet-1', 'fiddle+~violins', u=2,
  A='a5:3 e5:3 c5:2 | b4:3 d5:3 g#5:2 | a5:3 e5:3 a4:2 | g#4:8 | c5:3 f5:3 a5:2 | d5:3 f5:3 a5:2 | g#5:3 e5:3 b4:2 | a4:8', a='Am E7 Am E F Dm E Am',
  B='c5:3 e5:3 a5:2 | b4:3 d5:3 g5:2 | a4:3 c5:3 f5:2 | g#4:3 b4:3 e5:2 | a5:3 f5:3 d5:2 | g5:3 e5:3 c5:2 | f5:3 d5:3 b4:2 | e5:8', b='Am G F E Dm C Bdim E',
  H='c5:8 | b4:8 | c5:8 | b4:8 | a4:8 | a4:8 | b4:8 | c5:8', i='Am F Dm E',
  c1='arp organ 50-74 r1 | 0:0 1:1 2:2 3:3 4:2 5:1 6:3 7:2', c2='kit sleigh 0:.3 1:.15 2:.2 3:.3 4:.15 5:.2 6:.3 7:.2 ; clack 0:.4 3:.35 6:.4')
last('sanctum-fight-4', 'Nine Candles Lit, Then Ten, Then Eleven', 'nobody can remember what happens at twelve', 'climb', 'D dorian', .172, (3, 3, 2), 'viola-1', 'warm+~violins', u=2, hall=(3., .95), air=3.,
  A='d5:3 a4:3 f5:2 | e5:3 c5:3 g4:2 | a4:3 d5:3 f5:2 | g5:8 | a5:3 f5:3 d5:2 | b4:3 d5:3 g5:2 | e5:3 c#5:3 a4:2 | d5:8', a='Dm C Dm G Dm G A Dm',
  B='f5:3 a5:3 c5:2 | e5:3 g5:3 c5:2 | d5:3 f5:3 bb4:2 | c5:3 e5:3 a4:2 | bb4:3 d5:3 g5:2 | a4:3 d5:3 f5:2 | g4:3 bb4:3 e5:2 | a4:4 c#5:4', b='F C Bb Am Gm Dm Edim A',
  H='f4:8 | g4:8 | a4:8 | b4:8 | a4:8 | b4:8 | a4:8 | a4:8', i='Dm C Bb A',
  c1='arp vibes 55-80 r3 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2 7:1', c2='arp glock 80-98 r3 | 0:0 2:1 3:2 5:3 6:4')
last('sanctum-fight-5', 'The Spell Is Looking for Its Owner', 'it has your name nearly right', 'chase', 'G minor', .18, (2, 2, 3), 'clarinet-1', 'warm+~violins', u=2, hall=(3., .95), air=3.,
  A='g5:2 d5:2 bb4:3 | c5:2 eb5:2 g5:3 | f5:2 c5:2 a4:3 | d5:7 | eb5:2 bb4:2 g5:3 | f#5:2 d5:2 a4:3 | c5:2 a4:2 f#5:3 | g5:7', a='Gm Cm F Bb Eb D D7 Gm',
  B='bb5:2 g5:2 d5:3 | a5:2 f5:2 c5:3 | g5:2 eb5:2 bb4:3 | f#5:2 d5:2 a4:3 | eb5:2 c5:2 g4:3 | d5:2 g5:2 bb4:3 | c#5:2 e5:2 g5:3 | f#5:7', b='Gm F Eb D Cm Gm C#dim D',
  H='bb4:7 | g4:7 | a4:7 | f4:7 | g4:7 | a4:7 | a4:7 | bb4:7', i='Gm Eb Cm D',
  c1='arp chime 72-88 r4 | 0:0 2:2 | 4:1', c2='arp vibes 57-81 r2 | 0:0 1:1 2:2 3:3 4:4 5:3 6:2')
