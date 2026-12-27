-- send-push e webhook-dispatch eram chamadas a cada minuto mesmo sem nada para entregar
-- (2.880 chamadas por dia). O agendamento continua de minuto em minuto, mas só chama a função
-- quando há o que entregar. As condições repetem as da própria função:
--   send-push: aviso das últimas 6 horas, ainda não enviado, de quem tem aparelho inscrito;
--   webhook-dispatch: entrega pendente já na hora de tentar, ou vencida (7 dias) para encerrar.
do $$
declare
  v_job bigint;
begin
  select jobid into v_job from cron.job where jobname = 'send-push';
  if v_job is not null then
    perform cron.alter_job(v_job, command := $cmd$
  select net.http_post(
    url := 'https://ywsblgsikhiscvpmopkp.supabase.co/functions/v1/send-push',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  )
  where exists (
    select 1
      from public.notifications n
      join public.push_subscriptions s on s.user_id = n.user_id
     where n.pushed_at is null
       and n.created_at >= now() - interval '6 hours'
  );
  $cmd$);
  end if;

  select jobid into v_job from cron.job where jobname = 'webhook-dispatch';
  if v_job is not null then
    perform cron.alter_job(v_job, command := $cmd$
  select net.http_post(
    url := 'https://ywsblgsikhiscvpmopkp.supabase.co/functions/v1/webhook-dispatch',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 5000
  )
  where exists (
    select 1
      from public.webhook_deliveries d
     where d.status = 'pendente'
       and (d.proxima_tentativa <= now() or d.created_at < now() - interval '7 days')
  );
  $cmd$);
  end if;
end $$;
