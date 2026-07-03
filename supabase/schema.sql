-- Vesper Enterprise Dashboard – Supabase Schema (Fáza 2)
-- Spusti v Supabase SQL Editor alebo cez supabase db push

-- Analyses: SLSP PDF forensic výsledky
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  extracted_text text,
  confidence numeric(5, 4) not null default 0,
  forgery_score integer not null default 0 check (forgery_score between 0 and 10),
  created_at timestamptz not null default now()
);

-- Contacts: CRM kontakty
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  invoices integer not null default 0,
  status text not null default 'active' check (status in ('active', 'pending', 'inactive')),
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sync logs: história synchronizácií
create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  mode text,
  status text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

-- Indexy
create index if not exists analyses_created_at_idx on public.analyses (created_at desc);
create index if not exists contacts_name_idx on public.contacts (name);
create index if not exists sync_logs_source_created_idx on public.sync_logs (source, created_at desc);

-- RLS (demo – otvorené pre anon, v produkcii pridaj auth)
alter table public.analyses enable row level security;
alter table public.contacts enable row level security;
alter table public.sync_logs enable row level security;

create policy "Allow all on analyses" on public.analyses for all using (true) with check (true);
create policy "Allow all on contacts" on public.contacts for all using (true) with check (true);
create policy "Allow all on sync_logs" on public.sync_logs for all using (true) with check (true);

-- Agent messages: AutoOps AI chat história (Fáza 3)
create table if not exists public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  session_id text not null default 'default',
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists agent_messages_session_idx on public.agent_messages (session_id, created_at desc);

alter table public.agent_messages enable row level security;
create policy "Allow all on agent_messages" on public.agent_messages for all using (true) with check (true);

-- Seed dáta (spusti raz po vytvorení tabuliek, alebo použi POST /api/seed)
-- insert into public.contacts (name, email, invoices, status, source) values ...
