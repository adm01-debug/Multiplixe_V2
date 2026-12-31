# Onda 2 (parte A) — E034 a E041

> Dado errado exibido como real: sessão que derruba a aula, percentual do curso, visão do admin e telemetria. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E034 — Sessão estável: trocar de aba não derruba a aula nem o quiz
- **Rastreio:** AT-01-A1 · AT-01-A2 · AT-01-C1
- **Onda / ordem:** Onda 2 · depois de E009 · paralelizável com E037, E038, E040
- **Objetivo de negócio:** o colaborador não perde o ponto do vídeo nem as respostas do quiz ao trocar de aba.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** auditoria, dimensão 1, achados 1 e 2: o provedor grava um objeto de usuário novo a cada evento de autenticação (`src/hooks/useAuth.tsx:44` e `:60`), sem comparar o `id`; `LessonPlayer` e `CourseDetail` religam `loading` e a tela inteira vira carregador (`src/pages/LessonPlayer.tsx:130,145`, `src/pages/CourseDetail.tsx:40,61`). `SIGNED_IN` dispara `checkNewDevice()` (`useAuth.tsx:48-52`), que consulta serviço externo e a edge `detect-new-device`.
- **Escopo — fazer:** 1) manter a referência do usuário quando `id` e `updated_at` não mudam; 2) nas duas telas, depender de `user?.id` e ligar `loading` só quando o curso ainda é nulo; 3) chamar `checkNewDevice` só em login novo; 4) teste que emite `TOKEN_REFRESHED` e `SIGNED_IN` com o mesmo `id`.
- **Escopo — NÃO fazer:** tirar a consulta de IP do navegador (E127); migrar hooks para React Query (E047).
- **Arquivos/objetos esperados:** `src/hooks/useAuth.tsx`, `src/pages/LessonPlayer.tsx`, `src/pages/CourseDetail.tsx`, teste novo em `src/test/`
- **Checklist de conclusão:**
  - [ ] Teste novo: com o mesmo `id`, o player continua montado, sem nova consulta e sem chamada a `detect-new-device` (`npx vitest run` do arquivo → passa)
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → nenhum erro novo
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: trocar de aba durante uma aula e voltar mantém o vídeo no mesmo ponto (evidência)
  - [ ] Inventário atualizado: AT-01-A1, AT-01-A2, AT-01-C1 → resolvido (E034)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste, registro do teste manual.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E035 — Percentual do curso correto na tela (correção rápida)
- **Rastreio:** AT-11-A1 · AT-11-C1
- **Onda / ordem:** Onda 2 · depois de E034 · paralelizável com E037, E038, E040
- **Objetivo de negócio:** o curso só aparece como 100% quando todas as aulas foram concluídas.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 11, achado 1: "curso dado como concluído antes da hora"; `updateCourseProgress` soma +1 a cada conclusão (`src/pages/LessonPlayer.tsx:234-239`, reconferido em `b92a7a9`). A auditoria dá a correção rápida: contar o conjunto de aulas concluídas mais a atual, dividido pelo total. A correção definitiva (cálculo no banco) é E105 a E107.
- **Escopo — fazer:** 1) calcular o percentual pelo conjunto de aulas concluídas; 2) teste da função com curso de 4 aulas.
- **Escopo — NÃO fazer:** criar gatilho no banco (E105); mexer no XP de conclusão (E098).
- **Arquivos/objetos esperados:** `src/pages/LessonPlayer.tsx`, teste novo
- **Checklist de conclusão:**
  - [ ] Teste: curso de 4 aulas dá 25, 50, 75 e 100, e repetir a mesma aula não soma (`npx vitest run` do arquivo → passa)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: concluir 1 de 2 aulas de um curso de teste mostra 50% (captura)
  - [ ] Inventário atualizado: AT-11-A1 → parcial (definitivo em E107)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E036 — Não regravar a data de conclusão ao reassistir a aula
