// Foto di public/images/. Teks dua bahasa ditulis { en, id }.
const r = {
  member: { en: 'Member', id: 'Anggota' },
  eventMember: { en: 'Event Division Member', id: 'Anggota Divisi Acara' },
  eventHead: { en: 'Head of Event Division', id: 'Ketua Divisi Acara' },
  mc: { en: 'Master of Ceremony', id: 'Pembawa Acara' }
}

export const organizations = [
  { name: 'Information System Community (ISCOM)', role: { en: 'Secretary 2', id: 'Sekretaris 2' }, image: '/images/iscom.jpeg' },
  { name: 'Veteran Robotic (VETRO)', role: r.member, image: '/images/vetro.jpeg' },
  {
    name: 'HIMASIFO UPN "Veteran" Jawa Timur',
    role: { en: 'Staff of Advocacy and Student Welfare Department', id: 'Staf Departemen Advokasi dan Kesejahteraan Mahasiswa' },
    image: '/images/hima.jpeg'
  }
]

export const committees = [
  { name: { en: 'Aksi Belajar Program', id: 'Program Aksi Belajar' }, role: { en: 'Teaching Staff', id: 'Staf Pengajar' }, image: '/images/aksibelajar.jpeg' },
  {
    name: 'GRADASI (Gabungan Rangkaian Pengkaderan Sistem Informasi) 2025',
    role: {
      en: 'Event Division Member and Master of Ceremony, PENSI Day 1',
      id: 'Anggota Divisi Acara dan Pembawa Acara, PENSI Hari 1'
    },
    image: '/images/gradasi.jpeg'
  },
  { name: 'SICERIA (Sistem Informasi Cerdas dan Peduli Anak) 2025', role: r.eventHead, image: '/images/siceria.jpeg' },
  { name: 'Forbasi (Forum Mahasiswa Baru Sistem Informasi) 2025', role: { en: 'Presenter', id: 'Pemateri' }, image: '/images/forbasi.jpeg' },
  { name: 'SITASI (Seminar Nasional dan Teknologi Sistem Informasi) Bela Negara 2025', role: r.eventMember, image: '/images/sitasi.jpeg' },
  {
    name: {
      en: 'Open Talk, Information Systems Department and Faculty of Computer Science',
      id: 'Open Talk Prodi Sistem Informasi dan Fakultas Ilmu Komputer'
    },
    role: { en: 'Moderator and Event Division Member', id: 'Moderator dan Anggota Divisi Acara' },
    image: '/images/opentalk.jpeg'
  },
  { name: { en: 'Information Systems Dies Natalis 2025', id: 'Dies Natalis Sistem Informasi 2025' }, role: r.eventMember, image: '/images/disnat.jpeg' },
  {
    name: { en: 'Islamic Education Final Project', id: 'Proyek Akhir Pendidikan Agama Islam' },
    role: { en: 'Project Leader and Presenter', id: 'Ketua Proyek dan Presenter' },
    image: '/images/agama.jpeg'
  },
  {
    name: 'Sosialisasi Informasi dan Arahan Persiapan Skripsi (SIAPS) 2025',
    role: { en: 'Moderator and Master of Ceremony', id: 'Moderator dan Pembawa Acara' },
    image: '/images/siaps.jpeg'
  },
  { name: { en: 'Blood Donation Program', id: 'Kegiatan Donor Darah' }, role: r.eventMember, image: '/images/dondar.jpeg' },
  { name: 'Ramadhan Berbagi Bersama Sistem Informasi (RADIASI)', role: r.eventHead, image: '/images/radiasi.jpeg' },
  {
    name: { en: 'Information Systems Student Election (PEMIRA)', id: 'Pemilihan Raya Sistem Informasi (PEMIRA)' },
    role: { en: 'Public Relations Member', id: 'Anggota Divisi Humas' },
    image: '/images/pemira.jpeg'
  },
  { name: 'Aktif Berkarya Bersama Hima (AKSA) 2025', role: r.mc, image: '/images/aksa.jpeg' },
  {
    name: 'ISMURF (Information System Make Unity Relationship Forever)',
    role: { en: 'Fundraising Division Member', id: 'Anggota Divisi Dana Usaha' },
    image: '/images/ismurf.jpeg'
  },
  { name: { en: 'Choir, SMAN 1 Wonoayu', id: 'Paduan Suara SMAN 1 Wonoayu' }, role: r.member, image: '/images/padus.jpeg' }
]

// Pengalaman kerja. `projects` berisi id dari featuredProjects di projects.js.
// `certificate`: isi path gambar (mis. '/images/certificates/ordo.jpg') begitu sertifikat keluar.
export const internships = [
  {
    company: 'PT. ORDO Teknologi Karya',
    logo: '/images/ordo-mark.png',
    role: { en: 'Full Stack Developer Intern', id: 'Magang Full Stack Developer' },
    period: { en: 'Jul to Dec 2026', id: 'Jul sampai Des 2026' },
    location: 'Surabaya',
    description: {
      en: 'Software house that builds back office systems and mobile apps for client businesses. I built backend and screens inside client projects, tested with clients, and wrote user guides.',
      id: 'Software house yang membangun sistem back office dan aplikasi mobile untuk bisnis klien. Saya membangun backend dan tampilan di proyek klien, menguji bersama klien, dan menulis panduan pengguna.'
    },
    highlights: [
      {
        en: 'Built 6 apps across 4 client projects in 6 months: 4 back offices, a Flutter customer app, and a stock opname PWA (~980 commits).',
        id: 'Membangun 6 aplikasi di 4 proyek klien dalam 6 bulan: 4 back office, aplikasi pelanggan Flutter, dan PWA stock opname (~980 commit).'
      },
      {
        en: 'Built on top of a client\'s live SQL Server database without breaking their existing desktop system.',
        id: 'Membangun di atas database SQL Server klien yang sedang berjalan tanpa mengganggu sistem desktop mereka.'
      },
      {
        en: 'Wrote 1,300+ automated tests and 266 UAT test cases, load-tested 30+ APIs at 150 concurrent users, and wrote 2 user guides.',
        id: 'Menulis 1.300+ tes otomatis dan 266 test case UAT, menguji beban 30+ API dengan 150 pengguna bersamaan, dan menulis 2 panduan pengguna.'
      }
    ],
    projects: ['tulus-bahagia', 'varia-accounting', 'varia-inventory', 'varia-stock-opname', 'xymart-back-office', 'xymart-customer-app'],
    certificate: null
  }
]
