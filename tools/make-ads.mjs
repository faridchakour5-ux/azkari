#!/usr/bin/env node
/* صلاتي — صورُ حملة Google Ads (إعلانٌ عن التطبيق، لا إعلانَ داخله): 3 نماذج × 3 مقاسات × لغتين في store/ads/<اللغة>/.
 *   (خادمٌ محلّيٌّ على 8123)   node tools/make-ads.mjs
 * لا آيةَ فيها ولا اسمَ الله ولا صورَ قرّاء: قد يظهر الإعلانُ بجانب أيّ محتوى. الشاشاتُ من التطبيق نفسِه بموقعٍ مزيَّف. */
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const O = 'store/ads/', U = 'http://localhost:8123/', b = await chromium.launch({ args: ['--no-sandbox'] });
fs.mkdirSync(O + 'shots', { recursive: true });
const adhan = async p => {}, qibla = async (p, w) => { await p.evaluate(() => { openTools('qibla'); }); await w(1500); for (let i = 0; i < 60; i++) { await p.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute', { alpha: 266, beta: 0, gamma: 0, absolute: true }))); await w(25); } },
  menu = async (p, w) => { await p.evaluate(() => window.openDrawer()); await w(1200); };
const shot = async (l, k, n, theme, act) => {
  const c = await b.newContext({ viewport: { width: 412, height: 824 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: l === 'ar' ? 'ar-MA' : 'fr-FR', timezoneId: 'Europe/London', geolocation: { latitude: 33.5731, longitude: -7.5898 }, permissions: ['geolocation'] });
  await c.addInitScript(([l, theme]) => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); if (localStorage.getItem('az_shot')) return; s('az_shot', 1); s('az_onb', true); s('az_geo', { lat: 33.5731, lng: -7.5898, t: Date.now() }); s('az_qhint', 99);
    s('az_settings', { riwaya: 'hafs', bg: 'soft', bgDay: 'soft', bgPicked: true, bgAuto: false, theme, lang: l }); Object.defineProperty(navigator, 'standalone', { get: () => true }); }, [l, theme]);
  const p = await c.newPage(); await p.clock.install({ time: new Date('2026-12-24T16:25:00Z') }); const w = ms => p.clock.runFor(ms);
  await p.goto(U + 'index.html'); await w(4000); await p.evaluate(([l, t]) => { settings.lang = l; settings.theme = t; settings.riwaya = 'hafs'; settings.bg = 'soft'; settings.bgPicked = true; settings.bgAuto = false; saveSettings(); }, [l, theme]);
  await p.reload(); await w(5000); await act(p, w); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('.adh-tour,.install-sheet,.quick-pop,.salat-toast').forEach(e => e.remove()));
  await p.screenshot({ path: O + `shots/${l}-${k}-${n}.png` }); await c.close();
};
await Promise.all(['ar', 'fr'].flatMap(l => [shot(l, 'adhan', 1, 'emerald', adhan), shot(l, 'adhan', 2, 'emerald', qibla), shot(l, 'menu', 2, 'cream', adhan), shot(l, 'menu', 1, 'cream', menu)]));
const Z = [[1200, 628], [1200, 1200], [1200, 1500]];
await Promise.all(['ar', 'fr'].map(async l => { fs.mkdirSync(O + l, { recursive: true }); const p = await b.newPage();
  for (const k of ['logo', 'adhan', 'menu']) for (const [w, h] of Z) { await p.setViewportSize({ width: w, height: h }); await p.goto(U + `store/ads/ad.html?l=${l}&k=${k}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + `${l}/salatee-${l}-${k}-${w}x${h}.png` }); } }));
await b.close(); console.log('✓ 18');
