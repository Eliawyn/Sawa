-- Sawa: Supabase schema, version 1.
-- Amounts in cents (integers). Shares in whole percent.
-- No user-facing text here: default labels are null or keys that the app translates,
-- and errors are snake_case codes that the app turns into a message.

create schema if not exists private;

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  onboarded_at timestamptz,  -- guided start finished or skipped
  -- Language the app currently shows, kept up to date by the app. Used for server messages.
  locale text not null default 'en' check (locale in ('en', 'fr')),
  timezone text not null default 'Europe/Brussels',
  -- Summary of the coming month: local day and hour to send it.
  monthly_summary boolean not null default true,
  reminder_day smallint not null default 25 check (reminder_day between 1 and 28),
  reminder_hour smallint not null default 9 check (reminder_hour between 0 and 23),
  -- Expenses that come back every 6 months or more: automatic reminder.
  long_reminders boolean not null default true,
  long_reminder_days smallint not null default 7 check (long_reminder_days between 1 and 7),
  -- The partner added a shared expense.
  shared_expense_notice boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text check (length(trim(name)) > 0),  -- null = default label, translated by the app
  created_at timestamptz not null default now()
);

-- A person belongs to one household only; two members at most
-- (checked in join_household).
create table public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  target_share smallint not null default 50 check (target_share between 0 and 100),
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table public.household_invites (
  code text primary key,
  household_id uuid not null references public.households (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days'
);
create index on public.household_invites (household_id);
create index on public.household_invites (created_by);

-- Personal account: owner_id is set. Joint account: household_id is set.
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  name text check (length(trim(name)) > 0),  -- null = default label, translated by the app
  owner_id uuid references public.profiles (id) on delete cascade,
  household_id uuid references public.households (id) on delete cascade,
  currency char(3) not null default 'EUR',
  balance_cents bigint,            -- balance typed in by hand
  balance_updated_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(owner_id, household_id) = 1)
);
create index on public.accounts (owner_id);
create index on public.accounts (household_id);

-- default_key: set on the categories created at sign-up. While name is null, the app shows
-- the translation of default_key; renaming the category fills name.
-- icon: name in the Phosphor library. color: hue name, resolved by the theme.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  default_key text check (default_key in ('housing', 'transport', 'energy', 'telecom',
    'subscriptions', 'groceries', 'sport', 'savings', 'contribution', 'income', 'health', 'other')),
  name text check (length(trim(name)) > 0),
  icon text not null,
  color text not null check (color in ('blue', 'orange', 'yellow', 'cyan', 'lime', 'green',
    'pink', 'teal', 'gray', 'emerald', 'red', 'beige')),
  created_at timestamptz not null default now(),
  check (num_nonnulls(name, default_key) >= 1),
  unique (owner_id, default_key)
);
create index on public.categories (owner_id);

-- Every planned movement: expenses, savings, contributions and income.
create table public.movements (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  -- Set by the trigger: person who added the expense.
  created_by uuid references public.profiles (id) on delete set null,
  -- Set by the trigger: owner of the debited account, null for the joint account.
  paid_by uuid references public.profiles (id) on delete cascade,
  -- Null = private expense. Set = visible to both members.
  household_id uuid references public.households (id) on delete cascade,
  -- Previous version, when the amount changed: used to show the trend.
  previous_id uuid references public.movements (id) on delete set null,
  -- Typed by the user, never translated. Null for a contribution: the app builds its label.
  name text check (length(trim(name)) > 0),
  category_id uuid references public.categories (id) on delete set null,
  -- 'income' = money received on the account (salary, benefits).
  -- 'contribution' = transfer from a personal account to the household's joint account:
  -- outgoing for the personal account, income for the joint account.
  kind text not null default 'expense' check (kind in ('expense', 'saving', 'contribution', 'income')),
  amount_cents integer not null check (amount_cents > 0),
  -- Week = 1 week, month = 1 month, 3 months = 3 month, 6 months = 6 month, year = 1 year.
  every smallint not null default 1 check (every > 0),
  unit text not null check (unit in ('week', 'month', 'year')),
  first_date date not null,        -- starting point for computing occurrences
  valid_from date,                 -- if set: ignore occurrences before this date
  last_date date,
  -- Null = household target. 100% for one person is allowed. Otherwise {"<user_id>": 60, "<user_id>": 40}.
  split jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (name is not null or kind = 'contribution'),
  check (last_date is null or last_date >= first_date),
  check (kind <> 'contribution' or (household_id is not null and paid_by is not null)),
  check (split is null or (household_id is not null and kind in ('expense', 'saving')))
);
create index on public.movements (account_id);
create index on public.movements (paid_by);
create index on public.movements (household_id);
create index on public.movements (created_by);
create index on public.movements (category_id);
create index on public.movements (previous_id);

