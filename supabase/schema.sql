-- Run this SQL in your Supabase Dashboard -> SQL Editor -> New Query
-- This creates a single locked-down table for your personal learning tracker snapshots.
-- No Supabase Auth / login / user accounts are required.

create table if not exists public.tracker_snapshots (
  id text primary key,
  payload jsonb not null,
  schema_version integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security and add NO public policies so anon/publishable keys
-- cannot read or write directly. Only the Next.js server (/api/sync) accesses
-- this table using SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY.
alter table public.tracker_snapshots enable row level security;

-- Ensure the server-only service_role has explicit table privileges
revoke all on table public.tracker_snapshots from anon, authenticated;
grant select, insert, update, delete on table public.tracker_snapshots to service_role;
