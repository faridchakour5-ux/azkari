#!/usr/bin/env python3
"""قائمةُ تسجيلات الدعاة (duat.js) — التسجيلاتُ عاليةُ الجودة وحدَها (أمرُ فريد، 24 ديسمبر 2026).

  python3 tools/build-duat.py <مجلّدُ عمل> [--probe | --ogg]     # يحتاج numpy وffmpeg؛ --ogg: علامةُ النسخة الأخفّ وحدَها
يقرأ من أرشيف الإنترنت موادَّ منتقاةً باليد (ITEMS)، ويُبقي الملفَّ إن اجتمع فيه:
  • 110 ك.ب/ث فأكثر (90 لـm4a)، وثلاثُ دقائقَ فأكثر، وصوتٌ لا فيديو؛
  • وصوتٌ واسعٌ حقًّا: تُؤخذ عيّنةٌ من وسط كلّ ملفّ ويُقاس أعلى تردّدٍ فيها، فكثيرٌ من ملفّات «128» و«320» أصلُها 32 نُفخ حجمُه؛
  • واسمٌ عربيّ (أو رقمٌ في سلسلةٍ معروفة)، ليس تلاوةً ولا نشيدًا ولا لداعيةٍ آخر، ولا في سياسةٍ أو ردٍّ على شخص.
القياساتُ تُحفظ في مجلّد العمل (m/ وsp/) فلا تُعاد. --probe يجلب ما نقص منها."""
import sys, os, re, json, html, random, subprocess, unicodedata, urllib.request, urllib.parse, concurrent.futures as cf
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# (معرّفُ المادّة، اسمُ المجموعة، خيارات): n = الاسمُ «n رقم» من ترقيم الملفّات؛ all = سلسلةٌ متتابعة لا تُنقَص؛ cap = أقصى عدد؛ bw = أدنى تردّد
ITEMS={
 'kamali':[('SaidAlKamaliKhotab','خُطبٌ ودروس',{}),('alkamali-jomo3a','خُطبُ الجمعة',{}),('mohadarat.alkamali','خُطبٌ ودروس',{}),('20-..','سيرة الحبيب ﷺ',{'all':1,'seq':1,'x':[(r'^(?:سلسلة )?سيرة الحبيب\s*[-:]?\s*(\d+)\s*[-:]*\s*',r'\1 - ')]}),
   ('saidalkamli','قصصٌ وعِبر',{}),('0122a11','شرح أحاديث الموطأ',{'seq':1,'only':'الحديث','x':[(r'^شرح موطأ الإمام مالك\s*','')]}),('al-mowataa_Mp3','مجالس الموطأ',{'n':'الدرس','all':1})],
 'awadi':[('2024_20250102','قصص الأنبياء',{'seq':1,'all':1}),('nordarby_20151018_2025','السيرة النبوية',{'seq':1,'all':1,'x':[(r'^السيرة النبوية\s*','')]}),('Ya-Allah_Nabil-3awadee-mp3','يا الله',{'seq':1,'all':1,'x':[(r'\s*برنامج يا الله|\(\s*يا الله\s*\)',''),(r'\(\s*حلقة إيمانية\s*\)','')]}),
   ('HalYastawian-QN','هل يستويان؟',{'all':1}),('Fadhael_sheikhNabilAl3awadhy','سلسلة فضائل',{'n':'الحلقة','all':1}),('Nabil-3awadi_Mawsoa-mp3','محاضراتٌ ودروس',{'cap':150})],
 'shaarawi':[('moharram1000_gmail_07','أحاديث قدسية',{'seq':1,'all':1,'x':[(r'^أحاديث قدسية\s*-\s*','')]}),('the-faith-meeting-program*','لقاء الإيمان',{'all':1,'seq':1,'x':[(r'^برنامج لقاء الإيمان\s*','')]}),('y-2mate.com-102110','تفسير سورة الكهف',{'all':1,'seq':1,'two':1,'x':[(r'^تفسير سورة الكهف\s*|\s*من سورة الكهف','')]}),('smsbilal_gmail_20180728','خواطر في التفسير',{'all':1}),
   ('ELSHARAWY.TAFSER*','EP',{'all':1})],
 'kishk':[('way_G5','مختارات',{}),('Abdul_Hamid_Kishk','خُطبٌ ودروس',{'cap':260,'bw':6800,'only':'كشك','x':[(r'^[اأ](?:جمل|قوى|قوي)\s+(?:ال)?(?:خطب|دروس)\S*(?:\s+المؤثرة)?\s*[-–]?\s*','')]})],
 'hassan':[('A2imat-alhoda_Mohamed-Hassan-MP3','أئمّة الهدى',{'all':1,'x':[(r'^أئمة الهدى ومصابيح الدجى\s*[-–]?\s*','')]}),('Fadfada_Mohamed-Hassan-mp3','فضفضة',{'all':1,'x':[(r'\s*«\s*فضفضة\s*»','')]}),('Doros-Mohima_Mohamed-Hassan-mp3','الدروس المهمّة',{'all':1}),('2929MohamedHassan','أحداث النهاية',{'seq':1,'all':1,'x':[(r'^أحداث النهاية\s*','')]}),
   ('Khotab_Moahamed-Hassan-mp3','خُطبُ الجمعة',{'cap':150}),('Mohamed-Hassan_Mawsoa-mp3','محاضراتٌ ودروس',{'cap':150})],
 'yaqub':[('Khotab_Hesin-Yaqob-mp3','خُطبُ الجمعة',{}),('Seer-Sa3ada_hesin-Yaqob-mp3','سرّ السعادة',{'all':1,'seq':1,'x':[(r'^سر السعادة\s*','')]}),('qesat-9olob_Hesin-Yaqob-mp3','قصّة القلوب',{'all':1,'seq':1,'x':[(r'\s*«\s*قصة القلوب\s*»',' -')]}),('Islamic_Tape-766_uP_bY_mUSLEm','كيف وأخواتها',{'all':1,'x':[(r'^كيف و\s*[أا]خواتها\s*(?=\D)','')]}),
   ('Islamic_Tape-759_uP_bY_mUSLEm','فضفضة',{'x':[(r'^فضفضة\s+(?=[\u0600-\u06ff])','')]}),('way_44_20160630','محاضرات',{}),('y-2mate.com-21-1434','خُطبُ الجمعة',{})],
 'huwayni':[('aa_12_20161128','زهر الفردوس',{}),('aa_12_20161001','زهر الفردوس',{}),('way_134','أصداف اللؤلؤ',{'seq':1}),('Nobala_Howayni-mp3','النبلاء',{'all':1,'x':[(r'^النبلاء\s*-\s*',''),(r' (\d) (\d)$',r' (\1 من \2)')]}),('Taysir3olomAlhadith-QN','تيسير علوم الحديث',{'all':1}),
   ('Solem-Saud_Howaini_uP_bY_mUSLEm','سلّم الصعود',{'n':'الدرس','all':1}),('Islamic_Tape-752_uP_bY_mUSLEm','فضفضة',{'x':[(r'^فضفضة\s+(?=[\u0600-\u06ff])','')]}),('aa_2_677','مختارات',{}),('y-2mate.com_20210517','خُطبُ الجمعة',{'cap':110})],
 'abdelkafi':[('Safwat_Assafwa_Mp3_H.Q_up-by-muslem','صفوة الصفوة',{'all':1}),('mawsoa-mp3_Omar-abdlkafee','خُطبٌ ومحاضرات',{'cap':200}),('04_20191014','القرآن والإنسان',{'n':'الحلقة','all':1}),('y-2mate.com-20-2014','دروسٌ رمضانيّة',{})],
 'nabulsi':[('y-2mate.com_20210519','خُطبُ الجمعة',{'x':[(r'^(?:\d+\s+)*',''),(r'^الخطبة رقم \d+ تاريخ [\d/ ]+',''),(r'^خطبة الجمعة\s+','')]}),('y-2mate.com_20210408_1208','سِيَر الصحابة',{'x':[(r'^قصة (?:الصحابي سيدنا|الصحابية السيدة)\s*',''),(r'^سيدنا\s*','')]}),('y-2mate.com_20210408_1317','سِيَر التابعين',{'x':[(r'^قصة التابعي سيدنا\s*','')]}),('aa_119','دُرر',{'x':[(r'^درر 2\s*','')]}),('y-2mate.com_20210420','الإعجاز العلميّ',{'x':[(r'^(?:ال)?[إا]عجاز العلمي\s*(?:في|لل)?\s*','')]}),('Tasfeer-Nabulsi','تفسير القرآن',{'cap':260,'x':[(r'^[\s-]*تفسير\s+',''),(r'\(\s*(\d+)\s+(\d+)\s*\)$',r'(\1 من \2)')]})],
 'arifi':[('y-2mate.com_20210416','السيرة النبوية',{}),('Islamic_Tape-758_uP_bY_mUSLEm','نهاية العالم',{'all':1}),('y-2mate.com-l','خُطبُ الجمعة',{}),('y-2mate.com-27_202104','شرح صحيح البخاري',{'seq':1,'x':[(r'\s*شرح مختصر صحيح البخاري','')]}),('Aln3b14','النبأ العظيم',{'seq':1,'all':1,'x':[(r'\s*-\s*النبأ العظيم$','')]}),
   ('Al-erfe_Mawsoa-mp3','محاضراتٌ ودروس',{'cap':150})],
 'qarni':[('Daawa_Lel_Farah-2_uP_bY_mUSLEm','دعوةٌ للفرح',{'all':1}),('Essirra_Al_Mohamadia','السيرة المحمّديّة',{'n':'الحلقة','all':1}),('way_126_20160520','تغريداتٌ قرآنيّة',{'seq':1,'all':1,'x':[(r'^برنامج تغريدات قرآنية\s*ح?\s*0*',''),(r'(\D)(\d)$',r'\1 (\2)')]}),('20231227_20231227_1122','خُطبٌ ومحاضرات',{}),('Aaed-alqarni_Mawsoa-mp3','محاضراتٌ ودروس',{'cap':200})],
 'rashed':[('khalid-alrashid-m','محاضرات',{'x':[(r'^9 3 3 -\s*','')]}),('Dorosmp3.comkhaled-rashed','محاضرات',{}),('ExitWay2sona_20151223_2220','لمن كان له قلب',{}),('khaledRashedmp3','مواعظ',{}),('Khalid.Al-Rashid.03','مواعظ',{}),('Islamic_Tape-770_uP_bY_mUSLEm','مواعظ',{})],
 'suwaidan':[('al-seerah-nabawiyyah-tareq-suwaidan','السيرة النبوية',{'n':'الدرس','all':1}),('yt-1s.com-01','قصص الأنبياء',{'n':'الحلقة','all':1}),('y-2mate.com_20210109','عمر بن الخطّاب رضي الله عنه',{'all':1}),('11-m-4-a-128-k','عثمان بن عفّان رضي الله عنه',{'n':'الحلقة','all':1}),
   ('30.-._202306','عليّ بن أبي طالب رضي الله عنه',{}),('20.-.-20','الإمام أحمد بن حنبل',{'n':'الحلقة','all':1}),('04-mp-3-128-k_2026bdeod','تاريخ الأندلس',{'n':'الحلقة','all':1}),('029-5-.-mp-3-1xqtl','علّمتني التاريخ',{}),('mukhtasar-al-aqida-al-islamia-dr-tariq-al-suwaidan','مختصر العقيدة',{'all':1}),('02.-._202306','القيادة',{})],
 'munajjid':[('Akhlaq_Hasana','الأخلاق الحسنة',{'all':1}),('alsnn-alelahyh7','السنن الإلهيّة',{'all':1}),('aa_117_20161209','طلب العلم',{'seq':1,'all':1,'x':[(r'^طلب العلم\s*\((\d+)\)',r'\1')]}),('aa_14_20161209','حروفٌ ومعاني',{'seq':1,'all':1,'x':[(r'^حروف ومعاني\s*\((\d+)\)',r'\1')]}),('ayat-saiimin_up-by-ayoub-islam','آياتٌ للصائمين',{'seq':1,'all':1,'x':[(r'^آيات للصائمين\s*\((\d+)\)',r'\1 -')]}),
   ('00-1438-4-30-320k','الأربعون في الاستعاذات النبويّة',{'n':'الحلقة','all':1}),('way_49','رمضانيّات',{}),('salahelmonjed','محاضرات',{}),('al-Munjeed_up-by-ayoub-islam','محاضرات',{}),('al-Munjed_up-by-ayoub-islam','محاضرات',{})],
 'uthaymin':[('SW-KESSAS','من قصص القرآن',{'seq':1,'all':1}),('tafsi3r-aMMa','تفسير جزء عمّ',{'all':1,'bw':6000}),('Raj3elsadazadalsyam','شرح زاد المستقنع: كتاب الصيام',{'n':'الدرس','all':1}),('Sharh_Mokhtasar_ala_Boulough','الشرح المختصر على بلوغ المرام',{'seq':1,'all':1}),
   ('alajuroumia_ibn_otheimeen','شرح الآجرّوميّة',{'n':'الدرس','all':1}),('alfiya_ibn_malek_ibn_othaimeen','شرح ألفيّة ابن مالك',{'n':'الدرس','all':1}),('Last_1335','فتاوى',{'cap':120})],
 'baz':[('01_20210223_202102','لقاءات الجامع الكبير',{'cap':200}),('cassette-original-files-bin-baz-and-other','دروسٌ من أصول الأشرطة',{'only':'ابن باز','cap':160}),('raj3elsada-sahihbukhari','شرح صحيح البخاري',{'n':'الدرس','all':1}),('316_20261020','نور على الدرب',{'n':'الحلقة','cap':150,'bw':9000})],
 'albani':[('HodaAndNor_001','سلسلة الهدى والنور',{'n':'الشريط','all':1}),('sheikh_alalbany','سلسلة الهدى والنور — أشرطةٌ أخرى',{'n':'الشريط'}),('SilsilatHodaWa2','مختاراتٌ من الهدى والنور',{})],
 # أعلى ما وُجد له 64 ك.ب/ث، وصوتُه المقيس نحو 10 كيلوهرتز (أنقى من كثيرٍ من «128»)
 'benhamza':[('OssolAlFiqh','دروسٌ في أصول الفقه',{'n':'الدرس','all':1,'kb':60})],
}
NAMES={'kamali':'سعيد الكملي','awadi':'نبيل بن علي العوضي|نبيل العوضي','shaarawi':'محمد متولي الشعراوي|الشعراوي','kishk':'عبد الحميد كشك|كشك','hassan':'محمد حسان','yaqub':'محمد حسين يعقوب|يعقوب','huwayni':'أبو إسحاق الحويني|أبي إسحاق الحويني|ابو اسحاق الحويني|ابي اسحاق الحويني|الحويني',
 'abdelkafi':'عمر عبد الكافي|عمر عبدالكافي','nabulsi':'محمد راتب النابلسي|راتب النابلسي|النابلسي','arifi':'محمد بن عبد الرحمن العريفي|محمد العريفي|العريفي','qarni':'عائض القرني|عائض القرنى|عايض القرني','rashed':'خالد الراشد','suwaidan':'طارق السويدان',
 'munajjid':'محمد صالح المنجد|محمد المنجد|المنجد','uthaymin':'محمد بن صالح العثيمين|محمد العثيمين|ابن عثيمين|العثيمين','baz':'عبدالعزيز بن باز|عبد العزيز بن باز|للإمام ابن باز|ابن باز|بن باز','albani':'محمد ناصر الدين الألباني|ناصر الدين الألباني|الألباني','benhamza':'مصطفى بنحمزة'}
