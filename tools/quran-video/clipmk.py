# يحوّل بداياتِ/نهاياتِ أجزاء التفسير المكتوبة بلا تشكيل إلى نصّها الحرفيّ في tafsir.js
import json,re,subprocess
def taf(si,n):
    return subprocess.run(['node','-e',f"globalThis.window={{}};for(const f of['wird_hafs.js','tafsir.js'])(0,eval)(require('fs').readFileSync('/home/user/azkari/'+f,'utf8'));process.stdout.write(window.TAFSIR[window.WIRD_HAFS.sur[{si-1}].i+{n-1}])"],capture_output=True,text=True).stdout
D=re.compile('[\u064b-\u0652\u0670]')
def frag(t,p,at=0):
    a,b=p.split('…') if '…' in p else (p,p)
    pos=[i for i,c in enumerate(t) if not D.match(c)];s=''.join(t[i] for i in pos)
    i0=next(k for k,i in enumerate(pos) if i>=at) if at else 0
    i=s.index(a,i0);j=s.index(b,i)+len(b);e=pos[j] if j<len(pos) else len(t)
    return t[pos[i]:e].strip(),e
def build(C,out):
    at={}
    for g in C['seg']:
        if 't' in g:
            t=taf(C['si'],g['n']);r=[]
            for p in g['t']: f,at[g['n']]=frag(t,p,at.get(g['n'],0));r.append(f)
            g['t']=r;print(g['n'],g['s'],' … '.join(r))
    json.dump(C,open(out,'w'),ensure_ascii=False,indent=1)
