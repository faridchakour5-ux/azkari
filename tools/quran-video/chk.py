# يقرأ الفيديو الناتج ويستخرج لحظات تغيّر الصورة، ويقابلها ببداية كلّ آية (4ث مقدّمة + توقيتها)
import subprocess,json,sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
for k in sys.argv[1:]:
    d=json.load(open(k+'/cfg.json')); W,H=240,135
    L=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',k+'/v.mp4'],capture_output=True,text=True).stdout)
    # أربعةُ أجزاءٍ متوازية، يبدأ كلٌّ منها من الإطار الذي انتهى إليه ما قبله
    N=round(L*25); C=[N*i//4 for i in range(5)]
    def part(i):
        a,z=C[i],C[i+1]+1; p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{max(0,a/25-.02):.3f}','-i',k+'/v.mp4','-vf',f'crop=1920:1060:0:0,scale={W}:{H}:flags=fast_bilinear','-frames:v',str(z-a),'-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
        prev=None;c=[]
        while True:
            b=p.stdout.read(W*H)
            if len(b)<W*H: break
            f=np.frombuffer(b,np.uint8).astype(np.int16)
            if prev is not None: c.append(np.abs(f-prev).mean())
            prev=f
        return p.wait(),c
    with ThreadPoolExecutor(4) as x: r=list(x.map(part,range(4)))
    err=[a for a,_ in r]; ch=np.array(sum((c for _,c in r),[])); n=len(ch)+1; mv=np.where(ch>.04)[0]+1
    st=[4+t[0] for t in (d.get('S') or d['T'])]; off=[]
    for s in st:
        j=mv[(mv>=s*25-13)&(mv<=s*25+13)]
        off.append(None if not len(j) else (j[0]/25-s))
    miss=[i+1 for i,o in enumerate(off) if o is None]; o=np.array([x for x in off if x is not None])
    pr=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration:format=duration,size','-of','json',k+'/v.mp4'],capture_output=True,text=True).stdout)
    print(k,'err',err,'frames',n/25,'streams',[(s['codec_name'],s['duration']) for s in pr['streams']],'MB',int(pr['format']['size'])//1000000,'| ayat',len(st),'miss',miss,'first-change offset med %.2f min %.2f max %.2f'%(np.median(o),o.min(),o.max()),flush=True)
