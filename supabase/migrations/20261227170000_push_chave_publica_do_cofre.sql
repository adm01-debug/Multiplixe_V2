-- A chave pública das notificações passa a ser lida do cofre (vapid_public_key), junto da privada,
-- em vez de ficar fixa no texto da função. Assim o par é trocado só no cofre, sem migration.
-- A chave que já estava no texto da função é gravada no cofre nesta mesma migration: sem ela,
-- a função devolveria null e o site pararia de oferecer a inscrição de push.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'vapid_public_key') then
    perform vault.create_secret(
      'BFxrIQJ28-2QPIqNPNINFFTx5ZdsW2g7_MFKatpC2pwH4aKfWhVC5ivKXjlMLubhTPlD7fN2vSr-8g98tU2HfOs',
      'vapid_public_key',
      'Chave publica VAPID (base64url) do par guardado no Vault como vapid_private_key.'
    );
  end if;
end $$;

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
