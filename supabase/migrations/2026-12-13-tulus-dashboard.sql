-- Proyek Tulus Bahagia: query SQL laporan, dashboard drill-down, dan analisis what-if (Desember 2026).
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel isi file ini > Run.
-- Hanya mengubah ringkasan dan poin proyek tulus-bahagia.

update public.projects set
  summary_en = $q$ERP with 57 menus for an LPG distributor, from purchasing to daily cash.$q$,
  summary_id = $q$ERP 57 menu untuk distributor LPG, dari pembelian sampai kas harian.$q$,
  points = $q$[{"en": "Wrote the SQL queries behind 9 financial and operational reports with Excel and PDF export.", "id": "Menulis query SQL untuk 9 laporan keuangan dan operasional yang bisa diekspor ke Excel dan PDF."}, {"en": "Built a finance dashboard where every KPI and chart drills down to the transactions behind it.", "id": "Membuat dashboard keuangan yang setiap KPI dan grafiknya bisa diklik sampai ke detail transaksi."}, {"en": "Built a what-if analysis: how price, cost, volume, and collections change profit and cash.", "id": "Membuat analisis what-if: dampak perubahan harga, biaya, volume, dan penagihan ke laba dan kas."}]$q$::jsonb
where slug = 'tulus-bahagia';
