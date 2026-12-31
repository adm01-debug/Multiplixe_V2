# Onda 6 (parte A) — E094 a E104

> Prova de treinamento só pelo servidor: certificado, XP e tentativa de quiz. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).
>
> Nesta onda toda mudança de banco segue o mesmo trilho: PR com migration, inversa e casos em `supabase/tests/`; aplicação em homologação; aprovação; produção pelo workflow de E090. A auditoria manda publicar o front antes de revogar permissões.

### E094 — Certificado: preparar a emissão só pelo banco
- **Rastreio:** AT-03-A1 · AT-03-C1
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E097, E102
- **Objetivo de negócio:** ninguém mais fabrica um certificado da empresa sem fazer o curso.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achado 1 (crítico): certificado pode ser fabricado por qualquer conta, por dois caminhos já publicados na auditoria (gravação direta e a RPC `issue_certificate`, que não confere nada); as trilhas têm o mesmo problema. Reconfirmar antes de mexer. Ação: remover as policies de INSERT de `certificates` e `learning_path_certificates`, revogar escrita direta, trocar a função por `issue_certificate(p_course_id)` que usa `auth.uid()`, confere aulas concluídas e tentativa aprovada e tira nome e título do cadastro.
- **Escopo — fazer:** 1) migration conforme a ação da auditoria, incluindo a função equivalente para trilhas; 2) migration inversa; 3) casos em `supabase/tests/` para os critérios de aceite.
- **Escopo — NÃO fazer:** aplicar (E096); mudar edge e tela (E095); apagar certificados existentes.
- **Arquivos/objetos esperados:** nova migration; `supabase/tests/` (casos de certificado)
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos de teste (link)
  - [ ] Definições atuais das funções e policies afetadas registradas na PR (estado anterior)
  - [ ] No CI da PR, os casos novos passam contra o banco recriado com a migration (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E095 — Certificado: função de servidor e tela usam a emissão nova
- **Rastreio:** AT-03-A1 · AT-03-C1
- **Onda / ordem:** Onda 6 · depois de E094 · paralelizável com E098, E102
- **Objetivo de negócio:** o colaborador continua baixando o certificado depois que a emissão for fechada.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** arquivos da ação: `supabase/functions/generate-certificate/index.ts:67-106` e `src/hooks/useLearningPaths.ts:229`.
- **Escopo — fazer:** 1) a edge passa a chamar a função nova com a sessão do usuário, sem enviar usuário, nome ou título; 2) o gancho das trilhas idem; 3) testes Deno e vitest dos dois pontos; 4) deixar a PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E096; mudar o desenho do certificado.
- **Arquivos/objetos esperados:** `supabase/functions/generate-certificate/index.ts`, `src/hooks/useLearningPaths.ts`
- **Checklist de conclusão:**
  - [ ] PR aberta com CI verde (link)
  - [ ] `rg -n "p_user_id|user_name|course_title" supabase/functions/generate-certificate/index.ts` → nenhuma ocorrência em chamada de RPC ou INSERT
  - [ ] Em homologação (com a migration de E094 aplicada lá): aluno que concluiu baixa o certificado; aluno que não concluiu recebe erro (evidências)
- **Evidência a anexar:** link da PR e registros de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E096 — Certificado: aplicar em produção e verificar
- **Rastreio:** AT-03-A1 · AT-03-C1
- **Onda / ordem:** Onda 6 · depois de E046, E095 · paralelizável com E099, E102
- **Objetivo de negócio:** a página pública de verificação volta a valer como prova.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** critério de aceite da ação: INSERT direto devolve 403; chamar a RPC sem concluir devolve erro; nota de 40% não emite; nome no certificado é o do cadastro. A auditoria faz esta ação depender da nota gravada no servidor: a gravação direta fecha aqui; a garantia completa só existe depois de E104.
- **Escopo — fazer:** 1) mesclar e publicar a PR de E095 (edge pelo workflow, site pela Vercel); 2) aplicar a migration de E094 em produção pelo workflow; 3) rodar os quatro testes de aceite com contas de teste; 4) conferir se existem certificados emitidos antes da correção sem curso concluído e registrar o número.
- **Escopo — NÃO fazer:** apagar ou invalidar certificado existente (vira decisão do dono se o número for maior que zero).
- **Arquivos/objetos esperados:** funções e policies de `certificates` e `learning_path_certificates` em produção; edge `generate-certificate`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (policies e funções antes; contagem de certificados)
  - [ ] PRs mergeadas, deploy `READY` (id), edge publicada (run) e migration aplicada (run)
  - [ ] INSERT direto → 403; RPC sem concluir → erro; nota 40 → não emite; nome = cadastro (saídas anexadas)
  - [ ] Caso `todo` de certificado em `supabase/tests/` passa a ser obrigatório (PR mergeada)
  - [ ] Número de certificados antigos sem curso concluído registrado
  - [ ] Inventário atualizado: AT-03-A1, AT-03-C1 → resolvido (E094 a E096)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa e publicar a versão anterior da edge e do site.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E097 — XP: preparar a pontuação por gatilho no banco
