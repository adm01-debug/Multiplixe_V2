# Onda 6 (parte C) — E116 a E125

> Auditoria aplicada, segundo fator que protege os dados, conta desativada derrubada e o que não é vitrine fechado ao anônimo. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E116 — Registro de login deixa de depender do navegador
- **Rastreio:** AT-03-A6 · AT-03-C5
- **Onda / ordem:** Onda 6 · depois de E114 · paralelizável com E111, E112, E115
- **Objetivo de negócio:** quem entra pela API também aparece no histórico de acessos.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 3, achado 6: "o registro de login também é feito pelo navegador (`useAuth.tsx:69`), então quem entra pela API não aparece". Ação: "registrar login pelos logs do próprio Auth"; arquivo `src/hooks/useAuth.tsx:67-81`.
- **Escopo — fazer:** 1) remover a gravação de login feita pela tela; 2) a tela de histórico de acessos do admin passa a ler os registros do serviço de login por uma função restrita a admin (a função entra na migration de E114); 3) testes; 4) PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E117; guardar IP em tabela nova (retenção em E146).
- **Arquivos/objetos esperados:** `src/hooks/useAuth.tsx`, tela de histórico de acessos do admin (arquivo ⚠ confirmar na execução)
- **Checklist de conclusão:**
  - [ ] `rg -n "create_audit_log|audit_logs" src/hooks/useAuth.tsx` → 0 ocorrências no ramo da PR
  - [ ] PR aberta com CI verde (link)
  - [ ] Em homologação (com E114 aplicada lá): login feito só pela API aparece no histórico do admin (evidência)
- **Evidência a anexar:** link da PR e registro de homologação.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E117 — Trilha de auditoria: aplicar em produção e verificar
- **Rastreio:** AT-03-A6 · AT-03-A8 · AT-03-C5 · AT-09-A2 · AT-09-C2
- **Onda / ordem:** Onda 6 · depois de E075, E115, E116 · paralelizável com E111, E112, E113
- **Objetivo de negócio:** nenhum aluno consegue mais escrever no registro em nome do admin.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** critérios: chamada do aluno devolve 403; desativar conta e aprovar reset geram uma linha com autor e alvo; aluno A não consegue gravar linha em nome de B.
- **Escopo — fazer:** 1) mesclar a PR de E116 e confirmar o deploy; 2) aplicar a migration de E114; 3) rodar os testes de aceite; 4) conferir que nenhuma tela quebrou por perder a escrita direta (`rg "create_audit_log" src` deve dar 0).
- **Escopo — NÃO fazer:** apagar registros antigos, mesmo os suspeitos (retenção em E146).
- **Arquivos/objetos esperados:** `create_audit_log` e gatilhos de auditoria em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Estado anterior registrado (grants da função; gatilhos existentes)
  - [ ] PR mergeada, deploy `READY` (id) e migration aplicada (run)
  - [ ] Aluno chamando `create_audit_log` → 403 (saída); mudança em `platform_settings` gera linha com autor (consulta)
  - [ ] `rg -n "create_audit_log" src --glob '!src/integrations/**'` → 0 ocorrências
  - [ ] Inventário atualizado: AT-03-A6, AT-03-A8, AT-03-C5, AT-09-A2, AT-09-C2 → resolvido (E114 a E117)
