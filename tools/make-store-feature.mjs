/* store/feature.html ← store/feature-1024x500.png (يحتاج خادمَ الاختبار على 8123) */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 500 } });
await p.goto('http://localhost:8123/store/feature.html'); await p.waitForSelector('#n svg'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
await p.screenshot({ path: 'store/feature-1024x500.png' }); await b.close(); console.log('✓ store/feature-1024x500.png');
