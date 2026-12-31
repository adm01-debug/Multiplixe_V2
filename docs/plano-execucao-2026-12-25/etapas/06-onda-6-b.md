# Onda 6 (parte B) — E105 a E115

> Progresso calculado pelo banco, quiz editável sem apagar notas, curso arquivado, limites e trilha de auditoria. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E105 — Progresso do curso: preparar o cálculo no banco
- **Rastreio:** AT-01-C2 · AT-11-A1 · AT-11-C1 · AT-19-A1
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E101, E102, E108
- **Objetivo de negócio:** o percentual e a conclusão do curso deixam de ser declarados pelo navegador.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** ação "Mover o cálculo de progresso e conclusão do curso para o banco" (dimensão 1): gatilho em `user_lesson_progress` que recalcula `user_course_progress` pela contagem real de aulas concluídas; a tela só lê. Aceite: concluir 1 de 2 aulas dá 50% mesmo com o vídeo rodando até o fim; escrita direta do percentual pelo aluno é recusada. Dimensão 19, achado 1: "a tela é a única barreira para os dados de prova".
- **Escopo — fazer:** 1) migration com o gatilho e a retirada da escrita direta do aluno em `user_course_progress`; 2) `completed_at` da aula gravado pelo banco só na primeira conclusão; 3) inversa; 4) casos em `supabase/tests/`.
- **Escopo — NÃO fazer:** aplicar (E107); recalcular o histórico sem registrar a diferença; decidir regra de tempo assistido (E156).
- **Arquivos/objetos esperados:** nova migration (gatilho em `user_lesson_progress`, policies de `user_course_progress`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos (link)
  - [ ] Policies e gatilhos atuais das duas tabelas registrados na PR (estado anterior)
  - [ ] No CI da PR: 1 de 2 aulas → 50%; UPDATE direto do percentual pelo aluno → recusado (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E106 — Progresso do curso: a tela só lê
- **Rastreio:** AT-01-C2 · AT-11-C1 · AT-01-E8
- **Onda / ordem:** Onda 6 · depois de E100, E105 · paralelizável com E103, E108
- **Objetivo de negócio:** a aula continua marcando progresso, sem a tela fazer a conta.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 1, evidência: "regra de negócio na tela: percentual e conclusão do curso em `src/pages/LessonPlayer.tsx:234-239`". A correção rápida de E035 sai quando o banco assumir a conta.
- **Escopo — fazer:** 1) remover `updateCourseProgress` e a gravação em `user_course_progress`; 2) reler o progresso do curso depois de concluir a aula; 3) ajustar testes; 4) PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E107; dividir a tela em ganchos (E166).
- **Arquivos/objetos esperados:** `src/pages/LessonPlayer.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n "user_course_progress" src/pages/LessonPlayer.tsx` → só leitura (nenhum `insert`, `update` ou `upsert`)
  - [ ] PR aberta com CI verde (link)
  - [ ] Em homologação (com E105 aplicada lá): curso de 4 aulas dá 25, 50, 75 e 100 (evidência)
- **Evidência a anexar:** link da PR e registro de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E107 — Progresso do curso: aplicar em produção e verificar
- **Rastreio:** AT-01-C2 · AT-11-A1 · AT-11-C1 · AT-19-A1
- **Onda / ordem:** Onda 6 · depois de E106 · paralelizável com E104, E108
- **Objetivo de negócio:** "curso concluído" passa a significar todas as aulas concluídas.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** aceites das dimensões 1 e 11 (50% com 1 de 2 aulas; 25/50/75/100 com 4 aulas; escrita direta recusada).
- **Escopo — fazer:** 1) antes de aplicar, medir quantas linhas de `user_course_progress` divergem da contagem real e registrar; 2) aplicar a migration de E105; 3) mesclar a PR de E106 e confirmar o deploy; 4) rodar os testes de aceite; 5) apresentar ao dono o número de linhas divergentes e a proposta de recalcular.
- **Escopo — NÃO fazer:** recalcular o histórico sem aprovação explícita para isso.
- **Arquivos/objetos esperados:** gatilho e policies de progresso em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (policies, gatilhos e número de linhas divergentes)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] 1 de 2 aulas → 50%; UPDATE direto do percentual → recusado (saídas anexadas)
  - [ ] Decisão do dono sobre recalcular o histórico registrada (sim/não, quem/quando)
  - [ ] Inventário atualizado: AT-01-C2, AT-11-A1, AT-11-C1 → resolvido (E035, E105 a E107)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E108 — Salvar quiz sem apagar o histórico: preparar a função única
