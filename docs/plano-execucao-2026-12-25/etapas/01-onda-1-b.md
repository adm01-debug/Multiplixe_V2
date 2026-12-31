# Onda 1 (parte B) — E016 a E024

> Chave mestra, recuperação de senha e a primeira tela de fachada. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E016 — Analisar o período em que o ambiente esteve exposto
- **Rastreio:** AT-16-A1 · AT-16-C1 · AT-F0-03
- **Onda / ordem:** Onda 1 · depois de E002 · paralelizável com E006, E010, E020
- **Objetivo de negócio:** saber se alguém usou a brecha antes de dar o caso por encerrado.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (precisa de acesso ao painel)
- **Contexto mínimo (fonte):** auditoria, dimensão 16, achado 1: a função `migrate-helper` ficou na `main` pública de 02/08 a 26/11/2026 (commits `8606cea`, `a124f9f`, `580966a`, `247911b`) e segue no histórico; `mcp_exec` aceitava SQL de qualquer logado até 25/11 (`supabase/migrations/20261125183000`); o cadastro só passou a exigir o domínio no banco em 26/11. "Não há registro de análise do que foi acessado."
- **Escopo — fazer:** 1) consultar os logs disponíveis de Auth, API e edges do período (registrar até onde a retenção alcança); 2) contar contas criadas fora do domínio corporativo; 3) registrar a conclusão com data.
- **Escopo — NÃO fazer:** trocar chave (E018); apagar conta ou dado; publicar no repositório dado pessoal ou detalhe de acesso.
- **Arquivos/objetos esperados:** logs do projeto de produção; `auth.users` (somente leitura)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a leitura
  - [ ] Período coberto pelos logs registrado (data mais antiga disponível)
  - [ ] Contagem de contas fora do domínio registrada (só o número)
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir para E017; indício de uso → avisar o dono antes)
- **Evidência a anexar:** consultas usadas e números, sem dado pessoal.
- **Rollback:** não se aplica (somente leitura).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E017 — Preparar a troca da chave mestra e das chaves do período exposto
- **Rastreio:** AT-16-A1 · AT-16-C1 · AT-DON-2 · OBS-RD-02
- **Onda / ordem:** Onda 1 · depois de E005, E016 · paralelizável com E020, E024
- **Objetivo de negócio:** trocar a chave sem derrubar site, funções e rotinas.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D02
- **Contexto mínimo (fonte):** ação "Trocar a `service_role` e as chaves do período exposto" (dimensão 16): migrar para as chaves novas, desativar as antigas, trocar a senha do Postgres; trocar a chave anônima exige novo deploy do site. `docs/agentes/regras-dominio.md` registra a troca como "Pendente do dono". A auditoria conta 8 edges com service role e segredo de cron no Vault.
- **Escopo — fazer:** 1) mapear onde cada chave é usada (edges, variáveis da Vercel, `.env`, rotinas do banco, conectores de agentes), só por nome; 2) escrever a ordem de troca e a ordem de volta em `docs/runbooks/girar-chaves.md`; 3) obter a janela (D02).
- **Escopo — NÃO fazer:** trocar qualquer chave; escrever valor de chave em qualquer lugar.
- **Arquivos/objetos esperados:** `docs/runbooks/girar-chaves.md`
- **Checklist de conclusão:**
  - [ ] `docs/runbooks/girar-chaves.md` mergeado, com mapa de uso (nomes) e ordem de troca e de volta
  - [ ] `rg -n "eyJ|sb_secret_" docs/runbooks` → 0 ocorrências
  - [ ] Estado anterior registrado no runbook: nomes das chaves em uso hoje e onde cada uma está, sem valores
  - [ ] Aprovação humana registrada (quem/quando) para a janela de troca
