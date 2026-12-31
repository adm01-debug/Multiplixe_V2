# Onda 7 (parte C) — E148 a E158

> Metas de disponibilidade, validação no servidor, regras de data e de vídeo, e guias de emergência ensaiados. Regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

### E148 — Três metas de serviço e um painel
- **Rastreio:** AT-10-A4 · AT-10-C4
- **Onda / ordem:** Onda 7 · depois de E044, E066, E147 · paralelizável com E139, E142, E151
- **Objetivo de negócio:** o dono passa a ter três números para saber se o sistema está saudável no mês.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 10, achado 4: "nenhum SLO nem meta de disponibilidade". Ação: `docs/slo.md` e aba no admin com: site no ar 99,5% por mês; emissão de certificado com sucesso ≥ 99%; entrega de webhook em até 5 min ≥ 95%. Aceite: painel mostra o mês corrente.
- **Escopo — fazer:** 1) escrever `docs/slo.md` com as três metas e a fonte de cada número (aviso de site fora, registros das funções, `webhook_deliveries`); 2) aba no admin que mostra o mês corrente ou "sem dados".
- **Escopo — NÃO fazer:** criar alerta novo (E043, E066); prometer meta que não tem fonte de medição.
- **Arquivos/objetos esperados:** `docs/slo.md`, componente novo em `src/components/admin/`, `src/pages/Admin.tsx`
- **Checklist de conclusão:**
  - [ ] `docs/slo.md` lista as 3 metas com a consulta de cada uma
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: a aba mostra os 3 números do mês ou "sem dados", iguais às consultas (captura e consultas)
  - [ ] Inventário atualizado: AT-10-A4, AT-10-C4 → resolvido (E148)
- **Evidência a anexar:** link da PR, id do deploy, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E149 — Medir a velocidade real das telas
- **Rastreio:** AT-10-C5 · LOV-P5 · AT-NA-3
- **Onda / ordem:** Onda 7 · depois de E041, E090 · paralelizável com E139, E142, E151
- **Objetivo de negócio:** "o sistema está lento" passa a ter número por tela, medido no aparelho do colaborador.
- **Tipo:** código-front · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** ação "Web Vitals em campo" (dimensão 10): ligar o Speed Insights da Vercel ou gravar as medidas em `app_events`; aceite: LCP p75 por rota visível. `.lovable/plan.md` registra "P5 — Lighthouse pass final" e "10/10 absoluto"; a auditoria mediu LCP de 3,9 s em laboratório (26/11) e não pôde medir o site, que estava pausado.
- **Escopo — fazer:** 1) registrar LCP, CLS e INP por rota em `app_events` usando a API do navegador (sem dependência nova; se a biblioteca `web-vitals` ou o Speed Insights forem preferidos, avisar na PR e levar custo ao dono); 2) consulta de p75 por rota em `docs/slo.md`.
- **Escopo — NÃO fazer:** otimizar telas (E164); registrar dado pessoal junto da medida.
- **Arquivos/objetos esperados:** `src/lib/telemetry.ts`, `src/main.tsx`, `docs/slo.md`; nova migration que inclui o evento novo na lista fechada de `app_events`, aplicada pelo trilho de E090
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) para a migration do evento novo
  - [ ] Estado anterior registrado (lista de eventos aceitos por `app_events` antes da mudança)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] Em produção: navegar por 3 telas gera medidas em `app_events` (consulta anexada)
  - [ ] Consulta de LCP p75 por rota devolve número para as telas visitadas (saída anexada)
  - [ ] Inventário atualizado: AT-10-C5, LOV-P5, AT-NA-3 → resolvido (E009, E149)
