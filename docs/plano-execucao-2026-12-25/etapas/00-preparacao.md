# Preparação — E001 a E005

> Parte do [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md). Leia antes as "Regras globais de execução" do plano. O estado de cada etapa vive em `plano_200_etapas.csv`.

### E001 — Revalidar o commit auditado contra a `main` de hoje
- **Rastreio:** AT-F0-04
- **Onda / ordem:** Preparação · depois de — · paralelizável com E002, E003
- **Objetivo de negócio:** nenhuma etapa parte de evidência vencida.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** a auditoria foi fechada sobre `a974e3e`; em 31/12/2026 a `main` estava em `b92a7a9` e, em `src/`, só `src/pages/Catalog.tsx`, `src/pages/LearningPaths.tsx` e `src/pages/Playbooks.tsx` tinham mudado (PR #160, que a auditoria declara não ter avaliado).
- **Escopo — fazer:** 1) rodar `git log a974e3e..origin/main --stat`; 2) listar os arquivos de `src/`, `supabase/` e `.github/` tocados desde então; 3) marcar `🔄 revalidar` no CSV em toda etapa cujo campo "Arquivos/objetos esperados" cite um deles.
- **Escopo — NÃO fazer:** reauditar o sistema; corrigir o que encontrar.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Saída de `git log a974e3e..origin/main --stat` anexada
  - [ ] Etapas marcadas `🔄 revalidar` registradas no CSV (lista pode ser vazia, com a prova)
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir para E002)
- **Evidência a anexar:** saída do comando e diff do CSV.
- **Rollback:** reverter a PR do CSV.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E002 — Confirmar acessos e ferramentas dos executores
- **Rastreio:** AT-NA-1 · AT-NA-2
- **Onda / ordem:** Preparação · depois de — · paralelizável com E001, E003
- **Objetivo de negócio:** saber, antes de começar, o que os agentes conseguem fazer sozinhos e o que depende do dono.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** a auditoria registra que os conectores Supabase disponíveis não alcançam o projeto de produção (`supabase/config.toml:1`) e que painel do Lovable Cloud, secrets das edges e Resend não foram lidos (seção "Não auditável"). `AGENTS.md` diz que sem conector não há SQL por agente.
- **Escopo — fazer:** 1) testar escrita no GitHub pelo conector indicado em `AGENTS.md`; 2) testar leitura do projeto na Vercel; 3) testar leitura do banco de produção (conector, Management API ou SQL Editor pelo dono); 4) testar leitura dos nomes de secrets das edges; 5) registrar uma tabela recurso → acesso (sim/não) → quem.
- **Escopo — NÃO fazer:** criar token, secret ou conector; escrever em banco; usar conector de outro sistema.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela recurso → acesso → quem registrada no plano (GitHub, Vercel, banco, secrets das edges, Resend, painel de Auth)
  - [ ] Para cada "não", a etapa que fica bloqueada está marcada `⛔ bloqueada — sem acesso` no CSV
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir para E004 e E005)
- **Evidência a anexar:** resposta de cada teste de acesso (sem valores de segredo).
- **Rollback:** reverter a PR do registro.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E003 — Ler as restrições do dono e fixar a regra provisória de banco
- **Rastreio:** AT-07-A2
- **Onda / ordem:** Preparação · depois de — · paralelizável com E001, E002
- **Objetivo de negócio:** nenhum agente aplica mudança em banco de produção sem autorização por causa de guia contraditório.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D04 (a regra definitiva é escrita em E030)
- **Contexto mínimo (fonte):** três regras diferentes para mexer no banco: `docs/agentes/banco.md:11` (DDL só o dono), `docs/agentes/banco.md:34-41` (agente aplica DDL pela Management API) e `AGENTS.md:91` (sem conector não há SQL por agente). `AGENTS.md` também lista o que exige "chame o dono".
- **Escopo — fazer:** 1) ler `AGENTS.md`, `docs/agentes/banco.md`, `docs/agentes/github-ci.md` e `docs/agentes/lovable-vercel.md`; 2) registrar no plano que, até E030, vale a regra mais restritiva: leitura liberada, DDL e escrita em produção só com o sim do dono registrado.
- **Escopo — NÃO fazer:** editar os guias (é E029 a E031); decidir a regra definitiva.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/PLANO_200_ETAPAS.md` (seção "Achados fora de escopo" ou registro de execução)
- **Checklist de conclusão:**
  - [ ] As três passagens contraditórias estão citadas com arquivo e linha conferidos na `main` atual
  - [ ] Regra provisória registrada no plano com data
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir; E030 fecha AT-07-A2)
- **Evidência a anexar:** trechos citados e link da PR do registro.
- **Rollback:** reverter a PR do registro.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E004 — Tirar um retrato novo do banco de produção
- **Rastreio:** AT-NA-1 · AT-04-E2 · AT-08-A5 · OBS-PROG-01
- **Onda / ordem:** Preparação · depois de E002 · paralelizável com E005
- **Objetivo de negócio:** o plano deixa de depender de uma foto de 28/11 para decidir o que aplicar no banco.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (precisa do acesso confirmado em E002)
- **Contexto mínimo (fonte):** `inventario/estado/banco.json` é de 28/11/2026. A auditoria não conseguiu confirmar se as migrations `20261227163000_cron_so_chama_com_fila.sql` e `20261227170000_push_chave_publica_do_cofre.sql` foram aplicadas, registra o ledger com 49 registros para 102 arquivos e `mcp_exec` viva em produção. A PR #147 (com a segunda migration) foi mesclada em 30/12 embora o `progress.txt` mandasse deixá-la aberta para o dono.
- **Escopo — fazer:** 1) rodar `scripts/inventario/banco.sql` (somente leitura) no projeto de produção; 2) gerar `inventario/estado/banco.json` com `node scripts/inventario/gerar-banco.mjs --entrada <arquivo>`; 3) responder: as duas migrations de 27/12 estão aplicadas? quantos registros tem o ledger? `mcp_exec` existe? quantos certificados, tentativas de quiz e progressos existem hoje?
- **Escopo — NÃO fazer:** qualquer escrita, `ROLLBACK` de teste ou correção no banco.
- **Arquivos/objetos esperados:** `inventario/estado/banco.json`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a leitura em produção
  - [ ] `inventario/estado/banco.json` regenerado com a data do dia e mesclado por PR
  - [ ] As quatro respostas acima estão registradas no plano
  - [ ] Resultado registrado no plano + decisão de fluxo (migration de push não aplicada → E064 trata; há certificado ou tentativa real → E094 e E102 ganham passo de preservação de dados)
- **Evidência a anexar:** link da PR do `banco.json` e as quatro respostas.
- **Rollback:** reverter a PR do `banco.json`.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E005 — Registrar o estado da Vercel, dos secrets das edges e do GitHub
- **Rastreio:** AT-NA-2 · AT-NA-3 · AT-NA-5 · AT-05-E4 · AT-08-E1
- **Onda / ordem:** Preparação · depois de E002 · paralelizável com E004
- **Objetivo de negócio:** fechar os "não verificado" que mudam a ordem de trabalho (site pausado, e-mail sem chave, proteções desligadas).
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (precisa do acesso confirmado em E002)
- **Contexto mínimo (fonte):** a auditoria viu em 31/12 o projeto da Vercel com `live: false` e deploys `BLOCKED` (último pronto: `d42df8c`, 27/12), 17+ variáveis de servidor que o build não lê, e não conseguiu ler secrets das edges, plano de backup do Lovable Cloud nem Deployment Checks. Em 25/12, branch protection, Dependabot e secret scanning estavam desligados.
- **Escopo — fazer:** 1) Vercel: estado do projeto, último deploy pronto, motivo do bloqueio, nomes das variáveis; 2) edges: nomes dos secrets presentes (`RESEND_API_KEY`, `CRON_SECRET`, `LOVABLE_API_KEY`, `APP_URL`, `APP_PUBLIC_URL`, `PUSH_VAPID_SUBJECT`); 3) GitHub: ruleset, Dependabot, secret scanning, nomes dos secrets de Actions; 4) Lovable Cloud: plano e retenção de backup.
- **Escopo — NÃO fazer:** religar o projeto (E008); criar ou apagar variável ou secret; imprimir valor de segredo.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/PLANO_200_ETAPAS.md` (registro de execução)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a leitura dos painéis
  - [ ] Estado da Vercel registrado (live, id e commit do último deploy pronto, motivo do bloqueio)
  - [ ] Lista de nomes de variáveis e de secrets registrada, sem nenhum valor
  - [ ] Estado das proteções do GitHub e do backup do provedor registrado
  - [ ] Resultado registrado no plano + decisão de fluxo (sem `RESEND_API_KEY` → E021 antes de E023)
- **Evidência a anexar:** capturas ou respostas de API sem valores de segredo.
- **Rollback:** reverter a PR do registro.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
