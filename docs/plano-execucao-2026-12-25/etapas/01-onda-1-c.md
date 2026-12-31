# Onda 1 (parte C) — E025 a E033

> Demais telas de fachada, promessa pública falsa e guias que mentem. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E025 — Trocar "sessões ativas" de fachada por "Sair dos outros dispositivos"
- **Rastreio:** AT-02-A6 · AT-02-C5
- **Onda / ordem:** Onda 1 · depois de E024 · paralelizável com E028, E029
- **Objetivo de negócio:** o botão de encerrar sessão passa a encerrar de verdade.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `user_sessions` nunca é gravada (só leitura e exclusão em `src/hooks/useUserSessions.ts:32,59,76`; 0 linhas em 28/11) e `src/pages/SecurityDashboard.tsx:40-53` mostra "Sessão encerrada com sucesso" depois de apagar uma linha dessa tabela. A auditoria pede `supabase.auth.signOut({ scope: 'others' })`.
- **Escopo — fazer:** 1) retirar a lista de sessões; 2) oferecer um botão "Sair dos outros dispositivos" que chama `signOut({ scope: 'others' })`; 3) apagar `src/hooks/useUserSessions.ts`.
- **Escopo — NÃO fazer:** apagar a tabela `user_sessions` (E187); derrubar sessão de usuário desativado (E123).
- **Arquivos/objetos esperados:** `src/pages/SecurityDashboard.tsx`, `src/hooks/useUserSessions.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "useUserSessions|user_sessions" src --glob '!src/integrations/**'` → 0 ocorrências
  - [ ] Teste do botão confirma a chamada com `scope: 'others'` (`npx vitest run` do arquivo → passa)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: com dois navegadores logados, o botão faz o outro perder a sessão na renovação seguinte (evidência)
  - [ ] Inventário atualizado: AT-02-A6, AT-02-C5 → resolvido (E024, E025)
- **Evidência a anexar:** link da PR, id do deploy, registro do teste com dois navegadores.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E026 — Retirar as telas de bloqueio de IP, país e limites que não bloqueiam
- **Rastreio:** AT-16-A4 · AT-16-C5 · SEC-001
- **Onda / ordem:** Onda 1 · depois de E025 · paralelizável com E028, E029
- **Objetivo de negócio:** num incidente o admin não "bloqueia" o atacante numa tela que não faz nada.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D12
- **Contexto mínimo (fonte):** dimensão 16, achado 4: as telas gravam tabelas que ninguém consulta (`src/hooks/useRateLimitLogs.ts:111`, `GeoBlockingManager.tsx:60`); `check_rate_limit` não tem chamador. O plano de pendentes marca SEC-001 como implementado ("tabelas + RateLimitDashboard"). A auditoria recomenda retirar as telas e usar o firewall da Vercel e os limites nativos do serviço de login.
- **Escopo — fazer:** 1) remover a rota `/admin/security` (`src/App.tsx:55`, `src/lib/routePrefetch.ts:14`) e `src/pages/RateLimitDashboard.tsx`; 2) remover `GeoBlockingManager` e `IPWhitelistManager` de `src/pages/SecurityDashboard.tsx:15-16` e apagar os dois componentes e `useRateLimitLogs.ts`; 3) documentar em `docs/agentes/regras-dominio.md` quais limites existem de fato; 4) rodar `npm run inventario`.
- **Escopo — NÃO fazer:** apagar tabelas ou funções do banco (E187, E179); mexer no bloqueio de login (E012).
- **Arquivos/objetos esperados:** `src/pages/RateLimitDashboard.tsx`, `src/components/admin/GeoBlockingManager.tsx`, `src/components/admin/IPWhitelistManager.tsx`, `src/hooks/useRateLimitLogs.ts`, `src/App.tsx`, `src/lib/routePrefetch.ts`, `docs/agentes/regras-dominio.md`, `inventario/`
- **Checklist de conclusão:**
  - [ ] `rg -n "GeoBlockingManager|IPWhitelistManager|RateLimitDashboard|useRateLimitLogs" src` → 0 ocorrências
  - [ ] `npm run inventario:check` → passa e `/admin/security` não está em `inventario/estado/rotas.json`
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: `/admin/security` cai na página de não encontrado
  - [ ] Inventário atualizado: AT-16-A4, AT-16-C5 → resolvido (E026); SEC-001 → status corrigido em E191
