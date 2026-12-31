# Onda 7 (parte D) — E159 a E170

> Rotina de operação, velocidade, tela de aula mais simples e erros que param de sumir. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E159 — Regra: PR que muda tela traz prova de tela
- **Rastreio:** AT-20-A1 · AT-20-C1
- **Onda / ordem:** Onda 7 · depois de E055, E082 · paralelizável com E139, E142, E148
- **Objetivo de negócio:** não se repete o caso da PR que quebrou a aula sem ninguém ter aberto a tela.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 20, achado 1: "não existe segunda conferência"; o registro da PR #151 afirma "zero erro novo" com base em `tsc`, e a tela não foi aberta. Ação: regra em `AGENTS.md` — PR que altera `src/pages` ou `src/components` só mescla com `eslint`, `vitest` do arquivo e abertura da rota na prévia.
- **Escopo — fazer:** 1) escrever a regra em `AGENTS.md` (as duas primeiras evidências já são checks obrigatórios desde E055; a terceira é captura da rota na prévia); 2) rodar o verificador de integridade.
- **Escopo — NÃO fazer:** exigir revisão humana em toda PR (contraria a regra de merge autônomo do dono).
- **Arquivos/objetos esperados:** `AGENTS.md`
- **Checklist de conclusão:**
  - [ ] `rg -n "prova de tela" AGENTS.md` → encontra a regra com as 3 evidências
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-20-A1, AT-20-C1 → resolvido (E055, E159)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E160 — Formatador e modelo de PR
- **Rastreio:** AT-15-A3 · AT-15-C4
- **Onda / ordem:** Onda 7 · depois de E159 · paralelizável com E142, E148, E151
- **Objetivo de negócio:** o padrão de código e de PR deixa de depender da memória de cada agente.
- **Tipo:** config · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 15, achado 3: "nada mantém o padrão" (sem Prettier, EditorConfig, Husky ou modelo de PR). Ação: Prettier só nos arquivos tocados e `.github/pull_request_template.md` com causa, evidência e risco.
- **Escopo — fazer:** 1) `.github/pull_request_template.md` com causa, evidência (incluindo a prova de tela de E159) e risco; 2) configuração do Prettier e script que formata só arquivos alterados; a dependência de desenvolvimento nova é avisada na PR.
- **Escopo — NÃO fazer:** reformatar o repositório inteiro; adicionar gancho de commit.
- **Arquivos/objetos esperados:** `.github/pull_request_template.md`, `.prettierrc`, `package.json`
- **Checklist de conclusão:**
  - [ ] PR nova aberta depois do merge mostra o modelo preenchido (link)
  - [ ] `git diff --stat` da PR desta etapa não toca arquivos de `src/`
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-15-A3, AT-15-C4, AT-15-C2 → resolvido (E053, E160)
- **Evidência a anexar:** links das PRs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E161 — Rotina mensal de operação
- **Rastreio:** AT-20-A3 · AT-20-C2
- **Onda / ordem:** Onda 7 · depois de E056, E088 · paralelizável com E142, E148, E151
- **Objetivo de negócio:** atualização de biblioteca e teste de restauração deixam de depender de alguém lembrar.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 20, achado 3: "atualização de biblioteca depende de alguém lembrar". Ação "Rotina mensal": dependências, alertas de segurança, revisão de acessos, teste de restauração; aceite: registro mensal em `docs/operacao/`.
- **Escopo — fazer:** 1) `docs/operacao/rotina-mensal.md` com os 4 itens e o comando ou guia de cada um; 2) modelo de registro do mês; 3) preencher o primeiro registro com o estado atual.
- **Escopo — NÃO fazer:** criar automação que mescla atualização sozinha; listar nomes de pessoas com acesso num repositório público (registrar só contagem por papel).
- **Arquivos/objetos esperados:** `docs/operacao/rotina-mensal.md`, `docs/operacao/AAAA-MM.md`
- **Checklist de conclusão:**
  - [ ] Primeiro registro mensal preenchido com os 4 itens (arquivo no repositório)
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-20-A3, AT-20-C2 → resolvido (E161)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E162 — Chaves para desligar recursos sem nova publicação
- **Rastreio:** AT-13-A3 · AT-13-C4 · AT-BK-4
- **Onda / ordem:** Onda 7 · depois de E151 · paralelizável com E139, E142, E148
- **Objetivo de negócio:** num incidente o admin desliga IA, push, loja ou ligas em um clique.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 13, achado 3: "sem chave para desligar IA, push, loja ou ligas sem novo deploy". Ação "Chaves de recurso em platform_settings": `{"recursos": {"ia": true, "push": true, "loja": true, "ligas": true}}`, lido na tela e nas funções. Aceite: desligar a IA no admin some com o botão e a função devolve 503.
- **Escopo — fazer:** 1) migration que cria a chave `recursos` em `platform_settings`; 2) tela do admin com os 4 interruptores; 3) telas escondem o recurso desligado; 4) funções correspondentes devolvem 503 quando desligado; 5) testes; 6) aplicar e publicar.
- **Escopo — NÃO fazer:** desligar recurso em produção fora do teste combinado; criar chaves além das quatro.
- **Arquivos/objetos esperados:** nova migration; `src/lib/platformSettings.ts`, tela de configurações do admin; funções de IA e de push
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (conteúdo de `platform_settings` antes, sem valores sensíveis)
  - [ ] Migration aplicada (run), PR mergeada, deploy `READY` (id) e funções publicadas (runs)
  - [ ] Em homologação: desligar a IA some com o botão e a função devolve 503; religar restaura (evidências)
  - [ ] Inventário atualizado: AT-13-A3, AT-13-C4, AT-BK-4 → resolvido (E162)