LAST={'kamali':'كملي','awadi':'عوضي','shaarawi':'شعراوي','kishk':'كشك','hassan':'محمد حسان','yaqub':'يعقوب','huwayni':'حويني','abdelkafi':'عبد الكافي','nabulsi':'نابلسي','arifi':'عريفي','qarni':'قرني','rashed':'الراشد','suwaidan':'سويدان','munajjid':'منجد','uthaymin':'عثيمين','baz':'بن باز','albani':'الباني','benhamza':'بنحمزه'}
BAD=re.compile('تلاو|ترتيل|مرتل|نشيد|انشود|موسيق|تم رفع|دعاء ختم|القنوت|السيسي|مرسي|رابعه العدويه|انقلاب|الاخوان|داعش|الرييس|الشيعه|رافض|السقاف|مبتدع|اليهود|النصاري|صليب|سوريا|مصر|اليمن|غزه|حوثي|ايران|بورقيب|الثوره|انتخاب|دستور|احزاب سياس|الحزبي|قتال|جهاد|مجاهد|فك الله|مظاهر|القذافي|السادات|عبد الناصر|تونس|العلمان|البهاي|الدنمارك|بوش|امريكا|شارون|فلسطين|القدس|العراق|الشيشان|جماعه التبليغ|الصوفيه|يرد علي|الرد علي|ربيع المدخلي|يداعب|صبيان|العاده السريه|لواط|سحاق|اغتصاب|ارضاع الكبير|خاشقج|دعاره|روافض|روسيا|الدموي|اسراي?يل|السياسيه -|حاكم عربي|الحكام|الحاكم الذي|سيد قطب|عايله الاسد|اعلنوا الحداد|زعيم|الملك فيصل|الممثل|الفنان|اهل الفن|مطرب|ام كلثوم|الراقص|العرعور|الخلافه الاسلاميه')
DIG=str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789')
NL='٠١٢٣٤٥٦٧٨٩'
def N(t):
    t=re.sub('[\u064b-\u0652\u0670\u0640]','',str(t or '')); return re.sub('[أإآٱ]','ا',t).replace('ة','ه').replace('ى','ي').replace('ئ','ي').lower()