- **Rastreio:** AT-06-A5
- **Onda / ordem:** Onda 2 · depois de E035 · paralelizável com E037, E038, E040
- **Objetivo de negócio:** o relatório mantém a data real em que o colaborador concluiu a aula.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 6, achado 5: reassistir uma aula já concluída regrava `completed_at` a cada 5 segundos (`src/pages/LessonPlayer.tsx:209-212`). Reconferido em `b92a7a9`: `handleProgress` define `completed_at` em cada gravação.
- **Escopo — fazer:** 1) só enviar `completed_at` na primeira vez em que a aula passa a concluída; 2) teste que simula progresso em aula já concluída.
- **Escopo — NÃO fazer:** mudar a frequência de gravação (E165); proteger a coluna no banco (E105).
- **Arquivos/objetos esperados:** `src/pages/LessonPlayer.tsx`, teste novo
- **Checklist de conclusão:**
  - [ ] Teste: progresso em aula já concluída não envia `completed_at` (`npx vitest run` do arquivo → passa)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: reassistir uma aula concluída mantém `completed_at` igual (consulta antes e depois, conta de teste)
  - [ ] Inventário atualizado: AT-06-A5 → resolvido (E036)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste e das duas consultas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E037 — Certificado: corrigir a conta dos 90%
- **Rastreio:** AT-03-A5 · AT-03-C4 · AT-11-A3
- **Onda / ordem:** Onda 2 · depois de E009 · paralelizável com E034, E038, E040
- **Objetivo de negócio:** quem tira nota baixa deixa de receber certificado.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 3, achado 5: a edge exige 90%, mas calcula `score / total_questions * 100` quando `score` já é percentual (`supabase/functions/generate-certificate/index.ts:91`, reconferido em `b92a7a9`); num quiz de 5 questões, 20% de acerto vira 400% e passa. Ação: "Corrigir a conta dos 90% na edge de certificado" (`index.ts:89-95`).
- **Escopo — fazer:** 1) comparar `score` (percentual) direto com o mínimo; 2) teste Deno com nota 40 (recusa) e nota 90 (aceita).
- **Escopo — NÃO fazer:** mover a emissão para o banco (E094 a E096); unificar a conta da nota (E045).
- **Arquivos/objetos esperados:** `supabase/functions/generate-certificate/index.ts`, teste da função
- **Checklist de conclusão:**
  - [ ] `deno test` da função → passa, com os casos 40 (recusa) e 90 (aceita)
  - [ ] PR mergeada na `main` (link)
  - [ ] Edge publicada em produção (versão e commit registrados)
  - [ ] Em produção: conta de teste com nota 40 recebe recusa da função (resposta anexada)
  - [ ] Inventário atualizado: AT-03-A5, AT-03-C4 → resolvido (E037)
