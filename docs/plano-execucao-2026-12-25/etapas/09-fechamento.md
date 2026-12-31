# Fechamento — E191 a E200

> Documentos antigos corrigidos, inventário reconciliado, duas conferências independentes e a entrega ao dono. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E191 — Corrigir os status falsos nos planos antigos
- **Rastreio:** SEC-001 · SEC-005 · PM-R12 · PM-R13 · PM-R15 · PM-R23 · LOV-P5 · AT-07-A5
- **Onda / ordem:** Fechamento · depois de E190 · paralelizável com E193, E195
- **Objetivo de negócio:** quem ler os planos antigos deixa de acreditar que está "tudo concluído".
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `PLANO_IMPLEMENTACAO_PENDENTES.md` afirma "88 implementados, 2 pendentes" e marca SEC-001 (limite de tentativas) como concluído com base em telas que não bloqueavam nada (retiradas em E026) e SEC-005 (trilha de auditoria do admin) como concluído, embora qualquer logado pudesse gravar nela (fechado em E114 a E117); `PLANO_MELHORIAS.md` traz o quadro "ROADMAP 23/23 CONCLUÍDO" com lembretes (órfão), telemetria (nunca gravou), confirmação de saída e "README atualizado"; `.lovable/plan.md` fala em "10/10 absoluto"; a auditoria mediu 3,8/10.
- **Escopo — fazer:** em cada um dos três arquivos, acrescentar no topo uma nota datada com o estado real de cada item citado e a etapa deste plano que o resolveu; corrigir a linha de status desses itens. Sem reescrever o resto.
- **Escopo — NÃO fazer:** apagar histórico; corrigir status de item que este plano não reconferiu.
- **Arquivos/objetos esperados:** `PLANO_IMPLEMENTACAO_PENDENTES.md`, `PLANO_MELHORIAS.md`, `.lovable/plan.md`
- **Checklist de conclusão:**
  - [ ] `rg -n "10/10 absoluto|23/23" PLANO_MELHORIAS.md .lovable/plan.md` → cada ocorrência tem a nota de correção ao lado
  - [ ] Status de SEC-001, SEC-005 e dos 4 itens do roteiro corrigidos, com a etapa de resolução
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: SEC-001, SEC-005, PM-R12, PM-R13, PM-R15, PM-R23 → status corrigido (E191)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E192 — Arquivar os planos antigos fora da raiz
- **Rastreio:** AT-07-A5 · AT-07-C6
- **Onda / ordem:** Fechamento · depois de E191 · paralelizável com E193, E195
- **Objetivo de negócio:** a raiz do projeto mostra só o que vale hoje.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D24
- **Contexto mínimo (fonte):** dimensão 7, achado 5: 175 KB de planos antigos na raiz, misturando histórico com pendência. Ação "Arquivar os planos": `PLANO_*.md`, `DOCUMENTACAO.md`, `progress.txt` → `docs/historico/` com aviso "não é fonte de verdade"; aceite: raiz só com README, AGENTS e CLAUDE. O `progress.txt` é usado pelos agentes como diário vivo: movê-lo é D24.
- **Escopo — fazer:** 1) mover os planos e `DOCUMENTACAO.md` para `docs/historico/` com o aviso no topo; 2) `progress.txt` conforme D24 (recomendação: manter na raiz como diário); 3) atualizar referências em `AGENTS.md`, guias e geradores; 4) rodar verificador de integridade e guards.
- **Escopo — NÃO fazer:** apagar arquivo; mover `AGENTS.md`, `CLAUDE.md` ou este plano.
- **Arquivos/objetos esperados:** `docs/historico/`, `AGENTS.md`, `docs/agentes/mapa-repo.md`
- **Checklist de conclusão:**
  - [ ] Escolha de D24 registrada (quem/quando)
  - [ ] `ls *.md` na raiz → só `README.md`, `AGENTS.md`, `CLAUDE.md` (e `CHANGELOG.md`)
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0 e `npm run guards` → 0 falhas
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-A5, AT-07-C6 → resolvido (E191, E192)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E193 — Atualizar as regras de domínio com o que mudou
- **Rastreio:** OBS-RD-02 · AT-07-C1
- **Onda / ordem:** Fechamento · depois de E190 · paralelizável com E191, E195
- **Objetivo de negócio:** o documento que os agentes leem antes de mexer em regra de negócio descreve o sistema de hoje.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `docs/agentes/regras-dominio.md` registra pendências do dono (troca da chave mestra, aviso de fator removido) e regras que este plano muda: XP nasce no banco (E100), progresso calculado no banco (E107), certificado emitido pelo banco (E096), 2FA exigido para admin (E122), corte de conclusão de vídeo (E156).
- **Escopo — fazer:** 1) reescrever cada regra alterada com a etapa e a data; 2) fechar ou manter cada "pendente do dono" conforme o estado real; 3) verificador de integridade.
- **Escopo — NÃO fazer:** registrar como feito o que ficou bloqueado por decisão.
- **Arquivos/objetos esperados:** `docs/agentes/regras-dominio.md`
- **Checklist de conclusão:**
  - [ ] Cada regra alterada cita a etapa e a data (`rg -n "E0|E1" docs/agentes/regras-dominio.md` mostra as referências)
  - [ ] `rg -n "Pendente do dono" docs/agentes/regras-dominio.md` → só o que continua pendente, com a decisão (Dnn) ao lado
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0; PR mergeada (link)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E194 — Guias dos agentes com o fluxo final
- **Rastreio:** AT-07-C1 · AT-07-A2 · AT-05-E6
- **Onda / ordem:** Fechamento · depois de E192, E193 · paralelizável com E195
- **Objetivo de negócio:** um agente novo aprende o caminho certo de publicar site, função e banco sem herdar o antigo.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** os guias descreviam publicação manual de funções e banco (`AGENTS.md:96`, `docs/agentes/lovable-vercel.md:71-75`) e teste de regra em produção "com ROLLBACK" (`docs/agentes/banco.md:50-52`). Depois das Ondas 3 e 5 o caminho é: CI obrigatório, homologação, workflow com aprovação.
- **Escopo — fazer:** 1) atualizar `AGENTS.md`, `docs/agentes/banco.md`, `github-ci.md`, `lovable-vercel.md` e `mapa-repo.md` com o fluxo vigente; 2) remover o procedimento de teste em produção; 3) apontar para os guias de emergência e ADRs; 4) verificador de integridade e guard de documentação.
- **Escopo — NÃO fazer:** mudar a regra de merge autônomo do dono; copiar números à mão (apontar para o inventário).
- **Arquivos/objetos esperados:** `AGENTS.md`, `docs/agentes/*.md`
- **Checklist de conclusão:**
  - [ ] `rg -n "ROLLBACK" docs/agentes/banco.md` → nenhuma instrução de teste em produção
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → exit 0 e `npm run guards` → 0 falhas
  - [ ] PR mergeada na `main` (link)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E195 — Regenerar o inventário e o retrato do banco
