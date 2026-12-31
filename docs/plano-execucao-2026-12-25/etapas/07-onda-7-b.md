# Onda 7 (parte B) — E137 a E147

> Um só jeito de buscar dados, testes que protegem o que dói e registro de erro. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E137 — Regra de lint: tela não fala direto com o banco
- **Rastreio:** AT-01-C3 · AT-01-E6
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E129, E132, E141
- **Objetivo de negócio:** para de crescer a lista de telas com consulta própria, origem de números diferentes para o mesmo dado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1: 57 arquivos de tela importam `@/integrations/supabase/client` (46 em `components`, 11 em `pages`). Ação: regra `no-restricted-imports` em `eslint.config.js` para `src/components/**` e `src/pages/**`; aceite: arquivo novo de tela com o cliente do banco reprova no CI; a lista de exceções só diminui.
- **Escopo — fazer:** 1) adicionar a regra; 2) lista de exceções com os arquivos atuais (gerada por `rg`); 3) guard que falha se a lista crescer.
- **Escopo — NÃO fazer:** migrar arquivos (E138, E139).
- **Arquivos/objetos esperados:** `eslint.config.js`, lista de exceções, guard em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] `npx eslint .` → exit 0 com a regra ativa e a lista de exceções
  - [ ] PR de prova com componente novo importando o cliente do banco → vermelha (link) e fechada sem merge
  - [ ] PR mergeada na `main` (link)
- **Evidência a anexar:** links das PRs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E138 — Tirar o cliente do banco das páginas
- **Rastreio:** AT-01-C3 · AT-01-E7
- **Onda / ordem:** Onda 7 · depois de E137 · paralelizável com E129, E141, E145
- **Objetivo de negócio:** as telas principais passam a compartilhar cache e a mostrar o mesmo número em todo lugar.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1: "dois modelos de busca: 30 arquivos com React Query, 70 com Supabase + `useEffect`"; 11 páginas importam o cliente. A auditoria estima 5 a 8 dias para os 57 arquivos, "por fatias".
- **Escopo — fazer:** para cada página da lista de exceções: mover a consulta para um gancho em `src/hooks` com React Query, manter o comportamento e tirar a página da lista. Uma PR por grupo de até 4 páginas.
- **Escopo — NÃO fazer:** mudar regra de negócio; mexer em `LessonPlayer` além do necessário (E166).
- **Arquivos/objetos esperados:** páginas de `src/pages` listadas nas exceções; ganchos novos em `src/hooks`
- **Checklist de conclusão:**
  - [ ] `rg -l "integrations/supabase/client" src/pages` → 0 arquivos
  - [ ] `npm test` → 0 falhas; cada página migrada tem teste de renderização
  - [ ] PRs mergeadas e deploy `READY` no último commit (id)
  - [ ] Em produção: cada página migrada abre com dados (capturas)
- **Evidência a anexar:** links das PRs, id do deploy, capturas.
- **Rollback:** reverter a PR do grupo com problema.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E139 — Tirar o cliente do banco dos componentes
- **Rastreio:** AT-01-C3 · AT-01-E7
- **Onda / ordem:** Onda 7 · depois de E138 · paralelizável com E141, E145, E148
- **Objetivo de negócio:** fica um só modelo de dados para manter, e a lista de exceções acaba.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** 46 componentes importam o cliente do banco (dimensão 1); contagem atual ⚠ confirmar na execução (as Ondas 1 e 4 removem alguns).
- **Escopo — fazer:** mesma mecânica de E138, por área (admin, gamificação, curso, perfil), uma PR por área.
- **Escopo — NÃO fazer:** redesenhar telas; juntar áreas numa PR só.
- **Arquivos/objetos esperados:** componentes de `src/components` listados nas exceções; ganchos em `src/hooks`
- **Checklist de conclusão:**
  - [ ] `rg -l "integrations/supabase/client" src/components src/pages` → 0 arquivos e lista de exceções vazia
  - [ ] `npm test` → 0 falhas
  - [ ] PRs mergeadas e deploy `READY` no último commit (id)
  - [ ] Em produção: admin, ranking, perfil e curso abrem com dados (capturas)
  - [ ] Inventário atualizado: AT-01-C3, AT-01-E6, AT-01-E7 → resolvido (E137 a E139)
