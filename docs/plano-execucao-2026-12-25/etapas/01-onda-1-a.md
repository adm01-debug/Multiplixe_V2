# Onda 1 (parte A) — E006 a E015

> Objetivo da onda: voltar ao ar com a aula funcionando, fechar o que qualquer pessoa alcança hoje e tirar da tela o que promete e não faz. Leia antes as "Regras globais de execução" em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E006 — Corrigir o gancho chamado depois do retorno na tela de aula
- **Rastreio:** AT-15-A1 · AT-15-C1 · AT-F0-01 · PM-R15 · UI-011
- **Onda / ordem:** Onda 1 · depois de E001 · paralelizável com E010, E016, E020
- **Objetivo de negócio:** a aula abre quando o site voltar; hoje publicar a `main` derruba toda aula.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `src/pages/LessonPlayer.tsx:256` chama `useConfirmExit` depois dos dois retornos antecipados das linhas 246-247 (reconferido em `b92a7a9`; a auditoria cita :257 e :247-248). Entrou no commit `66c9dfd` (PR #151) e ainda não foi publicado.
- **Escopo — fazer:** 1) mover a chamada de `useConfirmExit` para antes dos retornos; 2) calcular a condição com `currentLesson?.id`, sem depender de variável criada depois do retorno; 3) manter mensagem e comportamento do aviso de saída.
- **Escopo — NÃO fazer:** dividir o componente (E166); mexer em progresso, XP ou quiz.
- **Arquivos/objetos esperados:** `src/pages/LessonPlayer.tsx`
- **Checklist de conclusão:**
  - [ ] `npx eslint src/pages/LessonPlayer.tsx --rule '{"react-hooks/rules-of-hooks":"error"}'` → 0 erros
  - [ ] `npx tsc --noEmit -p tsconfig.app.json` → nenhum erro novo no arquivo
  - [ ] PR mergeada na `main` (link)
  - [ ] Deploy e prova em produção registrados em E008 e E009 (site pausado)
  - [ ] Inventário atualizado: AT-15-A1 → resolvido (E006)
- **Evidência a anexar:** link da PR e saída dos dois comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E007 — Teste que renderiza a tela de aula carregando e depois com dados
- **Rastreio:** AT-15-C1 · AT-17-A1
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E010, E016
- **Objetivo de negócio:** o mesmo defeito não volta sem alguém perceber.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** a auditoria aponta 15 das 28 telas sem teste, entre elas `LessonPlayer`, e pede como aceite "teste que renderiza a tela carregando e depois com dados, sem erro".
- **Escopo — fazer:** 1) criar um teste em `src/test/` que monta `LessonPlayer` primeiro em estado de carregamento e depois com curso e aula; 2) falhar se o React lançar erro de ordem de ganchos.
- **Escopo — NÃO fazer:** cobrir progresso, XP ou quiz (E144); trocar a forma de simular o banco usada nos outros testes.
- **Arquivos/objetos esperados:** `src/test/lessonPlayerRender.test.tsx` (⚠ confirmar nome na execução)
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/lessonPlayerRender.test.tsx` → passa
  - [ ] O mesmo teste falha quando aplicado sobre o commit `66c9dfd` (saída anexada)
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-15-C1 → resolvido (E006, E007)
- **Evidência a anexar:** link da PR e as duas saídas do teste.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E008 — Religar o projeto na Vercel e publicar a `main`
- **Rastreio:** AT-13-A1 · AT-13-C1 · AT-F0-01 · AT-F0-02 · AT-DON-1
- **Onda / ordem:** Onda 1 · depois de E004, E006, E007 · paralelizável com —
- **Objetivo de negócio:** o sistema volta ao ar; está parado desde 27/12/2026.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D01
- **Contexto mínimo (fonte):** auditoria, dimensão 13: projeto com `live: false`, deploys de produção `BLOCKED` por teto de gasto do time; último deploy pronto é `d42df8c` (27/12); as mudanças mescladas depois disso nunca foram publicadas. Roteiro da auditoria: corrigir a aula, conferir as migrations de 27/12, religar, abrir as telas, voltar para `d42df8c` se falhar.
- **Escopo — fazer:** 1) registrar a aprovação de D01 e o teto de gasto escolhido; 2) confirmar em E004 que as migrations de 27/12 estão aplicadas (se não, executar E064 antes); 3) religar o projeto e publicar o commit atual da `main`.
- **Escopo — NÃO fazer:** mudar variáveis, domínio ou plano; publicar com E006 ainda aberta.
- **Arquivos/objetos esperados:** projeto `multiplixe-v2` na Vercel
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) com o teto de gasto
  - [ ] Estado anterior registrado (id do deploy `d42df8c` pronto para volta)
  - [ ] Deploy de produção `READY` no commit de `git rev-parse origin/main` (id registrado)
  - [ ] `curl -sI https://multiplixe-v2.vercel.app/` → `HTTP/2 200`
  - [ ] Inventário atualizado: AT-13-C1 → em verificação (E009)
