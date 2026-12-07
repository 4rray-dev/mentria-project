-- MENTRIA veritabanı şeması (Supabase / PostgreSQL)
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez çalıştır. Tekrar çalıştırmak tabloları SİLER.
-- Ardından demo verisi için seed.sql çalıştırılır (docs/supabase-kurulum.md).
--
-- Güvenlik modeli (RLS):
-- - Her kullanıcı yalnızca kendi akademisinin verisini görür ve değiştirir; süper admin hepsini.
-- - Pasif kullanıcı ya da pasif akademinin kullanıcısı (süper admin hariç) veriye erişemez.
-- - Bildirimleri yalnızca alıcısı görür; davetleri yalnızca akademi yöneticisi ve süper admin.
-- - Kullanıcı kendi rolünü, akademisini, durumunu ve e-postasını değiştiremez.

/* ---------- Temizlik (yeniden kurulum için) ---------- */

-- Uygulamanın giriş hesapları da silinir; yoksa aynı e-postayla yeniden kayıt olunamaz
do $$
begin
  if to_regclass('public.profiles') is not null then
    delete from auth.users where id in (select id from public.profiles);
  end if;
end;
$$;

drop table if exists public.demo_requests cascade;
drop table if exists public.notifications cascade;
drop table if exists public.milestones cascade;
drop table if exists public.goals cascade;
drop table if exists public.session_notes cascade;
drop table if exists public.sessions cascade;
drop table if exists public.mentorship_requests cascade;
drop table if exists public.availability_slots cascade;
drop table if exists public.mentee_details cascade;
drop table if exists public.mentor_details cascade;
drop table if exists public.invitations cascade;
drop table if exists public.profiles cascade;
drop table if exists public.academies cascade;
drop trigger if exists on_auth_user_created on auth.users;

/* ---------- Tablolar ---------- */
-- row_no: kayıtların eklenme sırası. Liste sorguları bu sırayla döner (arayüzdeki sıralama korunur).

create table public.academies (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null,
  name text not null,
  logo_url text,
  primary_color text check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  status text not null default 'active' check (status in ('active', 'inactive')),
  default_max_mentees int check (default_max_mentees between 1 and 50),
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  academy_id uuid not null references public.academies (id) on delete cascade,
  role text not null check (role in ('super_admin', 'academy_admin', 'mentor', 'mentee')),
  first_name text not null,
  last_name text not null,
  email text not null,
  avatar_url text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  linkedin_url text,
  github_url text,
  notification_preferences jsonb,
  freeze_requested_at timestamptz,
  freeze_reason text,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);
create unique index profiles_email_key on public.profiles (lower(email));

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  email text,
  role text not null check (role in ('academy_admin', 'mentor', 'mentee')),
  code text not null unique,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.mentor_details (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  expertise text[] not null default '{}',
  bio text,
  experience_years int,
  title text,
  company text,
  session_duration_minutes int check (session_duration_minutes in (30, 45, 60)),
  blocked_dates date[] not null default '{}',
  meeting_url text,
  max_mentees int,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.mentee_details (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  bio text,
  interests text[] not null default '{}',
  level text check (level in ('beginner', 'intermediate', 'advanced')),
  career_goal text,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  day_of_week int not null check (day_of_week between 1 and 7),
  -- 'HH:MM' (İstanbul saati); arayüz metin olarak karşılaştırır
  start_time text not null check (start_time ~ '^\d{2}:\d{2}$'),
  end_time text not null check (end_time ~ '^\d{2}:\d{2}$'),
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  mentee_id uuid not null references public.profiles (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  message text,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'ended')),
  rejection_reason text,
  accepted_at timestamptz,
  ended_at timestamptz,
  end_reason text,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  mentee_id uuid not null references public.profiles (id) on delete cascade,
  scheduled_at timestamptz not null,
  topic text not null,
  duration_minutes int,
  mentee_note text,
  meeting_url text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled', 'no_show')),
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.session_notes (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  session_id uuid not null unique references public.sessions (id) on delete cascade,
  content text not null,
  action_items text,
  rating int check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  mentee_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text,
  target_date date,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null,
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'pending_approval', 'done')),
  due_date date,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  academy_id uuid not null references public.academies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  message text not null,
  session_id uuid references public.sessions (id) on delete cascade,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  row_no bigint generated always as identity
);
-- Aynı görüşme için tek hatırlatma (iki sekme / cihaz aynı anda açsa bile)
create unique index notifications_one_reminder
  on public.notifications (user_id, session_id)
  where type = 'session_reminder';

-- Tanıtım sayfasındaki demo talepleri: herkes ekleyebilir, yalnızca süper admin okur
create table public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  academy_name text not null,
  phone text,
  academy_size text,
  message text,
  created_at timestamptz not null default now()
);

-- Sık kullanılan filtreler
create index on public.profiles (academy_id, role);
create index on public.sessions (academy_id, mentor_id);
create index on public.sessions (academy_id, mentee_id);
create index on public.mentorship_requests (academy_id, mentor_id);
create index on public.mentorship_requests (academy_id, mentee_id);
create index on public.goals (academy_id, mentee_id);
create index on public.milestones (goal_id);
create index on public.notifications (user_id);
create index on public.availability_slots (mentor_id);

