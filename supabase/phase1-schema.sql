-- =============================================================================
-- NUR Finance — Phase 1 Supabase schema
--
-- Run in Supabase SQL Editor: https://supabase.com/dashboard → SQL Editor
--
-- Creates:
--   • profiles           — one row per auth.users entry (full name, locale, tier)
--   • watchlists         — user's watchlist buckets (default + named)
--   • watchlist_items    — tickers in each watchlist
--   • portfolios         — user's portfolio containers
--   • portfolio_positions— positions held in each portfolio
--   • price_cache        — key:value cache for external market-data calls (TTL)
--   • api_log            — audit log of outbound API calls, for cost accounting
--
-- Row-Level Security: enabled on every user-owned table so a user can read
-- and write only their own rows. The service_role key bypasses RLS for admin.
--
-- Safe to re-run: every statement is `if not exists` / `or replace`.
-- =============================================================================

-- ─── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ─── Profiles ─────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           text,
  full_name       text,
  locale          text default 'tr-TR',
  tier            text default 'free'           -- free | plus | B | R
    check (tier in ('free','plus','B','R')),
  bloomberg_history_years int default 0,
  reuters_history_years   int default 0,
  invitation_confirmed_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: self select" on public.profiles;
create policy "profiles: self select" on public.profiles for select using (auth.uid() = id);

drop policy if exists "profiles: self update" on public.profiles;
create policy "profiles: self update" on public.profiles for update using (auth.uid() = id);

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ─── Watchlists ───────────────────────────────────────────────────────────────
create table if not exists public.watchlists (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.watchlists enable row level security;

drop policy if exists "watchlists: owner all" on public.watchlists;
create policy "watchlists: owner all" on public.watchlists for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists watchlists_user_idx on public.watchlists(user_id);

-- ─── Watchlist items ──────────────────────────────────────────────────────────
create table if not exists public.watchlist_items (
  id            uuid primary key default uuid_generate_v4(),
  watchlist_id  uuid not null references public.watchlists(id) on delete cascade,
  symbol        text not null,
  display_name  text,
  asset_class   text default 'equity'
    check (asset_class in ('equity','etf','forex','crypto','commodity','index','bond')),
  added_at      timestamptz not null default now(),
  position      int default 0,
  unique (watchlist_id, symbol)
);

alter table public.watchlist_items enable row level security;

drop policy if exists "watchlist_items: owner all" on public.watchlist_items;
create policy "watchlist_items: owner all" on public.watchlist_items for all
  using (
    exists (select 1 from public.watchlists w where w.id = watchlist_items.watchlist_id and w.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.watchlists w where w.id = watchlist_items.watchlist_id and w.user_id = auth.uid())
  );

create index if not exists watchlist_items_wl_idx on public.watchlist_items(watchlist_id);
create index if not exists watchlist_items_symbol_idx on public.watchlist_items(symbol);

-- ─── Portfolios ───────────────────────────────────────────────────────────────
create table if not exists public.portfolios (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  name          text not null,
  base_currency text default 'USD',
  starting_cash numeric(18,2) default 0,
  created_at    timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.portfolios enable row level security;

drop policy if exists "portfolios: owner all" on public.portfolios;
create policy "portfolios: owner all" on public.portfolios for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists portfolios_user_idx on public.portfolios(user_id);

-- ─── Portfolio positions ──────────────────────────────────────────────────────
create table if not exists public.portfolio_positions (
  id            uuid primary key default uuid_generate_v4(),
  portfolio_id  uuid not null references public.portfolios(id) on delete cascade,
  symbol        text not null,
  asset_class   text default 'equity'
    check (asset_class in ('equity','etf','forex','crypto','commodity','index','bond')),
  quantity      numeric(18,8) not null,
  avg_cost      numeric(18,6) not null,
  opened_at     timestamptz not null default now(),
  closed_at     timestamptz,
  realized_pnl  numeric(18,2) default 0,
  notes         text
);

alter table public.portfolio_positions enable row level security;

drop policy if exists "portfolio_positions: owner all" on public.portfolio_positions;
create policy "portfolio_positions: owner all" on public.portfolio_positions for all
  using (
    exists (select 1 from public.portfolios p where p.id = portfolio_positions.portfolio_id and p.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.portfolios p where p.id = portfolio_positions.portfolio_id and p.user_id = auth.uid())
  );

create index if not exists positions_portfolio_idx on public.portfolio_positions(portfolio_id);
create index if not exists positions_symbol_idx on public.portfolio_positions(symbol);

-- ─── Price cache (shared, admin-managed) ──────────────────────────────────────
-- Any API route can write quote/history snapshots here to cut external calls.
-- No RLS by default so routes read it cheap; writes should use service_role.
create table if not exists public.price_cache (
  cache_key   text primary key,       -- e.g. 'eodhd:realtime:AAPL' or 'cg:price:bitcoin'
  payload     jsonb not null,
  source      text not null,          -- 'eodhd' | 'alpha-vantage' | 'coingecko' | ...
  fetched_at  timestamptz not null default now(),
  ttl_seconds int not null default 60
);

create index if not exists price_cache_fetched_idx on public.price_cache(fetched_at);
create index if not exists price_cache_source_idx on public.price_cache(source);

-- Helper function routes can call to fetch a non-stale entry
create or replace function public.get_price_cache(k text)
returns jsonb language sql stable as $$
  select payload
  from public.price_cache
  where cache_key = k
    and fetched_at + make_interval(secs => ttl_seconds) > now()
  limit 1;
$$;

-- ─── API log (cost accounting) ────────────────────────────────────────────────
create table if not exists public.api_log (
  id             bigserial primary key,
  user_id        uuid references auth.users(id) on delete set null,
  provider       text not null,         -- 'eodhd' | 'alpha-vantage' | 'openai' | ...
  endpoint       text not null,
  status         int,
  tokens_in      int default 0,         -- for LLM providers
  tokens_out     int default 0,
  bytes_in       int default 0,
  latency_ms     int default 0,
  cost_usd_est   numeric(10,6) default 0,
  called_at      timestamptz not null default now()
);

create index if not exists api_log_called_idx on public.api_log(called_at desc);
create index if not exists api_log_provider_idx on public.api_log(provider);
create index if not exists api_log_user_idx on public.api_log(user_id);

alter table public.api_log enable row level security;

drop policy if exists "api_log: self read" on public.api_log;
create policy "api_log: self read" on public.api_log for select using (auth.uid() = user_id or user_id is null);

-- Rolling totals view — hit this from a dashboard panel
create or replace view public.api_log_daily_totals as
select
  date_trunc('day', called_at) as day,
  provider,
  count(*) as calls,
  sum(tokens_in) as tokens_in,
  sum(tokens_out) as tokens_out,
  sum(cost_usd_est) as est_cost_usd
from public.api_log
group by 1, 2
order by 1 desc, 2;

-- =============================================================================
-- Smoke test — comment back in to seed one row per table for a logged-in user
-- =============================================================================
-- insert into public.watchlists (user_id, name, is_default) values (auth.uid(), 'Default', true);
