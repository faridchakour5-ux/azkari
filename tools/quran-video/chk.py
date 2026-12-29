# يقرأ الفيديو الناتج ويستخرج لحظات تغيّر الصورة، ويقابلها ببداية كلّ آية (4ث مقدّمة + توقيتها)
import subprocess,json,sys
import numpy as np
for k in sys.argv[1:]:
    d=json.load(open(k+'/cfg.json')); W,H=240,135
    p=subprocess.Popen(['ffmpeg','-v','error','-i',k+'/v.mp4','-vf',f'crop=1920:1060:0:0,scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
    prev=None;ch=[];n=0
    while True:
        b=p.stdout.read(W*H)
        if len(b)<W*H: break
        f=np.frombuffer(b,np.uint8).astype(np.int16)
        if prev is not None: ch.append(np.abs(f-prev).mean())
        prev=f;n+=1
    ch=np.array(ch); mv=np.where(ch>.04)[0]+1; err=p.wait()
    st=[4+t[0] for t in (d.get('S') or d['T'])]; off=[]
    for s in st:
        j=mv[(mv>=s*25-13)&(mv<=s*25+13)]
        off.append(None if not len(j) else (j[0]/25-s))
    miss=[i+1 for i,o in enumerate(off) if o is None]; o=np.array([x for x in off if x is not None])
    pr=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration:format=duration,size','-of','json',k+'/v.mp4'],capture_output=True,text=True).stdout)
    print(k,'err',err,'frames',n/25,'streams',[(s['codec_name'],s['duration']) for s in pr['streams']],'MB',int(pr['format']['size'])//1000000,'| ayat',len(st),'miss',miss,'first-change offset med %.2f min %.2f max %.2f'%(np.median(o),o.min(),o.max()),flush=True)