/* ---------- Tetikleyiciler ---------- */

-- Akademinin academy_id değeri kendi id'sidir
create or replace function public.set_academy_self_id()
returns trigger
language plpgsql
as $$
begin
  new.academy_id := new.id;
  return new;
end;
$$;

create trigger academies_self_id
  before insert or update on public.academies
  for each row execute function public.set_academy_self_id();

/* ---------- Yetki yardımcıları ---------- */
-- security definer: RLS'ye takılmadan oturumdaki kullanıcının profilini okur

create or replace function public.auth_profile()
returns public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid()
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin' and status = 'active'
  )
$$;

-- Aktif kullanıcı, aktif akademisinin verisine erişebilir; süper admin her akademiye
create or replace function public.can_access(target_academy uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_super_admin() or exists (
    select 1
    from public.profiles p
    join public.academies a on a.id = p.academy_id
    where p.id = auth.uid()
      and p.academy_id = target_academy
      and p.status = 'active'
      and a.status = 'active'
  )
$$;

-- Akademinin (aktif) yöneticisi mi
create or replace function public.is_academy_admin(target_academy uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.can_access(target_academy) and exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'academy_admin' and academy_id = target_academy
  )
$$;

-- Kullanıcı kendi profilinde rol, akademi, durum ve e-postayı değiştiremez.
-- Akademi yöneticisi ve süper admin değiştirebilir (rol ve akademi yalnızca süper admin).
-- SQL Editor'den (oturum yokken) yapılan değişiklikler serbesttir.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_super_admin() then
    return new;
  end if;
  new.id := old.id;
  new.academy_id := old.academy_id;
  new.role := old.role;
  new.email := old.email;
  new.created_at := old.created_at;
  if not public.is_academy_admin(old.academy_id) then
    new.status := old.status;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Diğer tablolarda kaydın akademisi ve oluşturulma zamanı sonradan değişmez
create or replace function public.keep_academy_id()
returns trigger
language plpgsql
as $$
begin
  new.academy_id := old.academy_id;
  new.created_at := old.created_at;
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'invitations', 'mentor_details', 'mentee_details', 'availability_slots',
    'mentorship_requests', 'sessions', 'session_notes', 'goals', 'milestones', 'notifications'
  ] loop
    execute format(
      'create trigger %1$s_keep_academy before update on public.%1$s
         for each row execute function public.keep_academy_id()', t);
  end loop;
end;
$$;

/* ---------- Davetle kayıt ---------- */

-- Kayıt formu kodu önceden kontrol eder (giriş yapmamış kullanıcı da çağırır).
-- Geçersizse null; geçerliyse { role, academy_name, email, academy_active }
create or replace function public.get_invitation_by_code(p_code text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'role', i.role,
    'academy_name', a.name,
    'email', coalesce(i.email, ''),
    'academy_active', a.status = 'active'
  )
  from public.invitations i
  join public.academies a on a.id = i.academy_id
  where i.code = upper(trim(p_code))
$$;

-- Supabase Auth'ta kullanıcı oluşunca: davet kodu kontrol edilir, profil (mentorsa mentor_details)
-- oluşturulur, davet silinir. Kod yoksa (SQL ile eklenen demo kullanıcılar) hiçbir şey yapılmaz.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(new.raw_user_meta_data ->> 'invite_code'));
  v_invitation public.invitations;
  v_academy public.academies;
begin
  if v_code is null or v_code = '' then
    return new;
  end if;

  select * into v_invitation from public.invitations where code = v_code for update;
  if not found then
    raise exception 'MENTRIA: Davet kodu geçersiz veya kullanılmış.';
  end if;
  if v_invitation.email is not null and lower(v_invitation.email) <> lower(new.email) then
    raise exception 'MENTRIA: Bu davet farklı bir e-posta adresine gönderilmiş.';
  end if;

  select * into v_academy from public.academies where id = v_invitation.academy_id;
  if v_academy.status = 'inactive' then
    raise exception 'MENTRIA: Bu davetin akademisi pasif durumda. Platform yöneticisiyle iletişime geç.';
  end if;

  insert into public.profiles (id, academy_id, role, first_name, last_name, email)
  values (
    new.id,
    v_invitation.academy_id,
    v_invitation.role,
    trim(new.raw_user_meta_data ->> 'first_name'),
    trim(new.raw_user_meta_data ->> 'last_name'),
    lower(new.email)
  );

  -- Mentor kayıt olur olmaz eşleştirilebilsin: kontenjan akademinin varsayılanıyla başlar
  if v_invitation.role = 'mentor' then
    insert into public.mentor_details (academy_id, profile_id, title, bio, company, max_mentees)
    values (v_invitation.academy_id, new.id, '', '', '', coalesce(v_academy.default_max_mentees, 5));
  end if;

  -- Davet tek kullanımlık
  delete from public.invitations where id = v_invitation.id;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Davet öncesi e-posta kontrolü (yalnızca akademi yöneticisi ve süper admin):
