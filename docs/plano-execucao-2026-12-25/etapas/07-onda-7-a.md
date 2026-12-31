# Onda 7 (parte A) — E126 a E136

> Segundo ciclo: privacidade (LGPD) e tipos que protegem. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E126 — Publicar a política de privacidade
- **Rastreio:** AT-16-A5 · AT-16-C6
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E127, E128, E132
- **Objetivo de negócio:** o colaborador sabe que dados o sistema guarda, por quê e a quem pedir.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D22
- **Contexto mínimo (fonte):** dimensão 16, achado 5: "não há política de privacidade, aviso de coleta nem exclusão de conta" (0 ocorrências de privacidade, LGPD ou consentimento em `src`, reconferido em `b92a7a9`). Ação "LGPD mínima": publicar a política (base legal, prazo, contato) em `/privacidade`. O texto é do dono (D22): este plano não o redige.
- **Escopo — fazer:** 1) obter com o dono o texto aprovado (base legal, prazo de guarda, contato); 2) criar a rota `/privacidade` e o link no rodapé, no cadastro e no perfil; 3) regenerar o inventário de rotas.
- **Escopo — NÃO fazer:** inventar base legal, prazo ou contato; criar banner de consentimento sem decisão do dono.
- **Arquivos/objetos esperados:** nova página em `src/pages/`, `src/App.tsx`, rodapé, `inventario/estado/rotas.json`
- **Checklist de conclusão:**
  - [ ] Texto aprovado pelo dono registrado (quem/quando)
  - [ ] `npm run inventario:check` → passa, com `/privacidade` em `rotas.json`
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: `/privacidade` abre sem login e o link aparece no cadastro (capturas)
- **Evidência a anexar:** link da PR, id do deploy, capturas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E127 — Parar de enviar o IP do colaborador a um terceiro
- **Rastreio:** AT-16-A5 · AT-16-A9 · AT-16-C6
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E126, E128, E132
- **Objetivo de negócio:** o login deixa de avisar um serviço externo, e o alerta de dispositivo novo deixa de depender do que o navegador declara.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16, achado 5: "o IP do usuário vai para um terceiro (`api.ipify.org`) a cada login, sem aviso (`useAuth.tsx:24`)"; achado 9: o IP e o navegador vêm do corpo enviado pelo cliente (`detect-new-device/index.ts:195`). Ação: trocar o `ipify` pelo IP lido na edge (`x-forwarded-for`) e tirar o endereço da CSP.
- **Escopo — fazer:** 1) a edge `detect-new-device` lê IP e navegador dos cabeçalhos da requisição; 2) a tela deixa de consultar o serviço externo; 3) retirar o endereço de `connect-src` em `vercel.json`; 4) testes.
- **Escopo — NÃO fazer:** mudar o conteúdo do alerta; guardar IP em tabela nova.
- **Arquivos/objetos esperados:** `supabase/functions/detect-new-device/index.ts`, `src/hooks/useAuth.tsx`, `vercel.json`
- **Checklist de conclusão:**
  - [ ] `rg -n "ipify" src vercel.json supabase/functions` → 0 ocorrências
  - [ ] `deno test` da função → passa (corpo com IP falso é ignorado)
  - [ ] PR mergeada, deploy `READY` (id) e edge publicada (run)
  - [ ] Em produção: o login não faz requisição a domínio externo (lista de requisições anexada)
- **Evidência a anexar:** link da PR, id do deploy, run, lista de requisições.
- **Rollback:** reverter a PR e publicar a versão anterior da edge.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E128 — Exportação de dados do colaborador completa
- **Rastreio:** AT-16-A5 · AT-16-C6
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E126, E127, E132
- **Objetivo de negócio:** o pedido "quero meus dados" passa a ser atendido por inteiro.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16, achado 5: "a exportação cobre 5 das 44 tabelas com `user_id` (`export-user-data/index.ts:32-38`)". Ação: exportar as 44 tabelas por uma lista única. Aceite: a exportação lista todas as tabelas.
- **Escopo — fazer:** 1) lista única das tabelas com dado do usuário, usada pela exportação (e depois pela exclusão, E131); 2) teste que compara a lista com `inventario/estado/banco.json` e falha se surgir tabela com `user_id` fora dela; 3) publicar.
- **Escopo — NÃO fazer:** exportar dado de outra pessoa (autor de resposta, avaliador); incluir segredos de 2FA.
- **Arquivos/objetos esperados:** `supabase/functions/export-user-data/index.ts`, lista compartilhada em `supabase/functions/_shared/`, guard em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] Guard novo: tabela com `user_id` fora da lista → falha (`npm run guards` → 0 falhas na `main`)
  - [ ] PR mergeada (link) e edge publicada (run)
  - [ ] Em produção: exportação de uma conta de teste traz uma entrada por tabela da lista (contagem anexada)