- **Evidência a anexar:** link da PR e registro da janela.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E018 — Trocar a chave mestra e provar que a antiga morreu
- **Rastreio:** AT-16-A1 · AT-16-C1 · AT-DON-2 · AT-F0-03 · OBS-RD-02
- **Onda / ordem:** Onda 1 · depois de E009, E017 · paralelizável com —
- **Objetivo de negócio:** quem tiver a chave antiga deixa de ler e apagar tudo.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D02
- **Contexto mínimo (fonte):** critério de aceite da auditoria: a chave antiga devolve 401 na API; site, 13 edges e rotinas funcionando; data da troca registrada.
- **Escopo — fazer:** 1) seguir `docs/runbooks/girar-chaves.md` na janela aprovada; 2) atualizar secrets das edges, variáveis da Vercel e `.env` (chave pública nova) e publicar o site; 3) desativar as chaves antigas e trocar a senha do Postgres; 4) registrar a data em `docs/agentes/regras-dominio.md`.
- **Escopo — NÃO fazer:** remover `mcp_exec` (E178); apagar variáveis sem uso (E019).
- **Arquivos/objetos esperados:** chaves do projeto de produção; secrets das edges; `.env`; `docs/agentes/regras-dominio.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (quais chaves estavam ativas, sem valores)
  - [ ] Requisição à API com a chave antiga → HTTP 401 (resposta anexada, sem a chave)
  - [ ] Deploy `READY` com a chave pública nova (id) e login funcionando em produção
  - [ ] As 13 edges respondem (tabela nome → status) e a próxima execução de cada rotina devolve 2xx
  - [ ] Data da troca registrada em `docs/agentes/regras-dominio.md` (PR mergeada)
  - [ ] Inventário atualizado: AT-16-A1, OBS-RD-02 → resolvido (E016 a E018)
- **Evidência a anexar:** respostas dos testes, id do deploy, link da PR.
- **Rollback:** reativar as chaves antigas enquanto a janela permitir; depois de desativadas não há volta (registrar o momento).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E019 — Apagar da Vercel as variáveis de servidor que o build não lê
- **Rastreio:** AT-08-E1 · AT-08-C5 · AT-16-C1
- **Onda / ordem:** Onda 1 · depois de E005, E018 · paralelizável com E024, E028
- **Objetivo de negócio:** menos lugares onde uma credencial de banco fica guardada sem necessidade.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 8: "17+ variáveis de servidor na Vercel que o build não lê, duas recriadas em 13/12"; o build usa o `.env` versionado (`docs/agentes/lovable-vercel.md:52-55`). Aceite: projeto da Vercel só com `VITE_*`.
- **Escopo — fazer:** 1) partir da lista de nomes de E005; 2) confirmar por `rg` que o código do site não lê cada uma; 3) apagar as que não são `VITE_*`; 4) publicar de novo e conferir.
- **Escopo — NÃO fazer:** criar as `VITE_*` por ambiente (E082).
- **Arquivos/objetos esperados:** variáveis do projeto `multiplixe-v2` na Vercel
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (lista de nomes apagados)
  - [ ] Lista de variáveis da Vercel só com nomes `VITE_*` (ou vazia)
  - [ ] Deploy `READY` depois da limpeza (id) e `/auth` abrindo em produção
  - [ ] Inventário atualizado: AT-08-E1 → resolvido (E019)
- **Evidência a anexar:** lista antes e depois (nomes), id do deploy.
- **Rollback:** recriar as variáveis pelos nomes registrados (valores com o dono).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E020 — Recuperação de senha: só dizer "enviado" quando o e-mail saiu
- **Rastreio:** AT-02-A1 · AT-02-C1
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E006, E010, E016
- **Objetivo de negócio:** o admin deixa de acreditar que resolveu quando o colaborador continua sem acesso.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `supabase/functions/approve-password-reset/index.ts:116-120` pula o envio sem erro quando falta `RESEND_API_KEY`, usa o remetente de teste `onboarding@resend.dev` e ignora o `{ error }` do envio; a resposta é sempre "email enviado" (:177). Reconferido em `b92a7a9`.
- **Escopo — fazer:** 1) sem chave ou sem link, devolver erro e manter o pedido `pending`; 2) ler o retorno do envio e falhar se houver `error`; 3) ler o remetente de `MAIL_FROM`; 4) marcar `approved` só depois do envio.
- **Escopo — NÃO fazer:** cadastrar chave (E021); mexer nas outras edges (E022).
- **Arquivos/objetos esperados:** `supabase/functions/approve-password-reset/index.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "resend.dev" supabase/functions/approve-password-reset` → 0 ocorrências
  - [ ] Teste da função com a chave ausente: resposta de erro e pedido continua `pending` (saída anexada)
  - [ ] PR mergeada na `main` (link)
  - [ ] Edge publicada em produção (versão e commit registrados)
  - [ ] Inventário atualizado: AT-02-C1 → parcial, falta E021 e E023
- **Evidência a anexar:** link da PR, versão publicada, saída do teste.
- **Rollback:** publicar a versão anterior da edge e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E021 — Cadastrar o domínio e a chave de envio de e-mail
- **Rastreio:** AT-02-C1 · AT-DON-6 · ADMIN-006 · AT-NA-5
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E020, E022
- **Objetivo de negócio:** recuperação de senha, aviso de dispositivo novo e relatório semanal passam a chegar.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D07
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md:1854` registra `RESEND_API_KEY` como pendência real (em 26/11 só existiam as chaves `SUPABASE_*`); o remetente de teste só entrega para o dono da conta de envio. A auditoria pede domínio verificado, `RESEND_API_KEY` e `MAIL_FROM`.
- **Escopo — fazer:** 1) verificar o domínio da empresa no provedor de e-mail (registros DNS); 2) cadastrar `RESEND_API_KEY` e `MAIL_FROM` nos secrets das edges.
- **Escopo — NÃO fazer:** colocar a chave em código, PR ou conversa; configurar o e-mail do serviço de login (E065).
- **Arquivos/objetos esperados:** secrets das edges (`RESEND_API_KEY`, `MAIL_FROM`); DNS do domínio
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com o custo do provedor aceito
  - [ ] Estado anterior registrado: nomes dos secrets das edges e remetente em uso antes da mudança
  - [ ] Domínio com estado "verificado" no provedor (captura)
  - [ ] Lista de secrets das edges contém `RESEND_API_KEY` e `MAIL_FROM` (nomes)
  - [ ] Inventário atualizado: AT-NA-5 → resolvido (E005, E021)