- **Rastreio:** AT-06-A1 · AT-06-C1 · AT-01-A4
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E102, E105
- **Objetivo de negócio:** corrigir uma vírgula num quiz deixa de apagar as notas de todo mundo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 6, achado 1 (crítico): editar um quiz apaga o quiz e recria (`src/components/admin/QuizManager.tsx:202`, reconferido em `b92a7a9`), levando as tentativas junto; se a rede cair no meio, o quiz some ou fica pela metade. Ação: função `salvar_quiz(p_quiz jsonb)` que atualiza o quiz pelo id, faz `upsert` das questões pelo id e arquiva as retiradas (`quiz_questions.arquivada_em`), tudo numa transação.
- **Escopo — fazer:** 1) migration com a coluna e a função, restrita a admin; 2) inversa; 3) caso em `supabase/tests/`: editar o título de um quiz com 3 tentativas mantém as 3.
- **Escopo — NÃO fazer:** aplicar (E110); mudar a tela (E109).
- **Arquivos/objetos esperados:** nova migration (`salvar_quiz`, `quiz_questions.arquivada_em`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e caso de teste (link)
  - [ ] No CI da PR, o caso "mantém as 3 tentativas" passa (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E109 — Salvar quiz: a tela do admin usa a função única
- **Rastreio:** AT-06-A1 · AT-06-C1 · AT-01-A4
- **Onda / ordem:** Onda 6 · depois de E104, E108 · paralelizável com E106, E111
- **Objetivo de negócio:** o admin edita o quiz com um clique que ou grava tudo ou não grava nada.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** arquivo da ação: `src/components/admin/QuizManager.tsx:190-231` (vários comandos sem transação, dimensão 1, achado 4).
- **Escopo — fazer:** 1) trocar o `delete` + `insert` por uma chamada a `salvar_quiz`; 2) ler o erro e manter o formulário em caso de falha; 3) não listar questões arquivadas ao aluno; 4) testes; 5) PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E110; mexer nas permissões e na importação CSV.
- **Arquivos/objetos esperados:** `src/components/admin/QuizManager.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n "\.delete\(\)" src/components/admin/QuizManager.tsx` → nenhuma exclusão de `quizzes` no salvar
  - [ ] PR aberta com CI verde (link)
  - [ ] Em homologação (com E108 aplicada lá): editar o título mantém as tentativas; falha simulada não altera o quiz (evidências)
- **Evidência a anexar:** link da PR e registros de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E110 — Salvar quiz: aplicar em produção e verificar
- **Rastreio:** AT-06-A1 · AT-06-C1 · AT-01-A4
- **Onda / ordem:** Onda 6 · depois de E109 · paralelizável com E107, E111
- **Objetivo de negócio:** o histórico de notas sobrevive à manutenção do conteúdo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** aceite: "editar o título de um quiz com 3 tentativas mantém as 3; derrubar a rede no meio não muda nada".
- **Escopo — fazer:** 1) aplicar a migration de E108; 2) mesclar a PR de E109 e confirmar o deploy; 3) rodar os dois testes de aceite num quiz de teste.
- **Escopo — NÃO fazer:** editar quiz real de curso em uso como teste.
- **Arquivos/objetos esperados:** função `public.salvar_quiz` em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (contagem de tentativas do quiz de teste)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] Editar o título mantém as 3 tentativas; requisição interrompida não muda o quiz (consultas anexadas)
  - [ ] Caso `todo` de quiz em `supabase/tests/` passa a ser obrigatório (PR mergeada)
  - [ ] Inventário atualizado: AT-06-A1, AT-06-C1 → resolvido (E108 a E110)
