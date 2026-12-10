-- Keamanan backoffice + pengaturan situs dinamis (Desember 2026).
-- Jalankan sekali di Supabase: SQL Editor > New query > Run. Aman dijalankan ulang.
--
-- Sesudah file ini, database hanya menerima perubahan dari akun admin yang SUDAH lolos 2FA
-- (kode 6 digit dari aplikasi authenticator). Login lewat link email saja tidak cukup lagi.
-- Aktifkan 2FA-nya dari /admin: setelah klik link email, halaman itu langsung meminta scan QR.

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
