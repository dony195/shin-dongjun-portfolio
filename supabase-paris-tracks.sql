-- Paris featured tracks: public read, allowlisted admin writes.
-- Run after supabase-setup.sql in Supabase Dashboard > SQL Editor.

create table if not exists public.paris_tracks (
  track_no smallint primary key check (track_no between 1 and 3),
  title text not null default '',
  subtitle text not null default '',
  description text not null default '',
  preview_url text not null default '',
  preview_storage_path text not null default '',
  youtube_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.paris_tracks enable row level security;

grant select on public.paris_tracks to anon, authenticated;
grant insert, update, delete on public.paris_tracks to authenticated;

drop policy if exists "Paris tracks are public to read" on public.paris_tracks;
create policy "Paris tracks are public to read"
  on public.paris_tracks for select
  to anon, authenticated
  using (true);

drop policy if exists "Portfolio admins can insert Paris tracks" on public.paris_tracks;
create policy "Portfolio admins can insert Paris tracks"
  on public.paris_tracks for insert
  to authenticated
  with check ((select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can update Paris tracks" on public.paris_tracks;
create policy "Portfolio admins can update Paris tracks"
  on public.paris_tracks for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can delete Paris tracks" on public.paris_tracks;
create policy "Portfolio admins can delete Paris tracks"
  on public.paris_tracks for delete
  to authenticated
  using ((select public.is_portfolio_admin()));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'paris_tracks'
     ) then
    execute 'alter publication supabase_realtime add table public.paris_tracks';
  end if;
end;
$$;