- **Rastreio:** AT-03-A2 · AT-03-C2 · AT-11-A6
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E094, E102
- **Objetivo de negócio:** ranking, ligas e loja voltam a refletir estudo de verdade.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achado 2 (crítico): `add_user_xp(p_user_id, p_amount, p_source)` não tem dono, teto nem lista de origens; moedas nascem do XP. Dimensão 11, achado 6: o XP de curso concluído sai antes do quiz final e a proteção contra repetição vive só na memória da tela. Ação: "XP passa a nascer de gatilhos em aula e curso concluídos e tentativa aprovada, uma vez por item", com índice único em `user_xp_history (user_id, source, reference_id)` (coluna nova).
- **Escopo — fazer:** 1) migration com a coluna `reference_id`, o índice único e os gatilhos de XP; 2) inversa; 3) casos em `supabase/tests/`: concluir a mesma aula duas vezes soma uma vez.
- **Escopo — NÃO fazer:** revogar `add_user_xp` (E099); aplicar (E100); recalcular XP antigo.
- **Arquivos/objetos esperados:** nova migration; `supabase/tests/` (casos de XP)
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos de teste (link)
  - [ ] Valores de XP por evento iguais aos atuais do front, listados na PR com arquivo e linha de origem
  - [ ] No CI da PR, os casos novos passam (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E098 — XP: a tela deixa de pedir pontos ao banco
- **Rastreio:** AT-03-A2 · AT-03-C2 · AT-11-A6
- **Onda / ordem:** Onda 6 · depois de E047, E097 · paralelizável com E095, E099
- **Objetivo de negócio:** o aluno continua vendo o XP subir, agora calculado pelo servidor.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** arquivos da ação: `src/hooks/useUserXP.ts:50,75-85`, `src/pages/LessonPlayer.tsx:224-225`, `src/hooks/useQuizzes.ts:210`.
- **Escopo — fazer:** 1) remover as chamadas a `add_user_xp` e as gravações diretas em `user_xp` desses três arquivos (e de qualquer outro que `rg "add_user_xp" src` mostrar); 2) depois da ação que gera XP, invalidar a consulta de XP; 3) ajustar testes; 4) deixar a PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E100; mudar valores de XP.
- **Arquivos/objetos esperados:** `src/hooks/useUserXP.ts`, `src/pages/LessonPlayer.tsx`, `src/hooks/useQuizzes.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "add_user_xp" src --glob '!src/integrations/**'` → 0 ocorrências no ramo da PR
  - [ ] PR aberta com CI verde (link)
  - [ ] Em homologação (com E097 aplicada lá): concluir uma aula soma o XP uma vez e a barra atualiza (evidência)
