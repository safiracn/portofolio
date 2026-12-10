-- Poin proyek Tulus Bahagia: query SQL laporan dan dashboard keuangan (Desember 2026).
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel isi file ini > Run.
-- Hanya mengubah kolom points pada proyek tulus-bahagia.

update public.projects set
  points = $q$[{"en": "Built 57 menus, from master data to tax invoices.", "id": "Membangun 57 menu, dari master data sampai faktur pajak."}, {"en": "Wrote the SQL queries behind 9 financial and operational reports with Excel and PDF export.", "id": "Menulis query SQL untuk 9 laporan keuangan dan operasional yang bisa diekspor ke Excel dan PDF."}, {"en": "Built a finance dashboard: sales, receivables, cash flow, receivable aging, and stock per warehouse.", "id": "Membuat dashboard keuangan: penjualan, piutang, arus kas, umur piutang, dan stok per gudang."}]$q$::jsonb
where slug = 'tulus-bahagia';
