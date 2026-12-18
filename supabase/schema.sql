-- Skema backoffice portofolio untuk database BARU. Jalankan sekali di Supabase: SQL Editor > New query > Run.
-- Database yang sudah berjalan cukup menjalankan file di supabase/migrations/ yang belum pernah dijalankan.
-- Pengunjung hanya bisa membaca; hanya akun dengan email admin di bawah yang bisa mengubah.

-- ---------- Siapa admin ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'firafizua@gmail.com'
$$;

-- ---------- Pengaturan situs (satu baris) ----------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  status_show boolean not null default true,
  status_en text not null default '',
  status_id text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------- Proyek (magang = featured, lainnya = biasa) ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique,                       -- dipakai sebagai anchor (#slug) untuk proyek magang
  featured boolean not null default false,
  sort int not null default 0,
  title_en text not null,
  title_id text not null default '',
  category text,                          -- data | web | mobile | uiux | desktop | pm (proyek biasa)
  client_en text not null default '',
  client_id text not null default '',
  period_en text not null default '',
  period_id text not null default '',
  summary_en text not null default '',
  summary_id text not null default '',
  points jsonb not null default '[]',     -- [{ "en": "...", "id": "..." }]
  tools text[] not null default '{}',
  images jsonb not null default '[]',     -- [{ "src": "...", "kind": "desktop" | "mobile" }]
  links jsonb not null default '[]',      -- [{ "label": "GitHub", "href": "https://..." }]
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Organisasi & kepanitiaan ----------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('organization', 'committee')),
  sort int not null default 0,
  name_en text not null,
  name_id text not null default '',
  role_en text not null default '',
  role_id text not null default '',
  image text,
  created_at timestamptz not null default now()
);

-- ---------- Publikasi & blog ----------
create table if not exists public.writings (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('publication', 'blog')),
  sort int not null default 0,
  title text not null,
  type_en text not null default '',
  type_id text not null default '',
  source text not null default '',        -- nama jurnal/prosiding, atau platform blog
  date_en text not null default '',
  date_id text not null default '',
  href text not null,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.activities enable row level security;
alter table public.writings enable row level security;

drop policy if exists "read settings" on public.site_settings;
create policy "read settings" on public.site_settings for select using (true);
drop policy if exists "admin settings" on public.site_settings;
create policy "admin settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read published projects" on public.projects;
create policy "read published projects" on public.projects for select using (published or public.is_admin());
drop policy if exists "admin projects" on public.projects;
create policy "admin projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read activities" on public.activities;
create policy "read activities" on public.activities for select using (true);
drop policy if exists "admin activities" on public.activities;
create policy "admin activities" on public.activities for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read writings" on public.writings;
create policy "read writings" on public.writings for select using (true);
drop policy if exists "admin writings" on public.writings;
create policy "admin writings" on public.writings for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Penyimpanan gambar ----------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "read portfolio images" on storage.objects;
create policy "read portfolio images" on storage.objects for select using (bucket_id = 'portfolio');
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "admin update images" on storage.objects;
create policy "admin update images" on storage.objects for update using (bucket_id = 'portfolio' and public.is_admin());
drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects for delete using (bucket_id = 'portfolio' and public.is_admin());

-- ================= Tambahan: konten dinamis (sama dengan supabase/migrations/2026-12-10-konten-dinamis.sql) =================

-- ---------- Profil & CV di pengaturan situs ----------
alter table public.site_settings add column if not exists tagline_en text not null default '';
alter table public.site_settings add column if not exists tagline_id text not null default '';
alter table public.site_settings add column if not exists about_en text not null default '';
alter table public.site_settings add column if not exists about_id text not null default '';
alter table public.site_settings add column if not exists roles text[] not null default '{}';
alter table public.site_settings add column if not exists cv_url text;

-- ---------- Tampil / sembunyi untuk organisasi, kepanitiaan, publikasi, blog ----------
alter table public.activities add column if not exists published boolean not null default true;
alter table public.activities add column if not exists certificate text;
alter table public.writings add column if not exists published boolean not null default true;

drop policy if exists "read activities" on public.activities;
create policy "read activities" on public.activities for select using (published or public.is_admin());
drop policy if exists "read writings" on public.writings;
create policy "read writings" on public.writings for select using (published or public.is_admin());

-- ---------- Pengalaman kerja ----------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  company text not null,
  logo text,
  role_en text not null default '',
  role_id text not null default '',
  period_en text not null default '',
  period_id text not null default '',
  location text not null default '',
  description_en text not null default '',
  description_id text not null default '',
  highlights jsonb not null default '[]',   -- [{ "en": "...", "id": "..." }]
  project_slugs text[] not null default '{}', -- slug proyek magang yang ditautkan
  certificate text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Pendidikan ----------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  school text not null,
  degree_en text not null default '',
  degree_id text not null default '',
  meta_en text not null default '',
  meta_id text not null default '',
  location text not null default '',
  period_en text not null default '',
  period_id text not null default '',
  current boolean not null default false,   -- true = border biru + label Ongoing
  logo text,
  initials text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.experiences enable row level security;
alter table public.education enable row level security;

drop policy if exists "read experiences" on public.experiences;
create policy "read experiences" on public.experiences for select using (published or public.is_admin());
drop policy if exists "admin experiences" on public.experiences;
create policy "admin experiences" on public.experiences for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read education" on public.education;
create policy "read education" on public.education for select using (published or public.is_admin());
drop policy if exists "admin education" on public.education;
create policy "admin education" on public.education for all using (public.is_admin()) with check (public.is_admin());

-- baris pengaturan awal
insert into public.site_settings (id, status_show, status_en, status_id)
values (1, true, 'Open for Data Analyst internship', 'Terbuka untuk magang Data Analyst')
on conflict (id) do nothing;

-- ================= Tambahan: keamanan 2FA & pengaturan dinamis (sama dengan supabase/migrations/2026-12-11-keamanan-dan-pengaturan.sql) =================
-- ---------- Admin = email pemilik + sudah verifikasi 2FA (aal2) ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'firafizua@gmail.com'
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;

-- ---------- Pengaturan situs yang bisa diubah dari /admin ----------
-- Nama, foto, fakta, kontak, sosial media, tools, soft skill, bahasa, teks antarmuka,
-- dan section yang disembunyikan. Disimpan sebagai satu JSON supaya menambah pengaturan
-- baru tidak perlu migrasi lagi.
alter table public.site_settings add column if not exists extra jsonb not null default '{}';

-- ---------- Batas file upload ----------
-- Hanya gambar biasa dan PDF, maksimal 15 MB. SVG ditolak karena bisa berisi script.
update storage.buckets
set file_size_limit = 15728640,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
where id = 'portfolio';

-- ---------- Penanda versi (dibaca /admin untuk mengecek migrasi ini sudah dijalankan) ----------
create or replace function public.backoffice_version()
returns int
language sql
immutable
as $$
  select 2
$$;
