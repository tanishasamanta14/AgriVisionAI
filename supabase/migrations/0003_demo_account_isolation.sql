-- AgriVision AI – Demo Account & Sample Record Isolation
-- Separates demo account records (is_demo = true) from standard user records (is_demo = false)
-- at the Row Level Security (RLS) layer. Does NOT seed any data automatically.

-- 1. Profile flags for account_type and is_demo
alter table public.profiles
  add column if not exists account_type text not null default 'standard'
    check (account_type in ('standard', 'demo')),
  add column if not exists is_demo boolean not null default false;

create index if not exists idx_profiles_account_type on public.profiles (account_type, is_demo);

-- Prevent users from self-modifying role, account_type, or is_demo
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and role = 'user'
    and account_type = 'standard'
    and is_demo = false
  );

drop policy if exists "Users can update own profile without escalating role" on public.profiles;
create policy "Users can update own profile without escalating role"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
    and account_type = (select p.account_type from public.profiles p where p.id = (select auth.uid()))
    and is_demo = (select p.is_demo from public.profiles p where p.id = (select auth.uid()))
  );

-- Update signup trigger so normal signups are always standard non-demo accounts
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  app_acct_type text;
  demo_flag boolean;
begin
  app_acct_type := case
    when (new.raw_app_meta_data ->> 'account_type') = 'demo' then 'demo'
    else 'standard'
  end;
  demo_flag := (app_acct_type = 'demo');

  insert into public.profiles (id, email, full_name, role, account_type, is_demo)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user',
    app_acct_type,
    demo_flag
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Helper function in private schema checking caller's demo flag (initPlan-friendly)
create or replace function private.is_demo_account()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_demo from public.profiles p where p.id = (select auth.uid())),
    false
  );
$$;

-- 2. Add is_demo flag + strict RLS isolation to all user-owned tables

-- plants
alter table public.plants
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_plants_user_demo on public.plants (user_id, is_demo);

drop policy if exists "Users can view own plants" on public.plants;
create policy "Users can view own plants"
  on public.plants for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own plants" on public.plants;
create policy "Users can insert own plants"
  on public.plants for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can update own plants" on public.plants;
create policy "Users can update own plants"
  on public.plants for update to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()))
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can delete own plants" on public.plants;
create policy "Users can delete own plants"
  on public.plants for delete to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

-- plant_scans
alter table public.plant_scans
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_plant_scans_user_demo on public.plant_scans (user_id, is_demo, scanned_at desc);

drop policy if exists "Users can view own scans" on public.plant_scans;
create policy "Users can view own scans"
  on public.plant_scans for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own scans" on public.plant_scans;
create policy "Users can insert own scans"
  on public.plant_scans for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can update own scans" on public.plant_scans;
create policy "Users can update own scans"
  on public.plant_scans for update to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()))
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can delete own scans" on public.plant_scans;
create policy "Users can delete own scans"
  on public.plant_scans for delete to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

-- scan_images
alter table public.scan_images
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_scan_images_user_demo on public.scan_images (user_id, is_demo);

drop policy if exists "Users can view own scan images" on public.scan_images;
create policy "Users can view own scan images"
  on public.scan_images for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own scan images" on public.scan_images;
create policy "Users can insert own scan images"
  on public.scan_images for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can delete own scan images" on public.scan_images;
create policy "Users can delete own scan images"
  on public.scan_images for delete to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

-- disease_records
alter table public.disease_records
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_disease_records_user_demo on public.disease_records (user_id, is_demo, detected_at desc);

drop policy if exists "Users can view own disease records" on public.disease_records;
create policy "Users can view own disease records"
  on public.disease_records for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own disease records" on public.disease_records;
create policy "Users can insert own disease records"
  on public.disease_records for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can delete own disease records" on public.disease_records;
create policy "Users can delete own disease records"
  on public.disease_records for delete to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

-- recommendations
alter table public.recommendations
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_recommendations_user_demo on public.recommendations (user_id, is_demo, created_at desc);

drop policy if exists "Users can view own recommendations" on public.recommendations;
create policy "Users can view own recommendations"
  on public.recommendations for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own recommendations" on public.recommendations;
create policy "Users can insert own recommendations"
  on public.recommendations for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can update own recommendations" on public.recommendations;
create policy "Users can update own recommendations"
  on public.recommendations for update to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()))
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

-- notifications
alter table public.notifications
  add column if not exists is_demo boolean not null default false;
create index if not exists idx_notifications_user_demo on public.notifications (user_id, is_demo, is_read, created_at desc);

drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can insert own notifications" on public.notifications;
create policy "Users can insert own notifications"
  on public.notifications for insert to authenticated
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can update own notifications" on public.notifications;
create policy "Users can update own notifications"
  on public.notifications for update to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()))
  with check ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));

drop policy if exists "Users can delete own notifications" on public.notifications;
create policy "Users can delete own notifications"
  on public.notifications for delete to authenticated
  using ((select auth.uid()) = user_id and is_demo = (select private.is_demo_account()));