- **Evidência a anexar:** captura do domínio verificado e lista de nomes de secrets.
- **Rollback:** remover os dois secrets.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E022 — Tirar o remetente de teste das outras duas funções de e-mail
- **Rastreio:** AT-02-A1 · AT-02-C1
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E020, E021
- **Objetivo de negócio:** aviso de dispositivo novo e relatório semanal deixam de ser entregues só ao dono da conta de envio.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** o mesmo domínio de teste está em `supabase/functions/detect-new-device/index.ts:98` e `supabase/functions/weekly-admin-digest/index.ts:260` (reconferido em `b92a7a9`).
- **Escopo — fazer:** 1) ler o remetente de `MAIL_FROM` nas duas funções; 2) falhar com erro claro se `MAIL_FROM` não existir.
- **Escopo — NÃO fazer:** mudar o conteúdo dos e-mails; adicionar log estruturado (E145).
- **Arquivos/objetos esperados:** `supabase/functions/detect-new-device/index.ts`, `supabase/functions/weekly-admin-digest/index.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "resend.dev" supabase/functions` → 0 ocorrências
  - [ ] `deno test --allow-env supabase/functions/weekly-admin-digest` → passa
  - [ ] PR mergeada na `main` (link)
  - [ ] As duas edges publicadas em produção (versões registradas)
- **Evidência a anexar:** link da PR, versões publicadas, saída dos comandos.
- **Rollback:** publicar as versões anteriores e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E023 — Provar a entrega: recuperação de senha e relatório semanal
- **Rastreio:** AT-02-A1 · AT-02-C1 · ADMIN-006 · AT-NA-5 · AT-10-E1
- **Onda / ordem:** Onda 1 · depois de E009, E020, E021, E022 · paralelizável com —
- **Objetivo de negócio:** quem esquece a senha volta a entrar; o admin recebe o relatório de segunda-feira.
- **Tipo:** verificação · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** aceite da auditoria: o link chega numa caixa do domínio que não seja a do dono da conta de envio e a senha é trocada. O relatório semanal respondia erro de chave ausente em 26/11 enquanto o inventário mostrava 0% de falha.
- **Escopo — fazer:** 1) pedir e aprovar uma recuperação de senha para uma conta de teste do domínio; 2) trocar a senha pelo link recebido; 3) chamar `weekly-admin-digest` sem `dryRun` e conferir a entrega.
- **Escopo — NÃO fazer:** usar conta real de colaborador; alterar as funções.
- **Arquivos/objetos esperados:** edges `approve-password-reset` e `weekly-admin-digest` em produção
- **Checklist de conclusão:**
  - [ ] Mensagem de recuperação com estado "entregue" no provedor (id da mensagem)
  - [ ] Senha da conta de teste trocada pelo link e login feito com a nova senha
  - [ ] `weekly-admin-digest` → HTTP 200 e mensagem "entregue" no provedor (id)
  - [ ] Resultado registrado no plano + decisão de fluxo (falhou → reabrir E020 ou E021)
  - [ ] Inventário atualizado: AT-02-A1, AT-02-C1, ADMIN-006 → resolvido (E020 a E023)
- **Evidência a anexar:** ids das mensagens e resposta da função.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E024 — Tirar "Passkey" da tela de segurança
- **Rastreio:** AT-02-A6 · AT-02-C5 · AT-BK-1
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E017, E019, E028
- **Objetivo de negócio:** a tela deixa de anunciar "login sem senha usando biometria", que não existe.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D11
- **Contexto mínimo (fonte):** dimensão 2: o desafio da passkey é gerado no navegador, sem verificação no servidor, e `authenticateWithPasskey` (`src/hooks/usePasskeys.ts:211`) não tem chamador. `src/pages/SecurityDashboard.tsx:14` importa `PasskeyManager`. A auditoria recomenda remover (esforço pequeno) e deixa "passkeys de verdade" no backlog.
- **Escopo — fazer:** 1) retirar a seção de passkey de `src/pages/SecurityDashboard.tsx`; 2) apagar `src/components/security/PasskeyManager.tsx` e `src/hooks/usePasskeys.ts` e os testes que só cobrem os dois.
- **Escopo — NÃO fazer:** apagar a tabela `webauthn_credentials` (E187); mexer em "sessões ativas" (E025).
- **Arquivos/objetos esperados:** `src/pages/SecurityDashboard.tsx`, `src/components/security/PasskeyManager.tsx`, `src/hooks/usePasskeys.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n "PasskeyManager|usePasskeys" src` → 0 ocorrências
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → nenhum erro novo
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: `/seguranca` não mostra a palavra "Passkey" (captura)
  - [ ] Inventário atualizado: AT-02-A6 → parcial (falta E025)
- **Evidência a anexar:** link da PR, id do deploy, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