- **Evidência a anexar:** links dos runs, PR e evidências.
- **Rollback:** aplicar a migration inversa, reverter a PR e publicar as versões anteriores das funções.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E163 — Totais do admin calculados no banco e painel analítico completo
- **Rastreio:** AT-14-A2 · AT-14-C1 · ADMIN-001
- **Onda / ordem:** Onda 7 · depois de E139, E150 · paralelizável com E142, E151, E155
- **Objetivo de negócio:** os números do admin continuam certos quando houver mais de mil registros.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 14, achado 2: "totais do admin calculados no navegador param de bater acima de 1.000 registros" (`PlatformAnalytics.tsx:66-70` traz tabelas inteiras). Ação: função `get_admin_resumo()` restrita a admin; aceite: painel com uma chamada; números iguais com 5 mil registros de teste. `PLANO_MELHORIAS.md:1225-1237`, ADMIN-001 ("parcialmente implementado"; não aparece no plano de pendentes): usuários ativos por dia/semana/mês, cursos mais acessados, taxa de conclusão geral, tempo médio por curso.
- **Escopo — fazer:** 1) migration com `get_admin_resumo()` devolvendo os totais atuais e as 4 métricas do ADMIN-001 que tiverem fonte (as sem fonte ficam "sem dados", com o motivo); 2) inversa; 3) `PlatformAnalytics` e `useQuizStatsData` passam a usar a função; 4) teste em homologação com 5 mil registros fictícios; 5) aplicar e publicar.
- **Escopo — NÃO fazer:** inventar métrica sem dado (tempo médio por curso depende de E156); criar massa de teste em produção.
- **Arquivos/objetos esperados:** nova migration (`get_admin_resumo`), `src/components/admin/PlatformAnalytics.tsx`, `src/components/admin/quiz-stats/useQuizStatsData.ts`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (consultas atuais do painel)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] Em homologação, com 5 mil registros: números do painel = consulta direta (tabela anexada)
  - [ ] Aluno chamando `get_admin_resumo` → erro `42501` (saída anexada)
  - [ ] Inventário atualizado: AT-14-A2, AT-14-C1, ADMIN-001 → resolvido (E163)
- **Evidência a anexar:** links dos runs, PR e tabela.
- **Rollback:** aplicar a migration inversa e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E164 — Primeira abertura mais leve no celular
- **Rastreio:** AT-14-A1 · AT-14-C2
- **Onda / ordem:** Onda 7 · depois de E149 · paralelizável com E142, E151, E155
- **Objetivo de negócio:** a primeira tela aparece mais rápido para quem abre no celular.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 14, achado 1: cerca de 283 KB de JavaScript comprimido na primeira carga; animação e componentes de tela somam 79 KB antes do conteúdo. Ação: `LazyMotion` com `domAnimation` e CSS nas animações da casca (`vite.config.ts`, layout e landing). Aceite: primeira carga da home até 220 KB em gzip.
- **Escopo — fazer:** 1) medir o tamanho atual no build; 2) trocar as animações da casca e da landing; 3) medir de novo.
- **Escopo — NÃO fazer:** remover animação de dentro das telas internas; trocar de biblioteca.
- **Arquivos/objetos esperados:** `vite.config.ts`, componentes de layout e de `src/components/landing/`
- **Checklist de conclusão:**
  - [ ] Soma dos blocos da primeira carga da home ≤ 220 KB em gzip (saída do build antes e depois)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: a landing abre e anima como antes (captura); LCP p75 da home registrado antes e depois (consulta de E149)
  - [ ] Inventário atualizado: AT-14-A1, AT-14-C2 → resolvido (E164)
