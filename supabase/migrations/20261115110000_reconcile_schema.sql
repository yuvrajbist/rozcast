create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  plan text not null default 'free',
  preferred_language text not null default 'English',
  preferred_duration text not null default '5 min',
  preferred_topics text[] not null default '{}',
  taste_profile jsonb not null default '{}'::jsonb,
  feature_flags jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists plan text default 'free',
  add column if not exists preferred_language text default 'English',
  add column if not exists preferred_duration text default '5 min',
  add column if not exists preferred_topics text[] default '{}',
  add column if not exists taste_profile jsonb default '{}'::jsonb,
  add column if not exists feature_flags jsonb default '{}'::jsonb,
  add column if not exists onboarding_completed boolean default false,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

update public.profiles
set
  plan = coalesce(plan, 'free'),
  preferred_language = coalesce(preferred_language, 'English'),
  preferred_duration = coalesce(preferred_duration, '5 min'),
  preferred_topics = coalesce(preferred_topics, '{}'),
  taste_profile = coalesce(taste_profile, '{}'::jsonb),
  feature_flags = coalesce(feature_flags, '{}'::jsonb),
  onboarding_completed = coalesce(onboarding_completed, false),
  created_at = coalesce(created_at, now()),
  updated_at = coalesce(updated_at, now());

alter table public.profiles
  alter column plan set default 'free',
  alter column plan set not null,
  alter column preferred_language set default 'English',
  alter column preferred_language set not null,
  alter column preferred_duration set default '5 min',
  alter column preferred_duration set not null,
  alter column preferred_topics set default '{}',
  alter column preferred_topics set not null,
  alter column taste_profile set default '{}'::jsonb,
  alter column taste_profile set not null,
  alter column feature_flags set default '{}'::jsonb,
  alter column feature_flags set not null,
  alter column onboarding_completed set default false,
  alter column onboarding_completed set not null,
  alter column created_at set default now(),
  alter column created_at set not null,
  alter column updated_at set default now(),
  alter column updated_at set not null;

create table if not exists public.briefings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  cache_key text,
  briefing_date date not null default ((timezone('Asia/Kolkata', now()))::date),
  scope text not null default 'personalized',
  status text not null default 'ready',
  title text not null,
  summary text,
  script text,
  audio_url text,
  duration integer not null default 300,
  language text not null default 'English',
  topics text[] not null default '{}',
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.briefings
  add column if not exists cache_key text,
  add column if not exists briefing_date date default ((timezone('Asia/Kolkata', now()))::date),
  add column if not exists scope text default 'personalized',
  add column if not exists status text default 'ready',
  add column if not exists summary text,
  add column if not exists script text,
  add column if not exists audio_url text,
  add column if not exists duration integer default 300,
  add column if not exists language text default 'English',
  add column if not exists topics text[] default '{}',
  add column if not exists error_message text,
  add column if not exists metadata jsonb default '{}'::jsonb,
  add column if not exists generated_at timestamptz,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.briefings alter column user_id drop not null;

update public.briefings
set
  briefing_date = coalesce(
    briefing_date,
    (timezone('Asia/Kolkata', coalesce(generated_at, now())))::date
  ),
  scope = case when user_id is null then 'shared' else 'personalized' end,
  status = coalesce(status, 'ready'),
  duration = coalesce(duration, 300),
  language = coalesce(language, 'English'),
  topics = coalesce(topics, '{}'),
  metadata = coalesce(metadata, '{}'::jsonb),
  created_at = coalesce(created_at, generated_at, now()),
  updated_at = coalesce(updated_at, generated_at, now());

alter table public.briefings
  alter column briefing_date set default ((timezone('Asia/Kolkata', now()))::date),
  alter column briefing_date set not null,
  alter column scope set default 'personalized',
  alter column scope set not null,
  alter column status set default 'ready',
  alter column status set not null,
  alter column duration set default 300,
  alter column duration set not null,
  alter column language set default 'English',
  alter column language set not null,
  alter column topics set default '{}',
  alter column topics set not null,
  alter column metadata set default '{}'::jsonb,
  alter column metadata set not null,
  alter column created_at set default now(),
  alter column created_at set not null,
  alter column updated_at set default now(),
  alter column updated_at set not null;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  briefing_id uuid references public.briefings (id) on delete cascade,
  external_id text,
  title text not null,
  source text,
  url text,
  summary text,
  published_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.articles
  add column if not exists briefing_id uuid references public.briefings (id) on delete cascade,
  add column if not exists external_id text,
  add column if not exists source text,
  add column if not exists url text,
  add column if not exists summary text,
  add column if not exists published_at timestamptz,
  add column if not exists sort_order integer default 0,
  add column if not exists created_at timestamptz default now();

update public.articles
set
  sort_order = coalesce(sort_order, 0),
  created_at = coalesce(created_at, now());

alter table public.articles
  alter column sort_order set default 0,
  alter column sort_order set not null,
  alter column created_at set default now(),
  alter column created_at set not null;

