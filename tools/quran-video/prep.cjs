// يكتب cfg.json لكلّ عمل: النصُّ من ملفّات التطبيق حرفيًّا، والتوقيتُ من mp3quran
const fs=require('fs'),R=require('path').resolve(__dirname,'../..')+'/';global.window={};for(const f of ["wird_warsh.js","wird_warsh_kf.js","wird_hafs.js"])eval(fs.readFileSync(R+f,"utf8"));
const app=fs.readFileSync(R+'app.js','utf8');const B=eval('('+app.match(/BASMALA\s*=\s*(\{[^}]*\})/)[1]+')');
const {execSync}=require('child_process');const J=JSON.parse(execSync(`PYTHONPATH=${__dirname} python3 -c "import json;from jobs import J;print(json.dumps(J))"`));
for(const [r,,riw,name,,S] of J)for(const s of S){const k=`${r}-${String(s).padStart(3,'0')}`;const D=riw==='warsh'?window.WIRD_WARSH:window.WIRD_HAFS;const q=D.sur.findIndex(x=>x.s===s),a=D.sur[q].i,z=D.sur[q+1]?D.sur[q+1].i:D.a.length;
 const A=[];for(let i=a;i<z;i++)A.push(riw==='warsh'?window.WIRD_WARSH_KF.a[i]:D.a[i].t);const t=JSON.parse(fs.readFileSync(k+'/t.json')).filter(x=>x.ayah>0);
 if(t.length!==A.length||t.some((x,i)=>x.ayah!==i+1))throw k+' عدد '+t.length+' '+A.length;
 const dur=+execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${k}/a.mp3`);
 const K=window.WIRD_WARSH_KF;fs.writeFileSync(k+'/cfg.json',JSON.stringify({s,tf:1,riw,reciter:name,sura:D.sur[q].n.replace(/[\u064B-\u0655\u0670]/g,''),b:riw==='warsh'?(K.bx[s]||K.b):B.hafs,A,T:t.map(x=>[x.start_time/1000,x.end_time/1000]),E:Math.round(dur*25)/25}));
 console.log(k,D.sur[q].n,A.length,A[0].slice(0,40),'|',A.at(-1).slice(-30))}
