-- NUR Finance — Migration 005: Price cache (shared, admin-managed)

create table if not exists public.price_cache (
  cache_key   text primary key,
  payload     jsonb not null,
  source      text not null,
  fetched_at  timestamptz not null default now(),
  ttl_seconds int not null default 60
);

create index if not exists price_cache_fetched_idx on public.price_cache(fetched_at);
create index if not exists price_cache_source_idx on public.price_cache(source);

create or replace function public.get_price_cache(k text)
returns jsonb language sql stable as $$
  select payload
  from public.price_cache
  where cache_key = k
    and fetched_at + make_interval(secs => ttl_seconds) > now()
  limit 1;
$$;