- **Evidência a anexar:** link da PR e registro de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E099 — XP: preparar a retirada da escrita direta
- **Rastreio:** AT-03-A2 · AT-03-C2
- **Onda / ordem:** Onda 6 · depois de E097 · paralelizável com E095, E098
- **Objetivo de negócio:** fecha o caminho pelo qual um aluno dá pontos a si mesmo ou tira de um colega.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** ação da dimensão 3: revogar `execute` de `add_user_xp` para `public`, `anon` e `authenticated`; remover as policies de INSERT e UPDATE do próprio usuário em `user_xp`. Critério: chamar a RPC como aluno devolve 403; alterar `user_xp` pela API não muda linha.
- **Escopo — fazer:** 1) migration de revogação; 2) inversa; 3) casos em `supabase/tests/` para os dois critérios.
- **Escopo — NÃO fazer:** aplicar (E100); mexer na carteira de moedas.
- **Arquivos/objetos esperados:** nova migration; `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos (link)
  - [ ] Grants e policies atuais de `add_user_xp` e `user_xp` registrados na PR (estado anterior)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E100 — XP: aplicar na ordem certa e verificar
- **Rastreio:** AT-03-A2 · AT-03-C2 · AT-11-A6
- **Onda / ordem:** Onda 6 · depois de E098, E099 · paralelizável com E096, E102
- **Objetivo de negócio:** XP e moedas passam a ser confiáveis para premiar pessoas.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** "Publicar o front antes de revogar" (ação da dimensão 3). Critério: RPC como aluno devolve 403; concluir a mesma aula duas vezes soma 25 XP uma vez; alterar `user_xp` pela API não muda linha.
- **Escopo — fazer:** na mesma janela, em produção: 1) aplicar a migration de E097; 2) mesclar a PR de E098 e confirmar o deploy; 3) aplicar a migration de E099; 4) rodar os três testes de aceite; 5) registrar quantas contas têm XP sem lastro em `user_xp_history`.
- **Escopo — NÃO fazer:** corrigir saldos antigos (o número vai ao dono); inverter a ordem.
- **Arquivos/objetos esperados:** gatilhos de XP, `add_user_xp`, policies de `user_xp` em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (grants, policies e total de XP por conta antes)
  - [ ] Ordem cumprida e registrada com horário: gatilhos → deploy `READY` (id) → revogação
  - [ ] RPC como aluno → 403; mesma aula duas vezes → XP uma vez; UPDATE direto → 0 linhas (saídas anexadas)
  - [ ] Caso `todo` de XP em `supabase/tests/` passa a ser obrigatório (PR mergeada)
  - [ ] Inventário atualizado: AT-03-A2, AT-03-C2, AT-11-A6 → resolvido (E097 a E100)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a inversa de E099, depois a de E097, e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E101 — Demais funções que aceitam o usuário por parâmetro
- **Rastreio:** AT-03-A9 · AT-03-C2
- **Onda / ordem:** Onda 6 · depois de E100 · paralelizável com E102, E105
- **Objetivo de negócio:** um colaborador deixa de ler dados de outro e de decidir quem sobe de liga.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achado 9: qualquer logado consulta histórico de XP, avaliações pendentes e papel de outro usuário (`get_xp_history`, `get_due_assessments`, `has_role`) e pode disparar `refresh_leagues` com parâmetros próprios. A ação de XP manda conferir `p_user_id = auth.uid()` em `check_and_award_achievements`, `claim_daily_challenge_reward` e `complete_pomodoro_session`. Gap: "nenhuma função definer aceitando o usuário por parâmetro sem conferir".
- **Escopo — fazer:** 1) listar no banco as funções `security definer` com parâmetro de usuário; 2) migration que acrescenta a conferência (ou restringe a admin/servidor) em cada uma; `refresh_leagues` só para o agendador; 3) casos em `supabase/tests/`; 4) aplicar em homologação e produção pelo workflow.
- **Escopo — NÃO fazer:** quebrar o uso de `has_role` dentro das policies; apagar funções mortas (E179).
- **Arquivos/objetos esperados:** nova migration; funções listadas na PR; `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (lista das funções e definições atuais)
  - [ ] Aluno A chamando cada função com o id de B → erro `42501` (saídas anexadas)
  - [ ] Aluno chamando `refresh_leagues` → erro; rotina agendada das ligas segue respondendo (consulta)
  - [ ] Telas de conquistas, desafio diário e pomodoro funcionam em produção (capturas)
  - [ ] Inventário atualizado: AT-03-A9 → parcial (leitura de aula não publicada em E124)
