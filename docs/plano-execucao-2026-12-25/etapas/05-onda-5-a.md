# Onda 5 (parte A) — E081 a E087

> Raiz: ambiente de teste separado, banco que renasce do repositório e backup. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E081 — Criar o projeto de homologação com dados fictícios
- **Rastreio:** AT-08-A2 · AT-08-C2 · AT-F0-05 · AT-DON-5
- **Onda / ordem:** Onda 5 · depois de E033 · paralelizável com E083, E086
- **Objetivo de negócio:** testes e prévias deixam de mexer nos dados reais dos colaboradores.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo (fonte):** dimensão 8, achado 2: "não existe ambiente de teste do banco. Preview e agentes trabalham sobre os dados reais"; os testes de regra são feitos em produção "com ROLLBACK" (procedimento oficial em `docs/agentes/banco.md:50-52`). Ação "Criar projeto de homologação": custo/arquitetura, decisão do dono.
- **Escopo — fazer:** 1) com D05 aprovada, criar o segundo projeto de banco; 2) carregar a estrutura atual (a partir do retrato de produção, até E083 existir); 3) criar dados fictícios: 2 alunos, 1 admin, 2 cursos com aulas e quiz; 4) publicar as 13 edges nele.
- **Escopo — NÃO fazer:** copiar dado real de colaborador; apontar a produção para o projeto novo.
- **Arquivos/objetos esperados:** projeto de homologação (banco, edges, secrets próprios)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com o custo mensal aceito
  - [ ] Estado anterior registrado (um único projeto de banco)
  - [ ] Projeto de homologação responde e lista as 13 edges (saída anexada)
  - [ ] `select count(*)` em `profiles` de homologação = número de contas fictícias criadas (nenhuma real)
  - [ ] Referência do projeto registrada em `docs/agentes/banco.md` sem nenhuma chave (PR mergeada)
