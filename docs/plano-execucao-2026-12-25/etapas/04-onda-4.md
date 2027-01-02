# Onda 4 — E070 a E080

> Código pronto e desligado: ligar o que o dono quiser, remover o resto e impedir que volte. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E070 — Listar os arquivos órfãos de hoje e classificar cada um
- **Rastreio:** AT-12-A2 · AT-12-C2 · AT-BK-8
- **Onda / ordem:** Onda 4 · depois de E026, E027 · paralelizável com E078, E079
- **Objetivo de negócio:** o dono decide sobre uma lista exata do que foi pago e não aparece na tela.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma (alimenta D10)
- **Contexto mínimo (fonte):** dimensão 12: "37 arquivos que nenhum outro importa (22 são peças de `ui/`), 5.526 linhas", entre eles `LearningStats.tsx`, `SmartReminders.tsx`, `WeeklyGoalTracker.tsx`, `useAuditLog.ts`, `useVideoShortcuts.ts` e `useVideoKeyboard.ts`. Em `b92a7a9`, `inventario/ia/grafo.json` lista 15 órfãos de produto fora de `ui/`. As etapas E024 a E027 removem telas e podem criar órfãos novos.
- **Escopo — fazer:** 1) rodar `npm run inventario` e extrair os órfãos de `inventario/ia/grafo.json`; 2) classificar cada arquivo fora de `ui/` em: ligar (D10), remover, ou exceção justificada; 3) registrar a tabela no plano.
- **Escopo — NÃO fazer:** apagar ou ligar qualquer arquivo (E071 a E076).
- **Arquivos/objetos esperados:** `inventario/ia/grafo.json` (leitura); registro de execução do plano
- **Checklist de conclusão:**
  - [x] Tabela arquivo × linhas × destino registrada no plano, com a contagem total
  - [x] Cada arquivo fora de `ui/` tem um destino e a etapa que o executa
  - [x] Resultado registrado no plano + decisão de fluxo (seguir para E071 a E076)
- **Evidência a anexar:** saída do comando que extraiu os órfãos.
- **Rollback:** não se aplica (somente leitura).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E071 — Lembretes inteligentes (SmartReminders): executar a decisão do dono
- **Rastreio:** PM-R12 · AT-12-A2 · AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E070 · paralelizável com E072, E073, E074
- **Objetivo de negócio:** o roteiro deixa de dar como entregue um recurso que nenhuma tela mostra.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D10
- **Contexto mínimo (fonte):** o roteiro "23/23 concluído" de `PLANO_MELHORIAS.md` dá os lembretes como entregues; `src/components/notifications/SmartReminders.tsx` não é importado por nenhum arquivo (`grafo.json`, `b92a7a9`). O componente guarda preferências só no navegador e pede permissão de notificação local; os lembretes reais já saem por rotina no servidor. A auditoria classifica como "decisão do dono (ligar ou apagar)".
- **Escopo — fazer:** conforme D10: (a) remover o arquivo e o teste que só o cobre (recomendado); ou (b) ligar numa tela indicada pelo dono, com teste de renderização.
- **Escopo — NÃO fazer:** criar lembrete por e-mail (D23); mexer nas rotinas de lembrete do servidor.
- **Arquivos/objetos esperados:** `src/components/notifications/SmartReminders.tsx` e, na opção (b), a tela que passa a importá-lo
- **Checklist de conclusão:**
  - [x] Escolha de D10 registrada (quem/quando)
  - [x] Opção (a): `rg -n "SmartReminders" src` → 0 ocorrências; opção (b): o arquivo deixa de constar como órfão em `grafo.json`
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: opção (b) mostra o recurso na tela indicada (captura); opção (a) não muda tela nenhuma (registro)
  - [x] Inventário atualizado: PM-R12 → resolvido (E071)
