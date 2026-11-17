> **Papéis no monorepo:** o app do **cuidador** em produção é o Expo [`Mobile_Caregiver`](../Mobile_Caregiver) (API real de pacientes, diário, medicação, convites). Este `Frontend_APP` (Vite + Capacitor) é **demo / referência visual** com auth real, mas **crianças e desfechos em `localStorage`** — não use como cliente de produção para paciente/convite. Convites do backend apontam para deep link `acolhertea://signup` (Mobile), não para este Vite.

# Acolher-TEA

Frontend navegável para Android, inspirado nas telas de referência. React 19, TypeScript, Tailwind CSS 4, Vite e Capacitor 7. Conta, login e sessão usam a API do repositório [AcolherTEA/Backend_Server](https://github.com/AcolherTEA/Backend_Server) (Spring Boot, PostgreSQL e Redis).

## Executar com Docker (tudo junto)

O `compose.yaml` sobe banco, Redis, API e o site. A API é construída a partir do clone do Backend_Server, que deve ficar ao lado desta pasta (padrão `../AcolherTEA/Backend_Server`; mude com `BACKEND_DIR` no `.env`, veja `.env.example`).

```sh
git clone https://github.com/AcolherTEA/Backend_Server.git ../AcolherTEA/Backend_Server
docker compose up -d --build
```

- Site: <http://localhost:4173> (o nginx repassa `/api` para a API)
- API: <http://localhost:8080/api/v1/health>
- PostgreSQL: `localhost:5432` (banco `acolher_tea`, usuário e senha `acolher`). As migrações do Flyway rodam quando a API sobe.

Para apagar o banco e começar do zero: `docker compose down -v`.

As imagens ficam fixadas em Alpine 3.23 (`postgres:16-alpine3.23`, `node:22-alpine3.23` e, para a API, `eclipse-temurin:21-*-alpine-3.23` via `additional_contexts`). Imagens com Alpine 3.24 não rodam em algumas instalações do Docker Desktop: os arquivos da camada base saem vazios e o container falha com `exec format error`.

## Executar no navegador (desenvolvimento)

Suba só o backend no Docker e rode o Vite, que repassa `/api` para `http://localhost:8080` (mude com `API_PROXY_TARGET`):

```sh
docker compose up -d postgres redis api
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Em celular na mesma rede, use o IP do computador e a porta 5173. O app ocupa a tela inteira do celular e respeita as áreas seguras do aparelho (barra de status, notch). No computador, aparece numa coluna com a largura de um celular, no meio da tela.

```sh
npm run build
npm run preview
```

## Android

O app Android é a pasta `android/`: um projeto nativo (Capacitor 7, pacote `br.com.acolhertea.app`, Android 6 a 15) que carrega as mesmas telas de `src/`. As telas compiladas entram no projeto Android com `npm run android:sync` e não ficam no git.

### Baixar o APK pronto (GitHub)

A cada push na `main`, o GitHub Actions (`.github/workflows/android-apk.yml`) gera o APK de teste e publica em **Releases › Acolher-TEA Android (teste)** (tag `android-latest`). Ele também fica como artefato em cada execução da aba **Actions**. Para instalar, baixe o `acolher-tea-debug.apk` no celular e permita instalar apps dessa fonte.

O app precisa saber onde está a API, porque no celular não existe o proxy `/api` do site. O padrão é `http://10.0.2.2:8080`, que é a API do computador vista pelo emulador. Para um celular de verdade, crie a variável `VITE_API_URL` em **Settings › Secrets and variables › Actions › Variables** com o endereço da API (o IP do computador na mesma rede, ex. `http://192.168.0.10:8080`, ou a API publicada) e rode o workflow de novo.

### Gerar o APK no computador

Precisa do JDK 21 e do Android SDK (plataforma 35 e build-tools 34), que o Android Studio instala, ou das ferramentas de linha de comando do SDK em `%LOCALAPPDATA%\Android\Sdk`.

```powershell
$env:VITE_API_URL = 'http://10.0.2.2:8080'   # emulador; celular: http://IP-do-computador:8080
npm run android:sync
cd android
.\gradlew.bat assembleDebug
```

O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk`. Com o Android Studio, `npm run android:open` abre o projeto e **Run** instala no emulador ou no celular.

O APK de teste (debug) aceita a API em `http://`, sem TLS. O de produção (release) não aceita: ele precisa da API em `https`. O compose já libera no CORS as origens do app (`https://localhost`). Não há chave de assinatura para a Play Store neste projeto.

## Navegação

- Boas-vindas, criação de conta e login pela API, seleção e adição de criança. Depois de escolher a criança, a pessoa marca o que quer acompanhar (sono, crises, alimentação, terapias, outros; pode ser mais de um). O Registro diário mostra só isso, e dá para mudar em Perfil › O que acompanhar.
- Início, registro diário e fluxos de sono, crise, comida, terapia e outros acontecimentos. O humor entra só pela notificação do celular.
- Intercorrência clínica com tipo, momento, temperatura e observação.
- Rede de cuidado: pai, mãe, colégio, médica e terapeuta, seleção individual ou de todos, e o aviso, que abre o WhatsApp, o SMS ou o e-mail do aparelho com a mensagem pronta.
- Lembretes e confirmação de medicação, histórico pesquisável, seleção de anexos, resumo do dia, Minha semana, resumo factual para consulta, guia e perfil.

Rotas usam hash, por exemplo `/#home`, `/#daily`, `/#contacts` e `/#profile`. Isso permite recarregar qualquer tela no navegador e no WebView.

## Conexão com a API

O client da API é gerado pelo [Orval](https://orval.dev) a partir de um contrato OpenAPI, no mesmo fluxo do sstech-plataforma. O Backend_Server não publica OpenAPI, então o contrato fica aqui no frontend, escrito a partir dos controllers e DTOs do backend:

```text
docs/openapi/openapi.yaml  →  src/api/generated/  →  telas
        manual                   100% gerado          manual
```

| Arquivo | O que é |
| --- | --- |
| `docs/openapi/openapi.yaml` | Contrato da API: rotas, headers (`X-Client-Id`), corpos, respostas e os formatos de erro. Atualize quando o backend mudar. As tags (sem acento) viram os nomes dos arquivos gerados. |
| `src/api/generated/` | Gerado pelo Orval: `<tag>.ts` com hooks do TanStack Query (`useLogin`, `useRegister`, `useRequiredTerms`…, e as versões `…Hook` para chamar direto), `models/` com os tipos e `zod/` com os schemas de validação. Não edite. |
| `src/api/custom-fetcher.ts` | Manual: o `useCustomFetch` que todos os hooks gerados usam. Faz o `fetch`, põe o `Bearer` da conta do `X-Client-Id` (só nas rotas protegidas) e, se a API responder 401, renova com o refresh token e repete a chamada. |
| `src/stores/useAuthUserStore.ts` | Manual: sessões da família e do médico (zustand, salvas no `localStorage` em `acolher-auth`). |
| `src/hooks/useAuthAPI.ts` | Manual: login, cadastro, aceite de termos, sair e Google usando os hooks gerados, com as mensagens de erro em português. |
| `orval.config.mjs` | Configuração do Orval. |

Depois de mudar o `openapi.yaml`, gere o client com `npm run api:client` (ele também roda sozinho antes do `npm run dev`). O client gerado fica versionado no repositório, então o build e o Docker não dependem dele ser gerado de novo.

Cada chamada leva o `X-Client-Id` da conta: `mobile-caregiver` para a família e `web-physician` para o painel do médico.

- **Cadastro da família** (`/#signup`): nome, CPF, telefone opcional, e-mail, senha (8 caracteres ou mais) e o aceite dos termos que a API exige no cadastro (hoje, LGPD 1.0, buscado em `/legal-terms/required`).
- **Login** (`/#login`): se a API responder `CONSENT_REQUIRED`, a tela mostra o termo atualizado e entra pelo `/auth/consents` depois do aceite.
- **Médico** (`/#doctor-login` e `/#doctor-signup`): login e cadastro com CRM, UF e especialidade.
- **Sair** chama `/auth/logout`, que revoga a sessão no servidor.
- **Google**: o botão pede a URL ao `/auth/google/authorize-url`. Quando a pessoa volta com `?ticket=`, o app conclui pelo `/auth/google/complete`. Só funciona com `GOOGLE_OAUTH_CLIENT_ID` e `GOOGLE_OAUTH_CLIENT_SECRET` configurados e com `GOOGLE_OAUTH_REDIRECT_URI` apontando para o site. Sem isso, o botão avisa que não está configurado. A API só aceita Google para contas já cadastradas com CPF.
- Sem sessão, as telas da família levam a `/#login` e o painel do médico leva a `/#doctor-login`.
- Recuperação de senha ainda não existe na API.

## Dados e integrações futuras

A API ainda não tem crianças, registros, contatos nem anexos. Esses dados continuam no aparelho: `src/data.ts` reúne os contatos, registros iniciais e funções de armazenamento. Registros, nomes de crianças, seleção de contatos e confirmação de medicação usam `localStorage` com prefixo `acolher-`. Os contatos, as crianças iniciais (Lia e Téo), a medicação e a agenda ainda são dados de exemplo, iguais para quem usar o aparelho: não é um prontuário separado por criança nem por conta. Não use dados reais de pacientes.

**Ligar 192** abre a ligação do celular (`tel:192`). O **aviso para a rede** abre o WhatsApp, o SMS ou o e-mail com a mensagem pronta: a pessoa escolhe os contatos e envia, o app não envia nada sozinho (avisos dentro do app dependem de a API ganhar notificações). Com a escola na lista, a mensagem vai só com o essencial, sem detalhes nem observação. Os **anexos** guardam o arquivo no próprio aparelho (IndexedDB, em `src/attachments.ts`) e abrem ao tocar; não há upload. **Minha semana**, os dias seguidos e as contagens do início vêm dos registros (cada registro guarda a data; registros antigos sem data contam como de hoje). O guia reserva espaço para orientações da equipe e não fornece prescrição.

Quando a API ganhar esses módulos, descreva os novos endpoints no `docs/openapi/openapi.yaml`, rode `npm run api:client` e troque as operações locais pelos hooks gerados em `src/api/generated/` (persistência por criança, upload, permissões e envio de notificações). `src/App.tsx` contém os fluxos, `src/styles.css` os tokens visuais e componentes; `capacitor.config.ts` configura o aplicativo nativo.

## Registros e perguntas

- **Crise**: o fator causal aceita mais de uma opção ("Não sei" é exclusiva e limpa as demais). Há uma etapa com a escala funcional de comportamento **SETA** (Sensorial, Escape, Tangível, Atenção), com "Não", "Um pouco" ou "Muito" para cada função. É a percepção do cuidador; a interpretação clínica fica com a equipe.
- **Comida**: além de como foi a alimentação, registra o tipo de alimento (seleção múltipla).
- **Frequência alimentar** (`/#ffq`): questionário resumido com 11 grupos de alimentos, perguntando em quantos dos últimos 7 dias cada um apareceu. Fica em Registro diário › Da semana.
- **Pergunta da semana** (`/#weekly`): "Nesta semana, mudou alguma coisa na rotina?". Aparece no Início até ser respondida e vira um registro no histórico. O texto e as opções ficam em `src/WeeklyQuestion.tsx`.
- **Outros acontecimentos**: esse registro sempre pede para digitar "O que foi?" antes de continuar, independente do rótulo rápido escolhido (Conquista, Rotina, Escola ou Outro).
- **Humor**: não tem tela no Registro diário. Ele é registrado só pela régua do humor, no popup aberto pela notificação do celular.

## Painel do médico

Uma tela separada para computador, com layout próprio de painel: o médico escolhe o que a família deve acompanhar em cada paciente. Acesse por **Sou profissional de saúde**, na tela de boas-vindas, ou direto em `/#doctor`. É preciso entrar com uma conta de médico da API (`/#doctor-login`; quem não tem conta usa **Criar conta de profissional**).

- `/#doctor`: lista de pacientes (a mesma lista de crianças do app da família), com um resumo do que já está configurado. O campo de busca acima da lista filtra pelo nome, sem diferenciar maiúsculas nem acentos.
- `/#doctor/<nome>`: visão geral com contagens factuais do que foi registrado (sem interpretação clínica) e a escolha do que acompanhar — Sono, Crises, Alimentação, Terapias, Outros acontecimentos. É preciso manter pelo menos um marcado.

A escolha do médico substitui o que a família configurou: ambos os lados leem e escrevem a mesma preferência por criança (`acolher-tracked` no `localStorage`), já que a API ainda não guarda pacientes nem essa preferência. O alerta de crise e os lembretes de remédio continuam sempre disponíveis para a família, independente do que o médico escolher aqui.

## Lembretes no celular

Em Perfil › Lembretes no celular (`/#reminder-settings`) ficam dois lembretes diários: a **régua do humor** (horário editável, padrão 19:30) e o **remédio** (20:00, horário da receita de exemplo). No Android eles são notificações locais do sistema (`@capacitor/local-notifications`); ao tocar em uma, o app abre com o popup correspondente. O Android não desenha a régua dentro da notificação: ela mostra o texto e o popup traz a régua interativa.

```sh
npm install
npm run android:sync
```

O app pede a permissão de notificação ao entrar; se for negada, a tela de lembretes explica como liberar. O botão **Testar** dispara o lembrete em cerca de 5 segundos no aparelho; no navegador ele aparece no topo da tela, com o app aberto. No popup do remédio, **Lembrar de novo em 30 minutos** agenda o mesmo lembrete para meia hora depois. Os lembretes são reagendados a cada abertura do app e a cada mudança de preferência. Sem a permissão de alarmes exatos do Android, o sistema pode atrasar o aviso alguns minutos.

## Testes de navegação

```sh
npx playwright install chromium
npm run test:e2e
```

Os testes cobrem entrada, registro persistido, intercorrência, seleção de destinatários, crise com vários fatores e escala SETA, tipo de alimento, questionário de frequência alimentar, pergunta da semana, os popups dos lembretes, o painel do médico e a conexão com a API (`tests/auth.spec.ts`: cadastro, aceite LGPD, erros, Google, sair e rotas protegidas). `tests/real-app.spec.ts` confere que nenhuma tela se apresenta como demonstração e cobre a ligação 192, o anexo guardado no aparelho, o lembrete de 30 minutos e as contagens reais. `tests/doctor.spec.ts` roda em viewport de computador, diferente dos outros arquivos. A configuração inicia o Vite automaticamente.

Os testes não precisam da API: `tests/fixtures.ts` entra com sessões de teste e responde as rotas `/api/v1/**`. Importe `test` e `expect` de `./fixtures`, não de `@playwright/test`. Para um teste sem sessão, use `test.use({ signedIn: false })`.

Referências de configuração: [Tailwind com Vite](https://tailwindcss.com/docs/installation/using-vite) e [Capacitor](https://capacitorjs.com/docs).

## Cuidador e família

A tela Minha semana valoriza a presença e os registros, sem avaliar sintomas ou doses. O resumo para consulta mostra apenas contagens factuais. A antiga rota `/#evolution` abre Minha semana e não expõe gráficos clínicos. Gráficos longitudinais ficam reservados a um futuro aplicativo médico; este frontend não possui área médica nem controle de acesso real. O backend deverá impor as permissões quando for integrado. As contagens não atestam a veracidade dos relatos.
