import { test, expect } from './fixtures';

const foodGroups = ['Frutas', 'Legumes e verduras', 'Arroz, massas, pães e tubérculos', 'Feijão e outras leguminosas', 'Carnes, peixes e ovos', 'Leite, queijo e iogurte', 'Doces, bolos e chocolate', 'Salgadinhos, biscoitos recheados e fast food', 'Refrigerantes e sucos de caixinha', 'Água', 'Alimentos novos ou diferentes'];

test('crise aceita mais de um fator causal e registra a escala SETA', async ({ page }) => {
  await page.goto('/#daily');
  await page.getByRole('button', { name: /^Crise/ }).click();
  const next = page.getByRole('button', { name: 'Continuar', exact: true });
  const chip = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(next).toBeDisabled();
  await chip('Barulho').click();
  await chip('Cansaço').click();
  await expect(chip('Barulho')).toHaveAttribute('aria-pressed', 'true');
  await expect(chip('Cansaço')).toHaveAttribute('aria-pressed', 'true');
  await chip('Não sei').click();
  await expect(chip('Barulho')).toHaveAttribute('aria-pressed', 'false');
  await chip('Barulho').click();
  await expect(chip('Não sei')).toHaveAttribute('aria-pressed', 'false');
  await chip('Cansaço').click();
  await next.click();
  await next.click();
  await next.click();
  await expect(page.getByRole('heading', { name: 'O que a crise parecia buscar?' })).toBeVisible();
  await page.getByRole('group', { name: 'Escape' }).getByRole('button', { name: 'Muito', exact: true }).click();
  await page.getByRole('group', { name: 'Atenção' }).getByRole('button', { name: 'Um pouco', exact: true }).click();
  await next.click();
  await page.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('fatores: barulho, cansaço', { exact: true })).toBeVisible();
  await expect(page.getByText('escala SETA: escape (muito), atenção (um pouco)', { exact: true })).toBeVisible();
});

test('comida registra o tipo de alimento', async ({ page }) => {
  await page.goto('/#daily');
  await page.getByRole('button', { name: /^Comida/ }).click();
  const next = page.getByRole('button', { name: 'Continuar', exact: true });
  await page.getByRole('button', { name: 'Comeu pouco', exact: true }).click();
  await next.click();
  await page.getByRole('button', { name: 'Frutas', exact: true }).click();
  await page.getByRole('button', { name: 'Feijão', exact: true }).click();
  await next.click();
  await page.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('alimentos: frutas, feijão', { exact: true })).toBeVisible();
});

