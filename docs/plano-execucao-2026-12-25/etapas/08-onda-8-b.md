# Onda 8 (parte B) — E181 a E190

> Limpeza: avatares, push, webhook, cache, guardas de documentação, notas de versão e sobras das telas retiradas. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E181 — Fotos de perfil: sem listagem anônima e sem endereço externo
- **Rastreio:** AT-16-A9 · AT-16-C8
- **Onda / ordem:** Onda 8 · depois de E152 · paralelizável com E173, E176, E182
- **Objetivo de negócio:** quem não tem conta deixa de conseguir listar os colaboradores pelas fotos, e uma foto não vira rastreador.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 16, achado 9: a policy `avatars_read` permite a anônimo listar a pasta (`supabase/migrations/20261125234500:8`), e `avatar_url` aceita endereço externo. Ação: remover a policy de listagem anônima (o bucket público já entrega a imagem por endereço) e aceitar em `avatar_url` só endereço do próprio bucket. Aceite: listagem anônima da pasta volta vazia; as imagens seguem abrindo.
- **Escopo — fazer:** 1) contar perfis com `avatar_url` externo; 2) migration: retirar a listagem anônima e restringir `avatar_url` (como `NOT VALID` se houver linha antiga); 3) inversa; 4) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** apagar fotos; trocar `avatar_url` de quem já tem endereço externo sem aprovação.
- **Arquivos/objetos esperados:** nova migration (policies de `storage.objects` do bucket de avatares; restrição em `profiles.avatar_url`)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (policies do bucket; número de perfis com endereço externo)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Listagem anônima da pasta → vazia; foto de um perfil de teste abre no ranking (saída e captura)
  - [ ] Gravar `avatar_url` externo → recusado (saída anexada)
  - [ ] Inventário atualizado: AT-16-A9, AT-16-C8 → resolvido (E127, E180, E181)
- **Evidência a anexar:** links dos runs, saídas e captura.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E182 — Push: aceitar só destinos de provedores conhecidos
- **Rastreio:** AT-16-A8 · AT-16-C7 · INV-T-01
- **Onda / ordem:** Onda 8 · depois de E064 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** um usuário comum deixa de poder fazer o servidor chamar um endereço interno.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 16, achado 8: `push_subscriptions.endpoint` não tem restrição (`supabase/migrations/20261129170000:7`) e a função de envio faz POST nele (`supabase/functions/_shared/webPush.ts:147`). Ação: `CHECK` que aceita só os provedores de push conhecidos (a expressão está na auditoria). Aceite: endereço interno é recusado no INSERT. O inventário marca `push_subscriptions` como tabela que só aparece nas migrations (o front a usa com contorno de tipo, resolvido em E132 e E133).
- **Escopo — fazer:** 1) conferir se as inscrições existentes cabem na regra; 2) migration com a restrição; 3) inversa; 4) caso em `supabase/tests/`; 5) aplicar em homologação e produção; 6) push de teste.
- **Escopo — NÃO fazer:** apagar inscrições válidas; mudar a função de envio.
- **Arquivos/objetos esperados:** nova migration (`push_subscriptions`); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (contagem de inscrições por provedor)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] INSERT com endereço interno → recusado (saída); push de teste recebido num aparelho inscrito (captura)
  - [ ] Inventário atualizado: INV-T-01 → resolvido (E132, E182); AT-16-A8, AT-16-C7 → parcial (webhook em E183)
