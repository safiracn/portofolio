// Foto di public/images/. Isi `image: null` kalau belum ada, kartu akan menampilkan placeholder.
export const organizations = [
  { name: 'Information System Community (ISCOM)', role: 'Secretary 2', image: '/images/iscom.jpeg' },
  { name: 'Veteran Robotic (VETRO)', role: 'Member', image: '/images/vetro.jpeg' },
  {
    name: 'HIMASIFO UPN "Veteran" Jawa Timur',
    role: 'Staff of Advocacy & Student Welfare Department',
    image: '/images/hima.jpeg'
  }
]

export const committees = [
  { name: 'Aksi Belajar Program', role: 'Teaching Staff', image: '/images/aksibelajar.jpeg' },
  {
    name: 'GRADASI (Gabungan Rangkaian Pengkaderan Sistem Informasi) 2025',
    role: 'Event Division Member & Master of Ceremony, Pekan Serasi / Puncak Pengkaderan Sistem Informasi (PENSI) Day 1',
    image: '/images/gradasi.jpeg'
  },
  { name: 'SICERIA (Sistem Informasi Cerdas dan Peduli Anak) 2025', role: 'Head of Event Division', image: '/images/siceria.jpeg' },
  { name: 'Forbasi (Forum Mahasiswa Baru Sistem Informasi) 2025', role: 'Presenter', image: '/images/forbasi.jpeg' },
  {
    name: 'SITASI (Seminar Nasional dan Teknologi Sistem Informasi) Bela Negara 2025',
    role: 'Event Division Member',
    image: '/images/sitasi.jpeg'
  },
  {
    name: 'Open Talk of the Information Systems Department and the Faculty of Computer Science',
    role: 'Moderator & Event Division Member',
    image: '/images/opentalk.jpeg'
  },
  { name: 'Information Systems Dies Natalis 2025', role: 'Event Division Member', image: '/images/disnat.jpeg' },
  { name: 'Islamic Education Final Project', role: 'Project Leader & Presenter', image: '/images/agama.jpeg' },
  {
    name: 'Sosialisasi Informasi dan Arahan Persiapan Skripsi (SIAPS) 2025',
    role: 'Moderator & Master of Ceremony',
    image: '/images/siaps.jpeg'
  },
  { name: 'Blood Donation Program', role: 'Event Division Member', image: '/images/dondar.jpeg' },
  { name: 'Ramadhan Berbagi Bersama Sistem Informasi (RADIASI)', role: 'Head of Event Division', image: '/images/radiasi.jpeg' },
  {
    name: 'Information Systems Department Student Election (PEMIRA)',
    role: 'Public Relations Member',
    image: '/images/pemira.jpeg'
  },
  { name: 'Aktif Berkarya Bersama Hima (AKSA) 2025', role: 'Master of Ceremony', image: '/images/aksa.jpeg' },
  {
    name: 'ISMURF (Information System Make Unity Relationship Forever)',
    role: 'Fundraising Division Member',
    image: '/images/ismurf.jpeg'
  },
  { name: 'Choir, SMAN 1 Wonoayu', role: 'Member', image: '/images/padus.jpeg' }
]

// Pengalaman kerja. `projects` berisi id dari featuredProjects di projects.js.
// `certificate`: isi path gambar (mis. '/images/certificates/ordo.jpg') begitu sertifikat keluar.
export const internships = [
  {
    company: 'PT. ORDO Teknologi Karya',
    role: 'Full Stack Developer Intern',
    period: '21 Jul to 4 Dec 2026',
    location: 'Surabaya',
    description:
      'A software house that builds back office systems and mobile apps for client businesses. I worked inside client projects from the first ticket to deployment: reading the client\'s flow, building the backend and the screens, testing with the client, and writing the user guides.',
    highlights: [
      'Shipped features in four client systems across distribution, accounting, inventory, and grocery retail.',
      'Worked on top of a client\'s live SQL Server database without breaking the desktop system they already run.',
      'Wrote test cases and user guides, and turned client feedback into fixes.'
    ],
    projects: ['tulus-bahagia', 'varia-accounting', 'varia-inventory', 'xymart'],
    certificate: null
  }
]
