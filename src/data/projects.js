// Teks dua bahasa ditulis { en, id }.
export const categories = {
  data: { en: 'Data Analytics', id: 'Analisis Data' },
  web: { en: 'Web Development', id: 'Pengembangan Web' },
  mobile: { en: 'Mobile App', id: 'Aplikasi Mobile' },
  uiux: { en: 'UI/UX Design', id: 'Desain UI/UX' },
  desktop: { en: 'Desktop App', id: 'Aplikasi Desktop' },
  pm: { en: 'Project Management', id: 'Manajemen Proyek' }
}

// Proyek magang di PT. ORDO Teknologi Karya. `category` 'mobile' = tampil dalam bingkai HP.
// Screenshot dari aplikasi asli,
// angka klien dan nama pelanggan sudah disamarkan.
export const featuredProjects = [
  {
    id: 'tulus-bahagia',
    category: 'web',
    title: 'Tulus Bahagia ERP',
    client: { en: 'LPG distributor', id: 'Distributor LPG' },
    period: { en: 'Oct to Nov 2026', id: 'Okt sampai Nov 2026' },
    summary: {
      en: 'ERP back office for an LPG distributor with 57 menus: purchasing, delivery orders, stock, sales, invoices, tax invoices, cash flow, and driver allowance.',
      id: 'ERP back office untuk distributor LPG dengan 57 menu: pembelian, delivery order, stok, penjualan, invoice, faktur pajak, kas, dan uang jalan sopir.'
    },
    points: [
      {
        en: 'Built the system from the ground up: 57 menus across Master Data, Back Office, Front Office, Cash Flow, Sangu, Reports, and Configuration.',
        id: 'Membangun sistem dari awal: 57 menu di Master Data, Back Office, Front Office, Cash Flow, Sangu, Report, dan Configuration.'
      },
      {
        en: 'Built 9 operational and financial reports (DO, SPS, sales, payments, products, fuel, cash flow) with live totals and Excel/PDF export.',
        id: 'Membangun 9 laporan operasional dan keuangan (DO, SPS, penjualan, pembayaran, produk, BBM, kas) dengan total otomatis serta ekspor Excel/PDF.'
      },
      {
        en: 'Replaced 20+ dropdown lists on every page with server-side search, so forms stay fast on large data.',
        id: 'Mengganti 20+ dropdown di semua halaman dengan pencarian dari server, jadi form tetap cepat walau datanya besar.'
      },
      {
        en: 'Covered tax (PPN), stock, and audit rules with 328 automated tests across 225 commits in 6 weeks.',
        id: 'Menjaga aturan PPN, stok, dan audit trail dengan 328 tes otomatis, lewat 225 commit dalam 6 minggu.'
      }
    ],
    stack: ['Laravel', 'PHP', 'MySQL', 'JavaScript'],
    // dari aplikasi yang berjalan dengan data demo
    images: [
      { src: '/images/projects/tulus-bahagia-dashboard.webp', kind: 'desktop' },
      { src: '/images/projects/tulus-bahagia-cashflow.webp', kind: 'desktop' },
      { src: '/images/projects/tulus-bahagia-sales.webp', kind: 'desktop' }
    ]
  },
  {
    id: 'varia-accounting',
    category: 'web',
    title: 'Varia Motor Accounting',
    client: { en: 'Motorcycle parts retailer', id: 'Toko suku cadang motor' },
    period: { en: 'Oct to Dec 2026', id: 'Okt sampai Des 2026' },
    summary: {
      en: 'Accounting system that turns sales and purchase notes from the client\'s desktop system into journals automatically, from chart of accounts to tax and period closing.',
      id: 'Sistem akuntansi yang otomatis mengubah nota penjualan dan pembelian dari sistem desktop klien menjadi jurnal, dari daftar akun sampai pajak dan tutup buku.'
    },
    points: [
      {
        en: 'Built the whole system from scratch as the main developer (202 of 208 commits): 18 menus from setup wizard to year-end closing.',
        id: 'Membangun seluruh sistem dari nol sebagai developer utama (202 dari 208 commit): 18 menu dari pengaturan awal sampai tutup tahun.'
      },
      {
        en: 'Built the auto journal engine, general ledger, 8 financial report tabs, and tax invoices with Coretax XML export.',
        id: 'Membangun mesin jurnal otomatis, buku besar, 8 tab laporan keuangan, dan faktur pajak dengan ekspor XML Coretax.'
      },
      {
        en: 'Wrote 418 automated tests and 266 UAT test cases across 22 menus for the client and their accounting consultant.',
        id: 'Menulis 418 tes otomatis dan 266 test case UAT untuk 22 menu, dipakai klien dan konsultan akuntansinya.'
      },
      {
        en: 'Wrote the user guide (Word and an in-app Help Center) and a handover document for the next developer.',
        id: 'Menulis panduan pengguna (Word dan Pusat Bantuan di aplikasi) serta dokumen serah terima untuk developer berikutnya.'
      }
    ],
    stack: ['Laravel', 'SQL Server', 'Alpine.js', 'Tailwind CSS'],
    images: [
      { src: '/images/projects/varia-accounting-ringkasan.webp', kind: 'desktop' },
      { src: '/images/projects/varia-accounting-buku-besar.webp', kind: 'desktop' }
    ]
  },
  {
    id: 'varia-inventory',
    category: 'web',
    title: { en: 'Varia Inventory', id: 'Varia Inventori' },
    client: { en: 'Motorcycle parts retailer', id: 'Toko suku cadang motor' },
    period: { en: 'Aug to Nov 2026', id: 'Agu sampai Nov 2026' },
    summary: {
      en: 'Web back office built on the client\'s live SQL Server database for stock, warehouses, and stock opname results.',
      id: 'Back office web di atas database SQL Server klien yang sedang berjalan, untuk stok, gudang, dan hasil stock opname.'
    },
    points: [
      {
        en: 'Built 16 menus from scratch: dashboard, stock, sales and purchase recaps, returns, stock mutation, warehouse transfer, adjustments, users, and activity log.',
        id: 'Membangun 16 menu dari awal: dashboard, rekap stok, penjualan, dan pembelian, retur, mutasi stok, pindah gudang, penyesuaian, pengguna, dan log aktivitas.'
      },
      {
        en: 'Wrote back to the client\'s live database through 3 guarded posting flows (opname, adjustment, transfer) without breaking their desktop app.',
        id: 'Menulis ke database klien yang sedang berjalan lewat 3 alur posting yang dijaga (opname, penyesuaian, pindah gudang) tanpa mengganggu aplikasi desktop mereka.'
      },
      {
        en: 'Built opname review: check results, recount, and post stock adjustments, covered by 553 automated tests.',
        id: 'Membangun review opname: cek hasil, hitung ulang, dan posting penyesuaian stok, dijaga 553 tes otomatis.'
      },
      {
        en: 'Merged Inventory and Accounting into one app with a shared login, user management, and report downloads (1,000+ automated tests in one suite).',
        id: 'Menggabungkan Inventori dan Akuntansi jadi satu aplikasi dengan login, manajemen pengguna, dan unduhan laporan bersama (1.000+ tes dalam satu suite).'
      }
    ],
    stack: ['Laravel', 'SQL Server', 'Alpine.js', 'Tailwind CSS'],
    images: [{ src: '/images/projects/varia-inventori-dashboard.webp', kind: 'desktop' }]
  },
  {
    id: 'varia-stock-opname',
    category: 'mobile',
    title: { en: 'Varia Stock Opname PWA', id: 'Varia Stock Opname PWA' },
    client: { en: 'Motorcycle parts retailer', id: 'Toko suku cadang motor' },
    period: { en: 'Aug to Nov 2026', id: 'Agu sampai Nov 2026' },
    summary: {
      en: 'Phone app (PWA) for warehouse staff to count stock by scanning barcodes.',
      id: 'Aplikasi HP (PWA) untuk petugas gudang menghitung stok dengan scan barcode.'
    },
    points: [
      {
        en: 'Built 8 mobile screens from scratch: login, opname per warehouse, barcode counting, drafts, opname detail, history, and stock, sales, and purchase recaps.',
        id: 'Membangun 8 layar HP dari awal: login, opname per gudang, hitung dengan scan barcode, draf, detail opname, riwayat, serta rekap stok, penjualan, dan pembelian.'
      },
      {
        en: 'Counts are saved as drafts and sent to the back office for review, so no count is lost when the browser closes.',
        id: 'Hitungan tersimpan sebagai draf lalu dikirim ke back office untuk direview, jadi tidak ada hitungan yang hilang saat browser tertutup.'
      },
      {
        en: 'Added offline mode and push notifications.',
        id: 'Menambahkan mode offline dan push notification.'
      }
    ],
    stack: ['Laravel', 'Alpine.js', 'PWA'],
    images: [
      { src: '/images/projects/varia-opname-mobile.webp', kind: 'mobile' },
      { src: '/images/projects/varia-stok-mobile.webp', kind: 'mobile' }
    ]
  },
  {
    id: 'xymart-back-office',
    category: 'web',
    title: 'Xymart Back Office',
    client: { en: 'Grocery retail and delivery', id: 'Ritel dan pesan antar kebutuhan harian' },
    period: { en: 'Jul to Nov 2026', id: 'Jul sampai Nov 2026' },
    summary: {
      en: 'Back office for customer service, WhatsApp, and promo banners of a grocery delivery app.',
      id: 'Back office untuk customer service, WhatsApp, dan banner promo aplikasi pesan antar belanja.'
    },
    points: [
      {
        en: 'Deployed GOWA, a WhatsApp gateway written in Go, and connected it to the back office: OTP, CS chat, and follow-ups through one WhatsApp number.',
        id: 'Men-deploy GOWA, gateway WhatsApp berbasis Go, dan menyambungkannya ke back office: OTP, chat CS, dan follow-up lewat satu nomor WhatsApp.'
      },
      {
        en: 'Built Customer Service end to end: support tickets, CS assignment with offline and full-load locks, conversations, internal notes, and real-time chat over WebSocket.',
        id: 'Membangun Customer Service dari awal sampai akhir: tiket support, pembagian CS dengan kunci offline dan penuh, percakapan, catatan internal, dan chat real-time lewat WebSocket.'
      },
      {
        en: 'Built Banner Management with placement, rotation, frequency, and display order.',
        id: 'Membangun Banner Management dengan posisi tampil, rotasi, frekuensi, dan urutan.'
      },
      {
        en: 'Load-tested 30+ driver and customer API endpoints with JMeter at 150 concurrent users; every GET endpoint held a 0% error rate.',
        id: 'Menguji beban 30+ endpoint API driver dan customer dengan JMeter, 150 pengguna bersamaan; semua endpoint GET 0% error.'
      }
    ],
    stack: ['Laravel', 'Livewire', 'Tailwind CSS', 'GOWA'],
    // dari prototipe desain resmi proyek; nomor WhatsApp disamarkan
    images: [
      { src: '/images/projects/xymart-bo-support.webp', kind: 'desktop' },
      { src: '/images/projects/xymart-bo-whatsapp.webp', kind: 'desktop' },
      { src: '/images/projects/xymart-bo-banner.webp', kind: 'desktop' }
    ]
  },
  {
    id: 'xymart-customer-app',
    category: 'mobile',
    title: 'Xymart Customer App',
    client: { en: 'Grocery retail and delivery', id: 'Ritel dan pesan antar kebutuhan harian' },
    period: { en: 'Jul to Aug 2026', id: 'Jul sampai Agu 2026' },
    summary: {
      en: 'Flutter app for customers to shop, pay, and track grocery orders.',
      id: 'Aplikasi Flutter untuk pelanggan belanja, bayar, dan lacak pesanan.'
    },
    points: [
      {
        en: 'Built most of the app: 19 of its 21 feature modules, from home, shelves, and search to checkout, coupons, and order tracking.',
        id: 'Membangun hampir seluruh aplikasi: 19 dari 21 modul fitur, dari beranda, rak, dan pencarian sampai checkout, kupon, dan lacak pesanan.'
      },
      {
        en: 'Built phone number login with WhatsApp OTP, plus guest mode.',
        id: 'Membangun login nomor HP dengan OTP lewat WhatsApp, plus mode tamu.'
      },
      {
        en: 'Built map pin addresses, payment, and live order status, with home banners and promos driven by the back office.',
        id: 'Membangun alamat dengan pin peta, pembayaran, dan status pesanan, dengan banner beranda dan promo yang diatur dari back office.'
      }
    ],
    stack: ['Flutter', 'Dart', 'GetX', 'Firebase', 'Google Maps'],
    images: [
      { src: '/images/projects/xymart-home-mobile.webp', kind: 'mobile' },
      { src: '/images/projects/xymart-shelf-mobile.webp', kind: 'mobile' },
      { src: '/images/projects/xymart-cart-mobile.webp', kind: 'mobile' }
    ]
  }
]

