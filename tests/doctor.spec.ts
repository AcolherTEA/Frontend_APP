import { test, expect, devices } from './fixtures';

// Painel do médico: tela de computador, não a moldura de celular usada no resto dos testes.
test.use({ ...devices['Desktop Chrome'], viewport: { width: 1366, height: 800 } });

test('acesso pela tela de boas-vindas passa pelo login antes do painel', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sou profissional de saúde' }).click();
  await expect(page.getByRole('heading', { name: 'Painel do médico' })).toBeVisible();
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText('Informe um e-mail válido e uma senha com pelo menos 8 caracteres.')).toBeVisible();
  await page.getByLabel('E-mail profissional').fill('helena.arruda@acolher.app');
  await page.getByLabel('Senha', { exact: true }).fill('senha-segura');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pacientes' })).toBeVisible();
  await expect(page.getByText('Dra. Helena Arruda')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Painel do médico' })).toBeVisible();
});

test('médico escolhe o que acompanhar e isso substitui a configuração da família', async ({ page }) => {
  await page.goto('/#doctor');
  await page.getByRole('button', { name: /Lia/ }).click();
  await expect(page.getByRole('heading', { name: 'Lia', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();

  const crises = page.getByRole('button', { name: /^Crises/ });
  const sleep = page.getByRole('button', { name: /^Sono/ });
  await expect(crises).toHaveAttribute('aria-pressed', 'true');
  await crises.click();
  await expect(crises).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('A família deixa de acompanhar crises.')).toBeVisible();

  await page.goto('/#daily');
  await expect(page.getByRole('button', { name: /^Sono/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Crise/ })).toHaveCount(0);

  await page.goto('/#doctor/Lia');
  await expect(sleep).toHaveAttribute('aria-pressed', 'true');
  await expect(crises).toHaveAttribute('aria-pressed', 'false');
});

test('não deixa remover o último item acompanhado', async ({ page }) => {
  await page.goto('/#doctor/Téo');
  for (const name of [/^Crises/, /^Alimenta/, /^Terapias/, /^Outros/]) await page.getByRole('button', { name }).click();
  const sleep = page.getByRole('button', { name: /^Sono/ });
  await expect(sleep).toHaveAttribute('aria-pressed', 'true');
  await expect(sleep).toBeDisabled();
  await expect(sleep).toHaveAttribute('title', 'É preciso acompanhar ao menos uma coisa');
});

test('busca filtra os pacientes pelo nome, sem diferenciar acentos', async ({ page }) => {
  await page.goto('/#doctor');
  const search = page.getByRole('searchbox', { name: 'Buscar paciente' });
  const lia = page.getByRole('button', { name: /Lia/ });
  const teo = page.getByRole('button', { name: /Téo/ });
  await expect(lia).toBeVisible();
  await expect(teo).toBeVisible();

  await search.fill('teo');
  await expect(teo).toBeVisible();
  await expect(lia).toHaveCount(0);

  await search.fill('LI');
  await expect(lia).toBeVisible();
  await expect(teo).toHaveCount(0);

  await search.fill('zzz');
  await expect(page.getByText('Nenhum paciente encontrado')).toBeVisible();

  await search.fill('');
  await expect(lia).toBeVisible();
  await expect(teo).toBeVisible();
});

test('a lista de pacientes mostra o que já foi configurado', async ({ page }) => {
  await page.goto('/#doctor/Lia');
  for (const name of [/^Crises/, /^Terapias/, /^Outros/]) await page.getByRole('button', { name }).click();
  await page.getByRole('button', { name: 'Pacientes', exact: true }).click();
  await expect(page.getByRole('button', { name: /Lia/ })).toContainText('sono, alimentação');
});
