-- App de dépenses fixes : structure Supabase, version 1
-- À placer dans supabase/migrations/ du projet de code.
-- Montants en centimes (entiers). Parts en pourcentage entier.

create schema if not exists private;

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  onboarded_at timestamptz,  -- départ guidé terminé ou passé
  timezone text not null default 'Europe/Brussels',
  -- Résumé du mois suivant : jour et heure locale d'envoi.
  monthly_summary boolean not null default true,
  reminder_day smallint not null default 25 check (reminder_day between 1 and 28),
  reminder_hour smallint not null default 9 check (reminder_hour between 0 and 23),
  -- Dépenses qui reviennent tous les 6 mois ou plus : rappel automatique.
  long_reminders boolean not null default true,
  long_reminder_days smallint not null default 7 check (long_reminder_days between 1 and 7),
  -- Le partenaire a ajouté une dépense partagée.
  shared_expense_notice boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Nous deux',
  created_at timestamptz not null default now()
);

-- Une personne n'appartient qu'à un seul foyer ; deux membres au maximum
-- (vérifié dans join_household).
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

-- Compte perso : owner_id rempli. Compte commun : household_id rempli.
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid references public.profiles (id) on delete cascade,
  household_id uuid references public.households (id) on delete cascade,
  currency char(3) not null default 'EUR',
  balance_cents bigint,            -- solde saisi à la main
  balance_updated_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(owner_id, household_id) = 1)
);
create index on public.accounts (owner_id);
create index on public.accounts (household_id);

-- Icône : nom dans la librairie Phosphor. Couleur : nom de teinte, traduit par le thème.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  icon text not null,
  color text not null check (color in ('blue', 'orange', 'yellow', 'cyan', 'lime', 'green',
    'pink', 'teal', 'gray', 'emerald', 'red', 'beige')),
  created_at timestamptz not null default now()
);
create index on public.categories (owner_id);