- **Evidência a anexar:** links dos runs, saídas e consultas.
- **Rollback:** aplicar a migration inversa e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E118 — Segundo fator: preparar a exigência no banco para todo poder de admin
- **Rastreio:** AT-02-A2 · AT-02-C3
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E114, E120
- **Objetivo de negócio:** roubar a senha de um admin deixa de bastar para ler e alterar tudo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D06
- **Contexto mínimo (fonte):** dimensão 2, achado 2: "o 2FA protege a tela, não os dados" — com sessão de só-senha o banco responde normalmente a um admin com 2FA ativo. Ação: criar `is_admin_verificado()` e usá-la nas policies de admin (ou policies `RESTRICTIVE` por tabela); `segundo_fator_verificado()` deve olhar `auth.mfa_factors`, não a cópia editável `user_mfa_settings.totp_enabled`. Critério: com `aal1` de admin, 0 linhas alteradas em `courses`, `profiles`, `platform_settings`, `webhook_endpoints`; com `aal2` funciona.
- **Escopo — fazer:** 1) migration com as duas funções e as policies; 2) inversa; 3) casos em `supabase/tests/` com as duas situações (`aal1` e `aal2`).
- **Escopo — NÃO fazer:** aplicar antes de todo admin ter 2FA funcionando (E122) — aplicar antes tranca os admins para fora.
- **Arquivos/objetos esperados:** nova migration (funções e policies de admin); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e casos (link)
  - [ ] Lista das policies de admin alteradas na PR, com a definição anterior de cada uma
  - [ ] No CI da PR: `aal1` → 0 linhas alteradas nas 4 tabelas; `aal2` → funciona (log)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar em E122
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E119 — Segundo fator: funções de admin e portão da tela conferem o nível da sessão
- **Rastreio:** AT-02-A2 · AT-02-C3
- **Onda / ordem:** Onda 6 · depois de E115, E118 · paralelizável com E120, E121
- **Objetivo de negócio:** as ações mais fortes do admin exigem a segunda etapa também fora do banco.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação da dimensão 2: "repetir a checagem de `aal` em `admin-user-actions` e `approve-password-reset`". Achado 2 (b): o portão da tela se abre com uma marca guardada no navegador (`src/components/**/MFAChallengeGate.tsx:42`).
- **Escopo — fazer:** 1) as duas edges recusam sessão que não seja `aal2`; 2) o portão da tela decide pelo nível real da sessão, sem marca local; 3) testes; 4) PR pronta, sem mesclar.
- **Escopo — NÃO fazer:** mesclar antes de E122.
- **Arquivos/objetos esperados:** `supabase/functions/admin-user-actions/index.ts`, `supabase/functions/approve-password-reset/index.ts`, `MFAChallengeGate.tsx` (caminho ⚠ confirmar na execução)
- **Checklist de conclusão:**
  - [ ] `deno test` das duas funções → passa, com caso `aal1` recusado
  - [ ] `rg -n "sessionStorage" <arquivo do portão>` → 0 ocorrências no ramo da PR
  - [ ] PR aberta com CI verde (link)
- **Evidência a anexar:** link da PR e saída dos testes.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E120 — 2FA: corrigir a gravação ao ativar e reativar
- **Rastreio:** AT-02-A4 · AT-02-C4
- **Onda / ordem:** Onda 6 · depois de E093 · paralelizável com E114, E118, E119
- **Objetivo de negócio:** quem ativa o 2FA recebe os códigos de reserva, e quem desativa e reativa continua protegido.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 2, achado 4: ao ativar o 2FA, a primeira gravação cria a linha e a segunda tenta criar outra e falha (`MFAEnrollmentDialog.tsx:52-59`, `src/hooks/useMFA.ts:206`); o usuário não recebe código nenhum. Reconferido em `b92a7a9`: `.upsert(` sem chave de conflito em `useMFA.ts:110,206`. Ação: "informar a chave de conflito".
- **Escopo — fazer:** 1) informar `onConflict` nas duas gravações e ler o `error`; 2) teste que ativa, desativa e reativa.
- **Escopo — NÃO fazer:** mudar como o código de reserva é conferido (E121).
- **Arquivos/objetos esperados:** `src/hooks/useMFA.ts`
- **Checklist de conclusão:**
  - [ ] Teste: ativar mostra 10 códigos; desativar e reativar deixa `totp_enabled` verdadeiro (`npx vitest run` do arquivo → passa)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção, com conta de teste: ativar o 2FA mostra 10 códigos e a linha de configuração existe (captura e consulta)
  - [ ] Inventário atualizado: AT-02-A4 → resolvido (E120); AT-02-C4 → parcial (falta E121)