export const projects = [
  {
    title: 'Website Ruang Karya MAN 1 Gresik',
    category: 'web',
    description: {
      en: 'Marketplace for selling student-made furniture, fashion, and handicrafts, with customer and admin features.',
      id: 'Marketplace untuk menjual furnitur, fashion, dan kerajinan karya siswa, dengan fitur pelanggan dan admin.'
    },
    tools: ['Laravel', 'MVC', 'MySQL'],
    image: '/images/ruangkarya.jpeg',
    links: [
      { label: 'GitHub', href: 'https://github.com/safiracn/Website-Ruang-Karya-MAN-1-Gresik---Kelompok-4---Kelas-IV-B.git' }
    ]
  },
  {
    title: 'MONY, UI/UX Design',
    category: 'uiux',
    description: {
      en: 'UI/UX design for a pawn-based savings and loan cooperative app, for members and administrators.',
      id: 'Desain UI/UX aplikasi koperasi simpan pinjam berbasis gadai, untuk anggota dan admin.'
    },
    tools: ['Figma'],
    image: '/images/monyuiux.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/iRhuO0qTkJZssR2fLd7Sut/PEMMOB?node-id=1018-263&t=DfcPkgTPqBAhr0uI-1' }
    ]
  },
  {
    title: 'MONY, Savings and Loan App',
    category: 'mobile',
    description: {
      en: 'Mobile app for a pawn-based savings and loan cooperative, built with an MVVM architecture.',
      id: 'Aplikasi mobile koperasi simpan pinjam berbasis gadai, dibangun dengan arsitektur MVVM.'
    },
    tools: ['Flutter', 'MVVM'],
    image: '/images/monymobile.png',
    links: [
      { label: 'APK', href: 'https://www.mediafire.com/file/us26zx00zfbop3d/app-release.apk/file' },
      { label: 'GitHub', href: 'https://github.com/safiracn/MONY-APLIKASISIMPANPINJAMBERBASISGADAI.git' }
    ]
  },
  {
    title: 'Cloud Service Usage Impact Analysis',
    category: 'data',
    description: {
      en: 'Statistical analysis (regression, chi-square, t-test, ANOVA, SEM-PLS) showing cloud service use has a significant positive effect on student academic effectiveness (path coefficient 0.534, p < 0.001).',
      id: 'Analisis statistik (regresi, chi-square, t-test, ANOVA, SEM-PLS) yang menunjukkan penggunaan layanan cloud berpengaruh positif signifikan pada efektivitas akademik mahasiswa (koefisien jalur 0.534, p < 0.001).'
    },
    tools: ['Jamovi', 'WarpPLS'],
    image: '/images/statkom.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1hlx-LT9E8BRIjxeDl8fSRRjFNzx2WDJv/view?usp=sharing' }
    ]
  },
  {
    title: 'LOWONG, Job Platform',
    category: 'uiux',
    description: {
      en: 'UI/UX design for a job platform for part-time, freelance, and volunteer work.',
      id: 'Desain UI/UX platform lowongan kerja paruh waktu, freelance, dan relawan.'
    },
    tools: ['Figma'],
    image: '/images/lowong.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/XEgMmO4qARv9hECYTRGb5V/E-BUSINESS?node-id=1237-4905&t=9zxwbYUEXq30n4sD-1' }
    ]
  },
  {
    title: 'LUNARA (Lancar Usaha Rakyat)',
    category: 'uiux',
    description: {
      en: 'UI/UX design for a platform that helps small business owners grow.',
      id: 'Desain UI/UX platform untuk membantu pelaku usaha kecil berkembang.'
    },
    tools: ['Figma'],
    image: '/images/lunara.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/SzKMPkJSzmgusf1rWK851N/UI-UX-Lunara_Localscape?node-id=0-1&t=XERhwXfMDUj7WYRU-1' }
    ]
  },
  {
    title: 'Lingora, Sign Language Learning App',
    category: 'uiux',
    description: {
      en: 'Gamified sign language (BISINDO and SIBI) learning app with gesture recognition, for Samsung Solve for Tomorrow 2026.',
      id: 'Aplikasi belajar bahasa isyarat (BISINDO dan SIBI) bergaya game dengan pengenalan gerakan, untuk Samsung Solve for Tomorrow 2026.'
    },
    tools: ['Design Thinking', 'Figma'],
    image: '/images/lingora.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/7RDXzBiiOwW3EM9WPHJjha/SFT-TIM-RAJAWALI?node-id=0-1&t=GZ5L0F2uecI6Cp4I-1' },
      { label: 'Report', href: 'https://drive.google.com/file/d/1mDK18Z1l-GGuRiU7XLP_BbxdRmuEYL1u/view?usp=sharing' }
    ]
  },
  {
    title: 'IT Performance Dashboard, Wowrack',
    category: 'data',
    description: {
      en: 'KPI dashboard that measures IT performance with the IT Balanced Scorecard framework.',
      id: 'Dashboard KPI untuk mengukur kinerja TI dengan kerangka IT Balanced Scorecard.'
    },
    tools: ['Web dashboard', 'IT BSC'],
    image: '/images/pkti.jpeg',
    links: [{ label: 'Live', href: 'https://v0-dashboard-deployment-chi.vercel.app/' }]
  },
  {
    title: 'Project Planning, Ruang Karya MAN 1 Gresik',
    category: 'pm',
    description: {
      en: 'Project plan for an e-commerce website: charter, scope, WBS, schedule, budget, risks, and Scrum sprints.',
      id: 'Rencana proyek website e-commerce: project charter, ruang lingkup, WBS, jadwal, anggaran, risiko, dan sprint Scrum.'
    },
    tools: ['Agile Scrum', 'Notion', 'Gantt Chart'],
    image: '/images/mpsi.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1M0C4SWCxx9QmkhuqT84jNC1Tb4R1xyPn/view?usp=sharing' }
    ]
  }
]