- **Rastreio:** AT-NA-1 · AT-05-A5
- **Onda / ordem:** Fechamento · depois de E190 · paralelizável com E191, E193
- **Objetivo de negócio:** o mapa do sistema usado por todos os agentes fecha o plano igual ao sistema real.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** o retrato do banco usado pela auditoria era de 28/11 e o banco vivo não pôde ser lido; E004 tirou um retrato novo no início; as Ondas 2, 5, 6, 7 e 8 mudaram tabelas, policies e funções.
- **Escopo — fazer:** 1) `npm run inventario` e `npm run contexto:ia`; 2) gerar `banco.json` a partir da produção (leitura); 3) rodar o detector de diferença; 4) abrir PR com o inventário.
- **Escopo — NÃO fazer:** corrigir diferença encontrada (vai para "Achados fora de escopo").
- **Arquivos/objetos esperados:** `inventario/estado/*.json`, `inventario/ia/*`
- **Checklist de conclusão:**
  - [ ] `npm run inventario:check` → passa
  - [ ] `node scripts/inventario/comparar-banco.mjs` → 0 diferenças (ou lista registrada em "Achados fora de escopo")
  - [ ] PR mergeada na `main` (link)
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir para E196)
- **Evidência a anexar:** link da PR e saída dos comandos.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E196 — Reconciliar o inventário de itens do plano
- **Rastreio:** AT-F0-04 · AT-NA-1 · AT-NA-2
- **Onda / ordem:** Fechamento · depois de E191, E194, E195 · paralelizável com —
- **Objetivo de negócio:** cada item aberto no início tem um destino comprovado no fim.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** matriz de rastreio deste plano (item → etapas) e coluna `status` de `plano_200_etapas.csv`.
- **Escopo — fazer:** 1) para cada ID da matriz, conferir o estado: resolvido (com etapa e evidência), bloqueado por decisão (Dnn), ou reaberto; 2) conferir que toda etapa do CSV tem `status`, `pr`, `deploy` e `data_conclusao` coerentes; 3) atualizar a matriz com a coluna de estado final.
- **Escopo — NÃO fazer:** marcar como resolvido item sem evidência anexada na etapa.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/MATRIZ_RASTREIO.md`, `plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] 0 IDs da matriz sem estado final
  - [ ] 0 linhas do CSV com `status` vazio
  - [ ] Lista de itens bloqueados por decisão, com a decisão de cada um
  - [ ] PR mergeada (link); resultado registrado no plano + decisão de fluxo (seguir para E197)