- **Evidência a anexar:** link da PR, run e contagem.
- **Rollback:** publicar a versão anterior da edge e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E129 — Dados de quem sai: preparar as chaves que ligam cada tabela ao usuário
- **Rastreio:** AT-04-A2 · AT-04-C2 · AT-06-A6 · AT-16-C6 · AT-DON-7
- **Onda / ordem:** Onda 7 · depois de E128 · paralelizável com E126, E132, E137
- **Objetivo de negócio:** apagar uma conta deixa de falhar em alguns casos e de largar sobras em outros.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D09
- **Contexto mínimo (fonte):** dimensão 4: 26 tabelas com `user_id` sem chave estrangeira (certificados, tentativas, XP, conquistas, notas, favoritos e outras); dimensão 6, achado 6: apagar um admin que bloqueou um IP falha, e apagar um aluno deixa XP, sequência e notificações órfãos. Ação: limpar órfãos, criar as chaves como `NOT VALID` e validar depois; certificados com `on delete set null` e nome preservado, se a empresa precisar guardar a prova (D09).
- **Escopo — fazer:** 1) contar órfãos por tabela (somente leitura) e levar o número ao dono; 2) migration com as chaves, conforme D09 (cascata, anonimização ou bloqueio por tabela); 3) inversa; 4) casos em `supabase/tests/`.
- **Escopo — NÃO fazer:** aplicar (E130); apagar órfãos sem aprovação explícita para cada tabela.
- **Arquivos/objetos esperados:** nova migration (chaves estrangeiras das tabelas listadas na PR); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado na PR: tabela "tabela × órfãos × regra escolhida"
  - [ ] Escolha de D09 registrada (quem/quando), incluindo o destino dos certificados
  - [ ] PR aberta com migration, inversa e casos; CI verde (link)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar e para a limpeza de órfãos
- **Evidência a anexar:** link da PR e tabela.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E130 — Dados de quem sai: aplicar as chaves e verificar
- **Rastreio:** AT-04-A2 · AT-04-C2 · AT-06-A6
- **Onda / ordem:** Onda 7 · depois de E129 · paralelizável com E132, E137, E141
- **Objetivo de negócio:** todo dado de aluno passa a ter dono garantido no banco.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D09
- **Contexto mínimo (fonte):** aceite da dimensão 4: "consulta de `user_id` sem FK devolve só as exceções documentadas". A limpeza de órfãos apaga dado: só com backup do dia (E087) e aprovação.
- **Escopo — fazer:** 1) confirmar o backup do dia no bucket; 2) aplicar em homologação; 3) aplicar em produção pelo workflow; 4) rodar a consulta de aceite; 5) apagar uma conta de teste e conferir.
- **Escopo — NÃO fazer:** apagar conta real.
- **Arquivos/objetos esperados:** chaves estrangeiras em produção; `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Backup do dia confirmado no bucket (nome e tamanho) e contagem de órfãos removidos registrada
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Consulta de `user_id` sem chave estrangeira → só as exceções documentadas (saída anexada)
  - [ ] Apagar a conta de teste não falha e deixa 0 linhas fora das exceções (consulta anexada)
  - [ ] Inventário atualizado: AT-04-A2, AT-04-C2, AT-06-A6 → resolvido (E129, E130)
- **Evidência a anexar:** links dos runs e consultas.
- **Rollback:** aplicar a migration inversa; órfãos removidos só voltam pelo backup.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E131 — Exclusão de conta a pedido
- **Rastreio:** AT-16-A5 · AT-16-C6 · AT-DON-7
- **Onda / ordem:** Onda 7 · depois de E126, E130 · paralelizável com E132, E137, E141
- **Objetivo de negócio:** a empresa consegue atender um pedido de exclusão de dados sem trabalho manual no banco.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D09
- **Contexto mínimo (fonte):** ação "LGPD mínima": nova edge de exclusão; critério: excluir uma conta de teste deixa 0 linhas com aquele id fora das exceções documentadas. Quem pode pedir e quem executa (o próprio colaborador ou só o admin) é parte de D09.
- **Escopo — fazer:** 1) edge restrita conforme D09, com confirmação e registro em `audit_logs`; 2) entrada na tela (perfil ou admin, conforme D09); 3) política de privacidade atualizada com o caminho do pedido; 4) testes; 5) publicar.
- **Escopo — NÃO fazer:** apagar certificado que a empresa decidiu preservar; excluir conta real como teste.
- **Arquivos/objetos esperados:** nova pasta em `supabase/functions/`, `supabase/config.toml`, tela de entrada, `inventario/estado/edges.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com quem pode excluir
  - [ ] Estado anterior registrado (não existe caminho de exclusão)
  - [ ] PR mergeada, deploy `READY` (id) e edge publicada (run)
  - [ ] Excluir a conta de teste → 0 linhas com aquele id fora das exceções; 1 linha de auditoria com autor (consultas anexadas)
  - [ ] Usuário sem permissão chamando a função para outra conta → 403 (resposta anexada)
  - [ ] Inventário atualizado: AT-16-A5, AT-16-C6 → resolvido (E126 a E131)
