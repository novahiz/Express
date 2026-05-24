-- SUPABASE INITIALIZATION SCRIPT FOR OM Express EXPRESS
-- Execute this in your Supabase SQL Editor

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. TABLES

-- Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_id text unique,
  full_name text,
  phone text,
  role text default 'client',
  account_status text default 'active',
  is_online boolean default false,
  ifu text,
  gender text,
  vehicle_type text,
  user_type text,
  managed_by uuid references public.profiles(id) on delete set null,
  rating decimal(3,2) default 5.0,
  balance decimal(12,2) default 0,
  city text,
  country text default 'Bénin',
  age integer,
  avatar_url text,
  is_verified boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create unique index if not exists idx_profiles_phone_unique
  on public.profiles(phone)
  where phone is not null;

-- Wallet Transactions table
create table if not exists public.wallet_transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount decimal(12,2) not null,
  type text check (type in ('deposit', 'withdrawal', 'payment', 'refund', 'bonus')),
  status text check (status in ('pending', 'completed', 'failed', 'cancelled')) default 'pending',
  description text,
  reference_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders table
create table if not exists public.orders (
  id uuid default uuid_generate_v4() primary key,
  display_id text unique,
  user_id uuid references public.profiles(id) on delete cascade not null,
  agent_id uuid references public.profiles(id) on delete set null,
  service text default 'Standard',
  status text default 'pending',
  type text,
  pickup_address text,
  delivery_address text,
  pickup_contact_name text,
  pickup_contact_phone text,
  delivery_contact_name text,
  delivery_contact_phone text,
  recipient_name text,
  recipient_phone text,
  items_description text,
  item_type text,
  weight text,
  value decimal(12,2) default 0,
  price decimal(10,2),
  price_value decimal(10,2) default 0,
  payment_status text default 'unpaid',
  payment_method text default 'cash',
  payment_time text default 'at_delivery',
  progress decimal(3,2) default 0,
  current_step integer default 1,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.order_tracking (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  step integer not null,
  label text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.agent_locations (
  agent_id uuid references public.profiles(id) on delete cascade primary key,
  latitude decimal(9,6) not null,
  longitude decimal(9,6) not null,
  heading decimal(5,2),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.hubs (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  address text not null,
  latitude decimal(9,6),
  longitude decimal(9,6),
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Addresses table
create table if not exists public.addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null, -- e.g., 'Maison', 'Bureau'
  full_address text not null,
  type text check (type in ('home', 'work', 'other')) default 'other',
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.system_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.enterprise_team_members (
  id uuid default uuid_generate_v4() primary key,
  enterprise_id uuid references public.profiles(id) on delete cascade not null,
  full_name text not null,
  role text not null default 'Collaborateur',
  orders_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.enterprise_documents (
  id uuid default uuid_generate_v4() primary key,
  enterprise_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  doc_type text not null default 'Contrat',
  status text not null default 'En attente',
  file_size text not null default '0 MB',
  file_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.enterprise_pickup_schedules (
  id uuid default uuid_generate_v4() primary key,
  enterprise_id uuid references public.profiles(id) on delete cascade not null,
  day_label text not null,
  time_label text not null,
  location_label text not null,
  status text not null default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.enterprise_order_templates (
  id uuid default uuid_generate_v4() primary key,
  enterprise_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  route_label text not null,
  items_label text not null,
  frequency_label text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.agent_notifications (
  id uuid default uuid_generate_v4() primary key,
  agent_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  body text not null,
  type text not null default 'job',
  is_read boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.agent_status (
  agent_id uuid references public.profiles(id) on delete cascade primary key,
  is_online boolean not null default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.agent_chat_messages (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  sender_role text not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.manager_disputes (
  id uuid default uuid_generate_v4() primary key,
  manager_id uuid references public.profiles(id) on delete cascade not null,
  order_id uuid references public.orders(id) on delete set null,
  title text not null,
  description text,
  reporter_name text not null,
  reporter_role text not null default 'client',
  priority text not null default 'medium',
  status text not null default 'pending',
  resolved_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.admin_audit_logs (
  id uuid default uuid_generate_v4() primary key,
  admin_id uuid references public.profiles(id) on delete cascade not null,
  log_type text not null default 'system',
  action text not null,
  actor_name text not null,
  target_name text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. FUNCTIONS & TRIGGERS

-- Automatically create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
declare
  new_display_id text;
  candidate_role text;
begin
  new_display_id := 'REF-' || upper(substring(replace(new.id::text, '-', ''), 1, 8));

  -- Never allow privilege escalation via user-provided metadata at signup.
  -- Only allow "public" roles; admin/manager roles must be granted server-side.
  candidate_role := COALESCE(new.raw_user_meta_data->>'role', 'client');
  if candidate_role not in ('client', 'enterprise', 'agent', 'driver', 'livreur') then
    candidate_role := 'client';
  end if;

  insert into public.profiles (id, display_id, full_name, phone, role, ifu, gender, user_type, city, country)
  values (
    new.id, 
    new_display_id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Utilisateur'),
    new.raw_user_meta_data->>'phone',
    candidate_role,
    new.raw_user_meta_data->>'ifu',
    new.raw_user_meta_data->>'gender',
    COALESCE(new.raw_user_meta_data->>'user_type', candidate_role, 'client'),
    new.raw_user_meta_data->>'city',
    COALESCE(new.raw_user_meta_data->>'country', 'Bénin')
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create or replace function public.check_signup_conflict(candidate_email text, candidate_phone text)
returns table(email_exists boolean, phone_exists boolean)
language sql
security definer
set search_path = public
as $$
  select
    exists (
      select 1
      from auth.users
      where lower(email) = lower(candidate_email)
    ) as email_exists,
    exists (
      select 1
      from public.profiles
      where phone = candidate_phone
    ) as phone_exists;
$$;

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

-- Re-create trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. RLS POLICIES (Security)

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_tracking enable row level security;
alter table public.agent_locations enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.addresses enable row level security;
alter table public.system_config enable row level security;
alter table public.enterprise_team_members enable row level security;
alter table public.enterprise_documents enable row level security;
alter table public.enterprise_pickup_schedules enable row level security;
alter table public.enterprise_order_templates enable row level security;
alter table public.agent_notifications enable row level security;
alter table public.agent_status enable row level security;
alter table public.agent_chat_messages enable row level security;
alter table public.manager_disputes enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Profiles: Users can only see/edit their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "Managers and admins can view profiles" on public.profiles;
create policy "Managers and admins can view profiles" on public.profiles
for select using (
  exists (
    select 1
    from public.profiles as current_profile
    where current_profile.id = auth.uid()
      and current_profile.user_type in ('manager', 'admin')
  )
);

-- Orders: Users can only see/edit their own orders
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders" on public.orders for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own orders" on public.orders;
create policy "Users can insert own orders" on public.orders for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update assigned or own orders" on public.orders;
create policy "Users can update assigned or own orders" on public.orders
for update using (
  auth.uid() = user_id
  or auth.uid() = agent_id
  or (select user_type from public.profiles where id = auth.uid()) in ('manager', 'admin')
)
with check (
  auth.uid() = user_id
  or auth.uid() = agent_id
  or (select user_type from public.profiles where id = auth.uid()) in ('manager', 'admin')
);

-- Wallet: Users can only see their own transactions
drop policy if exists "Users can view own transactions" on public.wallet_transactions;
create policy "Users can view own transactions" on public.wallet_transactions for select using (auth.uid() = user_id);

-- Addresses: Users can only see/manage their own addresses
drop policy if exists "Users can view own addresses" on public.addresses;
create policy "Users can view own addresses" on public.addresses for select using (auth.uid() = user_id);
drop policy if exists "Users can manage own addresses" on public.addresses;
create policy "Users can manage own addresses" on public.addresses for all using (auth.uid() = user_id);

drop policy if exists "Authenticated users can read system config" on public.system_config;
create policy "Authenticated users can read system config" on public.system_config
for select using (auth.role() = 'authenticated');

drop policy if exists "Admins can manage system config" on public.system_config;
create policy "Admins can manage system config" on public.system_config
for all using (
  exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type = 'admin'
  )
);

drop policy if exists "Enterprise users manage team members" on public.enterprise_team_members;
create policy "Enterprise users manage team members" on public.enterprise_team_members
for all using (auth.uid() = enterprise_id);

drop policy if exists "Enterprise users manage documents" on public.enterprise_documents;
create policy "Enterprise users manage documents" on public.enterprise_documents
for all using (auth.uid() = enterprise_id);

drop policy if exists "Enterprise users manage pickup schedules" on public.enterprise_pickup_schedules;
create policy "Enterprise users manage pickup schedules" on public.enterprise_pickup_schedules
for all using (auth.uid() = enterprise_id);

drop policy if exists "Enterprise users manage order templates" on public.enterprise_order_templates;
create policy "Enterprise users manage order templates" on public.enterprise_order_templates
for all using (auth.uid() = enterprise_id);

drop policy if exists "Agents manage notifications" on public.agent_notifications;
create policy "Agents manage notifications" on public.agent_notifications
for all using (auth.uid() = agent_id);

drop policy if exists "Agents manage status" on public.agent_status;
create policy "Agents manage status" on public.agent_status
for all using (auth.uid() = agent_id);

drop policy if exists "Visible users manage chat" on public.agent_chat_messages;
create policy "Visible users manage chat" on public.agent_chat_messages
for all using (
  exists (
    select 1 from public.orders
    where orders.id = agent_chat_messages.order_id
    and (orders.agent_id = auth.uid() or orders.user_id = auth.uid())
  )
);

drop policy if exists "Users can view tracking for visible orders" on public.order_tracking;
create policy "Users can view tracking for visible orders" on public.order_tracking
for select using (
  exists (
    select 1 from public.orders
    where orders.id = order_tracking.order_id
      and (orders.user_id = auth.uid() or orders.agent_id = auth.uid())
  )
  or (select user_type from public.profiles where id = auth.uid()) in ('manager', 'admin')
);

drop policy if exists "Agents can add tracking to assigned orders" on public.order_tracking;
create policy "Agents can add tracking to assigned orders" on public.order_tracking
for insert with check (
  exists (
    select 1 from public.orders
    where orders.id = order_tracking.order_id
      and orders.agent_id = auth.uid()
  )
  or (select user_type from public.profiles where id = auth.uid()) in ('manager', 'admin')
);

drop policy if exists "Agents manage own location" on public.agent_locations;
create policy "Agents manage own location" on public.agent_locations
for all using (auth.uid() = agent_id)
with check (auth.uid() = agent_id);

drop policy if exists "Users can view assigned agent location" on public.agent_locations;
create policy "Users can view assigned agent location" on public.agent_locations
for select using (
  exists (
    select 1 from public.orders
    where orders.agent_id = agent_locations.agent_id
      and (orders.user_id = auth.uid() or orders.agent_id = auth.uid())
      and orders.status in ('assigned', 'in_progress', 'picked_up')
  )
  or (select user_type from public.profiles where id = auth.uid()) in ('manager', 'admin')
);

drop policy if exists "Managers and admins manage disputes" on public.manager_disputes;
create policy "Managers and admins manage disputes" on public.manager_disputes
for all using (
  manager_id = auth.uid()
  or exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type = 'admin'
  )
);

drop policy if exists "Admins manage audit logs" on public.admin_audit_logs;
create policy "Admins manage audit logs" on public.admin_audit_logs
for all using (
  exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type = 'admin'
  )
);

create or replace function public.manager_finalize_user_creation(
  target_user_id uuid,
  target_full_name text,
  target_phone text,
  target_role text,
  target_city text default null,
  target_gender text default null,
  target_vehicle_type text default null,
  target_ifu text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type in ('manager', 'admin')
  ) then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  update public.profiles
  set
    full_name = coalesce(target_full_name, full_name),
    phone = coalesce(target_phone, phone),
    role = target_role,
    user_type = target_role,
    city = coalesce(target_city, city),
    gender = case when target_role = 'client' then target_gender else gender end,
    vehicle_type = case when target_role = 'agent' then target_vehicle_type else vehicle_type end,
    ifu = case when target_role = 'enterprise' then target_ifu else ifu end,
    managed_by = auth.uid(),
    account_status = case when target_role = 'agent' then 'active' else account_status end
  where id = target_user_id;

  if target_role = 'agent' then
    insert into public.agent_status (agent_id, is_online)
    values (target_user_id, false)
    on conflict (agent_id) do update set is_online = excluded.is_online, updated_at = now();
  end if;

  return json_build_object('success', true);
end;
$$;

create or replace function public.manager_set_agent_status(
  target_agent_id uuid,
  next_status text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type in ('manager', 'admin')
  ) then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  update public.profiles
  set
    account_status = next_status,
    is_online = next_status in ('active', 'busy'),
    managed_by = coalesce(managed_by, auth.uid())
  where id = target_agent_id
    and user_type in ('agent', 'driver', 'livreur');

  insert into public.agent_status (agent_id, is_online)
  values (target_agent_id, next_status in ('active', 'busy'))
  on conflict (agent_id) do update set is_online = excluded.is_online, updated_at = now();

  return json_build_object('success', true);
end;
$$;

create or replace function public.manager_save_system_config(
  config_key text,
  config_value jsonb
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type in ('manager', 'admin')
  ) then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  insert into public.system_config (key, value, updated_at)
  values (config_key, config_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_save_system_config(
  config_key text,
  config_value jsonb
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type = 'admin'
  ) then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  insert into public.system_config (key, value, updated_at)
  values (config_key, config_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();

  insert into public.admin_audit_logs (admin_id, log_type, action, actor_name, metadata)
  values (auth.uid(), 'system', 'Configuration système modifiée', 'Admin', jsonb_build_object('key', config_key));

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_revoke_user_access(
  target_user_id uuid
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  target_name text;
begin
  if not exists (
    select 1
    from public.profiles
    where id = auth.uid() and user_type = 'admin'
  ) then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  select full_name into target_name
  from public.profiles
  where id = target_user_id;

  update public.profiles
  set
    account_status = 'suspended',
    is_online = false
  where id = target_user_id
    and user_type in ('manager', 'agent', 'driver', 'livreur');

  insert into public.admin_audit_logs (admin_id, log_type, action, actor_name, target_name, metadata)
  values (auth.uid(), 'user', 'Accès utilisateur révoqué', 'Admin', target_name, jsonb_build_object('target_user_id', target_user_id));

  return json_build_object('success', true);
end;
$$;

create or replace function public.accept_order_v2(target_order_id uuid, target_agent_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows int;
begin
  if auth.uid() is distinct from target_agent_id
     and (select user_type from public.profiles where id = auth.uid()) not in ('manager', 'admin') then
    return json_build_object('success', false, 'message', 'Action non autorisee');
  end if;

  if (select user_type from public.profiles where id = target_agent_id) not in ('agent', 'driver', 'livreur') then
    return json_build_object('success', false, 'message', 'Profil agent invalide');
  end if;

  update public.orders
  set agent_id = target_agent_id,
      status = 'assigned',
      updated_at = now()
  where id = target_order_id
    and status = 'pending'
    and agent_id is null;

  get diagnostics updated_rows = row_count;

  if updated_rows > 0 then
    return json_build_object('success', true);
  end if;

  return json_build_object('success', false, 'message', 'Commande deja prise ou indisponible');
end;
$$;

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
    'role', profile_data.user_type,
    'balance', profile_data.balance,
    'avatar_url', profile_data.avatar_url,
    'city', profile_data.city,
    'country', profile_data.country,
    'gender', profile_data.gender,
    'ifu', profile_data.ifu,
    'is_new', false
  );
end;
$$;

insert into public.system_config (key, value)
values
  ('commission_rate', '30'),
  ('referral_bonus', '500'),
  ('is_service_open', 'true'),
  ('is_api_enabled', 'true'),
  ('is_mobile_money_enabled', 'true'),
  ('is_cash_enabled', 'true'),
  ('app_services', '[]'),
  ('app_promos', '[]')
on conflict (key) do nothing;

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on all functions in schema public to service_role;
revoke execute on all functions in schema public from anon;
revoke execute on all functions in schema public from authenticated;
grant execute on function public.get_current_profile() to authenticated;
grant execute on function public.accept_order_v2(uuid, uuid) to authenticated;
grant execute on function public.manager_finalize_user_creation(uuid, text, text, text, text, text, text, text) to authenticated;
grant execute on function public.manager_set_agent_status(uuid, text) to authenticated;
grant execute on function public.manager_save_system_config(text, jsonb) to authenticated;
grant execute on function public.admin_save_system_config(text, jsonb) to authenticated;
grant execute on function public.admin_revoke_user_access(uuid) to authenticated;
