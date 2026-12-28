import subprocess,json,os
from jobs import J
from concurrent.futures import ThreadPoolExecutor as P
def one(a):
    r,i,riw,n,u,s=a; k=f'{r}-{s:03d}'; os.makedirs(k,exist_ok=True)
    subprocess.run(['curl','-sL','--fail','-m','100','--retry','2','-C','-','-o',k+'/a.mp3',f'{u}{s:03d}.mp3']); subprocess.run(['curl','-s','--fail','-m','40','-o',k+'/t.json',f'https://www.mp3quran.net/api/v3/ayat_timing?surah={s}&read={i}'])
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,bit_rate','-of','csv=p=0',k+'/a.mp3'],capture_output=True,text=True).stdout.split(',')[0]); t=json.load(open(k+'/t.json')); return k,round(d,1),os.path.getsize(k+'/a.mp3')//1000000,len(t),t[0]['ayah'],t[0]['end_time'],t[-1]['end_time']/1000,t[1]
with P(6) as p: R=list(p.map(one,[(r,i,w,n,u,s) for r,i,w,n,u,S in J for s in S]))
for x in R: print(x)
print('min',sum(x[1] for x in R)/60)