def demoji(s):
    if re.search('[\u0600-\u06ff]',s) or not re.search('[\u00a1-\u00ff]',s): return s
    for e in ('utf-8','cp1256'):
        try:
            o=s.encode('cp1252').decode(e)
            if re.search('[\u0600-\u06ff]',o): return o
        except Exception: pass
    return s
def clean(t,k):
    s=demoji(html.unescape(urllib.parse.unquote(str(t or '')))); s=unicodedata.normalize('NFKC',s).translate(DIG)
    s=re.sub('[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\ufffc\u0640]','',s); s=re.sub(r'\.(mp3|m4a|wav)$','',s,flags=re.I)
    s=re.sub(r'y2mate\.com\s*-|yt1s\.com\s*-|#|۩|ﷺ(?=ﷺ)|\bHD\b|\b\d+K\b',' ',s,flags=re.I).replace('_',' ')
    s=re.sub('[\u0610-\u061a\u064b-\u065f\u0670]','',s) if s.count('\u0651')+s.count('\u064e')>len(s)/6 else s
    s=re.sub('[^\u0600-\u06ff0-9\\s()\\[\\]:،؟!.,/«»\"\'|\\-–ـ&]',' ',s)          # لا لاتينيّةَ ولا زخارف
    for n in NAMES[k].split('|'):
        p=r'\s*'.join(re.escape(c) for c in n.split())
        s=re.sub(r'(?:[لو]?فضيلة\s*)?(?:(?:لل|ال|لل)?(?:شيخ|دكتور|داعية|إمام|علامة|علّامة|العلامة|امام)\s*|(?:مع|ل)\s+(?=د)|د\s*[./]?\s*|الحافظ\s+)*[لو]?'+p+r'(?:\s*(?:رحمه الله(?: تعالى)?|حفظه الله(?: تعالى)?|عفا الله عنه))?',' ',s)
    s=re.sub(r'\(?ملتقى الخطباء\)?|جودة عالية|كاملة?\s*$|مؤثرة? جدا[ً]?|رائعة?\s*-|تسجيل نقي|\(\s*\)|\[\s*\]',' ',s)
    s=re.sub(r'\(\(\s*[^()]*\)\)',lambda m:m[0].replace('((','«').replace('))','»'),s)
    s=re.sub(r'\s*(?:-\s*)?\b(?:مع|للشيخ|الشيخ|للدكتور|الدكتور|لفضيلة|فضيلة|بصوت|خطبة الجمعة|خطبة جمعة|محاضرة|محاضرة بعنوان|للعلامة|الإمام|د\.?)\s*$','',s.strip())
    s=re.sub(r'[|/]+',' - ',s) if '|' in s else s
    s=re.sub(r'\s+',' ',s); s=re.sub(r'^(?:[\s\-–.,:|&/\'"]*\d{1,4}\s*[-–.)]+\s*|[\s\-–.,:|&/\'"]+|0\d+\s+)+','',s); s=re.sub(r'(?:\s*[-–|:،,.&/]+)+\s*$','',s); s=re.sub(r'\s*([-–])(?:\s*[-–])+\s*',' - ',s)
    s=re.sub(r'^(?:محاضرة|خطبة)\s*-\s*','',s).strip(' -–"\'')
    if s.count('(')!=s.count(')'): s=re.sub(r'\([^()]*$','',s).strip(' -–') if s.count('(')>s.count(')') else s.replace(')','',1)
    s=re.sub(r'تم التحميل من|مقطع مؤ?وث?ثر\S*(?: جدا)?|مقطع مؤثر\S*(?: جدا)?|\(\s*\)|^لقة ',' ',s)
    s=re.sub(r'\s+\d{6,8}$','',s); s=re.sub(r'(?<!\d)(\d{1,2})[ .\-](\d{1,2})[ .\-]((?:19|20|14)\d\d)(?!\d)',r'\1/\2/\3',s); s=re.sub(r'\s+ل(?=\s*\d*$)','',s)
    return re.sub(r'\s+',' ',s).strip(' -–')
