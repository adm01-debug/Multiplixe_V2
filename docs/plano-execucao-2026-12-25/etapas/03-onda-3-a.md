# Onda 3 (parte A) — E049 a E059

> CI que reprova de verdade, proteção da `main`, Slack e o roteiro de integração que não grava. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E049 — Corrigir os 6 erros de tipo herdados
- **Rastreio:** OBS-PROG-03 · AT-05-A1 · AT-05-C1
- **Onda / ordem:** Onda 3 · depois de E009 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** permitir que a conferência automática de tipos seja ligada sem nascer vermelha.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `progress.txt:120-121`: `npx tsc --noEmit -p tsconfig.app.json` dá 6 erros herdados (`pushSubscription.ts` ×4, `Auth.tsx`, `VerifyCertificate.tsx`). A ação "Fazer o typecheck compilar o projeto" prevê "correção dos erros que aparecerem". Contagem atual ⚠ confirmar na execução.
- **Escopo — fazer:** 1) rodar o comando e listar os erros; 2) corrigir cada um sem `any`, `as never` ou `@ts-ignore`.
- **Escopo — NÃO fazer:** ligar `strict` (E134, E135); alterar o workflow (E050).
- **Arquivos/objetos esperados:** `src/lib/pushSubscription.ts`, `src/pages/Auth.tsx`, `src/pages/VerifyCertificate.tsx` (caminhos ⚠ confirmar na execução)
- **Checklist de conclusão:**
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → 0 erros
  - [ ] `git diff` da PR não adiciona `any`, `as never` nem `@ts-ignore` (`rg` no diff → 0)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: `/auth` e a página pública de verificação de certificado abrem (capturas)
  - [ ] Inventário atualizado: OBS-PROG-03 → resolvido (E049)
- **Evidência a anexar:** link da PR, id do deploy, saída do `tsc`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E050 — Fazer o check de TypeScript compilar o projeto
- **Rastreio:** AT-05-A1 · AT-05-C1 · AT-18-C1
- **Onda / ordem:** Onda 3 · depois de E049 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** erro de tipo deixa de chegar ao colaborador com o CI verde.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 5, achado 1: `.github/workflows/guardas.yml:65` roda `npx --no-install tsc --noEmit`, que lê `tsconfig.json:15` (`"files": []`) e compila 0 arquivos (reconferido em `b92a7a9`). A auditoria dá o passo novo: contar os arquivos de `src` vistos pelo `tsc` (trava contra "zero arquivos") e compilar `tsconfig.app.json` e `tsconfig.node.json`.
- **Escopo — fazer:** 1) trocar o passo pelo bloco da auditoria; 2) abrir uma PR de prova com um erro de tipo proposital e conferir que fica vermelha; 3) fechar a PR de prova sem mesclar.
- **Escopo — NÃO fazer:** adicionar outros jobs (E052 a E054); exigir o check no merge (E055).
- **Arquivos/objetos esperados:** `.github/workflows/guardas.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (trecho antigo do workflow citado na PR)
  - [ ] Run da PR mostra o `tsc` enxergando mais de 400 arquivos de `src` (log)
  - [ ] PR de prova com `const n: number = "x"` em `src/` → check vermelho (link do run) e PR fechada sem merge
  - [ ] PR do workflow mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-05-A1, AT-05-C1 → resolvido (E049, E050)
- **Evidência a anexar:** links das duas PRs e dos runs.
- **Rollback:** reverter a PR do workflow.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E051 — Rodar a suíte completa e corrigir ou remover o que estiver quebrado
- **Rastreio:** AT-NA-4 · AT-05-A2 · AT-05-C2 · AT-17-A1
- **Onda / ordem:** Onda 3 · depois de E049 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** saber, antes de tornar os testes obrigatórios, quantos passam hoje.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 5, achado 2: "103 arquivos de teste (759 casos) nunca rodam automaticamente". A auditoria não executou a suíte (item da tabela "Não auditável"); a ação manda "corrigir ou remover o que já estiver quebrado; não usar `continue-on-error`". Este plano também não executou a suíte.
- **Escopo — fazer:** 1) `npm ci` e `npx vitest run`; registrar total, falhas e tempo; 2) `npx eslint .` e registrar o total de avisos e erros; 3) `deno test --allow-env supabase/functions`; 4) corrigir os testes quebrados; remover só os que testam código já apagado, listando cada um na PR.
- **Escopo — NÃO fazer:** apagar teste que falha por defeito real do produto (abrir registro em "Achados fora de escopo"); mexer no workflow (E052).
- **Arquivos/objetos esperados:** arquivos de teste em `src/` e `supabase/functions/` listados na PR
- **Checklist de conclusão:**
  - [ ] `npx vitest run` → 0 falhas (número de arquivos e casos registrado)
  - [ ] `deno test --allow-env supabase/functions` → 0 falhas
  - [ ] Total atual de avisos e erros do ESLint registrado (número)
  - [ ] Lista de testes removidos, com o motivo de cada um, na PR
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-NA-4 → resolvido (E051)
- **Evidência a anexar:** link da PR e saídas dos três comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E052 — Tornar os testes de unidade obrigatórios em cada PR
- **Rastreio:** AT-05-A2 · AT-05-C2 · AT-17-C1
- **Onda / ordem:** Onda 3 · depois de E050, E051 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** regressão em XP, certificado ou 2FA deixa de entrar com o CI verde.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Rodar vitest, ESLint e deno test em cada PR": adicionar `"test": "vitest run"` e um job `testes` (`npm ci`, `npm test`). `package.json` não tem o script (reconferido em `b92a7a9`). Aceite: o run lista os arquivos de teste e falha se um teste falhar.
- **Escopo — fazer:** 1) adicionar o script `test`; 2) criar o job `testes` em `guardas.yml`, com actions presas por SHA como as existentes; 3) PR de prova com um teste que falha.
- **Escopo — NÃO fazer:** ESLint (E053); Deno (E054); cobertura mínima (E144).
- **Arquivos/objetos esperados:** `package.json`, `.github/workflows/guardas.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes da mudança, na PR)
  - [ ] Run da PR lista os arquivos de teste executados (log) e termina verde
  - [ ] PR de prova com teste que falha → job `testes` vermelho (link) e PR fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E053 — ESLint obrigatório no CI