- **Evidência a anexar:** link da PR, versão publicada, saída do teste e da chamada.
- **Rollback:** publicar a versão anterior da edge e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E038 — Dar ao admin a leitura do progresso dos alunos
- **Rastreio:** AT-11-A2 · AT-11-C3
- **Onda / ordem:** Onda 2 · depois de E003, E004 · paralelizável com E034, E037, E040
- **Objetivo de negócio:** a empresa passa a ver quem fez, quem passou e onde travou.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 11, achado 2: "o admin não acompanha ninguém" (as policies só deixam cada usuário ler as próprias linhas). Ação "Dar ao admin a visão dos alunos": policy de leitura para admin em `user_course_progress`, `user_lesson_progress`, `user_quiz_attempts`, `user_xp`, `user_achievements` e `certificates`.
- **Escopo — fazer:** 1) migration com uma policy `SELECT` para admin em cada uma das 6 tabelas, usando `has_role((select auth.uid()), 'admin')`; 2) aplicar pelo caminho definido em D04; 3) regenerar `inventario/estado/banco.json`.
- **Escopo — NÃO fazer:** exigir `aal2` (E118); alterar policies de escrita; mexer nas telas (E039).
- **Arquivos/objetos esperados:** nova migration em `supabase/migrations/`; policies das 6 tabelas; `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Estado anterior registrado (policies atuais das 6 tabelas, consulta anexada)
  - [ ] PR com a migration mergeada (link) e migration aplicada em produção (registro no ledger)
  - [ ] Com 2 alunos de teste: admin lê as linhas dos dois nas 6 tabelas; aluno A não lê as de B (consultas anexadas)
  - [ ] `npm run inventario:check` → passa
  - [ ] Inventário atualizado: AT-11-C3 → parcial (telas em E039)
- **Evidência a anexar:** link da PR, consultas antes e depois.
- **Rollback:** migration inversa com `drop policy` das 6 policies criadas.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E039 — Painéis do admin: números reais ou "sem dados"
- **Rastreio:** AT-11-A2 · AT-11-C3
- **Onda / ordem:** Onda 2 · depois de E038 · paralelizável com E041, E045
- **Objetivo de negócio:** o admin deixa de ler zero como se ninguém tivesse estudado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** aceite da ação da dimensão 11: "com 2 alunos de teste, os números do painel batem com a consulta direta". Telas que leem progresso de terceiros: `src/components/admin/admin-users/UserProgressDialog.tsx`, `src/components/admin/quiz-stats/useQuizStatsData.ts` (lista completa ⚠ confirmar na execução com `rg "user_course_progress|user_quiz_attempts" src/components/admin`).
- **Escopo — fazer:** 1) conferir cada painel de progresso do admin contra a consulta direta; 2) trocar zero por "sem dados" quando a consulta falha ou volta vazia por permissão; 3) ler o `error` das consultas.
- **Escopo — NÃO fazer:** criar métricas novas (E163); mexer em `PlatformAnalytics`, `AdminTelemetryWidget` e `AdminEngagementHeatmap` (E042).
- **Arquivos/objetos esperados:** `src/components/admin/admin-users/UserProgressDialog.tsx`, `src/components/admin/quiz-stats/useQuizStatsData.ts` e demais painéis listados na PR
- **Checklist de conclusão:**
  - [ ] Lista dos painéis conferidos na PR, cada um com consulta direta e número exibido iguais
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: o progresso dos 2 alunos de teste aparece para o admin (captura)
  - [ ] Inventário atualizado: AT-11-A2, AT-11-C3 → resolvido (E038, E039)
- **Evidência a anexar:** link da PR, id do deploy, tabela painel × consulta, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E040 — Criar a tabela de eventos da aplicação
- **Rastreio:** AT-09-A1 · AT-09-C1 · PM-R13
- **Onda / ordem:** Onda 2 · depois de E003, E004 · paralelizável com E034, E037, E038
- **Objetivo de negócio:** erros de tela e acessos passam a ter onde ser gravados.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 9, achado 1: "a telemetria nunca gravou um evento sequer" — `src/lib/telemetry.ts:26` insere em `audit_logs`, que não aceita escrita do aluno. O roteiro "23/23" de `PLANO_MELHORIAS.md` dá a telemetria como entregue. A auditoria define a tabela `app_events` (evento em lista fechada, mensagem até 500 caracteres, metadados até 8 KB, escrita do próprio usuário, leitura do admin).
- **Escopo — fazer:** 1) migration com `app_events`, RLS ligada e as duas policies descritas na auditoria; 2) aplicar pelo caminho de D04; 3) regenerar o inventário do banco.
- **Escopo — NÃO fazer:** mudar o front (E041); definir retenção (E146).
- **Arquivos/objetos esperados:** nova migration; tabela `public.app_events`; `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Estado anterior registrado (a tabela não existe: consulta anexada)
  - [ ] PR mergeada (link) e migration aplicada em produção (registro no ledger)
  - [ ] Usuário comum insere uma linha própria e não lê a de outro; admin lê as duas (consultas anexadas)
  - [ ] `npm run inventario:check` → passa
- **Evidência a anexar:** link da PR e consultas.
- **Rollback:** migration inversa com `drop table public.app_events`.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E041 — Telemetria: gravar de verdade e registrar a troca de tela
- **Rastreio:** AT-09-A1 · AT-09-C1 · PM-R13
- **Onda / ordem:** Onda 2 · depois de E040 · paralelizável com E039, E045
- **Objetivo de negócio:** o admin enxerga uso e erro reais em vez de gráfico zerado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Fazer a telemetria gravar" (dimensão 9): arquivos `src/lib/telemetry.ts`, `src/App.tsx`, `src/test/telemetry.test.ts`; ler o `error` do insert e chamar `trackPageView` na troca de rota. Reconferido em `b92a7a9`: `trackPageView` só aparece na própria definição e no teste. A dimensão 17 aponta mocks permissivos demais.
- **Escopo — fazer:** 1) gravar em `app_events` e ler o `error`; 2) chamar `trackPageView` na troca de rota; 3) reescrever o teste para falhar quando o insert devolve erro.
- **Escopo — NÃO fazer:** capturar erro global de janela (E147); mudar os gráficos (E042).
- **Arquivos/objetos esperados:** `src/lib/telemetry.ts`, `src/App.tsx`, `src/test/telemetry.test.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "audit_logs" src/lib/telemetry.ts` → 0 ocorrências
  - [ ] `npx vitest run src/test/telemetry.test.ts` → passa, com um caso em que o insert devolve erro
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: com usuário comum, abrir 3 telas e provocar 1 erro gera 4 linhas em `app_events` (consulta anexada)
  - [ ] Inventário atualizado: AT-09-A1, AT-09-C1, PM-R13 → resolvido (E040, E041)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste e da consulta.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