OTHER=re.compile('(?:^|\\s)(?:و|لل|ال|لل)?(?:شيخ|دكتور)\\s|(?:^|\\s)د\\s*\\.|والشيخ|للشيخ|الشيخ|الدكتور')
def split2(m):
    x=m[0]
    for i in range(1,len(x)):
        a,b=int(x[:i]),int(x[i:])
        if a<b<=110 and b-a<30 and x[i]!='0': return f'{a} - {b}'
    return x
def num(f,t):
    for x in (os.path.basename(f['name']),str(f.get('title') or '')):
        x=re.sub(r'\.(mp3|m4a)$|y2mate|yt1s','',x,flags=re.I).translate(DIG); m=re.findall(r'\((\d+)\)',x) or re.findall(r'(?<!\d)(\d{1,3})(?!\d)',x)
        if m: return int(m[0])
    return None
ORD={'الأولى':1,'الاولى':1,'الأول':1,'الثانية':2,'الثالثة':3,'الرابعة':4,'الخامسة':5,'السادسة':6,'السابعة':7,'الثامنة':8,'التاسعة':9,'العاشرة':10,'الحادية':1,'الواحدة':1}
TEN={'عشرة':10,'عشر':10,'العشرون':20,'الثلاثون':30,'الأربعون':40,'الخمسون':50,'الستون':60,'السبعون':70,'الثمانون':80,'والعشرون':20,'والثلاثون':30,'والأربعون':40,'والخمسون':50,'والستون':60,'والسبعون':70,'والثمانون':80,'والعشرين':20,'والثلاثين':30}
def seqno(s,f):
    m=re.search(r'(?:الحلقة|حلقة|الدرس|الحديث|ح|الشريط)\s*\(?\s*(\d{1,3})',s) or re.search(r'\((\d{1,3})\)',s)
    if m: return int(m[1])
    v=0
    for w in s.split(): v+=ORD.get(w,0)+(TEN.get(w,0))
    if v: return v
    m=re.match(r'\D{0,24}?(\d{1,3})(?!\d)',os.path.basename(f['name']).translate(DIG)); return int(m[1]) if m else 999
