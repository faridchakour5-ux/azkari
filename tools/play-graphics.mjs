#!/usr/bin/env node
/* صلاتي — أيقونةُ المتجر (512) والصورةُ العريضة (1024×500) في Google Play. لا يمسّ النصوصَ ولا اللقطات.
 *   PLAY_SA_JSON=… node tools/play-graphics.mjs --lang ar,fr-FR,en-US [--show]    (عند «Production go» فقط: الصفحةُ عامّة) */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const PKG = "app.salaty.twa";
const API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + PKG;
const UP = "https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/" + PKG;
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : undefined; };
const flag = n => args.includes("--" + n);
const die = m => { console.error("✗ " + m); process.exit(1); };
const sa = JSON.parse(fs.readFileSync(process.env.PLAY_SA_JSON || die("PLAY_SA_JSON غير مضبوط"), "utf8"));
const b64u = b => Buffer.from(b).toString("base64url"), now = Math.floor(Date.now() / 1000);
const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
const body = b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: sa.token_uri, iat: now, exp: now + 3000 }));
const sig = crypto.createSign("RSA-SHA256").update(head + "." + body).sign(sa.private_key, "base64url");
const T = (await (await fetch(sa.token_uri, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=" + head + "." + body + "." + sig })).json()).access_token || die("فشل الرمز");
const call = async (m, u, o, raw) => {
  const r = await fetch(u, { method: m, headers: { Authorization: "Bearer " + T, ...(raw ? { "Content-Type": "image/png" } : o ? { "Content-Type": "application/json" } : {}) }, body: raw || (o ? JSON.stringify(o) : undefined) });
  const t = await r.text(); let j; try { j = t ? JSON.parse(t) : {}; } catch { j = { raw: t }; }
  if (!r.ok) die(m + " " + u.replace(/^https:\/\/[^/]+/, "") + " → " + r.status + " " + (j.error?.message || t.slice(0, 300)));
  return j;
};
const langs = (opt("lang") || "ar").split(",");
const edit = await call("POST", API + "/edits", {}), E = API + "/edits/" + edit.id;
const G = { icon: "icons/icon-512.png", featureGraphic: "store/feature-1024x500.png" };
for (const l of langs) for (const t in G) {
  if (t === "icon" && l !== "ar") continue;   // الأيقونةُ في اللغة الافتراضيّة وحدَها، والباقي يرثها
  const cur = (await call("GET", E + "/listings/" + l + "/" + t)).images || [];
  if (flag("show")) { console.log("[" + l + "]", t, cur.length); continue; }
  await call("DELETE", E + "/listings/" + l + "/" + t);
  await call("POST", UP + "/edits/" + edit.id + "/listings/" + l + "/" + t + "?uploadType=media", null, fs.readFileSync(G[t]));
  console.log("✓ [" + l + "]", t);
}
if (flag("show")) { await call("DELETE", E); process.exit(0); }
await call("POST", E + ":commit"); console.log("✓ أُرسل إلى Play");
