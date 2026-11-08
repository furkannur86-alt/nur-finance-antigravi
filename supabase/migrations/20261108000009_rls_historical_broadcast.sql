-- NUR Finance — Migration 009: RLS for historical data & broadcast tables
-- Historical data and broadcast tables are read-only for authenticated users.
-- Writes require service_role (admin).

-- ─── Historical data: public read ────────────────────────────────────────────

alter table public.exchanges enable row level security;
drop policy if exists "exchanges: public read" on public.exchanges;
create policy "exchanges: public read" on public.exchanges
  for select using (true);

alter table public.stocks enable row level security;
drop policy if exists "stocks: public read" on public.stocks;
create policy "stocks: public read" on public.stocks
  for select using (true);

alter table public.daily_prices enable row level security;
drop policy if exists "daily_prices: public read" on public.daily_prices;
create policy "daily_prices: public read" on public.daily_prices
  for select using (true);

alter table public.ingest_jobs enable row level security;
drop policy if exists "ingest_jobs: public read" on public.ingest_jobs;
create policy "ingest_jobs: public read" on public.ingest_jobs
  for select using (true);

-- ─── Price cache: public read ────────────────────────────────────────────────

alter table public.price_cache enable row level security;
drop policy if exists "price_cache: public read" on public.price_cache;
create policy "price_cache: public read" on public.price_cache
  for select using (true);

-- ─── Broadcast: public read ──────────────────────────────────────────────────

alter table public.broadcast_channels enable row level security;
drop policy if exists "broadcast_channels: public read" on public.broadcast_channels;
create policy "broadcast_channels: public read" on public.broadcast_channels
  for select using (true);

alter table public.broadcast_hosts enable row level security;
drop policy if exists "broadcast_hosts: public read" on public.broadcast_hosts;
create policy "broadcast_hosts: public read" on public.broadcast_hosts
  for select using (true);

alter table public.broadcast_guests enable row level security;
drop policy if exists "broadcast_guests: public read" on public.broadcast_guests;
create policy "broadcast_guests: public read" on public.broadcast_guests
  for select using (true);

alter table public.broadcast_guest_channels enable row level security;
drop policy if exists "broadcast_guest_channels: public read" on public.broadcast_guest_channels;
create policy "broadcast_guest_channels: public read" on public.broadcast_guest_channels
  for select using (true);

alter table public.broadcast_shows enable row level security;
drop policy if exists "broadcast_shows: public read" on public.broadcast_shows;
create policy "broadcast_shows: public read" on public.broadcast_shows
  for select using (true);

alter table public.broadcast_show_hosts enable row level security;
drop policy if exists "broadcast_show_hosts: public read" on public.broadcast_show_hosts;
create policy "broadcast_show_hosts: public read" on public.broadcast_show_hosts
  for select using (true);

alter table public.broadcast_show_guests enable row level security;
drop policy if exists "broadcast_show_guests: public read" on public.broadcast_show_guests;
create policy "broadcast_show_guests: public read" on public.broadcast_show_guests
  for select using (true);

alter table public.broadcast_audio enable row level security;
drop policy if exists "broadcast_audio: public read" on public.broadcast_audio;
create policy "broadcast_audio: public read" on public.broadcast_audio
  for select using (true);

alter table public.broadcast_visual_tasks enable row level security;
drop policy if exists "broadcast_visual_tasks: public read" on public.broadcast_visual_tasks;
create policy "broadcast_visual_tasks: public read" on public.broadcast_visual_tasks
  for select using (true);

alter table public.broadcast_studio_graphics enable row level security;
drop policy if exists "broadcast_studio_graphics: public read" on public.broadcast_studio_graphics;
create policy "broadcast_studio_graphics: public read" on public.broadcast_studio_graphics
  for select using (true);

alter table public.broadcast_breaking_templates enable row level security;
drop policy if exists "broadcast_breaking_templates: public read" on public.broadcast_breaking_templates;
create policy "broadcast_breaking_templates: public read" on public.broadcast_breaking_templates
  for select using (true);