- **Evidência a anexar:** link da PR, id do deploy, captura e consulta.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E121 — 2FA: códigos de reserva conferidos pelo servidor
- **Rastreio:** AT-02-A5 · AT-02-C4
- **Onda / ordem:** Onda 6 · depois de E120 · paralelizável com E114, E118, E119
- **Objetivo de negócio:** o código de reserva deixa de poder ser usado por quem só tem a senha.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 2, achado 5: a auditoria registra que o código de reserva é aceito de uma forma que a própria sessão de só-senha consegue reproduzir; "ao corrigir o 4, este vira Alta" (reconfirmar antes de mexer). Ação: a RPC passa a receber o código em claro e calcular o hash (HMAC com segredo do Vault), e `backup_codes` sai do alcance do cliente.
- **Escopo — fazer:** 1) migration com a RPC nova e a retirada da leitura da coluna pelo cliente; o segredo do HMAC é gerado no banco e fica no Vault; 2) inversa; 3) a tela envia o código digitado; 4) casos em `supabase/tests/`; 5) aplicar em homologação e produção e publicar a tela; códigos antigos são regenerados no próximo acesso de cada usuário.
- **Escopo — NÃO fazer:** escrever o segredo em arquivo; manter a RPC antiga ativa em paralelo.
- **Arquivos/objetos esperados:** nova migration (RPC de consumo de código, grants de `user_mfa_settings`); `src/hooks/useMFA.ts` e tela de desafio
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (definição da RPC e grants atuais)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] `select backup_codes` pelo cliente → negado; enviar o hash à RPC → `false`; código correto → aceito uma única vez (saídas anexadas)
  - [ ] Inventário atualizado: AT-02-A5, AT-02-C4 → resolvido (E120, E121)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa e reverter a PR da tela.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E122 — 2FA obrigatório para admin e exigência aplicada no banco
- **Rastreio:** AT-02-A2 · AT-02-C3 · AT-DON-6
- **Onda / ordem:** Onda 6 · depois de E119, E121 · paralelizável com E111, E112, E113
- **Objetivo de negócio:** todo poder de admin passa a exigir senha e segunda etapa.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D06
- **Contexto mínimo (fonte):** ação da dimensão 2: "tornar o 2FA obrigatório para admin"; decisão do dono nº 6 da auditoria. Risco de execução: aplicar a exigência com algum admin sem 2FA tranca essa pessoa para fora.
- **Escopo — fazer:** 1) confirmar que cada admin ativou o 2FA e guardou os códigos de reserva (lista de contas admin × 2FA, só contagem no registro público); 2) combinar com o dono um caminho de emergência registrado em runbook; 3) aplicar a migration de E118; 4) mesclar e publicar a PR de E119; 5) rodar os testes de aceite.
- **Escopo — NÃO fazer:** aplicar com algum admin sem 2FA; criar conta admin "de emergência" sem 2FA.
- **Arquivos/objetos esperados:** policies de admin em produção; edges `admin-user-actions` e `approve-password-reset`; `docs/runbooks/` (caminho de emergência)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a escolha de D06
  - [ ] Estado anterior registrado (policies antes; número de admins com e sem 2FA = todos com)
  - [ ] Migration aplicada (run), PR mergeada, deploy `READY` (id) e edges publicadas (runs)
  - [ ] Admin com sessão de só-senha → 0 linhas alteradas em `courses`, `profiles`, `platform_settings`, `webhook_endpoints`; com a segunda etapa → funciona (saídas anexadas)
  - [ ] Caminho de emergência descrito em runbook (PR mergeada)
  - [ ] Inventário atualizado: AT-02-A2, AT-02-C3 → resolvido (E118, E119, E122)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa de E118 e publicar as versões anteriores das edges.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E123 — Conta desativada perde o acesso na hora
- **Rastreio:** AT-02-A7 · AT-02-C6
- **Onda / ordem:** Onda 6 · depois de E122 · paralelizável com E111, E113, E124
- **Objetivo de negócio:** quem sai da empresa deixa de ter acesso no momento em que é desativado.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 2, achado 7: `admin.auth.admin.signOut(userId, "global")` recebe um identificador onde a API espera o token da sessão; o erro volta e ninguém lê (`supabase/functions/admin-user-actions/index.ts:117`, reconferido em `b92a7a9`); nenhuma policy consulta `profiles.is_active`. Ação: RPC só de `service_role` que apaga as sessões do usuário, e negar acesso a perfil inativo nas policies sensíveis.
- **Escopo — fazer:** 1) migration com a RPC e a condição de perfil ativo nas policies sensíveis; 2) inversa; 3) a edge chama a RPC e lê o erro; 4) casos de teste; 5) aplicar e publicar (homologação, depois produção).
- **Escopo — NÃO fazer:** apagar dados do usuário (E131); mexer no banimento existente.
- **Arquivos/objetos esperados:** nova migration; `supabase/functions/admin-user-actions/index.ts`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (policies alteradas e versão da edge)
  - [ ] Migration aplicada (run), PR mergeada e edge publicada (run)
  - [ ] Com conta de teste logada: após desativar, a próxima renovação falha e leituras com o token antigo voltam vazias (saídas anexadas)
  - [ ] Reativar a conta devolve o acesso com novo login (evidência)
  - [ ] Inventário atualizado: AT-02-A7, AT-02-C6 → resolvido (E123)
