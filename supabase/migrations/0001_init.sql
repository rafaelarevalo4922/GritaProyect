-- Grieta initial schema: enums, tables, RLS, security-definer RPCs, storage.
-- Apply on a fresh Supabase project (SQL editor or `supabase db push`).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.level as enum ('green', 'yellow', 'red');

create type public.typology as enum (
  'adobe',
  'unreinforced_masonry',
  'confined_masonry',
  'rc_frame_infill',
  'light_frame',
  'unknown'
);

create type public.element as enum (
  'load_bearing_wall',
  'partition_wall',
  'column',
  'beam',
  'slab_ceiling',
  'foundation_base',
  'plaster_only',
  'unknown'
);

create type public.pattern as enum (
  'diagonal',
  'x_shape',
  'horizontal',
  'vertical',
  'stair_step',
  'map_pattern',
  'unknown'
);

create type public.width_band as enum (
  'hairline',
  'fine',
  'wide',
  'very_wide',
  'unknown'
);

create type public.soil as enum (
  'firm_flat',
  'slope',
  'fill',
  'riverbank',
  'unknown'
);

create type public.assessment_status as enum ('draft', 'completed');

create type public.urgency as enum ('now', 'month', 'plan');

create type public.photo_kind as enum ('close', 'context');

create type public.lead_status as enum ('new', 'contacted', 'closed');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.homes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  country_code text not null,
  city text not null,
  lat_r numeric(6, 3) not null,
  lng_r numeric(6, 3) not null,
  grid_cell_id text not null,
  created_at timestamptz not null default now()
);

create index homes_owner_id_idx on public.homes (owner_id);
create index homes_grid_cell_id_idx on public.homes (grid_cell_id);
create index homes_city_idx on public.homes (city);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  status public.assessment_status not null default 'draft',
  current_step text,
  hazard_level smallint check (hazard_level is null or (hazard_level between 1 and 5)),
  hazard_source text,
  soil public.soil,
  typology public.typology,
  floors smallint check (floors is null or floors >= 1),
  age_band text,
  answers jsonb not null default '{}'::jsonb,
  level public.level,
  risk_index numeric,
  diagnosis jsonb,
  config_version text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index assessments_home_id_idx on public.assessments (home_id);

create table public.crack_findings (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  label text,
  element public.element,
  pattern public.pattern,
  width public.width_band,
  growing boolean,
  ai_raw jsonb,
  confirmed jsonb,
  created_at timestamptz not null default now()
);

create index crack_findings_assessment_id_idx on public.crack_findings (assessment_id);

create table public.crack_photos (
  id uuid primary key default gen_random_uuid(),
  finding_id uuid not null references public.crack_findings (id) on delete cascade,
  path text not null,
  kind public.photo_kind not null,
  quality jsonb,
  created_at timestamptz not null default now()
);

create index crack_photos_finding_id_idx on public.crack_photos (finding_id);

create table public.crack_records (
  id uuid primary key default gen_random_uuid(),
  finding_id uuid not null references public.crack_findings (id) on delete cascade,
  width public.width_band,
  photo_path text,
  recorded_at timestamptz not null default now()
);

create index crack_records_finding_id_idx on public.crack_records (finding_id);

create table public.report_shares (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  token text not null unique,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint report_shares_token_entropy check (char_length(token) >= 22)
);

create index report_shares_assessment_id_idx on public.report_shares (assessment_id);

create table public.professionals (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  country_code text not null,
  name text not null,
  specialty text,
  contact_email text,
  contact_phone text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index professionals_city_idx on public.professionals (city);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  professional_id uuid not null references public.professionals (id) on delete cascade,
  share_id uuid references public.report_shares (id) on delete set null,
  consent_at timestamptz not null default now(),
  status public.lead_status not null default 'new'
);

create index leads_assessment_id_idx on public.leads (assessment_id);
create index leads_professional_id_idx on public.leads (professional_id);

-- ---------------------------------------------------------------------------
-- Helper: ownership via homes.owner_id
-- ---------------------------------------------------------------------------
create or replace function public.is_home_owner(p_home_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.homes h
    where h.id = p_home_id
      and h.owner_id = auth.uid()
  );
