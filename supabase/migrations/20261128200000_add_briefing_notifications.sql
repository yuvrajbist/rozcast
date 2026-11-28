create table public.briefing_notifications (
  briefing_id uuid primary key references public.briefings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

alter table public.briefing_notifications enable row level security;
revoke all on public.briefing_notifications from public, anon, authenticated;
grant select, update (read_at) on public.briefing_notifications to authenticated;

create policy "Users can read their playable briefing notifications"
on public.briefing_notifications for select to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.briefings
    where briefings.id = briefing_notifications.briefing_id
      and scope = 'personalized' and status = 'ready' and audio_url is not null
  )
);

create policy "Users can mark their briefing notifications read"
on public.briefing_notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and read_at is not null);

create index briefing_notifications_inbox_idx
on public.briefing_notifications (user_id, read_at desc, created_at desc, briefing_id);

create function public.notify_when_briefing_ready()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.briefing_notifications (briefing_id, user_id, title)
  values (new.id, new.user_id, new.title)
  on conflict (briefing_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.notify_when_briefing_ready() from public, anon, authenticated;

create trigger notify_when_briefing_ready
after insert or update of status, audio_url on public.briefings
for each row when (
  new.scope = 'personalized' and new.user_id is not null
  and new.status = 'ready' and new.audio_url is not null
)
execute function public.notify_when_briefing_ready();
