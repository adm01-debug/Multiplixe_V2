# Onda 2 (parte B) — E042 a E048

> Indicadores do admin, rotinas que falham em silêncio, nota do quiz e XP com um só valor na tela. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E042 — Indicadores do admin lendo fontes reais
- **Rastreio:** AT-10-A3 · AT-10-C3
- **Onda / ordem:** Onda 2 · depois de E039, E041 · paralelizável com E043, E045
- **Objetivo de negócio:** "Visitas" e o mapa de engajamento passam a refletir o uso de verdade.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 10, achado 3: "Visitas" sempre 0; o mapa de calor lê só a auditoria (`src/components/admin/AdminEngagementHeatmap.tsx:20`). Ação "Corrigir os indicadores do admin": `AdminTelemetryWidget.tsx`, `AdminEngagementHeatmap.tsx`, `PlatformAnalytics.tsx:104`; ler de `app_events` e de `user_xp_history`; mostrar "sem dados" em vez de 0.
- **Escopo — fazer:** 1) apontar os três componentes para `app_events` e `user_xp_history`; 2) exibir "sem dados" quando não houver linhas; 3) conferir cada número contra consulta manual.
- **Escopo — NÃO fazer:** criar painel de SLO (E148); criar métricas novas (E163).
- **Arquivos/objetos esperados:** `src/components/admin/AdminTelemetryWidget.tsx`, `src/components/admin/AdminEngagementHeatmap.tsx`, `src/components/admin/PlatformAnalytics.tsx`
- **Checklist de conclusão:**
  - [ ] Tabela indicador × consulta manual na PR, com valores iguais
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: "Visitas" mostra número maior que zero depois de navegar com a conta de teste (captura)
  - [ ] Inventário atualizado: AT-10-A3, AT-10-C3 → resolvido (E042)
- **Evidência a anexar:** link da PR, id do deploy, tabela e captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E043 — Registrar a resposta real das rotinas agendadas e avisar quando falham
- **Rastreio:** AT-10-A1 · AT-10-C1 · AT-10-E1
- **Onda / ordem:** Onda 2 · depois de E003, E004 · paralelizável com E041, E042, E045
- **Objetivo de negócio:** webhook, push e relatório parados deixam de passar semanas sem ninguém saber.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 10, achado 1: "crons que falham aparecem como 100% saudáveis" (o agendador registra que disparou, não o que a função respondeu). Ação: tabela `cron_http_log` com o id devolvido por `net.http_post`, job a cada 5 minutos que completa com a resposta, RLS com leitura só para admin, e `security_alerts` (ou e-mail) quando 3 respostas seguidas não forem 2xx.
- **Escopo — fazer:** 1) migration com `cron_http_log`, RLS e o job de conciliação; 2) alterar os jobs que chamam edges para gravar o id da requisição; 3) regra de alerta após 3 falhas seguidas; 4) aplicar pelo caminho de D04.
- **Escopo — NÃO fazer:** tirar a URL fixa dos crons (E086); mudar as edges chamadas.
- **Arquivos/objetos esperados:** nova migration; tabela `public.cron_http_log`; jobs do `pg_cron` que chamam edges (lista ⚠ confirmar na execução em `inventario/estado/banco.json`)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Estado anterior registrado (definição atual de cada job alterado)
  - [ ] PR mergeada (link) e migration aplicada em produção (registro no ledger)
  - [ ] Depois de um ciclo, `cron_http_log` tem uma linha com `status` preenchido para cada job que chama edge (consulta anexada)
  - [ ] Teste de alerta: 3 respostas não 2xx simuladas geram o alerta (em homologação quando E081 existir; até lá, registrar como pendência da E048)
  - [ ] Inventário atualizado: AT-10-A1, AT-10-C1 → parcial (inventário em E044)