- **Evidência a anexar:** links das PRs, id do deploy, capturas.
- **Rollback:** reverter a PR da área com problema.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E140 — Registrar as decisões vivas em ADRs curtos
- **Rastreio:** AT-01-A5 · AT-01-C5 · AT-07-C5
- **Onda / ordem:** Onda 7 · depois de E107, E090 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** um agente novo sabe qual padrão seguir sem repetir o antigo.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1, achado 5 ("sem ADR"); ação: quatro ADRs em `docs/adr/` (dados via React Query, migrations e Lovable, npm como gerenciador, progresso no banco), citados em `AGENTS.md`. Dimensão 7: extrair 5 decisões já escritas em `regras-dominio.md` (domínio no hook, view como dona, segredo do cron, XP no front, corte de 90%).
- **Escopo — fazer:** 1) escrever os ADRs com contexto, decisão, consequência e data; 2) onde a decisão mudou neste plano (XP saiu do front em E100; progresso foi para o banco em E107), registrar a versão atual; 3) citar em `AGENTS.md` e rodar o verificador de integridade.
- **Escopo — NÃO fazer:** registrar decisão ainda pendente do dono como tomada.
- **Arquivos/objetos esperados:** `docs/adr/0001-*.md` em diante, `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] `ls docs/adr | wc -l` → 9 ou mais arquivos, cada um com data, motivo e consequência
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-01-A5, AT-01-C5 → resolvido (E140); AT-07-C5 → parcial (CHANGELOG em E186)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E141 — Testes no navegador: estrutura e os 3 primeiros fluxos
- **Rastreio:** AT-17-C3 · AT-17-A1
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E129, E132, E137
- **Objetivo de negócio:** entrar, abrir aula e concluir curso passam a ser testados como o colaborador usa.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 17: 0 teste de navegador; `@playwright/test` instalado sem uso. Ação "Seis fluxos no navegador" (depende da homologação): entrar; abrir aula; concluir curso; passar no quiz e baixar certificado; verificar certificado sem login; admin edita curso.
- **Escopo — fazer:** 1) configuração do Playwright apontando para a prévia ligada à homologação; 2) contas fictícias de homologação; 3) fluxos: entrar, abrir aula, concluir curso.
- **Escopo — NÃO fazer:** rodar contra produção; guardar senha de teste no repositório.
- **Arquivos/objetos esperados:** `playwright.config.ts`, pasta `e2e/`
- **Checklist de conclusão:**
  - [ ] `npx playwright test` contra a homologação → 3 fluxos verdes (relatório anexado)
  - [ ] `rg -n "password" e2e playwright.config.ts` → só leitura de variável de ambiente
  - [ ] PR mergeada na `main` (link)
- **Evidência a anexar:** link da PR e relatório.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E142 — Testes no navegador: 3 fluxos restantes e execução em cada PR
- **Rastreio:** AT-17-C3 · AT-05-E8
- **Onda / ordem:** Onda 7 · depois de E141 · paralelizável com E138, E145, E148
- **Objetivo de negócio:** nenhuma PR entra quebrando quiz, certificado ou a edição de curso.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** aceite: os seis fluxos "rodam em cada PR contra homologação". Dimensão 5: `E2E_EMAIL` e `E2E_PASSWORD` existem nos secrets e nenhum workflow os lê.
- **Escopo — fazer:** 1) fluxos: passar no quiz e baixar certificado; verificar certificado sem login; admin edita curso; 2) job no CI que roda os seis contra a prévia da PR, lendo os dois secrets (apontados para contas de homologação); 3) PR de prova que quebra um fluxo.
- **Escopo — NÃO fazer:** usar conta real; tornar o job obrigatório no ruleset antes de 5 execuções verdes seguidas.
- **Arquivos/objetos esperados:** `e2e/`, `.github/workflows/` (job novo)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para o job e para os secrets apontarem para homologação
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] Run da PR: 6 fluxos verdes (link)
  - [ ] PR de prova que quebra o botão de concluir aula → job vermelho (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-17-C3, AT-05-E8 → resolvido (E141, E142)
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E143 — Apagar os testes que testam a si mesmos
- **Rastreio:** AT-17-C4 · AT-17-A2
- **Onda / ordem:** Onda 7 · depois de E052 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** o número de testes verdes volta a dizer algo sobre o produto.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 17: 9 arquivos, 155 casos, não importam código do produto (`security.test.ts` confere expressões declaradas nele mesmo; `auth.test.tsx`, `edgeCases`, `fuzzySearch`, `performanceOptimizations` no mesmo molde; outros procuram texto no código-fonte). Ação: apagar os 5 que testam a si mesmos; aceite: todo arquivo de teste importa código do produto.
- **Escopo — fazer:** 1) listar os arquivos de teste sem importação de `src/` (fora de `src/test`) ou de `supabase/functions`; 2) apagar os que testam a si mesmos; 3) guard que falha com arquivo de teste sem importação do produto.
- **Escopo — NÃO fazer:** apagar teste que cobre código real, mesmo fraco.
- **Arquivos/objetos esperados:** arquivos de `src/test/` listados na PR; guard em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] Lista dos arquivos apagados na PR, com o motivo de cada um
  - [ ] Guard novo: teste sem importação do produto → falha (`npm run guards` → 0 falhas na `main`)
  - [ ] `npm test` → 0 falhas; PR mergeada (link)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E144 — Cobrir quiz e certificado com teste real e medir a cobertura
- **Rastreio:** AT-17-C4 · AT-17-A1 · AT-17-A3
- **Onda / ordem:** Onda 7 · depois de E104, E143 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** as regras que viram prova de treinamento passam a ter teste e número de cobertura.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 17, achados 1 e 3: "login, aula, quiz, certificado e progresso não têm teste"; "cobertura desconhecida, sem meta nem medição". Ação: cobrir `LessonPlayer` (feito em E007), `useQuizzes` e `generate-certificate`; gap: cobertura mínima nas regras de prova.
- **Escopo — fazer:** 1) testes de `useQuizzes` (envio, recusa, revisão) sem substituto permissivo do banco; 2) testes Deno de `generate-certificate`; 3) ligar a medição de cobertura do vitest e registrar o número dos arquivos de prova; 4) propor ao dono um piso para esses arquivos.
- **Escopo — NÃO fazer:** impor meta global de cobertura; adicionar dependência nova sem avisar na PR.
- **Arquivos/objetos esperados:** testes em `src/test/` e `supabase/functions/generate-certificate/`, `vitest.config.ts`
- **Checklist de conclusão:**
  - [ ] `npm test` e `deno test` → 0 falhas, com os casos novos listados na PR
  - [ ] Cobertura de `useQuizzes.ts`, `LessonPlayer.tsx` e da edge de certificado registrada (números)
  - [ ] PR mergeada (link)
  - [ ] Inventário atualizado: AT-17-A1, AT-17-A3, AT-17-C4 → resolvido (E007, E143, E144)
- **Evidência a anexar:** link da PR e relatório de cobertura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E145 — Registro estruturado de erro nas 13 funções de servidor
- **Rastreio:** AT-09-A3 · AT-09-C3
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E138, E141, E148
- **Objetivo de negócio:** certificado que não sai ou e-mail que não vai passa a deixar pista.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 9, achado 3: "edges falham sem deixar log". Ação: `supabase/functions/_shared/log.ts` com nível, função, id da requisição e mensagem em JSON; gravar erro no `catch` e devolver mensagem genérica com o id; nunca incluir e-mail. Aceite: erro forçado aparece nos logs com o mesmo id mostrado ao usuário. O número de funções pode ser menor que 13 depois de E078 e E079.
- **Escopo — fazer:** 1) criar o utilitário; 2) usar em todas as funções existentes; 3) teste Deno do utilitário; 4) publicar pelo workflow.
- **Escopo — NÃO fazer:** registrar corpo de requisição, e-mail, token ou IP.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/log.ts` e o `index.ts` de cada função
- **Checklist de conclusão:**
  - [ ] `rg -L "_shared/log" supabase/functions/*/index.ts` → nenhuma função sem o utilitário
  - [ ] `deno test --allow-env supabase/functions` → 0 falhas
  - [ ] PR mergeada (link) e funções publicadas (runs)
  - [ ] Erro forçado em homologação aparece no log com o mesmo id devolvido na resposta (trecho anexado, sem dado pessoal)
  - [ ] Inventário atualizado: AT-09-A3, AT-09-C3 → resolvido (E145)
