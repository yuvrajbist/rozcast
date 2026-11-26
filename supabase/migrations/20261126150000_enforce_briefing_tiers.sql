alter table public.profiles drop constraint if exists profiles_plan_check;
-- Standard accounts previously had access to personalized editions.
update public.profiles set plan = 'paid' where plan = 'standard';
update public.profiles set plan = 'free' where plan not in ('free', 'paid');
update public.profiles set preferred_duration = '5 min'
where preferred_duration not in ('5 min', '10 min', '30 min');
alter table public.profiles
  add constraint profiles_plan_check check (plan in ('free', 'paid')),
  add constraint profiles_preferred_duration_check
    check (preferred_duration in ('5 min', '10 min', '30 min'));

revoke update on public.profiles from public, anon, authenticated;
revoke update (plan) on public.profiles from public, anon, authenticated;
grant update (full_name, avatar_url, gender, preferred_language, preferred_duration,
  preferred_topics, onboarding_completed) on public.profiles to authenticated;

drop policy if exists "Users can read accessible briefings" on public.briefings;
create policy "Users can read accessible briefings"
on public.briefings for select to authenticated
using (
  (scope = 'shared' and status = 'ready' and duration = 300 and cardinality(topics) = 1)
  or (
    scope = 'personalized' and user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()) and plan = 'paid')
  )
);

drop policy if exists "Users can read articles from accessible briefings" on public.articles;
create policy "Users can read articles from accessible briefings"
on public.articles for select to authenticated
using (
  exists (
    select 1 from public.briefings
    where briefings.id = articles.briefing_id and briefings.status = 'ready'
  )
);

update storage.buckets set public = false where id = 'briefings';
drop policy if exists "Public can read briefing audio" on storage.objects;
-- Restrictive so another storage policy cannot expose paid or unfinished audio.
create policy "Briefing audio is served by the app"
on storage.objects as restrictive for select to public
using (bucket_id <> 'briefings');

create index if not exists profiles_paid_briefing_idx
  on public.profiles (id) where plan = 'paid' and onboarding_completed;
