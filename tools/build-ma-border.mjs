#!/usr/bin/env node
/* صلاتي — يبني ma-border.js (للتطبيق) و netlify/functions/_lib/ma-border.mts (للخادم):
 * «هل هذا الموضعُ في المغرب؟» — المستطيلُ القديم (عرض 20.7–35.95، طول −17.3 إلى −0.9) كان يُدخل مدنًا
 * من الجزائر (تلمسان، بشّار، تندوف) وشمالَ موريتانيا (الزويرات، نواذيبو) فتُحسب مواقيتُها بجدول الأوقاف.
 * الآن: داخل المستطيل وخارجَ حدود الجزائر وموريتانيا (Natural Earth 1:50m، ملكيّةٌ عامّة، مقصوصةً على المستطيل
 * ومبسَّطةً بنحو 500 م)، أو على بعد ≤ 3 كم من مدينةٍ في جدول الأوقاف (لمدن الحدود مثل أحفير التي تلمس خطَّ الحدّ).
 *   npm i world-atlas@2 topojson-client@3        (خارج المستودع)
 *   node tools/build-ma-border.mjs /path/to/node_modules
 * يُختبَر في tools/test-push.mjs (مدنُ الجدول كلُّها مغربيّة، ومدنُ الجوار ليست كذلك).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NM = path.resolve(process.argv[2] || "node_modules");
const req = createRequire(path.join(NM, "x.js"));
const topo = JSON.parse(fs.readFileSync(path.join(NM, "world-atlas/countries-50m.json"), "utf8"));
const { feature } = req("topojson-client");
const fc = feature(topo, topo.objects.countries);

const R = { y0: 20.7, y1: 35.95, x0: -17.3, x1: -0.9 }, PAD = 0.3, TOL = 0.005;
function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = pts[i]; let d;
      if (L === 0) d = Math.hypot(x - x1, y - y1);
      else { const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)); d = Math.hypot(x - x1 - t * dx, y - y1 - t * dy); }
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function clip(poly, [inside, inter]) {          // Sutherland–Hodgman
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const c = poly[i], p = poly[(i + poly.length - 1) % poly.length], ci = inside(c), pi = inside(p);
    if (ci) { if (!pi) out.push(inter(p, c)); out.push(c); } else if (pi) out.push(inter(p, c));
  }
  return out;
}
const lx = (p, c, x) => [x, p[1] + (c[1] - p[1]) * (x - p[0]) / (c[0] - p[0])];
const ly = (p, c, y) => [p[0] + (c[0] - p[0]) * (y - p[1]) / (c[1] - p[1]), y];
const B = { x0: R.x0 - PAD, x1: R.x1 + PAD, y0: R.y0 - PAD, y1: R.y1 + PAD };
const EDGES = [[p => p[0] >= B.x0, (p, c) => lx(p, c, B.x0)], [p => p[0] <= B.x1, (p, c) => lx(p, c, B.x1)],
               [p => p[1] >= B.y0, (p, c) => ly(p, c, B.y0)], [p => p[1] <= B.y1, (p, c) => ly(p, c, B.y1)]];
const ex = [];
for (const name of ["Algeria", "Mauritania"]) {
  const f = fc.features.find(f => f.properties.name === name); if (!f) throw new Error("دولةٌ غير موجودة: " + name);
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of polys) {
    let r = p[0].slice(0, -1);
    for (const e of EDGES) { r = clip(r, e); if (!r.length) break; }
    if (r.length < 3) continue;
    r = dp(r.concat([r[0]]), TOL).slice(0, -1);
    ex.push(r.map(([x, y]) => [Math.round(y * 1000), Math.round(x * 1000)]));
  }
}
const FN = `function pip(lat, lng, r) {
  let c = false; const y = lat * 1000, x = lng * 1000;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const yi = r[i][0], xi = r[i][1], yj = r[j][0], xj = r[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}`;
const BODY = `  if (!(lat >= 20.7 && lat <= 35.95 && lng >= -17.3 && lng <= -0.9)) return false;
  if (!EXCL.some(r => pip(lat, lng, r))) return true;
  if (!cities) return false;
  const k = Math.cos(lat * Math.PI / 180);
  for (const c of cities) { const dy = (c[0] - lat) * 111.2, dx = (c[1] - lng) * 111.2 * k; if (dy * dy + dx * dx <= 9) return true; }
  return false;`;
const HEAD = "/* مُولَّد بـ tools/build-ma-border.mjs — لا يُعدَّل يدويًّا. حدودُ الجزائر وموريتانيا حول المغرب (Natural Earth، ملكيّةٌ عامّة)، [عرض×1000، طول×1000] */\n";
const json = JSON.stringify(ex);
fs.writeFileSync(path.join(ROOT, "ma-border.js"), HEAD +
  `(function(){\nconst EXCL=${json};\n${FN.replace(/: number|: number\[\]\[\]/g, "")}\n/* المغربُ وصحراؤه: داخل المستطيل وخارج الجزائر وموريتانيا، أو ≤ 3 كم من مدينةٍ في جدول الأوقاف */\nwindow.MA_IN=function(lat, lng){\n  const cities = window.MA_HABOUS && window.MA_HABOUS.cities;\n${BODY}\n};\n})();\n`);
fs.writeFileSync(path.join(ROOT, "netlify/functions/_lib/ma-border.mts"), HEAD +
  `import { MA_HABOUS } from "./ma-habous.mts";\nconst EXCL: number[][][] = ${json};\n${FN.replace("function pip(lat, lng, r)", "function pip(lat: number, lng: number, r: number[][])")}\n/* يطابق window.MA_IN في ma-border.js */\nexport function inMorocco(lat: number, lng: number): boolean {\n  const cities = MA_HABOUS.cities;\n${BODY}\n}\n`);
console.log("✓ كُتب ma-border.js و ma-border.mts —", ex.length, "مضلّع،", ex.reduce((s, r) => s + r.length, 0), "رأس");