- **Evidência a anexar:** link da PR, runs e trecho do log.
- **Rollback:** publicar as versões anteriores e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E146 — Prazo de descarte por tabela de registro
- **Rastreio:** AT-09-A5 · AT-09-C5
- **Onda / ordem:** Onda 7 · depois de E117, E126 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** dado pessoal em registro deixa de ficar guardado sem prazo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D22
- **Contexto mínimo (fonte):** dimensão 9, achado 5: "dado pessoal em log sem prazo de descarte". Ação "Retenção por tabela": `audit_logs` 12 meses; `login_attempts`, `webhook_deliveries` e `app_events` 90 dias; histórico do agendador 7 dias; sobre `cleanup_old_security_logs`. Aceite: job diário apaga e registra quantas linhas. Os prazos precisam bater com a política publicada (D22).
- **Escopo — fazer:** 1) confirmar os prazos com o texto de D22; 2) migration que ajusta a função de limpeza e registra a contagem apagada; 3) inversa; 4) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** apagar registros antes de o backup diário existir (E087); encurtar prazo sem o dono.
- **Arquivos/objetos esperados:** nova migration (`cleanup_old_security_logs` e job)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com os prazos confirmados
  - [ ] Estado anterior registrado (definição da função e contagem por tabela antes)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Após a primeira execução do job: registro com a contagem apagada por tabela (consulta anexada)
  - [ ] Inventário atualizado: AT-09-A5, AT-09-C5 → resolvido (E146)