- **Rastreio:** AT-05-C2 · AT-15-C2
- **Onda / ordem:** Onda 3 · depois de E052 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** o defeito que quebrou a tela de aula (gancho depois de retorno) passa a ser barrado antes do merge.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 15: o ESLint está configurado e não é executado; a regra `rules-of-hooks` teria acusado `LessonPlayer.tsx`. Ação da dimensão 5: `npx eslint . --max-warnings <total atual>`. O total atual vem de E051.
- **Escopo — fazer:** 1) adicionar o passo de ESLint ao job `testes`, com `--max-warnings` igual ao total medido em E051; 2) garantir `react-hooks/rules-of-hooks` como erro; 3) PR de prova com gancho depois de `return`.
- **Escopo — NÃO fazer:** corrigir avisos antigos em massa; Prettier (E160); regra de import do banco (E137).
- **Arquivos/objetos esperados:** `.github/workflows/guardas.yml`, `eslint.config.js`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes da mudança, na PR)
  - [ ] `npx eslint . --max-warnings <total>` → exit 0 na `main`
  - [ ] PR de prova com gancho depois de `return` → vermelha (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-15-C2 → parcial (formatador em E160)
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E054 — Testes das funções de servidor obrigatórios no CI
- **Rastreio:** AT-05-A2 · AT-05-C2
- **Onda / ordem:** Onda 3 · depois de E053 · paralelizável com E056, E057, E058
- **Objetivo de negócio:** mudança em certificado, e-mail ou webhook passa a ser testada antes de entrar.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação da dimensão 5: "mais `deno test --allow-env supabase/functions`". Nenhum passo do CI chama Deno (`grep -rnE "vitest|eslint|deno|npm audit" .github` = 0, evidência da auditoria).
- **Escopo — fazer:** 1) job `edges` com Deno em versão fixa e action presa por SHA; 2) rodar `deno test --allow-env supabase/functions`; 3) PR de prova com teste Deno que falha.
- **Escopo — NÃO fazer:** publicar edges por workflow (E089).
- **Arquivos/objetos esperados:** `.github/workflows/guardas.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (workflow antes da mudança, na PR)
  - [ ] Run da PR mostra os testes Deno executados e verdes (log)
  - [ ] PR de prova com teste Deno que falha → job vermelho (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-05-A2, AT-05-C2 → resolvido (E051 a E054)
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E055 — Exigir check verde para entrar na `main`
- **Rastreio:** AT-05-A3 · AT-05-C3 · AT-05-E4 · AT-20-C1
- **Onda / ordem:** Onda 3 · depois de E054 · paralelizável com E057, E058, E060
- **Objetivo de negócio:** produção deixa de receber código que o CI reprovou.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D14
- **Contexto mínimo (fonte):** dimensão 5, achado 3: push na `main` publica direto e o robô do Lovable também commita direto. Ação: ruleset em `main` exigindo PR e os checks `typecheck`, `testes` e `guardas`, proibindo force-push e exclusão; "se o Lovable ainda precisar commitar direto, dar exceção só ao app dele" (decisão do dono).
- **Escopo — fazer:** 1) criar o ruleset conforme D14; 2) testar push direto de um agente (deve ser recusado) e PR vermelha (não mescla).
- **Escopo — NÃO fazer:** exigir aprovação humana em toda PR (a regra do dono é merge autônomo para escopo comum); mudar a visibilidade do repositório (E188).
- **Arquivos/objetos esperados:** ruleset do GitHub na `main`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a escolha sobre a exceção do Lovable
  - [ ] Estado anterior registrado (lista de rulesets antes: vazia ou qual)
  - [ ] Push direto de teste na `main` → recusado (saída anexada)
  - [ ] PR com check vermelho → botão de merge bloqueado (captura)
  - [ ] Inventário atualizado: AT-05-A3, AT-05-C3 → resolvido (E055)
- **Evidência a anexar:** exportação do ruleset, saída do push e captura.
- **Rollback:** desativar o ruleset.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E056 — Ligar Dependabot, varredura de segredos e proteção de push
- **Rastreio:** AT-05-C6 · AT-05-E5 · AT-16-C3
- **Onda / ordem:** Onda 3 · depois de E005 · paralelizável com E049, E057, E058
- **Objetivo de negócio:** biblioteca vulnerável e segredo commitado passam a gerar alerta sozinhos.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 5: "34 vulnerabilidades (5 críticas, 20 altas) pelo lockfile, Dependabot e secret scanning desligados (25/12)". Ação: `.github/dependabot.yml` + settings; aceite: alertas visíveis e PR semanal agrupada de patches.
- **Escopo — fazer:** 1) criar `.github/dependabot.yml` (npm e actions, semanal, patches agrupados); 2) ligar alertas do Dependabot, secret scanning e push protection nas configurações.
- **Escopo — NÃO fazer:** atualizar dependências (E173 a E175); mesclar PRs do Dependabot sem CI.
- **Arquivos/objetos esperados:** `.github/dependabot.yml`; configurações de segurança do repositório
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (as três proteções desligadas: resposta da API anexada)
  - [ ] API do repositório mostra `secret_scanning` e `secret_scanning_push_protection` com `enabled`
  - [ ] Alertas do Dependabot visíveis (contagem registrada)
  - [ ] PR do `dependabot.yml` mergeada (link)
  - [ ] Inventário atualizado: AT-05-C6 → resolvido (E056)
- **Evidência a anexar:** resposta da API antes e depois, link da PR.
- **Rollback:** desligar as três opções e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E057 — Slack: cadastrar o canal e provar a entrega
- **Rastreio:** INT-001
- **Onda / ordem:** Onda 3 · depois de E009 · paralelizável com E049, E056, E058
- **Objetivo de negócio:** conclusão de curso e ranking semanal passam a aparecer no canal da empresa.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D18
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md`, INT-001: "✅ CONCLUÍDO — falta apenas cadastrar a URL do canal"; "Pendência real: colar a URL do Incoming Webhook do canal no admin, com formato Slack". A prova de 26/11 usou um destino temporário.
- **Escopo — fazer:** 1) o dono cria o Incoming Webhook do canal escolhido; 2) cadastrar o endpoint em Admin → Webhooks com formato "Slack" e os eventos escolhidos; 3) disparar um evento de teste e conferir a entrega.
- **Escopo — NÃO fazer:** escrever a URL do webhook em PR, commit, conversa ou neste plano (ela é credencial); criar a edge `slack-webhook` (decisão registrada no plano de pendentes).
- **Arquivos/objetos esperados:** linha em `webhook_endpoints` (produção); registros em `webhook_deliveries`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com o canal escolhido
  - [ ] Estado anterior registrado (número de endpoints com formato `slack` antes)
  - [ ] Evento de teste com entrega 2xx em `webhook_deliveries` (id da entrega)
  - [ ] Mensagem visível no canal (captura sem dado pessoal)
  - [ ] Inventário atualizado: INT-001 → resolvido (E057)
