import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
// Capturas das telas em artifacts/ (com `npm run dev` rodando). Entra com uma sessão de exemplo e não depende da API.
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await context.addInitScript(() => localStorage.setItem('acolher-auth', JSON.stringify({ state: { caregiver: { access_token: '', refresh_token: '', expires_at: Date.UTC(2100, 0, 1), user: { fullName: 'Luana Martins', email: 'luana.m@gmail.com', accountType: 'CAREGIVER' } }, physician: null }, version: 0 })));
await context.route('**/api/v1/**', route => route.fulfill({ json: {} }));
const page = await context.newPage();
for (const route of ['home', 'contacts', 'incident', 'daily', 'my-week', 'consultation']) {
 await page.goto(`http://127.0.0.1:5173/#${route}`);
 await page.screenshot({ path: `artifacts/${route}.png` });
}
await page.setViewportSize({ width: 1440, height: 1000 });
await page.goto('http://127.0.0.1:5173/#home');
await page.screenshot({ path: 'artifacts/desktop.png' });
await browser.close();
