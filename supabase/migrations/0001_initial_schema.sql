-- AgriVision AI – Initial PostgreSQL Schema & Row Level Security (RLS)
-- Apply via Supabase SQL Editor or `supabase db push`

create extension if not exists pgcrypto;

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  location text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'user');

create policy "Users can update own profile without escalating role"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

-- 2. Plants
create table if not exists public.plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  crop_type text not null,
  botanical_name text not null default '',
  plot_location text not null default '',
  health_status text not null default 'unscanned'
    check (health_status in ('unscanned', 'healthy', 'moderate_risk', 'high_risk')),
  last_scanned_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_plants_user_id on public.plants (user_id);
create index if not exists idx_plants_user_status on public.plants (user_id, health_status);

alter table public.plants enable row level security;

create policy "Users can view own plants"
  on public.plants for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own plants"
  on public.plants for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own plants"
  on public.plants for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own plants"
  on public.plants for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Plant Scans
create table if not exists public.plant_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plant_id uuid references public.plants (id) on delete set null,
  crop_identified text,
  is_healthy boolean,
  overall_severity text not null default 'pending'
    check (overall_severity in ('pending', 'healthy', 'low', 'moderate', 'high')),
  model_status text not null default 'awaiting_model'
    check (model_status in ('awaiting_model', 'completed', 'failed')),
  ai_confidence numeric(5, 4)
    check (ai_confidence is null or (ai_confidence >= 0 and ai_confidence <= 1)),
  notes text not null default '',
  scanned_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_plant_scans_user_scanned_at
  on public.plant_scans (user_id, scanned_at desc);
create index if not exists idx_plant_scans_plant_id
  on public.plant_scans (plant_id);

alter table public.plant_scans enable row level security;

create policy "Users can view own scans"
  on public.plant_scans for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own scans"
  on public.plant_scans for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own scans"
  on public.plant_scans for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own scans"
  on public.plant_scans for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Scan Images
create table if not exists public.scan_images (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.plant_scans (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  storage_bucket text not null default 'plant-scans',
  storage_path text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_scan_images_scan_id on public.scan_images (scan_id);
create index if not exists idx_scan_images_user_id on public.scan_images (user_id);

alter table public.scan_images enable row level security;

create policy "Users can view own scan images"
  on public.scan_images for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own scan images"
  on public.scan_images for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own scan images"
  on public.scan_images for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Disease Records
create table if not exists public.disease_records (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.plant_scans (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  disease_name text not null,
  severity text not null check (severity in ('low', 'moderate', 'high')),
  confidence numeric(5, 4)
    check (confidence is null or (confidence >= 0 and confidence <= 1)),
  affected_area_pct numeric(5, 2)
    check (affected_area_pct is null or (affected_area_pct >= 0 and affected_area_pct <= 100)),
  detected_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_disease_records_user_detected
  on public.disease_records (user_id, detected_at desc);
create index if not exists idx_disease_records_scan_id
  on public.disease_records (scan_id);

alter table public.disease_records enable row level security;

create policy "Users can view own disease records"
  on public.disease_records for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own disease records"
  on public.disease_records for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own disease records"
  on public.disease_records for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Recommendations
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references public.plant_scans (id) on delete cascade,
  disease_record_id uuid references public.disease_records (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null
    check (category in ('preventive_care', 'treatment', 'irrigation', 'monitoring', 'weather_advisory')),
  title text not null,
  description text not null,
  source text not null default 'knowledge_base',
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_recommendations_user_created
  on public.recommendations (user_id, created_at desc);
create index if not exists idx_recommendations_scan_id
  on public.recommendations (scan_id);

alter table public.recommendations enable row level security;

create policy "Users can view own recommendations"
  on public.recommendations for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own recommendations"
  on public.recommendations for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own recommendations"
  on public.recommendations for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 7. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  scan_id uuid references public.plant_scans (id) on delete set null,
  title text not null,
  message text not null,
  severity text not null default 'info' check (severity in ('info', 'warning', 'high')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_read_created
  on public.notifications (user_id, is_read, created_at desc);

alter table public.notifications enable row level security;

create policy "Users can view own notifications"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own notifications"
  on public.notifications for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own notifications"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own notifications"
  on public.notifications for delete
  to authenticated
  using ((select auth.uid()) = user_id);
