// Label per kategori (warna teksnya di CSS .cat-*).
export const categories = {
  data: { label: 'Data Analytics' },
  web: { label: 'Web Development' },
  mobile: { label: 'Mobile App' },
  uiux: { label: 'UI/UX Design' },
  desktop: { label: 'Desktop App' },
  pm: { label: 'Project Management' }
}

// Project utama dari magang di PT. ORDO Teknologi Karya, tampil sebagai studi kasus.
// Screenshot diambil dari aplikasi asli; angka dan nama pelanggan klien sudah disamarkan.
export const featuredProjects = [
  {
    id: 'tulus-bahagia',
    title: 'Tulus Bahagia ERP',
    client: 'PT Tulus Bahagia, LPG distribution',
    period: 'Oct to Nov 2026',
    role: 'Full Stack Developer',
    summary:
      'Back office for an LPG distributor that runs purchasing (SPS), delivery orders, warehouse stock, sales, invoicing, tax invoices, and daily cash in one system. This was my main internship project.',
    contributions: [
      'Built the Sangu module end to end: city, sub-city, and route masters, one form that ties a trip to its sales and records the cash out, plus a filterable report.',
      'Built the Cash Flow module with cash in, cash out, and fund transfers, and made sure no bank account can go below zero from SPS payments or transfers.',
      'Built Stock Opname (backend and screens) so physical counts correct the system stock.',
      'Rewrote the sales, SPS, and DO reports to one row per transaction with Excel and PDF exports that run in the background for large date ranges.',
      'Moved every dropdown in the app (customers, products, vendors, drivers, routes, banks) to AJAX search so pages stay fast as master data grows.',
      'Wrote the user guide and the PRD draft for the client.'
    ],
    stack: ['Laravel 9', 'PHP 8', 'MySQL', 'JavaScript', 'Laravel Excel', 'DomPDF'],
    images: [{ src: '/images/projects/tulus-bahagia-login.webp', alt: 'Tulus Bahagia sign-in screen', kind: 'desktop', caption: 'Sign-in screen' }]
  },
  {
    id: 'varia-accounting',
    title: 'Varia Motor Accounting',
    client: 'Varia Motor, motorcycle parts retail',
    period: 'Oct to Dec 2026',
    role: 'Full Stack Developer',
    summary:
      'Accounting for a parts retailer that already runs its sales and purchasing in a desktop system (VMIST). Sales, purchase, and return notes are read from that database every 15 minutes and turned into journals, so the finance team only records costs that happen outside a note.',
    contributions: [
      'Built the automatic note reader with a lock so two runs never post the same note twice.',
      'Built the general journal with drafts, bulk posting, reversals, and corrections, plus the general ledger with running balances.',
      'Built financial statements, receivable and payable aging per note, VAT recap, and tax invoices with invoice numbers imported from Coretax.',
      'Built month-end and year-end closing: sequential period locks, stock pull for cost of goods sold, bank balance checks, and closing entries to retained earnings.',
      'Built the first-run setup wizard (business profile, chart of accounts import, journal rules, opening balances) and Excel/PDF export on every menu.',
      'Merged the module into Varia Suite so inventory and accounting share one login and sidebar.'
    ],
    stack: ['Laravel 12', 'PHP 8.2', 'SQL Server', 'Alpine.js', 'Tailwind CSS'],
    images: [
      { src: '/images/projects/varia-accounting-ringkasan.webp', alt: 'Varia Motor Accounting financial summary', kind: 'desktop', caption: 'Financial summary. Client figures are blurred.' },
      { src: '/images/projects/varia-accounting-buku-besar.webp', alt: 'Varia Motor Accounting general ledger', kind: 'desktop', caption: 'General ledger' }
    ]
  },
  {
    id: 'varia-inventory',
    title: 'Varia Inventory and Mobile Stock Opname (PWA)',
    client: 'Varia Motor, motorcycle parts retail',
    period: 'Aug to Nov 2026',
    role: 'Full Stack Developer',
    summary:
      'A web back office on top of the client\'s existing database for stock, warehouses, transfers, and returns, with a phone app (PWA) that staff use to count stock by scanning barcodes.',
    contributions: [
      'Built the stock opname flow: count sessions per staff account, barcode scanning with the phone camera, admin review, recount requests, and posting adjustments to stock.',
      'Made the PWA usable on a shaky connection: offline state, push notifications, and a guard so two sessions cannot cut the same stock twice.',
      'Added a circuit breaker for the client database connection so closing a session does not time out when their server drops.',
      'Built warehouse and region transfers, purchase and sales returns, master data, user roles, and an activity log with change details.',
      'Printed outputs for adjustment proofs and recount reports, and unified every export to XLSX.'
    ],
    stack: ['Laravel 12', 'PHP 8.2', 'SQL Server', 'Alpine.js', 'Tailwind CSS', 'PWA'],
    images: [
      { src: '/images/projects/varia-inventori-dashboard.webp', alt: 'Varia inventory dashboard', kind: 'desktop', caption: 'Back office dashboard. Client figures are blurred.' },
      { src: '/images/projects/varia-opname-mobile.webp', alt: 'Stock opname home on a phone', kind: 'mobile', caption: 'Stock opname on the phone' },
      { src: '/images/projects/varia-stok-mobile.webp', alt: 'Stock list on a phone', kind: 'mobile', caption: 'Stock list' }
    ]
  },
  {
    id: 'xymart',
    title: 'XYMart User App',
    client: 'XYMart, grocery retail and delivery',
    period: 'Jul to Aug 2026',
    role: 'Mobile Developer (Flutter)',
    summary:
      'The customer app for XYMart: browse store shelves, check out, pay, and follow the order until the driver arrives. I worked on the v2 redesign, turning new designs into screens and wiring them to the backend.',
    contributions: [
      'Built the guest role so people can browse before signing up, plus the new bottom navigation.',
      'Built phone number login with OTP, email verification for sign-ups without a phone, and the forgot-password OTP flow.',
      'Built ID card verification (upload, preview, retake, pending, approved, rejected) for age-restricted items.',
      'Reworked delivery addresses with a map pin and the current location as the default when no address is saved.',
      'Built payment screens for debit cards and e-wallets, payment timeout and failure pages, order status, and invoices.',
      'Integrated banner management, maintenance mode, and the Terms and Privacy pages.'
    ],
    stack: ['Flutter', 'Dart', 'GetX', 'Firebase Cloud Messaging', 'Google Maps', 'REST API'],
    images: []
  }
]