- **Evidência a anexar:** saídas das consultas e link da PR.
- **Rollback:** pausar ou apagar o projeto de homologação (confirmar com o dono antes de apagar).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E082 — Prévias e desenvolvimento apontam para homologação
- **Rastreio:** AT-08-A2 · AT-08-C2 · AT-F0-05
- **Onda / ordem:** Onda 5 · depois de E081 · paralelizável com E083, E086
- **Objetivo de negócio:** um cadastro de teste feito numa prévia não aparece mais em produção.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo (fonte):** dimensão 8: "`.env` versionado com as 3 variáveis `VITE_SUPABASE_*`, e a Vercel não tem nenhuma `VITE_*`. Todo preview fala com o banco de produção". Ação: variáveis `VITE_*` por ambiente na Vercel e `.env` só com valores de homologação. Aceite: cadastro feito num preview não aparece em produção.
- **Escopo — fazer:** 1) criar na Vercel as `VITE_SUPABASE_*` de produção (ambiente Production) e de homologação (Preview e Development); 2) trocar o `.env` versionado para os valores públicos de homologação; 3) publicar produção e uma prévia e conferir para onde cada uma aponta.
- **Escopo — NÃO fazer:** colocar chave de servidor em variável `VITE_*`; mexer no fluxo do Lovable sem registrar o efeito (⚠ confirmar na execução se o editor do Lovable lê o `.env`).
- **Arquivos/objetos esperados:** variáveis do projeto na Vercel; `.env`; `docs/agentes/lovable-vercel.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (conteúdo público do `.env` e lista de variáveis antes)
  - [ ] Deploy de produção `READY` falando com o projeto oficial (requisição de rede observada)
  - [ ] Cadastro de teste feito numa prévia aparece só em homologação (duas consultas anexadas)
  - [ ] `docs/agentes/lovable-vercel.md` atualizado; PR mergeada (link)
  - [ ] Inventário atualizado: AT-08-A2, AT-08-C2, AT-F0-05 → resolvido (E081, E082)
- **Evidência a anexar:** ids dos deploys, consultas, link da PR.
- **Rollback:** restaurar o `.env` anterior e apagar as variáveis criadas.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E083 — Linha de base das migrations: o banco volta a nascer do repositório
- **Rastreio:** AT-04-A1 · AT-04-C1 · AT-08-A3 · AT-08-C3
- **Onda / ordem:** Onda 5 · depois de E004, E064 · paralelizável com E081, E082, E086
- **Objetivo de negócio:** se o projeto de banco se perder, dá para subir outro igual a partir do código.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 8, achado 3: "recriação do banco quebra na 5ª migration" — `20251224134827...:35` usa `'admin'::app_role`, e o tipo só nasce em `20261125150600`, a 53ª de 102. Ação: gerar um baseline (`supabase db dump --schema public > 20251224000000_baseline.sql`) e mover o histórico para `supabase/migrations_historico/`. Aceite: `db reset` termina e o inventário do banco local é igual ao `banco.json`.
- **Escopo — fazer:** 1) gerar o baseline a partir da produção (somente leitura), depois de E064 garantir que nada está pendente; 2) mover as migrations antigas para `supabase/migrations_historico/`; 3) rodar `supabase start && supabase db reset` localmente; 4) comparar o banco local com `inventario/estado/banco.json`; 5) abrir a PR sem tocar a produção.
- **Escopo — NÃO fazer:** alterar o ledger de produção (E084); incluir dado de usuário ou valor do Vault no baseline.
- **Arquivos/objetos esperados:** `supabase/migrations/20251224000000_baseline.sql`, `supabase/migrations_historico/`, geradores do inventário que leem a pasta de migrations
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a leitura de produção e para a reorganização
  - [ ] Estado anterior registrado (lista dos 102 arquivos e commit)
  - [ ] `supabase db reset` local termina sem erro (saída anexada)
  - [ ] Comparação banco local × `banco.json`: 0 diferenças em tabelas, policies e funções (saída anexada)
  - [ ] `rg -n "eyJ" supabase/migrations/20251224000000_baseline.sql` → 0 ocorrências
  - [ ] `npm run inventario:check` e `npm run guards` → passam; PR mergeada (link)
- **Evidência a anexar:** link da PR e saídas dos comandos.
- **Rollback:** reverter a PR (a produção não foi tocada).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E084 — Alinhar o registro de migrations de produção com o repositório
- **Rastreio:** AT-08-A4 · AT-04-E2 · AT-05-C4
- **Onda / ordem:** Onda 5 · depois de E083 · paralelizável com E082, E086, E087
- **Objetivo de negócio:** a ferramenta oficial de migração volta a poder ser usada sem reaplicar o que já existe.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 8, achado 4: ledger com 49 registros, último de 27/07/2026, contra 102 arquivos (`inventario/estado/banco.json:835-836`); "`supabase db push` tentaria reaplicar cerca de 53 arquivos". Ação: `supabase migration repair --status applied`.
- **Escopo — fazer:** 1) salvar o conteúdo atual do ledger; 2) marcar o baseline como aplicado em produção e em homologação; 3) conferir `supabase migration list`.
- **Escopo — NÃO fazer:** executar SQL de estrutura; rodar `db push`.
- **Arquivos/objetos esperados:** `supabase_migrations.schema_migrations` (produção e homologação)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Backup do ledger anterior registrado (exportação das linhas anexada)
  - [ ] `supabase migration list` → local e remoto sem diferença (saída anexada)
  - [ ] `supabase db push --dry-run` → nada a aplicar
  - [ ] Inventário atualizado: AT-08-A4, AT-04-E2 → resolvido (E083, E084)
- **Evidência a anexar:** saídas dos comandos.
- **Rollback:** restaurar as linhas do ledger a partir da exportação.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E085 — CI recria o banco do zero e compara com o retrato
- **Rastreio:** AT-04-C1 · AT-08-C3
- **Onda / ordem:** Onda 5 · depois de E054, E083 · paralelizável com E084, E086, E087
- **Objetivo de negócio:** migration que quebra a recriação do banco é barrada antes de entrar.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação "Fazer as migrations rodarem do zero": "no CI executar `supabase start && supabase db reset`". Aceite da dimensão 4: banco vazio + migrations = `inventario/estado/banco.json` em tabelas, policies e funções.
- **Escopo — fazer:** 1) job novo que sobe o banco local, roda `db reset` e compara com `banco.json`; 2) PR de prova com migration inválida.
- **Escopo — NÃO fazer:** rodar pgTAP (E091); publicar em produção (E090).
- **Arquivos/objetos esperados:** `.github/workflows/guardas.yml` ou workflow novo em `.github/workflows/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o CI
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] Run da PR: `db reset` termina e a comparação dá 0 diferenças (log)
  - [ ] PR de prova com migration que referencia tipo inexistente → vermelha (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-04-A1, AT-04-C1, AT-08-A3, AT-08-C3 → resolvido (E083 a E085)
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E086 — Tirar o endereço do projeto de dentro das rotinas agendadas
- **Rastreio:** AT-08-C4 · AT-08-E4
- **Onda / ordem:** Onda 5 · depois de E043 · paralelizável com E081, E083, E087
- **Objetivo de negócio:** um banco restaurado em outro projeto não dispara webhook e push contra a produção.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 8, evidência: "URL do projeto fixa dentro dos crons (`20261126193000`, `20261129171000:48`, `20261129090000:281`)". Ação: guardar a URL no Vault (`functions_base_url`) e montar o endereço a partir dela. Aceite: nenhum `cron.job.command` contém o ref do projeto.
- **Escopo — fazer:** 1) migration que cria o segredo `functions_base_url` no Vault (valor informado na aplicação, fora do arquivo) e recria os jobs lendo dele; 2) aplicar em homologação quando existir e em produção pelo caminho de D04.
- **Escopo — NÃO fazer:** mudar horários dos jobs; escrever o segredo dos crons no arquivo.
- **Arquivos/objetos esperados:** nova migration; jobs do `pg_cron`; segredo `functions_base_url` no Vault
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (comando atual de cada job)
  - [ ] `select count(*) from cron.job where command like '%ywsblgsikhiscvpmopkp%'` → 0
  - [ ] Depois de um ciclo, `cron_http_log` mostra respostas 2xx dos jobs recriados (consulta anexada)
  - [ ] PR mergeada (link)
  - [ ] Inventário atualizado: AT-08-C4, AT-08-E4 → resolvido (E086)