-- Personal reminder setting for an expense. No row: default setting
-- (reminder if the expense comes back every 6 months or more, otherwise none).
create table public.movement_reminders (
  movement_id uuid not null references public.movements (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  enabled boolean not null default true,
  days_before smallint not null default 7 check (days_before between 1 and 7),
  primary key (movement_id, user_id)
);
create index on public.movement_reminders (user_id);

-- Phones that receive notifications (Expo token).
-- Stays empty until notifications are enabled in the app.
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index on public.push_tokens (user_id);

-- Server log: prevents sending the same message twice.
-- dedupe_key: '2027-01' for a summary, '<movement_id>:2027-01-20' for an occurrence,
-- '<movement_id>' for an added shared expense.
create table public.notification_log (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('monthly_summary', 'expense_due', 'shared_expense')),
  dedupe_key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, kind, dedupe_key)
);

-- ---------------------------------------------------------------- internal functions

create function private.is_member(hid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.household_members
    where household_id = hid and user_id = (select auth.uid())
  );
$$;

create function private.shares_household(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.household_members me
    join public.household_members them using (household_id)
    where me.user_id = (select auth.uid()) and them.user_id = other
  );
$$;

-- Keeps movements consistent with the debited account.
create function private.check_movement() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  acc public.accounts;
  prev public.movements;
  shared_version boolean := false;
begin
  select * into acc from public.accounts where id = new.account_id;

  if new.previous_id is not null then
    select * into prev from public.movements where id = new.previous_id;
    if prev.account_id is distinct from new.account_id then
      raise exception 'previous_version_other_account' using errcode = '23514';
    end if;
    -- Either member can continue a shared expense, even one paid by the other.
    shared_version := prev.household_id is not null
      and prev.household_id is not distinct from new.household_id
      and private.is_member(prev.household_id);
  end if;

  if (tg_op = 'INSERT' or new.account_id is distinct from old.account_id)
     and auth.uid() is not null
     and acc.owner_id is distinct from auth.uid()
     and not shared_version
     and not (acc.household_id is not null and private.is_member(acc.household_id)) then
    raise exception 'account_not_allowed' using errcode = '42501';
  end if;

  new.created_by := case when tg_op = 'INSERT' then auth.uid() else old.created_by end;
  new.paid_by := acc.owner_id;
  if acc.household_id is not null then
    new.household_id := acc.household_id;
  elsif new.household_id is not null and not exists (
    select 1 from public.household_members
    where household_id = new.household_id and user_id = acc.owner_id
  ) then
    raise exception 'account_not_in_household' using errcode = '23514';
  end if;

  -- Only one's own categories can be chosen, or the previous one kept.
  if new.category_id is not null and auth.uid() is not null
     and not (shared_version and new.category_id is not distinct from prev.category_id)
     and (tg_op = 'INSERT' or new.category_id is distinct from old.category_id)
     and not exists (
       select 1 from public.categories where id = new.category_id and owner_id = auth.uid()
     ) then
    raise exception 'category_not_allowed' using errcode = '42501';
  end if;

  if new.split is not null then
    if jsonb_typeof(new.split) <> 'object'
       or exists (
         select 1 from jsonb_each(new.split) s
         where jsonb_typeof(s.value) <> 'number'
            or s.value::numeric not between 0 and 100
            or not exists (
              select 1 from public.household_members m
              where m.household_id = new.household_id and m.user_id::text = s.key
            )
       )
       or (select coalesce(sum(value::numeric), 0) from jsonb_each(new.split)) <> 100 then
      raise exception 'split_must_total_100' using errcode = '23514';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;
create trigger check_movement before insert or update on public.movements
  for each row execute function private.check_movement();

-- An expense that became private again only keeps the reminders of the person paying it.
create function private.clean_reminders() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.movement_reminders
  where movement_id = new.id and user_id is distinct from new.paid_by;
  return null;
end;
$$;
create trigger clean_reminders after update on public.movements
  for each row when (old.household_id is not null and new.household_id is null)
  execute function private.clean_reminders();