$$;

create or replace function public.is_assessment_owner(p_assessment_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.assessments a
    join public.homes h on h.id = a.home_id
    where a.id = p_assessment_id
      and h.owner_id = auth.uid()
  );
$$;

create or replace function public.is_finding_owner(p_finding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.crack_findings f
    join public.assessments a on a.id = f.assessment_id
    join public.homes h on h.id = a.home_id
    where f.id = p_finding_id
      and h.owner_id = auth.uid()
  );
$$;

revoke all on function public.is_home_owner(uuid) from public;
revoke all on function public.is_assessment_owner(uuid) from public;
revoke all on function public.is_finding_owner(uuid) from public;
grant execute on function public.is_home_owner(uuid) to authenticated;
grant execute on function public.is_assessment_owner(uuid) to authenticated;
grant execute on function public.is_finding_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.homes enable row level security;
alter table public.assessments enable row level security;
alter table public.crack_findings enable row level security;
alter table public.crack_photos enable row level security;
alter table public.crack_records enable row level security;
alter table public.report_shares enable row level security;
alter table public.professionals enable row level security;
alter table public.leads enable row level security;

-- homes
create policy homes_select_own on public.homes
  for select to authenticated
  using (owner_id = auth.uid());

create policy homes_insert_own on public.homes
  for insert to authenticated
  with check (owner_id = auth.uid());

create policy homes_update_own on public.homes
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy homes_delete_own on public.homes
  for delete to authenticated
  using (owner_id = auth.uid());

-- assessments
create policy assessments_select_own on public.assessments
  for select to authenticated
  using (public.is_home_owner(home_id));

create policy assessments_insert_own on public.assessments
  for insert to authenticated
  with check (public.is_home_owner(home_id));

create policy assessments_update_own on public.assessments
  for update to authenticated
  using (public.is_home_owner(home_id))
  with check (public.is_home_owner(home_id));

create policy assessments_delete_own on public.assessments
  for delete to authenticated
  using (public.is_home_owner(home_id));

-- crack_findings
create policy crack_findings_select_own on public.crack_findings
  for select to authenticated
  using (public.is_assessment_owner(assessment_id));

create policy crack_findings_insert_own on public.crack_findings
  for insert to authenticated
  with check (public.is_assessment_owner(assessment_id));

create policy crack_findings_update_own on public.crack_findings
  for update to authenticated
  using (public.is_assessment_owner(assessment_id))
  with check (public.is_assessment_owner(assessment_id));

create policy crack_findings_delete_own on public.crack_findings
  for delete to authenticated
  using (public.is_assessment_owner(assessment_id));

-- crack_photos
create policy crack_photos_select_own on public.crack_photos
  for select to authenticated
  using (public.is_finding_owner(finding_id));

create policy crack_photos_insert_own on public.crack_photos
  for insert to authenticated
  with check (public.is_finding_owner(finding_id));

create policy crack_photos_update_own on public.crack_photos
  for update to authenticated
  using (public.is_finding_owner(finding_id))
  with check (public.is_finding_owner(finding_id));

create policy crack_photos_delete_own on public.crack_photos
  for delete to authenticated
  using (public.is_finding_owner(finding_id));

-- crack_records
create policy crack_records_select_own on public.crack_records
  for select to authenticated
  using (public.is_finding_owner(finding_id));

create policy crack_records_insert_own on public.crack_records
  for insert to authenticated
  with check (public.is_finding_owner(finding_id));

create policy crack_records_update_own on public.crack_records
  for update to authenticated
  using (public.is_finding_owner(finding_id))
  with check (public.is_finding_owner(finding_id));

create policy crack_records_delete_own on public.crack_records
  for delete to authenticated
  using (public.is_finding_owner(finding_id));

-- report_shares (owner only; public access goes through get_shared_report)
create policy report_shares_select_own on public.report_shares
  for select to authenticated
  using (public.is_assessment_owner(assessment_id));

create policy report_shares_insert_own on public.report_shares
  for insert to authenticated
  with check (public.is_assessment_owner(assessment_id));

