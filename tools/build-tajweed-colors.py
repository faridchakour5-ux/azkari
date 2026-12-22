#!/usr/bin/env python3
"""صلاتي — يبني tajweed_hafs.js: ألوانُ «المصحف الملوّن — حفص» وبطاقة التحفيظ (طلبُ فريد، 23 ديسمبر 2026).

  python3 tools/build-tajweed-colors.py <مجلّدٌ فيه حزمُ npm الثلاث مفكوكةً: tajweed-annotations/ tajweed-rules/ tajweed-schemes/ (كلٌّ فيه package/)>

المصدر (بياناتٌ فقط، CC BY 4.0، © Quranpedia — quran.ws): @quran.ws/tajweed-annotations 0.3.0 (مواضعُ الأحكام) و@quran.ws/tajweed-rules
و@quran.ws/tajweed-schemes (اصطلاحُ ألوان مصحف التجويد المطبوع، مدقَّقٌ على صفحاته). لا تُشغَّل شيفرةٌ من الحزم.
المواضعُ مقيسةٌ على نصٍّ بصمتُه في الحزمة؛ وهو نصُّ مجمع الملك فهد نفسُه إلّا رموزَ التنوين المتراكب وفراغَ ۞ و5 مواضع، فتُعاد كتابتُه من
wird_hafs.js وتُقابَل بصمتُه، ثم تُنقَل المواضعُ حرفًا حرفًا. النصُّ في التطبيق لا يتغيّر: الناتجُ مواضعُ وألوانٌ فقط.

التعديلاتُ على الاصطلاح (المتصفّحُ يرسم الحرفَ وعلاماته بلونٍ واحد؛ والأخيرةُ من جدول «الفروق المعلومة» في الحزمة نفسِها، على ما في المطبوع):
  • ما يُلوَّن في المطبوع علامةً وحدَها (ألفٌ صغيرة، تنوينُ إخفاء، ميمُ إقلاب) يُلوَّن معه حرفُه؛ إلّا تنوينَ الإدغام: لا يُلوَّن (رماديُّه «لا يُنطق» والحرفُ يُنطق).
  • الراءُ المنوّنةُ بالفتح أو الضمّ، والراءُ الساكنة بعد همزة وصل: مفخّمة. والراءُ آخرَ الآية بعد ياءٍ ساكنةٍ أو كسر: بلا لون (ترقَّق وقفًا).
  • ۦٓ في «يَسۡتَحۡيِۦٓ» ونحوها: مدّ.
الصيغة: لكلّ آيةٍ «البداية:اللون[+الطول]» بفواصل، والأرقامُ مواضعُ محارفَ في نصّ الآية؛ واللونُ فهرسٌ في HZ_TJ.c.
"""
import hashlib, json, os, re, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = sys.argv[1]; J = lambda p: json.load(open(os.path.join(D, p), encoding='utf-8'))
A = J('tajweed-annotations/package/uthmani-hafs.json'); S = J('tajweed-schemes/package/dar-al-maarifa.json')
hukum = {r['id']: r['hukum'] for r in J('tajweed-rules/package/rules.json')['rules']}
assert A['corpusVersion'] == S['corpusVersion']
W = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./wird_hafs.js');const W=window.WIRD_HAFS;process.stdout.write(JSON.stringify({s:W.sur.map(x=>x.i),a:W.a.map(x=>x.t)}))"]))
su = W['s'] + [len(W['a'])]; T = W['a']
ref = [(s + 1, i - su[s] + 1) for s in range(114) for i in range(su[s], su[s + 1])]
# ---- نصُّ القياس من نصّنا، ثم بصمتُه
M = {'\u08f0': '\u0657', '\u08f1': '\u065e', '\u08f2': '\u0656', '\u065c': '\u06ea', '\u06e3': '\u06dc', '\u00a0': ' '}
def edition(t, r):
    e = ''.join(M.get(c, c) for c in t); mp = list(range(len(t)))
    if r in ((27, 20), (36, 22)):                       # «ما لي» عندنا كلمتان، وفي نصّ القياس كلمة
        k = re.search('ما?\u064e?\u0627 \u0644\u0650', e).start(); k = e.index(' ', k); e = e[:k] + e[k + 1:]; mp.pop(k)
    if r == (35, 43):                                    # ئُ: محرفٌ واحدٌ في نصّ القياس، وياءٌ وهمزةٌ في نصّنا
        k = e.index('\u064a\u0654'); e = e[:k] + '\u0626' + e[k + 2:]; mp.pop(k + 1)
    return e, mp
