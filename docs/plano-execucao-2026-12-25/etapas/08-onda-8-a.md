# Onda 8 (parte A) — E171 a E180

> Limpeza: dependências, arquivos versionados por engano, índices, funções mortas e cabeçalhos de segurança. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E171 — Um arquivo de travamento de dependências só
- **Rastreio:** AT-05-A6 · AT-05-C7 · AT-12-A3
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E172, E176, E180
- **Objetivo de negócio:** correção de segurança em biblioteca deixa de precisar ser feita duas vezes.
- **Tipo:** config · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D21
- **Contexto mínimo (fonte):** dimensão 5, achado 6: três lockfiles (`package-lock.json`, `bun.lock`, `bun.lockb`); `bun.lockb` parou em 13/08/2026 e as versões divergem. Ação: apagar os dois do bun "depois de confirmar que o editor do Lovable não os exige" (essa confirmação é D21).
- **Escopo — fazer:** 1) com D21 confirmada, apagar `bun.lock` e `bun.lockb`; 2) registrar a decisão no ADR de gerenciador de pacotes (E140).
- **Escopo — NÃO fazer:** apagar sem a confirmação; trocar de gerenciador.
- **Arquivos/objetos esperados:** `bun.lock`, `bun.lockb`, `docs/adr/`
- **Checklist de conclusão:**
  - [ ] Confirmação de D21 registrada (quem/quando)
  - [ ] `git ls-files | rg -c "bun.lock"` → 0
  - [ ] `npm ci` e `npm run build` → sem erro; PR mergeada e deploy `READY` (id)
  - [ ] Em produção: o site abre (captura)
  - [ ] Inventário atualizado: AT-05-A6, AT-05-C7, AT-12-A3 → resolvido (E171)
