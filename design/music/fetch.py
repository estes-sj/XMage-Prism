import json,os,sys,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
W={'VCSL':['Chordophones/Composite Chordophones/Folk Harp','Chordophones/Composite Chordophones/Strumstick/Finger','Chordophones/Zithers/Harpsichord, English/Sustains/Lute','Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow','Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib','Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato','Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib','Membranophones/Struck Membranophones/Frame Drum','Membranophones/Struck Membranophones/Darbuka','Membranophones/Struck Membranophones/Bass Drum 1','Idiophones/Struck Idiophones/Tambourine 1','Idiophones/Struck Idiophones/Claps'],
'VSCO-2-CE':['Strings/Solo Violin/Arco Vib','Strings/Solo Violin/spic','Strings/Cello Section/susvib','Strings/Cello Section/pizzT','Strings/Viola Section/susvib','Strings/Solo Contrabass/Pizz','Strings/Solo Contrabass/SusVib','Woodwinds/Flute/susvib']}
# for the other rooms: `python fetch.py rooms`
ROOMS={'VCSL':['Chordophones/Zithers/Harpsichord, English/Sustains/Normal','Chordophones/Zithers/Grand Piano, Kawai - Legacy/Sustains','Chordophones/Zithers/Dan Tranh/Normal','Idiophones/Struck Idiophones/Brake Drum','Idiophones/Struck Idiophones/Glockenspiel','Idiophones/Struck Idiophones/Marimba','Idiophones/Struck Idiophones/Vibraphone/Soft Mallets','Idiophones/Struck Idiophones/Vibraphone/Bowed','Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow','Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet','Idiophones/Struck Idiophones/Anvil','Idiophones/Struck Idiophones/Tubular Bells 1','Idiophones/Struck Idiophones/Hand Chimes','Idiophones/Struck Idiophones/Gong 1','Idiophones/Struck Idiophones/Finger Cymbals','Membranophones/Struck Membranophones/Bass Drum 2'],
'VSCO-2-CE':['Strings/Violin Section/susVib','Woodwinds/Oboe/Vib','Woodwinds/Clarinet/susLong','Brass/F Horn/sus','Brass/Tenor Trombone/sus','Brass/Tuba/sus','Woodwinds/Bassoon/sus','Woodwinds/Bassoon/vib','Strings/Cello Section/trem','VSCO 1 Percussion/drums/other/ethnic/giant/mallet','VSCO 1 Percussion/drums/other/ethnic/giant/hand']}
if sys.argv[1:]==['rooms']: W=ROOMS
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