- **Evidência a anexar:** link da PR, run, id do deploy, consultas.
- **Rollback:** reverter a PR e aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E150 — Tela de registros do sistema no admin
- **Rastreio:** ADMIN-008
- **Onda / ordem:** Onda 7 · depois de E147, E148 · paralelizável com E139, E142, E151
- **Objetivo de negócio:** o admin vê erros e falhas de rotina sem pedir a um desenvolvedor.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** `PLANO_MELHORIAS.md:1328-1338`, ADMIN-008 "Logs de Sistema": "não há visualização de logs"; implementação prevista: mostrar logs, filtrar por tipo e data, alertas de erros. O item não aparece no plano de pendentes (nem como feito, nem como pendente). As fontes passam a existir neste plano: `app_events` (E040, E147) e `cron_http_log` (E043).
- **Escopo — fazer:** aba no admin que lista `app_events` de erro e `cron_http_log` com falha, com filtro por tipo e período, paginação no servidor e destaque para os erros das últimas 24 horas.
- **Escopo — NÃO fazer:** expor logs internos do provedor; mostrar dado pessoal de outro usuário além do identificador.
- **Arquivos/objetos esperados:** componente novo em `src/components/admin/`, gancho em `src/hooks/`, `src/pages/Admin.tsx`
- **Checklist de conclusão:**
  - [ ] Teste de renderização com lista, filtro e estado vazio (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: o erro provocado em E147 aparece na aba e o filtro por período funciona (captura)
  - [ ] Inventário atualizado: ADMIN-008 → resolvido (E150)
- **Evidência a anexar:** link da PR, id do deploy, captura.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E151 — Funções de servidor conferem o que recebem
- **Rastreio:** AT-19-A3 · AT-19-C2
- **Onda / ordem:** Onda 7 · depois de E145 · paralelizável com E139, E142, E148
- **Objetivo de negócio:** dado em formato errado vira mensagem clara, e não falha genérica.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 19, achado 3: "funções do servidor confiam no corpo recebido" (nenhuma das 13 usa esquema; `grep zod supabase/functions` = 0, reconferido em `b92a7a9`). Ação: `supabase/functions/_shared/schemas.ts` e 8 funções, com esquema estrito e resposta 400 com o campo. Aceite: corpo vazio, tipo errado e campo extra devolvem 400 com o campo; nunca 500.
- **Escopo — fazer:** 1) esquemas das funções que recebem corpo; 2) resposta 400 padronizada; 3) testes Deno dos três casos por função; 4) publicar pelo workflow. A biblioteca de esquema nas funções é dependência nova do lado do servidor: avisar na PR.
- **Escopo — NÃO fazer:** mudar regra de negócio das funções; devolver na resposta o valor recebido.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/schemas.ts` e o `index.ts` das funções que recebem corpo
- **Checklist de conclusão:**
  - [ ] `deno test --allow-env supabase/functions` → 0 falhas, com corpo vazio, tipo errado e campo extra por função
  - [ ] PR mergeada (link) e funções publicadas (runs)
  - [ ] Em produção: chamada com corpo vazio a `generate-certificate` → 400 com o campo (resposta anexada)
  - [ ] Inventário atualizado: AT-19-A3, AT-19-C2 → resolvido (E151)
- **Evidência a anexar:** link da PR, runs e resposta.
- **Rollback:** publicar as versões anteriores e reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E152 — Troca de foto de perfil segura
- **Rastreio:** AT-19-C3 · AT-19-E7
- **Onda / ordem:** Onda 7 · depois de E139 · paralelizável com E142, E148, E151
- **Objetivo de negócio:** falha no envio não deixa mais o colaborador sem foto, e arquivo disfarçado é recusado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 19: o envio confere só o tipo declarado e 1 MB (`src/hooks/useAvatarUpload.ts:22-30`); a extensão vem do nome do arquivo; o avatar antigo é apagado antes de o novo subir (`:41-50`). Ação "Avatar seguro": conferir os primeiros bytes (PNG, JPEG, WebP), fixar a extensão, enviar o novo antes de apagar o antigo.
- **Escopo — fazer:** 1) conferir os primeiros bytes do arquivo; 2) extensão definida pelo tipo conferido; 3) enviar o novo e só então apagar o antigo; 4) testes.
- **Escopo — NÃO fazer:** mexer nas regras do bucket (E181).
- **Arquivos/objetos esperados:** `src/hooks/useAvatarUpload.ts`
- **Checklist de conclusão:**
  - [ ] Teste: HTML renomeado para `.png` é recusado; falha no envio mantém a foto anterior (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: trocar a foto de uma conta de teste funciona (captura)
  - [ ] Inventário atualizado: AT-19-C3, AT-19-E7 → resolvido (E152)
- **Evidência a anexar:** link da PR, id do deploy, saída do teste.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E153 — Uma regra de senha só
- **Rastreio:** AT-19-A4 · AT-19-C4
- **Onda / ordem:** Onda 7 · depois de E138 · paralelizável com E142, E148, E151
- **Objetivo de negócio:** a mesma senha deixa de ser aceita numa tela e recusada em outra.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 19, achado 4: regra de senha escrita duas vezes, com conjuntos diferentes de caractere especial (`src/pages/Auth.tsx:24`, `src/pages/ResetPassword.tsx:14-18`). Ação: `passwordSchema` em `src/lib/schemas.ts`, usado nas duas telas.
- **Escopo — fazer:** 1) criar `passwordSchema`; 2) usar nas duas telas; 3) teste com a mesma senha nos dois caminhos.
- **Escopo — NÃO fazer:** endurecer a regra sem decisão do dono; mexer na regra do servidor.
- **Arquivos/objetos esperados:** `src/lib/schemas.ts`, `src/pages/Auth.tsx`, `src/pages/ResetPassword.tsx`
- **Checklist de conclusão:**
  - [ ] Teste: 5 senhas de exemplo têm o mesmo resultado nas duas telas (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: cadastro e redefinição recusam a mesma senha fraca (capturas)
  - [ ] Inventário atualizado: AT-19-A4, AT-19-C4 → resolvido (E153)
- **Evidência a anexar:** link da PR, id do deploy, capturas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E154 — Senha vazada barrada em produção e sessão que não cai por falta de rede
- **Rastreio:** AT-02-A8 · AT-02-A9 · AT-02-C7
- **Onda / ordem:** Onda 7 · depois de E127, E153 · paralelizável com E142, E148, E151
- **Objetivo de negócio:** senha já exposta em vazamentos é recusada, e ficar sem internet não desloga o colaborador.
- **Tipo:** código-front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 2, achados 8 e 9: a consulta de senha vazada (`src/components/PasswordStrengthIndicator.tsx:47`) é bloqueada pela CSP (`vercel.json:8`), o erro é engolido e ela só roda no cadastro; `src/hooks/useSessionRotation.ts:33-36` desloga em qualquer erro de renovação, inclusive falta de internet. Ação: liberar o endereço em `connect-src`, usar o indicador também na redefinição e deslogar só em erro de token.
- **Escopo — fazer:** 1) `connect-src` com o endereço do serviço de senhas vazadas; 2) indicador em `ResetPassword.tsx`; 3) rotação desloga só em erro de autenticação; 4) testes.
- **Escopo — NÃO fazer:** enviar a senha inteira ao serviço (o indicador usa prefixo de hash — ⚠ confirmar na execução lendo o componente); mexer em `script-src` (E180).
- **Arquivos/objetos esperados:** `vercel.json`, `src/pages/ResetPassword.tsx`, `src/hooks/useSessionRotation.ts`
- **Checklist de conclusão:**
  - [ ] Teste: erro de rede na renovação não chama `signOut` (`npm test` → 0 falhas)
  - [ ] PR mergeada e deploy `READY` (id)
  - [ ] Em produção: senha conhecida como vazada é barrada no cadastro e na redefinição (capturas); console sem erro de CSP
  - [ ] Inventário atualizado: AT-02-A8, AT-02-A9, AT-02-C7 → resolvido (E154)
- **Evidência a anexar:** link da PR, id do deploy, capturas.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E155 — Dia de estudo contado no horário de Brasília
- **Rastreio:** AT-11-A5 · AT-11-C4
- **Onda / ordem:** Onda 7 · depois de E125 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** quem estuda à noite deixa de perder a sequência de dias.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo (fonte):** dimensão 11, achado 5: "sequência de estudo quebra à noite por causa do fuso". Ação: trocar `current_date` por `(now() at time zone 'America/Sao_Paulo')::date` nas 8 funções. Reconferido em `b92a7a9`: `current_date` em 5 arquivos de migration e nenhuma menção ao fuso. Aceite: estudar às 22h conta no mesmo dia.
- **Escopo — fazer:** 1) listar no banco as funções que usam `current_date`; 2) migration que as recria com a data de Brasília; 3) inversa; 4) caso em `supabase/tests/` simulando 22h; 5) aplicar em homologação e produção.
- **Escopo — NÃO fazer:** recalcular sequências antigas; mudar horário das rotinas agendadas.
- **Arquivos/objetos esperados:** nova migration (funções listadas na PR); `supabase/tests/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando)
  - [ ] Estado anterior registrado (definição atual das funções)
  - [ ] Migration aplicada (run) e PR mergeada (link)
  - [ ] Nenhuma função de `public` contém `current_date` (consulta anexada); caso das 22h passa no CI
  - [ ] Inventário atualizado: AT-11-A5, AT-11-C4 → resolvido (E155)
