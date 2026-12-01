-- Portfolio archive: public read, allowlisted admin write, public media URLs.
-- Run this whole file once in Supabase Dashboard > SQL Editor.

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  type text not null default 'image' check (type in ('image', 'video', 'pdf')),
  title text not null,
  category text not null default 'projects' check (category in ('2d-design', 'video', 'ai-film', 'projects')),
  label text not null default '',
  description text not null default '',
  role text not null default '',
  period_start date,
  period_end date,
  tools text[] not null default '{}',
  contribution integer not null default 100 check (contribution between 0 and 100 and contribution % 5 = 0),
  link text not null default '',
  pdf_url text not null default '',
  shortform_url text not null default '',
  longform_url text not null default '',
  site_url text not null default '',
  source text not null default '',
  storage_path text not null default '',
  alt text not null default '',
  segment integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects add column if not exists role text not null default '';
alter table public.projects add column if not exists contribution integer not null default 100;
alter table public.projects add column if not exists pdf_url text not null default '';
alter table public.projects add column if not exists shortform_url text not null default '';
alter table public.projects add column if not exists longform_url text not null default '';
alter table public.projects add column if not exists site_url text not null default '';

alter table public.projects drop constraint if exists projects_type_check;
alter table public.projects add constraint projects_type_check check (type in ('image', 'video', 'pdf'));
alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects add constraint projects_category_check check (category in ('2d-design', 'video', 'ai-film', 'projects'));
alter table public.projects drop constraint if exists projects_contribution_check;
alter table public.projects add constraint projects_contribution_check check (contribution between 0 and 100 and contribution % 5 = 0);

alter table public.projects enable row level security;
alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.portfolio_admins as admins
    where admins.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

drop policy if exists "projects are public to read" on public.projects;
create policy "projects are public to read"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "portfolio admins can insert projects" on public.projects;
create policy "portfolio admins can insert projects"
  on public.projects for insert
  to authenticated
  with check ((select public.is_portfolio_admin()));

drop policy if exists "portfolio admins can update projects" on public.projects;
create policy "portfolio admins can update projects"
  on public.projects for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "portfolio admins can delete projects" on public.projects;
create policy "portfolio admins can delete projects"
  on public.projects for delete
  to authenticated
  using ((select public.is_portfolio_admin()));

insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio assets are public to read" on storage.objects;
create policy "portfolio assets are public to read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio admins can upload assets" on storage.objects;
create policy "portfolio admins can upload assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-assets' and (select public.is_portfolio_admin()));

drop policy if exists "portfolio admins can update assets" on storage.objects;
create policy "portfolio admins can update assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-assets' and (select public.is_portfolio_admin()))
  with check (bucket_id = 'portfolio-assets' and (select public.is_portfolio_admin()));

drop policy if exists "portfolio admins can delete assets" on storage.objects;
create policy "portfolio admins can delete assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-assets' and (select public.is_portfolio_admin()));

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'projects'
     ) then
    execute 'alter publication supabase_realtime add table public.projects';
  end if;
end;
$$;

-- After running this script:
-- 1. Create your own email/password user in Supabase Dashboard > Authentication > Users.
-- 2. Replace this email and run the insert below to grant that account editor access.
-- insert into public.portfolio_admins (user_id)
-- select id from auth.users where email = 'YOUR_LOGIN_EMAIL'
-- on conflict (user_id) do nothing;
