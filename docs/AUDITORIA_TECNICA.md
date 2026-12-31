# Auditoria técnica do Multiplixe V2, rumo ao 10/10

> Data: 31/12/2026 · Base: `main` @ `a974e3e` (30/12/2026) · Só leitura: nenhum código, banco ou serviço foi alterado.
> Levantamento iniciado em 25/12 sobre `b565e93` e reconferido depois das 15 mudanças mescladas entre 27 e 30/12. A PR #160 (navegação) entrou enquanto o relatório era fechado e não foi avaliada.
> Primeira avaliação com nota medida. O "10/10" de 18/04/2026 em `PLANO_MELHORIAS.md` não tinha medição.

**Nota ponderada: 3,8 / 10.** O sistema tem muita coisa pronta e um perímetro razoável, mas não cumpre com segurança a sua função central: provar quem aprendeu o quê. Certificado, nota e pontos podem ser forjados por quem tem conta; o admin não enxerga o progresso dos alunos; e a versão atual do código quebra a tela de aula quando for publicada. O uso real ainda é quase zero, então dá para corrigir sem remendar histórico.

## Como ler

- **[LAB]**: comportamento executado num PostgreSQL 16 temporário, sem rede, com as migrations do repositório e os esquemas do Supabase simulados. Duas adaptações: `20261125150600` roda primeiro (cria o tipo `app_role`) e só uma das duas migrations que criam `saved_filters` entra (`20260102115559` ou `20260107105605`). Vale para o que o código versionado constrói; o banco vivo pode ter mudanças feitas à mão depois de 28/11.
- **Retrato de 28/11**: `inventario/estado/banco.json`, leitura real do banco feita pelo próprio projeto. As contagens de policies por tabela batem com o laboratório nas 77 tabelas.
- **[NÃO VERIFICADO]**: depende do banco ou do painel vivos. A lista do que não foi auditável está no fim.
- Os trechos de código são propostas, não executadas.
- Prioridade: P0 (ou CRÍTICA) antes de abrir o sistema à equipe; P1 (ou ALTA) no primeiro ciclo; P2 e P3 (ou MÉDIA e BAIXA) depois. A ordem que vale é a do roadmap.
- Segredo aparece por arquivo e linha, nunca pelo valor.
- **Reservado (R1 a R3):** três falhas alcançáveis hoje sem login aparecem só pelo efeito. O detalhe foi entregue ao dono e entra aqui quando estiverem corrigidas, porque este repositório é público.

## Fase 0. Inventário do sistema

**O que é:** plataforma interna de treinamento da Promo Brindes: cursos, trilhas, playbooks, vídeos, quizzes, flashcards, mentoria, gamificação (XP, ligas, loja) e certificados com verificação pública.

| Camada | O que existe | Evidência |
|---|---|---|
| Repositório | `adm01-debug/Multiplixe_V2`, público, `main` sem proteção, 849 commits (635 do robô do Lovable), sem PR pendente | GitHub, 31/12 |
| Tamanho | 737 arquivos versionados; 433 arquivos TS/TSX de produto com 62.546 linhas; 104 arquivos em `src/test` | `git ls-files`, AST |
| Aplicação | React 18, Vite 5, TypeScript 5.8, Tailwind e shadcn, TanStack Query, 28 rotas | `package.json`, `src/App.tsx:134-162` |
| Servidor | 13 Edge Functions (Deno) | `supabase/functions` |
| Banco | Supabase/Lovable Cloud `ywsblgsikhiscvpmopkp`, Postgres 17.6, 25 MB; 77 tabelas com RLS, 212 policies, 114 funções (101 `SECURITY DEFINER`), 65 gatilhos, 102 migrations | retrato de 28/11 e [LAB] |
| Rotinas | 9 `pg_cron` (push, webhooks, resumo semanal, ligas, limpezas) | retrato de 28/11 |
| Integrações | Resend (e-mail), IA do Lovable, Web Push, webhooks de saída, `api.ipify.org`; login Google e Microsoft ocultos até serem ligados. Bitrix24, n8n e Sentry: não usados | `grep` em `src` e `supabase` |
| Hospedagem | Vercel, projeto `multiplixe-v2`, site estático, sem domínio próprio | Vercel, 31/12 |
| Último deploy | Pronto em 27/12, commit `d42df8c`. Depois disso, deploys de produção `BLOCKED` e projeto fora do ar; 14 mudanças da `main` não publicadas | Vercel, 31/12 |
| CI | 2 workflows: `guardas.yml` e `inventario-estado-semanal.yml` | `.github/workflows` |
| Ambientes | Um só banco para produção, preview e desenvolvimento | `.env`, dimensão 8 |
| Uso real | 3 perfis, 1 admin, 8 cursos, 25 aulas, 5 quizzes, 5 progressos de curso, 0 certificados, 0 tentativas de quiz | retrato de 28/11 |

**Segredos e exposição:** varredura dos 834 commits da `main` até 25/12 e das referências de PR e de arquivo: só chaves públicas (`anon`). Exceção grave: a função `migrate-helper` (código de acesso fixo; devolvia a chave mestra e o endereço do banco) esteve na `main` pública entre 02/08 e 26/11/2026, com um intervalo em agosto (commits `8606cea`, `a124f9f`, `580966a`, `247911b`), e segue no histórico. Não estava entre as 13 funções publicadas em 28/11. A troca da chave mestra não está comprovada. Nenhum backup de banco publicado em artefato do Actions.

### Mesmo problema, várias dimensões

| Problema | Dimensões |
|---|---|
| Tela de aula quebrada na `main`, site parado | 15, 13, 17, 20 |
| Certificado, nota e XP forjáveis | 3, 6, 11, 19 |
| Progresso errado e admin sem visão dos alunos | 11, 1, 14 |
| CI que confere 0 arquivos e não roda testes | 5, 17, 18, 15 |
| Banco que não renasce do código, sem backup provado | 8, 4 |
| Erros que ninguém vê | 9, 10, 15 |
| Recuperação de senha que não entrega | 2 |

## Fase 1. Análise das 20 dimensões

O prompt cita 22 dimensões e descreve 20; foram avaliadas as 20 descritas.

### 1. Arquitetura — 5,5/10

**Por que essa nota.** As pastas são previsíveis, não há ciclo de importação e a camada `lib/` guarda regra pura sem depender de tela. Mas a separação entre tela e dados é parcial: 57 arquivos de `src/components` e `src/pages` importam o cliente do banco, praticamente o mesmo número da camada que deveria concentrar isso (58 em `hooks` e `lib`). Convivem dois modelos de busca de dados sem regra de quando usar cada um, e o mais usado (busca manual em `useEffect`) causa falhas visíveis ao aluno. A regra "curso concluído" é calculada na tela. Não há nenhum ADR. Não é menor porque o grafo é limpo, as rotas são isoladas por `lazy` e a integração externa está nas edges.

**Evidências**
- ✅ Zero ciclos: `inventario/ia/grafo.json` diz `ciclos.total = 0`, e o grafo refeito nesta auditoria (importações estáticas mais `import type`, componentes fortemente conexos) também deu zero.
- ✅ Direção das dependências: uma única inversão em `src`, `src/hooks/use-toast.ts` importa tipo de `src/components/ui/toast.tsx` (padrão do shadcn). Nenhum arquivo de `lib/` importa componente ou página.
- ✅ 28 páginas em `src/pages`, todas com `lazy` e fronteira de erro por rota (`src/App.tsx:36-63` e `RouteErrorBoundary` em cada rota).
- ✅ Regra pura extraída e testável: `src/lib/powerups.ts`, `src/lib/chapters.ts`, `src/lib/achievementAdmin.ts`, `src/lib/platformSettings.ts`.
- ✅ Chamada externa sensível fica no servidor: 13 edges em `supabase/functions/`; e-mail, IA, push e webhook não saem do navegador.
- ❌ 57 arquivos de tela importam `@/integrations/supabase/client` (`grep -rlE "integrations/supabase/client" src/components src/pages`): 46 em `components`, 11 em `pages`. Consultas `.from/.rpc` por AST: hooks 210, components 142, pages 38, lib 4. Ou seja, 46% das 394 consultas do front estão fora da camada de dados.
- ❌ Dois modelos de busca: 30 arquivos com React Query, 70 com Supabase + `useEffect` sem React Query.
- ❌ Regra de negócio na tela: percentual e conclusão do curso em `src/pages/LessonPlayer.tsx:234-239`; liberação do quiz por espera (cooldown) em `src/components/quiz/CourseQuizModal.tsx:70-92`.
- ❌ Nenhum ADR: `find . -iname "*adr*"` só devolve vazio. As decisões (Lovable como autor das migrations, saída do Lovable Cloud, dois lockfiles) estão espalhadas em `AGENTS.md` e `docs/agentes/`.
- ❌ `src/hooks/useCachedQuery.ts` foi criado como camada de cache e ficou pela metade: 7 dos 11 hooks não têm nenhum uso (`useCourseDetail`, `useLearningPathDetail`, `useUserXPCached`, `useUserAchievementsCached`, `useUserStreakCached`, `useLeaderboardCached`, `useNotificationsCached`).

**Achados**

1. **Alta — trocar de aba ou renovar a sessão desmonta a aula e o quiz em andamento.** O provedor grava um objeto `User` novo a cada evento de autenticação (`src/hooks/useAuth.tsx:44` e `:60`), sem comparar o `id`. `LessonPlayer` e `CourseDetail` buscam dados com `[user, …]` como dependência e ligam `setLoading(true)` (`src/pages/LessonPlayer.tsx:130,145`; `src/pages/CourseDetail.tsx:40,61`); com `loading` ligado, a tela inteira vira um carregador (`LessonPlayer.tsx:247`; `CourseDetail.tsx:80`). O vídeo, a anotação sendo digitada e o quiz aberto são desmontados. As respostas do quiz vivem só em `useState` (`src/components/quiz/QuizPlayer.tsx:74`). O gatilho é certo a cada 30 minutos (`useSessionRotation.ts:33` renova a sessão) e, pelo comportamento documentado do supabase-js, também ao voltar para a aba (`SIGNED_IN` é reemitido). *Negócio:* o aluno perde o quiz final sem entender por quê. Refutação tentada: nenhum ponto compara o `id`, e nenhum dos dois efeitos distingue primeira carga de recarga. Não reproduzido em navegador.
2. **Média — a mesma troca de aba chama serviço externo e edge.** `SIGNED_IN` dispara `checkNewDevice()` (`useAuth.tsx:48-52`), que consulta `api.ipify.org` e a edge `detect-new-device`. *Negócio:* e-mails e alertas de "novo dispositivo" e custo de função sem login de verdade.
3. **Média — estado do servidor duplicado por componente.** `useUserXP` tem estado próprio e é usado em 7 lugares (barra inferior, Dashboard, player, Perfil etc.); `useAdminRole`, em 8. Cada montagem é uma ida ao banco, e somar XP no player (`addXP`) atualiza só a cópia do player. *Negócio:* números de XP diferentes na mesma tela.
4. **Média — gravações compostas são feitas pelo navegador, uma a uma.** Salvar quiz (`QuizManager.tsx:202-226`), permissões (`PermissionsManager.tsx:116-137`) e importação CSV (`CourseCsvImport.tsx:80`) são vários comandos sem transação. Queda no meio deixa o dado pela metade. O caso do quiz é grave e está detalhado na dimensão 6.
5. **Baixa — sem ADR**, um agente novo não sabe qual dos dois modelos de dados seguir e repete o antigo.

**Checklist**

| Item | Situação |
|---|---|
| Separação UI/lógica/dados/integrações | parcial: 46% das consultas fora de hooks/lib |
| Padrão explícito | parcial: camadas por tipo, sem regra escrita para busca de dados |
| Pastas previsíveis | ✅ `components/<domínio>`, `hooks`, `lib`, `pages` |
| Desacoplamento | parcial: cliente do banco importado por 115 arquivos |
| Sem ciclos | ✅ 0 (dois métodos) |
| Inversão de dependências | ❌ cliente concreto importado direto; só `videoOffline.ts` recebe armazenamento e `fetch` por parâmetro |
| Fronteiras | parcial: `ErrorBoundary` por rota; sem fronteira de domínio |
| Comunicação entre serviços | ✅ edges por `functions.invoke`; fila de webhook no banco |
| ADRs | ❌ nenhum |
| Extensibilidade | parcial: nova tela é simples, nova regra de progresso exige mexer em tela |

**Gaps para 10/10.** Consultas só em `hooks`/`lib`, com o lint impedindo o contrário; um só modelo (React Query); sessão estável por `id`; regras de progresso no banco; ADRs das decisões vivas; hooks de cache mortos removidos.

**Ações corretivas**

**[ALTA] [ARQUITETURA] — Estabilizar o usuário da sessão e não desmontar a tela em recarga**
Impacto: alto · Esforço: 3 h · Tipo: correção
Arquivos: `src/hooks/useAuth.tsx`, `src/pages/LessonPlayer.tsx`, `src/pages/CourseDetail.tsx`
Descrição: manter a referência quando o `id` não muda e disparar a checagem de dispositivo só em login novo.
```ts
const aplicar = (s: Session | null) => {
  setSession(s);
  setUser((atual) => (atual?.id === s?.user?.id && atual?.updated_at === s?.user?.updated_at ? atual : s?.user ?? null));
  setLoading(false);
};
```
Nas telas, depender de `user?.id` e ligar `loading` só quando `course` ainda é nulo.
Aceite: teste que emite `TOKEN_REFRESHED` e `SIGNED_IN` com o mesmo `id` e confirma que o player continua montado, sem nova consulta e sem chamada a `detect-new-device`.

**[ALTA] [ARQUITETURA] — Mover o cálculo de progresso e conclusão do curso para o banco**
Impacto: alto · Esforço: 1 dia · Tipo: refatoração com migration
Arquivos: nova migration, `src/pages/LessonPlayer.tsx`
Descrição: gatilho em `user_lesson_progress` que recalcula `user_course_progress` pela contagem real; a tela só lê.
```sql
select round(100.0 * count(*) filter (where p.is_completed) / nullif(count(*),0))
from public.lessons l left join public.user_lesson_progress p
  on p.lesson_id = l.id and p.user_id = new.user_id
where l.course_id = new.course_id;
```
Aceite: concluir 1 de 2 aulas dá 50% mesmo com o vídeo rodando até o fim; escrita direta do percentual pelo aluno é recusada.

**[MÉDIA] [ARQUITETURA] — Proibir o cliente do banco fora de hooks e lib**
Impacto: médio · Esforço: 1 h a regra, 5 a 8 dias a migração dos 57 arquivos, por fatias · Tipo: guarda
Arquivos: `eslint.config.js`
```js
{ files: ["src/components/**", "src/pages/**"],
  rules: { "no-restricted-imports": ["error", { patterns: ["@/integrations/supabase/client"] }] } }
```
Aceite: arquivo novo de tela com o cliente do banco reprova no CI; a lista de exceções só diminui.

**[MÉDIA] [ARQUITETURA] — Unificar XP, papel e conquistas em React Query**
Impacto: médio · Esforço: 1 dia · Tipo: refatoração
Arquivos: `src/hooks/useUserXP.ts`, `useAdminRole.ts`, `useAchievements.ts`, `useStreaks.ts`
Descrição: `useQuery({ queryKey: queryKeys.user.xp(id) })` e `invalidateQueries` em `addXP`.
Aceite: o Dashboard faz uma consulta a `user_xp`, e o XP ganho na aula aparece na barra inferior sem recarregar.

**[BAIXA] [ARQUITETURA] — Registrar as decisões vivas em ADRs curtos**
Impacto: médio · Esforço: 3 h · Tipo: documentação
Arquivos: `docs/adr/0001-*.md` em diante (dados via React Query, migrations e Lovable, npm como gerenciador, progresso no banco)
Aceite: quatro ADRs com contexto, decisão e consequência, citados em `AGENTS.md`.

### 2. Autenticação — 4,0/10

**Por que essa nota.** A base é boa: Supabase Auth, renovação automática de token, domínio corporativo validado no banco e um portão de segundo fator na tela. Não é maior porque quatro recursos que a tela promete não funcionam: recuperar senha (o e-mail não sai e o admin vê "enviado"), códigos de backup do 2FA (a gravação sempre falha), login por biometria (não existe) e encerrar sessão remota (não encerra). O 2FA só vale na tela: a API aceita a sessão de só-senha em quase tudo. E o bloqueio por tentativas não protege como deveria (R2). Não é menor porque a senha em si é tratada pelo GoTrue, o papel de admin exige segundo fator quando ele existe e não há senha ou token de sessão exposto.

**Evidências**
- ✅ Cliente com `persistSession` e `autoRefreshToken` — `src/integrations/supabase/client.ts:11-15`.
- ✅ Cadastro fora do domínio é recusado no banco, não só no formulário — `supabase/migrations/20261129110000_gate_dominio_signup.sql:13`, `supabase/config.toml:3-5`. Hook ligado no projeto real: [NÃO VERIFICADO].
- ✅ Troca de papel e edição do próprio 2FA exigem `aal2` quando há TOTP — `20261126200500_acao_sensivel_exige_segundo_fator.sql:79-112`. [LAB] admin com 2FA em sessão de só-senha não consegue promover ninguém.
- ✅ Logout chama `signOut()` (escopo global por padrão no SDK) — `src/hooks/useAuth.tsx:113-119`.
- ❌ 2FA conferido só na tela: `src/components/security/MFAChallengeGate.tsx:42-46`. Só 4 tabelas têm policy com `segundo_fator_verificado()` (`user_mfa_settings`, `user_roles`, `permissions`, `role_permissions`).
- ❌ `upsert` sem `onConflict` em `src/hooks/useMFA.ts:110` e `:206`, numa tabela cuja PK é `id` e `user_id` é UNIQUE. [LAB] segunda gravação: `duplicate key value violates unique constraint "user_mfa_settings_user_id_key"`.
- ❌ Passkey: desafio gerado no próprio navegador e nenhuma verificação no servidor; a função de autenticar (`src/hooks/usePasskeys.ts:211`) não tem nenhum chamador (`grep -rn authenticateWithPasskey src`).
- ❌ E-mail de recuperação sai de `onboarding@resend.dev`, o retorno do envio não é lido e a resposta é sempre "email enviado" — `supabase/functions/approve-password-reset/index.ts:116-120,177`.
- ❌ `user_sessions` nunca é gravada por ninguém (`grep` em `src` e `supabase/functions`: só leitura e exclusão, `src/hooks/useUserSessions.ts:32,59,76`); 0 linhas no retrato de 28/11.
- ❌ Nenhum teste cobre login, logout ou refresh reais: `src/test/auth.test.tsx` testa expressões regulares declaradas no próprio teste.
- ❌ Adoção zero de 2FA: `user_mfa_settings` com 0 linhas e 1 linha em `user_roles` (retrato de 28/11), ou seja, o único admin entra só com senha.