SUR={'ALBAQARA':'البقرة','AAL.IMRAN':'آل عمران','ALNISAA':'النساء','ALMA2IDA':'المائدة','ALAN3AM':'الأنعام','ALA3RAF':'الأعراف','ALANFAL':'الأنفال','ALTAWBA':'التوبة','YOUNES':'يونس','YUNUS':'يونس','HOOD':'هود','YUSUF':'يوسف','YOUSEF':'يوسف'}
def kb(f):
    try: L=sum(float(x)*60**i for i,x in enumerate(reversed(str(f.get('length') or '0').split(':')))); return (float(f['size'])*8/L/1000,L) if L>1 else (0,0)
    except Exception: return (0,0)
def best(files):
    g={}
    for f in files:
        if not re.search(r'\.(mp3|m4a)$',f['name'],re.I) or f.get('private')=='true': continue
        o=f.get('original'); k=re.sub(r'_(64kb|128kb|vbr|ia|spoken)$','',re.sub(r'\.(mp3|mp4|m4a|wav|flac)$','',o if isinstance(o,str) else f['name'],flags=re.I),flags=re.I)
        s=(f.get('source')=='original',float(f.get('size') or 0))
        if k not in g or s>g[k][0]: g[k]=(s,f)
    return [x[1] for x in g.values()]
