#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
مصحفُ المدينة (مجمع الملك فهد، الإصدار 3.0) بنصّه كما نشره المجمعُ في موقعه ← wird_warsh_kf.js، وحفص ← wird_hafs.js نفسُه

    python3 tools/build-mushaf-kf.py <warsh-3.0.zip أو hafs-3.0.zip>   # من https://qurancomplex.gov.sa/files/fonts/

يتحقّق من بصمة الملفّ المنشورة في موقع المجمع، ويقرأ وثيقةَ النصّ (docx) ويقسمها على أرقام الآيات فيها حرفًا بحرف:
لا يُغيَّر حرفٌ ولا علامة، وإنّما تُحذف فواصلُ الأسطر وعناوينُ السور والبسملةُ (تُحفظ وحدَها) وأرقامُ الآيات.
ويفشل إن لم يكن العددُ والترقيمُ كما في مصحف التطبيق بالرواية نفسِها (ورش 6214، حفص 6236).
x: كلماتُ آيات الأذكار (data.js) بترميز التطبيق ← الكلمةُ نفسُها في نصّ المجمع.
"""
import hashlib, io, json, os, re, subprocess, sys, zipfile
import xml.etree.ElementTree as ET
SHA = {'e5d46d18336b16eb8d8e3a2585ed5cb7fe9c91b9149a43d7b319069c43fb0777': 'warsh', 'db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29': 'hafs'}
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
raw = open(sys.argv[1], 'rb').read()
RIW = SHA.get(hashlib.sha256(raw).hexdigest())
assert RIW, 'البصمةُ لا تطابق المنشورةَ في موقع المجمع'
N = {'warsh': 6214, 'hafs': 6236}[RIW]; WAQF = {'warsh': '\u06d6', 'hafs': None}[RIW]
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
app = json.loads(subprocess.check_output(['node', '-e', "const R='%s',G='WIRD_%s';" % (RIW, RIW.upper()) + r"""
const w={};global.window=w;require('./wird_'+R+'.js');require('./data.js');
const m=/const AYA_MAWQUT=(\{.*?\});/.exec(require('fs').readFileSync('app.js','utf8'));
process.stdout.write(JSON.stringify({a:w[G].a.map(x=>x.t),sur:w[G].sur,z:Object.values(w.AZKAR).flat().filter(z=>z[R]).map(z=>z[R]).concat([JSON.parse(m[1])[R]])}));"""]))
sk = lambda t: re.sub('[\u064b-\u065f\u0670\u06d6-\u06ed\u06e1\u0640\u0887\u0888\u08c9-\u08ff]', '', re.sub('[\u0870-\u0882\u0671]', 'ا', t))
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
    if si != 8 and not (si == 0 and RIW == 'hafs'):         # في حفص البسملةُ آيةُ الفاتحة الأولى
        assert [sk(x) for x in w[:4]] == ['بسم', 'الله', 'الرحمن', 'الرحيم'], w[:4]
        bas.append(' '.join(w[:4])); ay[0] = ' '.join(w[4:])
    out += ay
assert len(out) == N, len(out)
bs = {b: bas.count(b) for b in bas}; print('البسملة:', bs)
# استثناءاتُ البسملة كما في الوثيقة: في ورش علامةُ وقفٍ قبل 4 سور، وفي حفص شدّةُ الباء قبل التين والقدر (إدغامٌ بآخر ما قبلهما)
sn = [i for i in range(1, 115) if i != 9 and not (i == 1 and RIW == 'hafs')]; assert len(sn) == len(bas)
base = max(bs, key=bs.get); bx = {k: b for k, b in zip(sn, bas) if b != base}; bas = base; print('استثناء:', bx)
assert len(bx) == {'warsh': 4, 'hafs': 2}[RIW]
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
hd = lambda t: re.sub('[^\u0621-\u064a]', '', sk(t).replace('ى', 'ي').replace('آ', 'ا').replace('أ', 'ا').replace('إ', 'ا').replace('ئ', 'ي').replace('ؤ','و')).replace('ء', '')
bad = [(i, a, b) for i, (a, b) in enumerate(zip(app['a'], out)) if hd(a) != hd(b)]
for x in bad: print('فرقُ حروفٍ:', x)
vote = {}
for a, b in list(zip(app['a'], out)) + ([('بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ', bas)] if RIW == 'warsh' else []):
    p, q = norm(a).split(' '), norm(b).split(' ')
    if len(p) == len(q):
        for u, v in zip(p, q): vote.setdefault(u, {}); vote[u][v] = vote[u].get(v, 0) + 1
for u, v in list(vote.items()):                        # الكلمةُ نفسُها بلا علامة الوقف في آخرها
    b = max(v, key=v.get)
    if WAQF and u.endswith('\u06d6') and b.endswith('\u08cc'): vote.setdefault(u[:-1], {b[:-1]: 1})
x = {}; new = set(''.join(out)); 
for t in app['z']:
    for u in re.sub('[﴿﴾]', '', t).split():
        v = vote.get(u)
        if v: v = max(v, key=v.get)
        else:
            u0 = u if not WAQF else u.rstrip('\u06d6')                       # علامةُ وقفٍ في آخر آيةٍ من آيات الأذكار
            v = vote.get(u0); v = max(v, key=v.get) + '\u08cc' if v and WAQF else None
            if not v:
                assert all(c in new for c in u), ('كلمةٌ بلا مقابل', u); continue
        if v != u: x[u] = v
if RIW == 'hafs':                                       # حفص: النصُّ يُكتب في wird_hafs.js نفسِه (خطُّ المجمع يرسمه وحدَه)
    p = 'wird_hafs.js'; it = iter(out); s = open(p, encoding='utf8').read()
    s, n = re.subn(r'\{"t":"[^"]*"', lambda m: '{"t":"' + next(it) + '"', s); assert n == N
    open(p, 'w', encoding='utf8').write(s); print('✓ wird_hafs.js', n, 'آية · كلماتُ أذكارٍ بترميزٍ آخر:', x); sys.exit()
js = 'window.WIRD_' + RIW.upper() + '_KF=' + json.dumps({'v': '3.0', 'b': bas, 'bx': bx, 'a': out, 'x': x}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('wird_' + RIW + '_kf.js', 'w', encoding='utf8').write(js)
print('✓', len(out), 'آية ·', len(x), 'كلمةً في الأذكار ·', len(js.encode()) // 1024, 'KB'); 