**Achados**
1. **Alta — Recuperação de senha não entrega o e-mail e diz que entregou.** Quem esquece a senha fica fora, e o admin acredita que resolveu. Se `RESEND_API_KEY` não existir, o envio é pulado sem erro (`approve-password-reset/index.ts:116`); se existir, o remetente é o domínio de teste do Resend, que só entrega para o dono da conta Resend, e o SDK devolve `{ error }` em vez de lançar exceção (`:119`, retorno ignorado). `PLANO_IMPLEMENTACAO_PENDENTES.md:1854` registra a chave como pendente. O mesmo remetente de teste está em `detect-new-device/index.ts:98` e `weekly-admin-digest/index.ts:260`. Valor atual do secret: [NÃO VERIFICADO].
2. **Alta — Segundo fator contornável por quem tem a senha.** O 2FA protege a tela, não os dados. (a) Com sessão `aal1`, o PostgREST responde normalmente; [LAB] admin com 2FA ativo e sessão de só-senha leu todos os perfis, alterou curso, creditou moedas e trocou a lista de domínios autorizados a se cadastrar. (b) O próprio portão se abre com uma marca em `sessionStorage` (`MFAChallengeGate.tsx:42`). (c) `docs/agentes/regras-dominio.md` registra que o fator pode ser removido pela API com sessão de só-senha ("medido em 26/11/2026"; [NÃO VERIFICADO] por esta auditoria); a mitigação é um cron que detecta depois (`20261129120000:10`).
3. **Alta — O bloqueio por tentativas de login não protege como a tela sugere** e pode ser usado contra o dono da conta. **Reservado R2**: o detalhe foi entregue ao dono.
4. **Alta — Códigos de backup do 2FA nunca são gravados.** Ao ativar o 2FA, `verifyTOTPEnrollment` cria a linha e, em seguida, `generateBackupCodes` tenta criar outra e falha (`MFAEnrollmentDialog.tsx:52-59`, `useMFA.ts:206`). O usuário não recebe código nenhum: perdeu o celular, perdeu a conta. Pelo mesmo motivo, quem desativa e reativa o 2FA fica com `totp_enabled = false`, e as policies de `aal2` deixam de valer para ele.
5. **Média — Código de backup é aceito pelo hash, e o hash é legível.** [LAB] sessão `aal1` lê `backup_codes` (policy de SELECT em `20260417173548:14`) e `consumir_codigo_backup(p_hash)` aceita o próprio hash (`20261126200500:34`). Hoje o achado 4 deixa isso sem efeito prático; ao corrigir o 4, este vira Alta.
6. **Média — "Encerrar sessão" e "Passkey" são de fachada.** `src/pages/SecurityDashboard.tsx:40-53` mostra "Sessão encerrada com sucesso" após apagar uma linha de uma tabela que ninguém alimenta; `PasskeyManager.tsx` anuncia "login sem senha usando biometria" sem existir esse login.
7. **Média — Desativar usuário não derruba a sessão aberta.** `admin.auth.admin.signOut(userId, "global")` recebe um UUID onde a API espera o JWT da sessão; o erro volta em `{ error }` e ninguém lê (`admin-user-actions/index.ts:117`). O ban impede novo login e renovação, mas o token em uso vale até expirar, e nenhuma policy consulta `profiles.is_active` (0 no LAB).
8. **Baixa — Senha vazada nunca é detectada em produção.** O front consulta `api.pwnedpasswords.com` (`PasswordStrengthIndicator.tsx:47`), mas a CSP não libera esse endereço em `connect-src` (`vercel.json:8`); o erro é engolido e o cadastro segue. Também só roda no cadastro, nunca em `ResetPassword.tsx`.
9. **Baixa — Queda de rede desloga.** `useSessionRotation.ts:33-36` faz `signOut()` para qualquer erro de `refreshSession`, inclusive falta de internet, e o logout é global. O SDK já renova sozinho.

**Checklist**

| Item | Estado | Evidência curta |
|---|---|---|
| Mecanismo definido | ✅ | Supabase Auth; e-mail e senha; OAuth oculto se desligado (`socialLogin.ts`) |
| Login/logout/refresh testado | ❌ | testes não chamam o cliente de auth |
| Expiração com refresh | ✅ | `autoRefreshToken`; duração do JWT [NÃO VERIFICADO] |
| Token protegido (cookies) | parcial | `localStorage`, sem cookie httpOnly; CSP reduz XSS, mas com `unsafe-inline` |
| MFA | parcial | TOTP existe; só na tela; backup quebrado; 0 usuários |
| Rate limit | parcial | só o nativo do GoTrue [NÃO VERIFICADO]; `check_rate_limit` sem chamador |
| Lockout | ❌ | reservado R2 |
| Política de senha | parcial | 8+ com classes no front (`Auth.tsx:24`); no servidor [NÃO VERIFICADO] |
| Recuperação segura | ❌ | desenho com aprovação humana é seguro, mas não entrega |
| Logout efetivo | parcial | o próprio sim; remoto e desativação não |
| Corrida no refresh | ✅ | trava do SDK entre abas; ressalva do achado 9 |

**Gaps para 10/10.** Entregar o e-mail de recuperação e provar com uma caixa real; exigir `aal2` nas tabelas de admin; 2FA obrigatório para admin; refazer o bloqueio no servidor (R2); passkey de verdade ou nenhuma; testes de login, expiração, logout e 2FA contra um Supabase de teste.

**Ações corretivas**

**[CRÍTICA] [Autenticação] — Fazer a recuperação de senha funcionar e parar de dizer que enviou**
Impacto: Alto · Esforço: M · Tipo: correção de bug + configuração
Arquivos: `supabase/functions/approve-password-reset/index.ts`, secrets da edge, DNS do domínio no Resend
Descrição: verificar o domínio no Resend, cadastrar `RESEND_API_KEY` e `MAIL_FROM`, conferir o retorno e só marcar `approved` depois do envio.
```ts
if (!resendApiKey || !resetLink) throw new Error("E-mail de recuperação não configurado");
const { error } = await resend.emails.send({ from: Deno.env.get("MAIL_FROM")!, /* ... */ });
if (error) throw new Error(`Falha no envio: ${error.message}`); // pedido continua pending
```
Critério de aceite: com a chave ausente, o admin vê erro e o pedido segue pendente; com a chave, o link chega numa caixa do domínio que não seja a do dono da conta Resend e a senha é trocada.

**[ALTA] [Autenticação] — Refazer o bloqueio por tentativas no servidor (R2)**
Impacto: Alto · Esforço: M · Tipo: segurança
Arquivos: nova migration, `src/pages/Auth.tsx`
Descrição: contagem feita pelo próprio serviço de login, com limite nativo e CAPTCHA do Supabase; o mecanismo atual sai. Passo a passo no anexo reservado.
Critério de aceite: senha errada conta também fora da tela; um terceiro não consegue bloquear a conta de alguém.

**[ALTA] [Autenticação] — Exigir segundo fator no banco para todo poder de admin**
Impacto: Alto · Esforço: M · Tipo: segurança
Arquivos: nova migration
Descrição: criar `is_admin_verificado()` e usá-la nas policies de admin (ou policies `RESTRICTIVE` por tabela). `segundo_fator_verificado()` deve olhar `auth.mfa_factors`, não a cópia editável `user_mfa_settings.totp_enabled`. Repetir a checagem de `aal` em `admin-user-actions` e `approve-password-reset`. Tornar o 2FA obrigatório para admin.
```sql
create function public.is_admin_verificado() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.has_role((select auth.uid()), 'admin')
     and coalesce((select auth.jwt()->>'aal'), 'aal1') = 'aal2' $$;
```
Critério de aceite: teste SQL com claim `aal1` de admin devolve 0 linhas alteradas em `courses`, `profiles`, `platform_settings`, `webhook_endpoints`; com `aal2` funciona.

**[ALTA] [Autenticação] — Corrigir a gravação do 2FA e dos códigos de backup**
Impacto: Alto · Esforço: S · Tipo: correção de bug
Arquivos: `src/hooks/useMFA.ts:110,206`; migration para a RPC e a policy de leitura
Descrição: informar a chave de conflito; no mesmo passo, a RPC passa a receber o código em claro e calcular o hash (com HMAC e segredo do Vault), e `backup_codes` sai do alcance do cliente (`revoke select` da coluna).
```ts
.upsert({ user_id: user.id, backup_codes: hashes }, { onConflict: 'user_id' })
```
Critério de aceite: ativar o 2FA mostra 10 códigos; desativar e reativar funciona; `select backup_codes` pelo cliente é negado; enviar o hash à RPC devolve `false`.

**[MÉDIA] [Autenticação] — Remover ou concluir passkeys e sessões ativas**
Impacto: Médio · Esforço: S (remover) / L (concluir) · Tipo: remoção de recurso falso
Arquivos: `src/components/security/PasskeyManager.tsx`, `src/hooks/usePasskeys.ts`, `src/hooks/useUserSessions.ts`, `src/pages/SecurityDashboard.tsx`
Descrição: retirar as duas seções da tela e oferecer "Sair dos outros dispositivos" real: `supabase.auth.signOut({ scope: 'others' })`.
Critério de aceite: a tela só promete o que existe; o botão derruba a renovação de outro navegador logado.

**[MÉDIA] [Autenticação] — Derrubar de verdade quem foi desativado**
Impacto: Médio · Esforço: S · Tipo: segurança
Arquivos: `supabase/functions/admin-user-actions/index.ts:115-120`; migration
Descrição: trocar a chamada inválida por uma RPC só de `service_role` que apague `auth.sessions` do usuário, e negar acesso a perfil inativo nas policies sensíveis.
```sql
delete from auth.sessions where user_id = p_user_id;
```
Critério de aceite: após desativar, a próxima renovação falha e leituras com o token antigo devolvem vazio.

**[BAIXA] [Autenticação] — Liberar a checagem de senha vazada e a rotação tolerante a rede**
Impacto: Baixo · Esforço: S · Tipo: correção
Arquivos: `vercel.json:8`, `src/pages/ResetPassword.tsx`, `src/hooks/useSessionRotation.ts:33`
Descrição: incluir `https://api.pwnedpasswords.com` em `connect-src`, usar o indicador também na redefinição e deslogar só em erro de token (`AuthApiError`), não de rede.
Critério de aceite: senha conhecida como vazada é barrada em produção; ficar offline não encerra a sessão.

### 3. Autorização — 3,5/10

**Por que essa nota.** O perímetro está de pé: RLS em 77 de 77 tabelas, papel em tabela própria, anônimo sem acesso a aulas e perfis, e um aluno não consegue virar admin. O que falha é a segunda metade: dentro do sistema, qualquer aluno logado grava como verdade o próprio resultado e o de colegas. Certificado, nota, XP, moeda e até o log de auditoria podem ser forjados pela API pública, e a página pública confirma o certificado falso como autêntico. Num sistema cujo produto é comprovar treinamento, isso atinge a função principal. Não é menor porque o papel de admin está protegido e a leitura de dados pessoais está bem fechada; não é maior porque não há um único teste de policy.

**Evidências**
- ✅ RLS em 77/77 tabelas (`banco.json`, 28/11: `tabelas_sem_rls = 0`) e `search_path` fixo nas 101 funções definer.
- ✅ Papel em `user_roles`, nunca em `profiles`; [LAB] aluno tentando inserir o próprio papel de admin: `violates row-level security policy`.
- ✅ E-mail e status da conta congelados para não-admin — `20261125190500_admin_gestao_usuarios.sql:59-84`; confirmado no [LAB].
- ✅ EXECUTE em massa revogado de `anon` — `20261125184800:54-66`. [LAB] anônimo executa só 6 das 101 funções definer.
- ✅ Edges de admin conferem o papel no servidor — `admin-user-actions/index.ts:69-78`, `approve-password-reset/index.ts:57-66`, `cleanup-security-logs/index.ts:46-55`.
- ✅ Alteração em curso, aula, trilha, quiz e papel gera auditoria por trigger — `20260417174055:47-77`.
- ❌ 16 funções definer que recebem `p_user_id` são executáveis por logado e não citam `auth.uid()` (consulta no [LAB]); 7 delas gravam: `add_user_xp`, `check_and_award_achievements`, `claim_daily_challenge_reward`, `complete_pomodoro_session`, `create_audit_log`, `issue_certificate`, `issue_learning_path_certificate`.
- ❌ INSERT e UPDATE livres na própria linha de `user_xp`, `certificates`, `learning_path_certificates`, `user_quiz_attempts`, `user_course_progress`, `user_lesson_progress`, `user_streaks`, `user_assessment_results`.
- ❌ Permissões finas sem efeito: nenhuma policy usa `has_permission` (0 no LAB) e nenhum código a chama; `PermissionsManager.tsx:126-132` edita uma matriz que não controla nada, e o papel "gestor" equivale a aluno.
- ❌ Zero teste de RLS. `src/test/edgeFunctionSecurity.test.ts` procura textos no código-fonte.

**Achados**
1. **Crítica — Certificado falso validado pela página pública.** Um certificado da Promo Brindes pode ser fabricado por qualquer conta, sem fazer curso. Dois caminhos: INSERT direto, com nome, título e código à escolha (`20251224143442:23`), e a RPC `issue_certificate`, que não confere nada e aceita o usuário de outra pessoa (`20251224143442:35`, grant em `20261125184800:108`). [LAB] os dois funcionaram e `verify_certificate_by_code`, como anônimo, devolveu o registro forjado. As trilhas têm o mesmo problema (`20251227184138:112,128`). 0 certificados emitidos em 28/11: dá para corrigir sem legado.
2. **Crítica — XP e moedas à vontade, inclusive no perfil de colegas.** `add_user_xp(p_user_id, p_amount, p_source)` não tem dono, teto nem lista de origens (`20261128203000:10`). [LAB] um aluno deu 100.000 XP a si mesmo, ganhou 20.000 moedas junto (gatilho `trg_award_coins_from_xp`) e tirou 5.000 XP de outro usuário. A proteção da carteira (`20261127170000`) foi contornada porque a moeda nasce do XP. Ranking, ligas, missões e loja perdem o sentido.
3. **Alta — Nota e conclusão declaradas pelo navegador.** `submit_quiz_attempt` calcula a nota no servidor, mas quem grava a tentativa é o cliente, com `score`, `passed` e `xp_earned` próprios (`src/hooks/useQuizzes.ts:214-228`; policy `20251224144630:69`). O mesmo em avaliação de competência, que o usuário também pode apagar (`20260416234914:208`, `FOR ALL`), e em progresso de curso e aula.
4. **Alta — Gabarito legível antes da prova.** [LAB] três caminhos: (a) gravar uma tentativa vazia e pedir `get_quiz_review`, que devolve `is_correct` de todas as opções; (b) `submit_quiz_attempt` responde quantos acertos houve sem registrar tentativa, e testando uma opção por vez descobre-se tudo; (c) `quiz_questions.explanation` é pública até para anônimo (`20251224144630:60`, `USING (true)`).
5. **Alta — O próprio certificado "oficial" passa com nota baixa.** A edge exige 90%, mas calcula `score / total_questions * 100` quando `score` já é percentual (`generate-certificate/index.ts:91`; gravação em `useQuizzes.ts:192,219`). Num quiz de 5 questões, 20% de acerto vira 400% e passa.
6. **Alta — Log de auditoria falsificável.** `create_audit_log(p_user_id, p_action, ...)` aceita qualquer autor (`20251231120511:281`, grant em `20261125184800:93`). [LAB] um aluno gravou "remoção de papel" em nome do admin. O registro de login também é feito pelo navegador (`useAuth.tsx:69`), então quem entra pela API não aparece.
7. **Alta — Discussões internas abertas à internet.** `course_discussions`, `discussion_replies` e `discussion_votes` têm SELECT `USING (true)` sem restringir papel (`20260107114055:43,49,55`). [LAB] anônimo leu título, conteúdo e id do autor. 0 discussões em 28/11: risco latente. Também abertos: `quizzes`, `quiz_questions`, `permissions`, `role_permissions`, `geo_blocking_config`.
8. **Média — Ação de admin sem trilha.** Desativar e reativar conta, aprovar reset, creditar moeda e mudar `platform_settings` (inclusive quem pode se cadastrar) não geram `audit_logs`: as edges não gravam e não há trigger nessas tabelas.
9. **Média — Leitura sobre terceiros e ações globais.** Qualquer logado consulta histórico de XP, avaliações pendentes e papel de outro usuário (`get_xp_history`, `get_due_assessments`, `has_role`), lê aulas de curso não publicado (`20251224124233:19`) e pode disparar `refresh_leagues` com parâmetros próprios (`20261127120000:194`), decidindo quem sobe e desce de liga na virada da semana.

**Checklist**

| Item | Estado | Evidência curta |
|---|---|---|
| Modelo explícito | parcial | RBAC real só para admin; "gestor" e permissões sem efeito |
| RLS 100% | ✅ | 77/77 (28/11) |
| Policies testadas ± | ❌ | nenhum teste de banco |
| Autorização no servidor | parcial | admin sim; resultado de aluno não |
| Rotas protegidas | ✅ | `ProtectedRoute`/`requireAdmin` em `App.tsx`; só `/`, auth, verificação e perfil público abertas |
| Menor privilégio | ❌ | 56 funções definer para logado; grants totais nas tabelas |
| Papéis | parcial | tabela própria; papel "gestor" vazio |
| Audit trail | parcial | gatilhos bons, RPC falsificável, ações de admin fora |
| Anti-escalação | ✅ | papel, e-mail e status protegidos [LAB] |
| Nível de campo | parcial | `profiles` e `coins` sim; `total_xp`, `score`, `explanation` não |

**Gaps para 10/10.** Todo resultado gravado só pelo servidor; nenhuma função definer aceitando o usuário por parâmetro sem conferir; auditoria só por gatilho ou service role; suíte de RLS no CI com aluno, colega, admin e anônimo; permissões finas aplicadas ou removidas.

**Ações corretivas**

**[CRÍTICA] [Autorização] — Certificado só emitido pelo banco, com a regra dentro**
Impacto: Alto · Esforço: M · Tipo: segurança
Arquivos: nova migration; `supabase/functions/generate-certificate/index.ts:67-106`; `src/hooks/useLearningPaths.ts:229`
Descrição: remover as policies de INSERT, tirar usuário, nome e título dos parâmetros e conferir conclusão e nota na própria função. Depende da ação seguinte (nota gravada no servidor).
```sql
drop policy "Users can insert their own certificates" on public.certificates;
drop policy "Users can insert their own certificates" on public.learning_path_certificates;
revoke insert, update, delete on public.certificates, public.learning_path_certificates from anon, authenticated;
drop function public.issue_certificate(uuid, uuid, text, text);
-- nova: issue_certificate(p_course_id uuid): v_uid := auth.uid();
--   confere aulas concluídas e tentativa aprovada; nome vem de profiles, título de courses;
--   código: encode(extensions.gen_random_bytes(8),'hex')
```
Critério de aceite: INSERT direto devolve 403; chamar a RPC sem concluir devolve erro; nota de 40% não emite; nome no certificado é o do cadastro.

**[CRÍTICA] [Autorização] — Fechar `add_user_xp` e a escrita direta de gamificação**
Impacto: Alto · Esforço: L · Tipo: segurança
Arquivos: nova migration; `src/hooks/useUserXP.ts:50,75-85`; `src/pages/LessonPlayer.tsx:224-225`; `src/hooks/useQuizzes.ts:210`
Descrição: XP passa a nascer de gatilhos em aula e curso concluídos e tentativa aprovada, uma vez por item. Publicar o front antes de revogar.
```sql
revoke execute on function public.add_user_xp(uuid, integer, text) from public, anon, authenticated;
drop policy "Users can insert their own XP" on public.user_xp;
drop policy "Users can update their own XP" on public.user_xp;
create unique index on public.user_xp_history (user_id, source, reference_id) where reference_id is not null; -- coluna nova
-- em check_and_award_achievements, claim_daily_challenge_reward e complete_pomodoro_session:
if p_user_id is distinct from auth.uid() then raise exception 'nao autorizado' using errcode='42501'; end if;
```
Critério de aceite: chamar a RPC como aluno devolve 403; concluir a mesma aula duas vezes soma 25 XP uma vez; alterar `user_xp` pela API não muda linha.