- **Evidência a anexar:** link da PR, id do deploy, saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E027 — Ocultar a tela de Permissões, que não controla nada
- **Rastreio:** AT-03-C8 · AT-01-A4 · AT-BK-2
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E024, E028, E029
- **Objetivo de negócio:** o admin não edita uma matriz de permissões que não muda o que ninguém pode fazer.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D13
- **Contexto mínimo (fonte):** dimensão 3: nenhuma policy usa `has_permission` e nenhum código a chama; `PermissionsManager.tsx:126-132` edita uma matriz sem efeito (e grava em vários comandos sem transação, `:116-137`); o papel "gestor" equivale a aluno. A auditoria recomenda ocultar a tela até haver policy que use a permissão. `src/pages/Admin.tsx:24` carrega o componente.
- **Escopo — fazer:** 1) retirar a aba de permissões de `src/pages/Admin.tsx`; 2) apagar `src/components/admin/PermissionsManager.tsx` e o teste que só o cobre.
- **Escopo — NÃO fazer:** apagar `permissions`, `role_permissions` ou `has_permission` no banco (E187, E179).
- **Arquivos/objetos esperados:** `src/pages/Admin.tsx`, `src/components/admin/PermissionsManager.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n "PermissionsManager" src` → 0 ocorrências
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: `/admin` não mostra a aba de permissões (captura)
  - [ ] Inventário atualizado: AT-03-C8 → resolvido (E027)
