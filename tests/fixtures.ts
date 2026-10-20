import { test as base, type Route } from '@playwright/test';

// Os testes de tela não dependem da API: entram com sessões de teste e /api/** é respondido aqui.
// Um teste pode trocar uma resposta com page.route (a rota registrada por último vale).
export const caregiverUser = { id: '11111111-1111-4111-8111-111111111111', fullName: 'Luana Martins', email: 'luana.m@gmail.com', accountType: 'CAREGIVER' };
export const physicianUser = { id: '22222222-2222-4222-8222-222222222222', fullName: 'Dra. Helena Arruda', email: 'helena.arruda@acolher.app', accountType: 'PHYSICIAN' };
export const lgpdTerm = { termVersionId: 'a0000000-0000-4000-8000-000000000010', termCode: 'LGPD', termName: 'Política de Privacidade e Proteção de Dados (LGPD)', versionLabel: '1.0', contentText: 'Texto do termo de teste.', contentUrl: null };
export const tokens = (user: { accountType: string }) => ({ accessToken: 'test-access', refreshToken: 'test-refresh', tokenType: 'Bearer', expiresIn: 900, sessionId: '33333333-3333-4333-8333-333333333333', accountType: user.accountType, user });
const testSession = (user: object) => ({ access_token: 'test-access', refresh_token: 'test-refresh', expires_at: Date.UTC(2100, 0, 1), user });

async function fakeApi(route: Route) {
 const request = route.request();
 const { pathname, searchParams } = new URL(request.url());
 const user = request.headers()['x-client-id'] === 'web-physician' ? physicianUser : caregiverUser;
 if (pathname.endsWith('/legal-terms/required')) return route.fulfill({ json: { roleCode: searchParams.get('role'), moment: searchParams.get('moment'), requiredTerms: searchParams.get('role') === 'CAREGIVER' ? [lgpdTerm] : [] } });
 if (/\/auth\/(login|consents|refresh)$/.test(pathname)) return route.fulfill({ json: tokens(user) });
 if (pathname.endsWith('/auth/register')) { const body = request.postDataJSON(); return route.fulfill({ status: 201, json: tokens({ ...user, fullName: body.fullName, email: body.email }) }); }
 if (pathname.endsWith('/auth/logout')) return route.fulfill({ json: { message: 'Logged out' } });
 return route.fulfill({ status: 404, json: { message: 'Not found' } });
}

export const test = base.extend<{ signedIn: boolean }>({
 signedIn: [true, { option: true }],
 page: async ({ page, signedIn }, use) => {
  await page.route('**/api/v1/**', fakeApi);
  // O aviso para a rede abre o WhatsApp numa nova aba: responde aqui, sem sair para a internet.
  await page.context().route('https://wa.me/**', route => route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp</title>' }));
  // Uma vez por aba: assim sair da conta e recarregar continua deslogado.
  // Mesmo formato que o persist do zustand grava (src/stores/useAuthUserStore.ts).
  if (signedIn) await page.addInitScript(state => {
   try {
    if (sessionStorage.getItem('acolher-test-seeded')) return;
    sessionStorage.setItem('acolher-test-seeded', '1');
    localStorage.setItem('acolher-auth', JSON.stringify({ state, version: 0 }));
   } catch { /* about:blank não tem armazenamento */ }
  }, { caregiver: testSession(caregiverUser), physician: testSession(physicianUser) });
  await use(page);
 },
});
export { expect, devices } from '@playwright/test';