- **Evidência a anexar:** links dos runs e consultas.
- **Rollback:** aplicar a migration inversa; linhas apagadas só voltam pelo backup.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E147 — Registrar os erros de tela que hoje somem
- **Rastreio:** AT-10-A2 · AT-10-C2
- **Onda / ordem:** Onda 7 · depois de E041, E145 · paralelizável com E138, E141, E148
- **Objetivo de negócio:** tela branca de colaborador passa a gerar um sinal para quem cuida do sistema.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D16
- **Contexto mínimo (fonte):** dimensão 10, achado 2: "nenhum rastreamento de erro em produção" (0 Sentry ou similar; nenhum `window.onerror` ou `unhandledrejection`, reconferido em `b92a7a9`). Ação: Sentry com `sendDefaultPii: false` e mapas de código no build; "sem Sentry, usar `app_events`" e registrar os dois eventos globais. Arquivos: `src/main.tsx`, `ErrorBoundary.tsx`, `_shared/log.ts`, `vercel.json` (CSP). A escolha (serviço pago ou tabela própria) é D16.
- **Escopo — fazer:** conforme D16: (a) tabela própria (recomendado): registrar `error` e `unhandledrejection` e os erros das fronteiras de erro em `app_events`, com a versão publicada; ou (b) Sentry sem dado pessoal, com o endereço liberado na CSP.
- **Escopo — NÃO fazer:** enviar dado pessoal a terceiro; contratar serviço sem aprovação de custo.
- **Arquivos/objetos esperados:** `src/main.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/RouteErrorBoundary.tsx`, `src/lib/telemetry.ts`
- **Checklist de conclusão:**
  - [ ] Escolha de D16 registrada (quem/quando)
  - [ ] Teste: erro lançado fora de componente gera um registro (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: erro provocado com conta de teste aparece em menos de 1 minuto, com a tela e a versão (consulta ou captura)
  - [ ] Inventário atualizado: AT-10-A2, AT-10-C2 → resolvido (E147)
- **Evidência a anexar:** link da PR, id do deploy, registro do erro.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
