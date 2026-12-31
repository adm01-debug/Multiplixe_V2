# Onda 5 (parte B) — E088 a E093

> Restauração provada, publicação por workflow e testes de regra num banco de verdade. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E088 — Restaurar um backup de prova e escrever o passo a passo
- **Rastreio:** AT-08-A1 · AT-08-C1 · AT-07-C3
- **Onda / ordem:** Onda 5 · depois de E081, E087 · paralelizável com E085, E089
- **Objetivo de negócio:** backup passa a ser um caminho de volta testado, e não um arquivo guardado.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo (fonte):** aceite da ação de backup (dimensão 8): "dump de ontem no bucket e um registro de restauração em projeto vazio com contagem igual em `profiles`, `courses`, `lessons` e `certificates`"; arquivo `docs/runbooks/restore-banco.md`. A chave privada de decifragem fica com o dono.
- **Escopo — fazer:** 1) com o dono, decifrar o dump mais recente numa máquina dele ou em ambiente descartável; 2) restaurar num banco vazio (nunca no de produção); 3) comparar as quatro contagens com a produção; 4) escrever `docs/runbooks/restore-banco.md` com os comandos usados; 5) apagar o banco de prova.
- **Escopo — NÃO fazer:** restaurar sobre produção ou sobre a homologação em uso; deixar o dump decifrado em disco ao terminar.
- **Arquivos/objetos esperados:** `docs/runbooks/restore-banco.md`; banco de prova descartável
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a participação do dono na decifragem
  - [ ] Estado anterior registrado (nenhuma restauração já feita)
  - [ ] Contagens de `profiles`, `courses`, `lessons` e `certificates` iguais entre produção e banco restaurado (tabela anexada)
  - [ ] Tempo total da restauração registrado
  - [ ] `docs/runbooks/restore-banco.md` mergeado (link) e banco de prova apagado (registro)
  - [ ] Inventário atualizado: AT-08-A1, AT-08-C1 → resolvido (E087, E088)
- **Evidência a anexar:** tabela de contagens e link da PR.
- **Rollback:** apagar o banco de prova; reverter a PR do runbook.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E089 — Publicar as funções de servidor por workflow
- **Rastreio:** AT-05-C4 · AT-05-E6 · AT-13-A2
- **Onda / ordem:** Onda 5 · depois de E054, E081 · paralelizável com E085, E088
- **Objetivo de negócio:** cada função publicada tem dono, commit de origem e caminho de volta.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 5: banco e edges são publicados à mão (`AGENTS.md:96`, `docs/agentes/lovable-vercel.md:71-75`). Ação "Publicar edges e migrations por workflow": novo `.github/workflows/supabase-deploy.yml`, `workflow_dispatch` com environment `production` e aprovação. Dimensão 13, achado 2: "não há volta para banco e funções". Aceite: cada edge publicada tem um run com o SHA de origem.
- **Escopo — fazer:** 1) workflow manual com entrada "função" e "ambiente" (homologação ou produção); 2) environment `production` com aprovação obrigatória; 3) o dono cadastra o token de publicação como secret do environment; 4) publicar uma função em homologação e, depois, a mesma em produção sem mudança de código.
- **Escopo — NÃO fazer:** publicar automaticamente em push; incluir `db push` (E090); imprimir o token.
- **Arquivos/objetos esperados:** `.github/workflows/supabase-deploy.yml`; environment `production` do GitHub
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para o workflow e para o secret
  - [ ] Estado anterior registrado (versão publicada da função usada no teste)
  - [ ] Run em homologação verde, com o SHA de origem no resumo (link)
  - [ ] Run em produção só prossegue depois da aprovação no environment (captura) e a função responde depois (resposta anexada)
  - [ ] PR do workflow mergeada (link)
