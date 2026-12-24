#!/usr/bin/env node
/* صلاتي — لقطاتُ Google Play الثماني بلونين متناوبين (طلبُ فريد، 24 ديسمبر 2026): الفرديّةُ «زمرّديّ وذهبيّ» والزوجيّةُ «كريميّ وورديّ»؛ وليليّةٌ لكلّ لون (03 و06).
 *   (يلزم خادمٌ محلّيّ على 8123)   node tools/make-store-shots.mjs [--out مجلّد] [--only 03,05]
 *   الأذان، يس، الاستماع، القبلة، الرحمن بالتجويد الملوّن، المسبحة، آية الكرسي في أذكار الصباح، القائمة
 * من التطبيق نفسِه في Chromium، 824×1648 (حدُّ Play نسبةُ 2:1)، بحفص، والموقعُ مزيَّف (الدار البيضاء) والوقتُ ثابت. ثم: tools/play-screenshots.mjs */
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const A = process.argv, arg = (n, d) => { const i = A.indexOf('--' + n); return i > 0 ? A[i + 1] : d; };
const OUT = arg('out', 'store/screenshots-ar').replace(/\/?$/, '/'), ONLY = arg('only', '').split(',').filter(Boolean);
const BASE = 'http://localhost:8123/index.html', E = 'emerald', C = 'cream', T = '2026-12-24T19:05:00Z';
const px = process.env.HTTPS_PROXY;
const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], ...(px ? { proxy: { server: px, bypass: 'localhost,127.0.0.1' } } : {}) });
const tab = (p, s) => p.evaluate(s => document.querySelector('.tab[data-s="' + s + '"]').click(), s);
const link = (p, q) => p.evaluate(q => { openDeepLink(new URLSearchParams(q)); }, q);
const sura = async (p, ai) => { await tab(p, 's-wird'); await p.waitForTimeout(3500);
  await p.evaluate(ai => { jumpToAyaFromSearch(ai); }, ai); await p.waitForTimeout(5200);
  await p.evaluate(ai => { const n = document.querySelector('#wird-body .wird-num[data-ai="' + ai + '"]'); let h = n; while (h && !(h.previousElementSibling && h.previousElementSibling.classList.contains('wird-sura')) && h.id !== 'wird-body') h = h.parentElement;
    const all = [...document.querySelectorAll('#wird-body .wird-sura')].filter(e => e.compareDocumentPosition(n) & 4); const s = all[all.length - 1]; window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 26);
    document.querySelectorAll('.search-hit,.search-hit-t').forEach(e => e.classList.remove('search-hit', 'search-hit-t'));
    ['autoread-pill', 'qsearch-fab', 'totop-btn'].forEach(i => { const e = document.getElementById(i); if (e) e.style.visibility = 'hidden'; });
    document.body.insertAdjacentHTML('beforeend', '<style>[id$="-float"],.wird-jump,.mushaf-float{visibility:hidden!important}</style>'); }, ai); await p.waitForTimeout(1500); };
const SHOTS = {
  '01-adhan': [E, async p => {}, { clock: 1 }],
  '02-quran': [C, p => sura(p, 3706)],                                  // يس
  '03-listen': [E, async p => { await tab(p, 's-listen'); await p.waitForTimeout(2500); await p.evaluate(() => { document.querySelector('#reciter-play').click(); }); await p.waitForTimeout(9000); }, { dark: 1 }],
  '04-qibla': [C, async p => { await p.evaluate(() => openTools('qibla')); await p.waitForTimeout(1500);
    for (let i = 0; i < 60; i++) { await p.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute', { alpha: 266, beta: 0, gamma: 0, absolute: true }))); await p.waitForTimeout(25); } }],
  '05-tajweed': [E, async p => { await sura(p, 4902); }, { tj: 1 }],     // الرحمن
  '06-tasbih': [C, async p => { await link(p, 'go=tasbih&d=subhan'); await p.waitForTimeout(1500); }, { dark: 1 }],
  '07-azkar': [E, async p => { await link(p, 'go=dhikr&c=morning&i=x'); await p.waitForTimeout(2500); await p.evaluate(() => { const i = azkarList('morning').findIndex(d => /أَنْتَ رَبِّي|أنت ربي/.test(d.text || d.t || JSON.stringify(d))); azsClose(); setTimeout(() => azsOpen(Math.max(0, i)), 500); }); await p.waitForTimeout(2200); }],
  '08-menu': [C, async p => { await p.evaluate(() => window.openDrawer()); await p.waitForTimeout(1200); }],
};
const run = async (name, [theme, act, o = {}]) => {
  const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 412, height: 824 }, deviceScaleFactor: 2, locale: 'ar-MA', timezoneId: 'Europe/London', hasTouch: true, isMobile: true, geolocation: { latitude: 33.5731, longitude: -7.5898 }, permissions: ['geolocation'] });
  await ctx.addInitScript(([theme, o]) => { if (localStorage.getItem('az_shot')) return; const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('az_shot', 1);
    s('az_onb', true); s('az_geo', { lat: 33.5731, lng: -7.5898, t: Date.now() }); s('az_qhint', 99); s('az_qintro', 1); s('az_qseen', 1); s('az_tjintro', 1); s('az_guide', { azslide: 9, follow: 9 }); s('az_rrtip', 99); s('az_azstip', 99);
    s('az_tsb', { cur: 'subhan', c: { subhan: 21 }, g: {}, rec: ['subhan'], day: '', today: 0, total: 1254, v: 2 });
    s('az_settings', { riwaya: 'hafs', wirdMode: 'mushaf', bg: o.dark ? 'dark' : 'soft', bgDay: 'soft', bgNight: 'dark', bgPicked: true, bgAuto: false, theme, tjQ: !!o.tj, reciter: 'sudais' }); }, [theme, o]);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); if (o.clock) await p.clock.install({ time: new Date(T) });
  const w = ms => o.clock ? p.clock.runFor(ms) : p.waitForTimeout(ms);
  await p.goto(BASE); await w(3500);
  await p.evaluate(t => { settings.riwaya = 'hafs'; if (t.tj) settings.tjQ = true; settings.theme = t.theme; settings.bg = t.dark ? 'dark' : 'soft'; settings.bgPicked = true; settings.bgAuto = false; saveSettings(); }, { theme, tj: o.tj, dark: o.dark });
  await p.goto(o.url ? BASE.replace('index.html', o.url) : BASE); await w(3500);
  if (act) await act(p);
  await p.evaluate(() => document.querySelectorAll('.adh-tour,.install-sheet,.quick-pop,.salat-toast,.rr-tip').forEach(e => e.remove()));
  await p.screenshot({ path: OUT + name + '.png' }); console.log('✓', name, errs.join(' | ')); await ctx.close();
};
fs.mkdirSync(OUT, { recursive: true });
const L = Object.entries(SHOTS).filter(([n]) => !ONLY.length || ONLY.some(x => n.startsWith(x)));
for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(([n, d]) => run(n, d).catch(e => console.log('✗', n, e.message.slice(0, 300)))));
await b.close();