- **Evidência a anexar:** link da PR, runs e consultas.
- **Rollback:** despublicar a edge e reverter a PR; conta excluída só volta pelo backup.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E132 — Regerar os tipos do banco
- **Rastreio:** AT-18-A2 · AT-18-C2
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E126, E127, E128
- **Objetivo de negócio:** o código volta a ser conferido contra o banco que existe.
- **Tipo:** código-front · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 18: `src/integrations/supabase/types.ts` desatualizado (falta `push_subscriptions`, `push_vapid_public_key`, `get_quiz_options_publicas`), e por isso o código contorna com `as never`. Ação: `supabase gen types typescript`; "o Lovable regrava esse arquivo".
- **Escopo — fazer:** 1) gerar os tipos a partir da homologação (igual à produção depois de E090); 2) corrigir os erros de compilação que aparecerem; 3) passo no CI que falha se o arquivo estiver diferente do gerado a partir do banco recriado.
- **Escopo — NÃO fazer:** editar o arquivo à mão; tirar os `as never` (E133).
- **Arquivos/objetos esperados:** `src/integrations/supabase/types.ts`; workflow do job de banco
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para o passo novo no CI
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] `rg -n "push_subscriptions" src/integrations/supabase/types.ts` → encontra a tabela
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros
  - [ ] CI: tipos diferentes do gerado → falha (PR de prova, link, fechada sem merge)
  - [ ] PR mergeada e deploy `READY` (id); em produção o login e uma aula abrem (capturas)
- **Evidência a anexar:** links das PRs e id do deploy.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E133 — Tirar os contornos de tipo nas gravações
- **Rastreio:** AT-18-A2 · AT-18-C2
- **Onda / ordem:** Onda 7 · depois de E132 · paralelizável com E126, E128, E141
- **Objetivo de negócio:** mudar uma coluna do banco volta a acusar erro antes de chegar ao colaborador.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 18, achado 2: gravações com `as never` desligam a conferência do que vai ao banco (`usePlaybooks.ts:77`, `useTrainingVideos.ts:69`, `useSkillAssessments.ts:123`, `useOnboardingWorkflow.ts:133-138`, `useQuizzes.ts:74-76`, `AssessmentRunner.tsx:43`); 11 `as never` no total. Aceite: 0 `as never` em `.insert`, `.update` e `.rpc`.
- **Escopo — fazer:** remover cada `as never` e corrigir o tipo real do dado.
- **Escopo — NÃO fazer:** trocar por `as any` ou `as unknown`.
- **Arquivos/objetos esperados:** os arquivos listados acima e os que `rg "as never" src` mostrar
- **Checklist de conclusão:**
  - [ ] `rg -n "as never" src --glob '!src/test/**'` → 0 ocorrências em `.insert`, `.update` e `.rpc`
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros e `npm test` → 0 falhas
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: salvar um playbook de teste e concluir uma etapa de onboarding funcionam (capturas)
  - [ ] Inventário atualizado: AT-18-A2, AT-18-C2 → resolvido (E132, E133)
