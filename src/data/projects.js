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
      en: 'Back office for purchasing, delivery orders, stock, sales, invoices, and daily cash. My main internship project.',
      id: 'Back office untuk pembelian, delivery order, stok, penjualan, invoice, dan kas harian. Proyek utama magang saya.'
    },
    points: [
      {
        en: 'Built the Sangu (driver trip allowance) and Cash Flow modules end to end.',
        id: 'Membangun modul Sangu (uang jalan sopir) dan Cash Flow dari awal sampai akhir.'
      },
      {
        en: 'Built Stock Opname and reports with Excel/PDF export for large data.',
        id: 'Membangun Stock Opname dan laporan dengan ekspor Excel/PDF untuk data besar.'
      },
      {
        en: 'Moved every dropdown to AJAX search so pages stay fast.',
        id: 'Mengubah semua dropdown menjadi pencarian AJAX agar halaman tetap cepat.'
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
      en: 'Accounting that turns sales and purchase notes from the client\'s desktop system into journals automatically.',
      id: 'Sistem akuntansi yang otomatis mengubah nota penjualan dan pembelian dari sistem desktop klien menjadi jurnal.'
    },
    points: [
      {
        en: 'Built the auto journal reader, general journal, and general ledger.',
        id: 'Membangun pembaca jurnal otomatis, jurnal umum, dan buku besar.'
      },
      {
        en: 'Built financial reports, receivables and payables aging, and tax invoices.',
        id: 'Membangun laporan keuangan, umur piutang dan hutang, serta faktur pajak.'
      },
      {
        en: 'Built month-end and year-end closing.',
        id: 'Membangun tutup buku bulanan dan tahunan.'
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
      en: 'Web back office for stock, warehouses, and stock opname results.',
      id: 'Back office web untuk stok, gudang, dan hasil stock opname.'
    },
    points: [
      {
        en: 'Built the opname review: check results, recount, and post stock adjustments.',
        id: 'Membangun review opname: cek hasil, hitung ulang, dan posting penyesuaian stok.'
      },
      {
        en: 'Built warehouse transfers, returns, user roles, and activity logs.',
        id: 'Membangun pindah gudang, retur, hak akses pengguna, dan log aktivitas.'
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
        en: 'Built the counting flow: start a session, scan, and send results to the back office.',
        id: 'Membangun alur hitung: mulai sesi, scan, lalu kirim hasil ke back office.'
      },
      {
        en: 'Added offline state and push notifications.',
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
      en: 'Back office for customer service, WhatsApp, and promo banners.',
      id: 'Back office untuk customer service, WhatsApp, dan banner promo.'
    },
    points: [
      {
        en: 'Built Customer Service: support tickets, CS assignment, and chats that come in from WhatsApp.',
        id: 'Membangun Customer Service: tiket support, pembagian CS, dan chat yang masuk dari WhatsApp.'
      },
      {
        en: 'Deployed GOWA, a WhatsApp gateway written in Go, for OTP, CS chat, and follow-ups.',
        id: 'Men-deploy GOWA, gateway WhatsApp berbasis Go, untuk OTP, chat CS, dan follow-up.'
      },
      {
        en: 'Built Banner Management with rotation, frequency, and display order in the app.',
        id: 'Membangun Banner Management dengan rotasi, frekuensi, dan urutan tampil di aplikasi.'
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
      en: 'Customer app for shopping, paying, and tracking orders.',
      id: 'Aplikasi pelanggan untuk belanja, bayar, dan lacak pesanan.'
    },
    points: [
      {
        en: 'Built phone number login with OTP over WhatsApp, plus guest mode.',
        id: 'Membangun login nomor HP dengan OTP lewat WhatsApp, plus mode tamu.'
      },
      {
        en: 'Connected home banners and promo details to the back office.',
        id: 'Menyambungkan banner beranda dan detail promo ke back office.'
      },
      {
        en: 'Built map pin addresses, payment, and order status screens.',
        id: 'Membangun alamat dengan pin peta, pembayaran, dan status pesanan.'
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