E = [edition(t, r) for t, r in zip(T, ref)]
h = hashlib.sha256('\x01'.join(f'{s}:{v}\0{e[0]}' for (s, v), e in zip(ref, E)).encode()).hexdigest()
assert h == A['edition']['sha256'], 'بصمةُ النصّ لا تطابق'
# ---- الألوانُ والأحكام
COL = ['lazim', 'wajib', 'jaiz', 'two', 'grey', 'ghunnah', 'raa', 'qalqalah']
C = {'madd-lazim': 0, 'madd-wajib': 1, 'madd-jaiz': 2, 'madd-2': 3, 'madd-2-ya': 3, 'madd-2-waw': 3, 'silent-ya': 4, 'silent-al': 4, 'silent': 4, 'idgham': 4,
     'idgham-mutajanisain': 4, 'idgham-mutaqaribain': 4, 'iqlab': 4, 'idgham-tanween': None, 'ghunnah': 5, 'ghunnah-iqlab': 5, 'ghunnah-idgham': 5,
     'ghunnah-tanween': 5, 'ghunnah-iqlab-tanween': 5, 'raa-tafkheem': 6, 'qalqalah': 7}
assert set(C) == {c['id'] for c in S['classes']}
byrule, byh = {}, {}
for c in S['classes']:
    for r in c.get('rules', []): byrule.setdefault(r, []).append(c)
    for x in c.get('hukums', []): byh.setdefault(x, []).append(c)
isb = lambda c: 0x621 <= ord(c) <= 0x64a or c in '\u0671\u06e5\u06e6'       # الواوُ والياءُ الصغيرتان تُرسَمان وحدَهما؛ والكشيدةُ حاملٌ
WQ = '\u06d6\u06d7\u06d8\u06da\u06db\u06e9\u06de'
def cells(t):
    o = []
    for i, ch in enumerate(t):
        if isb(ch): o.append([i, i + 1])
        elif o and ch not in ' \u00a0' + WQ and o[-1][1] == i: o[-1][1] = i + 1
    return o
