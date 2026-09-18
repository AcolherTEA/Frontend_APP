import { test, expect } from '@playwright/test';

test('despertares são condicionais e as respostas voltam no rascunho', async ({ page }) => {
  await page.goto('/#daily');
  await page.getByRole('button', { name: 'Sono 6h10' }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  const waking = page.getByRole('group', { name: 'Teve despertar noturno?' });
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled();
  await waking.getByRole('button', { name: 'Sim', exact: true }).click();
  await page.getByRole('spinbutton', { name: 'Quantos despertares?' }).fill('0');
  await page.getByRole('group', { name: 'Teve resistência para dormir?' }).getByRole('button', { name: 'Não', exact: true }).click();
  await page.getByRole('group', { name: 'Teve pesadelo?' }).getByRole('button', { name: 'Sim', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeDisabled();
  await waking.getByRole('button', { name: 'Não', exact: true }).click();
  await expect(page.getByRole('spinbutton', { name: 'Quantos despertares?' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Continuar', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Salvar e sair' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Sono 6h10' }).click();
  await expect(waking.getByRole('button', { name: 'Não', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('group', { name: 'Teve pesadelo?' }).getByRole('button', { name: 'Sim', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('despertar noturno: não', { exact: true })).toBeVisible();
  await expect(page.getByText('resistência para dormir: não', { exact: true })).toBeVisible();
  await expect(page.getByText('pesadelo: sim', { exact: true })).toBeVisible();
});