- **Evidência a anexar:** links dos runs e consulta.
- **Rollback:** aplicar a migration inversa.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E156 — Concluir aula pelo tempo realmente assistido
- **Rastreio:** AT-11-C5 · AT-BK-3 · AT-DON-7
- **Onda / ordem:** Onda 7 · depois de E107 · paralelizável com E138, E141, E145
- **Objetivo de negócio:** arrastar o vídeo até o fim deixa de contar como aula assistida.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D08
- **Contexto mínimo (fonte):** ação "Tempo realmente assistido e espera no servidor" (dimensão 11): "depende de decisão do dono: exigir quanto do vídeo. Aceite: arrastar o vídeo não conclui". A auditoria não detalha o mecanismo; o item está no backlog como "tempo realmente assistido". A espera entre tentativas de quiz já foi para o servidor em E104.
- **Escopo — fazer:** 1) com D08 decidida (percentual exigido), especificar na PR como o tempo assistido é medido (segundos acumulados enviados pela tela e limitados pelo servidor ao tempo decorrido); 2) migration com a coluna e a regra de conclusão no banco; 3) tela envia os segundos assistidos; 4) casos de teste; 5) aplicar e publicar.
- **Escopo — NÃO fazer:** aplicar a regra a aulas já concluídas; decidir o percentual sem o dono.
- **Arquivos/objetos esperados:** nova migration (`user_lesson_progress`), `src/components/player/VideoPlayer.tsx`, tela de aula
- **Checklist de conclusão:**
  - [ ] Escolha de D08 registrada (quem/quando) e especificação do mecanismo aprovada na PR
  - [ ] Aprovação humana registrada para aplicar; estado anterior registrado (regra atual de conclusão)
  - [ ] Migration aplicada (run), PR mergeada e deploy `READY` (id)
  - [ ] Em produção: arrastar o vídeo até o fim não conclui; assistir o percentual exigido conclui (evidências)
  - [ ] Inventário atualizado: AT-11-C5, AT-BK-3 → resolvido (E104, E156)
