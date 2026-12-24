-- =====================================================================
-- Gülüş Rotası: içerik yönetim sistemi veritabanı (Supabase / PostgreSQL)
-- Bütün nesneler final_ ile başlar; vize projesinin tablolarına dokunmaz.
--
-- İki dil: her içerik satırında tr ve en ayrı alanlardır. Panelde iki sürüm
-- ayrı ayrı yazılır, otomatik çeviri yoktur.
--
-- Güvenlik (RLS):
--   * Ziyaretçi yalnızca yayındaki içeriği OKUR ve iletişim formundan mesaj BIRAKIR.
--   * Yazma yetkisi yalnızca final_admins tablosundaki kullanıcıdadır.
--     Birisi Supabase'e kayıt olsa bile bu tabloda olmadığı için bir şey değiştiremez.
-- =====================================================================

-- 1) Tablolar ----------------------------------------------------------
create table if not exists public.final_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.final_pages (
  slug       text primary key check (slug ~ '^[a-z0-9-]{1,60}$'),
  sort       int  not null default 0,
  image      text not null default '',
  tr         jsonb not null default '{}'::jsonb check (jsonb_typeof(tr) = 'object'),
  en         jsonb not null default '{}'::jsonb check (jsonb_typeof(en) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.final_units (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  sort       int  not null default 0,
  image      text not null default '',
  tr         jsonb not null default '{}'::jsonb check (jsonb_typeof(tr) = 'object'),
  en         jsonb not null default '{}'::jsonb check (jsonb_typeof(en) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.final_doctors (
  id         uuid primary key default gen_random_uuid(),
  sort       int  not null default 0,
  name       text not null check (char_length(name) between 2 and 120),
  photo      text not null default '',
  unit_slug  text not null default '',
  tr         jsonb not null default '{}'::jsonb check (jsonb_typeof(tr) = 'object'),
  en         jsonb not null default '{}'::jsonb check (jsonb_typeof(en) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.final_gallery (
  id         uuid primary key default gen_random_uuid(),
  sort       int  not null default 0,
  kind       text not null default 'photo' check (kind in ('photo', 'video')),
  src        text not null default '',
  poster     text not null default '',
  tr         jsonb not null default '{}'::jsonb check (jsonb_typeof(tr) = 'object'),
  en         jsonb not null default '{}'::jsonb check (jsonb_typeof(en) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.final_articles (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  date       date not null default current_date,
  cover      text not null default '',
  published  boolean not null default true,
  tr         jsonb not null default '{}'::jsonb check (jsonb_typeof(tr) = 'object'),
  en         jsonb not null default '{}'::jsonb check (jsonb_typeof(en) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.final_settings (
  key        text primary key check (key ~ '^[a-z0-9_-]{1,40}$'),
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.final_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 2 and 120),
  email      text not null check (char_length(email) between 5 and 200 and position('@' in email) > 1),
  phone      text not null default '' check (char_length(phone) <= 40),
  subject    text not null default '' check (char_length(subject) <= 200),
  message    text not null check (char_length(message) between 5 and 4000),
  lang       text not null default 'tr' check (lang in ('tr', 'en')),
  is_read    boolean not null default false
);

-- 2) Son güncelleme zamanı ---------------------------------------------
create or replace function public.final_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke all on function public.final_touch() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['final_pages','final_units','final_doctors','final_gallery','final_articles','final_settings'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.final_touch()', t || '_touch', t);
  end loop;
end $$;

-- 3) Güvenlik kuralları (RLS) ------------------------------------------
alter table public.final_admins   enable row level security;
alter table public.final_pages    enable row level security;
alter table public.final_units    enable row level security;
alter table public.final_doctors  enable row level security;
alter table public.final_gallery  enable row level security;
alter table public.final_articles enable row level security;
alter table public.final_settings enable row level security;
alter table public.final_messages enable row level security;

revoke all on public.final_admins, public.final_pages, public.final_units, public.final_doctors,
              public.final_gallery, public.final_articles, public.final_settings, public.final_messages
  from anon, authenticated;

grant select on public.final_pages, public.final_units, public.final_doctors, public.final_gallery,
                public.final_articles, public.final_settings to anon;
grant select, insert, update, delete on public.final_pages, public.final_units, public.final_doctors,
                public.final_gallery, public.final_articles, public.final_settings to authenticated;
grant select on public.final_admins to authenticated;
grant insert (name, email, phone, subject, message, lang) on public.final_messages to anon, authenticated;
grant select, delete on public.final_messages to authenticated;
grant update (is_read) on public.final_messages to authenticated;

drop policy if exists "final: kendi yetkisini gorur" on public.final_admins;
create policy "final: kendi yetkisini gorur" on public.final_admins
  for select to authenticated using (user_id = (select auth.uid()));

do $$
declare
  t text;
  admin text := '(select auth.uid()) in (select a.user_id from public.final_admins a)';
begin
  foreach t in array array['final_pages','final_units','final_doctors','final_gallery','final_articles','final_settings'] loop
    execute format('drop policy if exists "final: okuma" on public.%I', t);
    execute format('drop policy if exists "final: ekleme" on public.%I', t);
    execute format('drop policy if exists "final: guncelleme" on public.%I', t);
    execute format('drop policy if exists "final: silme" on public.%I', t);
    if t = 'final_articles' then
      -- taslak makaleyi yalnızca yönetici görür (iki rol için ayrı kural)
      execute format('drop policy if exists "final: okuma (panel)" on public.%I', t);
      execute format('create policy "final: okuma" on public.%I for select to anon using (published)', t);
      execute format('create policy "final: okuma (panel)" on public.%I for select to authenticated using (published or %s)', t, admin);
    else
      execute format('create policy "final: okuma" on public.%I for select to anon, authenticated using (true)', t);
    end if;
    execute format('create policy "final: ekleme" on public.%I for insert to authenticated with check (%s)', t, admin);
    execute format('create policy "final: guncelleme" on public.%I for update to authenticated using (%s) with check (%s)', t, admin, admin);
    execute format('create policy "final: silme" on public.%I for delete to authenticated using (%s)', t, admin);
  end loop;
end $$;

drop policy if exists "final: form mesaji birakma" on public.final_messages;
create policy "final: form mesaji birakma" on public.final_messages
  for insert to anon, authenticated with check (is_read = false);
drop policy if exists "final: mesajlari yonetici okur" on public.final_messages;
create policy "final: mesajlari yonetici okur" on public.final_messages
  for select to authenticated using ((select auth.uid()) in (select a.user_id from public.final_admins a));
drop policy if exists "final: mesaji yonetici isaretler" on public.final_messages;
create policy "final: mesaji yonetici isaretler" on public.final_messages
  for update to authenticated using ((select auth.uid()) in (select a.user_id from public.final_admins a))
  with check ((select auth.uid()) in (select a.user_id from public.final_admins a));
drop policy if exists "final: mesaji yonetici siler" on public.final_messages;
create policy "final: mesaji yonetici siler" on public.final_messages
  for delete to authenticated using ((select auth.uid()) in (select a.user_id from public.final_admins a));

-- 4) Panelden yüklenen görsel ve videolar --------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('final-media', 'final-media', true, 52428800,
        array['image/jpeg','image/png','image/webp','image/svg+xml','video/mp4'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "final-media: yonetici gorur" on storage.objects;
create policy "final-media: yonetici gorur" on storage.objects for select to authenticated
  using (bucket_id = 'final-media' and (select auth.uid()) in (select a.user_id from public.final_admins a));
drop policy if exists "final-media: yonetici yukler" on storage.objects;
create policy "final-media: yonetici yukler" on storage.objects for insert to authenticated
  with check (bucket_id = 'final-media' and (select auth.uid()) in (select a.user_id from public.final_admins a));
drop policy if exists "final-media: yonetici siler" on storage.objects;
create policy "final-media: yonetici siler" on storage.objects for delete to authenticated
  using (bucket_id = 'final-media' and (select auth.uid()) in (select a.user_id from public.final_admins a));

-- 5) Yönetici yetkisi ----------------------------------------------------
-- Authentication > Users altında oluşturulan kullanıcıyı yönetici yapar.
-- E-postayı kendininkiyle değiştir:
-- insert into public.final_admins (user_id)
--   select id from auth.users where email = 'KULLANICI@ORNEK.COM' on conflict do nothing;
