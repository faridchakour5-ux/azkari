# يجمع صور الفيديو (l.txt) والصوتَ في v.mp4: الصورةُ أجزاءً متوازيةً ثم تُضمّ بلا إعادة ترميز، والصوتُ AAC 320 من الأصل. enc.py <المجلّد> [عدد الأجزاء]
import sys,re,json,subprocess as S,os
from concurrent.futures import ThreadPoolExecutor as P
k=sys.argv[1].rstrip('/'); n=int(sys.argv[2]) if len(sys.argv)>2 else 4; T=float(open(k+'/total').read()); E=json.load(open(k+'/cfg.json'))['E']
L=[(f,round(float(d)*25)) for f,d in re.findall(r"file '([^']+)'\nduration ([\d.]+)",open(k+'/l.txt').read())]; N=sum(d for _,d in L)
if N/25<300: n=min(n,2)
cut=[N*i//n for i in range(n+1)]; V='-c:v libx264 -preset veryfast -tune stillimage -crf 20 -g 250 -threads 2 -colorspace bt709 -color_primaries bt709 -color_trc bt709'.split()
def run(c): S.run(['ffmpeg','-v','error','-y',*c],cwd=k,check=True)
def part(i):
    a,z=cut[i],cut[i+1]; o=[];p=0
    for f,d in L:
        x,y=max(a,p),min(z,p+d); p+=d
        if y>x: o.append((f,y-x))
    open(f'{k}/l{i}.txt','w').write(''.join(f"file '{f}'\nduration {d/25:.2f}\n" for f,d in o)+f"file '{o[-1][0]}'\n")
    run(['-f','concat','-safe','0','-i',f'l{i}.txt','-loop','1','-framerate','25','-i','../bar.png','-filter_complex',f"[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,fps=25[v];[v][1:v]overlay=x='W-W*clip((t+{a/25}-4)/{E},0,1)':y=1073:eval=frame[o]",'-map','[o]','-frames:v',str(z-a),*V,f'p{i}.mp4'])
def audio(): run(['-i','a.mp3','-filter_complex',f"[0:a]aresample=48000:resampler=soxr:precision=28,afade=t=out:st={E-.4:.2f}:d=0.4,adelay=4000:all=1,apad=whole_dur={T}[a]",'-map','[a]','-t',str(T),'-c:a','aac','-b:a','320k','-cutoff','20000','a.m4a'])
with P(n+1) as x: list(x.map(lambda f:f(),[audio]+[lambda i=i:part(i) for i in range(n)]))
open(k+'/pl.txt','w').write(''.join(f"file 'p{i}.mp4'\n" for i in range(n)))
run(['-f','concat','-safe','0','-i','pl.txt','-i','a.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart','v.mp4'])
for i in range(n): os.remove(f'{k}/p{i}.mp4'); os.remove(f'{k}/l{i}.txt')
os.remove(k+'/a.m4a')
