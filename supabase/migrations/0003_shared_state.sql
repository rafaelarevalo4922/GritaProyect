-- Serverless-safe shared rate limits and caches (Nominatim 1 rps, geo/USGS TTL).

create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (key, window_start)
);

create table if not exists public.geo_cache (
  query_hash text primary key,
  payload jsonb not null,
  expires_at timestamptz not null
);

create index if not exists geo_cache_expires_idx on public.geo_cache (expires_at);

create table if not exists public.quake_cache (
  cell_id text primary key,
  payload jsonb not null,
  expires_at timestamptz not null
);

create index if not exists quake_cache_expires_idx on public.quake_cache (expires_at);

alter table public.rate_limits enable row level security;
alter table public.geo_cache enable row level security;
alter table public.quake_cache enable row level security;

-- Shared infra, not user PII. Writes go through SECURITY DEFINER RPCs.
create policy rate_limits_no_direct on public.rate_limits
  for all to anon, authenticated using (false) with check (false);
create policy geo_cache_no_direct on public.geo_cache
  for all to anon, authenticated using (false) with check (false);
create policy quake_cache_no_direct on public.quake_cache
  for all to anon, authenticated using (false) with check (false);

create or replace function public.hit_rate_limit(
  p_key text,
  p_window_seconds int,
  p_max int
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  win timestamptz;
  new_count int;
begin
  if p_window_seconds < 1 or p_max < 1 then
    return false;
  end if;
  win := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  insert into public.rate_limits (key, window_start, count)
  values (p_key, win, 1)
  on conflict (key, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into new_count;
  return new_count <= p_max;
end;
$$;

create or replace function public.cache_get(
  p_kind text,
  p_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if p_kind = 'geo' then
    select payload into result
    from public.geo_cache
    where query_hash = p_key and expires_at > now();
  elsif p_kind = 'quake' then
    select payload into result
    from public.quake_cache
    where cell_id = p_key and expires_at > now();
  else
    return null;
  end if;
  return result;
end;
$$;

create or replace function public.cache_set(
  p_kind text,
  p_key text,
  p_payload jsonb,
  p_ttl_seconds int
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_kind = 'geo' then
    insert into public.geo_cache (query_hash, payload, expires_at)
    values (p_key, p_payload, now() + make_interval(secs => p_ttl_seconds))
    on conflict (query_hash) do update
      set payload = excluded.payload,
          expires_at = excluded.expires_at;
  elsif p_kind = 'quake' then
    insert into public.quake_cache (cell_id, payload, expires_at)
    values (p_key, p_payload, now() + make_interval(secs => p_ttl_seconds))
    on conflict (cell_id) do update
      set payload = excluded.payload,
          expires_at = excluded.expires_at;
  end if;
end;
$$;

revoke all on function public.hit_rate_limit(text, int, int) from public;
revoke all on function public.cache_get(text, text) from public;
revoke all on function public.cache_set(text, text, jsonb, int) from public;
grant execute on function public.hit_rate_limit(text, int, int) to anon, authenticated, service_role;
grant execute on function public.cache_get(text, text) to anon, authenticated, service_role;
grant execute on function public.cache_set(text, text, jsonb, int) to anon, authenticated, service_role;