test('questionário de frequência alimentar exige todos os grupos e volta preenchido', async ({ page }) => {
  await page.goto('/#ffq');
  const save = page.getByRole('button', { name: 'Guardar questionário' });
  await expect(save).toBeDisabled();
  for (const group of foodGroups) await page.getByRole('group', { name: group, exact: true }).getByRole('button', { name: '3 a 4 dias', exact: true }).click();
  await expect(page.getByText('11 de 11 respondidos')).toBeVisible();
  await save.click();
  await expect(page.getByRole('heading', { name: 'O que aconteceu hoje?' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Frequência alimentar/ }).click();
  await expect(page.getByText('11 de 11 respondidos')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Atualizar questionário' })).toBeEnabled();
});

test('pergunta da semana aparece no início e some depois de respondida', async ({ page }) => {
  await page.goto('/#home');
  await page.getByRole('button', { name: /Pergunta da semana/ }).click();
  await expect(page.getByRole('heading', { name: 'Nesta semana, mudou alguma coisa na rotina da Lia?' })).toBeVisible();
  const save = page.getByRole('button', { name: 'Guardar resposta' });
  await expect(save).toBeDisabled();
  await page.getByRole('button', { name: 'Escola', exact: true }).click();
  await page.getByRole('button', { name: 'Nada mudou', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Escola', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Terapias', exact: true }).click();
  await page.getByRole('textbox').fill('Trocou de sala.');
  await save.click();
  await page.getByRole('button', { name: 'Início', exact: true }).click();
  await expect(page.getByRole('button', { name: /Pergunta da semana/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Registro', exact: true }).click();
  await page.getByRole('button', { name: 'Ver o dia inteiro' }).click();
  await expect(page.getByText('Pergunta da semana · mudou: terapias', { exact: true })).toBeVisible();
  await expect(page.getByText('Trocou de sala.')).toBeVisible();
});

test('notificação simulada abre o popup com a régua do humor', async ({ page }) => {
  await page.goto('/#reminder-settings');
  await page.getByRole('button', { name: 'Testar régua do humor' }).click();
  const notification = page.getByRole('button', { name: /Notificação: Como a Lia está hoje\?/ });
  await expect(notification).toBeVisible();
  await notification.click();
  const popup = page.getByRole('dialog');
  await expect(popup.getByRole('heading', { name: 'Como a Lia está hoje?' })).toBeVisible();
  await expect(popup.getByRole('button', { name: 'Guardar humor' })).toBeDisabled();
  await popup.getByRole('button', { name: '4 Bem', exact: true }).click();
  await popup.getByRole('button', { name: 'Guardar humor' }).click();
  await expect(popup).toHaveCount(0);
  await page.goto('/#day');
  await expect(page.getByText('Bem · 4 de 5', { exact: true })).toBeVisible();
});

test('notificação simulada de remédio abre o popup do lembrete', async ({ page }) => {
  await page.goto('/#reminder-settings');
  await page.getByRole('button', { name: 'Testar lembrete de remédio' }).click();
  await page.getByRole('button', { name: /Notificação: Hora do remédio/ }).click();
  await expect(page.getByRole('heading', { name: 'Risperidona, 8 gotas' })).toBeVisible();
  await page.getByRole('button', { name: 'Dei as 8 gotas agora' }).click();
  await expect(page.getByText('Dose registrada no histórico de hoje.')).toBeVisible();
});

test('preferências dos lembretes persistem e cabem no celular', async ({ page }) => {
  await page.goto('/#reminder-settings');
  await page.getByRole('checkbox', { name: /Lembrete de remédio/ }).uncheck({ force: true });
  await page.getByLabel('Todo dia às').fill('18:45');
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /Lembrete de remédio/ })).not.toBeChecked();
  await expect(page.getByLabel('Todo dia às')).toHaveValue('18:45');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test('humor não aparece no registro diário, só pela notificação', async ({ page }) => {
  await page.goto('/#daily');
  await expect(page.getByRole('button', { name: /^Sono/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Humor/ })).toHaveCount(0);
});

test('depois de escolher a criança, escolhe o que acompanhar (mais de uma opção)', async ({ page }) => {
  await page.goto('/#children');
  await page.getByRole('button', { name: 'Continuar com Lia' }).click();
  await expect(page.getByRole('heading', { name: 'O que você quer acompanhar?' })).toBeVisible();
  const option = (name: string) => page.getByRole('button', { name: new RegExp(`^${name}`) });
  for (const name of ['Crises', 'Terapias', 'Outros acontecimentos']) await option(name).click();
  await expect(option('Sono')).toHaveAttribute('aria-pressed', 'true');
  await expect(option('Alimentação')).toHaveAttribute('aria-pressed', 'true');
  await expect(option('Crises')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Continuar com 2 itens' }).click();
  await page.getByRole('button', { name: 'Registro', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Sono/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Comida/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Frequência alimentar/ })).toBeVisible();
  for (const name of [/^Crise/, /^Terapia/, /^Outro/]) await expect(page.getByRole('button', { name })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Crise/ })).toHaveCount(0);
  await page.goto('/#profile');
  await page.getByRole('button', { name: /^O que acompanhar/ }).click();
  await expect(option('Sono')).toHaveAttribute('aria-pressed', 'true');
  await expect(option('Crises')).toHaveAttribute('aria-pressed', 'false');
  await option('Crises').click();
  await page.getByRole('button', { name: 'Continuar com 3 itens' }).click();
  await expect(page.getByRole('heading', { name: 'Meu perfil' })).toBeVisible();
});

test('não deixa continuar sem escolher nada para acompanhar', async ({ page }) => {
  await page.goto('/#tracking');
  for (const name of ['Sono', 'Crises', 'Alimentação', 'Terapias', 'Outros acontecimentos']) await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
  await expect(page.getByRole('button', { name: 'Escolha pelo menos um' })).toBeDisabled();
});

test('registro de outros acontecimentos sempre pede para digitar o que foi', async ({ page }) => {
  await page.goto('/#daily');
  await page.getByRole('button', { name: /^Outro/ }).click();
  const next = page.getByRole('button', { name: 'Continuar', exact: true });
  const whatField = page.getByLabel('O que foi?');
  await expect(whatField).toBeVisible();
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Conquista', exact: true }).click();
  await expect(next).toBeDisabled();
  await whatField.fill('Visita da avó, ficou agitada.');
  await expect(next).toBeEnabled();
  await next.click();
  await next.click();
  await next.click();
  await page.getByRole('button', { name: 'Salvar registro' }).click();
  await expect(page.getByText('Conquista', { exact: true })).toBeVisible();
  await expect(page.getByText('Visita da avó, ficou agitada.', { exact: true })).toBeVisible();
});
