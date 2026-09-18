import { test, expect } from '@playwright/test';

test('cuidador vê sua semana e a rota antiga não exibe evolução clínica', async ({ page }) => {
  await page.goto('/#evolution');
  await expect(page.getByRole('heading', { name: 'Minha semana', exact: true })).toBeVisible();
  await expect(page.getByText('Dia ruim registrado conta igual a dia bom.', { exact: true })).toBeVisible();
  await expect(page.locator('.bar-chart, .line-chart')).toHaveCount(0);
  await expect(page.getByText('Crises por semana', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Sono e crises juntos', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'O que você construiu' })).toBeVisible();
  await expect(page.locator('.caregiver-built')).not.toContainText(/dose|temperatura|intensidade/i);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Minha semana', exact: true })).toBeVisible();
});

test('resumo diário leva para minha semana e consulta contém apenas contagens', async ({ page }) => {
  await page.goto('/#day');
  await page.getByRole('button', { name: 'Ver a minha semana' }).click();
  await expect(page).toHaveURL(/#my-week$/);
  await page.getByRole('button', { name: /Resumo para a consulta/ }).click();
  await expect(page.getByRole('heading', { name: 'Resumo para a consulta' })).toBeVisible();
  await expect(page.locator('.consultation-summary')).not.toContainText(/subiram|caíram|melhorou|piorou|tendência/i);
  await expect(page.locator('.consultation-summary .built-row').filter({ has: page.getByRole('heading', { name: 'Crise', exact: true }) })).toContainText('1');
  await expect(page.locator('.bar-chart, .line-chart')).toHaveCount(0);
});

test('intensidade do sintoma não altera os reconhecimentos do cuidador', async ({ page }) => {
  await page.goto('/#my-week');
  const before = await page.locator('.caregiver-stats strong').allTextContents();
  await page.evaluate(() => {
    const entries = JSON.parse(localStorage.getItem('acolher-entries') || '[]');
    entries.forEach((entry: { type: string; detail: string }) => { if (entry.type === 'Crise') entry.detail = '60 min · intensidade 5 de 5'; });
    localStorage.setItem('acolher-entries', JSON.stringify(entries));
  });
  await page.reload();
  await expect(page.locator('.caregiver-stats strong')).toHaveText(before);
});