create policy report_shares_update_own on public.report_shares
  for update to authenticated
  using (public.is_assessment_owner(assessment_id))
  with check (public.is_assessment_owner(assessment_id));

create policy report_shares_delete_own on public.report_shares
  for delete to authenticated
  using (public.is_assessment_owner(assessment_id));

-- professionals: public read for anon + authenticated
create policy professionals_select_public on public.professionals
  for select to anon, authenticated
  using (true);

-- leads: insert by assessment owner; select own
create policy leads_select_own on public.leads
  for select to authenticated
  using (public.is_assessment_owner(assessment_id));

create policy leads_insert_own on public.leads
  for insert to authenticated
  with check (public.is_assessment_owner(assessment_id));

-- ---------------------------------------------------------------------------
-- Security-definer RPCs (no ids / exact coordinates in map payload)
-- ---------------------------------------------------------------------------
create or replace function public.get_shared_report(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'level', a.level,
    'risk_index', a.risk_index,
    'diagnosis', a.diagnosis,
    'typology', a.typology,
    'floors', a.floors,
    'soil', a.soil,
    'hazard_level', a.hazard_level,
    'hazard_source', a.hazard_source,
    'city', h.city,
    'country_code', h.country_code,
    'completed_at', a.completed_at,
    'config_version', a.config_version
  )
  into result
  from public.report_shares rs
  join public.assessments a on a.id = rs.assessment_id
  join public.homes h on h.id = a.home_id
  where rs.token = p_token
    and rs.revoked_at is null
    and a.status = 'completed';

  return result;
end;
$$;

revoke all on function public.get_shared_report(text) from public;
grant execute on function public.get_shared_report(text) to anon, authenticated;

create or replace function public.vulnerability_cells(
  p_city text,
  p_level public.level default null,
  p_typology public.typology default null
)
returns table (
  grid_cell_id text,
  center_lat numeric,
  center_lng numeric,
  total_count bigint,
  green_count bigint,
  yellow_count bigint,
  red_count bigint,
  top_typologies jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  with completed as (
    select
      h.grid_cell_id,
      h.lat_r,
      h.lng_r,
      a.level,
      a.typology
    from public.homes h
    join public.assessments a on a.home_id = h.id
    where h.city = p_city
      and a.status = 'completed'
      and a.level is not null
      and (p_level is null or a.level = p_level)
      and (p_typology is null or a.typology = p_typology)
  ),
  cells as (
    select
      c.grid_cell_id,
      avg(c.lat_r) as center_lat,
      avg(c.lng_r) as center_lng,
      count(*)::bigint as total_count,
      count(*) filter (where c.level = 'green')::bigint as green_count,
      count(*) filter (where c.level = 'yellow')::bigint as yellow_count,
      count(*) filter (where c.level = 'red')::bigint as red_count
    from completed c
    group by c.grid_cell_id
    having count(*) >= 5
  ),
  typo as (
    select
      c.grid_cell_id,
      jsonb_agg(
        jsonb_build_object('typology', x.typology, 'count', x.cnt)
        order by x.cnt desc
      ) as top_typologies
    from cells c
    join lateral (
      select typology, count(*)::bigint as cnt
      from completed
      where completed.grid_cell_id = c.grid_cell_id
        and typology is not null
      group by typology
      order by cnt desc
      limit 3
    ) x on true
    group by c.grid_cell_id
  )
  select
    cells.grid_cell_id,
    round(cells.center_lat, 3) as center_lat,
    round(cells.center_lng, 3) as center_lng,
    cells.total_count,
    cells.green_count,
    cells.yellow_count,
    cells.red_count,
    coalesce(typo.top_typologies, '[]'::jsonb) as top_typologies
  from cells
  left join typo on typo.grid_cell_id = cells.grid_cell_id;
$$;

revoke all on function public.vulnerability_cells(text, public.level, public.typology) from public;
grant execute on function public.vulnerability_cells(text, public.level, public.typology) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: private photos bucket; first path segment = auth.uid()
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photos',
  'photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy photos_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy photos_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy photos_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy photos_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