- **Evidência a anexar:** links dos runs, PR e registros dos dois testes.
- **Rollback:** aplicar a migration inversa e voltar o site ao deploy anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E157 — Guias de emergência: voltar versão, função fora do ar, ninguém entra, correção urgente
- **Rastreio:** AT-07-A4 · AT-07-C4 · AT-13-C3 · AT-20-A2 · AT-20-C3
- **Onda / ordem:** Onda 7 · depois de E090, E122 · paralelizável com E139, E142, E148
- **Objetivo de negócio:** o dono pode pedir "execute o guia X" e o agente conclui sem perguntar.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 7, achado 4: "nenhum guia para emergência". Ação: `docs/runbooks/{rollback,restore-banco,girar-chaves,edge-fora-do-ar,ninguem-entra}.md`, uma página cada: sintoma, como confirmar, comando, como provar que voltou. Dimensão 20: `docs/runbooks/hotfix.md` (voltar a versão primeiro, corrigir depois, avisar o dono, registrar em até 24 h). `restore-banco` e `girar-chaves` já nascem em E088 e E017.
- **Escopo — fazer:** escrever `rollback.md`, `edge-fora-do-ar.md`, `ninguem-entra.md` e `hotfix.md` com os comandos reais dos workflows de E089 e E090, e revisar os dois já existentes no mesmo formato.
- **Escopo — NÃO fazer:** incluir chave, token ou endereço que sirva de credencial; descrever passo que não foi executado ao menos em homologação (marcar "a ensaiar em E158").
- **Arquivos/objetos esperados:** `docs/runbooks/rollback.md`, `edge-fora-do-ar.md`, `ninguem-entra.md`, `hotfix.md`
- **Checklist de conclusão:**
  - [ ] `ls docs/runbooks` → 6 arquivos, cada um com as 4 seções (sintoma, confirmar, comando, prova)
  - [ ] `rg -n "eyJ|sb_secret_|hooks.slack.com" docs/runbooks` → 0 ocorrências
  - [ ] PR mergeada na `main` (link)
  - [ ] Inventário atualizado: AT-07-A4, AT-07-C4, AT-20-A2, AT-20-C3 → resolvido (E017, E088, E157)
