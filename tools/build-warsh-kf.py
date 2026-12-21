#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
نصُّ مصحف ورش من مجمع الملك فهد (الإصدار 3.0) كما نشره المجمعُ في موقعه ← wird_warsh_kf.js

    python3 tools/build-warsh-kf.py <warsh-3.0.zip>      # من https://qurancomplex.gov.sa/files/fonts/warsh-3.0.zip

يتحقّق من بصمة الملفّ المنشورة في موقع المجمع، ويقرأ وثيقةَ النصّ (docx) ويقسمها على أرقام الآيات فيها حرفًا بحرف:
لا يُغيَّر حرفٌ ولا علامة، وإنّما تُحذف فواصلُ الأسطر وعناوينُ السور والبسملةُ (تُحفظ وحدَها) وأرقامُ الآيات.
ويفشل إن لم يكن العددُ 6214 آيةً في 114 سورةً بترقيم مصحف ورش في التطبيق نفسِه.
x: كلماتُ آيات الأذكار (data.js) بترميز التطبيق ← الكلمةُ نفسُها في نصّ المجمع.
"""
import hashlib, io, json, os, re, subprocess, sys, zipfile
import xml.etree.ElementTree as ET
SHA = 'e5d46d18336b16eb8d8e3a2585ed5cb7fe9c91b9149a43d7b319069c43fb0777'
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
raw = open(sys.argv[1], 'rb').read()
assert hashlib.sha256(raw).hexdigest() == SHA, 'البصمةُ لا تطابق المنشورةَ في موقع المجمع'
z = zipfile.ZipFile(io.BytesIO(raw)); doc = [n for n in z.namelist() if n.endswith('.docx')][0]
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
P = []
for p in ET.fromstring(zipfile.ZipFile(io.BytesIO(z.read(doc))).read('word/document.xml')).iter(W + 'p'):
    s = ''
    for y in p.iter():
        if y.tag == W + 't': s += y.text or ''
        elif y.tag in (W + 'br', W + 'cr'): s += '\n'
        elif y.tag == W + 'tab': s += ' '
    P.append(s)
txt = '\n'.join(P).replace('\u200f', '')
app = json.loads(subprocess.check_output(['node', '-e', r"""
const w={};global.window=w;require('./wird_warsh.js');require('./data.js');
const m=/const AYA_MAWQUT=(\{.*?\});/.exec(require('fs').readFileSync('app.js','utf8'));
process.stdout.write(JSON.stringify({a:w.WIRD_WARSH.a.map(x=>x.t),sur:w.WIRD_WARSH.sur,z:Object.values(w.AZKAR).flat().filter(z=>z.warsh).map(z=>z.warsh).concat([JSON.parse(m[1]).warsh])}));"""]))
sk = lambda t: re.sub('[\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u0887\u0888\u08c9-\u08ff]', '', re.sub('[\u0870-\u0882]', 'ا', t))
parts = re.split(r'(?:^|\n)\s*(سُورَةُ[^\n]*)\n', txt)
out = []; bas = []; D = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
assert len(parts) == 229, len(parts)
for si, body in enumerate(parts[2::2]):
    q = re.split(r'[\xa0 \n]*\u06dd([٠-٩]+)', body)
    assert not q[-1].strip(), q[-1][:60]
    ay = [re.sub(r'[ \n]+', ' ', x).strip(' \n') for x in q[0::2]][:-1]
    nn = [int(x.translate(D)) for x in q[1::2]]
    s = app['sur'][si]; end = app['sur'][si + 1]['i'] if si < 113 else len(app['a'])
    assert nn == list(range(1, end - s['i'] + 1)), (si + 1, len(nn))
    w = ay[0].split(' ')
    if si != 8:
        assert [sk(x) for x in w[:4]] == ['بسم', 'الله', 'الرحمن', 'الرحيم'], w[:4]
        bas.append(' '.join(w[:4])); ay[0] = ' '.join(w[4:])
    out += ay
assert len(out) == 6214, len(out)
bs = {b: bas.count(b) for b in bas}; print('البسملة:', bs)          # واحدةٌ منها في الوثيقة بعلامة وقفٍ في آخرها
bq = [i + 1 for i, b in enumerate(bas[:8] + [''] + bas[8:]) if b.endswith('\u08cc')]; print('بعلامة وقف:', bq)
bas = max(bs, key=bs.get); assert {b.rstrip('\u08cc') for b in bs} == {bas}, bs
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
hd = lambda t: re.sub('[^\u0621-\u064a]', '', sk(t).replace('ى', 'ي').replace('آ', 'ا').replace('أ', 'ا').replace('إ', 'ا').replace('ئ', 'ي').replace('ؤ','و')).replace('ء', '')
bad = [(i, a, b) for i, (a, b) in enumerate(zip(app['a'], out)) if hd(a) != hd(b)]
for x in bad: print('فرقُ حروفٍ:', x)
vote = {}
for a, b in list(zip(app['a'], out)) + [('بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ', bas)]:
    p, q = norm(a).split(' '), norm(b).split(' ')
    if len(p) == len(q):
        for u, v in zip(p, q): vote.setdefault(u, {}); vote[u][v] = vote[u].get(v, 0) + 1
for u, v in list(vote.items()):                        # الكلمةُ نفسُها بلا علامة الوقف في آخرها
    b = max(v, key=v.get)
    if u.endswith('\u06d6') and b.endswith('\u08cc'): vote.setdefault(u[:-1], {b[:-1]: 1})
x = {}; new = set(''.join(out)); 
for t in app['z']:
    for u in re.sub('[﴿﴾]', '', t).split():
        v = vote.get(u)
        if v: v = max(v, key=v.get)
        else:
            u0 = u.rstrip('\u06d6')                       # علامةُ وقفٍ في آخر آيةٍ من آيات الأذكار
            v = vote.get(u0); v = max(v, key=v.get) + '\u08cc' if v else None
            if not v:
                assert all(c in new for c in u), ('كلمةٌ بلا مقابل', u); continue
        if v != u: x[u] = v
js = 'window.WIRD_WARSH_KF=' + json.dumps({'v': '3.0', 'b': bas, 'bq': bq, 'a': out, 'x': x}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('wird_warsh_kf.js', 'w', encoding='utf8').write(js)
print('✓', len(out), 'آية ·', len(x), 'كلمةً في الأذكار ·', len(js.encode()) // 1024, 'KB'); 
