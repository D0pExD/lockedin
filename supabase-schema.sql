-- Run this once in your Supabase Dashboard -> SQL Editor
create table if not exists public.lockedin_sync (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.lockedin_sync enable row level security;

create policy "Allow sync by workspace key"
  on public.lockedin_sync
  for all
  using (true)
  with check (true);

-- Enable Realtime for instant Mac <-> iPhone updates
alter publication supabase_realtime add table public.lockedin_sync;