- **Evidência a anexar:** link da PR, id do deploy, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E028 — Tirar da página inicial a promessa de "QR Code" no certificado
- **Rastreio:** FUNC-005
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E024, E027, E029
- **Objetivo de negócio:** a vitrine pública não promete o que o certificado não tem.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D15
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md:499` registra que o QR de verificação "ficou fora" do FUNC-005 (exigiria dependência nova); o certificado traz código e endereço de verificação. `src/components/landing/FeaturesSection.tsx:89-90` anuncia "Certificados digitais com QR Code de verificação" e "QR Code verificável" (reconferido em `b92a7a9`).
- **Escopo — fazer:** trocar os dois textos por "código de verificação" e "Código verificável".
- **Escopo — NÃO fazer:** implementar QR Code (só com D15 aprovada no sentido contrário); mexer no certificado.
- **Arquivos/objetos esperados:** `src/components/landing/FeaturesSection.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -ni "qr code" src/components/landing` → 0 ocorrências
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: a página inicial não contém "QR Code" (`curl` do bloco de código servido ou captura)
  - [ ] Inventário atualizado: FUNC-005 → promessa corrigida (E028); QR Code fica em D15
- **Evidência a anexar:** link da PR, id do deploy, saída do `rg`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E029 — Guias: o repositório é público e os workflows existem
- **Rastreio:** AT-07-A1 · AT-07-C1
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E024, E027, E028
- **Objetivo de negócio:** nenhum agente publica algo interno por acreditar que o repositório é privado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma (se D03 tornar o repositório privado, E188 atualiza de novo)
- **Contexto mínimo (fonte):** dimensão 7: `AGENTS.md:65`, `docs/agentes/github-ci.md:9` e `.hermes.md:8` dizem "privado"; o repositório é público. `AGENTS.md:105` e `docs/agentes/github-ci.md:46-47` dizem que não há workflow; existem `guardas.yml` e `inventario-estado-semanal.yml`.
- **Escopo — fazer:** 1) trocar "privado" por "PÚBLICO: nunca commite nada interno" nos três arquivos; 2) corrigir as frases de "zero workflow"; 3) rodar `node scripts/ci/check-claude-md-integrity.mjs`.
- **Escopo — NÃO fazer:** reescrever seções inteiras; corrigir contagens (E031) ou a regra de banco (E030).
- **Arquivos/objetos esperados:** `AGENTS.md`, `.hermes.md`, `docs/agentes/github-ci.md`
- **Checklist de conclusão:**
  - [ ] `rg -n "privado" AGENTS.md .hermes.md docs/agentes/github-ci.md` → nenhuma linha afirma que o repositório é privado
  - [ ] `rg -n "zero workflow" AGENTS.md docs/agentes` → 0 ocorrências
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-A1 → resolvido (E029)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E030 — Guias: uma só regra para mexer no banco de produção
- **Rastreio:** AT-07-A2 · AT-07-C1 · AT-DON-4
- **Onda / ordem:** Onda 1 · depois de E003, E029 · paralelizável com E028
- **Objetivo de negócio:** todo agente segue a mesma regra antes de tocar o banco.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** `docs/agentes/banco.md:11` × `docs/agentes/banco.md:34-41` × `AGENTS.md:91` (três regras diferentes). A auditoria sugere: leitura pela Management API liberada; DDL só com autorização explícita do dono.
- **Escopo — fazer:** 1) escrever a regra escolhida em D04 nos dois arquivos, com as mesmas palavras; 2) retirar as passagens que a contradizem; 3) rodar `node scripts/ci/check-claude-md-integrity.mjs`.
- **Escopo — NÃO fazer:** descrever o fluxo por workflow antes de ele existir (E194 atualiza depois de E090).
- **Arquivos/objetos esperados:** `AGENTS.md`, `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a regra escolhida
  - [ ] As passagens de `AGENTS.md` e `docs/agentes/banco.md` sobre DDL dizem a mesma regra (linhas citadas na PR)
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-A2 → resolvido (E003, E030)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E031 — Guias: trocar contagens e fatos falsos por referência ao inventário
- **Rastreio:** AT-07-C1
- **Onda / ordem:** Onda 1 · depois de E030 · paralelizável com E028, E032
- **Objetivo de negócio:** agentes param de errar por copiar números vencidos dos guias.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** tabela "afirmação → medido" da dimensão 7: migrations 49/73 (são 102) em `AGENTS.md:96`, `docs/agentes/banco.md:46`, `docs/agentes/mapa-repo.md:33`; 61 tabelas e 32 funções em `AGENTS.md:97`, `banco.md:58`; 12 edges em `lovable-vercel.md:62`, `mapa-repo.md:32`; `verify_jwt` de `detect-new-device` em `lovable-vercel.md:67`; contagens em `mapa-repo.md:25-31`; "104 dos 110 commits" em `AGENTS.md:69`; `inventario/README.md:20`; acusação vencida em `lovable-vercel.md:78`; comentário de `scripts/ci/edge-funcoes-proibidas.unit.mjs:6-7`.
- **Escopo — fazer:** 1) substituir cada número por "ver `inventario/ia/INDEX.md`"; 2) corrigir os fatos (13 edges, `verify_jwt` verdadeiro, `banco.json` versionado); 3) trocar o comentário do teste por "não verificado antes de 26/11"; 4) rodar o verificador de integridade e `npm run guards`.
- **Escopo — NÃO fazer:** reescrever o README (E032); criar o guard de números (E185).
- **Arquivos/objetos esperados:** `docs/agentes/mapa-repo.md`, `docs/agentes/lovable-vercel.md`, `inventario/README.md`, `scripts/ci/edge-funcoes-proibidas.unit.mjs`, e as linhas de contagem de `AGENTS.md` e `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] `rg -n "49 arquivos|61 tabelas|32 funções|12 edges|104 dos 110" AGENTS.md docs/agentes` → 0 ocorrências
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0 e `npm run guards` → 0 falhas
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-C1 → resolvido (E029 a E031)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E032 — Reescrever o README com o que existe
- **Rastreio:** AT-07-A3 · AT-07-C2 · PM-R23
- **Onda / ordem:** Onda 1 · depois de E026 · paralelizável com E028, E031
- **Objetivo de negócio:** a porta de entrada do projeto deixa de levar a rotas e comandos que não existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 7: `README.md:16` cita Zustand (não existe), `:41` `npm test` (script não existe), `:60-70` rotas inexistentes, `:92` arquivos de até 400 linhas (8 acima), `:10` porta 5173 (é 8080 em `vite.config.ts:10`), "320+ testes". `docs/agentes/mapa-repo.md:58-73` lista esses erros e termina com "corrigir é tarefa própria". O roteiro "23/23" de `PLANO_MELHORIAS.md` dá "README atualizado" como entregue.
- **Escopo — fazer:** 1) reescrever as seções de stack, comandos e rotas a partir de `package.json` e `inventario/estado/rotas.json`; 2) apagar a seção "Onde o README está errado" de `docs/agentes/mapa-repo.md`.
- **Escopo — NÃO fazer:** prometer `npm test` antes de E052; incluir nota ou número de testes.
- **Arquivos/objetos esperados:** `README.md`, `docs/agentes/mapa-repo.md` (só a seção :58-73)
- **Checklist de conclusão:**
  - [ ] `rg -n "Zustand|320\+|5173|esqueci-senha|redefinir-senha" README.md` → 0 ocorrências
  - [ ] Toda rota citada no README existe em `inventario/estado/rotas.json` (script de conferência e saída anexados)
  - [ ] `rg -n "Onde o .README.md. está errado" docs/agentes/mapa-repo.md` → 0 ocorrências
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-A3, AT-07-C2 → resolvido (E032)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E033 — Verificação da Onda 1
- **Rastreio:** AT-F0-01 · AT-13-A1 · AT-R1 · AT-R2 · AT-R3 · AT-16-A1 · AT-02-A1
- **Onda / ordem:** Onda 1 · depois de E009, E011, E013, E015, E018, E019, E023, E025, E026, E027, E028, E031, E032 · paralelizável com —
- **Objetivo de negócio:** prova de que o sistema está no ar, com a aula abrindo, as falhas sem login fechadas e sem tela de fachada.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** objetivo da Onda 1 deste plano; itens 1, 3, 6 e 9 do "Top 10" da auditoria.
- **Escopo — fazer:** repetir em produção, num único roteiro, as provas de E009, E011, E013, E015, E018 e E023 e conferir as telas de E024 a E028.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** `https://multiplixe-v2.vercel.app`; edges e banco de produção (leitura)
- **Checklist de conclusão:**
  - [ ] Commit publicado = `git rev-parse origin/main` e uma aula abre (captura)
  - [ ] R1: chamada sem usuário → 401; R2 e R3: os testes de aceite continuam passando
  - [ ] Chave antiga → 401; recuperação de senha entregue (id)
  - [ ] `/seguranca` e `/admin` sem Passkey, sessões falsas, bloqueio de IP/país e permissões
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 1 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
