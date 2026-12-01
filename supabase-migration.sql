-- Portfolio archive migration: contribution, PDF, multi-content links, AI FILM.
-- Run once in Supabase Dashboard > SQL Editor before using the new archive fields.

alter table public.projects
  add column if not exists contribution integer not null default 100,
  add column if not exists pdf_url text not null default '',
  add column if not exists shortform_url text not null default '',
  add column if not exists longform_url text not null default '',
  add column if not exists site_url text not null default '';

alter table public.projects drop constraint if exists projects_type_check;
alter table public.projects
  add constraint projects_type_check check (type in ('image', 'video', 'pdf'));

alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects
  add constraint projects_category_check check (category in ('2d-design', 'video', 'ai-film', 'projects'));

alter table public.projects drop constraint if exists projects_contribution_check;
alter table public.projects
  add constraint projects_contribution_check
  check (contribution between 0 and 100 and contribution % 5 = 0);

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
