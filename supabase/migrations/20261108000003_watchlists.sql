-- NUR Finance — Migration 003: Watchlists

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
