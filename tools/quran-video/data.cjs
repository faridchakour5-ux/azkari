const fs=require('fs'),R='/home/user/azkari/';global.window={};for(const f of ["hifz_warsh.js","wird_warsh.js","wird_warsh_kf.js"])eval(fs.readFileSync(R+f,"utf8"));
let prev=0;const T=window.HZ_WT.qazabri.t.split('|')[66].split(',').map(p=>{const q=p.split(':'),a=prev+(+q[0]),b=a+(+q[1]);prev=b;return[a/100,b/100]});
const K=window.WIRD_WARSH_KF;const A=[];for(let i=5218;i<5249;i++)A.push(K.a[i]);fs.writeFileSync('d.json',JSON.stringify({T,A,b:K.b}));
console.log(T.length,T.slice(0,4),T.at(-1),A[0],'|',A[30]);
