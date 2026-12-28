import json,subprocess,sys,numpy as np
for k in sys.argv[1:]:
    d=json.load(open(k+'/cfg.json')); x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',k+'/a.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
    n=len(x)//320; r=np.convolve(20*np.log10(np.sqrt((x[:n*320].reshape(n,320)**2).mean(1))+1e-6),np.ones(5)/5,'same'); med=np.percentile(r,60); o=[]; off=[]; join=0
    for i,(a,b) in enumerate(d['T']):
        k0=int(a*50); s=max(0,k0-60); e=min(n,k0+90,int(b*50)-10 if b-a>1 else k0+25); w=r[s:max(e,s+20)]; v=s+int(w.argmin()); lo=w.min()
        if lo>med-9: join+=1; v=k0                       # وصلَ الآيتين: لا سكتة، فالتوقيتُ المنشور
        else:
            th=max(lo+10,med-15)
            while v<min(n-1,k0+250) and r[v]<th: v+=1
        o.append([round(v/50-.05,2),b]); off.append(round(v/50-a,2))
    m=float(np.median(off)); fix=[]
    for i,v in enumerate(off):                                  # تصحيحٌ بعيدٌ عن بقيّة السورة: نثق بالتوقيت المنشور
        if abs(v-m)>.45: a=d['T'][i][0]; o[i][0]=round(a+m-.05,2); off[i]=m; fix.append(i+1)
    print(k,'ثُبّت على المنشور',fix)
    for i in range(1,len(o)): assert o[i][0]>o[i-1][0]+.4,(k,i,o[i-1],o[i])
    d['T']=o; d['al']=1; json.dump(d,open(k+'/cfg.json','w'),ensure_ascii=False); f=np.array(off); print(k,'med',round(med),'join',join,'off p5/50/95',np.percentile(f,[5,50,95]).round(2),'out',[(i+1,v) for i,v in enumerate(off) if v>2.2 or v<-.9])
