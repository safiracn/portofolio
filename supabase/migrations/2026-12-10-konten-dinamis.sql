-- Konten dinamis (Desember 2026). Jalankan sekali di Supabase: SQL Editor > New query > Run.
-- Aman dijalankan ulang (semua memakai "if not exists" / "drop ... if exists").
-- Isi datanya sesudah ini lewat /admin > Ringkasan > "Impor data lokal" (hanya mengisi bagian yang masih kosong).

-- ---------- Profil & CV di pengaturan situs ----------
alter table public.site_settings add column if not exists tagline_en text not null default '';
alter table public.site_settings add column if not exists tagline_id text not null default '';
alter table public.site_settings add column if not exists about_en text not null default '';
alter table public.site_settings add column if not exists about_id text not null default '';
alter table public.site_settings add column if not exists roles text[] not null default '{}';
alter table public.site_settings add column if not exists cv_url text;

-- ---------- Tampil / sembunyi untuk organisasi, kepanitiaan, publikasi, blog ----------
alter table public.activities add column if not exists published boolean not null default true;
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

