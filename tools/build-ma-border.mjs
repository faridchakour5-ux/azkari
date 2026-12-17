#!/usr/bin/env node
/* صلاتي — يبني حدودَ المغرب (مع الصحراء) لتحديد «داخل المغرب» بدقّةٍ بدل المستطيل القديم.
 *
 *   npm i --prefix /tmp/geo world-atlas@2 topojson-client@3
 *   GEO_NM=/tmp/geo/node_modules node tools/build-ma-border.mjs
 *
 * المصدر: Natural Earth 1:10m (ملكٌ عامّ) عبر حزمة world-atlas. يُخرج:
 *   ma-border.js                              (للتطبيق: window.MA_BORDER و window.MA_IN)
 *   netlify/functions/_lib/ma-border.mts      (للخادم: inMoroccoBorder، المنطق نفسُه حرفًا)
 * القاعدة (MA_IN): داخل المستطيل القديم، ثم أحدُ ثلاثة:
 *   1) قربَ مدينةٍ من جدول الأوقاف (≤ 10 كم)  — فلا تتغيّر مواقيتُ أيّ مدينةٍ مغربيّة؛
 *   2) داخلَ حدود المغرب/الصحراء؛
 *   3) على بُعد ≤ 15 كم من حدّها (الساحل، سبتة ومليلية) وليس داخلَ الجزائر أو موريتانيا.
 * فتخرج تلمسان وبشّار وتندوف ونواذيبو وجزرُ الكناري (كانت تُحسب مغربيّة بالمستطيل). */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NM = process.env.GEO_NM || "/tmp/geo/node_modules";
const req = createRequire(path.join(NM, "x.js"));
const { feature } = req("topojson-client");
const topo = JSON.parse(fs.readFileSync(path.join(NM, "world-atlas/countries-10m.json"), "utf8"));
const fc = feature(topo, topo.objects.countries);
const rings = n => { const g = fc.features.find(f => f.properties.name === n).geometry;
  return g.type === "Polygon" ? [g.coordinates[0]] : g.coordinates.map(p => p[0]); };

const RECT = [20.7, 35.95, -17.3, -0.9];      // المستطيل القديم (lat من/إلى، lng من/إلى)
const K = Math.cos(30 * Math.PI / 180);
function dp(pts, tol) {                         // تبسيط Douglas–Peucker (tol بالكيلومتر)
  if (pts.length < 3) return pts;
  const d = (p, a, b) => { const ax = a[0] * K, ay = a[1], bx = b[0] * K, by = b[1], px = p[0] * K, py = p[1];
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy) * 111.2; };
  let mi = 0, md = 0; for (let i = 1; i < pts.length - 1; i++) { const x = d(pts[i], pts[0], pts[pts.length - 1]); if (x > md) { md = x; mi = i; } }
  if (md <= tol) return [pts[0], pts[pts.length - 1]];
  return [...dp(pts.slice(0, mi + 1), tol).slice(0, -1), ...dp(pts.slice(mi), tol)];
}
function clip(ring, [y0, y1, x0, x1]) {          // قصُّ مضلّعٍ بمستطيل (Sutherland–Hodgman)
  const edges = [[p => p[0] >= x0, (a, b) => [x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0])]],
                 [p => p[0] <= x1, (a, b) => [x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0])]],
                 [p => p[1] >= y0, (a, b) => [a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0]],
                 [p => p[1] <= y1, (a, b) => [a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1]]];
  let out = ring;
  for (const [ins, cut] of edges) { const src = out; out = [];
    for (let i = 0; i < src.length; i++) { const a = src[(i + src.length - 1) % src.length], b = src[i];
      if (ins(b)) { if (!ins(a)) out.push(cut(a, b)); out.push(b); } else if (ins(a)) out.push(cut(a, b)); } }
  return out;
}
const enc = r => r.flatMap(([x, y]) => [Math.round(y * 100), Math.round(x * 100)]);   // [lat*100, lng*100, …]
const PAD = [RECT[0] - 0.5, RECT[1] + 0.5, RECT[2] - 0.5, RECT[3] + 0.5];
const ma = [...rings("Morocco"), ...rings("W. Sahara")].map(r => enc(dp(r, 0.4)));
const ex = [...rings("Algeria"), ...rings("Mauritania")].map(r => clip(r, PAD)).filter(r => r.length > 2).map(r => enc(dp(r, 0.4)));
const data = { src: "Natural Earth 1:10m", ma, ex };