-- A new version keeps the reminders each person set.
create function private.copy_reminders() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.movement_reminders (movement_id, user_id, enabled, days_before)
  select new.id, user_id, enabled, days_before
  from public.movement_reminders
  where movement_id = new.previous_id
    and (new.household_id is not null or user_id = new.paid_by);
  return null;
end;
$$;
create trigger copy_reminders after insert on public.movements
  for each row when (new.previous_id is not null)
  execute function private.copy_reminders();

-- A profile, a personal account and the default categories for every sign-up.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, locale, display_name)
  values (new.id,
    -- The app sends its language at email sign-up, and updates it after a Google sign-in.
    case when new.raw_user_meta_data ->> 'locale' in ('en', 'fr')
      then new.raw_user_meta_data ->> 'locale' else 'en' end,
    coalesce(
    new.raw_user_meta_data ->> 'display_name',  -- email sign-up
    new.raw_user_meta_data ->> 'given_name',    -- Google, if provided
    new.raw_user_meta_data ->> 'full_name',     -- Google
    new.raw_user_meta_data ->> 'name',
    ''));
  insert into public.accounts (owner_id) values (new.id);
  insert into public.categories (owner_id, default_key, icon, color) values
    (new.id, 'housing', 'house', 'blue'),
    (new.id, 'transport', 'car', 'orange'),
    (new.id, 'energy', 'lightning', 'yellow'),
    (new.id, 'telecom', 'wifi-high', 'cyan'),
    (new.id, 'subscriptions', 'play-circle', 'lime'),
    (new.id, 'groceries', 'basket', 'green'),
    (new.id, 'sport', 'barbell', 'pink'),
    (new.id, 'savings', 'piggy-bank', 'teal'),
    (new.id, 'contribution', 'arrows-left-right', 'gray'),
    (new.id, 'income', 'coins', 'emerald'),
    (new.id, 'health', 'heartbeat', 'red'),
    (new.id, 'other', 'dots-three', 'beige');
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------- functions called by the app