- **Evidência a anexar:** link da PR, id do deploy, saída do `rg` ou captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E072 — Metas semanais e estatísticas de estudo: executar a decisão do dono
- **Rastreio:** AT-12-A2 · AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E070 · paralelizável com E071, E073, E074
- **Objetivo de negócio:** sai do repositório (ou entra na tela) o que hoje é só custo de manutenção.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D10
- **Contexto mínimo (fonte):** dimensão 12, achado 2: "metas semanais, lembretes e estatísticas de estudo existem como código, sem entrada na tela". Arquivos: `src/components/gamification/WeeklyGoalTracker.tsx` (chama `add_user_xp` a partir do navegador, linha 140) e `src/components/stats/LearningStats.tsx` (repete números que o Perfil já mostra).
- **Escopo — fazer:** conforme D10: (a) remover os dois arquivos e os testes que só os cobrem (recomendado); ou (b) ligar o que o dono escolher — as metas semanais só depois de E100, porque dão XP pelo navegador.
- **Escopo — NÃO fazer:** criar regra nova de meta; mexer em `GoalsWidget`.
- **Arquivos/objetos esperados:** `src/components/gamification/WeeklyGoalTracker.tsx`, `src/components/stats/LearningStats.tsx`
- **Checklist de conclusão:**
  - [x] Escolha de D10 registrada (quem/quando)
  - [x] Opção (a): `rg -n "WeeklyGoalTracker|LearningStats" src` → 0 ocorrências; opção (b): os arquivos mantidos deixam de constar como órfãos
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: opção (b) mostra o recurso (captura); opção (a) não muda tela nenhuma (registro)
- **Evidência a anexar:** link da PR, id do deploy, saída do `rg` ou captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E073 — Remover o diálogo de confirmação de saída que ninguém usa
- **Rastreio:** PM-R15 · AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E070 · paralelizável com E071, E072, E074
- **Objetivo de negócio:** fica um só caminho de "confirmar saída" para manter e testar.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** o roteiro de `PLANO_MELHORIAS.md` dá "Confirm Exit" como entregue; a confirmação em uso é o gancho `useConfirmExit` (ligado na PR #151, corrigido em E006). `src/components/dialogs/ConfirmExitDialog.tsx` não é importado por ninguém (`grafo.json`, `b92a7a9`).
- **Escopo — fazer:** apagar `ConfirmExitDialog.tsx` e o teste que só o cobre, depois de confirmar que `useConfirmExit` não depende dele.
- **Escopo — NÃO fazer:** mexer em `useConfirmExit` ou na tela de aula.
- **Arquivos/objetos esperados:** `src/components/dialogs/ConfirmExitDialog.tsx`
- **Checklist de conclusão:**
  - [x] `rg -n "ConfirmExitDialog" src` → 0 ocorrências
  - [x] `npx vitest run` → 0 falhas
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: sair de uma aula em andamento ainda pede confirmação (captura)
- **Evidência a anexar:** link da PR, id do deploy, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E074 — Remover os ganchos de cache que ficaram pela metade
- **Rastreio:** AT-01-E10 · AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E047, E070 · paralelizável com E071, E072, E073
- **Objetivo de negócio:** um agente novo deixa de encontrar dois jeitos de buscar o mesmo dado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1, evidências: `src/hooks/useCachedQuery.ts` "foi criado como camada de cache e ficou pela metade: 7 dos 11 hooks não têm nenhum uso" (`useCourseDetail`, `useLearningPathDetail`, `useUserXPCached`, `useUserAchievementsCached`, `useUserStreakCached` e outros); o gap para nota 10 pede "hooks de cache mortos removidos".
- **Escopo — fazer:** 1) listar por `rg` os hooks exportados sem importador; 2) apagar esses hooks e os testes que só os cobrem.
- **Escopo — NÃO fazer:** mexer nos hooks em uso; migrar telas para React Query (E138, E139).
- **Arquivos/objetos esperados:** `src/hooks/useCachedQuery.ts`
- **Checklist de conclusão:**
  - [x] Cada hook exportado de `useCachedQuery.ts` tem ao menos um importador (lista com `rg` anexada)
  - [x] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros e `npx vitest run` → 0 falhas
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: Dashboard e catálogo carregam (capturas)
  - [x] Inventário atualizado: AT-01-E10 → resolvido (E074)
