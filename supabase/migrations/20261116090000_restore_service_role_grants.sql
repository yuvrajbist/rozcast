-- Restored projects may have tables created without service_role privileges.
-- BYPASSRLS bypasses row policies, but does not grant access to the tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.profiles,
  public.briefings,
  public.articles,
  public.briefing_requests,
  public.curation_events
to service_role;