-- hangi e-postaların hesabı ya da herhangi bir akademide bekleyen daveti var
create or replace function public.check_invite_emails(p_emails text[])
returns table (email text, has_account boolean, has_invitation boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_me public.profiles := public.auth_profile();
begin
  if v_me.id is null or not (
    public.is_super_admin() or public.is_academy_admin(v_me.academy_id)
  ) then
    raise exception 'Yetkin yok.';
  end if;
  return query
    select
      e.email,
      exists (select 1 from public.profiles p where lower(p.email) = e.email),
      exists (select 1 from public.invitations i where lower(i.email) = e.email)
    from (select distinct lower(trim(x)) as email from unnest(p_emails) as x) e;
end;
$$;

/* ---------- Satır düzeyinde güvenlik (RLS) ---------- */

alter table public.academies enable row level security;
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.mentor_details enable row level security;
alter table public.mentee_details enable row level security;
alter table public.availability_slots enable row level security;
alter table public.mentorship_requests enable row level security;
alter table public.sessions enable row level security;
alter table public.session_notes enable row level security;
alter table public.goals enable row level security;
alter table public.milestones enable row level security;
alter table public.notifications enable row level security;
alter table public.demo_requests enable row level security;

-- academies: üyesi okur (pasif akademinin kullanıcısı da okur; giriş ekranı "akademin pasif" diyebilsin)
create policy academies_select on public.academies for select to authenticated
  using (public.is_super_admin() or id = (public.auth_profile()).academy_id);
create policy academies_insert on public.academies for insert to authenticated
  with check (public.is_super_admin());
create policy academies_update on public.academies for update to authenticated
  using (public.is_super_admin() or public.is_academy_admin(id))
  with check (public.is_super_admin() or public.is_academy_admin(id));

-- profiles: kullanıcı kendi profilini her zaman okur (pasif olduğunu görebilsin), akademisini aktifse
-- Süper admin profili (bir akademiye bağlı tutulur) o akademinin listelerinde görünmez
create policy profiles_select on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or (public.can_access(academy_id) and (role <> 'super_admin' or public.is_super_admin()))
  );
create policy profiles_update on public.profiles for update to authenticated
  using (
    (id = auth.uid() and public.can_access(academy_id))
    or public.is_academy_admin(academy_id)
    or public.is_super_admin()
  )
  with check (public.can_access(academy_id));

-- invitations: akademi yöneticisi ve süper admin
create policy invitations_all on public.invitations for all to authenticated
  using (public.is_academy_admin(academy_id) or public.is_super_admin())
  with check (public.is_academy_admin(academy_id) or public.is_super_admin());

-- notifications: alıcı okur ve günceller; akademideki herkes bildirim gönderebilir
create policy notifications_select on public.notifications for select to authenticated
  using (user_id = auth.uid() and public.can_access(academy_id));
create policy notifications_insert on public.notifications for insert to authenticated
  with check (public.can_access(academy_id));
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid() and public.can_access(academy_id))
  with check (user_id = auth.uid());
create policy notifications_delete on public.notifications for delete to authenticated
  using (user_id = auth.uid() and public.can_access(academy_id));

-- Diğer tablolar: akademinin aktif kullanıcıları
do $$
declare
  t text;
begin
  foreach t in array array[
    'mentor_details', 'mentee_details', 'availability_slots', 'mentorship_requests',
    'sessions', 'session_notes', 'goals', 'milestones'
  ] loop
    execute format(
      'create policy %1$s_all on public.%1$s for all to authenticated
         using (public.can_access(academy_id))
         with check (public.can_access(academy_id))', t);
  end loop;
end;
$$;

-- demo_requests: herkes ekler, süper admin okur
create policy demo_requests_insert on public.demo_requests for insert to anon, authenticated
  with check (true);
create policy demo_requests_select on public.demo_requests for select to authenticated
  using (public.is_super_admin());

/* ---------- Data API izinleri ---------- */
-- Yeni Supabase projelerinde tablolar Data API'ye kendiliğinden açılmaz; izinler açıkça verilir.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant insert on public.demo_requests to anon;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.get_invitation_by_code(text) to anon, authenticated;
grant execute on function public.check_invite_emails(text[]) to authenticated;
grant execute on function public.auth_profile() to authenticated;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.can_access(uuid) to authenticated;
grant execute on function public.is_academy_admin(uuid) to authenticated;

/* ---------- Dosya depolama (profil fotoğrafı, akademi logosu) ---------- */
-- 'media' kovası herkese açık okunur. Dosya yolu: <akademi id>/<klasör>/<dosya>
-- Kullanıcı yalnızca kendi akademisinin klasörüne yazar; süper admin her yere.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_insert on storage.objects;
drop policy if exists media_update on storage.objects;
drop policy if exists media_delete on storage.objects;

create policy media_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and public.can_access(((storage.foldername(name))[1])::uuid)
  );
create policy media_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.can_access(((storage.foldername(name))[1])::uuid));
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.can_access(((storage.foldername(name))[1])::uuid));