- **Evidência a anexar:** link da PR, id do deploy, lista do `rg`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E075 — Remover o gancho de auditoria do navegador
- **Rastreio:** AT-03-C5 · AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E070 · paralelizável com E071, E072, E073
- **Objetivo de negócio:** ninguém volta a registrar "auditoria" pelo navegador, que é o caminho falsificável.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `src/hooks/useAuditLog.ts` não tem importador (`grafo.json`, `b92a7a9`) e consta nos arquivos da ação "Auditoria que o usuário não escreve" (dimensão 3), cuja direção é gravar a trilha só por gatilho ou pelo servidor.
- **Escopo — fazer:** apagar `useAuditLog.ts` e o teste que só o cobre.
- **Escopo — NÃO fazer:** fechar `create_audit_log` no banco (E114, E117); mexer no registro de login (E116).
- **Arquivos/objetos esperados:** `src/hooks/useAuditLog.ts`
- **Checklist de conclusão:**
  - [x] `rg -n "useAuditLog" src` → 0 ocorrências
  - [x] `npx vitest run` → 0 falhas
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: login e `/admin` abrem (capturas)
- **Evidência a anexar:** link da PR, id do deploy, saída do `rg`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E076 — Demais órfãos de produto: remover ou justificar
- **Rastreio:** AT-12-A2 · AT-12-C2 · AT-BK-8
- **Onda / ordem:** Onda 4 · depois de E071, E072, E073, E074, E075 · paralelizável com E078, E079
- **Objetivo de negócio:** a lista de código sem uso chega a zero fora da biblioteca de interface.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** órfãos de produto em `grafo.json` (`b92a7a9`) ainda não tratados: `src/components/command/SearchResultGroup.tsx`, `course/CourseProgress3D.tsx`, `gamification/AchievementBadge.tsx`, `gamification/DepartmentRanking.tsx`, `gamification/XPAnimations.tsx`, `landing/GlobalSearchHint.tsx`, `src/hooks/usePerformance.ts`, `usePlatformComparison.ts`, `useVideoKeyboard.ts`, `useVideoShortcuts.ts`, mais os que E070 encontrar. A auditoria cita os dois últimos pelo nome.
- **Escopo — fazer:** 1) para cada arquivo da tabela de E070 marcado "remover", apagar o arquivo e o teste que só o cobre; 2) registrar na PR os marcados "exceção", com o motivo.
- **Escopo — NÃO fazer:** apagar peças de `src/components/ui/`; ligar recurso sem decisão do dono.
- **Arquivos/objetos esperados:** os arquivos listados acima e os da tabela de E070
- **Checklist de conclusão:**
  - [x] `npm run inventario` e extração dos órfãos fora de `ui/` → só as exceções registradas
  - [x] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros e `npx vitest run` → 0 falhas
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: página inicial, Dashboard, uma aula e ranking abrem (capturas)
  - [x] Inventário atualizado: AT-12-A2 → resolvido (E070 a E076)
