# Onda 3 (parte B) — E060 a E069

> Inventário que avisa, push, avisos por e-mail, site fora do ar e login por Google/Microsoft. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E060 — Inventário semanal: decidir os acessos e corrigir o comentário do projeto
- **Rastreio:** AT-05-E7 · AT-05-E9
- **Onda / ordem:** Onda 3 · depois de E005 · paralelizável com E055, E058, E061
- **Objetivo de negócio:** o retrato semanal do sistema passa a virar PR em vez de morrer num arquivo temporário.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D17
- **Contexto mínimo (fonte):** dimensão 5, evidências: "o inventário semanal nunca abre PR: `PAT_CLASSICO` e `SUPABASE_ACCESS_TOKEN` não existem entre os secrets (25/12)" (`.github/workflows/inventario-estado-semanal.yml:102-122`); o comentário da linha 17 cita outro projeto, embora o script use a constante correta. O repositório é público: o retrato do banco publicado na PR fica visível a qualquer pessoa (liga com D03).
- **Escopo — fazer:** 1) corrigir o comentário da linha 17; 2) conforme D17, o dono cadastra os dois secrets (token de leitura) ou o workflow passa a declarar que roda só pelo código; 3) disparar o workflow manualmente.
- **Escopo — NÃO fazer:** cadastrar credencial de escrita no banco; imprimir token em log; incluir o detector de drift (E062).
- **Arquivos/objetos esperados:** `.github/workflows/inventario-estado-semanal.yml`; secrets de Actions (nomes)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a escolha de D17
  - [ ] Estado anterior registrado (nomes dos secrets existentes antes)
  - [ ] `rg -n "gyqtndkjvwvtkfeaxtlv" .github` → 0 ocorrências
  - [ ] Run manual do workflow: abre a PR `automation/inventario-estado` (link) ou termina com a mensagem prevista para "sem token"
  - [ ] PR do workflow mergeada (link)
  - [ ] Inventário atualizado: AT-05-E7, AT-05-E9 → resolvido (E060)
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** reverter a PR e remover os secrets criados.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E061 — Consertar o detector de diferença entre o banco e o repositório
- **Rastreio:** AT-05-A4 · AT-05-C5
- **Onda / ordem:** Onda 3 · depois de E044 · paralelizável com E055, E058, E060
- **Objetivo de negócio:** regra criada direto em produção deixa de passar despercebida.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 5, achado 4: `scripts/inventario/comparar-banco.mjs:54` lê `banco.policies`, mas `scripts/inventario/banco.sql:84` só devolve a contagem; o script isenta `mcp_exec` como "da plataforma" (`:58-59`). Reconferido em `b92a7a9`. Ação: incluir a lista de policies (tabela e nome) no `banco.sql`, falhar se a entrada não trouxer a lista e tirar `mcp_exec` da isenção.
- **Escopo — fazer:** 1) `banco.sql` devolve a lista de policies; 2) `comparar-banco.mjs` falha sem a lista e deixa de isentar `mcp_exec`; 3) teste em `scripts/ci/comparar-banco.unit.mjs` com policy extra.
- **Escopo — NÃO fazer:** chamar o script em workflow (E062); remover `mcp_exec` do banco (E178).
- **Arquivos/objetos esperados:** `scripts/inventario/banco.sql`, `scripts/inventario/comparar-banco.mjs`, `scripts/ci/comparar-banco.unit.mjs`
- **Checklist de conclusão:**
  - [ ] Teste com policy extra no banco → script sai com exit 1
  - [ ] Teste com `mcp_exec` presente → script acusa a função
  - [ ] `npm run guards` → 0 falhas
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-05-A4, AT-05-C5 → parcial (rotina em E062)
- **Evidência a anexar:** link da PR e saída dos testes.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E062 — Rodar o detector de diferença toda semana
- **Rastreio:** AT-05-A4 · AT-05-C5
- **Onda / ordem:** Onda 3 · depois de E060, E061 · paralelizável com E064, E066
- **Objetivo de negócio:** a diferença entre produção e repositório vira aviso semanal.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D17
- **Contexto mínimo (fonte):** o detector "não é chamado por nenhum workflow" (dimensão 5, achado 4); a ação lista `inventario-estado-semanal.yml` entre os arquivos. Depende de o workflow ter leitura do banco (D17).
- **Escopo — fazer:** 1) passo no workflow semanal que roda `comparar-banco.mjs` depois de gerar `banco.json`; 2) falha do passo deixa o job vermelho.
- **Escopo — NÃO fazer:** corrigir diferenças encontradas (cada uma vira registro em "Achados fora de escopo" ou etapa já existente).
- **Arquivos/objetos esperados:** `.github/workflows/inventario-estado-semanal.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] Run manual executa o passo e registra o resultado (link do run)
  - [ ] Diferenças encontradas listadas no registro de execução do plano
  - [ ] PR mergeada (link)
  - [ ] Inventário atualizado: AT-05-A4, AT-05-C5 → resolvido (E061, E062)
- **Evidência a anexar:** link da PR e do run.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E063 — Inventário desatualizado reprova a PR
- **Rastreio:** AT-05-A5
- **Onda / ordem:** Onda 3 · depois de E054 · paralelizável com E057, E060, E064
- **Objetivo de negócio:** os agentes deixam de trabalhar com um mapa do sistema que não bate com o código.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 5, achado 5: "inventário sem alarme" — os 3 testes de frescor seguem pulados por padrão (`scripts/ci/ai-context.unit.mjs:175`, `inventario-schema.unit.mjs:204`, `inventario-rotas.unit.mjs:186`), ligados só com `INVENTARIO_CHECK=1` (`guardas.yml:23`).
- **Escopo — fazer:** 1) rodar os guards do CI com `INVENTARIO_CHECK=1` (ou chamar `npm run inventario:check`); 2) PR de prova que muda uma rota sem regenerar o inventário.
- **Escopo — NÃO fazer:** mudar os geradores.
- **Arquivos/objetos esperados:** `.github/workflows/guardas.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] PR de prova com rota nova e inventário antigo → vermelha (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-05-A5 → resolvido (E063)
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E064 — Push: confirmar em produção a migration de 27/12 e a função de envio
- **Rastreio:** OBS-PROG-01 · AT-04-E2
- **Onda / ordem:** Onda 3 · depois de E004, E018 · paralelizável com E060, E062, E066
- **Objetivo de negócio:** notificação no celular funciona com a chave guardada no cofre, e não "em teoria".
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** `progress.txt:131-140` mandava deixar a PR #147 aberta porque traz `supabase/migrations/20261227170000_push_chave_publica_do_cofre.sql` (DDL em produção); a PR foi mesclada em 30/12 e a auditoria não conseguiu confirmar se a migration foi aplicada nem se `send-push` foi publicada com o código da `main`.
- **Escopo — fazer:** 1) usar o retrato de E004 para dizer se a migration está aplicada; 2) se não estiver, aplicar pelo caminho de D04; 3) comparar a versão publicada de `send-push` com a `main` e publicar se diferente; 4) enviar um push de teste para um aparelho inscrito.
- **Escopo — NÃO fazer:** restringir destinos de push (E182); mexer no service worker (E184).
- **Arquivos/objetos esperados:** objetos criados por `20261227170000`; edge `send-push` em produção
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou publicar
  - [ ] Estado anterior registrado (migration aplicada? versão publicada da edge)
  - [ ] Ledger contém `20261227170000` e `20261227163000` (consulta anexada)
  - [ ] Versão publicada de `send-push` corresponde ao commit da `main` (registro)
  - [ ] Push de teste recebido no aparelho (captura) e resposta 2xx da função
  - [ ] Inventário atualizado: OBS-PROG-01 → resolvido (E004, E064)
