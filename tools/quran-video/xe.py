import json,subprocess,sys,numpy as np,os
from concurrent.futures import ThreadPoolExecutor as P
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
W0,W1=float(os.environ.get('W0',6)),float(os.environ.get('W1',10))
for s in sys.argv[1:]:
    k='minshawi-'+s; d=json.load(open(k+'/cfg.json')); os.makedirs('ea',exist_ok=True); n=len(d['A'])
    def g(i):
        f=f'ea/{s}{i:03d}.mp3'
        if not os.path.exists(f): subprocess.run(['curl','-sL','--fail','-m','60','--retry','2','-o',f,f'https://everyayah.com/data/Minshawy_Mujawwad_192kbps/{s}{i:03d}.mp3'])
        return pcm(f)
    with P(12) as p: V=list(p.map(g,range(1,n+1)))
    x=pcm(k+'/a.mp3'); out=[]
    for i,v in enumerate(V):
        t=d['T'][i][0]; a=max(0,int((t-W0)*8000)); w=x[a:int((t+W1)*8000)]; q=v[int(.3*8000):int(2.8*8000)]
        L=1<<17; c=np.fft.irfft(np.fft.rfft(w,L)*np.conj(np.fft.rfft(q,L)),L)[:max(1,len(w)-len(q))]
        cs=np.cumsum(np.r_[0,w**2]); en=np.sqrt((cs[len(q):len(q)+len(c)]-cs[:len(c)])*(q**2).sum()); r=c/np.maximum(en,(q**2).sum()*.25+1e-6); j=int(r.argmax()); tt=(a+j)/8000-.3
        lead=np.argmax(np.abs(v)>.02)/8000
        out.append((i+1,t,round(tt,2),round(float(r[j]),2),round(float(lead),2),round(len(v)/8000,1)))
    print(s,[o for o in out if abs(o[2]+o[4]-o[1])>.25 or o[3]<.8]); print(' ok',sum(1 for o in out if o[3]>=.8),'/',n)
    json.dump(out,open(f'ea/{s}.json','w'))