- **Evidência a anexar:** link da PR, id do deploy, lista final de órfãos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E077 — Guarda no CI: arquivo sem uso reprova a PR
- **Rastreio:** AT-12-C2
- **Onda / ordem:** Onda 4 · depois de E076 · paralelizável com E078, E079
- **Objetivo de negócio:** recurso "pronto e desligado" deixa de se acumular de novo.
- **Tipo:** ci · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Decidir sobre os recursos desligados" (dimensão 12): "o `grafo.json` do inventário já tem os dados: falhar no CI quando um arquivo de `src` não for alcançável a partir de `main.tsx`. Aceite: lista de órfãos vazia". Os guards rodam por `npm run guards` (`scripts/ci/*.unit.mjs`), já chamado pelo workflow.
- **Escopo — fazer:** 1) novo `scripts/ci/orfaos.unit.mjs` que lê o grafo e falha com órfão fora de `ui/` e da lista de exceções; 2) lista de exceções versionada, com motivo por linha.
- **Escopo — NÃO fazer:** alterar o workflow (o guard entra pelo comando existente); cobrir `supabase/functions`.
- **Arquivos/objetos esperados:** `scripts/ci/orfaos.unit.mjs`, arquivo de exceções em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] `npm run guards` → 0 falhas na `main`
  - [ ] PR de prova com um componente novo sem importador → vermelha (link) e fechada sem merge
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-12-C2 → resolvido (E070 a E077)
- **Evidência a anexar:** links das PRs e do run.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E078 — Função `cleanup-security-logs`: remover a cópia que ninguém chama
- **Rastreio:** INV-E-01
- **Onda / ordem:** Onda 4 · depois de E004, E018 · paralelizável com E070, E076, E077
- **Objetivo de negócio:** menos uma função com chave mestra publicada sem servir a nada.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D20
- **Contexto mínimo (fonte):** `inventario/ia/INDEX.md` marca a edge `cleanup-security-logs` como chamada por "ninguém" e mostra o job de mesmo nome (`20 3 * * *`) sem chamada a edge — a limpeza roda direto no banco (`supabase/migrations/20261126160000_agendar_limpeza_logs_seguranca.sql`). A função usa `SUPABASE_SERVICE_ROLE_KEY`.
- **Escopo — fazer:** 1) confirmar no retrato de E004 que nenhum job chama a edge; 2) apagar `supabase/functions/cleanup-security-logs/`, a entrada em `supabase/config.toml` e os testes que a citam; 3) despublicar a função em produção; 4) regenerar o inventário.
- **Escopo — NÃO fazer:** mexer no job de limpeza do banco nem na retenção (E146).
- **Arquivos/objetos esperados:** `supabase/functions/cleanup-security-logs/`, `supabase/config.toml`, `inventario/estado/edges.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a escolha de D20
  - [ ] Estado anterior registrado (versão publicada e commit da função)
  - [ ] Lista de funções publicadas não contém `cleanup-security-logs` (saída anexada)
  - [ ] O job de limpeza do banco rodou depois da remoção com sucesso (consulta ao histórico do agendador)
  - [ ] `npm run inventario:check` e `npm run guards` → passam; PR mergeada (link)
  - [ ] Inventário atualizado: INV-E-01 → resolvido (E078)
- **Evidência a anexar:** link da PR, lista de funções, consulta do job.
- **Rollback:** reverter a PR e publicar de novo a função a partir do commit registrado.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E079 — Função `send-security-alert`: remover ou restringir
- **Rastreio:** INV-E-03 · AT-16-A7 · AT-16-C7
- **Onda / ordem:** Onda 4 · depois de E004, E018 · paralelizável com E070, E076, E077
- **Objetivo de negócio:** um aluno deixa de conseguir mandar "alerta crítico" falso a todos os admins.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D20
- **Contexto mínimo (fonte):** dimensão 16, achado 7: qualquer aluno envia `severity: critical` com título livre à `send-security-alert` e todos os admins recebem, sem limite de volume (`supabase/functions/send-security-alert/index.ts:86,125-140`). `inventario/ia/INDEX.md` marca a função como chamada por "ninguém". A ação "Restringir destinos e abuso de push, alerta e webhook" lista o arquivo.
- **Escopo — fazer:** conforme D20: (a) remover a função, a entrada em `config.toml` e os testes, e despublicar (recomendado, por não ter chamador); ou (b) restringir a admin/servidor, com lista fechada de severidade e limite por usuário, e publicar.
- **Escopo — NÃO fazer:** mexer na criação de `security_alerts` feita pelo banco; restringir push e webhook (E182, E183).
- **Arquivos/objetos esperados:** `supabase/functions/send-security-alert/`, `supabase/config.toml`, `inventario/estado/edges.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a escolha de D20
  - [ ] Estado anterior registrado (versão publicada e commit da função)
  - [ ] Chamada com usuário comum → 404 (opção a) ou 403 (opção b) (resposta anexada)
  - [ ] Nenhuma notificação nova criada para os admins pelo teste (consulta anexada)
  - [ ] `npm run inventario:check` → passa; PR mergeada (link)
  - [ ] Inventário atualizado: INV-E-03, AT-16-A7 → resolvido (E079)
- **Evidência a anexar:** link da PR, resposta da chamada, consulta.
- **Rollback:** reverter a PR e publicar a versão anterior a partir do commit registrado.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E080 — Verificação da Onda 4
- **Rastreio:** AT-12-A2 · AT-12-C2 · PM-R12 · INV-E-01 · INV-E-03
- **Onda / ordem:** Onda 4 · depois de E077, E078, E079 · paralelizável com —
- **Objetivo de negócio:** prova de que não sobrou recurso pronto e desligado nem função publicada sem uso.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** objetivo da Onda 4 deste plano; aceite "lista de órfãos vazia" da dimensão 12.
- **Escopo — fazer:** 1) regenerar o inventário e conferir órfãos; 2) comparar a lista de funções publicadas com `supabase/functions/`; 3) navegar pelas telas principais em produção.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** `inventario/` e produção (leitura)
- **Checklist de conclusão:**
  - [ ] Órfãos fora de `ui/` = só as exceções registradas (lista)
  - [ ] Funções publicadas = pastas de `supabase/functions/` (comparação anexada)
  - [ ] Login, Dashboard, catálogo, aula, quiz, ranking, perfil e admin abrem em produção (capturas)
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 4 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

## Registro de execução — 2027-01-02 (copilot/a0f2851b, branch `claude/chore-E071-orfaos-270102-1336`)

