-- Public, session-deduplicated portfolio view counter.
create table if not exists public.site_stats (
  id boolean primary key default true check (id),
  total_views bigint not null default 0 check (total_views >= 0),
  updated_at timestamptz not null default now()
);

insert into public.site_stats (id, total_views)
values (true, 0)
on conflict (id) do nothing;

create table if not exists public.site_view_sessions (
  session_id uuid primary key,
  created_at timestamptz not null default now()
);

alter table public.site_stats enable row level security;
alter table public.site_view_sessions enable row level security;

drop policy if exists "Public can read site stats" on public.site_stats;
create policy "Public can read site stats"
  on public.site_stats for select
  to anon, authenticated
  using (true);

grant select on table public.site_stats to anon, authenticated;
revoke insert, update, delete, truncate, references, trigger
  on table public.site_stats from public, anon, authenticated;
revoke all on table public.site_view_sessions from public, anon, authenticated;

create or replace function public.increment_site_views(p_session_id uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $function$
declare
  inserted_rows bigint;
  current_total bigint;
begin
  if p_session_id is null then
    raise exception 'A session ID is required';
  end if;

  insert into public.site_view_sessions (session_id)
  values (p_session_id)
  on conflict (session_id) do nothing;
  get diagnostics inserted_rows = row_count;

  if inserted_rows > 0 then
    update public.site_stats
      set total_views = total_views + 1,
          updated_at = pg_catalog.now()
      where id = true
      returning total_views into current_total;
  else
    select total_views into current_total
      from public.site_stats
      where id = true;
  end if;

  return coalesce(current_total, 0);
end;
$function$;

revoke all on function public.increment_site_views(uuid) from public;
grant execute on function public.increment_site_views(uuid) to anon, authenticated;

-- Enable live updates in Supabase Realtime when the publication is available.
do $publication$
begin
  if exists (
    select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime'
  ) and not exists (
    select 1 from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_stats'
  ) then
    execute 'alter publication supabase_realtime add table public.site_stats';
  end if;
end;
$publication$;
