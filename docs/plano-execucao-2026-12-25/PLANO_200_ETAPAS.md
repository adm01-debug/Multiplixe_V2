# Plano de 200 etapas — Multiplixe V2

> Plano de execução para outros agentes. Este documento não executa nada: a PR que o cria só acrescenta arquivos nesta pasta.

## 1. Cabeçalho

| Campo | Valor |
|---|---|
| Sistema | Multiplixe V2 (treinamento interno) |
| Repositório | `adm01-debug/Multiplixe_V2`, branch base `main` |
| Pedido do dono | 25/12/2026 (a pasta leva essa data); plano escrito em 31/12/2026 |
| HEAD da `main` usado | `b92a7a9` (31/12/2026) |
| `main` depois do plano | `5b985c1` (31/12/2026, PR #162): mexe em `src/pages/LessonPlayer.tsx` e cria `src/test/lessonPlayerGuarda.test.tsx`, o mesmo assunto de E006 e E007. As duas etapas estão marcadas para revalidar (seção 9) |
| HEAD auditado pela fonte | `a974e3e`; de lá até `b92a7a9` só mudaram `src/pages/Catalog.tsx`, `LearningPaths.tsx` e `Playbooks.tsx` (PR #160) e documentos |
| Itens em aberto | 280 (275 com etapa, 5 só com decisão) |
| Itens excluídos | 95 (ver seção 11) |
| Etapas | 200 (E001 a E200), em 8 ondas mais preparação e fechamento |
| Decisões do dono | 24 (D01 a D24); 86 etapas dependem de alguma |
| Etapas de risco R3 | 87; 96 etapas pedem o sim do dono |

### Fonte usada, e por quê

**Não existe neste repositório uma auditoria "planejado × não executado".** O plano usa uma fonte composta:

1. `docs/AUDITORIA_TECNICA.md` (144 KB, 31/12/2026, base `a974e3e`): auditoria técnica de 20 dimensões, nota 3,8/10, com achados, ações corretivas, roteiro, backlog, 5 itens não auditáveis e 8 decisões do dono. Lida inteira. **Ela é uma auditoria técnica, não uma auditoria de planejado × executado.** Foi usada porque os planos de produto, sozinhos, deixam 11 itens abertos, e porque ela desmente vários "concluído" desses planos.
2. `PLANO_IMPLEMENTACAO_PENDENTES.md` (137 KB, 30/12/2026), lido inteiro, e `PLANO_MELHORIAS.md` (40 KB, 27/12/2024, nota de 31/12/2026), com status e especificação de cada item conferidos.
3. Lidos inteiros: `progress.txt`, `.lovable/plan.md`, `docs/agentes/regras-dominio.md`, `inventario/ia/INDEX.md`, `AGENTS.md`. Os demais guias e `DOCUMENTACAO.md` foram só varridos por palavra-chave.

### O que foi conferido de novo no código (`b92a7a9`, somente leitura)

Gancho depois do retorno em `src/pages/LessonPlayer.tsx:256`; `guardas.yml:65` compilando zero arquivos; ausência do script `test`; bibliotecas de teste em `dependencies`; `jspdf ^3.0.4`; conta do certificado em `generate-certificate/index.ts:91`; `upsert` sem `onConflict` em `useMFA.ts`; telemetria gravando em `audit_logs`; `QuizManager.tsx:202` apagando antes de inserir; remetente de teste em três funções de e-mail; `unsafe-inline` em `vercel.json:7`; arquivos versionados por engano; nenhum esquema de validação nas funções; `current_date` em 5 migrations; nenhuma menção a privacidade em `src`; promessa de QR Code na página inicial; 15 arquivos órfãos de produto no inventário.

### O que não foi verificado

- **Banco de produção:** nenhum conector alcançou o projeto; o retrato usado é o do inventário (28/11). E004 tira um novo.
- **Painéis da Vercel, secrets e configurações do GitHub:** não lidos; valem os fatos da auditoria (31/12 e 25/12). E005 registra o estado.
- **`vitest`, `eslint` e `deno test`:** não rodados. E051 roda a suíte.
- **Itens reservados R1, R2 e R3:** a auditoria só publica o efeito. O detalhe não foi deduzido; E010 o obtém com o dono.
- **87 itens de produto marcados como concluídos** nos planos antigos: aceitos pelo status da fonte, não reconferidos um a um.
- Contagem de "erros silenciosos": a auditoria cita 45; uma busca simples achou 9. Vale a contagem refeita em E167 (⚠ confirmar na execução).

## 2. Resumo para o dono

1. **Onda 1:** o sistema volta ao ar com a aula funcionando; fecham-se as três falhas alcançáveis sem login; a chave mestra é trocada; a recuperação de senha passa a chegar; saem da tela os controles que não controlam nada.
2. **Onda 2:** o admin passa a ver o progresso real dos alunos; nota, percentual e indicadores deixam de mostrar número errado.
3. **Onda 3:** nenhuma mudança entra sem passar por testes; Slack, login corporativo e avisos automáticos são ligados.
4. **Onda 4:** o que foi construído e nunca ligado é removido ou ligado, conforme a sua decisão.
5. **Onda 5:** ambiente de teste separado, backup diário com restauração provada e publicação de banco e funções com aprovação.
6. **Onda 6:** certificado, nota, pontos e histórico só podem ser gravados pelo servidor; segundo fator obrigatório para admin.
7. **Ondas 7 e 8:** privacidade (LGPD), guias de emergência ensaiados, desempenho e limpeza.
8. **Depende de você:** 24 decisões. As que mais destravam: D04 (mudanças de banco, 49 etapas), D01 (religar o site), D05 (custo de backup e teste), D02 (janela da chave mestra) e D09 (dados de quem sai).

## 3. Decisões pendentes

Sem resposta, vale o caminho seguro: a etapa fica bloqueada e o resto segue.

| ID | Decisão (o que o dono precisa dizer) | Recomendação | Itens | Etapas bloqueadas |
|---|---|---|---|---|
| D01 | Religar o site na Vercel, aceitando um novo teto de gasto. Opções: religar com teto definido; manter parado. | Religar, logo depois de E006 e E007. Parado, ninguém treina. | AT-DON-1, AT-13-A1 | E008 (e tudo que precisa do site no ar) |
| D02 | Janela para trocar a chave mestra: o site fica instável por minutos. | Fora do horário de uso, logo após a volta ao ar. | AT-DON-2, AT-16-A1 | E017, E018 |
| D03 | Repositório público ou privado. | Privado: o repositório publica a auditoria com falhas ainda abertas. ⚠ Confirmar antes o efeito no Lovable e nas automações. | AT-DON-3, AT-07-A1 | E029, E188 |
| D04 | Autorizar mudanças no banco de produção e por qual caminho. Opções: aprovar uma a uma; aprovar por onda. | Uma a uma até E090; depois por onda, sempre passando antes pelo ambiente de teste. | AT-DON-4, AT-07-A2 | E003, E012 a E015, E030, E038, E040, E043, E045, E046, E058, E059, E064, E083, E084, E086, E089, E090, E094, E096, E097, E099 a E102, E104, E105, E107, E108, E110 a E114, E117, E121, E123, E124, E149, E155, E162, E163, E176 a E179, E181, E182 |
| D05 | Aceitar o custo mensal de um segundo banco (teste) e de um espaço de backup. | Aceitar: hoje não há prova de que um backup restaura. Valor: ⚠ confirmar na execução. | AT-DON-5, AT-08-A1, AT-08-A2 | E081, E082, E087, E088 |
| D06 | Segundo fator obrigatório para todo admin. | Sim. | AT-DON-6, AT-02-A2 | E118, E122 |
| D07 | Domínio e conta de envio de e-mail (custo do provedor) e e-mail próprio no serviço de login. | Verificar o domínio da empresa. Sem isso, recuperação de senha não chega. | AT-DON-6, ADMIN-006, OBS-RD-01 | E021, E065 |
| D08 | Quanto do vídeo o colaborador precisa assistir para a aula contar. | 90% do tempo realmente assistido. | AT-DON-7, AT-BK-3 | E156 |
| D09 | O que acontece com os dados de quem sai da empresa, e quem pode excluir uma conta. | Anonimizar, manter o certificado como prova, exclusão só pelo admin. | AT-DON-7, AT-04-A2, AT-16-A5 | E129, E130, E131 |
| D10 | Três recursos prontos e desligados (lembretes inteligentes, metas semanais, estatísticas de estudo): ligar ou remover. | Remover os três. | AT-DON-8, AT-12-A2, PM-R12 | E070, E071, E072 |
| D11 | Passkey: tirar da tela ou construir de verdade. | Tirar. | AT-02-A6, AT-BK-1 | E024 |
| D12 | Bloqueio por IP, país e limites: as telas existem e não bloqueiam. | Retirar as telas e, depois, as tabelas. | AT-16-A4, SEC-001 | E026, E187 |
| D13 | Permissões finas por papel: a tela não controla nada. | Ocultar. | AT-03-C8, AT-BK-2 | E027 |
| D14 | Exigir testes verdes para qualquer mudança entrar, com exceção para o Lovable. | Sim, com exceção só para o Lovable. | AT-05-A3 | E055 |
| D15 | QR Code no certificado: construir ou tirar a promessa da página inicial. | Tirar a promessa agora. | FUNC-005 | E028 |
| D16 | Registro de erros de tela: serviço externo pago ou tabela própria. | Tabela própria, sem custo novo. | AT-10-A2 | E147 |
| D17 | Dar à rotina semanal de inventário os dois acessos que faltam, num repositório público. | Só depois de D03; se continuar público, acesso só de leitura. | AT-05-E7 | E060, E062 |
| D18 | Slack: qual canal recebe os avisos. | Um canal só, escolhido pelo dono. | INT-001 | E057 |
| D19 | Login com Google e Microsoft: o dono cria os aplicativos. | Criar só o do provedor de e-mail da empresa. | INT-003, INT-002 | E067 |
| D20 | Duas funções de servidor que ninguém chama: remover ou manter. | Remover. | INV-E-01, INV-E-03 | E078, E079 |
| D21 | Confirmar que o Lovable não precisa dos arquivos do bun. | Apagar depois de confirmar. | AT-05-A6 | E171 |
| D22 | Texto da política de privacidade e prazo de guarda de cada registro. | O dono fornece o texto; este plano não o redige. | AT-16-A5, AT-09-A5 | E126, E146 |
| D23 | Itens que os próprios planos deixaram "para o futuro": REF-008 (Storybook), FUNC-007 (chat e agendamento na mentoria), FUNC-011 (lembretes por e-mail), GAME-005 (happy hour de pontos), INT-002 (ligação direta com a agenda), PERF-003 (paginação no servidor). | Não fazer agora. | os seis citados | nenhuma (sem etapa) |
| D24 | `progress.txt`: mover para o histórico ou manter como diário dos agentes. | Manter. | AT-07-A5 | E192 |

## 4. Regras globais de execução

Valem para todo executor. Cada etapa foi escrita para quem leu só esta seção e a própria etapa.

1. Uma etapa por vez por agente. Marque a etapa como "em andamento — <agente> — <data/hora>" no CSV antes de começar; não pegue etapa já marcada por outro.
2. Antes de começar: liste as PRs abertas no repositório. Se existir PR aberta tocando os mesmos arquivos, **pare e reporte**; não trabalhe em cima dela.
3. Branch nova a partir da base atualizada, nome único: `claude/<tipo>-E<NNN>-<slug>-<AAMMDD-HHMM>` (tipo = fix | feat | chore | infra | docs). Nunca commit na `main`. Nunca escrever em branch de outro agente.
4. Diff mínimo: só o que a etapa pede. Achou outro problema? Anote em "Achados fora de escopo" (seção 13). Não corrija.
5. Commits curtos com prefixo do tipo. PR com: etapa (`E<NNN>`), IDs da fonte, o que mudou, o que foi verificado de verdade.
6. Risco R3 (DDL, deleção, RLS, segredo, CI, infra, custo, arquitetura): abrir PR e **não mergear** sem aprovação humana registrada.
7. Nunca afirmar que testou ou validou algo que não rodou. Se não conseguiu verificar, marque o item como `não verificado — motivo`.
8. Ao concluir: marque os checkboxes, anexe evidências, atualize o inventário e o status da etapa (`✅ concluída` / `⛔ bloqueada — motivo` / `↩️ revertida`).
9. As restrições do dono, abaixo, prevalecem sobre este plano.

**Restrições do dono (fixas):**

- Merge na `main` publica em produção. Depois de cada merge, confira a publicação e registre o id.
- Ficam com a PR aberta, esperando o dono: migration ou DDL em produção, CI e workflows, segredos, infraestrutura, deleção de dado, mudança de arquitetura ou de custo, conflito com PR de outro agente.
- Segredo nunca entra em código, commit, PR ou conversa.
- Escrita no GitHub só pelo conector do dono; nada de passo manual pedido a ele quando existe conector.

**Regras deste plano:**

- Qualquer alteração em `.github/workflows/`, em ruleset ou em secret é R3, mesmo dentro de uma etapa de código.
- O repositório é público (até D03): não escreva em PR, issue ou commit o passo a passo de falha ainda aberta; cite o ID e reconfirme antes de mexer.
- Arquivos gerados (`inventario/estado/*`, `inventario/ia/*`) não são editados à mão: quem mergeia por último roda o gerador de novo.
- Em etapa de migration, a "inversa" anexada à PR é o registro do estado anterior: ela contém a definição vigente de cada objeto alterado.
- Dependência vence paralelismo. Para ordem e paralelismo, a referência é o `plano_200_etapas.csv`.
- A partir da Onda 6, toda migration passa por homologação, aprovação e só então produção, pelo workflow de E090.

**Legenda.** Risco: R0 documentação ou verificação; R1 código reversível; R2 função de servidor, integração ou rotina; R3 exige aprovação humana. Tipo: `código-front` (site e scripts de apoio do repositório), `edge` (função de servidor), `migration` (banco), `ci` (o que roda nas automações; só é R1 quando não altera workflow), `config` (painéis e arquivos de configuração), `infra`, `teste`, `docs`, `verificação`, `decisão`. Esforço: P, M ou G.

## 5. Mapa de ondas

| Onda | Objetivo de negócio | Etapas | Começa depois de | R3 | Com decisão | Verificação |
|---|---|---|---|---|---|---|
| Preparação | Confirmar que a fonte ainda vale e que há acesso | E001 a E005 (5) | — | 0 | 1 | — |
| 1 | Voltar ao ar com segurança e tirar da tela o que promete e não faz | E006 a E033 (28) | Preparação | 9 | 14 | E033 |
| 2 | Nenhum número errado exibido como real | E034 a E048 (15) | E009 | 5 | 5 | E048 |
| 3 | Testes obrigatórios e integrações que deveriam rodar | E049 a E069 (21) | E009 | 16 | 9 | E069 |
| 4 | Construído e não ligado: ligar ou remover | E070 a E080 (11) | E026, E027 | 2 | 5 | E080 |
| 5 | Raízes: ambiente de teste, backup, publicação controlada | E081 a E093 (13) | E033 | 11 | 9 | E093 |
| 6 | Prova de treinamento gravada só pelo servidor | E094 a E125 (32) | E093 | 22 | 22 | E125 |
| 7 | Segundo ciclo: privacidade, tipos, testes de navegador, operação | E126 a E170 (45) | E125 | 13 | 11 | E170 |
| 8 | Limpeza | E171 a E190 (20) | E170 | 9 | 9 | E190 |
| Fechamento | Documentos corrigidos, inventário reconciliado, nova nota | E191 a E200 (10) | E190 | 0 | 1 | E196, E198, E199 |

Dentro de cada onda, as etapas que podem correr ao mesmo tempo estão no campo "paralelizável com" e na coluna `paralelizavel_com` do CSV.

## 6. As 200 etapas

| Arquivo | Etapas |
|---|---|
| [etapas/00-preparacao.md](etapas/00-preparacao.md) | E001 a E005 |
| [etapas/01-onda-1-a.md](etapas/01-onda-1-a.md) | E006 a E015 |
| [etapas/01-onda-1-b.md](etapas/01-onda-1-b.md) | E016 a E024 |
| [etapas/01-onda-1-c.md](etapas/01-onda-1-c.md) | E025 a E033 |
| [etapas/02-onda-2-a.md](etapas/02-onda-2-a.md) | E034 a E041 |
| [etapas/02-onda-2-b.md](etapas/02-onda-2-b.md) | E042 a E048 |
| [etapas/03-onda-3-a.md](etapas/03-onda-3-a.md) | E049 a E059 |
| [etapas/03-onda-3-b.md](etapas/03-onda-3-b.md) | E060 a E069 |
| [etapas/04-onda-4.md](etapas/04-onda-4.md) | E070 a E080 |
| [etapas/05-onda-5-a.md](etapas/05-onda-5-a.md) | E081 a E087 |
| [etapas/05-onda-5-b.md](etapas/05-onda-5-b.md) | E088 a E093 |
| [etapas/06-onda-6-a.md](etapas/06-onda-6-a.md) | E094 a E104 |
| [etapas/06-onda-6-b.md](etapas/06-onda-6-b.md) | E105 a E115 |
| [etapas/06-onda-6-c.md](etapas/06-onda-6-c.md) | E116 a E125 |
| [etapas/07-onda-7-a.md](etapas/07-onda-7-a.md) | E126 a E136 |
| [etapas/07-onda-7-b.md](etapas/07-onda-7-b.md) | E137 a E147 |
| [etapas/07-onda-7-c.md](etapas/07-onda-7-c.md) | E148 a E158 |
| [etapas/07-onda-7-d.md](etapas/07-onda-7-d.md) | E159 a E170 |
| [etapas/08-onda-8-a.md](etapas/08-onda-8-a.md) | E171 a E180 |
| [etapas/08-onda-8-b.md](etapas/08-onda-8-b.md) | E181 a E190 |
| [etapas/09-fechamento.md](etapas/09-fechamento.md) | E191 a E200 |

Planilha de controle: [plano_200_etapas.csv](plano_200_etapas.csv).

## 7. Esquema de IDs

A auditoria técnica não numera os seus itens. Os IDs abaixo foram derivados para este plano, na ordem em que aparecem no texto dela.

- `AT-DD-An`: achado n da dimensão DD. `AT-DD-Cn`: ação corretiva n da dimensão DD. `AT-DD-En`: evidência sem achado próprio (tabela mais abaixo).
- `AT-R1` a `AT-R3`: itens reservados (só o efeito é público). `AT-DON-1` a `8`: decisões do dono. `AT-NA-1` a `5`: não auditável. `AT-BK-1` a `8`: backlog. `AT-F0-01` a `05`: roteiro imediato.
- Itens de produto mantêm o ID dos planos antigos (`SEC-001`, `INT-001`...). `PM-Rnn`: linha nn do quadro "ROADMAP 23/23" de `PLANO_MELHORIAS.md`. `LOV-P5`: item P5 de `.lovable/plan.md`. `INV-*`: achados de `inventario/ia/INDEX.md` (E função de servidor, F função do banco, T tabela). `OBS-PROG-*`, `OBS-RD-*`: pendências registradas em `progress.txt` e em `docs/agentes/regras-dominio.md`.

| Dim. | Tema | Achados (A) | Ações (C) |
|---|---|---|---|
| 01 | Arquitetura | 1 sessão instável; 2 troca de aba chama o serviço; 3 estado duplicado; 4 gravações compostas; 5 sem ADR | 1 estabilizar sessão; 2 progresso no banco; 3 lint do cliente do banco; 4 um só modelo de busca; 5 ADRs |
| 02 | Autenticação | 1 recuperação de senha; 2 segundo fator contornável; 3 item reservado R2; 4 códigos de reserva nunca gravados; 5 código conferido no navegador; 6 sessões e passkey de fachada; 7 conta desativada segue logada; 8 senha vazada; 9 queda de rede desloga | 1 recuperação; 2 R2; 3 exigência no banco; 4 2FA e códigos; 5 passkey e sessões; 6 derrubar desativado; 7 senha vazada e sessão |
| 03 | Autorização | 1 certificado; 2 pontos; 3 nota enviada pelo navegador; 4 gabarito; 5 conta dos 90%; 6 trilha falsificável; 7 discussões abertas; 8 ação de admin sem trilha; 9 leitura sobre terceiros | 1 certificado; 2 pontos; 3 tentativa e gabarito; 4 90%; 5 auditoria; 6 anônimo; 7 testes de permissão; 8 permissões finas |
| 04 | Banco de dados | 1 banco não reconstruível; 2 dados sem dono; 3 custo por linha e índices; 4 funções mortas | 1 linha de base; 2 chaves; 3 índices; 4 regras de leitura; 5 funções mortas |
| 05 | CI/CD | 1 checagem de tipos oca; 2 testes nunca rodam; 3 produção não depende do CI; 4 diferença banco × repositório; 5 inventário sem alarme; 6 três lockfiles | 1 tipos; 2 testes e lint; 3 regra da `main`; 4 publicação por workflow; 5 detector; 6 Dependabot; 7 lockfile |
| 06 | Integridade de dados | 1 quiz apaga histórico; 2 apagar curso; 3 onboarding; 4 prêmio em dobro; 5 data de conclusão; 6 excluir usuário | 1 salvar quiz; 2 onboarding; 3 arquivar curso; 4 limites e travas; 5 gravação sem ler erro |
| 07 | Documentação | 1 privado × público; 2 três regras de banco; 3 README; 4 sem guia de emergência; 5 planos antigos | 1 corrigir guias; 2 README; 3 guarda de documentação; 4 guias de emergência; 5 ADRs e notas de versão; 6 arquivar planos |
| 08 | Infraestrutura | 1 backup; 2 sem homologação; 3 recriação quebra; 4 registro de migrations; 5 limites e migration de 27/12 não verificados | 1 backup; 2 homologação; 3 migrations do zero; 4 endereço fora das rotinas; 5 limpar versionados |
| 09 | Registros | 1 telemetria; 2 trilha falsificável; 3 funções sem log; 4 desativação sem autor; 5 dado pessoal sem prazo | 1 telemetria; 2 fechar trilha; 3 log estruturado; 4 auditar funções; 5 prazos |
| 10 | Observabilidade | 1 rotinas com falso verde; 2 sem rastreio de erro; 3 indicadores errados; 4 sem metas | 1 resposta real das rotinas; 2 rastreio; 3 indicadores; 4 metas; 5 velocidade real |
| 11 | Lógica de negócio | 1 curso concluído antes da hora; 2 admin não acompanha; 3 nota inflada; 4 quiz grande reprova; 5 fuso; 6 pontos antes do quiz | 1 progresso; 2 uma conta de nota; 3 visão do admin; 4 Brasília; 5 tempo assistido e espera |
| 12 | Manutenibilidade | 1 tela de aula difícil de mexer; 2 recursos desligados; 3 lockfiles | 1 dividir a aula; 2 decidir recursos e guarda; 3 atualizar bibliotecas |
| 13 | Operacionalidade | 1 site parado sem aviso; 2 sem volta; 3 sem chave de desligar | 1 religar; 2 aviso; 3 guias de volta; 4 chaves de recurso |
| 14 | Desempenho | 1 primeira carga; 2 totais do admin; 3 escrita constante | 1 totais no banco; 2 carga inicial; 3 gravação espaçada; 4 cache do aparelho |
| 15 | Qualidade de código | 1 aula quebrada na `main`; 2 erros invisíveis; 3 nada mantém o padrão | 1 correção; 2 lint no CI; 3 erro silencioso; 4 formatador e modelo de PR |
| 16 | Segurança | 1 chave mestra; 2 item reservado R1; 3 processo desligado e bibliotecas; 4 controles falsos; 5 LGPD; 6 item reservado R3; 7 alerta enganoso; 8 destinos de push e webhook; 9 dispositivo e fotos | 1 trocar chave; 2 R1; 3 GitHub e bibliotecas; 4 R3; 5 bloqueios; 6 LGPD; 7 push, alerta e webhook; 8 cabeçalho e fotos |
| 17 | Testes | 1 suíte não protege; 2 teste verde esconde defeito; 3 cobertura desconhecida | 1 rodar a suíte; 2 banco descartável; 3 seis fluxos; 4 testes de fachada |
| 18 | Tipagem | 1 tipos não protegem; 2 contornos de tipo | 1 ligar o verificador; 2 regerar tipos; 3 modo estrito; 4 esquema nas respostas |
| 19 | Validação | 1 tela como única barreira; 2 textos sem limite; 3 funções confiam no corpo; 4 duas regras de senha | 1 coerência no banco; 2 esquema nas funções; 3 foto; 4 senha |
| 20 | Operações | 1 sem segunda conferência; 2 correção urgente sem caminho; 3 biblioteca depende de lembrar | 1 prova de tela; 2 rotina mensal; 3 guia de correção urgente; 4 notas de versão |

| Evidência | O que é | Linha em `docs/AUDITORIA_TECNICA.md` |
|---|---|---|
| AT-01-E6 | 57 arquivos de tela falam direto com o banco | 66 |
| AT-01-E7 | dois modelos de busca de dados | 67 |
| AT-01-E8 | regra de negócio dentro da tela | 68 |
| AT-01-E10 | camada de cache pela metade | 70 |
| AT-04-E2 | registro de migrations com 49 linhas para 102 arquivos | 390, 667 |
| AT-05-E4 | `main` sem proteção | 450 |
| AT-05-E5 | 34 bibliotecas vulneráveis e alertas desligados | 451 |
| AT-05-E6 | banco e funções publicados à mão | 452 |
| AT-05-E7 | inventário semanal nunca abre PR | 453 |
| AT-05-E8 | acessos de teste cadastrados e sem uso | 454 |
| AT-05-E9 | comentário do workflow cita outro projeto | 455 |
| AT-08-E1 | variáveis de servidor sem uso na Vercel | 673 |
| AT-08-E4 | endereço do projeto fixo nas rotinas | 668 |
| AT-08-E8 | arquivos temporários versionados | 672 |
| AT-10-E1 | relatório semanal falhava com o painel mostrando 0% de falha | 799 |
| AT-12-E7 | bibliotecas de teste entre as de produção | 922 |
| AT-14-E5 | uma consulta por trilha | 995 |
| AT-15-E5 | 27 gravações sem ler o erro | 526 |
| AT-16-E7 | cabeçalho de segurança com script embutido liberado | 1097 |
| AT-18-E7 | respostas do banco aceitas sem conferência | 1248 |
| AT-19-E1 | texto sem tratamento em e-mail (ligado ao item reservado R3) | 1125 |
| AT-19-E7 | foto de perfil conferida só pelo tipo declarado | 1284 |

## 8. Matriz de rastreabilidade

Em [MATRIZ_RASTREIO.md](MATRIZ_RASTREIO.md): 275 itens, cada um com as etapas que o resolvem. Itens sem etapa: os 5 de D23 (seção 3) e os 95 excluídos (seção 11). Nenhum ID da fonte fica sem destino.

## 9. Etapas a revalidar e diferenças conhecidas

**Revalidar (a `main` mudou depois do plano):** E006 e E007 começam reconfirmando a evidência no commit `5b985c1` ou mais novo. Se a chamada de `useConfirmExit` já estiver antes dos retornos antecipados, E006 fecha como "resolvido por terceiros", com o comando do checklist e a saída como prova. E007 continua aberta: o teste criado pela PR #162 confere a ordem das chamadas no código-fonte e não renderiza a tela, que é o aceite dela (conferido em `5b985c1`). E008 segue normalmente.

**Diferenças entre o texto das etapas e a planilha** (valem os valores da planilha):

- E147 cita E148 como paralelizável, mas E148 depende de E147. Na planilha, E147 é paralelizável só com E138 e E141.
- E031 e E032 citam uma à outra como paralelizáveis e tocam o mesmo arquivo (`docs/agentes/mapa-repo.md`). Na planilha não são paralelas entre si.
- E061 está como `código-front`, mas mexe em scripts do repositório (ver a legenda da seção 4).

## 10. Autoverificação (31/12/2026)

Feita por script sobre os arquivos desta pasta, na branch do plano:

- 200 etapas, E001 a E200, sem repetição; 13 campos preenchidos em todas.
- Toda etapa tem pelo menos um ID de origem; os 199 achados e ações da auditoria aparecem em alguma etapa.
- Nenhuma etapa depende de etapa posterior; nenhuma etapa é paralela a uma etapa da qual depende (com as diferenças da seção 9).
- As 87 etapas R3 têm aprovação humana e estado anterior no checklist; toda etapa que cita `.github/workflows` é R3.
- Toda onda termina com etapa de verificação; toda verificação termina com "resultado registrado no plano + decisão de fluxo".
- A planilha e a matriz foram geradas das próprias etapas e conferidas byte a byte depois de publicadas.

Não conferido por script: se cada checklist é de fato executável no ambiente dos executores (os comandos não foram rodados) e se etapas paralelas tocam a mesma tabela do banco (só arquivos foram comparados).

## 11. Excluídos

| Item | Motivo |
|---|---|
| 87 itens de produto: A11Y-001, 003 a 010; ADMIN-002 a 005, 007; FUNC-001 a 004, 006, 008 a 010, 012 a 022; GAME-001 a 004, 006 a 012; INT-004; MOB-001 a 004; PERF-001, 002, 004 a 008; REF-001 a 007; SEC-002 a 004; SEO-001 a 006; UI-001 a 010, 012 a 016 | Marcados como concluídos em `PLANO_IMPLEMENTACAO_PENDENTES.md` e não desmentidos pela auditoria técnica. Não reconferidos um a um. |
| INV-E-02 (`generate-sitemap` "sem chamador") | É chamada de fora, pelo `robots.txt`. |
| INV-T-02 (10 tabelas "sem uso no código") | Usadas por funções e gatilhos dentro do banco. |
| OBS-PIP-01 (histórico de validações do plano de pendentes) | Registro histórico, sem ação. |
| Lacunas da auditoria sem ação corretiva: dicionário de dados; arquivos com mais de 300 linhas; CORS aberto nas funções; leituras sem limite; substitutos permissivos nos testes | A auditoria aponta e não pede ação própria; parte é coberta por outras etapas (E143, E166). |

## 12. Diagramas de dependência por onda

### Preparação

```mermaid
graph LR
  E001
  E002
  E003
  E002 --> E004
  E002 --> E005
```

### Onda 1

```mermaid
graph LR
  E001 --> E006
  E006 --> E007
  E004 & E006 & E007 --> E008
  E008 --> E009
  E010
  E010 --> E011
  E010 --> E012
  E012 & E009 --> E013
  E010 --> E014
  E014 & E009 --> E015
  E002 --> E016
  E005 & E016 --> E017
  E009 & E017 --> E018
  E005 & E018 --> E019
  E020
  E005 --> E021
  E022
  E009 & E020 & E021 & E022 --> E023
  E024
  E024 --> E025
  E025 --> E026
  E027
  E028
  E029
  E003 & E029 --> E030
  E030 --> E031
  E026 --> E032
  E009 & E011 & E013 & E015 & E018 & E019 & E023 & E025 & E026 & E027 & E028 & E031 & E032 --> E033
```

### Onda 2

```mermaid
graph LR
  E009 --> E034
  E034 --> E035
  E035 --> E036
  E009 --> E037
  E003 & E004 --> E038
  E038 --> E039
  E003 & E004 --> E040
  E040 --> E041
  E039 & E041 --> E042
  E003 & E004 --> E043
  E043 --> E044
  E003 & E004 --> E045
  E037 & E045 --> E046
  E036 --> E047
  E036 & E039 & E042 & E044 & E046 & E047 --> E048
```

### Onda 3

```mermaid
graph LR
  E009 --> E049
  E049 --> E050
  E049 --> E051
  E050 & E051 --> E052
  E052 --> E053
  E053 --> E054
  E054 --> E055
  E005 --> E056
  E009 --> E057
  E003 & E004 --> E058
  E058 --> E059
  E005 --> E060
  E044 --> E061
  E060 & E061 --> E062
  E054 --> E063
  E004 & E018 --> E064
  E021 & E023 --> E065
  E009 --> E066
  E009 --> E067
  E009 --> E068
  E055 & E056 & E057 & E059 & E062 & E063 & E064 & E065 & E066 & E067 & E068 --> E069
```

### Onda 4

```mermaid
graph LR
  E026 & E027 --> E070
  E070 --> E071
  E070 --> E072
  E070 --> E073
  E047 & E070 --> E074
  E070 --> E075
  E071 & E072 & E073 & E074 & E075 --> E076
  E076 --> E077
  E004 & E018 --> E078
  E004 & E018 --> E079
  E077 & E078 & E079 --> E080
```

### Onda 5

```mermaid
graph LR
  E033 --> E081
  E081 --> E082
  E004 & E064 --> E083
  E083 --> E084
  E054 & E083 --> E085
  E043 --> E086
  E005 --> E087
  E081 & E087 --> E088
  E054 & E081 --> E089
  E084 & E089 --> E090
  E085 --> E091
  E091 --> E092
  E082 & E086 & E088 & E090 & E092 --> E093
```

### Onda 6

```mermaid
graph LR
  E093 --> E094
  E094 --> E095
  E046 & E095 --> E096
  E093 --> E097
  E047 & E097 --> E098
  E097 --> E099
  E098 & E099 --> E100
  E100 --> E101
  E046 & E093 --> E102
  E100 & E102 --> E103
  E103 --> E104
  E093 --> E105
  E100 & E105 --> E106
  E106 --> E107
  E093 --> E108
  E104 & E108 --> E109
  E109 --> E110
  E096 --> E111
  E100 & E104 --> E112
  E107 --> E113
  E093 --> E114
  E023 --> E115
  E114 --> E116
  E075 & E115 & E116 --> E117
  E093 --> E118
  E115 & E118 --> E119
  E093 --> E120
  E120 --> E121
  E119 & E121 --> E122
  E122 --> E123
  E104 --> E124
  E096 & E101 & E107 & E110 & E111 & E112 & E113 & E117 & E123 & E124 --> E125
```

### Onda 7

```mermaid
graph LR
  E125 --> E126
  E125 --> E127
  E125 --> E128
  E128 --> E129
  E129 --> E130
  E126 & E130 --> E131
  E125 --> E132
  E132 --> E133
  E133 --> E134
  E134 --> E135
  E133 --> E136
  E125 --> E137
  E137 --> E138
  E138 --> E139
  E107 & E090 --> E140
  E125 --> E141
  E141 --> E142
  E052 --> E143
  E104 & E143 --> E144
  E125 --> E145
  E117 & E126 --> E146
  E041 & E145 --> E147
  E044 & E066 & E147 --> E148
  E041 & E090 --> E149
  E147 & E148 --> E150
  E145 --> E151
  E139 --> E152
  E138 --> E153
  E127 & E153 --> E154
  E125 --> E155
  E107 --> E156
  E090 & E122 --> E157
  E157 --> E158
  E055 & E082 --> E159
  E159 --> E160
  E056 & E088 --> E161
  E151 --> E162
  E139 & E150 --> E163
  E149 --> E164
  E156 --> E165
  E107 & E138 & E165 --> E166
  E147 & E166 --> E167
  E139 & E167 --> E168
  E139 --> E169
  E131 & E135 & E136 & E140 & E144 & E146 & E150 & E152 & E154 & E158 & E160 & E161 & E162 & E164 & E168 & E169 --> E170
```

### Onda 8

```mermaid
graph LR
  E170 --> E171
  E082 --> E172
  E171 --> E173
  E173 --> E174
  E174 --> E175
  E130 --> E176
  E124 & E176 --> E177
  E062 & E090 --> E178
  E178 --> E179
  E154 --> E180
  E152 --> E181
  E064 --> E182
  E151 --> E183
  E170 --> E184
  E032 & E083 --> E185
  E160 --> E186
  E124 & E130 --> E187
  E029 & E087 --> E188
  E139 --> E189
  E172 & E175 & E177 & E179 & E180 & E181 & E182 & E183 & E184 & E185 & E186 & E188 & E189 --> E190
```

### Fechamento

```mermaid
graph LR
  E190 --> E191
  E191 --> E192
  E190 --> E193
  E192 & E193 --> E194
  E190 --> E195
  E191 & E194 & E195 --> E196
  E196 --> E197
  E196 --> E198
  E196 --> E199
  E197 & E198 & E199 --> E200
```

## 13. Achados fora de escopo

_Seção reservada aos executores. Anote aqui: data, etapa em que o achado apareceu, o que foi visto e onde (arquivo e linha). Não corrija._

| Data | Etapa | Achado | Onde |
|---|---|---|---|
| | | | |