-- Tous les mouvements prévus : dépenses, épargne, versements et entrées d'argent.
create table public.movements (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  -- Rempli par le trigger : personne qui a ajouté la dépense.
  created_by uuid references public.profiles (id) on delete set null,
  -- Rempli par le trigger : propriétaire du compte débité, null si compte commun.
  paid_by uuid references public.profiles (id) on delete cascade,
  -- Null = dépense privée. Rempli = visible par les deux membres.
  household_id uuid references public.households (id) on delete cascade,
  -- Version précédente, quand le montant a changé : sert à montrer l'évolution.
  previous_id uuid references public.movements (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  category_id uuid references public.categories (id) on delete set null,
  -- 'income' = argent reçu sur le compte (salaire, allocation).
  -- 'contribution' = versement d'un compte perso vers le compte commun du foyer :
  -- une sortie pour le compte perso, une entrée pour le compte commun.
  kind text not null default 'expense' check (kind in ('expense', 'saving', 'contribution', 'income')),
  amount_cents integer not null check (amount_cents > 0),
  -- Semaine = 1 week, mois = 1 month, 3 mois = 3 month, 6 mois = 6 month, an = 1 year.
  every smallint not null default 1 check (every > 0),
  unit text not null check (unit in ('week', 'month', 'year')),
  first_date date not null,        -- point de départ du calcul des échéances
  valid_from date,                 -- si rempli : ignorer les échéances avant cette date
  last_date date,
  -- Null = objectif du foyer. 100 % pour une seule personne est possible. Sinon {"<user_id>": 60, "<user_id>": 40}.
  split jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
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

-- Réglage personnel du rappel d'une dépense. Sans ligne : réglage par défaut
-- (rappel si la dépense revient tous les 6 mois ou plus, sinon aucun).
create table public.movement_reminders (
  movement_id uuid not null references public.movements (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  enabled boolean not null default true,
  days_before smallint not null default 7 check (days_before between 1 and 7),
  primary key (movement_id, user_id)
);
create index on public.movement_reminders (user_id);

-- Téléphones qui reçoivent les notifications (identifiant Expo).
-- Reste vide tant que les notifications ne sont pas activées dans l'app.
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index on public.push_tokens (user_id);

-- Journal du serveur : empêche d'envoyer deux fois le même message.
-- dedupe_key : '2027-01' pour un résumé, '<movement_id>:2027-01-20' pour une échéance,
-- '<movement_id>' pour une dépense partagée ajoutée.
create table public.notification_log (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('monthly_summary', 'expense_due', 'shared_expense')),
  dedupe_key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, kind, dedupe_key)
);

-- ---------------------------------------------------------------- fonctions internes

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

-- Garde les dépenses cohérentes avec le compte débité.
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
      raise exception 'La version précédente doit être sur le même compte' using errcode = '23514';
    end if;
    -- Chacun peut créer la suite d'une dépense partagée, même payée par l'autre.
    shared_version := prev.household_id is not null
      and prev.household_id is not distinct from new.household_id
      and private.is_member(prev.household_id);
  end if;

  if (tg_op = 'INSERT' or new.account_id is distinct from old.account_id)
     and auth.uid() is not null
     and acc.owner_id is distinct from auth.uid()
     and not shared_version
     and not (acc.household_id is not null and private.is_member(acc.household_id)) then
    raise exception 'Compte non autorisé' using errcode = '42501';
  end if;

  new.created_by := case when tg_op = 'INSERT' then auth.uid() else old.created_by end;
  new.paid_by := acc.owner_id;
  if acc.household_id is not null then
    new.household_id := acc.household_id;
  elsif new.household_id is not null and not exists (
    select 1 from public.household_members
    where household_id = new.household_id and user_id = acc.owner_id
  ) then
    raise exception 'Le compte débité n''appartient pas à ce foyer' using errcode = '23514';
  end if;

  -- On ne choisit que parmi ses propres catégories, ou on garde celle d'avant.
  if new.category_id is not null and auth.uid() is not null
     and not (shared_version and new.category_id is not distinct from prev.category_id)
     and (tg_op = 'INSERT' or new.category_id is distinct from old.category_id)
     and not exists (
       select 1 from public.categories where id = new.category_id and owner_id = auth.uid()
     ) then
    raise exception 'Catégorie non autorisée' using errcode = '42501';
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
      raise exception 'La répartition doit faire 100 %% entre les membres' using errcode = '23514';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;
create trigger check_movement before insert or update on public.movements
  for each row execute function private.check_movement();

-- Une dépense redevenue privée ne garde que les rappels de la personne qui la paie.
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

-- Une nouvelle version garde les rappels réglés par chacun.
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

-- Un profil, un compte perso et les catégories de départ à chaque inscription.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(
    new.raw_user_meta_data ->> 'display_name',  -- inscription par e-mail
    new.raw_user_meta_data ->> 'given_name',    -- Google, si fourni
    new.raw_user_meta_data ->> 'full_name',     -- Google
    new.raw_user_meta_data ->> 'name',
    ''));
  insert into public.accounts (name, owner_id) values ('Mon compte', new.id);
  insert into public.categories (owner_id, name, icon, color) values
    (new.id, 'Logement', 'house', 'blue'),
    (new.id, 'Transport', 'car', 'orange'),
    (new.id, 'Énergie', 'lightning', 'yellow'),
    (new.id, 'Télécom', 'wifi-high', 'cyan'),
    (new.id, 'Abonnements', 'play-circle', 'lime'),
    (new.id, 'Courses', 'basket', 'green'),
    (new.id, 'Sport', 'barbell', 'pink'),
    (new.id, 'Épargne', 'piggy-bank', 'teal'),
    (new.id, 'Versement', 'arrows-left-right', 'gray'),
    (new.id, 'Revenus', 'coins', 'emerald'),
    (new.id, 'Santé', 'heartbeat', 'red'),
    (new.id, 'Autre', 'dots-three', 'beige');
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------- fonctions appelées par l'app

-- Crée le foyer, son compte commun, et renvoie son id.
create function public.create_household(household_name text default 'Nous deux') returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise' using errcode = '42501';
  end if;
  insert into public.households (name) values (household_name) returning id into hid;
  insert into public.household_members (household_id, user_id) values (hid, auth.uid());
  insert into public.accounts (name, household_id) values ('Compte commun', hid);
  return hid;
end;
$$;

-- Code à usage unique, valable 7 jours. Un nouveau code annule l'ancien.
create function public.create_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare
  hid uuid;
  new_code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
begin
  select household_id into hid from public.household_members where user_id = auth.uid();
  if hid is null then
    raise exception 'Aucun foyer' using errcode = 'P0002';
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
    raise exception 'Connexion requise' using errcode = '42501';
  end if;
  delete from public.household_invites
  where code = upper(trim(invite_code)) and expires_at > now()
  returning household_id into hid;
  if hid is null then
    raise exception 'Code invalide ou expiré' using errcode = 'P0002';
  end if;
  perform 1 from public.households where id = hid for update;
  if (select count(*) from public.household_members where household_id = hid) >= 2 then
    raise exception 'Ce foyer est complet' using errcode = '23514';
  end if;
  insert into public.household_members (household_id, user_id, target_share)
  select hid, auth.uid(), 100 - target_share
  from public.household_members where household_id = hid;
  return hid;
