import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:412,height:824}, deviceScaleFactor:2, locale:'ar-MA', timezoneId:'Europe/London', hasTouch:true, isMobile:true,
  geolocation:{latitude:33.5731,longitude:-7.5898}, permissions:['geolocation'] });
await ctx.addInitScript(()=>{ try{ localStorage.setItem('az_onb','true'); localStorage.setItem('az_geo',JSON.stringify({lat:33.5731,lng:-7.5898,t:Date.now()})); Object.defineProperty(navigator,'standalone',{get:()=>true}); }catch(e){} });
const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({ time: new Date(process.env.T||'2026-12-07T18:03:00Z') });
await p.goto('http://localhost:8123/index.html'); await p.clock.runFor(5000);
await p.evaluate(()=>{ settings.riwaya='hafs'; saveSettings(); });
await p.reload(); await p.clock.runFor(5000);
console.log(await p.evaluate(()=>{const t=prayerToday||{};return JSON.stringify(Object.fromEntries(Object.entries(t).map(([k,v])=>[k,v&&new Date(v).toTimeString().slice(0,5)])))}));
console.log(await p.evaluate(()=>document.getElementById('adh-since').innerText.slice(0,50)));
await p.evaluate(()=>document.querySelectorAll('.adh-tour,.install-sheet').forEach(e=>e.remove()));
await p.screenshot({ path:'store/screenshots-ar/00-adhan.png' });
console.log(errs); await b.close();
