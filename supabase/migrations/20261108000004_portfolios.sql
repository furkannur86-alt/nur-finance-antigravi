-- NUR Finance — Migration 004: Portfolios & positions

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
