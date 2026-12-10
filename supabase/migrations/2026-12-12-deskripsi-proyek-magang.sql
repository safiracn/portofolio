-- Deskripsi proyek magang versi ringkas (Desember 2026).
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel isi file ini > Run.
-- Hanya mengubah ringkasan dan poin 6 proyek magang serta highlight Pengalaman kerja di PT. ORDO.

update public.projects set
  summary_en = $q$ERP for an LPG distributor, from purchasing to daily cash.$q$,
  summary_id = $q$ERP untuk distributor LPG, dari pembelian sampai kas harian.$q$,
  points = $q$[{"en": "Built 57 menus, from master data to tax invoices.", "id": "Membangun 57 menu, dari master data sampai faktur pajak."}, {"en": "Built 9 financial and operational reports with Excel and PDF export.", "id": "Membuat 9 laporan keuangan dan operasional yang bisa diekspor ke Excel dan PDF."}, {"en": "Made forms faster with search in every dropdown.", "id": "Mempercepat form dengan pencarian di semua dropdown."}]$q$::jsonb
where slug = 'tulus-bahagia';

update public.projects set
  summary_en = $q$Accounting system that turns store sales and purchases into journals automatically.$q$,
  summary_id = $q$Sistem akuntansi yang otomatis mengubah penjualan dan pembelian toko menjadi jurnal.$q$,
  points = $q$[{"en": "Built 18 menus, from chart of accounts to year-end closing.", "id": "Membangun 18 menu, dari daftar akun sampai tutup tahun."}, {"en": "Built automatic journals, a general ledger, and 8 financial reports.", "id": "Membuat jurnal otomatis, buku besar, dan 8 laporan keuangan."}, {"en": "Built tax invoices that export straight to Coretax.", "id": "Membuat faktur pajak yang langsung bisa diekspor ke Coretax."}]$q$::jsonb
where slug = 'varia-accounting';

update public.projects set
  summary_en = $q$Stock back office running on the client's live database.$q$,
  summary_id = $q$Back office stok yang berjalan di atas database klien yang sedang dipakai.$q$,
  points = $q$[{"en": "Built 16 menus: dashboard, stock recaps, returns, warehouse transfers, and adjustments.", "id": "Membangun 16 menu: dashboard, rekap stok, retur, pindah gudang, dan penyesuaian stok."}, {"en": "Connected to the client's desktop system without disrupting daily operations.", "id": "Tersambung ke sistem desktop klien tanpa mengganggu operasional harian."}, {"en": "Merged inventory and accounting into one app with a single login.", "id": "Menggabungkan inventori dan akuntansi jadi satu aplikasi dengan satu login."}]$q$::jsonb
where slug = 'varia-inventory';

update public.projects set
  summary_en = $q$Phone app for warehouse staff to count stock by scanning barcodes.$q$,
  summary_id = $q$Aplikasi HP untuk petugas gudang menghitung stok dengan scan barcode.$q$,
  points = $q$[{"en": "Built 8 screens, from barcode counting to stock recaps.", "id": "Membangun 8 layar, dari hitung stok dengan scan barcode sampai rekap stok."}, {"en": "Saved counts as drafts, so no count is lost.", "id": "Menyimpan hitungan sebagai draf, jadi tidak ada yang hilang."}, {"en": "Added offline mode and push notifications.", "id": "Menambahkan mode offline dan push notification."}]$q$::jsonb
where slug = 'varia-stock-opname';

update public.projects set
  summary_en = $q$Back office for customer service, WhatsApp, and promo banners of a grocery delivery app.$q$,
  summary_id = $q$Back office untuk customer service, WhatsApp, dan banner promo aplikasi belanja antar.$q$,
  points = $q$[{"en": "Deployed a WhatsApp gateway (GOWA) for OTP, CS chat, and follow-ups.", "id": "Men-deploy gateway WhatsApp (GOWA) untuk OTP, chat CS, dan follow-up."}, {"en": "Built Customer Service: support tickets, CS assignment, and real-time chat.", "id": "Membangun Customer Service: tiket support, pembagian CS, dan chat real-time."}, {"en": "Built Banner Management with rotation, frequency, and display order.", "id": "Membangun Banner Management dengan rotasi, frekuensi, dan urutan tampil."}]$q$::jsonb
where slug = 'xymart-back-office';

update public.projects set
  summary_en = $q$Flutter app for customers to shop, pay, and track orders.$q$,
  summary_id = $q$Aplikasi Flutter untuk pelanggan belanja, bayar, dan lacak pesanan.$q$,
  points = $q$[{"en": "Built most of the app, from home and search to checkout and order tracking.", "id": "Membangun hampir seluruh aplikasi, dari beranda dan pencarian sampai checkout dan lacak pesanan."}, {"en": "Built phone login with WhatsApp OTP, plus guest mode.", "id": "Membuat login nomor HP dengan OTP WhatsApp, plus mode tamu."}, {"en": "Built map pin addresses, payment, and order status.", "id": "Membuat alamat dengan pin peta, pembayaran, dan status pesanan."}]$q$::jsonb
where slug = 'xymart-customer-app';

update public.experiences set highlights = $q$[{"en": "Built 6 apps across 4 client projects in 6 months: 4 back offices, a Flutter app, and a PWA.", "id": "Membangun 6 aplikasi di 4 proyek klien dalam 6 bulan: 4 back office, aplikasi Flutter, dan PWA."}, {"en": "Connected new apps to a client's live database without disrupting their desktop system.", "id": "Menyambungkan aplikasi baru ke database klien yang sedang dipakai tanpa mengganggu sistem desktop mereka."}, {"en": "Tested with automated tests and UAT with clients, and wrote user guides.", "id": "Menguji dengan tes otomatis dan UAT bersama klien, serta menulis panduan pengguna."}]$q$::jsonb
where company = 'PT. ORDO Teknologi Karya';