end;
$$;

-- Règle l'objectif du foyer : ma part, le reste pour l'autre.
create function public.set_target_share(my_share smallint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.household_members m
  set target_share = case when m.user_id = auth.uid() then my_share else 100 - my_share end
  where m.household_id = (select household_id from public.household_members where user_id = auth.uid());
end;
$$;

-- Associe ce téléphone à la personne connectée, même s'il servait à une autre avant.
create function public.register_push_token(device_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Connexion requise' using errcode = '42501';
  end if;
  insert into public.push_tokens (token, user_id) values (device_token, auth.uid())
  on conflict (token) do update set user_id = excluded.user_id, updated_at = now();
end;
$$;

-- Changer un montant à partir d'une date : l'ancienne version s'arrête la veille,
-- la nouvelle prend la suite avec le même rythme et les mêmes rappels.
create function public.change_amount(movement uuid, new_amount_cents integer, from_date date) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  old public.movements;
  new_id uuid;
begin
  select * into old from public.movements where id = movement for update;
  if old.id is null then
    raise exception 'Dépense introuvable' using errcode = 'P0002';
  end if;
  if from_date <= coalesce(old.valid_from, old.first_date) or (old.last_date is not null and from_date > old.last_date) then
    raise exception 'Date hors de la période de la dépense' using errcode = '22023';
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

-- Quitter le foyer : mes dépenses partagées redeviennent privées, mes versements
-- s'arrêtent. Le foyer disparaît avec son dernier membre.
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

-- ---------------------------------------------------------------- sécurité

alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;  -- aucune règle : fonctions seulement
alter table public.accounts enable row level security;
alter table public.movements enable row level security;
alter table public.categories enable row level security;
alter table public.movement_reminders enable row level security;
alter table public.push_tokens enable row level security;
alter table public.notification_log enable row level security;  -- aucune règle : serveur seulement

create policy "voir son profil et celui de son partenaire" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.shares_household(id));
create policy "modifier son profil" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "voir son foyer" on public.households
  for select to authenticated using (private.is_member(id));
create policy "renommer son foyer" on public.households
  for update to authenticated using (private.is_member(id)) with check (private.is_member(id));

create policy "voir les membres de son foyer" on public.household_members
  for select to authenticated using (private.is_member(household_id));

-- Le solde du compte perso du partenaire n'est jamais lisible.
create policy "gérer ses comptes et le compte commun" on public.accounts
  for all to authenticated
  using (owner_id = (select auth.uid()) or private.is_member(household_id))
  with check (owner_id = (select auth.uid()) or private.is_member(household_id));

create policy "gérer ses dépenses et celles du foyer" on public.movements
  for all to authenticated
  using (paid_by = (select auth.uid()) or private.is_member(household_id))
  with check (paid_by = (select auth.uid()) or private.is_member(household_id));

-- Le partenaire ne voit que les catégories utilisées par un mouvement qu'il peut voir.
create policy "voir les catégories utiles" on public.categories
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or exists (select 1 from public.movements e where e.category_id = categories.id)
  );
create policy "créer ses catégories" on public.categories
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "modifier ses catégories" on public.categories
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "supprimer ses catégories" on public.categories
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "régler ses rappels" on public.movement_reminders
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.movements e where e.id = movement_id)
  );

create policy "voir ses téléphones" on public.push_tokens
  for select to authenticated using (user_id = (select auth.uid()));
create policy "retirer ses téléphones" on public.push_tokens
  for delete to authenticated using (user_id = (select auth.uid()));

-- Droits explicites : rien pour les visiteurs non connectés.
revoke all on all tables in schema public from anon, authenticated;
grant select, update on public.profiles, public.households to authenticated;
grant select on public.household_members to authenticated;
grant select, insert, update, delete on public.accounts, public.movements,
  public.movement_reminders, public.categories to authenticated;
grant select, delete on public.push_tokens to authenticated;
-- Le serveur d'envoi (Edge Function).
grant select on all tables in schema public to service_role;
grant insert, delete on public.notification_log to service_role;
grant delete on public.push_tokens to service_role;  -- téléphones désinstallés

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
