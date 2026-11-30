#!/usr/bin/env python3
"""خريطةُ الآيات بين ورش وحفص لتحويل علامتَي الموضع (التلاوة/التحفيظ) عند تبديل الرواية.
تُقتطَع من TAFSIR_W2H في tafsir.js (فهرسُ آية ورش ← فهرسُ آية حفص، والآيةُ المقسومةُ مدًى) لئلّا يُحمَّل ملفُّ التفسير (2.8MB) لأجلها.
  python3 tools/build-riwmap.py   → riwmap.js
"""
import re, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'tafsir.js').read_text(encoding='utf-8')
a = json.loads(re.search(r'TAFSIR_W2H\s*=\s*(\[.*?\]);', s, re.S).group(1))
assert len(a) == 6214, len(a)
out = ('/* صلاتي — خريطةُ آيات ورش ← حفص (فهارسُ من 0) لتحويل علامة الموضع عند تبديل الرواية؛ '
       'تُولَّد بـ tools/build-riwmap.py من tafsir.js ولا تُحرَّر يدويًّا */\n'
       'window.RIW_W2H=' + json.dumps(a, separators=(',', ':')) + ';\n')
(root / 'riwmap.js').write_text(out, encoding='utf-8')
print('✓ riwmap.js', len(a), 'آية ورش،', len(out), 'بايت')