- **Evidência a anexar:** link da PR, id do deploy.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E172 — Tirar do repositório o que não devia estar versionado
- **Rastreio:** AT-08-C5 · AT-08-E8
- **Onda / ordem:** Onda 8 · depois de E082 · paralelizável com E171, E176, E180
- **Objetivo de negócio:** arquivos temporários de ferramenta deixam de ir para um repositório público.
- **Tipo:** config · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 8: "`supabase/.temp/` e `.claude/scheduled_tasks.lock` versionados; `.gitignore` não cobre `.env` nem `supabase/.temp`" (reconferido em `b92a7a9`). Ação "Limpar o que não devia estar versionado"; aceite: `git ls-files supabase/.temp` vazio. O `.env` continua versionado de propósito (só valores públicos de homologação desde E082).
- **Escopo — fazer:** 1) `git rm --cached` de `supabase/.temp/` e `.claude/scheduled_tasks.lock`; 2) incluir os dois caminhos e `.env.local` no `.gitignore`; 3) guard que falha se `.env` tiver variável que não comece por `VITE_`.
- **Escopo — NÃO fazer:** reescrever o histórico do git; remover o `.env` público sem decisão sobre o fluxo do Lovable.
- **Arquivos/objetos esperados:** `.gitignore`, `supabase/.temp/`, `.claude/scheduled_tasks.lock`, guard em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] `git ls-files supabase/.temp .claude/scheduled_tasks.lock` → vazio
  - [ ] `npm run guards` → 0 falhas, com o guard do `.env`
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-08-C5, AT-08-E8 → resolvido (E019, E172)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E173 — Dependências de produção em ordem e conferência no CI
- **Rastreio:** AT-16-A3 · AT-16-C3 · AT-12-E7 · AT-12-C3
- **Onda / ordem:** Onda 8 · depois de E171 · paralelizável com E172, E176, E180
- **Objetivo de negócio:** biblioteca com falha conhecida deixa de chegar ao colaborador sem ninguém ver.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16, achado 3, e dimensão 12: 34 pacotes vulneráveis em 25/12 (as que chegam ao usuário incluem `react-router-dom` 6.30.1); `vitest`, `jsdom`, `@playwright/test` e `@testing-library/*` em `dependencies` (reconferido em `b92a7a9`). Ação: atualizar `react-router-dom` dentro da versão 6; mover as bibliotecas de teste para `devDependencies`; `npm audit --omit=dev --audit-level=high` no `guardas.yml`.
- **Escopo — fazer:** 1) mover as bibliotecas de teste; 2) atualizar `react-router-dom` dentro da versão 6; 3) passo de `npm audit` no CI (vermelho com alta ou crítica de produção).
- **Escopo — NÃO fazer:** subir versão maior de qualquer biblioteca (E174, E175).
- **Arquivos/objetos esperados:** `package.json`, `package-lock.json`, `.github/workflows/guardas.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o workflow
  - [ ] Estado anterior registrado (saída de `npm audit --omit=dev` antes)
  - [ ] `npm ci && npm test && npm run build` → sem erro
  - [ ] Run da `main` com o passo de auditoria (link); pendências que restarem listadas com a etapa que as fecha (E174, E175)
  - [ ] PR mergeada e deploy `READY` (id); em produção a navegação entre telas funciona (captura)
- **Evidência a anexar:** link da PR, do run e saídas do `npm audit`.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E174 — Atualizar a biblioteca do PDF do certificado
- **Rastreio:** AT-16-A3 · AT-16-C3 · AT-12-C3
- **Onda / ordem:** Onda 8 · depois de E173 · paralelizável com E176, E177, E180
- **Objetivo de negócio:** o certificado em PDF sai de uma versão com falha conhecida sem mudar de aparência.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16: `jspdf` 3.0.4 (`package.json`, reconferido) é usado só para texto e tabela no navegador (`src/lib/certificatePdf.ts:62`). Ação: `jspdf` para 4.2.1 com teste do certificado (salto de versão maior: avisar na PR).
- **Escopo — fazer:** 1) teste que gera o PDF e confere nome, curso e código, escrito antes da troca; 2) atualizar a biblioteca; 3) comparar o PDF antes e depois.
- **Escopo — NÃO fazer:** mudar o desenho do certificado.
- **Arquivos/objetos esperados:** `package.json`, `package-lock.json`, `src/lib/certificatePdf.ts`, teste novo
- **Checklist de conclusão:**
  - [ ] Teste do PDF passa antes e depois da troca (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: baixar o certificado de uma conta de teste abre com nome, curso e código (PDF anexado)
- **Evidência a anexar:** link da PR, id do deploy, PDFs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E175 — Atualizar as ferramentas de build e de teste por etapas
- **Rastreio:** AT-12-C3 · AT-16-C3
- **Onda / ordem:** Onda 8 · depois de E174 · paralelizável com E176, E177, E180
- **Objetivo de negócio:** a auditoria de dependências de produção fica sem alta nem crítica.
- **Tipo:** config · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Atualizar bibliotecas por etapas" (dimensão 12): primeiro correções dentro da versão atual; depois `jspdf` 4 e Vite, cada uma na sua PR. Aceite: `npm audit --omit=dev` sem alta nem crítica. As críticas de 25/12 em `vite`, `vitest` e `tinypool` são de ferramentas de desenvolvimento.
- **Escopo — fazer:** 1) uma PR com as correções dentro das versões atuais; 2) uma PR para o Vite; 3) uma PR para o vitest; cada uma com build, testes e os 6 fluxos de navegador.
- **Escopo — NÃO fazer:** juntar duas versões maiores na mesma PR; usar `--force`.
- **Arquivos/objetos esperados:** `package.json`, `package-lock.json`, `vite.config.ts`, `vitest.config.ts`
- **Checklist de conclusão:**
  - [ ] `npm audit --omit=dev --audit-level=high` → exit 0
  - [ ] Cada PR mergeada com CI verde (links) e deploy `READY` no último commit (id)
  - [ ] Em produção: login, aula, quiz e certificado funcionam (capturas)
  - [ ] Inventário atualizado: AT-16-A3, AT-16-C3, AT-12-C3, AT-12-E7 → resolvido (E056, E173 a E175)
- **Evidência a anexar:** links das PRs, id do deploy, saída do `npm audit`.
- **Rollback:** reverter a PR da biblioteca com problema.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E176 — Índices que faltam e índices em dobro
- **Rastreio:** AT-04-A3 · AT-04-C3 · AT-BK-6
- **Onda / ordem:** Onda 8 · depois de E130 · paralelizável com E171, E173, E180
- **Objetivo de negócio:** o sistema não fica lento quando houver milhares de registros de progresso.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 4: 37 chaves estrangeiras sem índice de apoio (entre elas `user_lesson_progress.lesson_id` e `.course_id`, `user_course_progress.course_id`, `user_quiz_attempts.quiz_id`, `certificates.course_id`) e 8 pares de índices idênticos. Aceite: 0 FK sem índice nas tabelas de progresso, tentativa e certificado; 0 pares idênticos.
- **Escopo — fazer:** 1) listar no banco as chaves sem índice e os pares idênticos (as chaves criadas em E130 entram na conta); 2) migration que cria os que faltam e remove os duplicados; 3) inversa; 4) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** remover índice que sustenta restrição de unicidade.
- **Arquivos/objetos esperados:** nova migration (índices listados na PR)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (lista de índices antes)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Consulta de FK sem índice → 0 nas tabelas de progresso, tentativa e certificado; pares idênticos → 0 (saídas anexadas)
  - [ ] Inventário atualizado: AT-04-C3, AT-BK-6 → resolvido (E176)
- **Evidência a anexar:** links dos runs e consultas.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E177 — Regras de acesso avaliadas uma vez por consulta
- **Rastreio:** AT-04-A3 · AT-04-C4
- **Onda / ordem:** Onda 8 · depois de E124, E176 · paralelizável com E171, E173, E180
- **Objetivo de negócio:** as regras de permissão deixam de custar uma chamada por linha lida.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 4: 184 policies chamam `auth.uid()` direto e nenhuma usa `(select auth.uid())`. Ação: trocar nas 184 com `alter policy`, por migration gerada por script. Aceite: `EXPLAIN` mostra `InitPlan` e a contagem de policies diretas é 0.
- **Escopo — fazer:** 1) script que gera a migration a partir das policies atuais; 2) inversa gerada do mesmo jeito; 3) a suíte de `supabase/tests/` inteira precisa continuar verde; 4) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** mudar a lógica de qualquer policy; editar policy à mão.
- **Arquivos/objetos esperados:** script em `scripts/`, nova migration (policies de `public`)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (exportação das policies antes)
  - [ ] `supabase test db` → 0 falhas no CI da PR (link)
  - [ ] Migration aplicada (run); contagem de policies com `auth.uid()` direto → 0 (consulta anexada)
  - [ ] `EXPLAIN` de uma leitura de progresso mostra `InitPlan` (saída anexada)
  - [ ] Inventário atualizado: AT-04-A3, AT-04-C4 → resolvido (E176, E177)
- **Evidência a anexar:** links dos runs e consultas.
- **Rollback:** aplicar a migration inversa gerada.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E178 — Remover a função que executa SQL livre
- **Rastreio:** AT-04-A4 · AT-04-C5 · AT-16-A1
- **Onda / ordem:** Onda 8 · depois de E062, E090 · paralelizável com E171, E173, E180
- **Objetivo de negócio:** deixa de existir no banco uma porta que executa qualquer comando.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 4, achado 4: `mcp_exec` (SQL livre) não tem chamador no código e "merece remoção, não só revogação"; ação: "`mcp_exec` não existe e nenhum conector dele depende (confirmar antes)". Ela aceitava chamada de qualquer logado até 25/11 (`supabase/migrations/20261125183000`).
- **Escopo — fazer:** 1) confirmar com o dono quais conectores de agentes ainda usam a função e migrá-los para o caminho de E090 ou para leitura pela API de gestão; 2) migration `drop function`; 3) inversa com a definição atual; 4) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** remover antes da confirmação; recriar a função com outro nome.
- **Arquivos/objetos esperados:** nova migration (função `public.mcp_exec`); `scripts/inventario/comparar-banco.mjs` (já sem a isenção desde E061)
- **Checklist de conclusão:**
  - [ ] Confirmação do dono sobre os conectores registrada (quem/quando) e aprovação para remover
  - [ ] Estado anterior registrado (definição e grants da função)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] `select count(*) from pg_proc where proname = 'mcp_exec'` → 0 (saída anexada)
  - [ ] Detector de E062 roda sem acusar a função (link do run)
  - [ ] Inventário atualizado: AT-04-A4 → parcial (demais funções em E179)
- **Evidência a anexar:** links dos runs e consulta.
- **Rollback:** aplicar a migration inversa (recria a função com os grants anteriores).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E179 — Remover as demais funções mortas do banco
- **Rastreio:** AT-04-A4 · AT-04-C5 · INV-F-01
- **Onda / ordem:** Onda 8 · depois de E178 · paralelizável com E171, E173, E180
- **Objetivo de negócio:** o banco fica só com o que é usado, mais fácil de auditar.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 4, achado 4: `get_user_permissions`, `has_permission`, `get_recommended_courses` e `check_rate_limit` não têm chamador no código. `inventario/ia/INDEX.md` lista 14 funções "sem uso no código"; várias delas são chamadas por gatilho ou rotina agendada dentro do banco (⚠ confirmar na execução, uma a uma).
- **Escopo — fazer:** 1) para cada uma das 14, procurar chamadas em gatilhos, policies, outras funções e jobs; 2) migration que remove só as sem nenhum chamador; 3) inversa; 4) marcar no inventário as que ficam, com o chamador; 5) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** remover função usada por gatilho ou job; remover `has_role`; remover `get_user_permissions` e `has_permission` antes de E187 decidir o destino das tabelas de permissão (se saírem, saem lá).
- **Arquivos/objetos esperados:** nova migration (funções listadas na PR); geradores do inventário
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Tabela das 14 funções × chamador encontrado × destino, na PR (estado anterior incluído)
  - [ ] `supabase test db` → 0 falhas; migration aplicada (run) e PR mergeada (link)
  - [ ] Rotinas agendadas respondem 2xx no ciclo seguinte (`cron_http_log`)
  - [ ] Inventário atualizado: AT-04-A4, AT-04-C5, INV-F-01 → resolvido (E178, E179)
- **Evidência a anexar:** links dos runs, tabela e consulta.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E180 — Cabeçalho de segurança sem script embutido liberado
- **Rastreio:** AT-16-C8 · AT-16-E7
- **Onda / ordem:** Onda 8 · depois de E154 · paralelizável com E171, E173, E176
- **Objetivo de negócio:** um script injetado por terceiro deixa de executar no navegador do colaborador.
- **Tipo:** config · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 16: `script-src` com `'unsafe-inline'` (`vercel.json:8`; reconferido em `b92a7a9` na linha 7). Ação "Endurecer CSP e avatares": trocar `'unsafe-inline'` de `script-src` pelo hash do único script embutido (`index.html:51`) e limitar `img-src` aos hosts usados. Aceite: script injetado não executa; as imagens seguem abrindo.
- **Escopo — fazer:** 1) calcular o hash do script embutido e pôr no cabeçalho; 2) listar os hosts de imagem em uso e restringir `img-src`; 3) testar numa prévia todas as telas com imagem e vídeo; 4) guard que recalcula o hash e falha se o script mudar sem atualizar o cabeçalho.
- **Escopo — NÃO fazer:** mexer em `style-src`; restringir CORS das funções (sem ação na auditoria).
- **Arquivos/objetos esperados:** `vercel.json`, `index.html`, guard em `scripts/ci/`
- **Checklist de conclusão:**
  - [ ] `rg -n "script-src[^;]*unsafe-inline" vercel.json` → 0 ocorrências
  - [ ] Prévia: console sem erro de CSP em login, catálogo, aula, ranking e admin (capturas)
  - [ ] PR mergeada e deploy `READY` (id); em produção um script embutido de teste é bloqueado (captura do console)
  - [ ] Inventário atualizado: AT-16-E7 → resolvido (E180); AT-16-C8 → parcial (avatares em E181)
- **Evidência a anexar:** link da PR, id do deploy, capturas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