- **Evidência a anexar:** link da PR, id do deploy, saídas do build.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E165 — Gravar o progresso do vídeo com menos frequência
- **Rastreio:** AT-14-A3 · AT-14-C3
- **Onda / ordem:** Onda 7 · depois de E156 · paralelizável com E142, E151, E155
- **Objetivo de negócio:** muitas pessoas assistindo ao mesmo tempo deixam de gerar centenas de gravações por minuto.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 14, achado 3: gravação a cada 5 s (`src/components/player/VideoPlayer.tsx:95-99`). Ação: a cada 30 s, ao pausar, ao trocar de aula e ao chegar em 90%. Aceite: vídeo de 10 min gera até 25 escritas.
- **Escopo — fazer:** 1) intervalo de 30 s e gravação nos eventos de pausa, troca de aula e conclusão; 2) gravar ao fechar a aba; 3) teste com relógio simulado.
- **Escopo — NÃO fazer:** mudar a regra de conclusão (E156).
- **Arquivos/objetos esperados:** `src/components/player/VideoPlayer.tsx`
- **Checklist de conclusão:**
  - [ ] Teste: 10 minutos de vídeo geram no máximo 25 gravações (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: pausar e fechar a aba preserva o ponto do vídeo (evidência)
  - [ ] Inventário atualizado: AT-14-A3, AT-14-C3 → resolvido (E165)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E166 — Dividir a tela de aula em partes testáveis
- **Rastreio:** AT-12-A1 · AT-12-C1
- **Onda / ordem:** Onda 7 · depois de E107, E138, E165 · paralelizável com E142, E151, E163
- **Objetivo de negócio:** a tela mais importante do sistema deixa de ser a mais arriscada de mexer.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 12, achado 1: a aula junta vídeo, progresso, XP, sequência, conquistas, quiz, certificado e modo offline num componente de 301 linhas, com linhas de até mil caracteres (`LessonPlayer.tsx:219-231`). Ação: dividir em `useAulaAtual`, `useProgressoAula`, `usePremiosAula`, "depois de o progresso ir para o banco". Aceite: componente até 150 linhas, sem lógica de banco, com teste de renderização.
- **Escopo — fazer:** 1) extrair os três ganchos; 2) manter o teste de E007 verde e acrescentar testes por gancho; 3) nenhuma mudança de comportamento.
- **Escopo — NÃO fazer:** mudar regra de negócio; redesenhar a tela.
- **Arquivos/objetos esperados:** `src/pages/LessonPlayer.tsx`, ganchos novos em `src/hooks/`
- **Checklist de conclusão:**
  - [ ] `wc -l src/pages/LessonPlayer.tsx` → até 150 linhas, nenhuma com mais de 160 caracteres
  - [ ] `rg -n "supabase" src/pages/LessonPlayer.tsx` → 0 ocorrências
  - [ ] `npm test` → 0 falhas e os 6 fluxos de navegador verdes (run)
  - [ ] PR mergeada e deploy `READY` (id); em produção uma aula completa funciona (captura)
  - [ ] Inventário atualizado: AT-12-A1, AT-12-C1 → resolvido (E166)
- **Evidência a anexar:** link da PR, id do deploy, saídas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E167 — Acabar com o erro silencioso
- **Rastreio:** AT-15-A2 · AT-15-C3
- **Onda / ordem:** Onda 7 · depois de E147, E166 · paralelizável com E142, E151, E163
- **Objetivo de negócio:** o colaborador deixa de achar que salvou quando não salvou.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 15, achado 2: "erros invisíveis" — 45 blocos `catch` vazios no front (contagem da auditoria por análise de árvore; uma busca simples em `b92a7a9` achou 9 de uma linha, então o total é ⚠ confirmar na execução), a maioria com "Silent fail": progresso da aula, conquistas, ranking, notificações, MFA. Ação: `registrarErro(contexto, erro)` em todos; aviso ao usuário onde houve perda de dado; regra `no-empty` com `allowEmptyCatch: false`.
- **Escopo — fazer:** 1) criar `registrarErro` sobre o registro de E147; 2) trocar cada `catch` vazio; 3) avisar o usuário onde o dado não foi salvo; 4) ligar a regra de lint.
- **Escopo — NÃO fazer:** mostrar aviso para erro que não afeta o usuário; engolir o erro num `console.log`.
- **Arquivos/objetos esperados:** `src/lib/` (utilitário), `eslint.config.js`, arquivos com `catch` vazio listados na PR
- **Checklist de conclusão:**
  - [ ] `npx eslint . --rule '{"no-empty":["error",{"allowEmptyCatch":false}]}'` → 0 erros
  - [ ] `npm test` → 0 falhas
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: falha simulada ao salvar progresso mostra aviso e gera registro (captura e consulta)
  - [ ] Inventário atualizado: AT-15-A2, AT-15-C3 → resolvido (E167)
