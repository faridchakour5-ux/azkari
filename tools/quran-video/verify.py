import json,glob,re,numpy as np
for f in sorted(glob.glob('*/cfg.json')):
    d=json.load(open(f)); T=[t[0] for t in d['T']]+[d['E']]; n=np.array([len(re.sub(r'[^\u0621-\u064A\u0671\u08A0-\u08C7]','',a)) + 3*len(re.findall('[\u0653]',a)) for a in d['A']],float); u=np.diff(T)
    A=np.c_[n,np.ones_like(n)]; w=1/np.sqrt(n+8); c,_,_,_=np.linalg.lstsq(A*w[:,None],u*w,rcond=None); z=u/(A@c); r=np.corrcoef(n,u)[0,1]; o=[(i+1,round(x,2),round(u[i],1),int(n[i])) for i,x in enumerate(z) if x>2.1 or x<.5]
    print(f[:-9],'r=%.3f'%r,'شاذّ',o)
