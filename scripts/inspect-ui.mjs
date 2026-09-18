import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
for (const route of ['home', 'contacts', 'incident', 'daily', 'my-week', 'consultation']) {
 await page.goto(`http://127.0.0.1:5173/#${route}`);
 await page.screenshot({ path: `artifacts/${route}.png` });
}
await page.setViewportSize({ width: 1440, height: 1000 });
await page.goto('http://127.0.0.1:5173/#home');
await page.screenshot({ path: 'artifacts/desktop.png' });
await browser.close();
