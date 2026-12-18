-- Sertifikat untuk Organisasi dan Kepanitiaan (Desember 2026).
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel isi file ini > Run.
-- Menambah kolom kosong, tidak mengubah data yang sudah ada.

alter table public.activities add column if not exists certificate text;
