import json,os,sys,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
W={'VCSL':['Chordophones/Composite Chordophones/Folk Harp','Chordophones/Composite Chordophones/Strumstick/Finger','Chordophones/Zithers/Harpsichord, English/Sustains/Lute','Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow','Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib','Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato','Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib','Membranophones/Struck Membranophones/Frame Drum','Membranophones/Struck Membranophones/Darbuka','Membranophones/Struck Membranophones/Bass Drum 1','Idiophones/Struck Idiophones/Tambourine 1','Idiophones/Struck Idiophones/Claps'],
'VSCO-2-CE':['Strings/Solo Violin/Arco Vib','Strings/Solo Violin/spic','Strings/Cello Section/susvib','Strings/Cello Section/pizzT','Strings/Viola Section/susvib','Strings/Solo Contrabass/Pizz','Strings/Solo Contrabass/SusVib','Woodwinds/Flute/susvib']}
# for the other rooms: `python fetch.py rooms`
ROOMS={'VCSL':['Chordophones/Zithers/Harpsichord, English/Sustains/Normal','Chordophones/Zithers/Grand Piano, Kawai - Legacy/Sustains','Chordophones/Zithers/Dan Tranh/Normal','Idiophones/Struck Idiophones/Brake Drum','Idiophones/Struck Idiophones/Glockenspiel','Idiophones/Struck Idiophones/Marimba','Idiophones/Struck Idiophones/Vibraphone/Soft Mallets','Idiophones/Struck Idiophones/Vibraphone/Bowed','Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow','Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet','Idiophones/Struck Idiophones/Anvil','Idiophones/Struck Idiophones/Tubular Bells 1','Idiophones/Struck Idiophones/Hand Chimes','Idiophones/Struck Idiophones/Gong 1','Idiophones/Struck Idiophones/Finger Cymbals','Membranophones/Struck Membranophones/Bass Drum 2'],
'VSCO-2-CE':['Strings/Violin Section/susVib','Woodwinds/Oboe/Vib','Woodwinds/Clarinet/susLong','Brass/F Horn/sus','Brass/Tenor Trombone/sus','Brass/Tuba/sus','Woodwinds/Bassoon/sus','Woodwinds/Bassoon/vib','Strings/Cello Section/trem','VSCO 1 Percussion/drums/other/ethnic/giant/mallet','VSCO 1 Percussion/drums/other/ethnic/giant/hand']}
# colors that give a room its own character: `python fetch.py colors`
COLORS={'VCSL':['Chordophones/Zithers/Dan Tranh/Vibrato','Chordophones/Zithers/Dan Tranh/Tremolo','Chordophones/Zithers/Dan Tranh/Gliss','Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck','Chordophones/Zithers/Harpsichord, French/Sustains','Chordophones/Composite Chordophones/Concert Harp','Idiophones/Plucked Idiophones/Kalimba, Kenya','Idiophones/Plucked Idiophones/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B','Aerophones/Lip Aerophones/Didgeridoo','Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib','Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib','Aerophones/Edge-blown Aerophones/Renaissance Organ/8\'','Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet Pedal','Aerophones/Edge-blown Aerophones/Pipe Organ/Loud','Idiophones/Struck Idiophones/Balafon/Soft Mallet','Idiophones/Struck Idiophones/Balafon/Traditional Mallet','Idiophones/Struck Idiophones/Shaker, Small','Idiophones/Struck Idiophones/Shaker, Large','Idiophones/Struck Idiophones/Cabasa','Idiophones/Struck Idiophones/Cajon','Idiophones/Struck Idiophones/Claves','Idiophones/Struck Idiophones/Woodblock','Idiophones/Struck Idiophones/Slit Drum','Idiophones/Struck Idiophones/Sleigh Bells','Idiophones/Struck Idiophones/Hand Bells, Nepalese','Idiophones/Struck Idiophones/Suspended Cymbal 1','Idiophones/Struck Idiophones/Triangles','Idiophones/Struck Idiophones/Mark Trees/Legacy','Idiophones/Struck Idiophones/Bell Tree/Stroke','Idiophones/Struck Idiophones/Xylophone/Soft Mallets','Membranophones/Other Membranophones/Ocean Drum','Membranophones/Struck Membranophones/Conga','Membranophones/Struck Membranophones/Timpani 1/Hit','Membranophones/Struck Membranophones/Timpani 1/Roll','Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Low'],
'VSCO-2-CE':['Strings/Violin Section/Trem','Strings/Violin Section/Pizz','Strings/Violin Section/Spic','Strings/Viola Section/trem','Strings/Viola Section/pizz','Strings/Viola Section/spic','Strings/Cello Section/spic','Strings/Solo Contrabass/Spic','Strings/Solo Contrabass/Trem','Strings/Solo Violin/Pizz','Strings/Solo Violin/Trem','Brass/F Horn/mute','Brass/F Horn/stac','Brass/Trumpet/sus','Brass/Trumpet/straightM-sus','Brass/Tenor Trombone/stac','Woodwinds/Flute/stac','Woodwinds/Flute/expvib','Woodwinds/Oboe/Stacc','Woodwinds/Clarinet/stac','Woodwinds/Bassoon/stac','Woodwinds/Piccolo/Sus','VSCO 1 Percussion/drums/other/ethnic/giant/sticks']}
FILM={'VCSL':['Membranophones/Struck Membranophones/'+x for x in ('Tom 1/Mallet','Tom 2/Mallet','Timpani 2/Hit','Legacy Toms/tenor_lower','Legacy Toms/tenor_higher')]+['Idiophones/Struck Idiophones/'+x for x in ('Clash Cymbals 1','Suspended Cymbal 2','Tubular Bells 2')],
'VSCO-2-CE':['VSCO 1 Percussion/drums/bass','VSCO 1 Percussion/varMetal/Gong','VSCO 1 Percussion/varWood/log_drum','Percussion/Timpani/Rolls','Brass/Tuba/stac','Brass/Trumpet/stac','Brass/Trumpet/susvib','Brass/Tenor Trombone/vib','Strings/Solo Contrabass/SusNV','Woodwinds/Flute/susNV']}
W={'rooms':ROOMS,'colors':COLORS,'film':FILM}.get(''.join(sys.argv[1:]),W)
jobs=[]
for r,dirs in W.items():
    d=json.load(open(f'lists/{r}.json'))
    for t in d['tree']:
        p=t['path']
        if os.path.dirname(p) in dirs and p.lower().endswith('.wav'):
            assert '..' not in p.split('/')
            jobs.append((r,d['sha'],p,t['size']))
print(len(jobs),sum(j[3] for j in jobs)/1e6,'MB')
def go(j):
    r,sha,p,n=j; o=f'raw/{r}/{p}'
    if os.path.exists(o) and os.path.getsize(o)==n: return 0
    os.makedirs(os.path.dirname(o),exist_ok=True)
    for k in range(3):
        try:
            q=urllib.request.Request(f'https://raw.githubusercontent.com/sgossner/{r}/{sha}/'+urllib.parse.quote(p),headers={'User-Agent':'asset-fetch'})
            b=urllib.request.urlopen(q,timeout=60).read(); assert len(b)==n,(len(b),n); open(o,'wb').write(b); return 0
        except Exception as e: err=e
    print('FAIL',p,err); return 1
with ThreadPoolExecutor(6) as x: print('failed',sum(x.map(go,jobs)))