create table if not exists public.briefing_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  briefing_id uuid references public.briefings (id) on delete set null,
  cache_key text not null,
  status text not null default 'queued',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, cache_key)
);

create table if not exists public.curation_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  article_id uuid references public.articles (id) on delete set null,
  topic text,
  source text,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_plan_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_plan_check
      check (plan in ('free', 'standard', 'paid')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'briefings_cache_key_key'
      and conrelid = 'public.briefings'::regclass
  ) then
    alter table public.briefings
      add constraint briefings_cache_key_key unique (cache_key);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'briefings_scope_check'
      and conrelid = 'public.briefings'::regclass
  ) then
    alter table public.briefings
      add constraint briefings_scope_check
      check (scope in ('shared', 'personalized')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'briefings_status_check'
      and conrelid = 'public.briefings'::regclass
  ) then
    alter table public.briefings
      add constraint briefings_status_check
      check (status in ('queued', 'generating', 'ready', 'failed')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'briefings_owner_scope_check'
      and conrelid = 'public.briefings'::regclass
  ) then
    alter table public.briefings
      add constraint briefings_owner_scope_check
      check (
        (scope = 'shared' and user_id is null)
        or (scope = 'personalized' and user_id is not null)
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'briefing_requests_status_check'
      and conrelid = 'public.briefing_requests'::regclass
  ) then
    alter table public.briefing_requests
      add constraint briefing_requests_status_check
      check (status in ('queued', 'generating', 'ready', 'failed'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'curation_events_action_check'
      and conrelid = 'public.curation_events'::regclass
  ) then
    alter table public.curation_events
      add constraint curation_events_action_check
      check (action in ('interested', 'not_interested', 'listened', 'skipped'));
  end if;
end;
$$;

drop index if exists public.briefings_cache_key_unique;

create index if not exists briefings_user_generated_at_idx
  on public.briefings (user_id, generated_at desc);
create index if not exists briefings_date_status_idx
  on public.briefings (briefing_date, status);
create index if not exists articles_briefing_id_idx
  on public.articles (briefing_id, sort_order);
create index if not exists briefing_requests_briefing_id_idx
  on public.briefing_requests (briefing_id);
create index if not exists curation_events_user_created_at_idx
  on public.curation_events (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists briefings_set_updated_at on public.briefings;
create trigger briefings_set_updated_at
before update on public.briefings
for each row execute function public.set_updated_at();

drop trigger if exists briefing_requests_set_updated_at
on public.briefing_requests;
create trigger briefing_requests_set_updated_at
before update on public.briefing_requests
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.briefings enable row level security;
alter table public.articles enable row level security;
alter table public.briefing_requests enable row level security;
alter table public.curation_events enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Users can read accessible briefings" on public.briefings;
create policy "Users can read accessible briefings"
on public.briefings for select
to authenticated
using (
  (scope = 'shared' and status = 'ready')
  or user_id = (select auth.uid())
  or exists (
    select 1
    from public.briefing_requests
    where briefing_requests.briefing_id = briefings.id
      and briefing_requests.user_id = (select auth.uid())
  )
);

drop policy if exists "Users can read articles from accessible briefings"
on public.articles;
create policy "Users can read articles from accessible briefings"
on public.articles for select
to authenticated
using (
  exists (
    select 1
    from public.briefings
    where briefings.id = articles.briefing_id
      and (
        (briefings.scope = 'shared' and briefings.status = 'ready')
        or briefings.user_id = (select auth.uid())
        or exists (
          select 1
          from public.briefing_requests
          where briefing_requests.briefing_id = briefings.id
            and briefing_requests.user_id = (select auth.uid())
        )
      )
  )
);

drop policy if exists "Users can read their own briefing requests"
on public.briefing_requests;
create policy "Users can read their own briefing requests"
on public.briefing_requests for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own briefing requests"
on public.briefing_requests;
create policy "Users can create their own briefing requests"
on public.briefing_requests for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and briefing_id is null
  and status = 'queued'
  and error_message is null
);

drop policy if exists "Users can read their own curation events"
on public.curation_events;
create policy "Users can read their own curation events"
on public.curation_events for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own curation events"
on public.curation_events;
create policy "Users can create their own curation events"
on public.curation_events for insert
to authenticated
with check ((select auth.uid()) = user_id);

revoke update on public.profiles from authenticated;
grant update (
  full_name,
  avatar_url,
  preferred_language,
  preferred_duration,
  preferred_topics,
  onboarding_completed
) on public.profiles to authenticated;

grant select on public.profiles to authenticated;
grant select on public.briefings to authenticated;
grant select on public.articles to authenticated;
grant select, insert on public.briefing_requests to authenticated;
grant select, insert on public.curation_events to authenticated;

insert into storage.buckets (id, name, public)
values ('briefings', 'briefings', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public can read briefing audio" on storage.objects;
create policy "Public can read briefing audio"
on storage.objects for select
to public
using (bucket_id = 'briefings');
