-- AgriVision AI – Fix infinite recursion (42P17) in public.profiles UPDATE RLS policy
-- Replaces self-referencing subqueries inside the profiles WITH CHECK clause with a
-- SECURITY DEFINER helper in the private schema so users can update full_name, location,
-- and avatar_url while remaining strictly unable to modify role, account_type, or is_demo.

create or replace function private.profile_immutable_fields_match(
  p_id uuid,
  p_role text,
  p_account_type text,
  p_is_demo boolean
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = p_id
      and p.role = p_role
      and p.account_type = p_account_type
      and p.is_demo = p_is_demo
  );
$$;

grant usage on schema private to authenticated;
grant execute on function private.profile_immutable_fields_match(uuid, text, text, boolean) to authenticated;

drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can update own profile without escalating role" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and private.profile_immutable_fields_match(id, role, account_type, is_demo)
  );