- **Evidência a anexar:** link da PR, id do deploy, saídas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E168 — Nenhuma gravação sem ler o erro
- **Rastreio:** AT-06-C5 · AT-15-E5
- **Onda / ordem:** Onda 7 · depois de E139, E167 · paralelizável com E142, E151, E163
- **Objetivo de negócio:** gravação recusada pelo banco deixa de passar como sucesso.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensões 6 e 15: 27 gravações sem leitura do erro. Ação: função `gravar(promessa)` que lança em caso de `error`, e regra no guard `scripts/ci/supabase-usage-guard.mjs` que recusa `await supabase...insert` sem uso do retorno. Aceite: guard com 0 ocorrências.
- **Escopo — fazer:** 1) criar `gravar`; 2) usar nos pontos encontrados; 3) regra nova no guard e teste do guard.
- **Escopo — NÃO fazer:** mudar o que cada gravação faz.
- **Arquivos/objetos esperados:** utilitário em `src/lib/`, `scripts/ci/supabase-usage-guard.mjs`, `scripts/ci/supabase-usage-guard.unit.mjs`, arquivos listados na PR
- **Checklist de conclusão:**
  - [ ] `npm run guard:supabase` → 0 ocorrências da regra nova
  - [ ] `npm run guards` e `npm test` → 0 falhas
  - [ ] PR mergeada e deploy `READY` (id); em produção salvar nota, favorito e progresso funcionam (capturas)
  - [ ] Inventário atualizado: AT-06-C5, AT-15-E5 → resolvido (E168)
- **Evidência a anexar:** link da PR, id do deploy, saídas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E169 — Navegação completa pelo teclado
- **Rastreio:** A11Y-002
- **Onda / ordem:** Onda 7 · depois de E139 · paralelizável com E142, E151, E163
- **Objetivo de negócio:** quem não usa mouse consegue fazer o curso inteiro.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md:44`: A11Y-002 "Navegação por Teclado (CommandPalette)" com status "✅ Parcial". `PLANO_MELHORIAS.md:769-779`: "alguns elementos interativos não são focáveis"; implementação: garantir foco em elementos clicáveis, estilos de foco visível, testar só com teclado. O que exatamente falta não está descrito: ⚠ confirmar na execução.
- **Escopo — fazer:** 1) percorrer só com teclado: login, catálogo, aula, quiz, certificado, perfil; registrar cada elemento inalcançável ou sem foco visível; 2) corrigir os encontrados; 3) acrescentar aos fluxos de navegador um percurso por teclado.
- **Escopo — NÃO fazer:** redesenhar componentes; mexer nos rótulos já cobertos por outros itens concluídos.
- **Arquivos/objetos esperados:** componentes listados na PR; `e2e/` (percurso por teclado)
- **Checklist de conclusão:**
  - [ ] Lista dos elementos corrigidos na PR (antes: inalcançável; depois: focável e com foco visível)
  - [ ] Fluxo de navegador "só teclado" conclui uma aula e um quiz (run verde)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Inventário atualizado: A11Y-002 → resolvido (E169)
- **Evidência a anexar:** link da PR, id do deploy, run.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E170 — Verificação da Onda 7
- **Rastreio:** AT-16-A5 · AT-18-A1 · AT-01-C3 · AT-17-C3 · AT-09-A3 · AT-10-A2 · AT-07-A4 · AT-15-A2
- **Onda / ordem:** Onda 7 · depois de E131, E135, E136, E140, E144, E146, E150, E152, E154, E158, E160, E161, E162, E164, E168, E169 · paralelizável com —
- **Objetivo de negócio:** prova de que o segundo ciclo fechou: privacidade, tipos, testes, registro de erro e rotina de operação.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** Onda 3 do roteiro da auditoria (itens 1 a 5) e os aceites das ações citadas nas etapas E126 a E169.
- **Escopo — fazer:** conferir, sem alterar nada: `/privacidade` no ar; exportação e exclusão de conta de teste; `strict: true`; 0 telas com cliente do banco; 6 fluxos de navegador obrigatórios; erro provocado registrado; 6 guias de emergência; registro do ensaio; registro mensal; `catch` vazio = 0.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** repositório, CI e produção (leitura)
- **Checklist de conclusão:**
  - [ ] Tabela item × comando × resultado para os 10 pontos acima (anexada)
  - [ ] Último run da `main` verde em todos os jobs (link)
  - [ ] Etapas bloqueadas por decisão (D08, D09, D16, D22) listadas com o estado de cada uma
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 7 fechada ou lista de etapas reabertas)
- **Evidência a anexar:** tabela e link do run.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