- **Evidência a anexar:** links dos runs e saídas dos testes.
- **Rollback:** aplicar a migration inversa e publicar a versão anterior da edge.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E124 — Fechar ao anônimo o que não é vitrine
- **Rastreio:** AT-03-A7 · AT-03-A9 · AT-03-C6
- **Onda / ordem:** Onda 6 · depois de E104 · paralelizável com E111, E113, E123
- **Objetivo de negócio:** conteúdo interno deixa de estar legível para quem não tem conta.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 3, achado 7: discussões, respostas e votos têm leitura aberta sem restringir papel; também abertos `quizzes`, `quiz_questions`, `permissions`, `role_permissions`, `geo_blocking_config`; achado 9: aulas de curso não publicado são legíveis por qualquer logado. Ação: recriar com `TO authenticated` essas policies; aulas só de curso publicado, ou admin. Critério: com a chave anônima, só `courses` publicados, `learning_paths` publicadas, `platform_stats_cache` e a chave de domínios retornam linhas.
- **Escopo — fazer:** 1) listar no banco as policies `USING (true)` sem papel; 2) migration que as restringe; 3) inversa; 4) caso de teste percorrendo todas as tabelas como anônimo; 5) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** fechar o que a página inicial e a verificação pública de certificado precisam ler.
- **Arquivos/objetos esperados:** nova migration (policies das tabelas listadas); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (lista de tabelas que devolvem linhas ao anônimo)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Varredura como anônimo: só as 4 exceções do critério devolvem linhas (saída anexada)
  - [ ] Página inicial e verificação pública de certificado funcionam sem login (capturas)
  - [ ] Inventário atualizado: AT-03-A7, AT-03-A9, AT-03-C6 → resolvido (E101, E124)
- **Evidência a anexar:** links dos runs, saída da varredura e capturas.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E125 — Verificação da Onda 6
- **Rastreio:** AT-03-A1 · AT-03-A2 · AT-03-A3 · AT-03-A4 · AT-03-C7 · AT-06-A1 · AT-02-A2 · AT-17-C2
- **Onda / ordem:** Onda 6 · depois de E096, E101, E107, E110, E111, E112, E113, E117, E123, E124 · paralelizável com —
- **Objetivo de negócio:** prova de que certificado, nota, XP e progresso só nascem do servidor.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** item 4 do "Top 10" da auditoria ("o produto é a prova de treinamento"); critério da suíte de RLS: cada achado da dimensão 3 vira um teste que falha antes da correção e passa depois.
- **Escopo — fazer:** 1) conferir que não resta caso `todo` em `supabase/tests/` para as etapas desta onda; 2) com aluno, colega, admin e anônimo de teste, repetir em produção os aceites de E096, E100, E104, E107, E110, E112, E117, E122, E123 e E124; 3) percorrer o fluxo completo do aluno (aula, quiz, certificado, verificação pública).
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** `supabase/tests/`; produção (contas de teste)
- **Checklist de conclusão:**
  - [ ] `rg -n "todo" supabase/tests` → nenhum caso pendente das etapas E094 a E124
  - [ ] Último run da `main`: `supabase test db` verde (link)
  - [ ] Tabela aceite × resultado em produção para as 10 etapas listadas (anexada)
  - [ ] Fluxo completo do aluno funciona de ponta a ponta (capturas)
  - [ ] Inventário atualizado: AT-03-C7, AT-17-C2 → resolvido (E091, E092, E125)
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 6 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
