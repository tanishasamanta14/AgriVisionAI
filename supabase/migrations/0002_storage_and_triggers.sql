-- AgriVision AI – Triggers, Updated Timestamps, & Storage Bucket RLS
-- Apply after 0001_initial_schema.sql

create schema if not exists private;

-- Updated_at trigger helper
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists trg_plants_updated_at on public.plants;
create trigger trg_plants_updated_at
  before update on public.plants
  for each row execute function private.set_updated_at();

-- Automatically provision a profile row on auth.users signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Private storage bucket for plant scan uploads
insert into storage.buckets (id, name, public)
values ('plant-scans', 'plant-scans', false)
on conflict (id) do nothing;

-- Storage RLS: users may manage only objects under their own <user_id>/ prefix
create policy "Users can upload own plant scan images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'plant-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can read own plant scan images"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'plant-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can update own plant scan images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'plant-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'plant-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete own plant scan images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'plant-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