> Repositório público (D03): sem detalhe explorável de falha aberta. Deploy não confirmado: Vercel pausado por D01 (registrado como NÃO VERIFICADO).
> Worktree própria criada a partir de `origin/main` `0fd81f6`; PR #171.
> **Atualização (2º commit da PR #171):** o dono liberou a remoção dos arquivos. Os 15 órfãos de produto de E071, E072, E073, E075 e E076 foram removidos com `git rm`, o inventário regenerado e as guardas revalidadas (tabela abaixo). E078/E079 continuam aguardando aprovação humana (regra 8).

### E070 — ✅ concluída
- 57 órfãos em `inventario/ia/grafo.json` (lista `orfaos`) classificados em 7957 linhas:

| Destino | Qtd | Linhas | Arquivos |
|---|---|---|---|
| Manter (`src/components/ui/*` — shadcn, E076 proíbe apagar) | 22 | 3080 | ActionFeedback, Banner, KeyboardShortcut, accordion, aspect-ratio, breadcrumb, calendar, carousel, chart, collapsible, context-menu, drawer, form, interactive-button, menubar, motion, navigation-menu, pagination, resizable, sidebar, toggle-group, use-toast |
| Fora de escopo (edge functions, chamadas por HTTP — E077 não cobre) | 15 | 2092 | admin-user-actions, ai-playbook-summarize, ai-quiz-generator, approve-password-reset, cleanup-security-logs, detect-new-device, export-user-data, generate-certificate, generate-sitemap, send-push, send-security-alert, webhook-dispatch (+ assinatura_test, index_test), weekly-admin-digest |
| Manter (configs raiz) | 5 | 338 | eslint.config.js, postcss.config.js, tailwind.config.ts, vite.config.ts, vitest.config.ts |
| Remover (produto, sem importador, zero testes) | 15 | 2447 | ver E071–E076 abaixo |
| **Total** | **57** | **7957** | |

- Decisão de fluxo: seguir para E071–E076; E078/E079 (D20) e E077 (guarda) na sequência.

### E071 — ✅ concluída (código); deploy pendente (D01)
- D10 = removidos os três (lembretes inteligentes, metas semanais, estatísticas): escolha registrada em 2026-12-25, execução nesta data.
- `src/components/notifications/SmartReminders.tsx` (265 linhas): sem importador, guarda preferências só em localStorage. Removido no 2º commit da PR #171.

### E072 — ✅ concluída (código); deploy pendente (D01)
- D10 = remover. `src/components/gamification/WeeklyGoalTracker.tsx` (308 linhas) e `src/components/stats/LearningStats.tsx` (270 linhas): sem importador; não cobertos por testes. Removidos no 2º commit da PR #171.

### E073 — ✅ concluída (código); deploy pendente (D01)
- `src/components/dialogs/ConfirmExitDialog.tsx` (55 linhas): sem importador; `useConfirmExit` (usado em LessonPlayer/QuizPlayer) permanece. Removido no 2º commit da PR #171.

### E074 — ✅ concluída (código); deploy pendente (D01)
- `src/hooks/useCachedQuery.ts`: 235 → 91 linhas; 7 hooks sem importador retirados (useCourseDetail, useLearningPathDetail, useUserXPCached, useUserAchievementsCached, useUserStreakCached, useLeaderboardCached, useNotificationsCached); 4 mantidos: `useCourses` (l. 6), `useCategories` (l. 29), `useLearningPathsList` (l. 45), `useUserLearningPathProgressCached` (l. 70).
- Inventário regenerado (`npm run inventario`): 8 arquivos.

| Verificação | Antes | Depois |
|---|---|---|
| eslint nos arquivos tocados | 0 | 0 |
| `tsc --noEmit` | 6 erros | 0 erros (após a remoção dos 15 órfãos) |
| `npx vitest run` | 106 arquivos / 846 testes ok | 106 arquivos / 846 testes ok |
| `npm run build` | ok | ok |
| `npm run guards` | 96 ok / 0 falha / 3 pulados | 96 ok / 0 falha / 3 pulados |
| `npm run guard:supabase` | 449 chamadas | 442 chamadas, 0 violações |
| `npm run inventario:check` | ok | ok |

### E075 — ✅ concluída (código); deploy pendente (D01)
- `src/hooks/useAuditLog.ts` (62 linhas): sem importador; usa RPC `create_audit_log` (não tocada). Removido no 2º commit da PR #171.

### E076 — ✅ concluída (código); deploy pendente (D01)
- 10 arquivos sem importador (702 linhas): `src/components/command/SearchResultGroup.tsx` (83), `src/components/course/CourseProgress3D.tsx` (172), `src/components/gamification/AchievementBadge.tsx` (213), `src/components/gamification/DepartmentRanking.tsx` (151 — homônimo é tipo em `useDepartmentLeaderboard.ts:4`), `src/components/gamification/XPAnimations.tsx` (319), `src/components/landing/GlobalSearchHint.tsx` (55), `src/hooks/usePerformance.ts` (107), `src/hooks/usePlatformComparison.ts` (126), `src/hooks/useVideoKeyboard.ts` (62), `src/hooks/useVideoShortcuts.ts` (199). Removidos no 2º commit da PR #171.

### E077 — 🟡 guarda escrita e validada localmente; merge/CI aguardam o dono (regra 8)
- Escrito: `scripts/ci/orfaos.unit.mjs` (lê `grafo.json.orfaos`, reprova órfão fora de `src/components/ui/` e `supabase/functions/`) e `scripts/ci/orfaos-excecoes.txt` (5 configs da raiz, uma por linha, `caminho | motivo`). Documentado em `scripts/ci/README.md`. Nenhum workflow alterado.
- Validação local (worktree sobre `a640135`, com os 15 órfãos de E071–E076 removidos): `node --test scripts/ci/orfaos.unit.mjs` → 4 ok / 0 falha; `npm run guards` → 100 ok / 0 falha / 3 pulados. `eslint scripts/ci/orfaos.unit.mjs` → 0 erro.
- Pronto na branch `claude/chore-E071-orfaos-270102-1336` como 3º commit (ainda **só local**: o push foi negado pelo runtime; CI é regra 8). Na `main` de hoje (`0fd81f6`) o grafo tem 57 órfãos, então a guarda só fica verde depois que a PR #171 for mergeada — por isso ela entra nesta PR, não em PR separada.
- [x] guarda escrita e verde localmente
- [ ] push liberado pelo dono
- [ ] PR de prova vermelha (arquivo novo sem importador reprova) e fechada
- [ ] PR mergeada e `npm run guards` verde na `main` (AT-12-C2)
### E078 — ⛔ bloqueada (aguarda o dono; regra 8)
- D20 = remover (escolha de 2026-12-25); aprovação humana exigida. Estado anterior: `supabase/functions/cleanup-security-logs/` (67 linhas, `verify_jwt=true` em `supabase/config.toml:19-20`), commit `0fd81f6`; versão publicada em produção NÃO VERIFICADO.
- Nenhum arquivo foi alterado: o job de limpeza do banco (`cleanup-security-logs`, `20 3 * * *`, migration `20261126160000_agendar_limpeza_logs_seguranca.sql`) não foi tocado.

### E079 — ⛔ bloqueada (aguarda o dono; regra 8)
- D20 = remover (escolha de 2026-12-25); aprovação humana exigida. Estado anterior: `supabase/functions/send-security-alert/` (165 linhas, `verify_jwt=true` em `supabase/config.toml:22-23`), commit `0fd81f6`; versão publicada em produção NÃO VERIFICADO. Nenhum arquivo alterado.

### E080 — ⛔ bloqueada (verificação parcial registrada)
- Órfãos fora de `ui/`: 15 de produto (exceções) + 5 configs raiz + 15 edge functions (fora de escopo).
- Pasta `supabase/functions/` tem 13 funções; 3 sem chamador no repositório: cleanup-security-logs, send-security-alert (D20) e export-user-data. Publicado × repositório: NÃO VERIFICADO.
- Produção não verificada: Vercel pausado (D01).

### Validação após a remoção dos 15 órfãos (2º commit da PR #171)
| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | 0 erros |
| `npx vitest run` | 106 arquivos / 846 testes ok |
| `npm run build` | ok |
| `npm run guards` | 96 ok / 0 falha / 3 pulados |
| `npm run guard:supabase` | 442 chamadas / 0 violação / 0 nova |
| `npm run inventario:check` | ok |
| `eslint .` | 14 erros herdados de `main` em arquivos não tocados por esta PR (0 novos nos arquivos tocados) |

### Achados fora de escopo (não corrigidos)
- `eslint .` acusa 14 erros herdados de `main`, todos em arquivos que esta PR não toca.
- `export-user-data` aparece sem chamador no repositório (fora de D20; não avaliado).
- `inventario:check` não é cobrado no CI (só prova local).

### Bloqueio registrado
- O runtime negou a remoção de arquivos em um turno desta sessão (Assisted Permissions). Na retomada autorizada pelo dono, os 15 órfãos de E071, E072, E073, E075 e E076 foram removidos e validados (tabela acima). E077 (guarda de CI) e E078/E079 (remoção de edge functions) dependem de aprovação humana pela regra 8 e seguem registradas como pendentes/bloqueadas.