- **Evidência a anexar:** link da PR.
- **Rollback:** reverter a PR.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.

### E158 — Ensaiar a volta nas três camadas
- **Rastreio:** AT-13-A2 · AT-13-C3
- **Onda / ordem:** Onda 7 · depois de E157 · paralelizável com E139, E142, E148
- **Objetivo de negócio:** saber, com relógio, quanto tempo leva para desfazer uma publicação ruim.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo (fonte):** dimensão 13, achado 2: "não há volta para banco e funções". Ação "Runbooks de volta": um ensaio de cada; aceite: site volta em até 5 min; função volta para o commit anterior por workflow. Gap: "volta ensaiada nas três camadas".
- **Escopo — fazer:** 1) site: publicar uma mudança inofensiva e voltar ao deploy anterior, cronometrando; 2) função: publicar e voltar uma função pelo workflow; 3) banco: aplicar e desfazer uma migration inofensiva em homologação; 4) corrigir os guias com o que o ensaio mostrar.
- **Escopo — NÃO fazer:** ensaiar volta de banco em produção; ensaiar em horário de uso sem combinar com o dono.
- **Arquivos/objetos esperados:** `docs/runbooks/` (ajustes); registro do ensaio em `docs/operacao/`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando), com a janela do ensaio
  - [ ] Estado anterior registrado (deploy e versões em produção antes do ensaio)
  - [ ] Site voltou em até 5 minutos (horários e ids dos deploys)
  - [ ] Função voltou ao commit anterior pelo workflow (links dos runs)
  - [ ] Migration de teste aplicada e desfeita em homologação (saídas)
  - [ ] Registro do ensaio mergeado (link); produção no mesmo estado de antes (ids conferidos)
  - [ ] Inventário atualizado: AT-13-A2, AT-13-C3 → resolvido (E089, E090, E157, E158)
- **Evidência a anexar:** horários, ids, links dos runs e da PR.
- **Rollback:** promover de novo o deploy registrado como estado anterior.
- **Se travar:** registrar o bloqueio na etapa (CSV + PR); não pular para outra; não ampliar escopo.