- **Evidência a anexar:** link da PR, id do deploy, saída do `rg`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E134 — Modo estrito de tipos em `lib/` e `hooks/`
- **Rastreio:** AT-18-A1 · AT-18-C3
- **Onda / ordem:** Onda 7 · depois de E133 · paralelizável com E126, E128, E141
- **Objetivo de negócio:** erro de "valor vazio" em regra de negócio passa a ser pego na compilação.
- **Tipo:** código-front · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 18, achado 1: `strict: false`, `strictNullChecks: false`, `noImplicitAny: false`. Ação: `tsconfig.strict.json` com `lib/` e `hooks/` primeiro, lista que só cresce, conferido no CI.
- **Escopo — fazer:** 1) criar `tsconfig.strict.json` cobrindo `src/lib` e `src/hooks`; 2) corrigir os erros; 3) chamar a compilação estrita no passo de typecheck do CI.
- **Escopo — NÃO fazer:** silenciar com `!` ou `as`; cobrir `components` e `pages` (E135).
- **Arquivos/objetos esperados:** `tsconfig.strict.json`, `.github/workflows/guardas.yml`, arquivos de `src/lib` e `src/hooks`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] `npx tsc --noEmit -p tsconfig.strict.json` → 0 erros
  - [ ] Contagem de `!` e de `as` em `src/lib` e `src/hooks` não maior que antes (números na PR)
  - [ ] CI roda a compilação estrita (log)
  - [ ] PR mergeada e deploy `READY` (id); em produção login, aula e quiz funcionam (capturas)
- **Evidência a anexar:** link da PR, id do deploy, saída do `tsc`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E135 — Modo estrito de tipos no projeto inteiro
- **Rastreio:** AT-18-A1 · AT-18-C3
- **Onda / ordem:** Onda 7 · depois de E134 · paralelizável com E145, E148
- **Objetivo de negócio:** o trabalho de tipagem que já existe passa a proteger todas as telas.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** aceite da ação: "`strict: true` no projeto inteiro ao fim".
- **Escopo — fazer:** 1) ampliar a lista estrita para `components` e `pages`, por pastas, em PRs separadas se preciso; 2) ao fim, ligar `strict: true` em `tsconfig.app.json` e apagar `tsconfig.strict.json`.
- **Escopo — NÃO fazer:** silenciar com `!`, `as` ou `@ts-ignore`.
- **Arquivos/objetos esperados:** `tsconfig.app.json`, `tsconfig.strict.json`, arquivos de `src/components` e `src/pages`
- **Checklist de conclusão:**
  - [ ] `rg -n '"strict": true' tsconfig.app.json` → 1 ocorrência
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros e `npm test` → 0 falhas
  - [ ] PRs mergeadas e deploy `READY` no último commit (id)
  - [ ] Em produção: as telas principais abrem (capturas)
  - [ ] Inventário atualizado: AT-18-A1, AT-18-C3 → resolvido (E050, E134, E135)
- **Evidência a anexar:** links das PRs, id do deploy, saída do `tsc`.
- **Rollback:** reverter a última PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E136 — Conferir em execução o formato das respostas do banco
- **Rastreio:** AT-18-C4 · AT-18-E7
- **Onda / ordem:** Onda 7 · depois de E133 · paralelizável com E134, E141, E145
- **Objetivo de negócio:** mudança de formato numa função do banco vira erro claro, e não número errado na tela.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 18: "respostas de RPC em JSON são aceitas por conversão, sem conferir em execução (`useQuizzes.ts:97,187`)". Ação: esquema Zod para as 15 RPCs mais usadas.
- **Escopo — fazer:** 1) listar as 15 RPCs mais chamadas (contagem por `rg`); 2) esquema para cada resposta em `src/lib/schemas.ts` ou arquivo ao lado; 3) erro registrado em `app_events` quando o formato não bater; 4) testes.
- **Escopo — NÃO fazer:** mudar as funções do banco; adicionar dependência nova (Zod já está no projeto).
- **Arquivos/objetos esperados:** esquemas em `src/lib/`, hooks que chamam as 15 RPCs
- **Checklist de conclusão:**
  - [ ] Lista das 15 RPCs na PR, cada uma com esquema e teste
  - [ ] Teste: resposta com campo faltando gera erro claro (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id); em produção o quiz funciona de ponta a ponta (captura)
  - [ ] Inventário atualizado: AT-18-C4, AT-18-E7 → resolvido (E136)
- **Evidência a anexar:** link da PR, id do deploy, saída dos testes.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