- **Evidência a anexar:** id do deploy, saída do `curl`, registro da aprovação.
- **Rollback:** promover de volta o deploy `d42df8c` (volta instantânea da Vercel).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E009 — Conferir login, catálogo, aula e quiz em produção
- **Rastreio:** AT-13-C1 · AT-F0-02 · AT-NA-3
- **Onda / ordem:** Onda 1 · depois de E008 · paralelizável com —
- **Objetivo de negócio:** prova de que as mudanças acumuladas desde 27/12 não quebraram o uso básico.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** passos 4 e 5 do roteiro da auditoria (dimensão 13). A auditoria não conseguiu abrir o site (pausado) nem medir velocidade real.
- **Escopo — fazer:** 1) com a conta de teste do projeto, entrar, abrir o catálogo, uma aula e um quiz; 2) conferir o console do navegador; 3) se a aula falhar, voltar para `d42df8c` e reabrir E006.
- **Escopo — NÃO fazer:** corrigir defeito encontrado nesta etapa (anotar em "Achados fora de escopo"); medir desempenho (E149).
- **Arquivos/objetos esperados:** `https://multiplixe-v2.vercel.app` (rotas `/auth`, `/catalogo`, `/curso/:slug/aula/:lessonId`)
- **Checklist de conclusão:**
  - [ ] As quatro telas abrem sem a tela de erro (captura ou HAR de cada uma)
  - [ ] Console sem `Rendered more hooks than during the previous render`
  - [ ] Commit publicado = `git rev-parse origin/main` (id do deploy registrado)
  - [ ] Resultado registrado no plano + decisão de fluxo (ok → seguir; falha → volta para `d42df8c` e reabrir E006)
  - [ ] Inventário atualizado: AT-13-C1, AT-F0-01, AT-F0-02 → resolvido (E006 a E009)
