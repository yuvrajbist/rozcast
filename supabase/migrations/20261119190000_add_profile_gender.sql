alter table public.profiles
  add column gender text
  check (gender in ('male', 'female', 'other', 'prefer_not_to_say'));

update public.profiles as profile
set full_name = case
      when nullif(profile.full_name, '') is null and jsonb_typeof(account.raw_user_meta_data -> 'full_name') = 'string'
        then account.raw_user_meta_data ->> 'full_name'
      else profile.full_name
    end,
    gender = case when account.raw_user_meta_data ->> 'gender' in ('male', 'female', 'other', 'prefer_not_to_say')
      then account.raw_user_meta_data ->> 'gender'
    end
from auth.users as account
where profile.id = account.id
  and (
    (nullif(profile.full_name, '') is null and jsonb_typeof(account.raw_user_meta_data -> 'full_name') = 'string')
    or account.raw_user_meta_data ->> 'gender' in ('male', 'female', 'other', 'prefer_not_to_say')
  );

grant update (gender) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, gender)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url',
    case when new.raw_user_meta_data ->> 'gender' in ('male', 'female', 'other', 'prefer_not_to_say')
      then new.raw_user_meta_data ->> 'gender'
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;
