-- Swotbook: the table that keeps people's progress in their accounts, and the rules that protect it.
-- Paste all of this into Supabase > SQL Editor > New query, then click Run.
-- Safe to run more than once: nothing already saved is changed.

-- One row per piece of data (a homework task, a flashcard's schedule, a setting...).
create table if not exists public.items (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  key        text        not null,                 -- e.g. 'hw:abc123', 'srs:b:ma-proof:0', 'pref:target'
  value      jsonb,                                -- the data itself (null when deleted)
  deleted    boolean     not null default false,   -- true = removed on some device
  updated_at timestamptz not null,                 -- when it was changed on the device
  server_at  timestamptz not null default now(),   -- when the server received it (used to fetch changes)
  primary key (user_id, key)
);
create index if not exists items_user_server_at on public.items (user_id, server_at);

-- Never let an older change overwrite a newer one, and stamp every write with the server time.
create or replace function public.items_keep_newest() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;            -- skip: the stored version is newer
  end if;
  new.server_at := now();
  return new;
end $$;

drop trigger if exists items_keep_newest on public.items;
create trigger items_keep_newest before insert or update on public.items
  for each row execute function public.items_keep_newest();

-- Row Level Security: each signed-in person can only see and change their own rows.
alter table public.items enable row level security;

drop policy if exists "read own items"   on public.items;
drop policy if exists "add own items"    on public.items;
drop policy if exists "change own items" on public.items;
drop policy if exists "delete own items" on public.items;

create policy "read own items"   on public.items for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own items"    on public.items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own items" on public.items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own items" on public.items for delete to authenticated using ((select auth.uid()) = user_id);

-- Someone who isn't signed in can't touch the table at all, and someone who is can only do these four things.
revoke all on public.items from public, anon, authenticated;
grant select, insert, update, delete on public.items to authenticated;
revoke all on function public.items_keep_newest() from public, anon, authenticated;

-- Limits, so nobody can fill the database up. They're far more than years of revision needs.
alter table public.items drop constraint if exists items_key_size;
alter table public.items add  constraint items_key_size   check (char_length(key) between 1 and 300) not valid;
alter table public.items drop constraint if exists items_value_size;
alter table public.items add  constraint items_value_size check (value is null or octet_length(value::text) <= 300000) not valid;

create or replace function public.items_room() returns trigger
language plpgsql set search_path = '' as $$
declare n bigint; bytes bigint;
begin
  select count(*), coalesce(sum(pg_column_size(value)), 0) into n, bytes from public.items where user_id = auth.uid();
  if n > 60000 or bytes > 40000000 then
    raise exception 'This account is full' using errcode = '53400';
  end if;
  return null;
end $$;
revoke all on function public.items_room() from public, anon, authenticated;

drop trigger if exists items_room_new     on public.items;
drop trigger if exists items_room_changed on public.items;
create trigger items_room_new     after insert on public.items for each statement execute function public.items_room();
create trigger items_room_changed after update on public.items for each statement execute function public.items_room();