- **Evidência a anexar:** link da PR e contagens.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E197 — Relatório final de cobertura
- **Rastreio:** AT-F0-04 · AT-07-A5
- **Onda / ordem:** Fechamento · depois de E196 · paralelizável com —
- **Objetivo de negócio:** o dono recebe em uma página o que foi feito, o que ficou e por quê.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** seção de fechamento exigida pelo prompt de origem deste plano; números de E196.
- **Escopo — fazer:** escrever `RELATORIO_FINAL.md` na pasta do plano: itens abertos no início; resolvidos; bloqueados por decisão; reabertos; etapas concluídas; achados fora de escopo acumulados; em linguagem de negócio.
- **Escopo — NÃO fazer:** arredondar número; detalhar falha de segurança aberta (repositório público até D03).
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/RELATORIO_FINAL.md`
- **Checklist de conclusão:**
  - [ ] Os números do relatório são os de E196 (contagens iguais)
  - [ ] `rg -n "eyJ|sb_secret_" docs/plano-execucao-2026-12-25` → 0 ocorrências
  - [ ] PR mergeada na `main` (link)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E198 — Conferência independente: quem pode ler e gravar o quê
- **Rastreio:** AT-03-C7 · AT-16-A1
- **Onda / ordem:** Fechamento · depois de E196 · paralelizável com E199
- **Objetivo de negócio:** segunda opinião de que certificado, nota, XP e dados pessoais estão fechados.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** gap da dimensão 16: "teste de invasão após as correções"; dimensão 20, achado 1: "não existe segunda conferência". A conferência é feita por agente que não executou as Ondas 1 e 6.
- **Escopo — fazer:** em homologação, com aluno, colega, admin e anônimo: tentar de novo cada caminho descrito nos achados das dimensões 2, 3 e 16 da auditoria e nos três itens reservados; registrar resultado por achado.
- **Escopo — NÃO fazer:** testar em produção; corrigir (reabrir a etapa de origem); publicar no repositório o passo a passo de qualquer falha que continue aberta (vai ao dono em privado).
- **Arquivos/objetos esperados:** registro em `docs/plano-execucao-2026-12-25/` (só resultado por ID)
- **Checklist de conclusão:**
  - [ ] Tabela achado (ID) × resultado (fechado / aberto) para as dimensões 2, 3 e 16 e R1 a R3
  - [ ] Achado ainda aberto: etapa reaberta e aviso privado ao dono registrados
  - [ ] Resultado registrado no plano + decisão de fluxo
- **Evidência a anexar:** tabela de resultados.
- **Rollback:** não se aplica (verificação).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E199 — Conferência independente: operação e nova nota
- **Rastreio:** AT-NA-3 · AT-NA-4 · AT-08-A1 · AT-13-A1
- **Onda / ordem:** Fechamento · depois de E196 · paralelizável com E198
- **Objetivo de negócio:** saber, pela mesma régua da auditoria, quanto o sistema melhorou.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `docs/AUDITORIA_TECNICA.md`: nota 3,8/10 em 20 dimensões, com checklist por dimensão e 5 itens não auditáveis (banco vivo, painéis, site no ar, suíte de testes, entrega de e-mail).
- **Escopo — fazer:** 1) repetir o checklist de cada dimensão com as mesmas perguntas; 2) conferir os 5 itens que não puderam ser auditados; 3) conferir backup de ontem, último ensaio de volta e aviso de site fora; 4) registrar a nota nova por dimensão, com a evidência.
- **Escopo — NÃO fazer:** dar nota sem evidência; alterar a auditoria original.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/REAUDITORIA.md`
- **Checklist de conclusão:**
  - [ ] 20 dimensões com nota e evidência; 5 itens "não auditáveis" com resposta
  - [ ] Backup do dia anterior presente; registro do último ensaio de volta; aviso de site fora testado (evidências)
  - [ ] PR mergeada (link); resultado registrado no plano + decisão de fluxo
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E200 — Entrega ao dono: placar e decisões em aberto
- **Rastreio:** AT-DON-1 · AT-DON-8 · AT-F0-04
- **Onda / ordem:** Fechamento · depois de E197, E198, E199 · paralelizável com —
- **Objetivo de negócio:** o dono fecha o ciclo sabendo o que tem, o que falta decidir e qual é o próximo passo.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma (apresenta as que continuarem abertas)
- **Contexto mínimo (fonte):** seção "Decisões pendentes" deste plano (D01 a D24) e os relatórios de E197 a E199.
- **Escopo — fazer:** 1) mensagem curta ao dono: nota antes e depois, etapas concluídas, itens bloqueados por decisão com a recomendação, três próximos passos; 2) registrar a resposta; 3) marcar o plano como encerrado ou abrir o próximo ciclo com os itens restantes.
- **Escopo — NÃO fazer:** encerrar o plano com etapa R3 pendente sem o registro do dono; decidir pelo dono.
- **Arquivos/objetos esperados:** `docs/plano-execucao-2026-12-25/PLANO_200_ETAPAS.md` (registro de encerramento), `plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Mensagem entregue ao dono (data) com placar, decisões abertas e três próximos passos
  - [ ] Resposta do dono registrada (quem/quando)
  - [ ] CSV com as 200 linhas em estado final (concluída, bloqueada por Dnn ou cancelada pelo dono)
  - [ ] Resultado registrado no plano + decisão de fluxo (plano encerrado ou próximo ciclo aberto)
- **Evidência a anexar:** registro da entrega e link da PR final.
- **Rollback:** não se aplica (entrega).
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