export const projects = [
  {
    title: 'Website Ruang Karya MAN 1 Gresik',
    category: 'web',
    description:
      'Built a web-based marketplace platform for promoting and selling student-produced furniture, fashion products, and handicrafts, with dedicated features for customers and administrators.',
    tools: ['Laravel', 'MVC', 'MySQL'],
    image: '/images/ruangkarya.jpeg',
    links: [
      { label: 'GitHub', href: 'https://github.com/safiracn/Website-Ruang-Karya-MAN-1-Gresik---Kelompok-4---Kelas-IV-B.git' }
    ]
  },
  {
    title: 'MONY, UI/UX Design',
    category: 'uiux',
    description:
      'Created UI/UX designs for a pawn-based savings and loan cooperative application, focusing on intuitive workflows for both members and administrators.',
    tools: ['Figma'],
    image: '/images/monyuiux.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/iRhuO0qTkJZssR2fLd7Sut/PEMMOB?node-id=1018-263&t=DfcPkgTPqBAhr0uI-1' }
    ]
  },
  {
    title: 'MONY, Savings and Loan Cooperative App',
    category: 'mobile',
    description:
      'Developed a mobile application for a pawn-based savings and loan cooperative, enabling members to access financial services and administrators to manage cooperative operations through a structured MVVM architecture.',
    tools: ['Flutter', 'MVVM'],
    image: '/images/monymobile.png',
    links: [
      { label: 'Download APK', href: 'https://www.mediafire.com/file/us26zx00zfbop3d/app-release.apk/file' },
      { label: 'GitHub', href: 'https://github.com/safiracn/MONY-APLIKASISIMPANPINJAMBERBASISGADAI.git' }
    ]
  },
  {
    title: 'Cloud Service Usage Impact Analysis',
    category: 'data',
    description:
      'Conducted descriptive and inferential statistical analysis using Jamovi, testing 5 methods including regression, chi-square, t-test, ANOVA, and Mann-Whitney U, then applying SEM-PLS via WarpPLS, finding a significant positive effect of cloud service usage on student academic effectiveness (path coefficient 0.534, p < 0.001, R-squared 0.29).',
    tools: ['Jamovi', 'WarpPLS'],
    image: '/images/statkom.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1hlx-LT9E8BRIjxeDl8fSRRjFNzx2WDJv/view?usp=sharing' }
    ]
  },
  {
    title: 'LOWONG, Job Platform UI/UX Design',
    category: 'uiux',
    description:
      'Designed a job marketplace platform connecting job seekers and opportunity providers in part-time, freelance, and volunteer categories through a user-friendly and accessible interface.',
    tools: ['Figma'],
    image: '/images/lowong.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/XEgMmO4qARv9hECYTRGb5V/E-BUSINESS?node-id=1237-4905&t=9zxwbYUEXq30n4sD-1' }
    ]
  },
  {
    title: 'LUNARA (Lancar Usaha Rakyat), UI/UX Design',
    category: 'uiux',
    description:
      'Designed a user-centered interface and user experience for a community business empowerment platform aimed at improving accessibility and usability for small business owners.',
    tools: ['Figma'],
    image: '/images/lunara.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/SzKMPkJSzmgusf1rWK851N/UI-UX-Lunara_Localscape?node-id=0-1&t=XERhwXfMDUj7WYRU-1' }
    ]
  },
  {
    title: 'Lingora, Sign Language Learning App',
    category: 'uiux',
    description:
      'Designed a gamified sign language learning app for Samsung Solve for Tomorrow 2026. It uses gesture recognition to give real-time feedback, with structured learning paths and challenges for BISINDO and SIBI.',
    tools: ['Design Thinking', 'Figma'],
    image: '/images/lingora.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/7RDXzBiiOwW3EM9WPHJjha/SFT-TIM-RAJAWALI?node-id=0-1&t=GZ5L0F2uecI6Cp4I-1' },
      { label: 'Report', href: 'https://drive.google.com/file/d/1mDK18Z1l-GGuRiU7XLP_BbxdRmuEYL1u/view?usp=sharing' }
    ]
  },
  {
    title: 'IT Performance Measurement Dashboard, Wowrack Case Study',
    category: 'data',
    description:
      'Developed an interactive web-based KPI dashboard for measuring IT performance using Wowrack as the case study. The dashboard applies the IT Balanced Scorecard (IT BSC) framework to visualize key performance indicators across Corporate Contribution, Customer Orientation, Operational Excellence, and Future Orientation.',
    tools: ['Web dashboard', 'IT BSC'],
    image: '/images/pkti.jpeg',
    links: [{ label: 'Live dashboard', href: 'https://v0-dashboard-deployment-chi.vercel.app/' }]
  },
  {
    title: 'Information System Project Planning, Ruang Karya MAN 1 Gresik',
    category: 'pm',
    description:
      'Developed a project management plan for the Ruang Karya MAN 1 Gresik e-commerce website: project charter, scope, work breakdown structure (WBS), schedule, budget, risk management, resource planning, and Agile Scrum sprint planning.',
    tools: ['Agile Scrum', 'Notion', 'Gantt Chart', 'WBS'],
    image: '/images/mpsi.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1M0C4SWCxx9QmkhuqT84jNC1Tb4R1xyPn/view?usp=sharing' }
    ]
  }
]
