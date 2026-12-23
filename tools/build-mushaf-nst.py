#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مصحفُ حفص بالخطّ الأرديّ (نستعليق) من مجمع الملك فهد — يولّد wird_hafs_nst.js (طلبُ فريد، 24 ديسمبر 2026).

    python3 tools/build-mushaf-nst.py <hafs-nastaliq-0.10.zip>        (يحتاج: pip install olefile)

المصدر: https://qurancomplex.gov.sa/files/fonts/hafs-nastaliq-0.10.zip — تُطابَق بصمتُه المنشورةُ في صفحة الخطّ في موقع المجمع.
• النصُّ يُقرأ من وثيقة المجمع (Word) حرفًا بحرف ويُقسَم على أرقام الآيات فيها. لا يُحذَف منه إلّا: أرقامُ الآيات (يكتبها التطبيقُ في دوائره)،
  وفواصلُ الأسطر، وعناوينُ السور والبسملةُ قبلها، وزخرفةُ نهاية البسملة (U+0600). وعلامةُ الوقف التي تلي الرقمَ (تُرسم فوقه) تُحفَظ في w.
• «وَ» في آخر سطرٍ بلا فراغٍ بعدها موصولةٌ بالكلمة في أوّل السطر التالي (كلمةٌ واحدة).
• الخطُّ يُنسخ كما هو (الرخصةُ تمنع تعديلَه وتسمح باستعماله وتوزيعه).
• الألوان: من tajweed_hafs.js (الروايةُ نفسُها)، تُنقَل حرفًا إلى حرفٍ بمحاذاة الحروف في كلّ آية، ولا يُلوَّن ما لم يُحاذَ.
ويفشل إن اختلف عددُ الآيات أو اختلفت كلمةٌ عن حفص في حروفها (بعد إسقاط فروق الإملاء بين الرسمين)."""
import sys, re, json, struct, hashlib, zipfile, io, os, difflib, collections
import olefile
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHA = '56543ae78f1792b6b8911ba57dd70fb542a311ac0339b1f85563ff446d021442'
raw = open(sys.argv[1], 'rb').read()
if hashlib.sha256(raw).hexdigest() != SHA: sys.exit('✗ البصمةُ لا تطابق المنشورةَ في موقع المجمع')
z = zipfile.ZipFile(io.BytesIO(raw)); nm = lambda e: next(n for n in z.namelist() if n.endswith(e))

# ── نصُّ وثيقة Word الثنائيّة من جدول القطع (piece table)
o = olefile.OleFileIO(io.BytesIO(z.read(nm('.doc')))); W = o.openstream('WordDocument').read()
T = o.openstream('1Table' if struct.unpack_from('<H', W, 10)[0] & 0x200 else '0Table').read()
p = 34 + struct.unpack_from('<H', W, 32)[0] * 2; ccp = struct.unpack_from('<i', W, p + 2 + 12)[0]
p += 2 + struct.unpack_from('<H', W, p)[0] * 4 + 2; fc, lcb = struct.unpack_from('<II', W, p + 33 * 8); clx = T[fc:fc + lcb]; i = 0
while clx[i] == 1: i += 3 + struct.unpack_from('<h', clx, i + 1)[0]
n = struct.unpack_from('<I', clx, i + 1)[0]; P = clx[i + 5:i + 5 + n]; k = (n - 4) // 12; cps = struct.unpack_from('<%di' % (k + 1), P, 0); out = []
for j in range(k):
    f = struct.unpack_from('<I', P, 4 * (k + 1) + 8 * j + 2)[0]; m = cps[j + 1] - cps[j]
    if f & 0x40000000: a = (f & 0x3fffffff) // 2; out.append(W[a:a + m].decode('cp1252'))
    else: out.append(W[f:f + 2 * m].decode('utf-16le'))
t = ''.join(out)[:ccp]; t = t[t.index('سُوْرَةُ الْفَاتِحَةِ'):]

wh = open(os.path.join(ROOT, 'wird_hafs.js'), encoding='utf-8').read(); D = json.loads(re.search(r'=\s*(\{.*\});?\s*$', wh, re.S)[1])
H = [a['t'] for a in D['a']]; starts = {s['i'] for s in D['sur']}
DIG = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'); LET = 'ء-غف-ي'
A, MK, bas, last, no = [], {}, None, 0, 0
for m in re.finditer(r'[٠-٩]+', t):
    x = t[last:m.start()]; last = m.end(); idx = len(A); no = 1 if idx in starts else no + 1
    if int(m[0].translate(DIG)) != no: sys.exit('✗ رقمُ آيةٍ على غير ترتيبه: %d' % idx)
    q = re.match(r'^([^%s\s]*)' % LET, x)                      # علامةُ الآية السابقة: تلي رقمَها مباشرةً
    if q[1]:
        if not A: sys.exit('✗ علامةٌ قبل أوّل آية')
        MK[idx - 1] = q[1]
    x = x[q.end():]
    if idx in starts:
        L = [l.strip() for l in re.split(r'[\r\f]', x) if l.strip()]
        if not L[0].startswith('سُوْ') and not L[0].startswith('سُو'): sys.exit('✗ عنوانُ سورةٍ غيرُ متوقَّع: ' + L[0])
        if idx and '\u0600' in L[1]: bas = bas or L[1].replace('\u0600', '').strip(); L = L[2:]
        else: L = L[1:]
        x = ' \r'.join(L) if idx == 0 or True else x
    x = x.replace('\f', '')
    x = re.sub(r'(^|(?<=\s))(وَ|وَّ) ?\r', r'\2', x)              # «وَ» آخرَ السطر: جزءٌ من الكلمة التالية
    A.append(re.sub(r'\s+', ' ', x.replace('\r', ' ')).strip())
tail = re.match(r'[^%s\s]*' % LET, t[last:])[0]
if tail: MK[len(A) - 1] = tail
# فراغاتٌ سقطت أو زادت في الوثيقة (فراغٌ لا حرف): قوبلت بمصحف المجمع نفسِه برواية حفص
for i, a, b in ((4264, ' مَامِ', ' مَا مِ'), (4268, 'وَنَاٰبِ', 'وَنَاٰ بِ'), (5127, 'ا نِعَتُ', 'انِعَتُ'), (5744, 'وَ لِاَنْعَامِ', 'وَلِاَنْعَامِ')):
    if A[i].count(a) != 1: sys.exit('✗ موضعُ الفراغ تغيّر: %d %d %r' % (i, len(A), A[i]))
    A[i] = A[i].replace(a, b)
if len(A) != 6236: sys.exit('✗ عددُ الآيات %d' % len(A))

# ── المقابلةُ مع حفص: الحروفُ وحدَها، بلا فروق الإملاء بين الرسمين (الهمزاتُ والألفُ الصغيرة والياءُ والواو)
B = re.compile('[\u0621-\u063a\u0641-\u064a\u0671]'); X = {'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'}
def cl(s):
    o = []
    for i, c in enumerate(s):
        if B.match(c) and c != 'ـ': o.append([X.get(c, c), i, i + 1])
        elif o and c != ' ' and not '\ufd40' <= c <= '\ufdff': o[-1][2] = i + 1
    return o
core = lambda s: ''.join(c for c, *_ in cl(s) if c not in 'اءيو')
bad = [i for i in range(6236) if core(H[i]) != core(A[i])]
seg = [i for i in range(6236) if [core(w) for w in H[i].split() if core(w)] != [core(w) for w in A[i].split() if core(w)]]
print('آياتٌ تختلف حروفُها عن حفص: %d · آياتٌ يختلف تقسيمُ كلماتها: %d' % (len(bad), len(seg)))
if '--show' in sys.argv:
    for i in bad[:40]: print('  حروف', i, H[i][:90], '⟷', A[i][:90])
    for i in seg[:60]:
        a, b = H[i].split(), A[i].split(); s = difflib.SequenceMatcher(None, [core(w) for w in a], [core(w) for w in b], False)
        print('  كلمات', i, [(' '.join(a[q[1]:q[2]]), ' '.join(b[q[3]:q[4]])) for q in s.get_opcodes() if q[0] != 'equal'][:3])
# الجنّ 16: «وَأَلَّوِ» في مصحف المدينة و«وَاَنْ لَّوِ» في هذا الرسم — من المواضع المختلَف في قطعها ووصلها، فيبقى كما في الوثيقة.
# ومثلُه قطعُ «أين ما/كلّ ما/فما ذا» ووصلُها وفراغُ «اَوَ» قبل ما بعدها (OKSEG).
OKSEG = {457, 570, 583, 1395, 2716, 3023, 3804, 5026, 5462}
if bad != [5462] or set(seg) - OKSEG: sys.exit('✗ اختلافٌ غيرُ معروف: %s %s' % (bad, sorted(set(seg) - OKSEG)))

# ── الألوان
tj = json.loads(re.search(r'HZ_TJ=(\{.*\});?\s*$', open(os.path.join(ROOT, 'tajweed_hafs.js'), encoding='utf-8').read(), re.S)[1]); C, V, st, miss = tj['c'], [], collections.Counter(), []
for i in range(6236):
    a, b = cl(H[i]), cl(A[i]); M = {}
    for op in difflib.SequenceMatcher(None, [x[0] for x in a], [x[0] for x in b], False).get_opcodes():
        if op[0] == 'equal':
            for q in range(op[2] - op[1]): M[op[1] + q] = op[3] + q
    for q, x in enumerate(a):                                    # ألفُ المدّ في حفص تُكتب هنا صغيرةً فوق حرفها (تُكَذِّبٰنِ): لونُها على ذلك الحرف
        if q not in M and x[0] in 'اء' and q - 1 in M and '\u0670' in A[i][b[M[q - 1]][1]:b[M[q - 1]][2]]: M[q] = M[q - 1]
    R = {}
    for sp in (tj['v'][i] or '').split(','):
        m = re.match(r'^(\d+):(\d+)(?:\+(\d+))?$', sp)
        if not m: continue
        s, e, c = int(m[1]), int(m[1]) + int(m[3] or 1), int(m[2]); hit = [q for q, x in enumerate(a) if x[1] < e and x[2] > s]
        for q in hit:
            if q in M: R.setdefault(M[q], c); st['ok'] += 1
            else: st['miss'] += 1; miss.append((i, C[c], H[i][max(0, s - 8):e + 6]))
    V.append(','.join('%d:%d%s' % (b[q][1], R[q], '' if b[q][2] - b[q][1] == 1 else '+%d' % (b[q][2] - b[q][1])) for q in sorted(R)))
    if i in (1414, 1454):                                       # «آٰلْـٰٔنَ» (يونس 51 و91): مدٌّ لازمٌ على «آٰ» كما في حفص (ءَآلۡـَٰٔنَ)، تُكتب هنا حرفًا واحدًا
        w = re.search('[ءاآ][ءا\u064b-\u0658\u0670]*(?=ل\u0652\u0640)', A[i]); s, e = w.span(); L = [r for r in V[-1].split(',') if r and not s <= int(r.split(':')[0]) < e] + ['%d:%d+%d' % (s, C.index('lazim'), e - s)]
        V[-1] = ','.join(sorted(L, key=lambda r: int(r.split(':')[0]))); st['ok'] += 1; st['miss'] -= 1
print('الألوان: نُقل %d حرفًا، وبقي %d بلا لون' % (st['ok'], st['miss']))
if '--show' in sys.argv: print(collections.Counter(m[1] for m in miss)); [print('  ', m) for m in miss[:70]]

js = '/* صلاتي — مصحفُ حفص بالخطّ الأرديّ (نستعليق): نصُّ وثيقة مجمع الملك فهد (hafs-nastaliq-0.10) حرفًا بحرف؛ يُولَّد بـ tools/build-mushaf-nst.py ولا يُحرَّر يدويًّا.\n   w: علامةُ الوقف التي تُرسم فوق رقم الآية. tj: ألوانُ tajweed_hafs.js (quran.ws © Quranpedia، CC BY 4.0) منقولةٌ حرفًا إلى حرف */\nwindow.WIRD_NST=' + \
    json.dumps({'b': bas, 'a': A, 'w': MK, 'tj': {'c': C, 'v': V}}, ensure_ascii=False, separators=(',', ':')) + ';\n'
if re.search('[٠-٩۰-۹]', js): sys.exit('✗ رقمٌ غيرُ لاتينيّ')
open(os.path.join(ROOT, 'wird_hafs_nst.js'), 'w', encoding='utf-8').write(js)
font = z.read(nm('.otf')); fn = 'fonts/kfgqpc-nastaliq-%s.otf' % hashlib.sha1(font).hexdigest()[:8]; open(os.path.join(ROOT, fn), 'wb').write(font)
# المقابلةُ الأخيرة: محارفُ الوثيقة = محارفُ الملفّ بترتيبها (بعد ردّ الأرقام والعناوين)
flat = lambda s: re.sub(r'\s', '', s); doc = flat(re.sub(r'[٠-٩]', '', t)); mine = ''.join(flat(A[i]) + MK.get(i, '') for i in range(6236)); heads = len(doc) - len(mine)
it = iter(doc); ok = all(c in it for c in mine)
print('✓ wird_hafs_nst.js %d بايت · %s · %d علامةً فوق الأرقام · محارفُ الآيات في الوثيقة بترتيبها: %s (الباقي عناوينُ وبسملات: %d محرفًا)' % (len(js.encode()), fn, len(MK), ok, heads))