- **Evidência a anexar:** consulta ao ledger, versão da edge, captura.
- **Rollback:** migration inversa (⚠ confirmar na execução se a migration traz o caminho de volta) e versão anterior da edge.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E065 — Ligar o aviso por e-mail de segundo fator removido
- **Rastreio:** OBS-RD-01 · AT-DON-6
- **Onda / ordem:** Onda 3 · depois de E021, E023 · paralelizável com E062, E064, E066
- **Objetivo de negócio:** o colaborador é avisado quando a proteção extra da conta dele é retirada.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D07
- **Contexto mínimo (fonte):** `docs/agentes/regras-dominio.md:165-166`: "o e-mail de aviso de fator removido depende de SMTP próprio (hoje o projeto usa o SMTP compartilhado, `rate_limit_email_sent = 2`/h, por isso o aviso segue desligado)".
- **Escopo — fazer:** 1) configurar SMTP próprio no serviço de login com o domínio verificado em E021; 2) ligar o aviso de fator removido; 3) testar com conta de teste; 4) atualizar `regras-dominio.md`.
- **Escopo — NÃO fazer:** escrever a senha do SMTP em qualquer arquivo; mudar o fluxo de 2FA (E118 a E122).
- **Arquivos/objetos esperados:** configuração de autenticação do projeto (SMTP e notificações); `docs/agentes/regras-dominio.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (SMTP compartilhado, aviso desligado)
  - [ ] Remover o fator de uma conta de teste gera e-mail entregue (id da mensagem)
  - [ ] `regras-dominio.md` atualizado (PR mergeada)
  - [ ] Inventário atualizado: OBS-RD-01 → resolvido (E065)
- **Evidência a anexar:** id da mensagem e link da PR.
- **Rollback:** voltar ao SMTP compartilhado e desligar o aviso.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E066 — Aviso automático de site fora do ar e de publicação parada
- **Rastreio:** AT-13-A1 · AT-13-C2
- **Onda / ordem:** Onda 3 · depois de E009 · paralelizável com E062, E064, E065
- **Objetivo de negócio:** o dono fica sabendo em minutos, e não em dias, que o sistema parou.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (o destino do aviso é informado pelo dono na aprovação)
- **Contexto mínimo (fonte):** dimensão 13, achado 1: "site parado há 4 dias sem aviso automático". Ação: verificação externa da home a cada 5 minutos e do estado do último deploy a cada hora, com aviso ao dono. Aceite: pausar o projeto gera aviso em até 10 minutos.
- **Escopo — fazer:** 1) verificação externa periódica da home; 2) verificação horária do estado do último deploy; 3) aviso ao destino indicado pelo dono; 4) simular a falha apontando a verificação para um endereço inexistente.
- **Escopo — NÃO fazer:** pausar o projeto de verdade para testar; contratar serviço pago sem aprovação.
- **Arquivos/objetos esperados:** novo workflow em `.github/workflows/` ou monitor externo (⚠ confirmar na execução qual atende os 5 minutos)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com o destino do aviso
  - [ ] Estado anterior registrado (nenhuma verificação externa)
  - [ ] Falha simulada gera aviso em até 10 minutos (horários registrados)
  - [ ] Verificação do deploy acusa estado diferente de `READY` em teste (saída anexada)
  - [ ] Inventário atualizado: AT-13-C2 → resolvido (E066)
- **Evidência a anexar:** registro do aviso e link da PR ou do monitor.
- **Rollback:** desativar o workflow ou o monitor.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E067 — Login com Google e Microsoft: criar os apps e provar
- **Rastreio:** INT-003 · INT-002
- **Onda / ordem:** Onda 3 · depois de E009 · paralelizável com E060, E064, E066
- **Objetivo de negócio:** o colaborador entra com a conta corporativa, sem senha separada.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D19
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md:56` e INT-003: código pronto (`src/lib/socialLogin.ts`; `Auth.tsx` mostra um botão por provedor só quando ele está habilitado no projeto — hoje nenhum está); bloqueado por app OAuth do Google/Microsoft "que só o dono do negócio pode criar". O cadastro fora do domínio corporativo já é recusado no banco.
- **Escopo — fazer:** 1) o dono cria os apps OAuth e informa as credenciais direto no painel do serviço de login; 2) habilitar os provedores; 3) testar login com conta do domínio e recusa de conta de fora.
- **Escopo — NÃO fazer:** escrever client secret em arquivo, PR ou conversa; integrar a agenda por API (fica em D23).
- **Arquivos/objetos esperados:** provedores de login do projeto (configuração)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com os provedores escolhidos
  - [ ] Estado anterior registrado (nenhum provedor habilitado)
  - [ ] `/auth` em produção mostra o botão de cada provedor habilitado (captura)
  - [ ] Login com conta do domínio funciona; conta de fora do domínio é recusada (evidências)
  - [ ] Inventário atualizado: INT-003 → resolvido (E067)
