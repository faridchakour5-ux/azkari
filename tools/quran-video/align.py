# يؤخّر بدايةَ إضاءة كلّ آية إلى بداية الصوت الفعليّة بعد السكتة (d.json وa.mp3 في المجلّد الحاليّ)
import json,subprocess,numpy as np
d=json.load(open('d.json')); x=np.frombuffer(subprocess.run('ffmpeg -v error -i a.mp3 -ac 1 -ar 16000 -f s16le -'.split(),capture_output=True).stdout,np.int16)/32768
n=len(x)//320; r=np.convolve(20*np.log10(np.sqrt((x[:n*320].reshape(n,320)**2).mean(1))+1e-6),np.ones(5)/5,'same'); o=[]
for a,b in d['T']:
    k=int(a*50); s=max(0,k-50); w=r[s:k+110]; v=s+int(w.argmin()); th=max(w.min()+10,-34)
    while v<n and r[v]<th: v+=1
    o.append([round(v/50-.05,2),b])
d['T']=o; json.dump(d,open('d.json','w'),ensure_ascii=False)