- **Evidência a anexar:** link da PR e consultas.
- **Rollback:** migration inversa: restaurar as definições anteriores dos jobs e `drop table public.cron_http_log`.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E044 — Inventário do banco mostra a resposta real das rotinas
- **Rastreio:** AT-10-A1 · AT-10-C1
- **Onda / ordem:** Onda 2 · depois de E043 · paralelizável com E042, E045
- **Objetivo de negócio:** o retrato semanal do sistema deixa de dizer "0% de falha" para rotina que responde erro.
- **Tipo:** ci · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** a ação da dimensão 10 lista `banco.sql` entre os arquivos; `scripts/inventario/banco.sql` é a consulta que gera `inventario/estado/banco.json`.
- **Escopo — fazer:** 1) incluir no `banco.sql` a taxa de respostas 2xx por job a partir de `cron_http_log`; 2) ajustar o gerador e o teste do gerador; 3) regenerar o inventário.
- **Escopo — NÃO fazer:** mexer no workflow semanal (E060).
- **Arquivos/objetos esperados:** `scripts/inventario/banco.sql`, gerador do banco em `scripts/inventario/`, `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] `npm run guards` → 0 falhas
  - [ ] `inventario/estado/banco.json` traz, por job, a taxa de respostas 2xx (trecho citado na PR)
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-10-A1, AT-10-C1 → resolvido (E043, E044)
- **Evidência a anexar:** link da PR e trecho do inventário.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E045 — Nota do quiz: preparar uma conta só
- **Rastreio:** AT-11-A3 · AT-11-A4 · AT-11-C2
- **Onda / ordem:** Onda 2 · depois de E003, E004 · paralelizável com E039, E041, E042
- **Objetivo de negócio:** nota deixa de ser inflável por resposta repetida, e quiz grande deixa de reprovar quem acerta tudo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 11, achados 3 e 4. Ação "Uma conta de nota só": em `submit_quiz_attempt`, contar cada questão uma vez (`distinct on` por questão) e usar como total o tamanho do plano mostrado ao aluno. Aceite: resposta repetida não muda a nota; 10 de 10 mostradas dá 100%.
- **Escopo — fazer:** 1) escrever a migration que substitui `submit_quiz_attempt`; 2) escrever a migration inversa com a definição atual; 3) descrever na PR o teste de aceite.
- **Escopo — NÃO fazer:** aplicar (E046); gravar a tentativa no servidor (E102 a E104).
- **Arquivos/objetos esperados:** nova migration em `supabase/migrations/` (função `public.submit_quiz_attempt`)
- **Checklist de conclusão:**
  - [ ] PR aberta com a migration, a inversa e o roteiro de teste (link)
  - [ ] Definição atual da função registrada na PR (estado anterior)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E046 — Nota do quiz: aplicar e verificar
- **Rastreio:** AT-11-A3 · AT-11-A4 · AT-11-C2
- **Onda / ordem:** Onda 2 · depois de E037, E045 · paralelizável com E042, E044
- **Objetivo de negócio:** a nota exibida e a nota usada pelo certificado passam a ser a mesma.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** aceite da ação "Uma conta de nota só": resposta repetida não muda a nota; 10 de 10 mostradas dá 100%; nota 40 não emite certificado.
- **Escopo — fazer:** 1) aplicar a migration de E045 pelo caminho de D04; 2) rodar os três testes de aceite com conta de teste; 3) regenerar o inventário do banco.
- **Escopo — NÃO fazer:** corrigir tentativas antigas; mudar o front.
- **Arquivos/objetos esperados:** função `public.submit_quiz_attempt` em produção; `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (definição da função antes da aplicação)
  - [ ] Migration aplicada (registro no ledger) e PR mergeada (link)
  - [ ] Teste 1: resposta repetida → mesma nota; teste 2: 10 de 10 mostradas → 100; teste 3: nota 40 → certificado recusado (saídas anexadas)
  - [ ] Inventário atualizado: AT-11-A3, AT-11-A4, AT-11-C2 → resolvido (E037, E045, E046)
- **Evidência a anexar:** link da PR e saídas dos três testes.
- **Rollback:** aplicar a migration inversa preparada em E045.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E047 — XP, papel, conquistas e sequência com um só valor na tela
- **Rastreio:** AT-01-A3 · AT-01-C4
- **Onda / ordem:** Onda 2 · depois de E036 · paralelizável com E042, E044, E046
- **Objetivo de negócio:** o XP ganho na aula aparece na hora e igual em toda a tela.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1, achado 3: `useUserXP` tem estado próprio em 7 lugares e `useAdminRole` em 8; somar XP no player atualiza só a cópia do player. Ação "Unificar XP, papel e conquistas em React Query": `src/hooks/useUserXP.ts`, `useAdminRole.ts`, `useAchievements.ts`, `useStreaks.ts`, com `useQuery` e `invalidateQueries` em `addXP`.
- **Escopo — fazer:** 1) reescrever os quatro hooks sobre React Query com chaves de `queryKeys`; 2) invalidar a chave de XP ao ganhar XP; 3) ajustar os testes dos hooks.
- **Escopo — NÃO fazer:** fechar `add_user_xp` no banco (E097 a E100); remover hooks mortos (E074).
- **Arquivos/objetos esperados:** `src/hooks/useUserXP.ts`, `src/hooks/useAdminRole.ts`, `src/hooks/useAchievements.ts`, `src/hooks/useStreaks.ts`
- **Checklist de conclusão:**
  - [ ] Teste: duas telas montadas fazem uma só consulta a `user_xp` (`npx vitest run` do arquivo → passa)
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → nenhum erro novo
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: concluir uma aula atualiza o XP da barra inferior sem recarregar (evidência)
  - [ ] Inventário atualizado: AT-01-A3, AT-01-C4 → resolvido (E047)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste, registro do teste manual.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E048 — Verificação da Onda 2
- **Rastreio:** AT-01-A1 · AT-11-A1 · AT-11-A2 · AT-09-A1 · AT-10-A1 · AT-11-A3
- **Onda / ordem:** Onda 2 · depois de E036, E039, E042, E044, E046, E047 · paralelizável com —
- **Objetivo de negócio:** prova de que o que a tela mostra ao aluno e ao admin corresponde ao banco.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** objetivo da Onda 2 deste plano; itens de progresso, visão do admin, telemetria e crons do roteiro da auditoria.
- **Escopo — fazer:** com 2 alunos de teste e 1 admin, repetir em produção as provas de E034, E035, E038, E041, E043 e E046 num único roteiro.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** produção (leitura) e contas de teste
- **Checklist de conclusão:**
  - [ ] Trocar de aba não reinicia a aula; 1 de 2 aulas = 50%
  - [ ] Admin vê o progresso dos 2 alunos e os números batem com a consulta direta
  - [ ] `app_events` recebe as linhas do roteiro; `cron_http_log` com `status` preenchido
  - [ ] Nota repetida não infla; nota 40 não emite certificado
  - [ ] Pendência de E043 (teste do alerta) registrada com a etapa que a fecha
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 2 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
