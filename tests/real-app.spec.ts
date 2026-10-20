import { test, expect } from './fixtures';

// O que deixou de ser demonstração: textos, ligação 192, anexos, lembrete e contagens.

test('nenhuma tela se apresenta como demonstração ou protótipo', async ({ page }) => {
 for (const route of ['welcome', 'home', 'daily', 'history', 'my-week', 'consultation', 'guide', 'reminder-settings', 'contacts', 'profile', 'doctor']) {
  await page.goto(`/#${route}`);
  await expect(page.locator('body')).not.toContainText(/demonstra|simulad|protótipo|ilustrativ/i);
 }
 await page.goto('/#profile');
 await page.getByRole('button', { name: 'Sobre este aplicativo' }).click();
 await expect(page.getByRole('dialog')).toContainText('Os registros e os anexos ficam guardados neste aparelho.');
 await expect(page.getByRole('dialog')).not.toContainText(/demonstra|protótipo/i);
});

test('Ligar 192 abre a ligação do celular', async ({ page }) => {
 await page.goto('/#guide');
 await page.getByRole('button', { name: 'Ligar 192', exact: true }).click();
 await expect(page.getByRole('heading', { name: 'Ligar para o SAMU · 192' })).toBeVisible();
 await expect(page.getByRole('link', { name: 'Ligar 192 agora' })).toHaveAttribute('href', 'tel:192');
});

test('anexo guarda o arquivo no aparelho e abre depois de recarregar', async ({ page }) => {
 await page.goto('/#attach');
 // Foto de 1×1 pixel, como se fosse a foto de um laudo tirada pela câmera.
 const photo = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
 await page.locator('input[type=file]').setInputFiles({ name: 'laudo-neuro.png', mimeType: 'image/png', buffer: photo });
 await expect(page.getByText('Laudo · pronto para anexar')).toBeVisible();
 await page.getByRole('button', { name: 'Anexar ao histórico' }).click();
 await expect(page.getByText('Anexo guardado neste aparelho.')).toBeVisible();
 await page.reload();
 await page.getByRole('button', { name: 'Anexos', exact: true }).click();
 const popup = page.waitForEvent('popup');
 await page.getByRole('button', { name: /^laudo-neuro\.png/ }).click();
 const opened = await popup;
 await expect.poll(() => opened.url()).toMatch(/^blob:/);
 await expect(opened.locator('img')).toBeVisible();
 await page.getByRole('button', { name: 'Remover laudo-neuro.png' }).click();
 await expect(page.getByRole('button', { name: /^laudo-neuro\.png/ })).toHaveCount(0);
});

test('lembrar de novo avisa do remédio 30 minutos depois', async ({ page }) => {
 await page.clock.install();
 await page.goto('/#home');
 await page.getByRole('button', { name: /Próximo remédio/ }).click();
 await page.getByRole('button', { name: 'Lembrar de novo em 30 minutos' }).click();
 await expect(page.getByText(/Vamos lembrar de novo às \d{2}:\d{2}, se o app estiver aberto\./)).toBeVisible();
 await page.clock.fastForward('30:00');
 await expect(page.getByRole('button', { name: /Notificação: Hora do remédio/ })).toBeVisible();
});

test('início e minha semana contam só os registros de verdade', async ({ page }) => {
 // Os três registros iniciais são de hoje: 1 dia na semana, 1 dia seguido, 1 observação escrita.
 await page.goto('/#home');
 await expect(page.locator('.streak')).toHaveText('1');
 await expect(page.locator('.week-card .progress-ring')).toContainText('1de 7');
 await expect(page.locator('.action-card', { hasText: 'Histórico' })).toContainText('3 registros · 0 anexos');
 await page.goto('/#my-week');
 await expect(page.locator('.caregiver-stats strong')).toHaveText(['1', '3', '1']);
 await expect(page.locator('.week-ruler .marked')).toHaveCount(1);
});