**[ALTA] [Autorização] — Gravar tentativa e avaliação no servidor e proteger o gabarito**
Impacto: Alto · Esforço: M · Tipo: segurança
Arquivos: nova migration (`submit_quiz_attempt`, `get_quiz_review`), `src/hooks/useQuizzes.ts:214`, `src/hooks/useSkillAssessments.ts:95`, `src/pages/AssessmentRunner.tsx:79`
Descrição: a função insere a tentativa com `auth.uid()`, exige resposta a todas as questões e respeita `cooldown`/limite de tentativas; a revisão só abre com aprovação ou limite atingido; `explanation` sai do SELECT público.
```sql
drop policy "Users can insert their own attempts" on public.user_quiz_attempts;
revoke insert, update, delete on public.user_quiz_attempts, public.user_assessment_results from anon, authenticated;
drop policy "Anyone can view questions" on public.quiz_questions;
revoke select on public.quiz_questions from anon, authenticated;
grant select (id, quiz_id, question_text, order_index, difficulty_level) on public.quiz_questions to authenticated;
create policy "Aluno le enunciado" on public.quiz_questions for select to authenticated using (true);
```
(O admin passa a ler `explanation` por RPC própria.)
Critério de aceite: INSERT direto devolve 403; cada envio cria uma linha; revisão antes de aprovação não traz `is_correct`; anônimo não lê questões.

**[ALTA] [Autorização] — Corrigir a conta dos 90% na edge de certificado**
Impacto: Alto · Esforço: S · Tipo: correção de bug
Arquivos: `supabase/functions/generate-certificate/index.ts:89-95`
Descrição: `score` já está em percentual. Usar a melhor tentativa aprovada e o corte do próprio quiz.
```ts
const percentage = latestAttempt.score; // já é 0-100 (useQuizzes.ts:192)
```
Critério de aceite: teste com score 40 e 5 questões recusa; score 90 emite.

**[ALTA] [Autorização] — Auditoria que o usuário não escreve**
Impacto: Médio · Esforço: M · Tipo: segurança
Arquivos: nova migration; `src/hooks/useAuth.tsx:67-81`; `src/hooks/useAuditLog.ts`; as duas edges de admin
Descrição: revogar `create_audit_log` de `authenticated`; registrar login pelos logs do próprio Auth; adicionar o gatilho `audit_admin_changes` a `platform_settings`, `store_items`, `webhook_endpoints` (sem gravar o segredo) e `password_reset_requests`; edges de admin gravam com service role, informando o autor.
Critério de aceite: chamada do aluno devolve 403; desativar conta e aprovar reset geram uma linha com autor e alvo.

**[ALTA] [Autorização] — Fechar ao anônimo o que não é vitrine**
Impacto: Médio · Esforço: S · Tipo: segurança
Arquivos: nova migration
Descrição: recriar com `TO authenticated` as policies `USING (true)` de discussões, respostas, votos, quizzes, permissões e geobloqueio; aulas só de curso publicado, ou admin.
```sql
alter policy "Anyone can view discussions" on public.course_discussions to authenticated;
alter policy "Authenticated users can view lessons" on public.lessons
  using (public.has_role((select auth.uid()),'admin')
         or exists (select 1 from public.courses c where c.id = course_id and c.is_published));
```
Critério de aceite: com a chave anônima, só `courses` publicados, `learning_paths` publicadas, `platform_stats_cache` e a chave de domínios retornam linhas.

**[ALTA] [Autorização] — Suíte de RLS no CI**
Impacto: Alto · Esforço: M · Tipo: teste
Arquivos: `supabase/tests/*.sql`, `.github/workflows/guardas.yml`
Descrição: Postgres descartável no Actions, stubs de `auth`/`storage`, replay das migrations (corrigindo a ordem do `app_role`) e pgTAP com quatro identidades. O laboratório desta auditoria mostra que é viável: 101 das 102 migrations aplicam em menos de um minuto.
Critério de aceite: cada achado desta seção vira um teste que falha antes da correção e passa depois.

**[MÉDIA] [Autorização] — Aplicar ou apagar permissões finas e o papel gestor**
Impacto: Médio · Esforço: M · Tipo: decisão de negócio + limpeza
Arquivos: `src/components/admin/PermissionsManager.tsx`, `permissions`, `role_permissions`
Descrição: com um admin e três usuários, o mais barato é ocultar a tela até haver policy usando `has_permission`.
Critério de aceite: mudar uma permissão na tela muda o que o papel consegue fazer, ou a tela não existe.

### 4. Banco de Dados — 4,5/10

**Por que essa nota.** O desenho é bom para o tamanho do sistema: 77 tabelas nomeadas de forma coerente, RLS em todas, unicidade onde importa (uma linha por aluno e curso, aluno e aula, aluno e conquista) e 225 índices. Não é maior porque o repositório não recria o banco, 26 das tabelas com `user_id` não têm ligação com o usuário, 37 chaves estrangeiras não têm índice e os números de prova (nota, XP) aceitam qualquer valor. Não é menor porque o banco real bate com o repositório: mesma contagem de policies em todas as 77 tabelas.

**Evidências** (contagens no [LAB], com as migrations até `a974e3e`)
- ✅ 77 tabelas, 212 policies, 114 funções próprias, 65 gatilhos; policies por tabela iguais às do retrato real de 28/11 (0 divergências).
- ✅ Unicidade: `user_course_progress (user_id, course_id)`, `user_lesson_progress (user_id, lesson_id)`, `user_xp (user_id)`, `certificates (user_id, course_id)` e `(verification_code)`.
- ✅ 60 `CHECK`, entre eles percentual de curso de 0 a 100, nível do curso e vídeo só em `https`.
- ❌ Aplicadas em ordem num banco vazio, dezenas de migrations falham: o tipo `app_role` é usado em `20251224134827:35` e só nasce em `20261125150600`. Rodando essa primeiro, sobra uma falha (`20260107105605:14`, tabela que já existe).
- ❌ Ledger com 49 registros para 102 arquivos (`inventario/estado/banco.json:835-836`, 28/11).
- ❌ 26 tabelas com `user_id` sem chave estrangeira: certificados, tentativas de quiz, XP e histórico, conquistas, notas, favoritos, metas, notificações, discussões e outras.
- ❌ 37 chaves estrangeiras sem índice de apoio, entre elas `user_lesson_progress.lesson_id` e `.course_id`, `user_course_progress.course_id`, `user_quiz_attempts.quiz_id` e `certificates.course_id`. Apagar um curso varre essas tabelas inteiras.
- ❌ 8 pares de índices idênticos (`quiz_options`, `quiz_questions`, `user_course_progress`, `user_xp_history`, `notifications`, `newsletter_subscriptions`, `user_daily_challenge_progress`, `webauthn_credentials`): escrita em dobro sem ganho.
- ❌ 184 policies chamam `auth.uid()` direto e nenhuma usa `(select auth.uid())`: a função roda uma vez por linha lida, em vez de uma vez por consulta.
- ❌ Só 7 das 77 tabelas têm comentário; sem dicionário de dados.

**Achados**
1. **Alta: o banco não pode ser reconstruído pelo código.** Se o projeto Supabase se perder, não há como subir outro igual a partir do repositório. Também impede ambiente de teste e teste automático de permissão. (Backup: dimensão 8.)
2. **Média: dados de aluno sem dono garantido.** [LAB] apagar um usuário deixa XP, sequência e notificações órfãos; ver dimensão 6.
3. **Média: custo por linha nas policies e chaves sem índice.** Hoje invisível (3 perfis); vira lentidão quando houver milhares de registros de progresso.
4. **Baixa: funções mortas no banco.** `get_user_permissions`, `has_permission`, `get_recommended_courses`, `check_rate_limit` e `mcp_exec` não têm chamador no código. `mcp_exec` (SQL livre) merece remoção, não só revogação.

**Checklist:** normalização ✅ · migrations ❌ (não rodam do zero; ledger parado) · índices parcial (37 faltando, 8 duplicados) · FK e ON DELETE parcial (52 em cascata, 15 `SET NULL`, 7 bloqueiam, 26 tabelas sem) · constraints parcial · tipos ✅ (uuid, timestamptz, jsonb; níveis em `CHECK` de texto) · particionamento N/A (25 MB) · backup e restore ❌ (dimensão 8) · pooling ✅ (PostgREST gerenciado) · seed parcial (dentro das migrations) · nomes ✅ (inglês, com exceções em português nos webhooks e feedback) · comentários ❌ · gatilhos parcial (1 quebrado, dimensão 6) · objetos mortos ❌ (5 funções).

**Gaps para 10/10:** migrations que rodam do zero no CI, ledger reconciliado, 26 chaves estrangeiras, 37 índices, policies com `(select auth.uid())`, limites nos campos de prova, dicionário de dados.

**Ações corretivas**

`[P0] [Banco] — Linha de base que recria o banco`
Impacto: alto · Esforço: 1 a 2 dias · Tipo: migration e CI · Arquivos: `supabase/migrations/`
Mesma ação descrita na dimensão 8 (baseline, `migration repair` e `db reset` no CI).
Aceite: banco vazio + migrations = `inventario/estado/banco.json` em tabelas, policies e funções.

`[P1] [Banco] — Ligar as 26 tabelas ao usuário`
Impacto: médio · Esforço: 4 h · Tipo: migration · Arquivos: nova migration
Limpar órfãos, criar como `NOT VALID` e validar depois, sem travar a tabela:
```sql
delete from public.user_xp x where not exists (select 1 from auth.users u where u.id = x.user_id);
alter table public.user_xp add constraint user_xp_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade not valid;
alter table public.user_xp validate constraint user_xp_user_id_fkey;
```
Certificados: `on delete set null` com nome preservado, se a empresa precisar guardar a prova.
Aceite: consulta de `user_id` sem FK devolve só as exceções documentadas.

`[P1] [Banco] — Índices que faltam e índices em dobro`
Impacto: médio · Esforço: 2 h · Tipo: migration
```sql
create index if not exists idx_ulp_lesson on public.user_lesson_progress(lesson_id);
create index if not exists idx_uqa_quiz on public.user_quiz_attempts(quiz_id);
drop index if exists public.idx_quiz_options_question, public.idx_quiz_questions_quiz, public.idx_user_course_progress_user_pct;
```
Aceite: 0 FK sem índice nas tabelas de progresso, tentativa e certificado; 0 pares idênticos.

`[P2] [Banco] — Policies avaliadas uma vez por consulta`
Impacto: médio · Esforço: 4 h · Tipo: migration gerada por script
Trocar `auth.uid()` por `(select auth.uid())` nas 184 policies com `alter policy`. Aceite: `EXPLAIN` mostra `InitPlan` e a contagem de policies diretas é 0.

`[P2] [Banco] — Remover funções mortas, começando por mcp_exec`
Impacto: médio · Esforço: 1 h · Aceite: `mcp_exec` não existe e nenhum conector dele depende (confirmar antes).

### 5. CI/CD — 3,0/10

**Por que essa nota.** Existe esteira, com boas práticas de segurança (actions presas por SHA, permissão mínima, `npm ci`), e a Vercel compila e publica cada merge. Mas o passo que deveria provar o código está oco: o typecheck do CI compila zero arquivos desde 25/11/2026 e fica sempre verde. Os 759 casos de teste do front, o ESLint, os testes Deno e a varredura de vulnerabilidades não rodam em lugar nenhum. Nada bloqueia o merge, e a produção sobe mesmo com CI vermelho. Banco e edge functions são publicados à mão, fora da esteira. Não é menor porque os 96 testes dos geradores e o guard de `.from()/.rpc()` funcionam de verdade e o deploy do front é automático com histórico de versões.

