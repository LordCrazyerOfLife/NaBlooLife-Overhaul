-- Workshop ratings and comments. Run once in Supabase > SQL Editor (after the Workshop base schema).
-- One review (1-5 stars + optional comment) per person per mod. The average is kept on the mod row by a trigger.

alter table public.mods
  add column if not exists rating_avg numeric(3,2) not null default 0,
  add column if not exists rating_count int not null default 0;

create table if not exists public.mod_reviews (
  id uuid primary key default gen_random_uuid(),
  mod_id uuid not null references public.mods(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 32),
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 600),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mod_id, user_id)
);
create index if not exists mod_reviews_mod_idx on public.mod_reviews (mod_id, created_at desc);
alter table public.mod_reviews enable row level security;

drop policy if exists "rev read" on public.mod_reviews;
drop policy if exists "rev insert" on public.mod_reviews;
drop policy if exists "rev update" on public.mod_reviews;
drop policy if exists "rev delete" on public.mod_reviews;
create policy "rev read" on public.mod_reviews for select
  using (not hidden or user_id = auth.uid() or public.is_admin());
create policy "rev insert" on public.mod_reviews for insert to authenticated
  with check (user_id = auth.uid() and not hidden
    and exists (select 1 from public.mods m where m.id = mod_id and m.current_version_id is not null and not m.hidden));
create policy "rev update" on public.mod_reviews for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "rev delete" on public.mod_reviews for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- a reviewer cannot un-hide their own review, move it to another mod or change its owner
create or replace function public.reviews_guard() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if not public.is_admin() then
    new.user_id := old.user_id;
    new.mod_id := old.mod_id;
    new.hidden := old.hidden;
  end if;
  return new;
end $$;
drop trigger if exists reviews_guard on public.mod_reviews;
create trigger reviews_guard before update on public.mod_reviews
  for each row execute function public.reviews_guard();

-- keep the average and the count on the mod (hidden reviews do not count)
create or replace function public.refresh_rating() returns trigger language plpgsql security definer
set search_path = public as $$
declare mid uuid;
begin
  if tg_op = 'DELETE' then mid := old.mod_id; else mid := new.mod_id; end if;
  perform set_config('app.dl', '1', true);
  update public.mods m set
    rating_avg = coalesce((select round(avg(r.rating)::numeric, 2) from public.mod_reviews r where r.mod_id = mid and not r.hidden), 0),
    rating_count = (select count(*) from public.mod_reviews r where r.mod_id = mid and not r.hidden)
  where m.id = mid;
  return null;
end $$;
drop trigger if exists reviews_rating on public.mod_reviews;
create trigger reviews_rating after insert or update or delete on public.mod_reviews
  for each row execute function public.refresh_rating();

-- reports can point at a review
alter table public.reports add column if not exists review_id uuid references public.mod_reviews(id) on delete cascade;