- **Evidência a anexar:** link da PR, runs e saídas.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E102 — Quiz: preparar a tentativa gravada pelo servidor e proteger o gabarito
- **Rastreio:** AT-03-A3 · AT-03-A4 · AT-03-C3 · AT-11-C5
- **Onda / ordem:** Onda 6 · depois de E046, E093 · paralelizável com E094, E097
- **Objetivo de negócio:** a nota passa a ser a que o servidor calculou, e a resposta certa não fica disponível antes da prova.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achados 3 e 4: quem grava a tentativa é o navegador, com nota e aprovação próprias (`src/hooks/useQuizzes.ts:214-228`); o gabarito é legível antes da prova por três caminhos já publicados na auditoria (reconfirmar antes de mexer). Ação: `submit_quiz_attempt` insere a tentativa com `auth.uid()`, exige resposta a todas as questões e respeita espera e limite de tentativas; `get_quiz_review` só abre com aprovação ou limite atingido; `explanation` sai da leitura pública; o mesmo para avaliação de competência. A espera entre tentativas hoje é conferida só na tela (`src/components/quiz/CourseQuizModal.tsx:70-92`).
- **Escopo — fazer:** 1) migration conforme a ação (inclui RPC própria para o admin ler `explanation`); 2) inversa; 3) casos em `supabase/tests/`: INSERT direto recusado, um envio = uma linha, revisão sem `is_correct` antes da aprovação, anônimo não lê questões, segunda tentativa antes da espera recusada.
- **Escopo — NÃO fazer:** aplicar (E104); mudar telas (E103); alterar tentativas antigas.
- **Arquivos/objetos esperados:** nova migration (`submit_quiz_attempt`, `get_quiz_review`, policies de `user_quiz_attempts`, `user_assessment_results`, `quiz_questions`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos (link)
  - [ ] Definições e policies atuais registradas na PR (estado anterior)
  - [ ] No CI da PR, os casos novos passam (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E103 — Quiz: telas enviam as respostas e leem o resultado do servidor
- **Rastreio:** AT-03-A3 · AT-03-A4 · AT-03-C3
- **Onda / ordem:** Onda 6 · depois de E100, E102 · paralelizável com E105, E108
- **Objetivo de negócio:** fazer o quiz continua igual para o aluno, sem a tela decidir a nota.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** arquivos da ação: `src/hooks/useQuizzes.ts:214`, `src/hooks/useSkillAssessments.ts:95`, `src/pages/AssessmentRunner.tsx:79`; a tela do admin precisa ler `explanation` pela RPC nova.
- **Escopo — fazer:** 1) as telas só enviam respostas e exibem o retorno da função; 2) remover INSERT direto de tentativa e de resultado de avaliação; 3) admin lê explicações pela RPC; 4) mensagem clara quando o servidor recusar por espera ou limite; 5) testes; 6) PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E104; mudar `QuizManager` no que toca salvar quiz (E109).
- **Arquivos/objetos esperados:** `src/hooks/useQuizzes.ts`, `src/hooks/useSkillAssessments.ts`, `src/pages/AssessmentRunner.tsx`, `src/components/quiz/CourseQuizModal.tsx`, tela de questões do admin
- **Checklist de conclusão:**
  - [ ] `rg -n "from\('user_quiz_attempts'\)\.insert|from\('user_assessment_results'\)\.insert" src` → 0 ocorrências no ramo da PR
  - [ ] PR aberta com CI verde (link)
  - [ ] Em homologação (com E102 aplicada lá): aluno faz o quiz, vê a nota e a revisão só depois de aprovado; admin edita explicação (evidências)
- **Evidência a anexar:** link da PR e registros de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E104 — Quiz: aplicar em produção e verificar
- **Rastreio:** AT-03-A3 · AT-03-A4 · AT-03-C3 · AT-11-C5
- **Onda / ordem:** Onda 6 · depois de E103 · paralelizável com E105, E108
- **Objetivo de negócio:** nota de quiz passa a valer como prova para certificado.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** critério de aceite da ação: INSERT direto devolve 403; cada envio cria uma linha; revisão antes de aprovação não traz `is_correct`; anônimo não lê questões. Da dimensão 11: segunda tentativa antes da espera é recusada pelo banco.
- **Escopo — fazer:** na mesma janela: 1) aplicar a migration de E102 em produção (a função nova aceita o front antigo? ⚠ confirmar na execução; se não, mesclar o front imediatamente antes); 2) mesclar a PR de E103 e confirmar o deploy; 3) rodar os cinco testes de aceite; 4) repetir os testes de certificado de E096.
- **Escopo — NÃO fazer:** apagar tentativas antigas.
- **Arquivos/objetos esperados:** funções e policies de quiz em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (definições, policies e contagem de tentativas)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] INSERT direto → 403; um envio = uma linha; revisão sem `is_correct`; anônimo sem questões; segunda tentativa antes da espera recusada (saídas anexadas)
  - [ ] Testes de certificado de E096 repetidos e verdes
  - [ ] Caso `todo` de tentativa em `supabase/tests/` passa a ser obrigatório (PR mergeada)
  - [ ] Inventário atualizado: AT-03-A3, AT-03-A4, AT-03-C3 → resolvido (E102 a E104)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
