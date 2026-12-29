# الشريم: خلفيّةٌ مسموعة، فالسكتةُ عند نحو -31؛ تُنقل البدايةُ من أوّل السكتة إلى أوّل الصوت
import json,subprocess,sys,numpy as np
k,ids=sys.argv[1],list(map(int,sys.argv[2].split(','))); d=json.load(open(k+'/cfg.json')); t=[x for x in json.load(open(k+'/t.json')) if x['ayah']>0]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',k+'/a.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
n=len(x)//320; r=np.convolve(20*np.log10(np.sqrt((x[:n*320].reshape(n,320)**2).mean(1))+1e-6),np.ones(5)/5,'same')
for i in ids:
    a=t[i-1]['start_time']/1000; j=int(a*50); fl=r[j-30:j+40].min(); v=j
    if r[j-5:j+6].min()<fl+3:
        v=j-5+int(r[j-5:j+6].argmin())
        while v<j+75 and r[v]<fl+4: v+=1
    d['T'][i-1][0]=round(max(a-.05,v/50-.05),2); print(i,'%.2f'%(d['T'][i-1][0]-a),end=' | ')
json.dump(d,open(k+'/cfg.json','w'),ensure_ascii=False)
