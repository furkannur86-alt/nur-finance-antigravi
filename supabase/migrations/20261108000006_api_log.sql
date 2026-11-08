-- NUR Finance — Migration 006: API call audit log

create table if not exists public.api_log (
  id             bigserial primary key,
  user_id        uuid references auth.users(id) on delete set null,
  provider       text not null,
  endpoint       text not null,
  status         int,
  tokens_in      int default 0,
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
create policy "api_log: self read" on public.api_log
  for select using (auth.uid() = user_id or user_id is null);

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
