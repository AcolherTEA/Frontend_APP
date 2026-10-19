import { test, expect, lgpdTerm, physicianUser, tokens } from './fixtures';

// Integração com a API (Backend_Server), com as respostas simuladas em tests/fixtures.ts.

test.describe('sem sessão', () => {
 test.use({ signedIn: false });

 test('telas da família e do painel do médico pedem login', async ({ page }) => {
  await page.goto('/#home');
  await expect(page.getByRole('heading', { name: 'Bem-vinda de volta' })).toBeVisible();
  await expect(page).toHaveURL(/#login$/);
  await page.goto('/#doctor');
  await expect(page.getByRole('heading', { name: 'Painel do médico' })).toBeVisible();
  await expect(page).toHaveURL(/#doctor-login$/);
 });

 test('cadastro envia dados e aceite LGPD para a API e entra no app', async ({ page }) => {
  let sent: Record<string, unknown> = {};
  let clientId = '';
  await page.route('**/api/v1/auth/register', async route => {
   sent = route.request().postDataJSON();
   clientId = route.request().headers()['x-client-id'];
   await route.fallback();
  });
  await page.goto('/#signup');
  await page.getByLabel('Nome completo').fill('Marina Souza');
  await page.getByLabel('CPF').fill('52998224725');
  await expect(page.getByLabel('CPF')).toHaveValue('529.982.247-25');
  await page.getByLabel('E-mail').fill('marina@exemplo.com');
  await page.getByLabel('Senha', { exact: true }).fill('senha-segura');
  await expect(page.getByText(`${lgpdTerm.termName} · versão 1.0`)).toBeVisible();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Para criar a conta, aceite o termo de privacidade (LGPD).')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Li e aceito o termo acima' }).click();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByRole('heading', { name: 'Quem você cuida?' })).toBeVisible();
  expect(clientId).toBe('mobile-caregiver');
  expect(sent).toMatchObject({ role: 'CAREGIVER', fullName: 'Marina Souza', cpf: '529.982.247-25', email: 'marina@exemplo.com', password: 'senha-segura', termAcceptances: { LGPD: true }, termsAccepted: true });
  await page.goto('/#profile');
  await expect(page.getByRole('heading', { name: 'Marina Souza' })).toBeVisible();
 });

 test('login pede o termo atualizado quando a API exige consentimento', async ({ page }) => {
  await page.route('**/api/v1/auth/login', route => route.fulfill({ status: 403, json: { status: 403, code: 'CONSENT_REQUIRED', message: 'Consent required', requiredTerm: lgpdTerm, requiredTerms: [lgpdTerm] } }));
  let consent: Record<string, unknown> = {};
  await page.route('**/api/v1/auth/consents', async route => { consent = route.request().postDataJSON(); await route.fallback(); });
  await page.goto('/#login');
  await page.getByLabel('E-mail').fill('luana.m@gmail.com');
  await page.getByLabel('Senha', { exact: true }).fill('acolher123');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText('Para continuar, é preciso aceitar o termo de privacidade atualizado.')).toBeVisible();
  await page.getByText(`${lgpdTerm.termName} · versão 1.0`).click();
  await expect(page.getByText('Texto do termo de teste.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Li e aceito o termo acima' }).click();
  await page.getByRole('button', { name: 'Aceitar e entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Quem você cuida?' })).toBeVisible();
  expect(consent).toMatchObject({ email: 'luana.m@gmail.com', password: 'acolher123', termVersionId: lgpdTerm.termVersionId, accepted: true });
 });

 test('erros da API aparecem em português', async ({ page }) => {
  await page.route('**/api/v1/auth/login', route => route.fulfill({ status: 401, json: { status: 401, message: 'Invalid credentials', details: ['INVALID_CREDENTIALS'] } }));
  await page.goto('/#login');
  await page.getByLabel('E-mail').fill('luana.m@gmail.com');
  await page.getByLabel('Senha', { exact: true }).fill('senha-errada');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
  await page.route('**/api/v1/auth/login', route => route.abort());
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText(/Não foi possível falar com o servidor/)).toBeVisible();
 });

 test('volta do login com Google conclui com o ticket', async ({ page }) => {
  let ticket = '';
  await page.route('**/api/v1/auth/google/complete', route => { ticket = route.request().postDataJSON().ticket; return route.fulfill({ json: tokens(physicianUser) }); });
  await page.goto('/?ticket=abc-123&state=physician#doctor-login');
  await expect(page.getByRole('heading', { name: 'Pacientes' })).toBeVisible();
  expect(ticket).toBe('abc-123');
  expect(page.url()).not.toContain('ticket');
 });
});

test('sair encerra a sessão na API e volta ao início', async ({ page }) => {
 let auth = '';
 await page.route('**/api/v1/auth/logout', async route => { auth = route.request().headers().authorization; await route.fallback(); });
 await page.goto('/#profile');
 await page.getByRole('button', { name: 'Sair da conta' }).click();
 await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
 expect(auth).toBe('Bearer test-access');
 await page.goto('/#home');
 await expect(page).toHaveURL(/#login$/);
});

test('cadastro de profissional cria a conta de médico', async ({ page }) => {
 let sent: Record<string, unknown> = {};
 await page.route('**/api/v1/auth/register', async route => { sent = route.request().postDataJSON(); await route.fallback(); });
 await page.setViewportSize({ width: 1366, height: 800 });
 await page.goto('/#doctor-login');
 await page.getByRole('button', { name: 'Criar conta de profissional' }).click();
 await page.getByLabel('Nome completo').fill('Paulo Lima');
 await page.getByLabel('CPF').fill('11144477735');
 await page.getByLabel('CRM', { exact: true }).fill('123456');
 await page.getByLabel('UF do CRM').fill('sp');
 await page.getByLabel('E-mail profissional').fill('paulo@clinica.com');
 await page.getByLabel('Senha', { exact: true }).fill('senha-segura');
 await page.getByRole('button', { name: 'Criar conta' }).click();
 await expect(page.getByRole('heading', { name: 'Pacientes' })).toBeVisible();
 await expect(page.getByText('Paulo Lima')).toBeVisible();
 expect(sent).toMatchObject({ role: 'PHYSICIAN', fullName: 'Paulo Lima', crm: '123456', crmState: 'SP', email: 'paulo@clinica.com' });
});