- **Evidência a anexar:** capturas e registro dos dois testes.
- **Rollback:** desabilitar os provedores.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E068 — Agenda de estudo: fazer aparecer o "Lembrete do prazo"
- **Rastreio:** INT-002 · OBS-PROG-02
- **Onda / ordem:** Onda 3 · depois de E009 · paralelizável com E060, E064, E066
- **Objetivo de negócio:** o colaborador consegue pôr na agenda o prazo do curso, recurso já pronto e invisível.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md:2000`: "o botão Lembrete do prazo não aparece enquanto `courses` não tiver `created_at` (hoje o tipo `Course` não expõe a coluna); o cálculo de +7 dias já está pronto". Reconferido em `b92a7a9`: `src/types/index.ts:18` não tem `created_at`; a coluna existe nos tipos gerados do banco; a lógica está em `src/components/course/StudyScheduler.tsx:60-67,114,146`.
- **Escopo — fazer:** 1) expor `created_at` no tipo `Course` e na consulta que alimenta a tela do curso; 2) teste do componente com curso que tem data.
- **Escopo — NÃO fazer:** mudar a regra de +7 dias; integrar agenda por API.
- **Arquivos/objetos esperados:** `src/types/index.ts`, consulta do curso (arquivo ⚠ confirmar na execução), `src/components/course/StudyScheduler.tsx` (só se necessário)
- **Checklist de conclusão:**
  - [ ] Teste: com `created_at` presente, o botão "Lembrete do prazo" é renderizado (`npx vitest run` do arquivo → passa)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: a tela de um curso mostra o botão e o arquivo de agenda traz a data esperada (captura)
  - [ ] Inventário atualizado: OBS-PROG-02 → resolvido (E068); INT-002 → resolvido no que não depende de D23
- **Evidência a anexar:** link da PR, id do deploy, saída do teste, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E069 — Verificação da Onda 3
- **Rastreio:** AT-05-A1 · AT-05-A2 · AT-05-A3 · AT-05-A4 · INT-001 · AT-06-A3 · AT-13-C2
- **Onda / ordem:** Onda 3 · depois de E055, E056, E057, E059, E062, E063, E064, E065, E066, E067, E068 · paralelizável com —
- **Objetivo de negócio:** prova de que o CI reprova o que deve e de que as integrações prontas estão de fato ligadas.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** objetivo da Onda 3 deste plano; aceites das ações da dimensão 5 da auditoria.
- **Escopo — fazer:** 1) uma PR de prova única com erro de tipo, teste que falha e gancho fora de ordem, conferindo os três checks vermelhos; 2) conferir ruleset, alertas, Slack, onboarding, push, e-mail de fator, aviso de site fora e login social.
- **Escopo — NÃO fazer:** mesclar a PR de prova; corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** repositório (PR de prova) e produção (leitura)
- **Checklist de conclusão:**
  - [ ] PR de prova: `typecheck`, `testes` e ESLint vermelhos (link) e PR fechada sem merge
  - [ ] Ruleset ativo; Dependabot e varredura de segredos ligados (respostas da API)
  - [ ] Entrega no Slack, etapa de onboarding gravada, push recebido (ids)
  - [ ] Etapas bloqueadas por decisão (D14, D17, D18, D19) listadas com o estado de cada uma
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 3 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
