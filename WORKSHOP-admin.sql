-- Workshop: anonymous admin key. Run once in the Supabase SQL Editor (after the base schema).
-- The key is NEVER stored in this repo or in the game: only its SHA-256 lives in a table the API cannot read.
-- 1) run this whole file, 2) then run, once:   select public.set_admin_code('YOUR KEY');
-- Players enter the key in Workshop > Account. A correct key adds that (guest) account to public.admins.
-- Wrong tries are limited to 8 every 10 minutes in total, so the key cannot be guessed online.

create table if not exists public.admin_secret (
  id int primary key default 1 check (id = 1),
  code_hash bytea not null
);
alter table public.admin_secret enable row level security;   -- no policies: the API cannot read it

create table if not exists public.admin_attempts (
  id bigserial primary key,
  at timestamptz not null default now()
);
alter table public.admin_attempts enable row level security;

create or replace function public.set_admin_code(c text) returns void
language sql security definer set search_path = public as $$
  insert into public.admin_secret (id, code_hash) values (1, sha256(convert_to(c, 'utf8')))
  on conflict (id) do update set code_hash = excluded.code_hash;
$$;
revoke all on function public.set_admin_code(text) from public, anon, authenticated;

create or replace function public.claim_admin(code text) returns boolean
language plpgsql security definer set search_path = public as $$
declare h bytea; n int;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select code_hash into h from public.admin_secret where id = 1;
  if h is null then raise exception 'The admin key is not set up yet'; end if;
  select count(*) into n from public.admin_attempts where at > now() - interval '10 minutes';
  if n >= 8 then raise exception 'Too many wrong tries. Wait 10 minutes.'; end if;
  if sha256(convert_to(coalesce(code, ''), 'utf8')) = h then
    insert into public.admins select auth.uid() on conflict do nothing;
    return true;
  end if;
  insert into public.admin_attempts default values;
  delete from public.admin_attempts where at < now() - interval '1 day';
  return false;
end $$;
revoke all on function public.claim_admin(text) from public, anon;
grant execute on function public.claim_admin(text) to authenticated;