-- Creates the household and its joint account, and returns its id.
create function public.create_household(household_name text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
begin
  if auth.uid() is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  insert into public.households (name) values (household_name) returning id into hid;
  insert into public.household_members (household_id, user_id) values (hid, auth.uid());
  insert into public.accounts (household_id) values (hid);
  return hid;
end;
$$;

-- Single-use code, valid for 7 days. A new code cancels the old one.
create function public.create_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
  new_code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
begin
  select household_id into hid from public.household_members where user_id = auth.uid();
  if hid is null then
    raise exception 'no_household' using errcode = 'P0002';
  end if;
  delete from public.household_invites where household_id = hid;
  insert into public.household_invites (code, household_id, created_by)
  values (new_code, hid, auth.uid());
  return new_code;
end;
$$;

create function public.join_household(invite_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
begin
  if auth.uid() is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  delete from public.household_invites
  where code = upper(trim(invite_code)) and expires_at > now()
  returning household_id into hid;
  if hid is null then
    raise exception 'invite_invalid_or_expired' using errcode = 'P0002';
  end if;
  perform 1 from public.households where id = hid for update;
  if (select count(*) from public.household_members where household_id = hid) >= 2 then
    raise exception 'household_full' using errcode = '23514';
  end if;
  insert into public.household_members (household_id, user_id, target_share)
  select hid, auth.uid(), 100 - target_share
  from public.household_members where household_id = hid;
  return hid;
end;
$$;

-- Sets the household target: my share, the rest for the other person.
create function public.set_target_share(my_share smallint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.household_members m
  set target_share = case when m.user_id = auth.uid() then my_share else 100 - my_share end
  where m.household_id = (select household_id from public.household_members where user_id = auth.uid());
end;
$$;

-- Links this phone to the signed-in person, even if someone else used it before.
create function public.register_push_token(device_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'sign_in_required' using errcode = '42501';
  end if;
  insert into public.push_tokens (token, user_id) values (device_token, auth.uid())
  on conflict (token) do update set user_id = excluded.user_id, updated_at = now();
end;
$$;

-- Changes an amount from a given date: the old version stops the day before,
-- the new one takes over with the same schedule and the same reminders.
create function public.change_amount(movement uuid, new_amount_cents integer, from_date date) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  old public.movements;
  new_id uuid;
begin
  select * into old from public.movements where id = movement for update;
  if old.id is null then
    raise exception 'movement_not_found' using errcode = 'P0002';
  end if;
  if from_date <= coalesce(old.valid_from, old.first_date) or (old.last_date is not null and from_date > old.last_date) then
    raise exception 'date_out_of_range' using errcode = '22023';
  end if;
  insert into public.movements (account_id, household_id, previous_id, name, category_id, kind,
    amount_cents, every, unit, first_date, valid_from, last_date, split)
  values (old.account_id, old.household_id, old.id, old.name, old.category_id,
    old.kind, new_amount_cents, old.every, old.unit, old.first_date, from_date, old.last_date, old.split)
  returning id into new_id;
  update public.movements set last_date = from_date - 1 where id = old.id;
  return new_id;
end;
$$;

-- Leaving the household: my shared expenses become private again, my contributions
-- stop. The household disappears with its last member.
create function public.leave_household() returns void
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
begin
  select household_id into hid from public.household_members where user_id = auth.uid();
  if hid is null then
    return;
  end if;
  delete from public.movements
  where household_id = hid and paid_by = auth.uid() and kind = 'contribution';
  update public.movements set split = null where household_id = hid;
  update public.movements set household_id = null
  where household_id = hid and paid_by = auth.uid();
  delete from public.movement_reminders r
  using public.movements e
  where e.id = r.movement_id and e.household_id = hid and r.user_id = auth.uid();
  delete from public.household_members where user_id = auth.uid();
  delete from public.households h
  where h.id = hid
    and not exists (select 1 from public.household_members where household_id = hid);
end;
$$;

-- ---------------------------------------------------------------- security

alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;  -- no policy: functions only
alter table public.accounts enable row level security;
alter table public.movements enable row level security;
alter table public.categories enable row level security;
alter table public.movement_reminders enable row level security;
alter table public.push_tokens enable row level security;
alter table public.notification_log enable row level security;  -- no policy: server only

create policy "view own and partner profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.shares_household(id));
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "view own household" on public.households
  for select to authenticated using (private.is_member(id));
create policy "rename own household" on public.households
  for update to authenticated using (private.is_member(id)) with check (private.is_member(id));

create policy "view members of own household" on public.household_members
  for select to authenticated using (private.is_member(household_id));

-- The balance of the partner's personal account is never readable.
create policy "manage own and joint accounts" on public.accounts
  for all to authenticated
  using (owner_id = (select auth.uid()) or private.is_member(household_id))
  with check (owner_id = (select auth.uid()) or private.is_member(household_id));

create policy "manage own and household movements" on public.movements
  for all to authenticated
  using (paid_by = (select auth.uid()) or private.is_member(household_id))
  with check (paid_by = (select auth.uid()) or private.is_member(household_id));

-- The partner only sees categories used by a movement visible to them.
create policy "view relevant categories" on public.categories
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or exists (select 1 from public.movements e where e.category_id = categories.id)
  );
create policy "create own categories" on public.categories
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "update own categories" on public.categories
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete own categories" on public.categories
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "manage own reminders" on public.movement_reminders
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.movements e where e.id = movement_id)
  );

create policy "view own phones" on public.push_tokens
  for select to authenticated using (user_id = (select auth.uid()));
create policy "remove own phones" on public.push_tokens
  for delete to authenticated using (user_id = (select auth.uid()));

-- Explicit grants: nothing for signed-out visitors.
revoke all on all tables in schema public from anon, authenticated;
grant select, update on public.profiles, public.households to authenticated;
grant select on public.household_members to authenticated;
grant select, insert, update, delete on public.accounts, public.movements,
  public.movement_reminders, public.categories to authenticated;
grant select, delete on public.push_tokens to authenticated;
-- The sending server (Edge Function).
grant select on all tables in schema public to service_role;
grant insert, delete on public.notification_log to service_role;
grant delete on public.push_tokens to service_role;  -- uninstalled phones

grant usage on schema private to authenticated;
revoke all on all functions in schema private from public;
grant execute on function private.is_member(uuid), private.shares_household(uuid) to authenticated;

revoke all on function public.create_household(text), public.create_invite(),
  public.join_household(text), public.set_target_share(smallint), public.leave_household(),
  public.register_push_token(text), public.change_amount(uuid, integer, date)
  from public, anon;
grant execute on function public.create_household(text), public.create_invite(),
  public.join_household(text), public.set_target_share(smallint), public.leave_household(),
  public.register_push_token(text), public.change_amount(uuid, integer, date)
  to authenticated;
