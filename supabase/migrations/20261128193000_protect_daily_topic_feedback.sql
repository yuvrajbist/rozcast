create policy "Daily briefing topic feedback is written by the server"
on public.curation_events as restrictive
for insert to authenticated
with check (source is distinct from 'daily_briefing_topic');

create index curation_events_daily_topic_latest_idx
on public.curation_events (user_id, topic, created_at desc, id desc)
where source = 'daily_briefing_topic';
