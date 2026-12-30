-- Web Push subscriptions table & dispatch deduplication log for KINETIC
-- Run this once in your Supabase SQL Editor.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_workspace
  on public.push_subscriptions (workspace_id);

alter table public.push_subscriptions enable row level security;

grant select, insert, update, delete on public.push_subscriptions to anon, authenticated;

drop policy if exists "push_subscriptions_select_workspace" on public.push_subscriptions;
create policy "push_subscriptions_select_workspace"
  on public.push_subscriptions
  for select
  to anon, authenticated
  using (
    workspace_id = coalesce(
      nullif(current_setting('request.headers', true)::json->>'x-workspace-id', ''),
      ''
    )
  );

drop policy if exists "push_subscriptions_insert_workspace" on public.push_subscriptions;
create policy "push_subscriptions_insert_workspace"
  on public.push_subscriptions
  for insert
  to anon, authenticated
  with check (
    workspace_id = coalesce(
      nullif(current_setting('request.headers', true)::json->>'x-workspace-id', ''),
      ''
    )
  );

drop policy if exists "push_subscriptions_update_workspace" on public.push_subscriptions;
create policy "push_subscriptions_update_workspace"
  on public.push_subscriptions
  for update
  to anon, authenticated
  using (
    workspace_id = coalesce(
      nullif(current_setting('request.headers', true)::json->>'x-workspace-id', ''),
      ''
    )
  )
  with check (
    workspace_id = coalesce(
      nullif(current_setting('request.headers', true)::json->>'x-workspace-id', ''),
      ''
    )
  );

drop policy if exists "push_subscriptions_delete_workspace" on public.push_subscriptions;
create policy "push_subscriptions_delete_workspace"
  on public.push_subscriptions
  for delete
  to anon, authenticated
  using (
    workspace_id = coalesce(
      nullif(current_setting('request.headers', true)::json->>'x-workspace-id', ''),
      ''
    )
  );

-- Internal dedupe log (only accessible by the backend service_role key)
create table if not exists public.push_dispatch_log (
  dedupe_key text primary key,
  sent_at timestamptz not null default now()
);

alter table public.push_dispatch_log enable row level security;

-- Optional: Enable 1-minute closed-app push triggers directly from Supabase pg_cron + pg_net.
-- Replace YOUR_VERCEL_URL and YOUR_CRON_SECRET, then run in Supabase SQL Editor:
--
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net;
-- select cron.schedule(
--   'kinetic-send-reminders-every-min',
--   '* * * * *',
--   $$
--     select net.http_get(
--       url := 'https://YOUR_VERCEL_URL/api/send-reminders?secret=YOUR_CRON_SECRET'
--     );
--   $$
-- );