- **Evidência a anexar:** link da PR e consultas.
- **Rollback:** migration inversa que recria os jobs com os comandos registrados.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E087 — Backup diário cifrado do banco, fora do provedor
- **Rastreio:** AT-08-A1 · AT-08-C1 · AT-NA-2 · AT-DON-3
- **Onda / ordem:** Onda 5 · depois de E005 · paralelizável com E081, E083, E086
- **Objetivo de negócio:** um apagão ou um `DELETE` errado deixa de significar perder cursos, certificados e histórico.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo (fonte):** dimensão 8, achado 1 (crítico): "sem prova de backup e de restauração". Ação: workflow `.github/workflows/backup-banco.yml` com dump cifrado enviado a bucket privado, retenção de 30 dias + 12 mensais, falhando se o tamanho cair abaixo de 50% do anterior. A auditoria avisa: o repositório é público e artefato de Actions pode ser baixado por qualquer conta, então o dump nunca vai para artefato. Precisa da senha do banco como secret, com o dono.
- **Escopo — fazer:** 1) o dono cria o bucket privado e o par de chaves de cifragem (a chave privada fica só com ele); 2) o dono cadastra os secrets; 3) workflow diário com dump cifrado e envio ao bucket; 4) primeira execução manual.
- **Escopo — NÃO fazer:** subir o dump como artefato ou para o repositório; imprimir a URL do banco em log; guardar a chave privada em secret do GitHub.
- **Arquivos/objetos esperados:** `.github/workflows/backup-banco.yml`; bucket privado; secrets de Actions (nomes)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com custo do bucket aceito
  - [ ] Estado anterior registrado (nenhuma rotina de backup; plano do provedor lido em E005)
  - [ ] Run manual verde e arquivo do dia presente no bucket (listagem com nome e tamanho)
  - [ ] O run não publica artefato (página do run sem artefatos) e o log não contém a URL do banco
  - [ ] PR do workflow mergeada (link)
- **Evidência a anexar:** link do run, listagem do bucket, link da PR.
- **Rollback:** desativar o workflow e remover os secrets; os arquivos do bucket ficam até o dono decidir.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