- **Evidência a anexar:** links dos runs, saída e captura.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E183 — Webhook de saída: sem redirecionamento e sem endereço interno
- **Rastreio:** AT-16-A8 · AT-16-C7
- **Onda / ordem:** Onda 8 · depois de E151 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** a integração com outros sistemas não pode ser desviada para dentro da rede do servidor.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16, achado 8: no webhook o destino é do admin, "mas segue redirecionamento e guarda 300 caracteres da resposta" (`supabase/functions/webhook-dispatch/index.ts:128`). Ação: `redirect: "manual"`, recusa de endereço privado e data dentro da assinatura (`webhook-dispatch/index.ts:97`). Aceite: redirecionamento conta como falha.
- **Escopo — fazer:** 1) não seguir redirecionamento; 2) recusar destino que resolva para endereço privado; 3) incluir a data no conteúdo assinado e documentar para quem recebe; 4) testes Deno; 5) publicar pelo workflow.
- **Escopo — NÃO fazer:** mudar o formato Slack (INT-001); quebrar a assinatura de endpoints já cadastrados sem avisar o dono — a mudança da assinatura entra com versão e aviso.
- **Arquivos/objetos esperados:** `supabase/functions/webhook-dispatch/index.ts`, `supabase/functions/webhook-dispatch/assinatura.ts`, `docs/` (formato da assinatura)
- **Checklist de conclusão:**
  - [ ] `deno test` da função → passa, com os casos: redirecionamento = falha; endereço privado = recusado
  - [ ] PR mergeada (link) e edge publicada (run)
  - [ ] Em produção: entrega de teste no canal do Slack continua 2xx (id da entrega)
  - [ ] Inventário atualizado: AT-16-A8, AT-16-C7 → resolvido (E079, E182, E183)
- **Evidência a anexar:** link da PR, run e id da entrega.
- **Rollback:** publicar a versão anterior e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E184 — Limitar o que o aplicativo guarda em cache no aparelho
- **Rastreio:** AT-14-C4 · AT-BK-7
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** o aplicativo deixa de encher o armazenamento do celular com tudo o que baixa.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 14: o service worker guarda toda resposta `GET` 200 num cache sem limite, inclusive imagens externas (`public/sw.js:27-49`). Ação: guardar só arquivos do próprio site e de `/assets`. Aceite: imagem externa fora do cache.
- **Escopo — fazer:** 1) restringir o cache ao próprio domínio e a `/assets`; 2) trocar o nome do cache para descartar o antigo; 3) conferir o modo offline de vídeo.
- **Escopo — NÃO fazer:** mexer no recebimento de push do service worker.
- **Arquivos/objetos esperados:** `public/sw.js`
- **Checklist de conclusão:**
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: depois de navegar, o cache do aplicativo não contém endereço de outro domínio (lista anexada)
  - [ ] Push de teste continua chegando e a aula abre sem rede quando baixada (evidências)
  - [ ] Inventário atualizado: AT-14-C4, AT-BK-7 → resolvido (E184)
