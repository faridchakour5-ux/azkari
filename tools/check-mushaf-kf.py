#!/usr/bin/env python3
"""مقابلةٌ مستقلّة عن build-mushaf-kf.py: محارفُ وثيقة المجمع كلُّها بترتيبها = محارفُ wird_warsh_kf.js أو wird_hafs.js، والخطُّ هو نفسُه.
   python3 tools/check-mushaf-kf.py <warsh-3.0.zip أو hafs-3.0.zip>   # من مجلّد المستودع؛ الملفّ من https://qurancomplex.gov.sa/files/fonts/"""
import zipfile,io,re,json,subprocess,sys
from fontTools.ttLib import TTFont
Z=zipfile.ZipFile(sys.argv[1]); H=any('Hafs' in n for n in Z.namelist()); D='hafs-3.0/KFGQPC Hafs V30' if H else 'warsh-3.0/KFGQPC Warsh V30'
d=zipfile.ZipFile(io.BytesIO(Z.read(D+'.docx'))).read('word/document.xml').decode()
paras=[re.sub(r'<w:(br|cr)[^>]*>','\n',p) for p in re.findall(r'<w:p[ >].*?</w:p>',d,re.S)]
T='\n'.join(''.join(x if x=='\n' else ' ' if x.startswith('<w:tab') else re.sub('<[^>]+>','',x) for x in re.findall(r'<w:t(?: [^>]*)?>[^<]*</w:t>|<w:tab/>|\n',p)) for p in paras)
lines=[l for l in T.split('\n') if l.strip()]
heads=[l for l in lines if l.replace('\u200f','').strip().startswith('سُورَةُ')]
raw=''.join(l for l in lines if l not in set(heads))
raw=re.sub(r'[\s\u200f\xa0]|\u06dd|[\u0660-\u0669]','',raw)
K=json.loads(subprocess.check_output(['node','-e',"global.window={};require('./wird_hafs.js');const W=window.WIRD_HAFS;const b=W.a[0].t,s='\\u0628\\u0651'+b.slice(1);process.stdout.write(JSON.stringify({b,bx:{95:s,97:s},a:W.a.map(x=>x.t),s:W.sur.map(x=>x.i)}))"])) if H else json.loads(subprocess.check_output(['node','-e',"global.window={};require('./wird_warsh_kf.js');require('./wird_warsh.js');const K=window.WIRD_WARSH_KF,W=window.WIRD_WARSH||window.WIRD;process.stdout.write(JSON.stringify({b:K.b,bx:K.bx,a:K.a,s:W.sur.map(x=>x.i)}))"]))
out='';st={i:n+1 for n,i in enumerate(K['s'])}
for i,a in enumerate(K['a']):
    s=st.get(i)
    if s and s!=9 and not(H and s==1): out+=K['bx'].get(str(s),K['b'])
    out+=a
out=re.sub(r'[\s\xa0]','',out)
print('سور',len(heads),'محارف الوثيقة',len(raw),'محارف التطبيق',len(out),'متطابقان:',raw==out,'آيات',len(K['a']))
if raw!=out:
    k=next(i for i,(x,y) in enumerate(zip(raw,out)) if x!=y);print(k,ascii(raw[k-20:k+20]),ascii(out[k-20:k+20]))
a=TTFont(io.BytesIO(Z.read(D+'.ttf')));b=TTFont('./fonts/kfgqpc-hafs-8d27bdd0.woff' if H else './fonts/kfgqpc-warsh-ca45fb74.woff')
print('جداول الخطّ المختلفة:',[t for t in sorted(set(a.keys())|set(b.keys())) if t not in('GlyphOrder',) and (t not in a or t not in b or a.getTableData(t)!=b.getTableData(t))])
n=b['name'];print([n.getDebugName(i) for i in (0,1,5)])
sys.exit(0 if raw==out else 1)