- **Evidência a anexar:** id da entrega e captura.
- **Rollback:** desativar o endpoint no admin.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E058 — Roteiro de integração: preparar a correção do gatilho
- **Rastreio:** AT-06-A3 · AT-06-C2
- **Onda / ordem:** Onda 3 · depois de E003, E004 · paralelizável com E049, E056, E057
- **Objetivo de negócio:** "concluir etapa" do roteiro de novos colaboradores volta a gravar.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 6, achado 3: `user_onboarding_progress` recusa qualquer gravação porque o gatilho `notify_onboarding_completion` lê `NEW.progress_percentage`, coluna que a tabela não tem (`supabase/migrations/20260417000433:47-72`); tela em `src/hooks/useOnboardingWorkflow.ts:102,111`; 0 linhas em 28/11. Aceite: concluir uma etapa grava; concluir a última gera uma notificação.
- **Escopo — fazer:** 1) escrever a migration que recria a função do gatilho calculando a conclusão pelas colunas que existem; 2) escrever a inversa com a definição atual; 3) roteiro de teste na PR.
- **Escopo — NÃO fazer:** aplicar (E059); mudar a tela.
- **Arquivos/objetos esperados:** nova migration em `supabase/migrations/` (função `public.notify_onboarding_completion`)
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, inversa e roteiro de teste (link)
  - [ ] Definição atual da função registrada na PR (estado anterior)
  - [ ] Aprovação humana registrada (quem/quando) para aplicar
