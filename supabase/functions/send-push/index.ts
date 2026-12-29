// Entrega as notificacoes em public.notifications por Web Push, para o aluno receber
// com o app fechado. Chamada pelo cron (segredo do Vault).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { exigirSegredoDoCron } from "../_shared/cronAuth.ts";
import { enviarPush } from "../_shared/webPush.ts";

const LOTE = 50;
// Limita o tamanho do filtro por usuário em cada consulta.
const USUARIOS_POR_CONSULTA = 100;

interface Aparelho {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface Aviso {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  action_url: string | null;
  created_at: string;
}

const resposta = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });

  const recusa = exigirSegredoDoCron(req);
  if (recusa) return recusa;

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // A chave privada VAPID fica no Vault; só a edge (service_role) consegue ler.
  const { data: chavePrivada, error: erroSegredo } = await admin.rpc("push_chave_privada");
  // Falha ao ler não é chave ausente: devolver o erro do banco, senão a causa fica escondida.
  if (erroSegredo) return resposta(500, { error: `push_chave_privada: ${erroSegredo.message}` });
  if (!chavePrivada) return resposta(500, { error: "vapid_private_key not configured" });

  const { data: chavePublica, error: erroPublica } = await admin.rpc("push_vapid_public_key");
  if (erroPublica) return resposta(500, { error: `push_vapid_public_key: ${erroPublica.message}` });
  if (!chavePublica) return resposta(500, { error: "vapid_public_key not configured" });

  const assunto = Deno.env.get("PUSH_VAPID_SUBJECT") ?? "mailto:contato@promobrindes.com.br";
  const vapid = { assunto, privada: chavePrivada as string, publica: chavePublica as string };

  // Só entra na fila aviso de quem tem aparelho inscrito. Os de quem não tem nunca saem da fila e,
  // sem este filtro, ocupavam as vagas do lote e seguravam os demais.
  const { data: aparelhos, error: erroAparelhos } = await admin
    .from("push_subscriptions")
    .select("id, user_id, endpoint, p256dh, auth");
  if (erroAparelhos) return resposta(500, { error: `push_subscriptions: ${erroAparelhos.message}` });

  const porUsuario = new Map<string, Aparelho[]>();
  for (const aparelho of (aparelhos ?? []) as Aparelho[]) {
    porUsuario.set(aparelho.user_id, [...(porUsuario.get(aparelho.user_id) ?? []), aparelho]);
  }

  const usuarios = [...porUsuario.keys()];
  const desde = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
  const encontrados: Aviso[] = [];
  for (let i = 0; i < usuarios.length; i += USUARIOS_POR_CONSULTA) {
    const { data, error } = await admin
      .from("notifications")
      .select("id, user_id, title, message, action_url, created_at")
      .in("user_id", usuarios.slice(i, i + USUARIOS_POR_CONSULTA))
      .is("pushed_at", null)
      .gte("created_at", desde)
      .order("created_at")
      .limit(LOTE);
    if (error) return resposta(500, { error: error.message });
    encontrados.push(...((data ?? []) as Aviso[]));
  }
  const pendentes = encontrados
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(0, LOTE);

  let enviadas = 0;
  let removidas = 0;

  for (const aviso of pendentes) {
    // status 0 = falhou antes de sair daqui. O aviso só conta como enviado se algum aparelho foi
    // chamado; senão fica na fila. Quem já recebeu não recebe de novo.
    let saiu = false;

    for (const inscricao of porUsuario.get(aviso.user_id) ?? []) {
      const resultado = await enviarPush(
        { endpoint: inscricao.endpoint, p256dh: inscricao.p256dh, auth: inscricao.auth },
        { title: aviso.title, body: aviso.message ?? "", url: aviso.action_url ?? "/dashboard" },
        vapid,
      );
      if (resultado.status !== 0) saiu = true;

      if (resultado.ok) {
        enviadas += 1;
        await admin
          .from("push_subscriptions")
          .update({ last_success_at: new Date().toISOString(), failure_count: 0 })
          .eq("id", inscricao.id);
      } else if (resultado.status === 404 || resultado.status === 410) {
        // Inscricao morta (app desinstalado / permissao revogada): sai da tabela.
        removidas += 1;
        await admin.from("push_subscriptions").delete().eq("id", inscricao.id);
        porUsuario.set(aviso.user_id, (porUsuario.get(aviso.user_id) ?? []).filter((a) => a.id !== inscricao.id));
      } else {
        console.error("push recusado", resultado.status);
        await admin.rpc("registrar_falha_push", { p_subscription_id: inscricao.id });
      }
    }

    if (saiu) {
      await admin.from("notifications").update({ pushed_at: new Date().toISOString() }).eq("id", aviso.id);
    }
  }

  return resposta(200, { processadas: pendentes.length, enviadas, removidas });
});