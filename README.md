# Acolher-TEA

Frontend navegável para Android, inspirado nas telas de referência. React 19, TypeScript, Tailwind CSS 4, Vite e Capacitor 7. Não há backend.

## Executar no navegador

```sh
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Em celular na mesma rede, use o IP do computador e a porta 5173. A interface ocupa a tela do celular; no computador, aparece em uma apresentação de aplicativo.

```sh
npm run build
npm run preview
```

## Android

A pasta `android/` contém o projeto nativo gerado pelo Capacitor.

```sh
npm run android:sync
npm run android:open
```

No Android Studio, aguarde o Gradle sincronizar, escolha um aparelho ou emulador e execute **Run**. Para gerar um APK de desenvolvimento, use **Build > Generate App Bundles or APKs > Generate APKs**, ou, no Windows com SDK e JDK configurados:

```powershell
cd android
.\gradlew.bat assembleDebug
```

O APK ficará em `android/app/build/outputs/apk/debug/app-debug.apk`. Capacitor 7 requer Android Studio com JDK 21 e SDK Android 35. Após editar o frontend, execute `npm run android:sync` novamente. Não há APK assinado para publicação nem credenciais neste projeto.

## Navegação

- Boas-vindas, criação de conta e login simulados, seleção e adição de criança.
- Início, registro diário e fluxos de sono, crise, humor, comida, terapia e outros acontecimentos.
- Intercorrência clínica com tipo, momento, temperatura e observação.
- Rede de cuidado: pai, mãe, colégio, médica e terapeuta, seleção individual ou de todos, mensagem e confirmação de aviso simulado.
- Lembretes e confirmação de medicação, histórico pesquisável, seleção de anexos, resumo do dia, Minha semana, resumo factual para consulta, guia e perfil.

Rotas usam hash, por exemplo `/#home`, `/#daily`, `/#contacts` e `/#profile`. Isso permite recarregar qualquer tela no navegador e no WebView.

## Dados e integrações futuras

`src/data.ts` reúne os contatos, registros iniciais e funções de armazenamento. Registros, nomes de crianças, seleção de contatos e confirmação de medicação usam `localStorage` com prefixo `acolher-`. São dados demonstrativos compartilhados no protótipo, não um prontuário separado por criança. Não use dados reais de pacientes.

Login e Google não autenticam; chamadas, mensagens e lembretes não são enviados. Calendário, sequência de dias e datas de referência são ilustrativos. A seleção de anexos guarda somente o nome do arquivo, sem upload nem persistência do conteúdo. O guia reserva espaço para orientações da equipe e não fornece prescrição.

Para integrar o backend, substitua as operações locais por serviços de API e implemente autenticação, persistência por criança, upload, permissões e envio de notificações. `src/App.tsx` contém os fluxos, `src/styles.css` os tokens visuais e componentes; `capacitor.config.ts` configura o aplicativo nativo.

## Testes de navegação

```sh
npx playwright install chromium
npm run test:e2e
```

Os testes cobrem entrada, registro persistido, intercorrência e seleção de destinatários. A configuração inicia o Vite automaticamente.

Referências de configuração: [Tailwind com Vite](https://tailwindcss.com/docs/installation/using-vite) e [Capacitor](https://capacitorjs.com/docs).

## Cuidador e família

A tela Minha semana valoriza a presença e os registros, sem avaliar sintomas ou doses. O resumo para consulta mostra apenas contagens factuais. A antiga rota `/#evolution` abre Minha semana e não expõe gráficos clínicos. Gráficos longitudinais ficam reservados a um futuro aplicativo médico; este frontend não possui área médica nem controle de acesso real. O backend deverá impor as permissões quando for integrado. As contagens não atestam a veracidade dos relatos.