res = []; stat = [0] * 8; extra = {'راء منوّنة': 0, 'راء بعد وصل': 0, 'راء وقف': 0, 'صلة': 0}
for i, (t, r) in enumerate(zip(T, ref)):
    e, mp = E[i]; cl = cells(t); own = {}
    for k, (a, b) in enumerate(cl):
        for q in range(a, b): own[q] = k
    best = {}
    def put(k, p, c):
        if k not in best or p < best[k][0]: best[k] = (p, c)
    for sp in A['spans'].get('%d:%d' % r, []):
        rid = A['ruleIds'][sp[2]]; fs, fe = (sp[3], sp[4]) if len(sp) > 3 else (sp[0], sp[1])
        pos = [mp[q] for q in range(fs, fe) if q < len(mp)]
        ks = []
        for q in pos:
            k = own.get(q)
            if k is not None and k not in ks: ks.append(k)
        if not ks: continue
        for c in byrule.get(rid) or byh.get(hukum.get(rid), []):
            tg = c.get('target', 'focus'); kk = ks[:1] if tg == 'focus-first' else ks[-1:] if tg == 'focus-last' else ks
            tx = ''.join(t[cl[k][0]:cl[k][1]] for k in kk)
            if c.get('letters') and not any(x in tx for x in c['letters']): continue
            if c.get('exceptLetters') and any(x in tx for x in c['exceptLetters']): continue
            if c.get('exceptWordEnd'):
                z = cl[kk[-1]][1]
                if not t[z:].lstrip(WQ) or t[z:].lstrip(WQ)[0] in ' \u00a0': continue
            if C[c['id']] is None: continue
            for k in kk: put(k, c['priority'], C[c['id']])
    # ---- ما نقص الاصطلاحُ عن المطبوع (انظر أعلاه)
    for k, (a, b) in enumerate(cl):
        x = t[a:b]
        if x[0] == '\u0631' and re.search('[\u064b\u064c\u08f0\u08f1]', x): put(k, 14, 6); extra['راء منوّنة'] += 1
        if x[0] == '\u0631' and '\u06e1' in x and k and t[cl[k - 1][0]] == '\u0671': put(k, 14, 6); extra['راء بعد وصل'] += 1
        if x[0] in '\u06e5\u06e6' and '\u0653' in x and k not in best: put(k, 1, 1); extra['صلة'] += 1
    k = len(cl) - 1
    if t[cl[k][0]] == '\u0631' and best.get(k, (0, 0))[1] == 6 and not re.search('[\u064b\u08f0]', t[cl[k][0]:cl[k][1]]):
        q = t[cl[k - 1][0]:cl[k - 1][1]]
        if '\u0650' in q or (q[0] == '\u064a' and not re.search('[\u064e\u064f]', q)): del best[k]; extra['راء وقف'] += 1
    run = []
    for k in sorted(best):
        a, b = cl[k]; c = best[k][1]; stat[c] += 1
        if run and run[-1][1] == c and run[-1][0] + run[-1][2] == a: run[-1][2] += b - a
        else: run.append([a, c, b - a])
    res.append(','.join(f'{a}:{c}' + (f'+{n}' if n > 1 else '') for a, c, n in run))
js = ('/* صلاتي — ألوانُ المصحف الملوّن (حفص). المصدر: Quran Tajweed (quran.ws) © Quranpedia، رخصة CC BY 4.0، بتعديلاتٍ مذكورةٍ في '
      'tools/build-tajweed-colors.py؛ يُولَّد به ولا يُحرَّر يدويًّا */\nwindow.HZ_TJ=' + json.dumps({'c': COL, 'v': res}, separators=(',', ':')) + ';\n')
open('tajweed_hafs.js', 'w', encoding='utf-8').write(js)
print('✓ tajweed_hafs.js', len(js) // 1024, 'KB · آياتٌ بلا لون', [ref[i] for i, x in enumerate(res) if not x]); print(dict(zip(COL, stat)), extra)
# ---- مقابلةٌ بتدقيق الحزمة على صفحات المطبوع
if len(sys.argv) > 2:
    au = J('tajweed-schemes/package/audit/dar-al-maarifa.json'); ok = bad = 0
    B = lambda x: re.sub('[^\u0621-\u064a\u0671]', '', x)            # المطابقةُ بالحروف وحدَها، لكلّ مواضع الكلمة في الآية
    for cid, c in au['classes'].items():
        want = C.get(cid)
        for q in c['checks']:
            s, v = map(int, q['ayah'].split(':')); i = su[s - 1] + v - 1; t = T[i]; cols = {}
            for r in res[i].split(','):
                m = re.match(r'(\d+):(\d)(?:\+(\d+))?', r)
                if m:
                    for z in range(int(m[1]), int(m[1]) + int(m[3] or 1)): cols[z] = int(m[2])
            got = []; p = 0
            for w in re.split('([ \u00a0]+)', t):
                if B(w) and B(w) in (B(q['word']), B(q['word'].split(' ')[0])): got.append(sorted({cols[z] for z in range(p, p + len(w)) if z in cols}))
                p += len(w)
            good = want is None or any(want in g for g in got); ok += good; bad += not good
            if not good: print('  فرق', cid, q['ayah'], q['word'], q['verdict'], [[COL[x] for x in g] for g in got], {k: v for k, v in q.items() if k not in ('page', 'ayah', 'word', 'verdict')})
    print('تدقيق: موافق', ok, 'مخالف', bad)
