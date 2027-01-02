# day.py <رقم اليوم في daily.json، من 0>: يكتب jobs.json في مجلّد العمل ثم ينزّل ويضبط ويفحص ويصنع المصغّرات.
# ثم: bash lane.sh <الأسماء> ← chk.py ← الرفع (README: «السورُ الأربع في اليوم»).
import json,sys,os,subprocess as S
sys.argv,n=[sys.argv[0]],int(sys.argv[1]); D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from plan import Q,P
J=[[q,Q[q][0],Q[q][1],Q[q][2],Q[q][3],[s]] for q,s in P['days'][n]]; json.dump(J,open('jobs.json','w'),ensure_ascii=False)
K=[f'{q}-{s:03d}' for q,s in P['days'][n]]; print(K); py=sys.executable
S.run([py,D+'/get.py'],check=True); S.run(['node',D+'/prep.cjs'],check=True); S.run([py,D+'/align.py',*K],check=True)
NOTE={'minshawi':'المصحف المجوَّد','murattal':'المصحف المرتَّل'}
for k in K:
    q=k.split('-')[0]
    if q in NOTE: d=json.load(open(k+'/cfg.json')); d['note']=NOTE[q]; json.dump(d,open(k+'/cfg.json','w'),ensure_ascii=False)
p=[S.Popen(['node',D+'/video.mjs','test',k,'1,5']) for k in K]; [x.wait() for x in p]
p=[S.Popen(['node',D+'/thumb.mjs','x',k,k+'-t.jpg']) for k in K]; [x.wait() for x in p]
