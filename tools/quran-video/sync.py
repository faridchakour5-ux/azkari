import subprocess as sp,numpy as np,json,sys
f,clip=sys.argv[1:3];c=json.load(open(clip))
# تبدّلُ منطقة الآية في الفيديو (بلا التفسير)
W,H=135,68
v=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-vf',f'crop=940:470:70:470,scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(float)
d=np.abs(np.diff(v,axis=0)).mean((1,2));T=[]
x=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
r=20*np.log10(np.sqrt((x[:len(x)//160*160].reshape(-1,160)**2).mean(1))+1e-6);r=np.convolve(r,np.ones(5)/5,'same')
i=0;on=np.where(d>.35)[0]
g=[on[0]] if len(on) else []
G=[];
for a,b in zip(on,on[1:]):
    if b-a>12: G.append((g[0],a));g=[b]
G.append((g[0],on[-1]))
for a,b in G: print('الشاشة تتبدّل %.2f–%.2f'%(a/25,b/25))
for s in c['seg']: 
    t=s['s']-c['s0'];k=int(t*100);w=r[max(0,k-60):k+40];print('الآية',s['n'],'مقرَّر %.2f'%t,'أهدأُ لحظةٍ %.2f (%.0f dB)'%((max(0,k-60)+w.argmin())/100,w.min()))