- **Evidência a anexar:** capturas, id do deploy.
- **Rollback:** promover de volta o deploy `d42df8c`.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E010 — Obter com o dono o anexo reservado das falhas R1, R2 e R3
- **Rastreio:** AT-R1 · AT-R2 · AT-R3
- **Onda / ordem:** Onda 1 · depois de — · paralelizável com E006, E016, E020
- **Objetivo de negócio:** destravar a correção das três falhas alcançáveis hoje sem login.
- **Tipo:** decisão · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (é entrega de informação pelo dono)
- **Contexto mínimo (fonte):** a auditoria descreve R1, R2 e R3 só pelo efeito e informa que "o detalhe foi entregue ao dono" porque o repositório é público (seção "Como ler"; dimensões 2 e 16).
- **Escopo — fazer:** 1) pedir ao dono o anexo reservado; 2) guardá-lo fora do repositório; 3) registrar no plano só "recebido em <data>".
- **Escopo — NÃO fazer:** deduzir o detalhe pelo código; escrever o detalhe em PR, issue, commit ou neste plano.
- **Arquivos/objetos esperados:** anexo reservado (fora do repositório)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem entregou/quando)
  - [ ] `git log -p origin/main -- docs/plano-execucao-2026-12-25` não contém o detalhe das três falhas
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir para E011, E012 e E014)
- **Evidência a anexar:** registro "recebido em <data>".
- **Rollback:** não se aplica (nenhuma mudança no sistema).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E011 — R1: exigir login e limite diário na função paga
- **Rastreio:** AT-R1 · AT-16-A2 · AT-16-C2
- **Onda / ordem:** Onda 1 · depois de E010 · paralelizável com E012, E014
- **Objetivo de negócio:** ninguém de fora gera custo para a empresa.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** auditoria, dimensão 16, achado 2 e ação "Exigir login e limite diário na função paga (R1)": seguir o padrão de `supabase/functions/ai-quiz-generator/index.ts:21-39`, com limite por usuário e resultado guardado. Qual função: ⚠ conforme o anexo de E010; reconfirmar antes de mexer.
- **Escopo — fazer:** 1) exigir usuário autenticado na função indicada no anexo; 2) aplicar limite diário por usuário; 3) guardar o resultado para não pagar duas vezes pelo mesmo pedido.
- **Escopo — NÃO fazer:** mexer em outras edges; mudar modelo ou prompt.
- **Arquivos/objetos esperados:** `supabase/functions/<função do anexo>/index.ts` (⚠ confirmar)
- **Checklist de conclusão:**
  - [ ] Chamada sem usuário → HTTP 401 (comando e resposta anexados, sem segredo)
  - [ ] Chamada acima do limite do dia → HTTP 429
  - [ ] PR mergeada na `main` (link)
  - [ ] Edge publicada em produção (versão e commit registrados)
  - [ ] Inventário atualizado: AT-R1, AT-16-A2 → resolvido (E011)
- **Evidência a anexar:** link da PR, versão publicada, respostas 401 e 429.
- **Rollback:** publicar de novo a versão anterior da edge e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E012 — R2: preparar o bloqueio por tentativas no servidor
- **Rastreio:** AT-R2 · AT-02-A3 · AT-02-C2
- **Onda / ordem:** Onda 1 · depois de E010 · paralelizável com E011, E014
- **Objetivo de negócio:** o bloqueio de login protege de verdade e não pode ser usado contra o dono da conta.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** auditoria, dimensão 2, achado 3 e ação "Refazer o bloqueio por tentativas no servidor (R2)": contagem feita pelo próprio serviço de login, com limite nativo e CAPTCHA do Supabase; o mecanismo atual sai. Arquivos citados: nova migration e `src/pages/Auth.tsx`. Passo a passo no anexo de E010.
- **Escopo — fazer:** 1) escrever a migration e o ajuste de `src/pages/Auth.tsx` conforme o anexo; 2) descrever na PR o plano de volta; 3) deixar a PR aberta para aprovação.
- **Escopo — NÃO fazer:** aplicar em produção; mexer em 2FA ou recuperação de senha.
- **Arquivos/objetos esperados:** `supabase/migrations/<nova>.sql`, `src/pages/Auth.tsx`
- **Checklist de conclusão:**
  - [ ] PR aberta com a migration, o diff de `src/pages/Auth.tsx` e o plano de volta
  - [ ] Revisão contra o anexo de E010 registrada na PR (sem expor o detalhe)
  - [ ] Estado anterior registrado na PR (definição atual das funções, tabelas e policies que a migration altera)
  - [ ] PR não mergeada: só entra com aprovação humana registrada (quem/quando), em E013
- **Evidência a anexar:** link da PR.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E013 — R2: aplicar o bloqueio novo e provar
- **Rastreio:** AT-R2 · AT-02-A3 · AT-02-C2
- **Onda / ordem:** Onda 1 · depois de E012, E009 · paralelizável com E015
- **Objetivo de negócio:** senha errada conta também fora da tela; um terceiro não bloqueia a conta de alguém.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** critério de aceite da ação R2 na auditoria (dimensão 2).
- **Escopo — fazer:** 1) registrar a aprovação; 2) registrar o estado anterior das funções e tabelas tocadas; 3) aplicar a migration e ligar o CAPTCHA no serviço de login; 4) mesclar a PR de E012; 5) repetir os dois testes do critério de aceite.
- **Escopo — NÃO fazer:** apagar as tabelas antigas de tentativa (E187).
- **Arquivos/objetos esperados:** migration de E012; configuração de Auth do projeto
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Backup/estado anterior registrado (definição das funções e policies tocadas)
  - [ ] Migration aplicada em produção (registro no histórico de migrations)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: tentativas erradas pela API contam e bloqueiam; conta de terceiro não é bloqueada por quem não é o dono (saídas anexadas, sem expor o método)
  - [ ] Inventário atualizado: AT-R2, AT-02-A3 → resolvido (E012, E013)