- **Evidência a anexar:** links dos runs e da PR.
- **Rollback:** publicar de novo a versão anterior pelo mesmo workflow, a partir do commit registrado.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E090 — Aplicar migrations por workflow, primeiro em homologação
- **Rastreio:** AT-05-C4 · AT-13-A2 · AT-07-A2
- **Onda / ordem:** Onda 5 · depois de E084, E089 · paralelizável com E088, E091
- **Objetivo de negócio:** mudança de banco deixa de ser feita à mão em produção.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** mesma ação da dimensão 5: `supabase db push` por workflow, depois de reconciliar o ledger (E084). Aceite: `supabase migration list` sem diferença. O caminho escolhido em D04 passa a ser este.
- **Escopo — fazer:** 1) job de `db push` no workflow de E089, com `--dry-run` obrigatório antes; 2) ordem fixa: homologação, verificação, aprovação, produção; 3) testar com uma migration inofensiva (comentário em tabela).
- **Escopo — NÃO fazer:** aplicar em produção sem aprovação no environment; aplicar migration destrutiva como teste.
- **Arquivos/objetos esperados:** `.github/workflows/supabase-deploy.yml`; `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (ledger de produção antes do teste)
  - [ ] Migration de teste aplicada em homologação e depois em produção pelos dois runs (links)
  - [ ] `supabase migration list` → sem diferença nos dois ambientes (saída anexada)
  - [ ] `docs/agentes/banco.md` descreve o caminho único; PR mergeada (link)
  - [ ] Inventário atualizado: AT-05-C4, AT-05-E6 → resolvido (E089, E090)
- **Evidência a anexar:** links dos runs e da PR.
- **Rollback:** migration inversa do teste aplicada pelo mesmo workflow.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E091 — Banco descartável e testes de permissão no CI
- **Rastreio:** AT-03-C7 · AT-17-C2 · AT-17-A2
- **Onda / ordem:** Onda 5 · depois de E085 · paralelizável com E088, E090
- **Objetivo de negócio:** regra de quem pode ler e gravar passa a ser testada no banco real, não num substituto que aceita tudo.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 17, achado 2: "teste verde que esconde defeito" (30 arquivos trocam o cliente do banco por um que aceita tudo). Ações "Suíte de RLS no CI" (dimensão 3) e "Postgres descartável para regras e permissões" (dimensão 17): `supabase/tests/*.sql`, pgTAP com quatro identidades (aluno, colega, admin, anônimo).
- **Escopo — fazer:** 1) pasta `supabase/tests/` com os auxiliares das quatro identidades; 2) passo no job de E085 que roda `supabase test db`; 3) um caso mínimo que passa (aluno lê o próprio perfil) e um que prova a recusa (anônimo não lê `profiles`).
- **Escopo — NÃO fazer:** escrever os casos de regra (E092); mudar policies.
- **Arquivos/objetos esperados:** `supabase/tests/`, workflow do job de banco
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para alterar o CI
  - [ ] Estado anterior registrado (workflow antes, na PR)
  - [ ] Run da PR mostra `supabase test db` com os 2 casos verdes (log)
  - [ ] PR de prova com um caso que deve falhar → vermelha (link) e fechada sem merge
  - [ ] PR mergeada (link) e run da `main` verde
- **Evidência a anexar:** links das PRs e dos runs.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E092 — Primeiros casos de regra e permissão
- **Rastreio:** AT-03-C7 · AT-17-C2 · AT-17-A1
- **Onda / ordem:** Onda 5 · depois de E091 · paralelizável com E088, E090
- **Objetivo de negócio:** cada falha de prova de treinamento ganha um teste que fica vermelho antes da correção e verde depois.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** ação da dimensão 17: "primeiros casos: aluno não grava nota, prêmio pago uma vez, onboarding grava, admin vê alunos, editar quiz mantém tentativas"; aceite: "os casos falham na versão atual e passam após cada correção". Critério da dimensão 3: cada achado de autorização vira um teste.
- **Escopo — fazer:** 1) casos já corrigidos (devem passar): admin vê alunos (E038), onboarding grava (E059), nota sem duplicata (E046); 2) casos ainda abertos, marcados como pendência esperada (`todo`) com a etapa que os fecha: certificado por INSERT direto (E096), XP pela RPC (E100), tentativa gravada pelo cliente (E104), prêmio em dobro (E112), editar quiz mantém tentativas (E110).
- **Escopo — NÃO fazer:** corrigir as regras (Onda 6); usar `skip` sem a etapa de fechamento anotada.
- **Arquivos/objetos esperados:** `supabase/tests/*.sql`
- **Checklist de conclusão:**
  - [ ] `supabase test db` → 0 falhas, com os casos pendentes listados como `todo` (saída anexada)
  - [ ] Cada caso `todo` cita a etapa que o fecha (comentário no arquivo)
  - [ ] PR mergeada (link) e run da `main` verde
  - [ ] Inventário atualizado: AT-03-C7, AT-17-C2 → parcial (cada `todo` fecha na etapa anotada; conferência final em E125)
- **Evidência a anexar:** link da PR e saída do comando.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E093 — Verificação da Onda 5
- **Rastreio:** AT-08-A1 · AT-08-A2 · AT-08-A3 · AT-08-A4 · AT-05-C4 · AT-03-C7
- **Onda / ordem:** Onda 5 · depois de E082, E086, E088, E090, E092 · paralelizável com —
- **Objetivo de negócio:** prova de que existe ambiente de teste, caminho de volta e publicação controlada antes de mexer nas regras de prova.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** objetivo da Onda 5 deste plano; itens 7 do "Top 10" e 3 e 4 da Onda 2 do roteiro da auditoria.
- **Escopo — fazer:** conferir, sem alterar nada: prévia aponta para homologação; `db reset` no CI; ledger alinhado; backup de ontem no bucket; registro da restauração; workflows de publicação com aprovação; `supabase test db` verde.
- **Escopo — NÃO fazer:** corrigir o que falhar (reabrir a etapa de origem).
- **Arquivos/objetos esperados:** CI, bucket de backup, os dois projetos de banco (leitura)
- **Checklist de conclusão:**
  - [ ] Cadastro de teste numa prévia não aparece em produção (consultas)
  - [ ] Último run da `main`: `db reset` e `supabase test db` verdes (link)
  - [ ] Arquivo de backup de ontem listado no bucket; `docs/runbooks/restore-banco.md` existe
  - [ ] `supabase migration list` sem diferença nos dois ambientes
  - [ ] Resultado registrado no plano + decisão de fluxo (Onda 5 fechada; a Onda 6 só começa com tudo verde)
- **Evidência a anexar:** roteiro executado com as saídas.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
