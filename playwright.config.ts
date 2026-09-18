import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: './tests', timeout: 60000, fullyParallel: true, use: { baseURL: 'http://127.0.0.1:5173', ...devices['Pixel 7'], browserName: 'chromium' }, webServer: { command: 'npm run dev -- --port 5173', url: 'http://127.0.0.1:5173', reuseExistingServer: !process.env.CI }, reporter: 'list' });