- **Evidência a anexar:** links dos runs e consultas.
- **Rollback:** aplicar a migration inversa e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E111 — Arquivar curso em vez de apagar, e proteger o certificado
- **Rastreio:** AT-06-A2 · AT-06-C3
- **Onda / ordem:** Onda 6 · depois de E096 · paralelizável com E109, E110, E112
- **Objetivo de negócio:** excluir um curso deixa de destruir a prova de quem já se formou nele.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 6, achado 2: apagar um curso leva certificados, tentativas e progresso, sem lixeira; a verificação pública passa a dizer que o certificado não existe. Ação: `archived_at` em `courses`; `certificates.course_id` com `on delete restrict`; tela em `AdminCoursesTab.tsx:113,146`. Aceite: excluir curso com certificado mostra "arquivado" e a verificação pública continua válida.
- **Escopo — fazer:** 1) migration com `archived_at` e a troca da chave estrangeira; 2) inversa; 3) a tela do admin passa a arquivar (catálogo e busca ignoram arquivados); 4) aplicar em homologação, depois em produção, e publicar a tela.
- **Escopo — NÃO fazer:** apagar cursos; mexer no quiz (E108).
- **Arquivos/objetos esperados:** nova migration; `src/components/admin/AdminCoursesTab.tsx` (caminho ⚠ confirmar na execução); consultas do catálogo
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (definição atual da chave estrangeira de `certificates.course_id`)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] Excluir curso de teste com certificado → curso marcado "arquivado" e `/verificar` do certificado continua válido (capturas)
  - [ ] Curso arquivado não aparece no catálogo do aluno (captura)
  - [ ] Inventário atualizado: AT-06-A2, AT-06-C3 → resolvido (E111)
- **Evidência a anexar:** links dos runs, PR e capturas.
- **Rollback:** aplicar a migration inversa e reverter a PR da tela.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E112 — Limites e travas no banco: nota, XP e prêmio pago uma vez
- **Rastreio:** AT-06-A4 · AT-06-C4
- **Onda / ordem:** Onda 6 · depois de E100, E104 · paralelizável com E110, E111, E114
- **Objetivo de negócio:** clique duplo ou duas abas deixam de pagar prêmio em dobro.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 6, achado 4: "prêmio pago em dobro por clique duplo ou duas abas, e valores impossíveis aceitos em nota, XP e sequência". Ação: `CHECK` de nota entre 0 e 100 com total de questões maior que zero; XP e moedas não negativos; `claim_daily_challenge_reward` marcando e conferindo num comando só. Aceite: o teste de duas abas paga uma vez; nota negativa é recusada.
- **Escopo — fazer:** 1) contar linhas atuais que violariam cada `CHECK`; 2) migration com as restrições (como `NOT VALID` + validação, se houver linha antiga inválida) e a função corrigida; 3) inversa; 4) casos em `supabase/tests/`; 5) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** corrigir linhas antigas sem registrar; mudar valores de prêmio.
- **Arquivos/objetos esperados:** nova migration (`user_quiz_attempts`, `user_xp`, `claim_daily_challenge_reward`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (contagem de linhas que violam cada regra; definição atual da função)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Duas chamadas simultâneas de resgate → uma paga (saída); nota negativa → recusada (saída)
  - [ ] Caso `todo` de prêmio em `supabase/tests/` passa a ser obrigatório
  - [ ] Inventário atualizado: AT-06-A4, AT-06-C4 → resolvido (E112)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E113 — Coerência no banco: aula do curso certo e textos com limite
- **Rastreio:** AT-19-A1 · AT-19-A2 · AT-19-C1
- **Onda / ordem:** Onda 6 · depois de E107 · paralelizável com E111, E112, E114
- **Objetivo de negócio:** o banco recusa progresso incoerente e texto sem limite, mesmo de quem usa a API direto.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 19: "relações incoerentes aceitas: aula de um curso gravada como sendo de outro"; `user_notes`, `course_discussions` e `discussion_replies` sem nenhum `CHECK`. Ação "Coerência no banco": chave composta `(lesson_id, course_id)`, conclusão não futura (melhor em gatilho), limite de 10.000 caracteres em notas e discussões.
- **Escopo — fazer:** 1) contar linhas que violariam cada regra; 2) migration com as restrições (inclui `discussion_replies`); 3) inversa; 4) casos em `supabase/tests/`; 5) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** apagar linhas antigas incoerentes sem aprovação explícita.
- **Arquivos/objetos esperados:** nova migration (`lessons`, `user_lesson_progress`, `user_notes`, `course_discussions`, `discussion_replies`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (contagem de linhas que violam cada regra)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Progresso com aula de outro curso → recusado; nota com 10.001 caracteres → recusada (saídas anexadas)
  - [ ] Inventário atualizado: AT-19-A1, AT-19-A2, AT-19-C1 → resolvido (E105 a E107, E113)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E114 — Trilha de auditoria: preparar o fechamento
- **Rastreio:** AT-03-A6 · AT-03-A8 · AT-03-C5 · AT-09-A2 · AT-09-C2
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E111, E112, E113
- **Objetivo de negócio:** o registro de "quem fez o quê" volta a servir como prova.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achados 6 e 8, e dimensão 9, achado 2: `create_audit_log(p_user_id, p_action, ...)` aceita qualquer autor; ações de admin (desativar conta, aprovar reset, creditar moeda, mudar `platform_settings`) não geram registro. Ações: revogar `create_audit_log` de `authenticated` (ou recusar autor diferente de `auth.uid()` e limitar `p_action` a uma lista); gatilho `audit_admin_changes` em `platform_settings`, `store_items`, `webhook_endpoints` (sem gravar o segredo) e `password_reset_requests`.
- **Escopo — fazer:** 1) migration com a revogação e os gatilhos; 2) inversa; 3) casos em `supabase/tests/`: aluno A não grava em nome de B; mudar `platform_settings` como admin gera linha.
- **Escopo — NÃO fazer:** aplicar (E117); apagar registros antigos.
- **Arquivos/objetos esperados:** nova migration (`create_audit_log`, gatilhos nas 4 tabelas); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos (link)
  - [ ] Caso específico: o gatilho de `webhook_endpoints` não copia o segredo para `audit_logs` (teste no CI)
  - [ ] Grants atuais de `create_audit_log` registrados na PR (estado anterior)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E115 — Funções de admin registram autor e alvo
