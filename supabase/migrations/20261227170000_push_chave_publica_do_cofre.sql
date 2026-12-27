-- A chave pública das notificações passa a ser lida do cofre (vapid_public_key), junto da privada,
-- em vez de ficar fixa no texto da função. Assim o par é trocado só no cofre, sem migration.
-- Sem a chave no cofre a função devolve null, e o site apenas não oferece a inscrição.
create or replace function public.push_vapid_public_key()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'vapid_public_key';
$$;

revoke all on function public.push_vapid_public_key() from public, anon;
grant execute on function public.push_vapid_public_key() to authenticated, service_role;

comment on function public.push_vapid_public_key() is
  'Chave publica VAPID (base64url), lida do cofre: vapid_public_key. O par privado fica em vapid_private_key.';
