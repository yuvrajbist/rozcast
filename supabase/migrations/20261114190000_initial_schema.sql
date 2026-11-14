create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  plan text not null default 'free'
    check (plan in ('free', 'standard', 'paid')),
  preferred_language text not null default 'English'
    check (preferred_language in ('English', 'Hindi', 'Hinglish')),
  preferred_duration text not null default '5 min'
    check (preferred_duration in ('5 min', '10 min', '30 min')),
  preferred_topics text[] not null default '{}',
  taste_profile jsonb not null default '{}'::jsonb,
  feature_flags jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.briefings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  cache_key text,
  briefing_date date not null default ((timezone('Asia/Kolkata', now()))::date),
  scope text not null default 'personalized'
    check (scope in ('shared', 'personalized')),
  status text not null default 'ready'
    check (status in ('queued', 'generating', 'ready', 'failed')),
  title text not null,
  summary text,
  script text,
  audio_url text,
  duration integer not null check (duration > 0),
  language text not null
    check (language in ('English', 'Hindi', 'Hinglish')),
  topics text[] not null default '{}',
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shared_briefing_has_no_owner check (
    scope <> 'shared' or user_id is null
  ),
  constraint personalized_briefing_has_owner check (
    scope <> 'personalized' or user_id is not null
  )
);

create unique index briefings_cache_key_unique
  on public.briefings (cache_key)
  where cache_key is not null;

create index briefings_user_generated_at_idx
  on public.briefings (user_id, generated_at desc);

create index briefings_date_status_idx
  on public.briefings (briefing_date, status);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  briefing_id uuid not null references public.briefings (id) on delete cascade,
  external_id text,
  title text not null,
  source text,
  url text,
  summary text,
  published_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index articles_briefing_id_idx
  on public.articles (briefing_id, sort_order);

create table public.briefing_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  briefing_id uuid references public.briefings (id) on delete set null,
  cache_key text not null,
  status text not null default 'queued'
    check (status in ('queued', 'generating', 'ready', 'failed')),
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, cache_key)
);

create index briefing_requests_briefing_id_idx
  on public.briefing_requests (briefing_id);

create table public.curation_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  article_id uuid references public.articles (id) on delete set null,
  topic text,
  source text,
  action text not null
    check (action in ('interested', 'not_interested', 'listened', 'skipped')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index curation_events_user_created_at_idx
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

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger briefings_set_updated_at
before update on public.briefings
for each row execute function public.set_updated_at();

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
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.briefings enable row level security;
alter table public.articles enable row level security;
alter table public.briefing_requests enable row level security;
alter table public.curation_events enable row level security;

create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can read accessible briefings"
on public.briefings for select
to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1
    from public.briefing_requests
    where briefing_requests.briefing_id = briefings.id
      and briefing_requests.user_id = (select auth.uid())
  )
);

create policy "Users can read articles from accessible briefings"
on public.articles for select
to authenticated
using (
  exists (
    select 1
    from public.briefings
    where briefings.id = articles.briefing_id
      and (
        briefings.user_id = (select auth.uid())
        or exists (
          select 1
          from public.briefing_requests
          where briefing_requests.briefing_id = briefings.id
            and briefing_requests.user_id = (select auth.uid())
        )
      )
  )
);

create policy "Users can read their own briefing requests"
on public.briefing_requests for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own briefing requests"
on public.briefing_requests for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and briefing_id is null
  and status = 'queued'
  and error_message is null
);

create policy "Users can read their own curation events"
on public.curation_events for select
to authenticated
using ((select auth.uid()) = user_id);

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

create policy "Public can read briefing audio"
on storage.objects for select
to public
using (bucket_id = 'briefings');