/* المنطق نفسُه في الملفّين (لا تُعدِّل أحدَهما وحدَه) */
const LOGIC = `function inRing(y,x,f){let c=false;for(let i=0,j=f.length-2;i<f.length;j=i,i+=2){const yi=f[i],xi=f[i+1],yj=f[j],xj=f[j+1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;}
function edgeKm(y,x,f){const k=Math.cos(y/100*Math.PI/180);let m=1e9;for(let i=0,j=f.length-2;i<f.length;j=i,i+=2){const ax=f[j+1]*k,ay=f[j],bx=f[i+1]*k,by=f[i],px=x*k,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?((px-ax)*dx+(y-ay)*dy)/L:0;t=t<0?0:t>1?1:t;const d=Math.hypot(px-ax-t*dx,y-ay-t*dy);if(d<m)m=d;}return m*1.112;}
function maIn(B,H,lat,lng){
  if(!(lat>=20.7&&lat<=35.95&&lng>=-17.3&&lng<=-0.9)) return false;
  if(!B) return true;
  if(H&&H.cities){const k=Math.cos(lat*Math.PI/180);for(const c of H.cities){const dy=(c[0]-lat)*111.2,dx=(c[1]-lng)*111.2*k;if(dy*dy+dx*dx<=100) return true;}}
  const y=lat*100,x=lng*100;
  if(B.ma.some(r=>inRing(y,x,r))) return true;
  if(B.ex.some(r=>inRing(y,x,r))) return false;
  return B.ma.some(r=>edgeKm(y,x,r)<=15);
}`;
const json = JSON.stringify(data);
fs.writeFileSync(path.join(ROOT, "ma-border.js"),
  "/* حدودُ المغرب (مع الصحراء) لتحديد «داخل المغرب» — مُولَّد بـ tools/build-ma-border.mjs، لا يُعدَّل يدويًّا. المصدر: Natural Earth (ملكٌ عامّ). */\n" +
  "(function(){\nwindow.MA_BORDER=" + json + ";\n" + LOGIC +
  "\nwindow.MA_IN=function(lat,lng){return maIn(window.MA_BORDER,window.MA_HABOUS,lat,lng);};\n})();\n");
/* خادمُ الإشعارات (Web Push) أُزيل من salatee.org (17 ديسمبر 2026): لا تُكتب نسختُه إلّا إن أُعيد مجلّدُه */
if (fs.existsSync(path.join(ROOT, "netlify/functions/_lib"))) fs.writeFileSync(path.join(ROOT, "netlify/functions/_lib/ma-border.mts"),
  "/* مُولَّد بـ tools/build-ma-border.mjs — لا يُعدَّل يدويًّا (نفس ma-border.js في التطبيق) */\n// @ts-nocheck\n" +
  'import { MA_HABOUS } from "./ma-habous.mts";\nconst MA_BORDER = ' + json + ";\n" + LOGIC +
  "\nexport function inMoroccoBorder(lat: number, lng: number): boolean { return maIn(MA_BORDER, MA_HABOUS, lat, lng); }\n");
console.log("✓ ma-border.js و ma-border.mts — المغرب", ma.map(r => r.length / 2), "· المستثنى", ex.map(r => r.length / 2),
  "·", fs.statSync(path.join(ROOT, "ma-border.js")).size, "بايت");
