-- Suporte a tenant por orgId (Clerk Organizations) no RLS.
-- No JWT template "supabase" do Clerk, inclua o claim org_id quando houver organização ativa.

create or replace function public.current_workspace_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.workspaces
  where clerk_user_id = coalesce(
    nullif(trim(auth.jwt() ->> 'org_id'), ''),
    auth.jwt() ->> 'sub'
  )
  limit 1;
$$;