- **Evidência a anexar:** link da PR, id do deploy, lista do cache.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E185 — Guarda que impede número e rota falsos na documentação
- **Rastreio:** AT-07-C3 · AT-07-C2
- **Onda / ordem:** Onda 8 · depois de E032, E083 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** os guias dos agentes não voltam a mentir sobre o tamanho do sistema.
- **Tipo:** ci · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Guard de números e rotas nos docs" (dimensão 7): novo `scripts/ci/docs-verdade.unit.mjs`; aceite: "49 migrations" em qualquer doc deixa o CI vermelho. Ação do README: "um teste em `scripts/ci/` compara as rotas do README com `rotas.json` e falha se divergir". O guard entra pelo comando `npm run guards`, já chamado pelo workflow.
- **Escopo — fazer:** 1) guard de contagens (migrations, tabelas, funções de servidor) nos documentos vivos; 2) guard de rotas do README; 3) excluir do guard a pasta `docs/historico/` e este plano.
- **Escopo — NÃO fazer:** alterar o workflow; corrigir documentos históricos.
- **Arquivos/objetos esperados:** `scripts/ci/docs-verdade.unit.mjs`
- **Checklist de conclusão:**
  - [ ] `npm run guards` → 0 falhas na `main`
  - [ ] PR de prova com "49 migrations" num guia e uma rota inexistente no README → vermelha (link) e fechada sem merge
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-C3 → resolvido (E185)
- **Evidência a anexar:** links das PRs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E186 — Notas de versão em linguagem de usuário
- **Rastreio:** AT-20-C4 · AT-07-C5 · AT-BK-5
- **Onda / ordem:** Onda 8 · depois de E160 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** o dono e os colaboradores sabem o que mudou em cada publicação.
- **Tipo:** docs · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 20: "sem versão (`0.0.0`), sem changelog para o usuário". Ação "Notas de versão": `CHANGELOG.md` gerado dos títulos de PR, com linguagem de usuário; aceite: cada deploy tem uma entrada.
- **Escopo — fazer:** 1) script que monta a entrada a partir dos títulos das PRs mescladas desde a última entrada; 2) `CHANGELOG.md` com as entradas das ondas deste plano; 3) regra em `AGENTS.md`: PR que muda comportamento acrescenta a linha.
- **Escopo — NÃO fazer:** publicar automaticamente em canal externo; incluir detalhe de falha de segurança nas notas.
- **Arquivos/objetos esperados:** `CHANGELOG.md`, script em `scripts/`, `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] `CHANGELOG.md` tem uma entrada para o deploy mais recente (commit citado)
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-20-C4, AT-07-C5, AT-BK-5 → resolvido (E140, E186)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E187 — Sobras das telas retiradas: decidir e remover do banco
- **Rastreio:** AT-16-C5 · AT-03-C8 · AT-BK-1 · AT-BK-2
- **Onda / ordem:** Onda 8 · depois de E124, E130 · paralelizável com E173, E181, E184
- **Objetivo de negócio:** o banco deixa de carregar tabelas de controles que não existem mais na tela.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D12
- **Contexto mínimo (fonte):** as telas retiradas em E024 a E027 gravavam em tabelas que ninguém consulta: `blocked_ips` e `rate_limit_logs` (0 linhas em 28/11), `geo_blocking_config`, a lista de IPs liberados, `user_sessions` (0 linhas), `webauthn_credentials`, `permissions` e `role_permissions`. O backlog da auditoria mantém "passkeys de verdade" e "permissões finas por papel" como possibilidades futuras (D11, D13): se o dono quiser mantê-las em aberto, as tabelas ficam.
- **Escopo — fazer:** 1) para cada tabela: contagem de linhas e dependências (chaves, policies, funções); 2) levar ao dono a lista com a recomendação (remover as de bloqueio de IP/país e `user_sessions`; decidir passkey e permissões conforme D11 e D13); 3) migration `drop table` só das aprovadas; 4) inversa com a estrutura; 5) aplicar em homologação e produção com o backup do dia confirmado.
- **Escopo — NÃO fazer:** remover tabela com linhas sem aprovação explícita para aquela tabela; remover `login_attempts` ou `security_alerts`.
- **Arquivos/objetos esperados:** nova migration (tabelas aprovadas); `src/integrations/supabase/types.ts` (regerado)
- **Checklist de conclusão:**
  - [ ] Decisão por tabela registrada (quem/quando): D11, D12 e D13
  - [ ] Backup do dia confirmado no bucket; contagem de linhas de cada tabela registrada (estado anterior)
  - [ ] Aprovação humana registrada (quem/quando) no environment de produção
  - [ ] Migration aplicada (run) e PR mergeada (link); `supabase test db` e `npm test` → 0 falhas
  - [ ] `rg -n "<nome de cada tabela removida>" src --glob '!src/integrations/**'` → 0 ocorrências
  - [ ] Inventário atualizado: AT-16-C5, AT-03-C8, AT-BK-1, AT-BK-2 → resolvido conforme decisão (E024 a E027, E187)
- **Evidência a anexar:** links dos runs, tabela de decisão e consultas.
- **Rollback:** aplicar a migration inversa (estrutura); dados só pelo backup.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E188 — Visibilidade do repositório: executar a decisão do dono
- **Rastreio:** AT-DON-3 · AT-07-A1
- **Onda / ordem:** Onda 8 · depois de E029, E087 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** código, planos e histórico do sistema ficam visíveis só para quem o dono escolher.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D03
- **Contexto mínimo (fonte):** decisão do dono nº 3 da auditoria: "manter o repositório público ou torná-lo privado". O repositório é público e guarda histórico com material sensível já descrito na auditoria (dimensão 16, achado 1). Tornar privado muda limites do plano do GitHub (minutos de Actions, regras da `main`) e pode afetar a integração com Lovable e Vercel (⚠ confirmar na execução).
- **Escopo — fazer:** se D03 = privado: 1) conferir o efeito em Actions, ruleset, Lovable e Vercel; 2) o dono muda a visibilidade (ou autoriza explicitamente); 3) conferir um deploy e um run de CI depois; 4) atualizar os guias (E029 dizia "público"). Se D03 = público: registrar a decisão e manter os guias.
- **Escopo — NÃO fazer:** mudar a visibilidade sem a decisão registrada; reescrever o histórico do git.
- **Arquivos/objetos esperados:** configuração do repositório; `AGENTS.md`, `.hermes.md`, `docs/agentes/github-ci.md`
- **Checklist de conclusão:**
  - [ ] Decisão D03 registrada (quem/quando)
  - [ ] Estado anterior registrado (visibilidade e ruleset antes)
  - [ ] Se privado: API do repositório mostra `private: true`; um run de CI verde e um deploy `READY` depois da mudança (links)
  - [ ] Guias coerentes com a visibilidade escolhida (`rg -n "PÚBLICO|privado" AGENTS.md` confere); PR mergeada
  - [ ] Inventário atualizado: AT-DON-3 → resolvido (E188)
- **Evidência a anexar:** resposta da API, links do run, do deploy e da PR.
- **Rollback:** voltar a visibilidade anterior (com nova decisão do dono).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E189 — Trilhas: uma consulta em vez de uma por trilha
- **Rastreio:** AT-14-E5
- **Onda / ordem:** Onda 8 · depois de E139 · paralelizável com E173, E176, E181
- **Objetivo de negócio:** a tela de trilhas não fica mais lenta a cada trilha criada.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 14, evidência: "N+1 em `LearningPathsManager.tsx:82` e `useLearningPaths.ts:78` (uma contagem por trilha)". A auditoria não dá ação própria para este ponto; o checklist marca "N+1 parcial".
- **Escopo — fazer:** 1) trazer a contagem de cursos por trilha na mesma consulta (relação embutida ou visão); 2) teste que conta as chamadas com 5 trilhas.
- **Escopo — NÃO fazer:** paginar ou redesenhar a tela; criar função no banco sem passar pelo trilho de migration.
- **Arquivos/objetos esperados:** `src/components/admin/LearningPathsManager.tsx` (caminho ⚠ confirmar na execução), `src/hooks/useLearningPaths.ts`
- **Checklist de conclusão:**
  - [ ] Teste: 5 trilhas geram 1 consulta de listagem, e não 6 (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: a tela de trilhas mostra as mesmas contagens de antes (captura antes e depois)
  - [ ] Inventário atualizado: AT-14-E5 → resolvido (E189)
- **Evidência a anexar:** link da PR, id do deploy, capturas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E190 — Verificação da Onda 8
- **Rastreio:** AT-16-A3 · AT-04-A3 · AT-04-A4 · AT-16-A8 · AT-07-C3 · AT-DON-3
- **Onda / ordem:** Onda 8 · depois de E172, E175, E177, E179, E180, E181, E182, E183, E184, E185, E186, E188, E189 · paralelizável com —
- **Objetivo de negócio:** prova de que a limpeza terminou sem quebrar nada.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** backlog e ações de prioridade baixa da auditoria (dimensões 4, 5, 8, 12, 14 e 16).
- **Escopo — fazer:** conferir, sem alterar nada: um lockfile; `npm audit` de produção limpo; 0 policies com `auth.uid()` direto; `mcp_exec` ausente; CSP sem `unsafe-inline` em `script-src`; listagem anônima de avatares vazia; guard de documentação ativo; `CHANGELOG.md` em dia; os 6 fluxos de navegador verdes.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** repositório, CI e produção (leitura)
- **Checklist de conclusão:**
  - [ ] Tabela item × comando × resultado para os 9 pontos acima (anexada)
  - [ ] Último run da `main` verde em todos os jobs (link)
  - [ ] Etapas bloqueadas por decisão (D03, D11, D12, D13, D21) listadas com o estado de cada uma
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 8 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** tabela e link do run.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