key=lambda s:re.sub(r'\W','_',s)
def get(u,h={}): return urllib.request.urlopen(urllib.request.Request(u,headers=dict({'User-Agent':'Mozilla/5.0'},**h)),timeout=25).read()
def meta(i):
    p=W+'/m/'+key(i)+'.json'
    if not os.path.exists(p):
        d=json.loads(get('https://archive.org/metadata/'+urllib.parse.quote(i)))
        json.dump({'id':i,'md':{k:d.get('metadata',{}).get(k) for k in('title','creator')},'files':[{k:f.get(k) for k in('name','title','length','size','source','original','private')} for f in d.get('files',[])]},open(p,'w'),ensure_ascii=False)
    return json.load(open(p))
def bw(data,url=None):
    import numpy as np
    p=subprocess.run(['ffmpeg','-v','error']+(['-ss','600','-t','20','-i',url] if url else ['-i','pipe:0'])+['-ac','1','-ar','44100','-f','f32le','pipe:1'],input=data or b'',capture_output=True).stdout; x=np.frombuffer(p[:len(p)//4*4],np.float32)
    if len(x)<44100*3: return None
    n=4096; k=len(x)//n; X=np.abs(np.fft.rfft(x[:k*n].reshape(k,n)*np.hanning(n),axis=1))**2; e=X.sum(1); X=X[e>=np.percentile(e,40)]
    P=np.convolve(10*np.log10(X.mean(0)+1e-20),np.ones(9)/9,'same'); f=np.fft.rfftfreq(n,1/44100); return int(f[np.where(P>P[(f>150)&(f<3000)].max()-62)[0][-1]])
def probe(i,f,fetch):
    c=W+'/sp/'+key(i+f['name'])[-150:]
    if os.path.exists(c):
        v=json.load(open(c))
        if v is not None or not fetch: return v
    if not fetch: return None
    try:
        s=int(f['size']); a=int(s*.45); b=min(s-1,a+350000)
        u='https://archive.org/download/'+urllib.parse.quote(i)+'/'+urllib.parse.quote(f['name'])
        v=bw(None,u) if u.endswith('.m4a') else bw(get(u,{'Range':f'bytes={a}-{b}'}))       # m4a لا يُفكّ من وسطه
    except Exception: v=None
    json.dump(v,open(c,'w')); return v
def ids(i):
    if not i.endswith('*'): return [i]
    return sorted(json.load(open(W+'/m/'+x))['id'] for x in os.listdir(W+'/m') if x.startswith(key(i[:-1])))
def okfiles(i,o={}):
    out=[]
    for f in best(meta(i)['files']):
        q,L=kb(f)
        if q>=(90 if f['name'].lower().endswith('.m4a') else o.get('kb',110)) and L>=180: out.append(f)
    return out
def pick(fs,o):
    """المكتباتُ الكبيرة (cap) تُقاس منها عيّنةٌ ثابتةٌ بضعفين ونصف، فلا يُثقَل على الأرشيف"""
    m=int(o.get('cap',9999)*2.5); return fs if len(fs)<=m else [fs[j] for j in sorted(random.Random(7).sample(range(len(fs)),m))]
def add_ogg(LIB):
    """العنصرُ الرابع لكلّ ملفّ: 1 = له نسخةُ Ogg من الأصل وهو ثقيلٌ (180 ك.ب/ث فأكثر) فتُقدَّم، 2 = له نسخةٌ تُستعمل عند ضعف الشبكة. اسمُها اسمُ الأصل بامتداد ogg."""
    c=[0,0]
    for g in LIB.values():
        for x in g:
            for s in x['s']:
                F={f['name']:f for f in meta(s['i'])['files']}
                for r in s['f']:
                    del r[3:]; o=F.get(os.path.splitext(r[2])[0]+'.ogg')
                    if o and o.get('original')==r[2]: h=int(F[r[2]]['size'])*8/1000/(r[1]*60)>=180; r.append(1 if h else 2); c[0 if h else 1]+=1
    print('Ogg: مقدَّمة',c[0],'احتياط',c[1])
def write(LIB):
    weak(LIB)
    add_ogg(LIB)
    out='/* مولَّدٌ بـtools/build-duat.py — لا يُعدَّل باليد. تسجيلاتُ الدعاة عاليةُ الجودة: {الداعية:[{t:المجموعة, s:[{i:مادّةُ الأرشيف, f:[[الاسم, الدقائق, الملفّ, Ogg؟],…]}]}]} */\nwindow.DUAT_LIB='+json.dumps(LIB,ensure_ascii=False,separators=(',',':'))+';\n'
    out=re.sub('[٠-٩۰-۹]',lambda m:'\\u%04x'%ord(m[0]),out)      # أرقامٌ هنديّةٌ في أسماء الملفّات (روابط) تُكتب بترميزها، والأسماءُ الظاهرةُ لاتينيّة
    open(ROOT+'/duat.js','w',encoding='utf-8').write(out); print('✓ duat.js',len(out.encode()),'بايت')
# صوتُها المقيسُ (أفضلُ 4 عيّنات) دون 6800 هرتز: حُذفت بأمر فريد «أي نسخة صوتها ضعيف احذفها» (24 ديسمبر 2026)
WEAK=[["Doros-Mohima_Mohamed-Hassan-mp3", "0791-05-.mp3"], ["Doros-Mohima_Mohamed-Hassan-mp3", "0802-16-.mp3"], ["Fadfada_Mohamed-Hassan-mp3", "0655-.mp3"], ["Fadfada_Mohamed-Hassan-mp3", "0661-.mp3"], ["Fadfada_Mohamed-Hassan-mp3", "0682-.mp3"]]
def weak(LIB):
    for G in LIB.values():
        for g in G:
            for s in g['s']: s['f']=[r for r in s['f'] if [s['i'],r[2]] not in WEAK]
            g['s']=[s for s in g['s'] if s['f']]
def main():
    if '--ogg' in sys.argv: write(json.loads(re.search(r'window\.DUAT_LIB=(\{.*\});',open(ROOT+'/duat.js',encoding='utf-8').read(),re.S)[1])); return
    fetch='--probe' in sys.argv
    if fetch:
        J=[(i,f) for v in ITEMS.values() for a,_,o in v for i in ids(a) for f in pick(okfiles(i,o),o)]; random.Random(3).shuffle(J); print('للقياس:',len(J),flush=True)
        with cf.ThreadPoolExecutor(26) as ex: r=list(ex.map(lambda a:probe(a[0],a[1],True),J))
        print('قيس:',sum(x is not None for x in r)); os._exit(0)
    LIB={}; st={}
    for k,v in ITEMS.items():
        groups=[]; seen=set(); drop=dict(bw=0,name=0,dup=0,none=0)
        for a,label,o in v:
            for i in ids(a):
                rows=[]; lab=label
                if label=='EP':
                    m=re.search(r'QURAN_\d+\.(.+?)_(?:FULL|AUDIO|DVD)',i); lab='تفسير سورة '+SUR.get(m[1],m[1]) if m else label
                fs=pick(okfiles(i,o),o); P=[probe(i,f,False) for f in fs]; ok=[x for x in P if x]; med=sorted(ok)[len(ok)//2] if ok else 0
                lim=o.get('bw') or (min(5600,med) if o.get('all') and med>=6000 else 7000)
                for f,b in zip(fs,P):
                    if b is None: drop['none']+=1; continue
                    if b<lim: drop['bw']+=1; continue
                    raw=str(f.get('title') or '') if re.search('[\u0600-\u06ff]',demoji(str(f.get('title') or ''))) else os.path.basename(f['name'])
                    if o.get('only') and o['only'] not in raw+f['name']: continue
                    n=num(f,raw)
                    if label=='EP':
                        m=re.search(r'(\d{3})-(\d{3})',f['name']); m1=re.search(r'EP(\d+)',f['name'])
                        if not m: drop['name']+=1; continue
                        nm=f'الآيات {int(m[1])} - {int(m[2])}'; n=int(m1[1]) if m1 else 0
                    elif o.get('n'):
                        if not n: drop['name']+=1; continue
                        nm=f"{o['n']} {n}"
                    else:
                        nm=clean(raw,k)
                        if OTHER.search(nm): drop['name']+=1; continue
                        if o.get('seq'): n=seqno(nm,f)
                        if o.get('two'): nm=re.sub(r'\d{3,5}',split2,nm)
                        for q in o.get('x',[]): nm=re.sub(q[0],q[1],nm)
                        nm=nm.strip(' -–،.')
                    z=N(nm); others=[x for q,x in LAST.items() if q!=k and N(x) in z.split() or (q!=k and ' ' in x and N(x) in z)]
                    if len(re.findall('[\u0621-\u064a]',nm))<4 or (BAD.search(z) and not (k=='huwayni' and False)) or others: drop['name']+=1; continue
                    dk=lab+'|'+z if o.get('n') or label=='EP' else re.sub('[^\u0621-\u064a0-9]','',z)
                    if dk in seen: drop['dup']+=1; continue
                    seen.add(dk); rows.append((n if (o.get('n') or o.get('seq') or label=='EP') else 0,b,nm,i,f['name'],max(1,round(kb(f)[1]/60))))
                if o.get('cap') and len(rows)>o['cap']:
                    keep=set(id(x) for x in sorted(rows,key=lambda x:-x[1])[:o['cap']]); rows=[x for x in rows if id(x) in keep]
                rows.sort(key=lambda x:x[0]) if (o.get('n') or o.get('seq') or label=='EP') else None
                if not rows: continue
                g=next((g for g in groups if g['t']==lab),None)
                if not g: g={'t':lab,'s':[]}; groups.append(g)
                s={'i':i,'f':[]}; g['s'].append(s)
                for r in rows:
                    ext=os.path.splitext(r[4])[1]; s['f'].append([r[2],r[5],r[4]])
                st.setdefault(k,[]).extend(r[1] for r in rows)
        LIB[k]=groups; b=sorted(st.get(k,[0])); print(k,'مجموعات',len(groups),'تسجيلات',len(b) if st.get(k) else 0,'أوسطُ التردّد',b[len(b)//2],'| أُسقط',drop)
    write(LIB)
if __name__=='__main__':
    W=os.path.abspath(sys.argv[1]); os.makedirs(W+'/sp',exist_ok=True); os.makedirs(W+'/m',exist_ok=True); main()
