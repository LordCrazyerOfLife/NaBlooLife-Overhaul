-- Workshop backend schema for Neon Postgres.
-- Run once with: node neon/migrate.mjs
-- No RLS: only the workshop Function (service connection) touches these tables.

create table if not exists public.ws_users (
  id uuid primary key,
  token_hash text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.ws_admins (
  user_id uuid primary key references public.ws_users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_secret (
  id int primary key default 1 check (id = 1),
  code_hash text not null
);

create table if not exists public.admin_attempts (
  id bigserial primary key,
  at timestamptz not null default now()
);

create table if not exists public.mods (
  id uuid primary key,
  author_id uuid not null references public.ws_users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 32),
  name text not null check (char_length(name) between 3 and 60),
  summary text not null check (char_length(summary) between 1 and 140),
  description text not null default '' check (char_length(description) <= 4000),
  tags text[] not null default '{}',
  icon_path text,
  shots text[] not null default '{}',
  downloads int not null default 0,
  hidden boolean not null default false,
  current_version_id uuid,
  rating_avg numeric(3,2) not null default 0,
  rating_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mods_public_idx on public.mods (hidden, current_version_id, downloads desc);

create table if not exists public.mod_versions (
  id uuid primary key default gen_random_uuid(),
  mod_id uuid not null references public.mods(id) on delete cascade,
  version text not null check (version ~ '^[0-9A-Za-z][0-9A-Za-z.\-]{0,19}$'),
  changelog text not null default '' check (char_length(changelog) <= 1000),
  code_path text not null,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mod_id, version)
);
create index if not exists mod_versions_mod_idx on public.mod_versions (mod_id, status);
create index if not exists mod_versions_pending_idx on public.mod_versions (status, created_at);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'mods_cur_fk'
  ) then
    alter table public.mods
      add constraint mods_cur_fk foreign key (current_version_id) references public.mod_versions(id) on delete set null;
  end if;
end $$;

create table if not exists public.mod_reviews (
  id uuid primary key default gen_random_uuid(),
  mod_id uuid not null references public.mods(id) on delete cascade,
  user_id uuid not null references public.ws_users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 32),
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 600),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mod_id, user_id)
);
create index if not exists mod_reviews_mod_idx on public.mod_reviews (mod_id, created_at desc);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  mod_id uuid references public.mods(id) on delete cascade,
  review_id uuid references public.mod_reviews(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists reports_created_idx on public.reports (created_at desc);

-- When a version is approved, make it the mod's live version.
create or replace function public.ws_version_live() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  if new.status = 'approved' and (old.status is distinct from 'approved' or old.id is distinct from new.id) then
    update public.mods set current_version_id = new.id, updated_at = now() where id = new.mod_id;
  end if;
  return new;
end $$;
drop trigger if exists ws_version_live on public.mod_versions;
create trigger ws_version_live before update on public.mod_versions
  for each row execute function public.ws_version_live();

-- Keep the average rating and count on the mod (hidden reviews do not count).
create or replace function public.ws_refresh_rating() returns trigger
language plpgsql as $$
declare mid uuid;
begin
  if tg_op = 'DELETE' then mid := old.mod_id; else mid := new.mod_id; end if;
  update public.mods m set
    rating_avg = coalesce((select round(avg(rating)::numeric, 2) from public.mod_reviews r where r.mod_id = mid and not r.hidden), 0),
    rating_count = (select count(*) from public.mod_reviews r where r.mod_id = mid and not r.hidden)
  where m.id = mid;
  return null;
end $$;
drop trigger if exists ws_reviews_rating on public.mod_reviews;
create trigger ws_reviews_rating after insert or update or delete on public.mod_reviews
  for each row execute function public.ws_refresh_rating();

-- Keep updated_at on mods/reviews.
create or replace function public.ws_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists ws_mods_touch on public.mods;
create trigger ws_mods_touch before update on public.mods
  for each row execute function public.ws_touch();
drop trigger if exists ws_reviews_touch on public.mod_reviews;
create trigger ws_reviews_touch before update on public.mod_reviews
  for each row execute function public.ws_touch();

-- Admin key setup and claim (same rules as the old Supabase SQL).
create or replace function public.ws_set_admin_code(c text) returns void
language sql as $$
  insert into public.admin_secret (id, code_hash)
  values (1, encode(sha256(convert_to(c, 'utf8')), 'hex'))
  on conflict (id) do update set code_hash = excluded.code_hash;
$$;

create or replace function public.ws_claim_admin(uid uuid, code text) returns boolean
language plpgsql as $$
declare h text; n int;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  select code_hash into h from public.admin_secret where id = 1;
  if h is null then raise exception 'The admin key is not set up yet'; end if;
  select count(*) into n from public.admin_attempts where at > now() - interval '10 minutes';
  if n >= 8 then raise exception 'Too many wrong tries. Wait 10 minutes.'; end if;
  if encode(sha256(convert_to(coalesce(code, ''), 'utf8')), 'hex') = h then
    insert into public.ws_admins (user_id) values (uid) on conflict do nothing;
    return true;
  end if;
  insert into public.admin_attempts default values;
  delete from public.admin_attempts where at < now() - interval '1 day';
  return false;
end $$;

-- Limits: uploaded object accounting and rate-limit events (see WORKSHOP.md).
create table if not exists public.ws_files (
  path text primary key,
  owner uuid not null references public.ws_users(id) on delete cascade,
  mod_id uuid,
  kind text not null default 'file',
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  created_at timestamptz not null default now()
);
create index if not exists ws_files_owner_idx on public.ws_files (owner);
create index if not exists ws_files_mod_idx on public.ws_files (mod_id);

create table if not exists public.ws_events (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists ws_events_key_idx on public.ws_events (key, at);
create index if not exists ws_events_at_idx on public.ws_events (at);

-- Returns true when the key is still under its limit in the time window; records one hit.
create or replace function public.ws_rate_hit(p_key text, p_limit int, p_window_sec int) returns boolean
language plpgsql as $$
declare n int;
begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from public.ws_events where key = p_key and at < now() - make_interval(secs => p_window_sec);
  select count(*) into n from public.ws_events where key = p_key;
  if n >= p_limit then return false; end if;
  insert into public.ws_events (key) values (p_key);
  if random() < 0.01 then
    delete from public.ws_events where at < now() - interval '1 day';
  end if;
  return true;
end $$;
