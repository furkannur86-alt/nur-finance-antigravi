-- NUR Finance — Migration 007: Historical market data (exchanges, stocks, OHLCV)

create table if not exists public.exchanges (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  currency TEXT NOT NULL,
  region TEXT NOT NULL,
  stock_count INTEGER DEFAULT 0,
  last_synced TIMESTAMPTZ
);

create table if not exists public.stocks (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  exchange TEXT NOT NULL REFERENCES public.exchanges(code),
  type TEXT DEFAULT 'Common Stock',
  country TEXT NOT NULL,
  currency TEXT,
  isin TEXT,
  full_symbol TEXT GENERATED ALWAYS AS (code || '.' || exchange) STORED,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(code, exchange)
);

create table if not exists public.daily_prices (
  id BIGSERIAL PRIMARY KEY,
  stock_id INTEGER NOT NULL REFERENCES public.stocks(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  open DOUBLE PRECISION,
  high DOUBLE PRECISION,
  low DOUBLE PRECISION,
  close DOUBLE PRECISION NOT NULL,
  adjusted_close DOUBLE PRECISION,
  volume BIGINT,
  UNIQUE(stock_id, date)
);

create table if not exists public.ingest_jobs (
  id SERIAL PRIMARY KEY,
  exchange TEXT NOT NULL,
  country TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  total_stocks INTEGER DEFAULT 0,
  processed_stocks INTEGER DEFAULT 0,
  failed_stocks INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

create index if not exists idx_stocks_exchange on public.stocks(exchange);
create index if not exists idx_stocks_country on public.stocks(country);
create index if not exists idx_stocks_full_symbol on public.stocks(full_symbol);
create index if not exists idx_daily_prices_stock_date on public.daily_prices(stock_id, date DESC);
create index if not exists idx_daily_prices_date on public.daily_prices(date);
create index if not exists idx_ingest_jobs_status on public.ingest_jobs(status);

create or replace view public.latest_prices as
select distinct on (dp.stock_id)
  dp.stock_id, s.code, s.name, s.exchange, s.country, s.full_symbol,
  dp.date, dp.open, dp.high, dp.low, dp.close, dp.adjusted_close, dp.volume
from public.daily_prices dp
join public.stocks s on s.id = dp.stock_id
order by dp.stock_id, dp.date desc;

create or replace view public.data_coverage as
select
  s.exchange, s.country,
  count(distinct s.id) as stock_count,
  min(dp.date) as earliest_date,
  max(dp.date) as latest_date,
  count(dp.id) as total_records
from public.stocks s
left join public.daily_prices dp on dp.stock_id = s.id
group by s.exchange, s.country;

create or replace function public.upsert_daily_prices(
  p_stock_id integer, p_data jsonb
) returns integer as $$
declare
  inserted_count integer := 0;
  row_data jsonb;
begin
  for row_data in select * from jsonb_array_elements(p_data)
  loop
    insert into public.daily_prices (stock_id, date, open, high, low, close, adjusted_close, volume)
    values (
      p_stock_id,
      (row_data->>'date')::date,
      (row_data->>'open')::double precision,
      (row_data->>'high')::double precision,
      (row_data->>'low')::double precision,
      (row_data->>'close')::double precision,
      (row_data->>'adjusted_close')::double precision,
      (row_data->>'volume')::bigint
    )
    on conflict (stock_id, date) do update set
      open = excluded.open, high = excluded.high, low = excluded.low,
      close = excluded.close, adjusted_close = excluded.adjusted_close,
      volume = excluded.volume;
    inserted_count := inserted_count + 1;
  end loop;
  return inserted_count;
end;
$$ language plpgsql;
