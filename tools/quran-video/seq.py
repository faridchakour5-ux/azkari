# لكلّ مقطعٍ مسموعٍ: أقربُ آيةٍ في نصّ السورة، مقابلَ الآية التي يعرضها التوقيت
import json,sys,re,difflib,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=1,download_root='/tmp/claude-0/s/680242766369/scratchpad/wm')
R={'ٱ':'ا','آ':'ا','أ':'ا','إ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي'}
N=lambda s:re.sub('[^ء-ي]','',''.join(R.get(c,c) for c in s)).replace('ا','').replace('ء','')
k=sys.argv[1]; d=json.load(open(k+'/cfg.json')); T=[t[0] for t in d['T']]; W=[]
for i,a in enumerate(d['A']): W+=[(N(w),i+1) for w in a.split() if N(w)]
a0,a1=(float(sys.argv[2]),float(sys.argv[3])) if len(sys.argv)>3 else (0,d['E'])
# مقاطعُ نحو 4 دقائق تبدأ كلٌّ منها عند بداية آية (الذاكرة)
C=[a0]
for y in T:
    if y-C[-1]>=240 and y<a1-60: C.append(y)
C=[c for c in C if c>=a0]+[a1]
for c0,c1 in zip(C,C[1:]):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(c0),'-to',str(c1),'-i',k+'/a.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    for z in m.transcribe(x,language='ar',beam_size=2,word_timestamps=True,condition_on_previous_text=False)[0]:
        w=[v for v in z.words if N(v.word)]
        if not w: continue
        h=''.join(N(v.word) for v in w); L=len(w); best=(0,0,0); c=sum(1 for y in T if y<=w[0].start+c0)
        for i in range(len(W)):
            if len(T)>60 and abs(W[i][1]-c)>8: continue   # السورُ الطويلة: الآياتُ القريبة وحدَها
            for l in (L-1,L,L+1):
                if l<1 or i+l>len(W): continue
                r=difflib.SequenceMatcher(None,h,''.join(q[0] for q in W[i:i+l])).ratio()
                if r>best[0]: best=(r,W[i][1],W[i+l-1][1])
        s=w[0].start+c0; e=w[-1].end+c0; sh=lambda t:sum(1 for y in T if y<=t) 
        print('%s %.1f-%.1f %.2f heard %d-%d shown %d-%d %s'%(k[-3:],s,e,best[0],best[1],best[2],sh(s+.4),sh(e-.3),'' if best[0]<.6 or (0<=best[1]-sh(s+.4)<=1 and best[2]==sh(e-.3)) else '<<<'),' '.join(v.word.strip() for v in w)[:70],flush=True)