**Evidências**
- ❌ `.github/workflows/guardas.yml:65` roda `npx --no-install tsc --noEmit`, que lê `tsconfig.json:15-23` (`"files": []` + `references`). Sem `-b` nem `-p`, o TypeScript ignora as referências: 0 arquivos (tabela acima).
- ❌ O commit que ligou o passo (050d8ae, PR #16, 25/11/2026) usou essa mesma saída vazia como prova: "`npx tsc --noEmit` exit 0 na main atual".
- ❌ `grep -rnE "vitest|eslint|deno|npm audit" .github` não devolve nenhum passo. O próprio arquivo diz que lint e build ficam "fora de propósito" (`guardas.yml:16-17`); sobre os testes não diz nada.
- ❌ Sem branch protection e sem ruleset (25/12): o check vermelho não impede merge.
- ❌ 34 vulnerabilidades (5 críticas, 20 altas) pelo lockfile, Dependabot e secret scanning desligados (25/12); nenhum passo do CI olha isso.
- ❌ Banco e edges: `AGENTS.md:96` ("não há CI nem CLI neste fluxo") e `docs/agentes/lovable-vercel.md:71-75` (deploy de edge explícito, à mão).
- ❌ O inventário semanal nunca abre PR: `PAT_CLASSICO` e `SUPABASE_ACCESS_TOKEN` não existem entre os secrets (25/12), e o passo é pulado por desenho (`inventario-estado-semanal.yml:102-122`). O run fica verde e o resultado morre num artefato de 14 dias (linha 148).
- ⚠️ `E2E_EMAIL` e `E2E_PASSWORD` existem nos secrets, e nenhum workflow os lê (`grep -rn "E2E_" .` = 0).
- ⚠️ Comentário do workflow semanal cita outro projeto (`gyqtndkjvwvtkfeaxtlv`, linha 17). É só comentário: o script usa a constante `ywsblgsikhiscvpmopkp` (`scripts/inventario/gerar-banco.mjs:35`) e recusa outro valor (`:216-222`).
- ✅ Actions presas por SHA, `persist-credentials: false`, `permissions: contents: read`, `timeout-minutes`, `concurrency` (`guardas.yml:31-59`).
- ✅ `npm ci` valida o lockfile, e `package.json` e `package-lock.json` estão coerentes (conferido por script).
- ✅ Vercel: build do commit b565e93 em 14 s e preview por branch (25/12).

**Achados**
1. **Alta: o check "TypeScript sem erros" não verifica nada.** Um erro de tipo ou de sintaxe em código não importado passa verde e só aparece para o usuário. `guardas.yml:65`, `tsconfig.json:15`.
2. **Alta: 103 arquivos de teste (759 casos) nunca rodam automaticamente.** Uma regressão em XP, certificado ou MFA chega à produção com o CI verde. `vitest.config.ts:10` existe; `package.json` não tem `test`; o CI não o chama.
3. **Alta: produção não depende do CI.** Push na `main` publica direto (`docs/agentes/lovable-vercel.md:27`); o robô do Lovable também commita direto na `main` (`AGENTS.md:69`). NÃO VERIFICADO: se há Deployment Checks ligados no painel da Vercel; o repositório não indica nenhum.
4. **Média: detector de drift que não detecta.** `comparar-banco.mjs:54` lê `banco.policies`, mas `banco.sql` só devolve a contagem (`banco.sql:84`). O caso que motivou o script (12 policies criadas só em produção, PR #131) passaria despercebido. Além disso ele não é chamado por nenhum workflow e isenta `mcp_exec` como "da plataforma" (`:58-59`), justamente a função que executa SQL arbitrário, viva em produção (`banco.json:608`) e sem migration que a crie.
5. **Média: inventário sem alarme.** em 25/12 `edges.json` e `componentes.json` não batiam com o código; foram regerados em 30/12 (PR #156) e hoje a conferência passa, mas os 3 testes que cobrariam isso seguem pulados por padrão (`ai-context.unit.mjs:175`, `inventario-schema.unit.mjs:204`, `inventario-rotas.unit.mjs:186`).
6. **Baixa: três lockfiles** (`package-lock.json`, `bun.lock`, `bun.lockb`). `bun.lock` tem `vitest` 3.2.4 e o npm 3.2.7; `bun.lockb` parou em 13/08/2026. Correção de segurança precisa ser feita duas vezes (PRs #140 e #141).

**Checklist:** build ✅ (Vercel) · lint/format ❌ (ESLint só manual, sem formatter) · testes ❌ (só os dos geradores) · tipos ❌ (oco) · security scan ❌ · preview ✅ (com banco de produção, ver 8) · deploy parcial (front automático; edges e banco à mão) · rollback parcial (nativo da Vercel, não documentado; edges e banco sem) · semver/changelog ❌ (`version` 0.0.0, 1 tag) · cache ✅ (`cache: npm`) · notificação de falha ❌ (só o e-mail padrão do GitHub ao autor do commit) · branch protection ❌.

**Gaps para 10/10:** typecheck real, vitest + ESLint + Deno no CI, merge bloqueado por check, scan de dependência e de segredo, edges e migrations publicadas por workflow, rollback ensaiado, aviso de falha que chega a alguém.

**Ações corretivas**

`[P0] [CI/CD] — Fazer o typecheck compilar o projeto`
Impacto: alto · Esforço: 1 h + correção dos erros que aparecerem · Tipo: bug de CI · Arquivos: `.github/workflows/guardas.yml`, `package.json`
Trocar o comando e adicionar uma trava contra "zero arquivos":
```yaml
- name: Typecheck
  run: |
    n=$(npx --no-install tsc -p tsconfig.app.json --listFilesOnly | grep -c "/src/")
    [ "$n" -gt 400 ] || { echo "::error::tsc so enxergou $n arquivos de src"; exit 1; }
    npx --no-install tsc --noEmit -p tsconfig.app.json
    npx --no-install tsc --noEmit -p tsconfig.node.json
```
Aceite: PR de teste com `const n: number = "x"` em `src/` fica vermelha.

`[P0] [CI/CD] — Rodar vitest, ESLint e deno test em cada PR`
Impacto: alto · Esforço: 3 h · Tipo: processo · Arquivos: `guardas.yml`, `package.json`
Adicionar `"test": "vitest run"` e um job `testes` (`npm ci`, `npm test`, `npx eslint . --max-warnings <total atual>`), mais `deno test --allow-env supabase/functions`. Corrigir ou remover o que já estiver quebrado; não usar `continue-on-error`.
Aceite: o run lista os 103 arquivos e falha se um teste falhar.

`[P0] [CI/CD] — Exigir check verde para entrar na main`
Impacto: alto · Esforço: 30 min · Tipo: configuração (decisão do dono, por causa do Lovable) · Arquivos: ruleset do GitHub
Ruleset em `main`: exigir PR e os checks `typecheck`, `testes` e `guardas`; proibir force-push e exclusão. Se o Lovable ainda precisar commitar direto, dar exceção só ao app dele.
Aceite: push direto de um agente é recusado; PR vermelha não mescla.

`[P1] [CI/CD] — Publicar edges e migrations por workflow`
Impacto: alto · Esforço: 1 dia · Tipo: infra · Arquivos: novo `.github/workflows/supabase-deploy.yml`
`workflow_dispatch` com environment `production` e aprovação; `supabase functions deploy --project-ref ywsblgsikhiscvpmopkp` e `supabase db push`. Antes é preciso reconciliar o ledger (49 registros para 102 arquivos) com `supabase migration repair`.
Aceite: cada edge publicada tem um run com o SHA de origem; `supabase migration list` sem diferença.

`[P1] [CI/CD] — Consertar o detector de drift e colocá-lo no cron`
Impacto: médio · Esforço: 3 h · Tipo: bug · Arquivos: `scripts/inventario/banco.sql`, `comparar-banco.mjs`, `inventario-estado-semanal.yml`
Incluir em `banco.sql` `'policies', (SELECT jsonb_agg(jsonb_build_object('tabela', tablename, 'nome', policyname) ORDER BY 1) FROM pg_policies WHERE schemaname='public')` (hoje `policies` é só contagem dentro de `resumo`); falhar se a entrada não trouxer a lista; tirar `mcp_exec` da isenção.
Aceite: teste com policy extra no banco sai com exit 1; `mcp_exec` é acusada.

`[P1] [CI/CD] — Ligar Dependabot, secret scanning e push protection`
Impacto: alto · Esforço: 30 min · Tipo: configuração · Arquivos: `.github/dependabot.yml` + settings
Aceite: alertas visíveis no repositório e PR semanal agrupada de patches.

`[P2] [CI/CD] — Um lockfile só`
Impacto: baixo · Esforço: 15 min · Arquivos: `bun.lock`, `bun.lockb`
Apagar os dois depois de confirmar que o editor do Lovable não os exige. Aceite: só `package-lock.json` versionado.

### 6. Data Integrity — 3,0/10

**Por que essa nota.** O dado que este sistema existe para guardar é "quem aprendeu o quê". Hoje esse dado pode ser apagado por engano (editar um quiz apaga todas as tentativas), gravado errado (curso 100% com uma aula por fazer), duplicado (prêmio pago duas vezes) ou inventado pelo próprio aluno. As gravações compostas são feitas pelo navegador, passo a passo, sem transação. Não é menor porque há unicidade nas tabelas principais, a compra na loja é atômica e a fila de webhooks tem repetição e prazo. Como em 28/11 havia 5 registros de progresso e nenhuma tentativa ou certificado, corrigir agora não exige remendar histórico.

**Evidências**
- ❌ Salvar um quiz existente apaga o quiz e recria tudo: `src/components/admin/QuizManager.tsx:202` (`delete` sem ler o erro) e depois um `insert` por questão (`:212-226`). [LAB] apagar o quiz leva junto as tentativas (0 restantes) e solta a avaliação ligada a ele.
- ❌ [LAB] apagar um curso apaga os certificados emitidos dele (`certificates.course_id` em cascata).
- ❌ [LAB] `claim_daily_challenge_reward` chamada em duas abas ao mesmo tempo pagou 300 + 300 XP: lê e depois atualiza sem travar a linha (`20260107112852`).
- ❌ [LAB] `update_user_streak` na primeira vez em duas abas: uma devolve erro de chave duplicada; no dia seguinte, as duas anunciam o mesmo prêmio de 40 XP.
- ❌ [LAB] aceitos: nota `-9999`, avaliação de competência `9999`, aula marcada com curso errado e data de 2030, sequência de 5.000 dias, XP de 123.456.789 por `UPDATE` direto.
- ❌ [LAB] `user_onboarding_progress` recusa qualquer gravação: o gatilho `notify_onboarding_completion` lê `NEW.progress_percentage`, coluna que a tabela não tem (`20260417000433:47-72`). Tela `/onboarding/executar` em `src/hooks/useOnboardingWorkflow.ts:102,111`.
- ❌ 27 gravações do front não conferem o erro (busca por `insert/update/upsert/delete/rpc` sem leitura de `error`), entre elas o progresso do curso (`LessonPlayer.tsx:238`), a contagem de aulas (`LessonForm.tsx:156`, `LessonsManager.tsx:94`) e a troca de ordem da trilha (`LearningPathCoursesManager.tsx:195,199`).
- ✅ [LAB] compra na loja com saldo para um item, em duas abas: uma compra e uma recusa, saldo final 0.
- ✅ Progresso de aula com `upsert` por `(user_id, lesson_id)` e fila local quando falta internet (`LessonPlayer.tsx:185-206`, `src/lib/videoOffline.ts`).
- ✅ Webhook com fila, tentativas e validade de 7 dias (`webhook-dispatch/index.ts`).

**Achados**
1. **Crítica: corrigir uma vírgula num quiz apaga o histórico de notas de todos.** O admin não é avisado. Se a internet cair entre o `delete` e o último `insert`, o quiz some ou fica pela metade.
2. **Alta: apagar um curso destrói a prova de treinamento.** Certificados, tentativas e progresso vão junto, sem lixeira. A verificação pública passa a dizer que o certificado não existe.
3. **Alta: roteiro de integração de novos colaboradores não grava nada.** Todo clique em "concluir etapa" dá erro no banco. A tabela tinha 0 linhas em 28/11, o que é coerente com isso.
4. **Alta: prêmio pago em dobro** por clique duplo ou duas abas, e valores impossíveis aceitos em nota, XP e sequência.
5. **Média: data de conclusão muda sozinha.** Reassistir uma aula já concluída regrava `completed_at` a cada 5 segundos (`LessonPlayer.tsx:209-212`), então o relatório perde a data real.
6. **Média: excluir usuário é bloqueado em alguns casos e deixa sobras em outros.** [LAB] apagar um admin que bloqueou um IP falha (`blocked_ips_blocked_by_fkey`); apagar um aluno deixa XP, sequência e notificações órfãos.

**Checklist:** transações ❌ (quiz, permissões e importação em vários comandos) · idempotência parcial (aula e curso sim; prêmio e sequência não) · validação no servidor ❌ (dimensão 19) · FK parcial · soft delete ❌ (só `is_active` em alguns cadastros) · concorrência parcial (loja sim; prêmio, sequência e conquistas não) · deduplicação ✅ (uniques) · sanitização parcial · UTF-8 ✅ · NULL parcial · audit log parcial (falsificável, dimensão 3).

**Gaps para 10/10:** gravações compostas em função única no banco, curso e quiz arquivados em vez de apagados, limites em todos os campos de prova, trava nos prêmios, erro sempre lido, gatilho do onboarding corrigido.

**Ações corretivas**

`[P0] [Data Integrity] — Salvar quiz sem apagar o histórico`
Impacto: crítico · Esforço: 1 dia · Tipo: migration + front · Arquivos: nova migration, `src/components/admin/QuizManager.tsx:190-231`
Uma função `salvar_quiz(p_quiz jsonb)` atualiza o quiz pelo id, faz `upsert` das questões pelo id e arquiva as retiradas. Tudo numa transação.
```sql
alter table public.quiz_questions add column if not exists arquivada_em timestamptz;
-- dentro de salvar_quiz: update quizzes ...; insert ... on conflict (id) do update ...;
update public.quiz_questions set arquivada_em = now()
 where quiz_id = v_quiz_id and id <> all (v_ids_enviados) and arquivada_em is null;
```
Aceite: editar o título de um quiz com 3 tentativas mantém as 3; derrubar a rede no meio não muda nada.

`[P0] [Data Integrity] — Corrigir o gatilho do onboarding`
Impacto: alto · Esforço: 1 h · Tipo: bug (migration) · Arquivos: nova migration sobre `notify_onboarding_completion`
```sql
if new.completed_at is not null and (tg_op = 'INSERT' or old.completed_at is null) then ... end if;
```
Aceite: concluir uma etapa grava; concluir a última gera uma notificação.

`[P1] [Data Integrity] — Arquivar curso e proteger certificado`
Impacto: alto · Esforço: 4 h · Arquivos: nova migration, `AdminCoursesTab.tsx:113,146`
`archived_at` em `courses`; `certificates.course_id` com `on delete restrict`. Aceite: excluir curso com certificado mostra "arquivado" e a verificação pública continua válida.

`[P1] [Data Integrity] — Limites e travas no banco`
Impacto: alto · Esforço: 3 h
```sql
alter table public.user_quiz_attempts add constraint nota_valida check (score between 0 and 100 and total_questions > 0);
alter table public.user_xp add constraint xp_valido check (total_xp >= 0 and coins >= 0);
-- claim_daily_challenge_reward: marcar e conferir num comando só
update user_daily_challenge_progress set xp_claimed = true
 where id = p_progress_id and user_id = auth.uid() and is_completed and not xp_claimed returning challenge_id into v_id;
if v_id is null then return json_build_object('success', false); end if;
```
Aceite: o teste de duas abas paga uma vez; nota negativa é recusada.

`[P1] [Data Integrity] — Nenhuma gravação sem ler o erro`
Impacto: médio · Esforço: 4 h · Arquivos: os 27 pontos
Função `gravar(promessa)` que lança em caso de `error`, e regra no guard `supabase-usage-guard.mjs` que recusa `await supabase...insert` sem uso do retorno. Aceite: guard com 0 ocorrências.

### 7. Documentação — 5,0/10

**Por que essa nota.** Há muito material útil: `AGENTS.md`, cinco guias temáticos e um inventário gerado por script com rotas, edges, tabelas e grafo. Poucos projetos deste porte têm isso, e `docs/agentes/regras-dominio.md` registra o porquê das decisões de segurança. Só que a porta de entrada (`README.md`) está errada em pelo menos 12 pontos, os erros são conhecidos e listados em outro documento em vez de corrigidos, e os guias se contradizem sobre banco, CI e visibilidade. Agentes de IA mantêm o sistema a partir desses textos, então a afirmação falsa vira erro de execução. Faltam runbook, ADR, changelog e instruções de recuperação.

**Evidências (afirmação → medido)**
| Documento | Diz | Realidade |
|---|---|---|
| `AGENTS.md:65`, `github-ci.md:9`, `.hermes.md:8` | repositório **privado** | **público** (25/12) |
| `AGENTS.md:105`, `github-ci.md:46-47` | zero workflow, `.github/` não existe | 2 workflows; o próprio `AGENTS.md:78` e `github-ci.md:75` citam um deles |
| `AGENTS.md:96` / `banco.md:46` / `mapa-repo.md:33` | 49 / 73 / 49 migrations | **102** |
| `AGENTS.md:97`, `banco.md:58` | 61 tabelas, 32 funções | 76 tabelas e 67 funções no `types.ts`; 77 e 114 no banco (28/11) |
| `lovable-vercel.md:62`, `mapa-repo.md:32` | 12 edges | 13 (falta `send-push`) |
| `lovable-vercel.md:67` | `detect-new-device` com `verify_jwt=false` | `true` (`supabase/config.toml`) |
| `mapa-repo.md:25-31` | 24 telas, 53 hooks, 35 arquivos/299 testes, App.tsx 153 linhas | 28, 73, 103/759, 176 |
| `AGENTS.md:69` | 104 dos 110 commits são do bot | 849 commits (`git rev-list --count HEAD`), 635 do bot |
| `README.md:16` | Zustand | não está no `package.json` nem em `src/` |
| `README.md:41` | `npm test` | script não existe |
| `README.md:60-70` | `/esqueci-senha`, `/redefinir-senha`, `/aula/:id`, `/trilhas/:slug`, `/verificar-certificado/:code`, `/rate-limit` | nenhuma existe em `src/App.tsx:134-162` |
| `README.md:92` | arquivos ≤ 400 linhas | 8 acima fora de testes e do `types.ts` (maior: `src/lib/i18n.ts`, 772) |
| `README.md:12` | app local na porta 5173 | porta 8080 (`vite.config.ts:10`) |
| `README.md:5` | entra com Google | botão escondido em produção (`regras-dominio.md`, seção Login) |
| `README.md:110` | telemetria best-effort | nenhum evento é gravado (dimensão 9) |
| `inventario/README.md:20` | `banco.json` não é versionado | está versionado |
| `DOCUMENTACAO.md:440-552` | 12 páginas, 23 tabelas, 13 RPCs | 28, 77, 114 |

- ❌ Contradição operacional: `banco.md:11` diz que DDL é "só o dono"; `banco.md:34-41` manda o agente aplicar DDL pela Management API; `AGENTS.md:91` diz que "sem MCP não há SQL por agente".
- ❌ `mapa-repo.md:58-73` lista os erros do README e termina com "corrigir é tarefa própria". Está assim desde 11/2026.
- ❌ `lovable-vercel.md:78` acusa o README de apontar produção para o endereço do Lovable; o README já foi corrigido (`README.md:11`).
- ❌ `PLANO_MELHORIAS.md:39` declara "plataforma 10/10" sem medição.
- ❌ O teste `edge-funcoes-proibidas.unit.mjs:6-7` afirma que a função que expunha a chave mestra "nunca esteve publicada"; `regras-dominio.md` diz NÃO VERIFICADO para antes de 26/11.
- ✅ `regras-dominio.md` explica o motivo das regras (CSRF, view `quiz_options_public`, segredo do cron).
- ✅ Inventário gerado por script, com teste e modo `--check`.
- ✅ `COMMENT ON` em funções e tabelas recentes (ex.: `20261129130000:28-32`).

**Achados**
1. **Alta: documento manda tratar o repositório como privado e ele é público.** Quem confia nisso pode commitar algo que não commitaria em público. `AGENTS.md:65`.
2. **Média: três regras diferentes para mexer no banco de produção.** Um agente pode aplicar DDL sem autorização ou travar sem necessidade. `banco.md:11` × `banco.md:41` × `AGENTS.md:91`.
3. **Média: README leva a rotas e comandos que não existem.** `README.md:41,60-70`.
4. **Média: nenhum guia para emergência** (restaurar banco, voltar versão, girar chave). `grep -niE "runbook|restaura|backup|PITR"` nos `.md` só devolve os códigos de backup do MFA e testes com `ROLLBACK`.
5. **Baixa: 175 KB de planos antigos** (`PLANO_IMPLEMENTACAO_PENDENTES.md` 135 KB, `PLANO_MELHORIAS.md` 40 KB) na raiz, misturando histórico com pendência.

**Checklist:** README parcial (errado) · API ❌ (edges e RPCs sem contrato; só inventário) · ADRs ❌ (decisões soltas em `regras-dominio.md`) · comentários ✅ · ER ❌ · runbook ❌ · onboarding parcial (bom para IA, sem passo a passo humano nem `.env.example`) · changelog ❌ · integrações parcial (`lovable-vercel.md`; falta Resend, Web Push, Slack) · dicionário de dados parcial (`schema-declarado.json`, sem significado das colunas).

**Gaps para 10/10:** README verdadeiro, números saindo do inventário em vez de copiados à mão, uma só regra de banco, runbooks, ADRs, changelog, ER gerado, contrato das edges.

**Ações corretivas**

`[P0] [Documentação] — Corrigir as afirmações falsas de AGENTS.md e dos guias`
Impacto: alto · Esforço: 2 h · Tipo: docs · Arquivos: `AGENTS.md`, `docs/agentes/*.md`, `.hermes.md`, `inventario/README.md`
Trocar "privado" por "PÚBLICO: nunca commite nada interno"; apagar "zero workflow"; substituir contagens por "ver `inventario/ia/INDEX.md`". Escolher uma regra de banco, por exemplo: leitura pela Management API liberada; DDL só com autorização explícita do dono.
Aceite: nenhuma linha da tabela acima continua falsa.

`[P0] [Documentação] — Reescrever o README`
Impacto: médio · Esforço: 1 h · Arquivos: `README.md`, `mapa-repo.md`
Rotas copiadas de `rotas.json`, sem Zustand, sem "320+", sem "10/10"; apagar a seção "Onde o README está errado".
Aceite: um teste em `scripts/ci/` compara as rotas do README com `rotas.json` e falha se divergir.

`[P1] [Documentação] — Guard de números e rotas nos docs`
Impacto: médio · Esforço: 3 h · Arquivos: novo `scripts/ci/docs-verdade.unit.mjs`
```js
const total = fs.readdirSync('supabase/migrations').filter(f => f.endsWith('.sql')).length;
for (const m of docs.matchAll(/(\d+)\s+(arquivos\s+)?[`.]*sql/g)) assert.equal(Number(m[1]), total);
```
Aceite: "49 migrations" em qualquer doc deixa o CI vermelho.

`[P1] [Documentação] — Pasta docs/runbooks`
Impacto: alto · Esforço: 4 h · Arquivos: `docs/runbooks/{rollback,restore-banco,girar-chaves,edge-fora-do-ar,ninguem-entra}.md`
Uma página cada: sintoma, como confirmar, comando, como provar que voltou.
Aceite: o dono consegue pedir "execute o runbook X" e o agente conclui sem perguntar.

`[P2] [Documentação] — ADRs e CHANGELOG`
Impacto: médio · Esforço: 3 h · Arquivos: `docs/adr/`, `CHANGELOG.md`
Extrair 5 decisões já escritas em `regras-dominio.md` (domínio no hook, view como dona, segredo do cron, XP no front, corte de 90%). Aceite: cada decisão com data, motivo e consequência.

`[P2] [Documentação] — Arquivar os planos`
Impacto: baixo · Esforço: 30 min · Arquivos: `PLANO_*.md`, `DOCUMENTACAO.md`, `progress.txt` → `docs/historico/` com aviso "não é fonte de verdade". Aceite: raiz só com README, AGENTS e CLAUDE.

### 8. Infraestrutura / DevOps — 3,5/10

**Por que essa nota.** Para uma empresa pequena, usar Vercel + Supabase gerenciado é a escolha certa: CDN, SSL e escala vêm prontos, e os cabeçalhos de segurança estão versionados. O problema é o que falta ao redor. Não há uma única prova de backup nem de restauração do banco, o repositório não consegue recriar o banco do zero, e só existe um ambiente de dados: preview, desenvolvimento e testes apontam para produção. Validações foram feitas direto no banco de produção. A nota não é menor porque o risco de carga é quase nulo (3 perfis, 25 MB de banco) e o front se recupera sozinho pela Vercel.

**Evidências**
- ❌ Backup: `grep -niE "backup|PITR|restaura|disaster"` em `.md`, `.yml`, `.mjs` e `.sql` não devolve nada sobre banco. Nenhum workflow de dump, nenhum registro de teste de restauração. Plano e retenção do Lovable Cloud: NÃO VERIFICADO.
- ❌ O banco não renasce do repositório: a 5ª migration (`20251224134827...:35`) já usa `has_role(..., 'admin'::app_role)`, e o tipo, a tabela `user_roles` e a função só são criados em `20261125150600`, a 53ª de 102. Um `supabase db reset` para na 5ª. A própria migration diz "Fecha o drift de repositório", mas a ordem impede.
- ❌ Ledger: 49 registros, último de 27/07/2026, contra 102 arquivos (`banco.json:835-836`). `supabase db push` tentaria reaplicar cerca de 53 arquivos, quase todos já aplicados.
- ❌ URL do projeto fixa dentro dos crons (`20261126193000`, `20261129171000:48`, `20261129090000:281`): um banco restaurado em outro projeto dispararia webhooks e push contra a produção.
- ❌ O histórico de migrations ainda agenda o digest em outro projeto Supabase (`20260418134642:13`), com uma chave JWT do tipo anon embutida (linha 14). A migration de 26/11 reescreve o job.
- ❌ Ambiente único: `.env` versionado com as 3 variáveis `VITE_SUPABASE_*`, e a Vercel não tem nenhuma `VITE_*` (`lovable-vercel.md:52-55`). Todo preview fala com o banco de produção.
- ❌ Testes de regra feitos em produção "com ROLLBACK": `PLANO_IMPLEMENTACAO_PENDENTES.md:670,728,1418,1449,1514,1546,1571` e outras. É o procedimento oficial (`banco.md:50-52`).
- ❌ `supabase/.temp/` e `.claude/scheduled_tasks.lock` versionados; `.gitignore` não cobre `.env` nem `supabase/.temp`.
- ⚠️ 17+ variáveis de servidor na Vercel que o build não lê, duas recriadas em 13/12 (25/12).
- ✅ `vercel.json:3-15`: CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- ✅ Segredo dos crons no Vault, gerado no banco e nunca escrito no repositório (`20261126193000:15-22`).
- ✅ `supabase/config.toml` declara `verify_jwt` das 13 funções e o hook de cadastro.

**Achados**
1. **Crítica: sem prova de backup e de restauração.** Um `DELETE` errado ou a perda do projeto apaga cursos, certificados e histórico sem caminho de volta conhecido. NÃO VERIFICADO no painel do Lovable Cloud; no repositório a evidência é zero.
2. **Alta: não existe ambiente de teste do banco.** Preview e agentes trabalham sobre os dados reais. `.env`, `banco.md:12`.
3. **Alta: recriação do banco quebra na 5ª migration.** O plano B "subir de novo pelo código" não funciona. `supabase/migrations/20251224134827...:35`.
4. **Média: ledger desalinhado** impede usar a ferramenta oficial de migração. `banco.json:835-836`.
5. **Média: sem limite de recursos documentado**: dois crons a cada minuto chamavam o servidor 2.880 vezes por dia; a migration `20261227163000` passou a chamar só quando há fila (aplicação em produção não verificada). Base com 0 entregas e 0 inscrições de push (`banco.json`: `webhook_deliveries` 0, `push_subscriptions` 0).

**Checklist:** IaC parcial (`vercel.json`, `config.toml`, migrations fora de ordem) · ambientes isolados ❌ · segredos parcial (Vault e secrets do serviço ✅; sobra na Vercel ❌) · DNS/SSL ✅ (domínio `.vercel.app`, sem domínio próprio) · CDN ✅ · sizing ✅ (carga mínima; plano NÃO VERIFICADO) · DR ❌ · health checks ❌ · imagens N/A · segmentação de rede N/A (gerenciado; IPs do Postgres NÃO VERIFICADO) · backup off-site ❌.

**Gaps para 10/10:** backup diário cifrado fora do provedor, restauração testada por mês, projeto de homologação, migrations que rodam do zero no CI, RPO/RTO definidos.

**Ações corretivas**

`[P0] [Infra] — Backup diário cifrado e restauração provada`
Impacto: crítico · Esforço: 1 dia · Tipo: infra (precisa da senha do banco como secret, com o dono) · Arquivos: `.github/workflows/backup-banco.yml`, `docs/runbooks/restore-banco.md`
O repositório é público, e artefato de Actions em repositório público pode ser baixado por qualquer conta. Portanto o dump nunca vai para artefato: cifrar e enviar para bucket privado.
```bash
pg_dump "$DB_URL" --format=custom --schema=public --schema=auth --schema=storage \
  | age -r "$CHAVE_PUBLICA_BACKUP" > multiplixe-$(date +%F).dump.age
# enviar ao bucket R2 privado, retenção 30 dias + 12 mensais; falhar se tamanho < 50% do anterior
```
Aceite: dump de ontem no bucket e um registro de restauração em projeto vazio com contagem igual em `profiles`, `courses`, `lessons` e `certificates`.

`[P0] [Infra] — Criar projeto de homologação`
Impacto: alto · Esforço: 1 dia · Tipo: custo/arquitetura (decisão do dono) · Arquivos: variáveis `VITE_*` por ambiente na Vercel, `.env` só com valores de homologação
Preview → banco de homologação com dados fictícios; produção → banco oficial.
Aceite: um cadastro feito num preview não aparece em produção.

`[P1] [Infra] — Fazer as migrations rodarem do zero`
Impacto: alto · Esforço: 1 a 2 dias · Arquivos: `supabase/migrations/`, novo job no CI
Gerar um baseline (`supabase db dump --schema public > 20251224000000_baseline.sql`), mover o histórico para `supabase/migrations_historico/`, marcar o ledger com `supabase migration repair --status applied`, e no CI executar `supabase start && supabase db reset`.
Aceite: `db reset` termina e o inventário do banco local é igual ao `banco.json`.

`[P1] [Infra] — URL do projeto fora dos crons`
Impacto: médio · Esforço: 2 h · Arquivos: nova migration
Guardar a URL no Vault (`functions_base_url`) e montar com `|| '/webhook-dispatch'`. Aceite: nenhum `cron.job.command` contém o ref do projeto.

`[P2] [Infra] — Limpar o que não devia estar versionado`
Impacto: baixo · Esforço: 30 min · Arquivos: `.gitignore`, `supabase/.temp/`, `.claude/scheduled_tasks.lock`; remover da Vercel as variáveis de servidor sem uso.
Aceite: `git ls-files supabase/.temp` vazio; projeto da Vercel só com `VITE_*`.

### 9. Logging / Monitoring — 2,0/10

**Por que essa nota.** Na prática o sistema não registra os próprios erros. A telemetria do front existe no código, tem testes verdes e um gráfico no admin, mas o banco recusa 100% das gravações e o código descarta o erro em silêncio. Das 13 edge functions, só uma escreve algum log. Não há retenção definida, alerta nem uptime. O que salva a nota de ser zero é a trilha de auditoria por trigger em 6 tabelas de administração, que funciona (31 linhas em 28/11), e os logs nativos da Vercel e do Supabase, com retenção do plano (NÃO VERIFICADO).

**Evidências**
- ❌ `src/lib/telemetry.ts:26` faz `insert` direto em `audit_logs`. A única policy da tabela é de SELECT para admin (`20251231120511...:394-395`; nenhuma outra em `supabase/migrations/`). O banco real confirma: `audit_logs` com RLS e 1 policy (`banco.json:868-869`).
- ❌ O cliente Supabase devolve `{ error }` em vez de lançar exceção; `telemetry.ts:26-31` não lê o retorno, e o `catch` (linha 32) nem é acionado.
- ❌ `trackPageView` não é chamada por ninguém (`grep -rn trackPageView src` só acha a definição). O cartão "Visitas (30d)" do admin lê esses eventos (`AdminTelemetryWidget.tsx:17-21`) e só pode mostrar 0.
- ❌ O teste troca o banco por um mock que aceita tudo e confere só que `from("audit_logs")` foi chamado (`src/test/telemetry.test.ts:3-8,34-37`).
- ❌ Edges: `grep -rn "console\." supabase/functions` devolve 1 linha (`weekly-admin-digest/index.ts:234`). Os `catch` das demais devolvem a mensagem ao chamador e não registram nada (ex.: `generate-certificate/index.ts:135-144`, `approve-password-reset/index.ts:182-188`).
- ❌ Trilha forjável: `create_audit_log(p_user_id, ...)` é SECURITY DEFINER, grava o usuário recebido sem comparar com `auth.uid()` (`20251231120511...:281-305`, nunca redefinida) e qualquer usuário logado pode chamá-la (`20261125184800...:93`).
- ❌ Desativar uma conta não deixa rastro de quem fez: `admin-user-actions/index.ts:106-131` usa a service role, `profiles` não tem trigger de auditoria, e o trigger existente ignora operações sem `auth.uid()` (`20260417174055...:32`).
- ❌ PII: login grava e-mail e user agent em `audit_logs` (`useAuth.tsx:89`), sem prazo de descarte. O digest devolve e-mails de admins no corpo da resposta (`weekly-admin-digest/index.ts:267-275`), que o `pg_net` guarda por algumas horas.
- ❌ Retenção: `cleanup_old_security_logs` limpa `rate_limit_logs`, `blocked_ips` e `user_sessions` (`20261126194500...:10-23`). Ficam de fora `audit_logs`, `login_attempts`, `security_alerts`, `known_devices`, `webhook_deliveries` e `cron.job_run_details` (7.375 linhas, a mais antiga de 12/08; dois jobs por minuto geram cerca de 2.900 por dia).
- ❌ `useAuditLog` (16 tipos de evento, incluindo `role_change` e `ip_block`) não é usado por nenhum componente.
- ✅ Triggers de auditoria em `courses`, `lessons`, `learning_paths`, `user_roles`, `quizzes`, `onboarding_workflows` (`20260417174055...:47-79`), além de playbooks, vídeos e avaliações (`20260417001322...:51-68`).

**Achados**
1. **Crítica (para monitoramento): a telemetria nunca gravou um evento sequer.** Erros de tela e de gravação dos alunos somem; o admin vê gráfico zerado e conclui que ninguém acessa. `src/lib/telemetry.ts:26`, `20251231120511...:394-395`.
2. **Alta: trilha de auditoria pode ser falsificada** por qualquer aluno logado, em nome de outro. Ela não serve como prova. `20251231120511...:281`.
3. **Alta: edges falham sem deixar log.** Um certificado que não sai ou um e-mail que não vai não deixa pista.
4. **Média: desativação de usuário sem autor registrado.** `admin-user-actions/index.ts:106-131`.
5. **Média: dado pessoal em log sem prazo de descarte.** `useAuth.tsx:89`.

**Checklist:** JSON estruturado ❌ · correlação ❌ (nenhum request id) · níveis ❌ · retenção ❌ · dashboards parcial (dois gráficos do admin sobre dados que não chegam) · health ❌ · uptime externo ❌ · alertas ❌ · stack trace ❌ (coletado e descartado) · sem PII ❌.

**Gaps para 10/10:** telemetria que grava, log estruturado nas edges com id de correlação, trilha confiável, retenção por tabela, alerta que chega ao dono.

**Ações corretivas**

`[P0] [Logging] — Fazer a telemetria gravar`
Impacto: alto · Esforço: 4 h · Tipo: bug · Arquivos: nova migration, `src/lib/telemetry.ts`, `src/App.tsx`, `src/test/telemetry.test.ts`
Tabela própria, para não misturar com auditoria, e escrita só por função com limite:
```sql
create table public.app_events (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid(), event text not null check (event in ('page_view','mutation_error','render_error','feature_used')),
  message text check (length(message) <= 500), metadata jsonb check (pg_column_size(metadata) <= 8192),
  release text, created_at timestamptz not null default now());
alter table public.app_events enable row level security;
create policy app_events_insert on public.app_events for insert to authenticated with check (user_id = auth.uid());
create policy app_events_admin on public.app_events for select to authenticated using (public.has_role(auth.uid(),'admin'));
```
No front, ler o erro: `const { error } = await supabase.from("app_events").insert(...); if (error && import.meta.env.DEV) console.warn(error);` e chamar `trackPageView` na troca de rota.
Aceite: com usuário comum, abrir 3 telas e provocar um erro gera 4 linhas na tabela.

`[P0] [Logging] — Fechar a trilha de auditoria`
Impacto: alto · Esforço: 1 h · Arquivos: nova migration
```sql
-- dentro de create_audit_log, antes do INSERT
if auth.uid() is not null and p_user_id is distinct from auth.uid() then
  raise exception 'audit: usuario divergente' using errcode = '42501';
end if;
```
Limitar também `p_action` a uma lista. Aceite: aluno A não consegue gravar linha em nome de B.

`[P1] [Logging] — Log estruturado nas 13 edges`
Impacto: alto · Esforço: 4 h · Arquivos: `supabase/functions/_shared/log.ts` e as 13 funções
```ts
export const log = (nivel: 'info'|'warn'|'error', fn: string, reqId: string, msg: string, extra = {}) =>
  console[nivel](JSON.stringify({ ts: new Date().toISOString(), nivel, fn, reqId, msg, ...extra }));
```
Gravar erro no `catch` e devolver mensagem genérica com `reqId`; nunca incluir e-mail. Aceite: erro forçado aparece nos logs com o mesmo `reqId` mostrado ao usuário.

`[P1] [Logging] — Auditar ações feitas por edge`
Impacto: médio · Esforço: 2 h · Arquivos: `admin-user-actions/index.ts`, `approve-password-reset/index.ts`
Inserir em `audit_logs` com `user_id` do admin autenticado e `resource_id` do alvo. Aceite: desativar uma conta gera uma linha com autor e alvo.

`[P2] [Logging] — Retenção por tabela`
Impacto: médio · Esforço: 1 h · Arquivos: nova migration sobre `cleanup_old_security_logs`
`audit_logs` 12 meses, `login_attempts`, `webhook_deliveries` e `app_events` 90 dias, `cron.job_run_details` 7 dias. Aceite: job diário apaga e registra quantas linhas.

### 10. Observabilidade — 1,5/10

**Por que essa nota.** Com a telemetria morta, não há métrica, log de aplicação nem trace: para saber se algo quebrou, alguém precisa reclamar. O pior é o falso verde: o painel de crons mostra 0% de falha porque mede apenas se a chamada HTTP entrou na fila, não se a função respondeu. Não há rastreamento de erro (Sentry), SLO nem medição de velocidade real. O 1,5 vem do inventário do banco, que mede saúde de crons, RLS e drift de tabelas quando roda, e do registro de entregas de webhook.

**Evidências**
- ❌ Nenhum SDK de erro ou métrica: `grep -rnE "Sentry|LogRocket|Datadog|posthog|gtag|plausible" src index.html package.json` = 0. Vercel Web Analytics nunca ligado (25/12).
- ❌ Sem captura global: `window.onerror` e `unhandledrejection` não aparecem em `src/` nem em `index.html`. Só erros de renderização e do React Query passariam por `telemetry.ts` (`queryClient.ts:6-20`), que não grava.
- ❌ Falso verde: `webhook-dispatch`, `send-push` e `weekly-admin-digest` chamam `net.http_post` (`banco.json`, `cron.jobs`). O `pg_cron` marca sucesso ao enfileirar; resposta 401 ou 500 fica em `net._http_response`, que ninguém lê (`grep -rn "_http_response" supabase scripts src` = 0).
- ❌ Exemplo concreto: o digest respondia "RESEND_API_KEY not configured" (500) em 26/11 (`PLANO_IMPLEMENTACAO_PENDENTES.md:1854`), e o inventário de 28/11 mostra o job com `taxa_falha_7d_pct: 0`.
- ❌ `banco.json` é uma foto de 28/11. O cron semanal não a refaz por falta de token (25/12).
- ❌ Web Vitals não são medidos em campo; há só duas medições manuais de Lighthouse (`PLANO_IMPLEMENTACAO_PENDENTES.md:1378,1384`).
- ❌ `mutation_error` é usado também para erro de consulta (`queryClient.ts:9`): mesmo gravando, os dois ficariam misturados, separados só por `kind`.
- ❌ Erro de renderização numa rota seria contado duas vezes (`ErrorBoundary.tsx:29` e `:31-37`).
- ✅ `webhook_deliveries` guarda status, tentativas, HTTP e erro de cada entrega (`webhook-dispatch/index.ts:155-196`).
- ✅ Alertas do gerador de inventário: RLS ausente, função sem `search_path`, cron parado, edge sem código (`gerar-banco.mjs:164-205`).
- ⚠️ Cards de negócio no admin (`PlatformAnalytics.tsx:62-75`) leem tabelas cujas policies só mostram os dados do próprio admin (dimensão 11). Além disso, "XP" do gráfico é estimado em 20 por aula (`:104`), e a regra é 25.

**Achados**
1. **Alta: crons que falham aparecem como 100% saudáveis.** Webhooks, push e digest podem estar parados há semanas sem ninguém saber.
2. **Alta: nenhum rastreamento de erro em produção.** Tela branca de aluno não gera sinal.
3. **Média: indicadores do admin errados por construção**: "Visitas" sempre 0, mapa de calor de engajamento lê só a auditoria (login e edições), não o uso (`AdminEngagementHeatmap.tsx:20`).
4. **Média: nenhum SLO nem meta de disponibilidade.**

**Checklist:** 3 pilares ❌ · tracing ❌ · RED ❌ · USE ❌ (só o painel do provedor) · métricas de negócio parcial · profiling ❌ · error tracking ❌ · SLO ❌ · runbook por alerta ❌ (não há alerta) · debug sem deploy ❌.

**Gaps para 10/10:** erro de front e de edge num lugar só, resposta real dos crons vigiada, Web Vitals em campo, 3 SLOs simples, alerta com runbook.

**Ações corretivas**

`[P0] [Observabilidade] — Medir a resposta real dos crons`
Impacto: alto · Esforço: 3 h · Arquivos: nova migration, `banco.sql`
```sql
create table public.cron_http_log (id bigint primary key, job text not null, enviado_em timestamptz default now(), status int, erro text);
-- o cron grava o id devolvido por net.http_post; outro job, a cada 5 min, completa com a resposta
update public.cron_http_log l set status = r.status_code, erro = left(coalesce(r.error_msg, r.content), 300)
from net._http_response r where r.id = l.id and l.status is null;
```
Habilitar RLS com leitura só para admin. Criar `security_alerts` (ou e-mail) quando 3 respostas seguidas não forem 2xx.
Aceite: trocar `CRON_SECRET` por valor errado em homologação gera alerta em 15 min.

`[P0] [Observabilidade] — Rastreamento de erro no front e nas edges`
Impacto: alto · Esforço: 3 h · Arquivos: `src/main.tsx`, `ErrorBoundary.tsx`, `_shared/log.ts`, `vercel.json` (CSP `connect-src`)
Sentry com `sendDefaultPii: false`, `release` = SHA do commit e source maps no build; sem Sentry, usar `app_events` e registrar `window.addEventListener('error' | 'unhandledrejection')`.
Aceite: erro provocado em produção aparece com arquivo e linha legíveis em menos de 1 min.

`[P1] [Observabilidade] — Corrigir os indicadores do admin`
Impacto: médio · Esforço: 2 h · Arquivos: `AdminTelemetryWidget.tsx`, `AdminEngagementHeatmap.tsx`, `PlatformAnalytics.tsx:104`
Ler de `app_events` e de `user_xp_history`; mostrar "sem dados" em vez de 0. Aceite: os números batem com uma consulta manual.

`[P1] [Observabilidade] — Três SLOs e um painel`
Impacto: médio · Esforço: 3 h · Arquivos: `docs/slo.md`, aba no admin
Site no ar 99,5% por mês; emissão de certificado com sucesso ≥ 99%; entrega de webhook em até 5 min ≥ 95%. Aceite: painel mostra o mês corrente.

`[P2] [Observabilidade] — Web Vitals em campo`
Impacto: baixo · Esforço: 1 h · Ligar o Vercel Speed Insights ou `web-vitals` gravando em `app_events`. Aceite: LCP p75 por rota visível.

### 11. Lógica de Negócio — 3,5/10

**Por que essa nota.** Várias regras estão bem resolvidas e no servidor (loja, liga semanal, repetição de flashcards, correção do quiz). As regras centrais do produto não estão: progresso, conclusão e emissão de certificado são calculados na tela e erram em casos comuns. O admin não enxerga o resultado dos alunos, embora existam telas para isso. Não é menor porque os parâmetros são configuráveis e boa parte das regras auxiliares tem função própria e teste.

**Evidências**
- ❌ Progresso do curso: `LessonPlayer.tsx:234-238` soma 1 às aulas concluídas a cada 5 segundos, sem ver se a atual já estava contada. Simulação do mesmo cálculo num curso de 4 aulas: 25% → 50% ainda na aula 1; **100% ao fim da aula 3**; na aula 4, 125%, que o banco recusa em silêncio.
- ❌ Nota do certificado: `generate-certificate/index.ts:91` divide por `total_questions` um valor que já é percentual. Num quiz de 5 questões, nota 20 vira 400% e o certificado sai (dimensão 3).
- ❌ [LAB] nota inflável: `submit_quiz_attempt` conta cada resposta recebida; a mesma resposta certa enviada 100 vezes num quiz de 5 questões deu 96% e aprovação (`20261126180000:107-117`, junção sem deduplicar).
- ❌ Quiz com mais de 10 questões fica impossível de passar: a tela mostra 10 (`get_adaptive_quiz_plan`, limite padrão 10, `20261126180000:166,196`), a correção divide pelo total. [LAB] 12 questões, 10 acertos em 10 mostradas: 83%, reprovado no corte de 90. Os 5 quizzes de 28/11 têm 17 questões ao todo; o formulário aceita até 50 (`src/lib/schemas.ts:8`).
- ❌ Painel do admin cego: `user_course_progress`, `user_lesson_progress`, `user_quiz_attempts`, `user_xp`, `user_achievements` e `certificates` só têm policy "o próprio aluno". [LAB] como admin, 0 linhas de alunos. `PlatformAnalytics.tsx:62-75`, `useQuizStatsData.ts:62-65` e `UserProgressDialog.tsx:47-53` mostram zero ou apenas o próprio admin, sem aviso.
- ❌ Aula "concluída" por posição, não por tempo assistido: arrastar o vídeo até 90% conclui (`LessonPlayer.tsx:210`), e `watched_seconds` grava a posição (`:212`).
- ❌ "Espera" entre tentativas do quiz só na tela (`CourseQuizModal.tsx:70-92`); nenhuma função do banco lê `cooldown_hours`.
- ❌ Fuso: 8 funções usam `current_date` em UTC e nenhuma usa `America/Sao_Paulo` (sequência, desafios, multiplicador de fim de semana). Quem estuda depois das 21h conta no dia seguinte.
- ✅ Preço, saldo, compra e impulsionador no servidor (`purchase_store_item`, `activate_powerup`), conferidos no [LAB].
- ✅ Parâmetros em `platform_settings` (corte, XP, espera), com valores padrão (`src/lib/platformSettings.ts`).

**Achados**
1. **Alta: curso dado como concluído antes da hora.** O aluno vê 100% e fica apto ao certificado sem a última aula.
2. **Alta: o admin não acompanha ninguém.** A empresa treina e não consegue ver quem fez, quem passou e onde travou. É a principal razão de existir de um sistema de treinamento.
3. **Alta: nota pode ser inflada e o certificado aceita nota baixa.**
4. **Média: quiz grande reprova todo mundo**, inclusive quem acerta tudo.
5. **Média: sequência de estudo quebra à noite** por causa do fuso.
6. **Média: XP de curso concluído sai antes do quiz final** (`LessonPlayer.tsx:224`), e a proteção contra repetição vive só na memória da tela.

**Checklist:** camada própria parcial (`lib/` e funções no banco; regras centrais na tela) · testes parcial (regras auxiliares sim; progresso, nota e certificado não) · casos de borda ❌ · configurável ✅ · linguagem ubíqua ✅ · máquinas de estado parcial (webhook e mentoria sim; matrícula e certificado não) · datas e fuso ❌ · decimal N/A (não há dinheiro real) · fonte única no backend ❌ · aprovações parcial (redefinição de senha).

**Gaps para 10/10:** progresso e conclusão calculados no banco, uma só conta de nota, visão do admin sobre os alunos, fuso de Brasília, regra de tempo assistido decidida pelo dono, testes para cada regra acima.

**Ações corretivas**

`[P0] [Negócio] — Progresso e conclusão pelo banco`
Impacto: alto · Esforço: 1 dia · Arquivos: nova migration, `LessonPlayer.tsx:234-239`
Gatilho descrito na dimensão 1; a tela só lê. Correção rápida enquanto isso:
```ts
const concluidas = new Set(lessonsProgress.filter((p) => p.is_completed).map((p) => p.lesson_id));
concluidas.add(currentLesson.id);
const pct = Math.round((concluidas.size / lessons.length) * 100);
```
Aceite: curso de 4 aulas dá 25, 50, 75 e 100, mesmo com o vídeo rodando até o fim.

`[P0] [Negócio] — Uma conta de nota só`
Impacto: alto · Esforço: 3 h · Arquivos: nova migration (`submit_quiz_attempt`), `generate-certificate/index.ts:91`
```sql
with resp as (select distinct on (a->>'question_id') (a->>'question_id')::uuid q, (a->>'option_id')::uuid o
              from jsonb_array_elements(coalesce(p_answers,'[]')) a)
-- v_total = tamanho do plano mostrado ao aluno, gravado no início da tentativa
```
Aceite: resposta repetida não muda a nota; 10 de 10 mostradas dá 100%; nota 40 não emite certificado.

`[P0] [Negócio] — Dar ao admin a visão dos alunos`
Impacto: alto · Esforço: 3 h · Arquivos: nova migration
```sql
create policy "Admin le progresso" on public.user_course_progress for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'));
-- idem user_lesson_progress, user_quiz_attempts, user_xp, user_achievements, certificates
```
Aceite: com 2 alunos de teste, os números do painel batem com a consulta direta.

`[P1] [Negócio] — Dia de Brasília`
Impacto: médio · Esforço: 2 h · Trocar `current_date` por `(now() at time zone 'America/Sao_Paulo')::date` nas 8 funções. Aceite: estudar às 22h conta no mesmo dia.

`[P2] [Negócio] — Tempo realmente assistido e espera no servidor`
Impacto: médio · Esforço: 1 dia · Depende de decisão do dono: exigir quanto do vídeo. Aceite: arrastar o vídeo não conclui; segunda tentativa antes da espera é recusada pelo banco.

### 12. Manutenibilidade — 5,5/10

**Por que essa nota.** O código é regular e fácil de navegar: 433 arquivos de produto, mediana pequena, só 2,7% de linhas duplicadas, nenhum ciclo e nenhum `TODO` esquecido. Pesa contra o tamanho de algumas telas, 5,5 mil linhas que ninguém usa, três lockfiles e bibliotecas centrais uma versão maior atrás. Não é menor porque o inventário gerado por script e os guards dão um mapa confiável a quem mantém.

**Evidências** (análise de AST própria, `main` @ `a974e3e`)
- ✅ Duplicação: 1.216 de 44.366 linhas úteis (2,7%, janela de 8 linhas). Maior par: `DynamicStats.tsx` e `SocialProofCounter.tsx` (84 linhas).
- ✅ 0 `TODO`/`FIXME` em `src` e `supabase`; pendências em documento próprio.
- ❌ 41 arquivos acima de 300 linhas e 8 acima de 400, contra a regra do próprio README. Maiores com lógica: `AdminAchievementsTab.tsx` (546), `Mentorship.tsx` (543), `AdminWebhooksTab.tsx` (516), `DailyChallenges.tsx` (483).
- ❌ 63 funções com mais de 200 linhas; 111 com complexidade acima de 10. As piores: `Profile` (38), `Store` (36), `Catalog` (30), `Auth` (29), `QuizPlayer` (29), `LessonPlayer` (27).
- ❌ `LessonPlayer.tsx` tem linhas de até mil caracteres com 5 ou 6 comandos cada (`:219-231`). Foi ali que entrou o defeito mais grave desta auditoria (dimensão 15).
- ❌ Código morto: 37 arquivos que nenhum outro importa (22 são peças de `ui/`), 5.526 linhas. Entre eles `LearningStats.tsx`, `SmartReminders.tsx`, `WeeklyGoalTracker.tsx`, `useAuditLog.ts`, `useVideoShortcuts.ts` e `useVideoKeyboard.ts`.
- ❌ Dependências: `vitest`, `jsdom`, `@playwright/test` e `@testing-library/*` em `dependencies` (`package.json`), e `@playwright/test` sem nenhum teste que o use. `package-lock.json` parado desde 01/12.

**Achados**
1. **Média: a tela mais importante é a mais difícil de mudar com segurança.** A aula junta vídeo, progresso, XP, sequência, conquistas, quiz, certificado e modo offline num componente de 301 linhas.
2. **Média: recursos prontos e desligados.** Metas semanais, lembretes e estatísticas de estudo existem como código, sem entrada na tela. É trabalho pago que o aluno não vê, ou lixo a apagar.
3. **Baixa: três lockfiles** (dimensão 5).

**Checklist:** complexidade parcial · tamanho parcial · duplicação ✅ · nomes ✅ · código morto ❌ · configuração externa parcial (`platform_settings` sim; URL do projeto fixa em cron) · refatoração contínua parcial · débito rastreado ✅ · guidelines ✅ (`AGENTS.md`) · dependências parcial.

**Gaps para 10/10:** aula dividida em ganchos testáveis, zero arquivo órfão com guard no CI, telas até 300 linhas, dependências em dia.

**Ações corretivas**

`[P1] [Manutenibilidade] — Dividir a aula em ganchos`
Impacto: alto · Esforço: 1 a 2 dias · Arquivos: `src/pages/LessonPlayer.tsx` → `useAulaAtual`, `useProgressoAula`, `usePremiosAula`
Fazer depois de o progresso ir para o banco (dimensão 1). Aceite: componente até 150 linhas, sem lógica de banco, com teste de renderização.

`[P1] [Manutenibilidade] — Decidir sobre os recursos desligados`
Impacto: médio · Esforço: 2 h para apagar · Tipo: decisão do dono (ligar ou apagar) e guard
O `grafo.json` do inventário já tem os dados: falhar no CI quando um arquivo de `src` não for alcançável a partir de `main.tsx`. Aceite: lista de órfãos vazia.

`[P2] [Manutenibilidade] — Atualizar bibliotecas por etapas`
Impacto: médio · Esforço: 1 dia · Primeiro correções dentro da versão atual; depois `jspdf` 4 e Vite, cada uma na sua PR. Aceite: `npm audit --omit=dev` sem alta nem crítica.

### 13. Operacionalidade — 3,0/10

**Por que essa nota.** Publicar o site é simples: merge na `main` e a Vercel compila. O resto depende de memória e trabalho manual: funções e banco sobem à mão, não há procedimento de volta, nem chave para desligar um recurso ruim, nem roteiro de incidente. A situação de hoje mostra o custo: o site está parado desde 27/12, 15 mudanças aguardam e nenhum aviso automático contou isso a ninguém. Não é menor porque a volta do site pela Vercel existe e é rápida.

**Evidências**
- ❌ Produção fora do ar em 31/12: projeto com `live: false` e deploys de produção `BLOCKED`; o último pronto é `d42df8c`, de 27/12 (conferido na Vercel). Causa registrada: teto de gasto do time.
- ❌ Desde então, 14 PRs (#144 a #159) foram mescladas e não publicadas; uma delas quebra a tela de aula (dimensão 15). Religar publica tudo de uma vez.
- ❌ Funções e migrations: passo manual, sem registro de qual versão está no ar (`AGENTS.md:96`, `docs/agentes/lovable-vercel.md:71-75`). Não há como dizer se as duas migrations de 27/12 foram aplicadas.
- ❌ `grep -niE "rollback|hotfix|incidente|plantão"` em `docs/`, `AGENTS.md` e `README.md`: só o relato da `migrate-helper` e o `rollback` de teste em produção (`docs/agentes/banco.md:50`).
- ❌ Nenhuma migration tem volta escrita; nenhuma chave de recurso (`feature flag`).
- ✅ Integrações externas falham sem derrubar a tela: IA, push e webhook são funções separadas; webhook tem repetição e pausa por endereço (`webhook_endpoints.is_active`).
- ✅ Aula guarda progresso local quando a internet cai (`src/lib/videoOffline.ts`).
- ✅ Vercel guarda versões prontas para voltar (as duas últimas marcadas como candidatas a rollback).

**Achados**
1. **Alta: site parado há 4 dias sem aviso automático.**
2. **Alta: não há volta para banco e funções.** Uma migration ruim só se desfaz escrevendo outra na hora.
3. **Média: sem chave para desligar** IA, push, loja ou ligas sem novo deploy.

**Checklist:** deploy documentado parcial (site sim; funções à mão) · rollback em até 5 min parcial (site) · flags ❌ · migrations reversíveis ❌ · zero downtime ✅ (site estático) · incidente ❌ · plantão ❌ (sem responsável definido) · desligar integração parcial · degradação ✅ · runbooks ❌.

**Gaps para 10/10:** publicação completa por workflow, volta ensaiada nas três camadas, chaves de recurso, aviso de site fora, responsável definido.

**Ações corretivas**

`[P0] [Operacionalidade] — Religar o site na ordem certa`
Impacto: crítico · Esforço: 1 h · Tipo: decisão de custo do dono + execução
1. Mesclar a correção da tela de aula. 2. Conferir no banco se as migrations de 27/12 estão aplicadas. 3. Religar o projeto na Vercel. 4. Abrir login, catálogo, uma aula e um quiz. 5. Se falhar, voltar para `d42df8c`.
Aceite: aula abre em produção e o commit publicado é o da `main`.

`[P1] [Operacionalidade] — Aviso de site fora e de deploy parado`
Impacto: alto · Esforço: 2 h · Verificação externa da home a cada 5 min e do estado do último deploy a cada hora, com aviso ao dono. Aceite: pausar o projeto gera aviso em até 10 min.

`[P1] [Operacionalidade] — Runbooks de volta`
Impacto: alto · Esforço: 4 h · Mesma ação da dimensão 7 (`docs/runbooks`), com um ensaio de cada. Aceite: site volta em até 5 min; função volta para o commit anterior por workflow.

`[P2] [Operacionalidade] — Chaves de recurso em platform_settings`
Impacto: médio · Esforço: 1 dia
`{"recursos": {"ia": true, "push": true, "loja": true, "ligas": true}}`, lido na tela e nas funções. Aceite: desligar a IA no admin some com o botão e a função devolve 503.

### 14. Performance — 4,5/10

**Por que essa nota.** Houve trabalho real: rotas carregadas sob demanda, fontes próprias, bibliotecas pesadas (gráficos, PDF) fora da primeira carga e imagens com tamanho reservado. Ainda assim a primeira carga passa da meta, a única medição registrada mostra 3,9 s para o conteúdo principal no celular, e cada tela refaz consultas que outra acabou de fazer. Não é menor porque, com o uso atual, o banco responde sem esforço e nada trava.

**Evidências**
- ❌ Primeira carga: cerca de 283 KB de JavaScript em gzip nos blocos comuns (index 60,6; react 53,2; supabase 44,4; animação 43,1; ui 36,0; datas e busca 14,3; ícones 13,2; consultas 12,2; helmet 5,6), mais 28,3 KB de CSS, no build da Vercel do commit `b565e93`. Meta do prompt: 250 KB. Algum desses blocos pode não entrar em toda rota: medir por rota.
- ❌ LCP 3,9 s e nota 0,83 no Lighthouse móvel, medição local registrada em 26/11 (`PLANO_IMPLEMENTACAO_PENDENTES.md:1378-1384`); em produção, antes da otimização, 5,3 s. Meta: 2,5 s. Não refeita agora: site pausado.
- ❌ Toda gravação de progresso, a cada 5 s, gera de 1 a 2 escritas por aluno (`VideoPlayer.tsx:95-99`; depois dos 90%, também o progresso do curso).
- ❌ 129 de 224 leituras do front sem limite de linhas. As do admin trazem tabelas inteiras: `user_xp`, `user_quiz_attempts`, `user_course_progress` (`PlatformAnalytics.tsx:66-70`), somadas no navegador. O PostgREST corta em 1.000 linhas por padrão: acima disso o total sai errado, sem aviso.
- ❌ 79 leituras com `select('*')`; N+1 em `LearningPathsManager.tsx:82` e `useLearningPaths.ts:78` (uma contagem por trilha).
- ❌ XP e papel de admin consultados de novo por componente (dimensão 1).
- ✅ 28 rotas com `lazy`, `routePrefetch`, 24 pontos com espera de digitação, cache de 5 min no React Query, catálogo com rolagem progressiva.
- ✅ `recharts` (98 KB) e `jspdf` (135 KB) só carregam em quem usa.
- ⚠️ Service worker guarda toda resposta `GET` 200 num cache sem limite (`public/sw.js:27-49`), inclusive imagens externas.

**Achados**
1. **Média: primeira abertura lenta no celular.** Animação e componentes de tela somam 79 KB antes do conteúdo.
2. **Média: totais do admin calculados no navegador** param de bater acima de 1.000 registros.
3. **Baixa: escrita constante durante o vídeo.** 50 alunos simultâneos geram de 600 a 1.200 escritas por minuto.

**Checklist:** LCP ❌ (3,9 s) · N+1 parcial · paginação ❌ · cache parcial · lazy ✅ · imagens ✅ (sem AVIF/WebP próprio) · bundle ❌ (~283 KB) · pooling ✅ · rate limit parcial (dimensão 2) · debounce ✅ · Web Vitals ❌ (sem medição em campo) · índices parcial (dimensão 4).

**Gaps para 10/10:** até 200 KB na primeira carga, LCP até 2,5 s medido em campo, totais no banco, progresso gravado a cada 30 s e nas transições.

**Ações corretivas**

`[P1] [Performance] — Totais do admin no banco`
Impacto: médio · Esforço: 4 h · Arquivos: nova função `get_admin_resumo()`, `PlatformAnalytics.tsx`, `useQuizStatsData.ts`
Resolve junto a visão cega do admin (dimensão 11):
```sql
create function public.get_admin_resumo() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'negado' using errcode = '42501'; end if;
  return jsonb_build_object('xp', (select coalesce(sum(total_xp),0) from public.user_xp),
    'progresso_medio', (select round(avg(progress_percentage)) from public.user_course_progress));
end $$;
```
Aceite: painel com uma chamada; números iguais com 5 mil registros de teste.

`[P1] [Performance] — Tirar a animação da primeira carga`
Impacto: médio · Esforço: 1 dia · Arquivos: `vite.config.ts`, layout e landing
Usar `LazyMotion` com `domAnimation` e CSS nas animações da casca. Aceite: primeira carga da home até 220 KB em gzip.

`[P2] [Performance] — Gravar progresso com menos frequência`
Impacto: baixo · Esforço: 2 h · Arquivos: `VideoPlayer.tsx:95-99`
A cada 30 s, ao pausar, ao trocar de aula e ao chegar em 90%. Aceite: vídeo de 10 min gera até 25 escritas.

`[P2] [Performance] — Limitar o cache do service worker`
Impacto: baixo · Esforço: 1 h · Guardar só arquivos do próprio site e de `/assets`. Aceite: imagem externa fora do cache.

### 15. Qualidade de Código — 3,5/10

**Por que essa nota.** O estilo é consistente e há guards próprios que funcionam. Mas o controle de qualidade não roda: ESLint existe e ninguém o chama, não há formatador nem gancho de commit, e o resultado apareceu na prática: a `main` tem hoje a tela de aula quebrada, por um erro que a regra padrão do ESLint aponta. Também pesam os 45 pontos em que o erro é engolido em silêncio.

**Evidências**
- ❌ **Tela de aula quebrada na `main`.** `src/pages/LessonPlayer.tsx:257` chama `useConfirmExit` (que usa `useState`, `useEffect` e `useCallback`) depois de dois retornos antecipados (`:247` carregando, `:248` sem dados). Na primeira renderização a tela está carregando e o gancho não roda; na seguinte roda, e o React interrompe com "Rendered more hooks than during the previous render". Entrou em 30/12 no commit `66c9dfd` (PR #151). Conferido por leitura; não executado, porque instalar as dependências do projeto não estava autorizado.
- ✅ Ainda não chegou ao site: o último deploy pronto é `d42df8c` (27/12), anterior ao defeito. Desde então os deploys estão bloqueados (dimensão 8).
- ❌ `eslint-plugin-react-hooks` está configurado (`eslint.config.js:21-24`) e a regra `rules-of-hooks` pega esse caso. Nenhum workflow roda `eslint`.
- ❌ 45 blocos `catch` vazios no front, a maioria com o comentário "Silent fail": progresso da aula (`LessonPlayer.tsx:231`), conquistas, ranking, notificações, MFA.
- ❌ 27 gravações sem leitura do erro (dimensão 6).
- ❌ Sem Prettier, EditorConfig, Husky ou modelo de PR.
- ✅ 24 `console.*` em `src`; 0 segredo no código; convenção de commits escrita em `AGENTS.md` e seguida desde novembro.
- ✅ Guards próprios: uso do Supabase (449 chamadas, 0 violações), rótulo de campo, funções proibidas; 99 testes, 96 passam, 3 pulados por padrão.

**Achados**
1. **Crítica: publicar a versão atual tira do ar a tela de aula.** Quem abrir qualquer aula vê a tela de erro. Precisa ser corrigido antes de religar o site.
2. **Alta: erros invisíveis.** O aluno acha que salvou, e nem a tela nem o log dizem que não.
3. **Média: nada mantém o padrão.** Regras existem em documento e em configuração, sem execução.

**Checklist:** linter parcial (configurado, não executado) · formatter ❌ · hooks de commit ❌ · style guide ✅ · smells parcial · SOLID parcial · tratamento de erro ❌ · commits ✅ · modelo de PR ❌ · console.log ✅ · TODO ✅ · segredos no código ✅.

**Gaps para 10/10:** tela de aula corrigida e coberta por teste, ESLint e formatador obrigatórios no CI, zero `catch` vazio.

**Ações corretivas**

`[P0] [Qualidade] — Consertar a tela de aula antes do próximo deploy`
Impacto: crítico · Esforço: 30 min · Tipo: bug · Arquivos: `src/pages/LessonPlayer.tsx:247-260`
Subir o gancho para antes dos retornos, calculando a condição com segurança:
```tsx
const aulaConcluida = lessonsProgress.some((p) => p.lesson_id === currentLesson?.id && p.is_completed);
const exitGuard = useConfirmExit({
  enabled: videoSeconds > 0 && !aulaConcluida,
  message: "Você está no meio de uma aula. Se sair agora, o progresso pode não ser salvo.",
});
if (authLoading || loading) return /* carregando */;
if (!user || !course || !currentLesson) return null;
```
Aceite: teste que renderiza a tela carregando e depois com dados, sem erro; `eslint src/pages/LessonPlayer.tsx` sem `rules-of-hooks`.

`[P0] [Qualidade] — ESLint no CI`
Impacto: alto · Esforço: 1 h + correções · Arquivos: `.github/workflows/guardas.yml`
`npx --no-install eslint . --rule '{"react-hooks/rules-of-hooks":"error"}'`, com teto de avisos igual ao total de hoje. Aceite: o commit `66c9dfd` seria reprovado.

`[P1] [Qualidade] — Acabar com o erro silencioso`
Impacto: alto · Esforço: 1 dia · Arquivos: os 45 pontos
`registrarErro(contexto, erro)` em todos; aviso ao usuário onde houve perda de dado. Regra `no-empty` com `allowEmptyCatch: false`. Aceite: 0 `catch` vazio.

`[P2] [Qualidade] — Formatador e modelo de PR`
Impacto: baixo · Esforço: 1 h · Prettier só nos arquivos tocados e `.github/pull_request_template.md` com causa, evidência e risco.

### 16. Segurança — 4,0/10

**Por que essa nota.** Há trabalho sério de endurecimento: headers completos, CSP, webhook assinado, segredo próprio nas funções de cron, revogação de privilégios e nenhuma chave mestra no código. Não é maior por três motivos. Primeiro, as rotas de forja descritas em Autorização (OWASP A01 e A04) seguem abertas. Segundo, o ambiente esteve exposto e não há prova de encerramento: `mcp_exec` deu SQL irrestrito a qualquer logado até 25/11 e a função que devolvia a chave mestra está no histórico de um repositório público, sem troca comprovada da chave. Terceiro, não há processo: varredura de segredos e Dependabot desligados, 34 dependências vulneráveis e LGPD sem política, consentimento nem exclusão.

**Evidências**
- ✅ Sete headers em todas as rotas, com HSTS, `frame-ancestors 'none'` e `object-src 'none'` — `vercel.json:7-15`.
- ✅ Webhook de saída assinado com HMAC-SHA256, `https` obrigatório no banco, tempo limite de 8 s e repetição limitada — `webhook-dispatch/index.ts:100-108`, `assinatura.ts:13-23`, restrição `webhook_endpoints_url_https`.
- ✅ Edges de cron recusam tudo sem o segredo — `_shared/cronAuth.ts:14-20`; chave privada de push no Vault, só para `service_role` (`20261129171000:14-24`).
- ✅ Upload de avatar limitado a 1 MB e a quatro tipos de imagem, em pasta do próprio usuário — bucket conferido no [LAB]; policies em `20261125234500:8-40`.
- ✅ XSS: markdown sem HTML bruto (`PlaybookDetail.tsx:117,125`); o SVG do certificado escapa nome e título (`generate-certificate/index.ts:203-210`); os outros dois `dangerouslySetInnerHTML` recebem dado do Auth e de configuração.
- ✅ CSRF não se aplica: token em header, sem cookie de sessão.
- ❌ CORS `*` em 12 das 13 edges (`grep -l 'Allow-Origin.*\*'`), e `script-src` com `'unsafe-inline'` (`vercel.json:8`).
- ❌ 34 pacotes vulneráveis (`npm audit`, 25/12): 5 críticos, 20 altos, 9 moderados; secret scanning, push protection e Dependabot desligados.
- ❌ Uma função paga do servidor não confere quem chama (R1).
- ❌ Bloqueio por IP e por país sem aplicação: `check_rate_limit` não tem chamador e nada lê `blocked_ips`/`geo_blocking_config` fora das telas de admin.
- ❌ Nenhuma ocorrência de política de privacidade, termos, consentimento ou LGPD em `src` (`grep -rniE "privacidade|lgpd|consentimento"`).

**Achados**
1. **Alta — Chave mestra possivelmente exposta e nunca trocada.** Quem a tiver lê e apaga tudo, sem RLS. A função `migrate-helper`, que devolvia a `service_role` mediante senha fixa, ficou na `main` pública de 02/08 a 26/11 e segue no histórico; não estava publicada em 26 e 28/11, mas antes disso não se sabe, e a troca da chave não é comprovada (`docs/agentes/regras-dominio.md`, "Pendente do dono"). Somado a isso, `mcp_exec` executava SQL de qualquer logado até 25/11 (`20261125183000:1-13`) e o cadastro só passou a exigir o domínio no banco em 26/11: até ali, uma conta criada com qualquer e-mail alcançava o banco inteiro. Não há registro de análise do que foi acessado.
2. **Alta — Uma função do servidor pode gerar custo sem login.** **Reservado R1**: o detalhe foi entregue ao dono.
3. **Alta — Processo de segurança desligado em repositório público.** Sem varredura de segredos nem aviso de vulnerabilidade, o próximo vazamento só será notado por terceiros. As 5 críticas têm risco real menor do que o rótulo: `vite`, `vitest` e `tinypool` são ferramentas de desenvolvimento; `jspdf` 3.0.4 é usado só para texto e tabela no navegador (`src/lib/certificatePdf.ts:62`), sem formulários nem leitura de arquivo. As que chegam ao usuário são `react-router-dom` 6.30.1 (redirecionamento aberto) e `jspdf`.
4. **Média — Controles que o admin acredita ter.** As telas de bloquear IP, liberar IP, países permitidos e limites por rota gravam tabelas que ninguém consulta (`src/hooks/useRateLimitLogs.ts:111`, `GeoBlockingManager.tsx:60`). Num incidente, o admin "bloqueia" o atacante e nada acontece. `blocked_ips` e `rate_limit_logs` tinham 0 linhas em 28/11.
5. **Média — LGPD incompleta.** Não há política de privacidade, aviso de coleta nem exclusão de conta. O IP do usuário vai para um terceiro (`api.ipify.org`) a cada login, sem aviso (`useAuth.tsx:24`). A exportação cobre 5 das 44 tabelas com `user_id` (`export-user-data/index.ts:32-38`). Apagar o usuário no Auth deixaria dados órfãos: 25 dessas 44 tabelas não têm chave estrangeira para `auth.users` ([LAB]), entre elas certificados, notas, anotações e dispositivos com IP.
6. **Média — Três tabelas aceitam gravação sem login e sem limite,** e um dos campos chega sem tratamento a um e-mail. **Reservado R3**: o detalhe foi entregue ao dono.
7. **Média — Alerta de segurança usado para enganar o admin.** Qualquer aluno envia `severity: critical` com título livre à `send-security-alert`, e todos os admins recebem a notificação, sem limite de volume (`send-security-alert/index.ts:86,125-140`).
8. **Média — SSRF às cegas por usuário comum.** `push_subscriptions.endpoint` não tem restrição (`20261129170000:7`); [LAB] aceitou endereço interno de metadados. A edge faz POST nele (`_shared/webPush.ts:147`). O corpo é cifrado e a resposta não volta ao aluno, o que limita o dano. No webhook o destino é do admin, mas segue redirecionamento e guarda 300 caracteres da resposta (`webhook-dispatch/index.ts:128`).
9. **Baixa — Detecção de dispositivo novo depende do invasor.** O IP e o navegador vêm do corpo enviado pelo cliente (`detect-new-device/index.ts:195`), e a chamada parte da tela; quem usa a API não gera alerta. Avatares: `avatars_read` permite a anônimo listar a pasta e obter os ids de usuário (`20261125234500:8`), e `avatar_url` aceita endereço externo, que vira rastreador de IP de quem abre o ranking.

**Checklist**

| Item | Estado | Evidência curta |
|---|---|---|
| OWASP Top 10 | parcial | A01, A04, A06 e A09 com falha; A03 e A02 bem |
| Headers | ✅ | 7 headers; CSP com `unsafe-inline` |
| CORS | parcial | `*` em 12 de 13; risco baixo por não haver cookie |
| CVEs | ❌ | 34; sem automação |
| Rotação | ❌ | chave exposta sem troca comprovada; sem rotina |
| Criptografia | ✅ | TLS/HSTS, Vault, HMAC; hash de backup sem sal |
| LGPD | ❌ | sem política, consentimento ou exclusão; exportação parcial |
| Sanitização | parcial | web sim; HTML de e-mail não |
| Upload | parcial | tamanho e tipo declarado; sem checar o conteúdo |
| Escopo de chaves | parcial | front só com anônima; service role em 8 edges |
| Webhook assinado | parcial | HMAC sim; sem data na assinatura, permite reenvio |
| CSRF | N/A | sem cookie de sessão |
| Pentest | ❌ | nenhum registro |

**Gaps para 10/10.** Trocar a `service_role` e provar; análise do período em que `mcp_exec` esteve aberto; Dependabot, varredura de segredos e proteção de push ligados; zero crítica e alta em produção; CSP sem `unsafe-inline`; política de privacidade, exclusão de conta e exportação completa; teste de invasão após as correções.

**Ações corretivas**

**[CRÍTICA] [Segurança] — Trocar a `service_role` e as chaves do período exposto**
Impacto: Alto · Esforço: M · Tipo: resposta a incidente
Arquivos: painel do projeto Supabase/Lovable, variáveis na Vercel, `docs/agentes/regras-dominio.md`
Descrição: migrar para as chaves novas (`sb_publishable`/`sb_secret`), desativar as antigas, trocar a senha do Postgres, apagar da Vercel as variáveis de banco que o build não lê e remover `mcp_exec` (`drop function public.mcp_exec(text, integer)`) se nenhum conector depender dela. Consultar os logs disponíveis de Auth e PostgREST do período e registrar a conclusão. Trocar a chave anônima exige novo deploy do site.
Critério de aceite: a chave antiga devolve 401 na API; site, 13 edges e crons funcionando; data da troca registrada.

**[ALTA] [Segurança] — Exigir login e limite diário na função paga (R1)**
Impacto: Alto · Esforço: S · Tipo: segurança
Descrição: seguir o padrão já usado em `ai-quiz-generator/index.ts:21-39`, com limite por usuário e resultado guardado.
Critério de aceite: chamada sem usuário recebe 401; acima do limite do dia, 429.

**[ALTA] [Segurança] — Ligar as proteções do GitHub e zerar vulnerabilidades de produção**
Impacto: Alto · Esforço: M · Tipo: processo
Arquivos: configurações do repositório, `.github/dependabot.yml` (novo), `package.json`
Descrição: ligar secret scanning, push protection e Dependabot; atualizar `react-router-dom` dentro da versão 6, `jspdf` para 4.2.1 com teste do certificado; mover `vitest`, `jsdom` e `@playwright/test` para `devDependencies`; `npm audit --omit=dev --audit-level=high` no `guardas.yml`.
Critério de aceite: auditoria de produção sem alta nem crítica; um PR com chave de teste é barrado.

**[ALTA] [Segurança] — Limitar o que se grava sem login (R3)**
Impacto: Médio · Esforço: M · Tipo: segurança
Descrição: esses envios passam por função com CAPTCHA, limite por IP e campos fixos; todo texto é tratado antes de entrar em e-mail.
Critério de aceite: gravação direta sem login devolve 401 ou 403; o quarto pedido em uma hora é recusado; HTML aparece como texto.

**[MÉDIA] [Segurança] — Bloqueios de IP e país: aplicar ou retirar da tela**
Impacto: Médio · Esforço: S (retirar) / L (aplicar) · Tipo: remoção de controle falso
Arquivos: `RateLimitDashboard.tsx`, `GeoBlockingManager.tsx`, `IPWhitelistManager.tsx`, `useRateLimitLogs.ts`
Descrição: retirar as telas e usar o firewall da Vercel para o site e os limites nativos do Supabase Auth; a API do Supabase não passa pela Vercel, então o bloqueio de IP ali não a alcança.
Critério de aceite: nenhum botão promete bloqueio que não ocorre; os limites reais estão documentados.

**[MÉDIA] [Segurança] — LGPD mínima**
Impacto: Médio · Esforço: L · Tipo: conformidade
Arquivos: página `/privacidade`, `export-user-data/index.ts`, nova edge de exclusão, nova migration
Descrição: publicar a política (base legal, prazo, contato); trocar o `ipify` pelo IP lido na edge (`x-forwarded-for`) e tirar o endereço da CSP; exportar as 44 tabelas por uma lista única; criar as 25 chaves estrangeiras com `ON DELETE CASCADE`, preservando certificados por anonimização se a empresa precisar da prova.
```sql
alter table public.user_notes add constraint user_notes_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;
```
Critério de aceite: excluir uma conta de teste deixa 0 linhas com aquele id fora das exceções documentadas; a exportação lista todas as tabelas.

**[MÉDIA] [Segurança] — Restringir destinos e abuso de push, alerta e webhook**
Impacto: Médio · Esforço: S · Tipo: segurança
Arquivos: nova migration; `send-security-alert/index.ts`; `webhook-dispatch/index.ts:97`
Descrição: aceitar só provedores de push conhecidos; aluno só registra alerta `low`/`medium`; webhook com `redirect: "manual"`, recusa de endereço privado e data dentro da assinatura.
```sql
alter table public.push_subscriptions add constraint push_endpoint_conhecido check (
  endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/');
```
Critério de aceite: endereço interno é recusado no INSERT; aluno enviando `critical` recebe 403; redirecionamento conta como falha.

**[BAIXA] [Segurança] — Endurecer CSP e avatares**
Impacto: Baixo · Esforço: M · Tipo: endurecimento
Arquivos: `vercel.json:8`, `index.html:51`, migration de storage
Descrição: trocar `'unsafe-inline'` de `script-src` pelo hash do único script embutido (`index.html:51`); limitar `img-src` aos hosts usados; remover a policy de listagem anônima (o bucket público já entrega a imagem por URL); aceitar em `avatar_url` só endereço do próprio bucket.
Critério de aceite: script injetado não executa; listagem anônima da pasta volta vazia; as imagens seguem abrindo.

### 17. Testes — 3,5/10

**Por que essa nota.** Há volume: 103 arquivos de teste no front e 99 casos nos guards. O problema é onde e quando: nenhum roda no CI (só os guards), as telas e regras críticas estão descobertas e parte da suíte testa expressões escritas no próprio teste. O defeito que quebra a tela de aula passou por essa suíte. Não é menor porque as regras auxiliares (níveis, flashcards, loja, ligas, capítulos) têm testes úteis e os guards pegam problemas de verdade.

**Evidências**
- ❌ O CI não chama `vitest`, e `package.json` não tem `test` (dimensão 5).
- ❌ Telas sem nenhum teste (15 de 28): `Auth`, `Dashboard`, `CourseDetail`, `LessonPlayer`, `ForgotPassword`, `ResetPassword`, `Leaderboard`, `LearningPaths`, `LearningPathDetail`, `Flashcards`, `OnboardingRuntime`, `SecurityDashboard`, `RateLimitDashboard`, `Store`, `Index`.
- ❌ 9 arquivos, 155 casos, não importam código do produto: `security.test.ts` (39 casos) confere expressões regulares declaradas nele mesmo; `auth.test.tsx` (15), `edgeCases`, `fuzzySearch`, `performanceOptimizations` no mesmo molde; `edgeFunctionSecurity`, `designSystem` e outros procuram texto no código-fonte.
- ❌ 30 arquivos substituem o cliente do banco por um que aceita tudo. Por isso passam verdes a telemetria que nunca gravou (dimensão 9) e o onboarding que o banco recusa (dimensão 6).
- ❌ 0 teste de permissão (RLS), 0 de navegador, 0 de carga, 0 de contrato. `@playwright/test` está instalado, e os segredos `E2E_EMAIL` e `E2E_PASSWORD` existem no GitHub, sem uso.
- ✅ 63 arquivos renderizam componentes ou ganchos de verdade; nenhum teste pulado (`skip`, `only`) em `src/test`.
- ✅ Guards: 99 casos em 1,3 s; com `INVENTARIO_CHECK=1`, os 99 passam em `a974e3e`.
- ✅ 2 testes Deno (assinatura de webhook e resumo semanal), fora do CI.
- Suíte `vitest`: NÃO EXECUTADA nesta auditoria (exige instalar as dependências do projeto). O registro interno fala em 541 testes verdes em 26/11.

**Achados**
1. **Alta: a suíte não protege o que dói.** Login, aula, quiz, certificado e progresso não têm teste.
2. **Alta: teste verde que esconde defeito.** O substituto do banco aprova gravações que o banco real recusa.
3. **Média: cobertura desconhecida**, sem meta nem medição.

**Checklist:** cobertura ❌ (não medida) · unidade parcial · integração ❌ · E2E ❌ · contrato ❌ · carga ❌ (N/A no uso atual) · RLS ❌ · mocks parcial (permissivos demais) · fixtures parcial · menos de 5 min ✅ (guards; vitest não medido) · determinismo NÃO VERIFICADO.

**Gaps para 10/10:** vitest obrigatório, testes de permissão e de regra num Postgres real, 6 fluxos no navegador, cobertura mínima nas regras de prova.

**Ações corretivas**

`[P0] [Testes] — Rodar a suíte existente no CI` (ação da dimensão 5)

`[P0] [Testes] — Postgres descartável para regras e permissões`
Impacto: alto · Esforço: 2 dias · Arquivos: `supabase/tests/`, `.github/workflows/guardas.yml`
O laboratório desta auditoria mostra que cabe em menos de um minuto. Primeiros casos: aluno não grava nota, prêmio pago uma vez, onboarding grava, admin vê alunos, editar quiz mantém tentativas.
```sql
begin; select plan(1);
set local role authenticated; set local request.jwt.claim.sub = '…a1';
select throws_ok($$ insert into certificates(user_id,course_id,verification_code,user_name,course_title)
  values (auth.uid(), (select id from courses limit 1), 'X', 'n', 'c') $$, '42501');
rollback;
```
Aceite: os casos falham na versão atual e passam após cada correção.

`[P1] [Testes] — Seis fluxos no navegador`
Impacto: alto · Esforço: 2 dias · Depende do ambiente de homologação
Entrar; abrir aula; concluir curso; passar no quiz e baixar certificado; verificar certificado sem login; admin edita curso. Aceite: rodam em cada PR contra homologação.

`[P1] [Testes] — Trocar os testes de fachada`
Impacto: médio · Esforço: 1 dia · Apagar os 5 arquivos que testam a si mesmos e cobrir `LessonPlayer`, `useQuizzes` e `generate-certificate`. Aceite: todo arquivo de teste importa código do produto.

### 18. Tipagem — 3,5/10

**Por que essa nota.** Há disciplina no que se vê: só 2 `any` explícitos em 433 arquivos, tipos do banco gerados e tipos de domínio derivados deles. Mas o compilador está no modo mais permissivo e, pior, ninguém o executa de verdade. Um campo que pode ser nulo passa sem aviso, e um erro de tipo não impede o merge.

**Evidências**
- ❌ `strict: false`, `strictNullChecks: false`, `noImplicitAny: false` (`tsconfig.app.json`, `tsconfig.json`).
- ❌ O CI compila 0 arquivos (`guardas.yml:65`; conferido de novo em `a974e3e`: `tsconfig.json` resolve 0 arquivos). O próprio registro do projeto cita 6 erros de tipo herdados (`pushSubscription.ts` ×4, `Auth.tsx`, `VerifyCertificate.tsx`, em `progress.txt`). O total atual não foi medido aqui.
- ❌ `types.ts` desatualizado: falta `push_subscriptions`, `push_vapid_public_key` e `get_quiz_options_publicas`; por isso o código contorna com `as never` (`useQuizzes.ts:74-76`, `AssessmentRunner.tsx:43`).
- ❌ 340 conversões `as` fora dos testes (38 `as unknown`, 11 `as never`) e 51 `!`. Gravações com `as never` desligam a conferência do que vai ao banco: `usePlaybooks.ts:77`, `useTrainingVideos.ts:69`, `useSkillAssessments.ts:123`, `useOnboardingWorkflow.ts:133-138`.
- ✅ 2 `any`: `CourseDiscussions.tsx:47` e `CourseQuizModal.tsx:36`; 1 `@ts-expect-error` no produto.
- ✅ Tipos de domínio derivados do esquema (`src/types`, commit `43f8c85`); estados fechados em `Record` e uniões (webhooks, conquistas, missões).
- ⚠️ Respostas de RPC em JSON são aceitas por conversão, sem conferir em execução (`useQuizzes.ts:97,187`).

**Achados**
1. **Alta: tipos que não protegem.** O trabalho de tipar existe, e o verificador está desligado.
2. **Média: gravações que escapam da conferência** (`as never`) quebram em silêncio quando uma coluna muda.

**Checklist:** strict ❌ · any ✅ · tipos compartilhados parcial (tela sim; servidor não) · uniões ✅ · generics ✅ · retornos parcial · nulos ❌ · execução parcial · props ✅ · tipos do banco gerados parcial (desatualizados) · `as` ❌.

**Gaps para 10/10:** typecheck real, `strict` ligado, tipos do banco gerados no CI, RPCs conferidas em execução.

**Ações corretivas**

`[P0] [Tipagem] — Ligar o verificador` (mesma ação da dimensão 5, primeira da lista)
Aceite: 0 erros em `tsc -p tsconfig.app.json`, incluindo os 6 herdados.

`[P1] [Tipagem] — Regerar os tipos do banco e tirar os contornos`
Impacto: médio · Esforço: 3 h · Arquivos: `src/integrations/supabase/types.ts`, 11 `as never`
`supabase gen types typescript --project-id ywsblgsikhiscvpmopkp > src/integrations/supabase/types.ts` (precisa de acesso ao projeto; o Lovable regrava esse arquivo). Aceite: 0 `as never` em `.insert`, `.update` e `.rpc`.

`[P1] [Tipagem] — strictNullChecks por etapas`
Impacto: alto · Esforço: 3 a 5 dias · `tsconfig.strict.json` com `lib/` e `hooks/` primeiro, lista que só cresce, conferido no CI. Aceite: `strict: true` no projeto inteiro ao fim.

`[P2] [Tipagem] — Conferir RPCs em execução`
Impacto: médio · Esforço: 1 dia · Esquema Zod para as 15 RPCs mais usadas. Aceite: mudança de formato no banco gera erro claro.

### 19. Validação — 4,0/10

**Por que essa nota.** Nos formulários principais a validação é boa: Zod com mensagens em português em login, cadastro, redefinição de senha, curso, aula, quiz e playbooks, e a importação de cursos por CSV tem prévia e erro por linha. O problema é que quase tudo para na tela: o banco e as funções do servidor aceitam o que vier. Não há esquema compartilhado entre tela e servidor. Não é menor porque as tabelas mais novas (feedback, mentoria, loja, webhooks) já nasceram com limites no banco.

**Evidências**
- ✅ Zod em 8 arquivos: `Auth.tsx`, `ResetPassword.tsx`, `ForgotPassword.tsx`, `CourseForm.tsx`, `LessonForm.tsx`, `lib/schemas.ts`, `lib/salesEnablementSchemas.ts`, `lib/platformSettings.ts`.
- ✅ CSV: `parseCourseCsv` com prévia, slugs existentes conferidos e relatório por linha (`CourseCsvImport.tsx:48-108`).
- ✅ Banco com limites em `feedback` (5), `mentorship_requests` (5), capítulos e transcrição de aula, vídeo só `https`.
- ❌ Nenhuma das 13 funções de servidor usa esquema (`grep zod supabase/functions` = 0). As de exportação, limpeza e sitemap não recebem dados; nas demais, a conferência é manual e parcial.
- ❌ `user_notes`, `course_discussions` e `discussion_replies` sem nenhum `CHECK`: texto de qualquer tamanho.
- ❌ Notas, XP e sequências sem faixa (dimensão 6). Relações incoerentes aceitas: aula de um curso gravada como sendo de outro.
- ❌ Avatar: confere só o tipo declarado e 1 MB (`useAvatarUpload.ts:22-30`); a extensão vem do nome do arquivo; o avatar antigo é apagado antes de o novo subir (`:41-50`), então falha no envio deixa o usuário sem foto.
- ❌ Texto livre chega sem tratamento a um e-mail do servidor (R3, dimensão 16).
- ⚠️ Regra de senha escrita duas vezes, com conjuntos diferentes de caractere especial (`Auth.tsx:24`, `ResetPassword.tsx:14-18`): uma senha aceita na redefinição pode ser recusada no cadastro.

**Achados**
1. **Alta: a tela é a única barreira para os dados de prova.** Quem usa a API grava nota, progresso e datas fora de qualquer regra.
2. **Média: textos sem limite** em notas e discussões permitem encher o banco.
3. **Média: funções do servidor confiam no corpo recebido**; erro de formato vira falha genérica.
4. **Baixa: duas regras de senha.**

**Checklist:** front ✅ (principais formulários) · back ❌ · esquema compartilhado ❌ · mensagens ✅ (PT-BR, por campo) · upload com bytes mágicos ❌ · CPF/CNPJ N/A · limites parcial (15 `maxLength`; banco em poucas tabelas) · HTML parcial · faixas parcial · relações e transições ❌ · regras próprias parcial (capítulos, conquistas, domínio de e-mail no banco).

**Gaps para 10/10:** esquema único usado pela tela e pela função, limites e coerência no banco, upload conferido no servidor.

**Ações corretivas**

`[P1] [Validação] — Coerência no banco`
Impacto: alto · Esforço: 3 h · Tipo: migration
```sql
alter table public.lessons add constraint lessons_id_curso unique (id, course_id);
alter table public.user_lesson_progress add constraint aula_do_curso
  foreign key (lesson_id, course_id) references public.lessons(id, course_id) on delete cascade;
alter table public.user_lesson_progress add constraint conclusao_nao_futura check (completed_at <= now() + interval '5 minutes') not valid;
alter table public.user_notes add constraint nota_tamanho check (char_length(content) between 1 and 10000);
alter table public.course_discussions add constraint discussao_tamanho check (char_length(content) between 1 and 10000);
```
(A data futura fica melhor num gatilho, porque `now()` em `CHECK` só vale na gravação.) Aceite: os casos inválidos da dimensão 6 são recusados.

`[P1] [Validação] — Esquema nas funções do servidor`
Impacto: médio · Esforço: 4 h · Arquivos: `supabase/functions/_shared/schemas.ts` e 8 funções
```ts
const Corpo = z.object({ courseId: z.string().uuid() }).strict();
const r = Corpo.safeParse(await req.json().catch(() => null));
if (!r.success) return json({ error: "Dados inválidos", campos: r.error.flatten().fieldErrors }, 400);
```
Aceite: corpo vazio, tipo errado e campo extra devolvem 400 com o campo; nunca 500.

`[P2] [Validação] — Avatar seguro`
Impacto: baixo · Esforço: 2 h · Conferir os primeiros bytes (PNG, JPEG, WebP), fixar a extensão, enviar o novo antes de apagar o antigo. Aceite: HTML renomeado para `.png` é recusado; falha no envio mantém a foto anterior.

`[P2] [Validação] — Uma regra de senha`
Impacto: baixo · Esforço: 30 min · `passwordSchema` em `src/lib/schemas.ts`, usado nas duas telas. Aceite: a mesma senha tem o mesmo resultado nas duas.

### 20. Operações — 3,5/10

**Por que essa nota.** O fluxo de mudança está bem descrito e é seguido: branch própria, PR com causa e evidência, um assunto por vez, registro do que foi feito. O que falta é o filtro: quem escreve aprova e mescla, ninguém revisa, e o que o CI confere não cobre o risco. Também não há rotina de dependências, revisão de segurança, notas de versão nem canal de suporte.

**Evidências**
- ✅ `AGENTS.md` com convenção de branch, commit e PR; 151 commits desde 20/11, quase todos por PR com título claro; nenhuma PR pendente em 31/12.
- ✅ `progress.txt` e os planos registram decisões e o que não foi verificado; branches antigas arquivadas em tags `arquivo/`.
- ❌ Merge sem revisão: a PR #151 (que quebra a aula) e a #147 (migration que o próprio registro mandava deixar aberta para o dono) entraram em 30/12.
- ❌ O registro da #151 afirma "zero erro novo" com base em `tsc`, que não confere regra de ganchos. A tela não foi aberta.
- ❌ Dependências: último ajuste em 01/12; 34 vulnerabilidades conhecidas, Dependabot desligado.
- ❌ Sem versão (`0.0.0`), sem changelog para o usuário, sem rotina de revisão de segurança, sem SLA nem contato de suporte na tela além do botão de feedback.
- ⚠️ 635 dos 848 commits são do robô do Lovable direto na `main`, que pode voltar a escrever sem PR (`AGENTS.md:69`).

**Achados**
1. **Alta: não existe segunda conferência.** Agentes escrevem, conferem e mesclam o próprio trabalho; a única rede (CI) está oca.
2. **Média: correção urgente não tem caminho definido** (quem decide, o que pular, como avisar).
3. **Média: atualização de biblioteca depende de alguém lembrar.**

**Checklist:** git flow ✅ · review ❌ · deploy parcial · hotfix ❌ · incidentes ❌ · backlog ✅ (planos, ainda que longos) · dependências ❌ · revisão de segurança ❌ · troubleshooting parcial (guias dos agentes) · release notes ❌.

**Gaps para 10/10:** CI que reprova de verdade, segunda leitura automática nas PRs de código, rotina mensal de dependências e segurança, notas de versão.

**Ações corretivas**

`[P0] [Operações] — Prova de tela em PR que muda tela`
Impacto: alto · Esforço: 2 h · Arquivos: `AGENTS.md`, modelo de PR
Regra: PR que altera `src/pages` ou `src/components` só mescla com `eslint`, `vitest` do arquivo e abertura da rota no preview. Aceite: PR sem as três evidências fica aberta.

`[P1] [Operações] — Rotina mensal`
Impacto: médio · Esforço: 2 h por mês · Dependências, alertas de segurança, revisão de acessos, teste de restauração. Aceite: registro mensal em `docs/operacao/`.

`[P1] [Operações] — Caminho de correção urgente`
Impacto: médio · Esforço: 1 h · Voltar a versão primeiro, corrigir depois, avisar o dono, registrar em até 24 h. Aceite: página em `docs/runbooks/hotfix.md`.

`[P2] [Operações] — Notas de versão`
Impacto: baixo · Esforço: 2 h · `CHANGELOG.md` gerado dos títulos de PR, com linguagem de usuário. Aceite: cada deploy tem uma entrada.

## Fase 2. Scorecard

| # | Dimensão | Peso | Nota | Gap principal |
|---|---|---|---|---|
| 1 | Arquitetura | ×2 | **5,5** | Consultas e regra de progresso dentro das telas |
| 2 | Autenticação | ×3 | **4,0** | Recuperação de senha e 2FA não funcionam como prometem |
| 3 | Autorização | ×3 | **3,5** | Certificado, nota e XP forjáveis por quem tem conta |
| 4 | Banco de Dados | ×2 | **4,5** | Repositório não recria o banco |
| 5 | CI/CD | ×1 | **3,0** | Typecheck confere 0 arquivos; testes fora do CI |
| 6 | Data Integrity | ×3 | **3,0** | Editar quiz apaga notas; prêmio pago em dobro |
| 7 | Documentação | ×1 | **5,0** | README e guias com afirmações falsas |
| 8 | Infraestrutura / DevOps | ×1 | **3,5** | Sem prova de backup; um só ambiente |
| 9 | Logging / Monitoring | ×1 | **2,0** | Telemetria nunca gravou; funções sem log |
| 10 | Observabilidade | ×1 | **1,5** | Rotinas quebradas aparecem como saudáveis |
| 11 | Lógica de Negócio | ×1 | **3,5** | Progresso errado; admin não vê os alunos |
| 12 | Manutenibilidade | ×1 | **5,5** | Telas grandes e 5,5 mil linhas sem uso |
| 13 | Operacionalidade | ×1 | **3,0** | Site parado, sem aviso nem roteiro de volta |
| 14 | Performance | ×1 | **4,5** | LCP 3,9 s e primeira carga acima de 250 KB |
| 15 | Qualidade de Código | ×1 | **3,5** | Tela de aula quebrada na main; ESLint não roda |
| 16 | Segurança | ×3 | **4,0** | Chave mestra sem troca comprovada |
| 17 | Testes | ×2 | **3,5** | Nada crítico testado; suíte fora do CI |
| 18 | Tipagem | ×2 | **3,5** | Modo permissivo e verificador desligado |
| 19 | Validação | ×2 | **4,0** | Banco e funções aceitam qualquer valor |
| 20 | Operações | ×1 | **3,5** | Merge sem segunda conferência |
| | **Média ponderada** | 33 | **3,8** | |

Pesos do prompt: ×3 para Segurança, Autenticação, Autorização e Data Integrity; ×2 para Banco, Tipagem, Validação, Testes e Arquitetura; ×1 para as demais.

## Fase 3. Plano de ação

### Top 10 ações por retorno

| # | Ação | Por que agora | Esforço | Dimensão |
|---|---|---|---|---|
| 1 | Consertar a tela de aula antes de religar o site | Publicar a `main` de hoje derruba toda aula | 30 min | 15 |
| 2 | CI de verdade: tipos, ESLint, testes, merge bloqueado | Teria barrado o item 1; hoje confere 0 arquivos | 1 dia | 5 |
| 3 | Fechar as três falhas sem login (R1 a R3) | Alcançáveis hoje por qualquer pessoa | 1 dia | 2, 16 |
| 4 | Certificado, nota e XP só pelo servidor | O produto é a prova de treinamento | 3 dias | 3 |
| 5 | Progresso certo e visão do admin sobre os alunos | Sem isso a empresa treina no escuro | 1 dia | 11 |
| 6 | Trocar a chave mestra e registrar a troca | Esteve exposta; quem a tiver lê e apaga tudo | meio dia | 16 |
| 7 | Backup diário cifrado com restauração provada | Não há prova de volta em caso de perda | 1 dia | 8 |
| 8 | Quiz editável sem apagar notas; onboarding gravando | Um clique do admin apaga histórico; um recurso inteiro não grava | 1 dia | 6 |
| 9 | Recuperação de senha que entrega o e-mail | Hoje diz que enviou e não envia | 3 h | 2 |
| 10 | Registrar e avisar erros (tela, funções, rotinas, site fora) | O site parou em 27/12 e nenhum aviso existe | 1 dia | 9, 10, 13 |

### Roadmap

**Onda 1: ganhos rápidos (1 a 3 dias)**
1. Correção de `LessonPlayer.tsx:257` com teste; ESLint e typecheck reais no CI.
2. Política de merge: PR e checks obrigatórios; Dependabot, varredura de segredos e proteção de push ligados.
3. R1 a R3; conta dos 90% em `generate-certificate/index.ts:91`; gatilho do onboarding; policies de leitura do admin.
4. Troca da chave mestra e das chaves do período exposto.
5. Religar o site na ordem da dimensão 13 e conferir as telas principais.

**Onda 2: primeiro ciclo (1 a 2 semanas)**
1. Certificado, tentativa, XP e progresso gravados só pelo banco; permissões de escrita direta retiradas.
2. `salvar_quiz` em transação; curso arquivado; limites e travas nos prêmios.
3. Backup diário e uma restauração de prova; homologação separada.
4. Migrations que rodam do zero e testes de permissão no CI.
5. Senha, códigos de backup do 2FA, 2FA obrigatório para admin; telas de segurança de fachada retiradas.
6. Telemetria gravando, registro de erro nas funções, resposta das rotinas conferida, aviso de site fora.

**Onda 3: segundo ciclo (2 a 4 semanas)**
1. `strict` por etapas, tipos do banco regerados, um só modelo de busca de dados.
2. Seis fluxos no navegador contra homologação; runbooks ensaiados.
3. LGPD: política, consentimento, exportação e exclusão completas; 26 chaves estrangeiras.
4. Primeira carga até 220 KB, totais do admin no banco, medição de velocidade em campo.
5. README, guias e ADRs corrigidos com guard de números e rotas.

**Backlog:** passkeys de verdade, permissões finas por papel, tempo realmente assistido, chaves de recurso, notas de versão, índices duplicados, cache do service worker, código morto.

## Não auditável, e o que foi tentado

| Item | Tentativa | O que falta |
|---|---|---|
| Banco vivo (dados, permissões, migrations de 27/12) | Os conectores Supabase disponíveis não alcançam `ywsblgsikhiscvpmopkp`; usado o retrato de 28/11 e o laboratório | Conector do projeto ou token de leitura |
| Funções publicadas hoje, segredos cadastrados, regras de login, backup e plano no Lovable Cloud | Mesmo bloqueio | Acesso ao painel |
| Site no ar e velocidade real | Projeto pausado na Vercel; a página não respondeu em 31/12 | Religar o projeto |
| Suíte `vitest`, total de erros de tipo e ESLint | Exigem instalar as dependências do projeto, o que não estava autorizado | Autorização ou CI corrigido |
| Entrega de e-mail (Resend) | A presença da chave só aparece no painel do Lovable | Acesso aos segredos das funções |

## Decisões do dono

1. Religar o site na Vercel, depois da correção da tela de aula (custo).
2. Janela para trocar a chave mestra do banco.
3. Manter o repositório público ou torná-lo privado.
4. Autorizar as mudanças de banco das ações 3, 4, 5 e 8.
5. Custo de backup e de ambiente de homologação.
6. 2FA obrigatório para admin; domínio e chave do Resend.
7. Quanto do vídeo o aluno precisa assistir para concluir; o que fazer com quem sai da empresa.
8. Recursos prontos e desligados (metas semanais, lembretes, estatísticas): ligar ou apagar.

## Fase 4. Nota final

**3,76 / 10** (124,0 pontos em 33 de peso; exibida como 3,8).

O Multiplixe V2 está na fase de protótipo avançado: amplo em telas, bem organizado em pastas, com inventário automático e decisões de segurança registradas, e ainda sem as travas que um sistema de comprovação precisa. Os pontos fracos se concentram em três raízes: o navegador do aluno é quem declara o resultado, o CI aprova sem conferir e ninguém é avisado quando algo falha. São raízes tratáveis: as Ondas 1 e 2 cabem em cerca de três semanas e, pela minha estimativa, levam a nota para perto de 7. Com uso real quase nulo, este é o melhor momento para corrigir, antes de abrir para a equipe.
