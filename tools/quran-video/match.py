import json,os,re,subprocess as sp,sys,time,numpy as np,urllib.parse,concurrent.futures as cf
from scipy.io import wavfile
F=json.load(open('files.json'));os.makedirs('c',exist_ok=True)
def sec(x):
    try:
        x=str(x)
        if ':' in x:
            r=0
            for k in x.split(':'): r=r*60+float(k)
            return r
        return float(x)
    except Exception: return 0
C={}
for t,i,n,z,l in F:
    L=sec(l); b=n.split('/')[-1]
    if not n.lower().endswith('.mp3') or not 850<L<1500: continue
    if not re.search(r'021|(^|\D)21\D|نبياء|nbiy|nbia|nbya',b): continue
    k=round(L/1.5)
    if k not in C or z<C[k][3]: C[k]=(t,i,n,z,L)
C=sorted(C.values(),key=lambda x:x[4]);print(len(C),'recordings',sum(c[3] for c in C)//10**6,'MB')
def get(c):
    o='c/%d.wav'%round(c[4]*10)
    if not os.path.exists(o):
        u='https://archive.org/download/'+urllib.parse.quote(c[1])+'/'+urllib.parse.quote(c[2])
        m=o[:-3]+'mp3'
        for _ in range(2):
            sp.run(['curl','-sSL','--max-time','60','-C','-','-o',m,u],stderr=sp.DEVNULL)
            if os.path.exists(m) and os.path.getsize(m)>=c[3]*.98: break
        sp.run(['ffmpeg','-v','quiet','-y','-i',m,'-ac','1','-ar','8000',o])
        if os.path.exists(m): os.remove(m)
    return o
def feat(x,hop=400,n=1024):   # 20 إطارًا في الثانية
    x=x.astype(np.float32);w=np.hanning(n);N=(len(x)-n)//hop
    S=np.abs(np.fft.rfft(np.stack([x[k*hop:k*hop+n]*w for k in range(N)]),axis=1))
    e=np.geomspace(150,3400,29);f=np.fft.rfftfreq(n,1/8000)
    M=np.log(np.stack([S[:,(f>=a)&(f<max(b,a+8))].sum(1) for a,b in zip(e[:-1],e[1:])],1)+1)
    k=np.ones(41)/41;M=M-np.stack([np.convolve(M[:,j],k,'same') for j in range(M.shape[1])],1)
    return M/(M.std(0)+1e-6)
sp.run('ffmpeg -v quiet -y -i ../anb/ref/r.mp4 -ac 1 -ar 8000 ref8.wav',shell=True)
R0=wavfile.read('ref8.wav')[1].astype(np.float32)
def rs(x,r): return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
RS={r:feat(rs(R0,r)) for r in (1,.96,1.04,.92,1.08)}
def xc(A,B):   # أعلى ارتباطٍ لمقطع B داخل A
    n=len(A)+len(B);s=sum(np.fft.irfft(np.fft.rfft(A[:,j],n)*np.conj(np.fft.rfft(B[:,j],n)),n) for j in range(A.shape[1]))[:len(A)-len(B)+1]
    e=np.cumsum(np.r_[0,(A**2).sum(1)]);e=e[len(B):]-e[:-len(B)];s=s/np.sqrt(np.maximum(e,.25*len(B)*A.shape[1])*(B**2).sum())
    k=int(s.argmax());return float(s[k]),k/20
def one(c):
    try:
        o=get(c);x=wavfile.read(o)[1];A=feat(x);best=(0,)
        for r,B in RS.items():
            for a in (20,280,540,800):   # مقاطعُ 12 ثانية من أربعة مواضع
                v,t=xc(A,B[a:a+240])
                if v>best[0]: best=(v,t,a/20,r)
        return best,c
    except Exception as e: return (0,repr(e)[:80]),c
if __name__=='__main__':
    t0=time.time();res=[]
    ex=cf.ThreadPoolExecutor(10);fu=[ex.submit(one,c) for c in C]
    try:
        for f in cf.as_completed(fu,timeout=float(sys.argv[1])): res.append(f.result())
    except Exception: print('unfinished',len(fu)-len(res))
    for b,c in sorted(res,key=lambda z:-z[0][0]): print('%.3f'%b[0],b[1:],round(c[4]),c[0][:70],'|',c[1][:45])
    sys.stdout.flush();os._exit(0)