- **Evidência a anexar:** registro da aprovação, id do deploy, saídas dos dois testes.
- **Rollback:** reaplicar as definições registradas no estado anterior e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E014 — R3: preparar a entrada controlada do que hoje se grava sem login
- **Rastreio:** AT-R3 · AT-16-A6 · AT-16-C4 · AT-19-E1
- **Onda / ordem:** Onda 1 · depois de E010 · paralelizável com E011, E012
- **Objetivo de negócio:** ninguém enche o banco nem injeta conteúdo em e-mail da empresa sem estar logado.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** auditoria, dimensão 16, achado 6 e ação "Limitar o que se grava sem login (R3)": os envios passam por função com CAPTCHA, limite por IP e campos fixos; todo texto é tratado antes de entrar em e-mail. Quais tabelas e qual campo: ⚠ conforme o anexo de E010.
- **Escopo — fazer:** 1) escrever a função de entrada e a migration que fecha a gravação direta; 2) tratar o texto antes do e-mail na edge indicada no anexo; 3) deixar a PR aberta com plano de volta.
- **Escopo — NÃO fazer:** aplicar em produção; mudar o formulário além do necessário para chamar a função.
- **Arquivos/objetos esperados:** `supabase/migrations/<nova>.sql`, edge e formulário indicados no anexo (⚠ confirmar)
- **Checklist de conclusão:**
  - [ ] PR aberta com migration, ajuste da edge, ajuste do formulário e plano de volta
  - [ ] Revisão contra o anexo de E010 registrada na PR (sem expor o detalhe)
  - [ ] Estado anterior registrado na PR (policies e grants atuais das tabelas tocadas e versão publicada da edge)
  - [ ] PR não mergeada: só entra com aprovação humana registrada (quem/quando), em E015
- **Evidência a anexar:** link da PR.
- **Rollback:** fechar a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E015 — R3: aplicar e provar
- **Rastreio:** AT-R3 · AT-16-A6 · AT-16-C4 · AT-19-E1
- **Onda / ordem:** Onda 1 · depois de E014, E009 · paralelizável com E013
- **Objetivo de negócio:** gravação sem login só pelo caminho controlado.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** critério de aceite da ação R3 na auditoria (dimensão 16): gravação direta sem login devolve 401 ou 403; o quarto pedido em uma hora é recusado; HTML aparece como texto.
- **Escopo — fazer:** 1) registrar a aprovação e o estado anterior das policies tocadas; 2) aplicar a migration; 3) publicar a edge; 4) mesclar a PR de E014; 5) repetir os três testes do critério de aceite.
- **Escopo — NÃO fazer:** apagar dados já gravados nessas tabelas.
- **Arquivos/objetos esperados:** migration e edge de E014
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Backup/estado anterior registrado (policies e grants das tabelas tocadas)
  - [ ] Migration aplicada em produção e edge publicada (versão registrada)
  - [ ] PR mergeada e deploy `READY` no commit do merge (id)
  - [ ] Em produção: gravação direta sem login → 401 ou 403; quarto pedido em uma hora → recusado; HTML enviado aparece como texto no e-mail
  - [ ] Inventário atualizado: AT-R3, AT-16-A6 → resolvido (E014, E015)
- **Evidência a anexar:** registro da aprovação, id do deploy, saídas dos três testes.
- **Rollback:** reaplicar as policies registradas no estado anterior, publicar a versão anterior da edge e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
