import os,re,json,wave,sys
import numpy as np
def load(p):
    w=wave.open(p); n,ch,sw,sr=w.getnframes(),w.getnchannels(),w.getsampwidth(),w.getframerate(); b=w.readframes(n); w.close()
    if sw==3:
        a=np.frombuffer(b,np.uint8).reshape(-1,3).astype(np.int32); a=((a[:,0]<<8)|(a[:,1]<<16)|(a[:,2]<<24))/2**31
    elif sw==2: a=np.frombuffer(b,np.int16)/32768
    else: a=np.frombuffer(b,np.int32)/2**31
    return a.reshape(-1,ch).astype(np.float32),sr
S=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def pitch(x,sr,guess):
    # autocorrelation near each octave of the named class
    seg=x[int(.25*sr):int(.25*sr)+32768]
    if len(seg)<8192: seg=x[:16384]
    seg=seg-seg.mean(); seg=seg*np.hanning(len(seg)); n=1<<18
    F=np.abs(np.fft.rfft(seg,n)); best=[]
    for o in range(-2,4):
        m=guess+12*o
        if not 24<=m<=108: continue
        c=np.arange(-60,61,2); f=440*2**((m+c/100-69)/12)
        def at(h): 
            i=f*h*n/sr; return np.where(i<len(F)-1,F[np.minimum(i.astype(int),len(F)-1)],0)
        s=sum(at(h)/h**.5 for h in range(1,9))-sum(at(h-.5) for h in range(1,5))*.8
        k=int(np.argmax(s)); best.append((float(s[k]),m,int(c[k])))
    return max(best)
if __name__=='__main__':
    out={}; base=sys.argv[1] if sys.argv[1:] else '/m'
    for d,_,fs in os.walk(base+'/raw'):
        for f in sorted(fs):
            a,sr=load(os.path.join(d,f)); x=a.mean(1); e=np.abs(x); pk=float(e.max())
            on=int(np.argmax(e>pk*.06)); r=dict(sr=sr,sec=round(len(x)/sr,2),peak=round(pk,3),on=round(on/sr,3),ch=a.shape[1])
            body=x[on:on+sr]; r['rms']=round(float(np.sqrt((body**2).mean())),4)
            m=re.search(r'(?:^|_)([A-G]#?)(\d)(?=_|\.)',f)
            if m:
                g=S[m[1][0]]+('#' in m[1])+12*(int(m[2])+1); s,mm,c=pitch(x[on:],sr,g); r.update(name=g,midi=mm,cents=c)
            out[os.path.join(d,f)[len(base)+5:]]=r
    json.dump(out,open(base+'/index.json','w'))
    import collections
    g=collections.defaultdict(list)
    for p,r in out.items(): g[os.path.dirname(p)].append((os.path.basename(p),r))
    for d,l in g.items():
        print('##',d)
        if 'midi' in l[0][1]:
            print('  octave shifts',collections.Counter((r['midi']-r['name'])//12 for _,r in l if 'midi' in r),'cents',sorted(r['cents'] for _,r in l if 'midi' in r)[::4],'sec',min(r['sec'] for _,r in l),max(r['sec'] for _,r in l),'on',max(r['on'] for _,r in l),'sr',l[0][1]['sr'],'range',min(r['midi'] for _,r in l if 'midi' in r),max(r['midi'] for _,r in l if 'midi' in r))
        else:
            for n,r in l: print('  ',n,r['sec'],r['peak'],r['rms'],r['on'])
