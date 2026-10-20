import { test, expect } from './fixtures';

test('entrada e navegação principal', async ({ page }) => {
 await page.goto('/');
 await page.getByRole('button', { name: 'Já tenho conta', exact: true }).click();
 await page.getByLabel('E-mail').fill('luana.m@gmail.com');
 await page.getByLabel('Senha', { exact: true }).fill('acolher123');
 await page.getByRole('button', { name: 'Entrar', exact: true }).click();
 await page.getByRole('button', { name: 'Continuar com Lia' }).click();
 await page.getByRole('button', { name: /^Continuar com \d+ itens$/ }).click();
 await expect(page.getByRole('heading', { name: 'Minha semana' })).toBeVisible();
 await page.getByRole('button', { name: 'Registro', exact: true }).click();
 await expect(page.getByRole('heading', { name: 'O que aconteceu hoje?' })).toBeVisible();
 await page.getByRole('button', { name: 'Perfil', exact: true }).click();
 await expect(page.getByRole('heading', { name: 'Luana Martins' })).toBeVisible();
});

test('registro de sono persiste depois de recarregar', async ({ page }) => {
 await page.goto('/#daily');
 await page.getByRole('button', { name: 'Sono 6h10' }).click();
 await page.getByRole('button', { name: '4 boa', exact: true }).click();
 await page.getByRole('button', { name: 'Continuar', exact: true }).click();
 await page.getByRole('button', { name: 'Aumentar tempo de sono' }).click();
 await page.getByRole('button', { name: 'Continuar', exact: true }).click();
 await page.getByRole('group', { name: 'Teve despertar noturno?' }).getByRole('button', { name: 'Sim', exact: true }).click();
 await page.getByRole('spinbutton', { name: 'Quantos despertares?' }).fill('1');
 await page.getByRole('group', { name: 'Teve resistência para dormir?' }).getByRole('button', { name: 'Sim', exact: true }).click();
 await page.getByRole('group', { name: 'Teve pesadelo?' }).getByRole('button', { name: 'Não', exact: true }).click();
 await page.getByRole('button', { name: 'Continuar', exact: true }).click();
 await page.getByRole('textbox').fill('Dormiu melhor com a rotina tranquila.');
 await page.getByRole('button', { name: 'Salvar registro' }).click();
 await expect(page.getByRole('heading', { name: 'Sono registrado' })).toBeVisible();
 await page.getByRole('button', { name: 'Salvar e voltar' }).click();
 await page.reload();
 await page.getByRole('button', { name: 'Ver o dia inteiro' }).click();
 await expect(page.getByText('Dormiu melhor com a rotina tranquila.')).toBeVisible();
 await expect(page.getByText(/6h20 · qualidade 4 de 5/)).toBeVisible();
 await expect(page.getByText(/despertar noturno: sim, 1 vez · resistência para dormir: sim · pesadelo: não/)).toBeVisible();
});

test('intercorrência abre o WhatsApp com a mensagem para a rede completa', async ({ page }) => {
 await page.goto('/#incident');
 await page.getByRole('button', { name: 'Aumentar temperatura' }).click();
 await page.getByRole('textbox').fill('Febre depois da escola.');
 await page.getByRole('button', { name: 'Salvar intercorrência' }).click();
 await expect(page.getByRole('heading', { name: 'Quem deve saber?' })).toBeVisible();
 for (const name of ['Marcos', 'Luana', 'Colégio Aurora', 'Dra. Helena Arruda', 'Beatriz Nunes', 'Camila Reis']) {
   const person = page.getByRole('button', { name: new RegExp(name) });
   await expect(person).toBeVisible();
   if (await person.getAttribute('aria-pressed') !== 'true') await person.click();
 }
 const popup = page.waitForEvent('popup');
 await page.getByRole('button', { name: 'Avisar 6 pessoas' }).click();
 const whatsapp = await popup;
 await whatsapp.waitForLoadState();
 const sent = decodeURIComponent(whatsapp.url());
 expect(sent).toContain('https://wa.me/?text=');
 expect(sent).toContain('Intercorrência hoje: Febre · 38,5 °C.');
 // Com a escola na lista, vai só o essencial: sem a observação escrita.
 expect(sent).not.toContain('Febre depois da escola.');
 await whatsapp.close();
 await expect(page.getByRole('heading', { name: 'Mensagem pronta' })).toBeVisible();
 await page.getByRole('button', { name: 'Ver registro do dia' }).click();
 await expect(page.getByText('Febre · 38,5 °C · agora')).toBeVisible();
});

test('seleção vazia impede envio e layout cabe no celular', async ({ page }) => {
 await page.goto('/#contacts');
 for (const name of ['Marcos', 'Luana', 'Dra. Helena Arruda']) await page.getByRole('button', { name: new RegExp(name) }).click();
 await expect(page.getByRole('button', { name: 'Avisar 0 pessoas' })).toBeDisabled();
 await page.getByRole('button', { name: /Marcos/ }).click();
 await expect(page.getByRole('button', { name: 'Avisar 1 pessoa', exact: true })).toBeEnabled();
 const sms = page.getByRole('button', { name: 'SMS mensagem de texto' });
 await sms.click();
 await expect(sms).toHaveAttribute('aria-pressed', 'true');
 await expect(page.getByRole('button', { name: 'WhatsApp mensagem pronta' })).toHaveAttribute('aria-pressed', 'false');
 await expect(page.getByText('O SMS abre com a mensagem pronta.', { exact: false })).toBeVisible();
 await expect(page.locator('.notify-message')).toContainText(/Acolher-TEA · Lia\s+Crise agora, às \d{2}:\d{2}\./);
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