- **Rastreio:** AT-09-A4 · AT-09-C4 · AT-03-A8
- **Onda / ordem:** Onda 6 · depois de E023 · paralelizável com E111, E112, E114
- **Objetivo de negócio:** desativar uma conta ou aprovar uma troca de senha passa a deixar o nome de quem fez.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 9, achado 4: "desativação de usuário sem autor registrado" (`supabase/functions/admin-user-actions/index.ts:106-131`). Ação "Auditar ações feitas por edge": inserir em `audit_logs` com o `user_id` do admin autenticado e `resource_id` do alvo, em `admin-user-actions` e `approve-password-reset`. Aceite: desativar uma conta gera uma linha com autor e alvo.
- **Escopo — fazer:** 1) as duas funções gravam em `audit_logs` com a chave de serviço, informando autor e alvo; 2) falha ao gravar a auditoria falha a ação; 3) testes Deno; 4) publicar pelo workflow (homologação, depois produção).
- **Escopo — NÃO fazer:** gravar e-mail ou outro dado pessoal no campo de detalhe; mexer na derrubada de sessão (E123).
- **Arquivos/objetos esperados:** `supabase/functions/admin-user-actions/index.ts`, `supabase/functions/approve-password-reset/index.ts`
- **Checklist de conclusão:**
  - [ ] `deno test` das duas funções → passa
  - [ ] PR mergeada (link) e as duas edges publicadas em produção (runs)
  - [ ] Em produção: desativar e reativar uma conta de teste gera 2 linhas com autor e alvo (consulta anexada)
  - [ ] Aprovar um pedido de troca de senha de teste gera 1 linha com autor e alvo (consulta anexada)
  - [ ] Inventário atualizado: AT-09-A4, AT-09-C4 → resolvido (E115)
- **Evidência a anexar:** link da PR, runs e consultas.
- **Rollback:** publicar as versões anteriores pelo workflow e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
