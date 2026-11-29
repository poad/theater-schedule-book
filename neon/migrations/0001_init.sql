-- Run after enabling Neon Data API and Managed Better Auth on this branch.

create table if not exists public.theaters (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  user_id text not null default auth.user_id()
);

create table if not exists public.actors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  user_id text not null default auth.user_id()
);

create table if not exists public.shows (
  id uuid primary key default gen_random_uuid(),
  show_date bigint not null unique,
  viewed boolean not null default false,
  canceled boolean not null default false,
  skipped boolean not null default false,
  user_id text not null default auth.user_id()
);

create table if not exists public.titles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  year smallint not null,
  url text,
  constraint titles_unique_key unique (name, year),
  user_id text not null default auth.user_id()
);

create table if not exists public.casts (
  role text not null,
  show_id uuid not null references public.shows,
  actor_id uuid not null references public.actors,
  user_id text not null default auth.user_id(),
  primary key (role, show_id, actor_id)
);

create table if not exists public.titles_shows (
  title_id uuid not null references public.titles,
  show_id uuid not null references public.shows on delete cascade,
  user_id text not null default auth.user_id(),
  primary key (title_id, show_id)
);

create table if not exists public.shows_theater (
  show_id uuid not null references public.shows,
  theater_id uuid not null references public.theaters,
  user_id text not null default auth.user_id(),
  primary key (show_id, theater_id)
);

create or replace view public.titles_with_earliest_show
with (security_invoker = true) as
select
  t.id,
  t.name,
  t.year,
  t.url,
  t.user_id,
  min(s.show_date) as earliest_show_date
from public.titles t
left join public.titles_shows ts on ts.title_id = t.id
left join public.shows s on s.id = ts.show_id
group by t.id, t.name, t.year, t.url, t.user_id
order by t.year, earliest_show_date;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

alter table public.theaters enable row level security;
alter table public.actors enable row level security;
alter table public.shows enable row level security;
alter table public.titles enable row level security;
alter table public.casts enable row level security;
alter table public.titles_shows enable row level security;
alter table public.shows_theater enable row level security;

drop policy if exists "Authenticated users can select theaters" on public.theaters;
create policy "Authenticated users can select theaters" on public.theaters
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own theaters" on public.theaters;
create policy "Authenticated users can insert their own theaters" on public.theaters
  for insert to authenticated with check ((select auth.user_id()) = user_id);

drop policy if exists "Authenticated users can select actors" on public.actors;
create policy "Authenticated users can select actors" on public.actors
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own actors" on public.actors;
create policy "Authenticated users can insert their own actors" on public.actors
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update actors" on public.actors;
create policy "Authenticated users can update actors" on public.actors
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete actors" on public.actors;
create policy "Authenticated users can delete actors" on public.actors
  for delete to authenticated using (true);

drop policy if exists "Authenticated users can select shows" on public.shows;
create policy "Authenticated users can select shows" on public.shows
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own shows" on public.shows;
create policy "Authenticated users can insert their own shows" on public.shows
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update shows" on public.shows;
create policy "Authenticated users can update shows" on public.shows
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete shows" on public.shows;
create policy "Authenticated users can delete shows" on public.shows
  for delete to authenticated using (true);

drop policy if exists "Authenticated users can select titles" on public.titles;
create policy "Authenticated users can select titles" on public.titles
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own titles" on public.titles;
create policy "Authenticated users can insert their own titles" on public.titles
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update titles" on public.titles;
create policy "Authenticated users can update titles" on public.titles
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete titles" on public.titles;
create policy "Authenticated users can delete titles" on public.titles
  for delete to authenticated using (true);

drop policy if exists "Authenticated users can select casts" on public.casts;
create policy "Authenticated users can select casts" on public.casts
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own casts" on public.casts;
create policy "Authenticated users can insert their own casts" on public.casts
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update casts" on public.casts;
create policy "Authenticated users can update casts" on public.casts
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete casts" on public.casts;
create policy "Authenticated users can delete casts" on public.casts
  for delete to authenticated using (true);

drop policy if exists "Authenticated users can select titles_shows" on public.titles_shows;
create policy "Authenticated users can select titles_shows" on public.titles_shows
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own titles_shows" on public.titles_shows;
create policy "Authenticated users can insert their own titles_shows" on public.titles_shows
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update titles_shows" on public.titles_shows;
create policy "Authenticated users can update titles_shows" on public.titles_shows
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete titles_shows" on public.titles_shows;
create policy "Authenticated users can delete titles_shows" on public.titles_shows
  for delete to authenticated using (true);

drop policy if exists "Authenticated users can select shows_theater" on public.shows_theater;
create policy "Authenticated users can select shows_theater" on public.shows_theater
  for select to authenticated using (true);
drop policy if exists "Authenticated users can insert their own shows_theater" on public.shows_theater;
create policy "Authenticated users can insert their own shows_theater" on public.shows_theater
  for insert to authenticated with check ((select auth.user_id()) = user_id);
drop policy if exists "Authenticated users can update shows_theater" on public.shows_theater;
create policy "Authenticated users can update shows_theater" on public.shows_theater
  for update to authenticated using (true);
drop policy if exists "Authenticated users can delete shows_theater" on public.shows_theater;
create policy "Authenticated users can delete shows_theater" on public.shows_theater
  for delete to authenticated using (true);

grant select on public.titles_with_earliest_show to authenticated;