- **Evidência a anexar:** link da PR.
- **Rollback:** fechar a PR (nada aplicado).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E059 — Roteiro de integração: aplicar e verificar
- **Rastreio:** AT-06-A3 · AT-06-C2
- **Onda / ordem:** Onda 3 · depois de E058 · paralelizável com E055, E056, E057
- **Objetivo de negócio:** o RH consegue acompanhar a integração de quem entra.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** aceite da ação "Corrigir o gatilho do onboarding" (dimensão 6).
- **Escopo — fazer:** 1) aplicar a migration de E058 pelo caminho de D04; 2) com conta de teste, concluir uma etapa e depois a última em `/onboarding/executar`; 3) regenerar o inventário do banco.
- **Escopo — NÃO fazer:** apagar as linhas de teste sem registrar; mudar outras funções.
- **Arquivos/objetos esperados:** função `public.notify_onboarding_completion` em produção; `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (definição da função antes)
  - [ ] Migration aplicada (registro no ledger) e PR mergeada (link)
  - [ ] Concluir uma etapa grava uma linha em `user_onboarding_progress` (consulta anexada)
  - [ ] Concluir a última etapa gera uma notificação (consulta anexada)
  - [ ] Inventário atualizado: AT-06-A3, AT-06-C2 → resolvido (E058, E059)
- **Evidência a anexar:** link da PR e consultas.
- **Rollback:** aplicar a migration inversa preparada em E058.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
