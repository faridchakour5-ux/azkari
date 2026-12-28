import json,subprocess,numpy as np,glob
from concurrent.futures import ThreadPoolExecutor as P
REF={'hafs':[30,254,1],'warsh':[16,14,120]}   # الغامدي، التركي، الأخضر | الكوشي، ياسين، الحصري
def g(r,s):
    try: t=[x for x in json.loads(subprocess.run(['curl','-s','-m','40',f'https://www.mp3quran.net/api/v3/ayat_timing?surah={s}&read={r}'],capture_output=True).stdout) if x['ayah']>0]; return np.array([x['end_time']-x['start_time'] for x in t])/1000
    except Exception as e: return None
def one(f):
    d=json.load(open(f)); T=[t[0] for t in d['T']]+[d['E']]; u=np.log(np.diff(T)); out=[]
    for r in REF[d['riw']]:
        if (r==30 and 'ghamdi' in f) or (r==254 and 'turki' in f): continue
        v=g(r,d['s'])
        if v is None or len(v)!=len(u): continue
        v=np.log(np.maximum(v,.3)); W=15; bad=0; worst=1
        for i in range(0,max(1,len(u)-W+1)):
            a=u[i:i+W]; c0=np.corrcoef(a,v[i:i+W])[0,1]; worst=min(worst,c0)
            for l in (-1,1):
                j=i+l
                if 0<=j and j+W<=len(v) and np.corrcoef(a,v[j:j+W])[0,1]>c0: bad+=1
        out.append((r,'r=%.3f'%np.corrcoef(u,v)[0,1],'أدنى نافذة %.2f'%worst,'انزياح',bad))
    return f[:-9],out
with P(6) as p:
    for x in p.map(one,sorted(glob.glob('*/cfg.json'))): print(*x)
