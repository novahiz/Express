-- Repairs the minimum DB schema needed for Auth flows:
-- - Signup trigger: public.handle_new_user() on auth.users insert
-- - Session hydration: public.get_current_profile()
--
-- Safe to run multiple times (idempotent).

-- 1) Ensure required columns exist on public.profiles
alter table if exists public.profiles
  add column if not exists display_id text,
  add column if not exists user_type text,
  add column if not exists balance numeric default 0,
  add column if not exists city text,
  add column if not exists country text,
  add column if not exists gender text,
  add column if not exists ifu text;

-- Backfill user_type when possible.
update public.profiles
set user_type = coalesce(user_type, role::text, 'client')
where user_type is null;

-- 2) Email existence helper retained for internal/backoffice workflows
create or replace function public.check_email_account_exists(candidate_email text)
returns table(email_exists boolean)
language sql
security definer
set search_path = public
as $$
  select
    exists (
      select 1
      from auth.users
      where lower(email) = lower(candidate_email)
    ) as email_exists;
$$;

-- 3) Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_display_id text;
  candidate_role text;
begin
  new_display_id := 'REF-' || upper(substring(replace(new.id::text, '-', ''), 1, 8));

  candidate_role := coalesce(new.raw_user_meta_data->>'role', new.raw_user_meta_data->>'user_type', 'client');
  if candidate_role not in ('client', 'enterprise', 'agent', 'driver', 'livreur') then
    candidate_role := 'client';
  end if;

  insert into public.profiles (id, display_id, full_name, phone, avatar_url, role, user_type, city, country, gender, ifu, balance, created_at)
  values (
    new.id,
    new_display_id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Utilisateur'),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'avatar_url',
    candidate_role::text::public.user_role,
    coalesce(new.raw_user_meta_data->>'user_type', candidate_role, 'client'),
    new.raw_user_meta_data->>'city',
    coalesce(new.raw_user_meta_data->>'country', 'Bénin'),
    new.raw_user_meta_data->>'gender',
    new.raw_user_meta_data->>'ifu',
    0,
    timezone('utc'::text, now())
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    phone = coalesce(excluded.phone, public.profiles.phone),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    role = excluded.role,
    user_type = coalesce(excluded.user_type, public.profiles.user_type),
    city = coalesce(excluded.city, public.profiles.city),
    country = coalesce(excluded.country, public.profiles.country),
    gender = coalesce(excluded.gender, public.profiles.gender),
    ifu = coalesce(excluded.ifu, public.profiles.ifu);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) Atomic profile retrieval used by the mobile app
create or replace function public.get_current_profile()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_data record;
  user_email text;
begin
  select email into user_email from auth.users where id = auth.uid();
  select * into profile_data from public.profiles where id = auth.uid();

  if profile_data.id is null then
    return json_build_object(
      'id', auth.uid(),
      'email', user_email,
      'role', 'client',
      'is_new', true
    );
  end if;

  return json_build_object(
    'id', profile_data.id,
    'email', user_email,
    'full_name', profile_data.full_name,
    'display_id', profile_data.display_id,
    'role', coalesce(profile_data.user_type, profile_data.role::text, 'client'),
    'balance', coalesce(profile_data.balance, 0),
    'avatar_url', profile_data.avatar_url,
    'city', profile_data.city,
    'country', profile_data.country,
    'gender', profile_data.gender,
    'ifu', profile_data.ifu,
    'is_new', false
  );
end;
$$;

grant execute on function public.get_current_profile() to authenticated;
