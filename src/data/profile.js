// Data diri & kontak. Teks dua bahasa ditulis { en, id }; **tebal** dirender jadi <strong>.

export const profile = {
  firstName: 'Safira',
  lastName: "Choirun Nisa'",
  fullName: "Safira Choirun Nisa'",
  photo: '/images/foto.png',
  cv: '/cv/cv.pdf',
  // Diketik bergantian di hero
  roles: ['Full Stack Developer', 'Data Analyst'],
  tagline: {
    en: 'Information Systems student who builds back office systems and mobile apps, and enjoys turning data into clear insights.',
    id: 'Mahasiswa Sistem Informasi yang membangun sistem back office dan aplikasi mobile, dan senang mengolah data menjadi insight yang jelas.'
  },
  // Badge status di hero. `show: false` untuk menyembunyikan (nanti diatur dari backoffice).
  status: {
    show: true,
    text: { en: 'Open for Data Analyst internship', id: 'Terbuka untuk magang Data Analyst' }
  },
  about: [
    {
      en: 'Information Systems student passionate about **data analytics and fullstack development**, with hands-on experience in database systems, application development, and business process analysis.',
      id: 'Mahasiswa Sistem Informasi yang tertarik pada **data analytics dan fullstack development**, dengan pengalaman langsung di sistem basis data, pengembangan aplikasi, dan analisis proses bisnis.'
    },
    {
      en: 'During my internship at **PT. ORDO Teknologi Karya** I built back office, accounting, inventory, and mobile app features for four client businesses.',
      id: 'Selama magang di **PT. ORDO Teknologi Karya** saya membangun fitur back office, akuntansi, inventori, dan aplikasi mobile untuk empat bisnis klien.'
    },
    {
      en: 'Through campus organizations and committees I sharpened my **communication, teamwork, and problem solving**.',
      id: 'Lewat organisasi dan kepanitiaan kampus saya mengasah **komunikasi, kerja tim, dan pemecahan masalah**.'
    }
  ],
  facts: [
    { icon: 'graduation', label: { en: 'University', id: 'Universitas' }, value: 'UPN "Veteran" Jawa Timur' },
    { icon: 'award', label: { en: 'GPA', id: 'IPK' }, value: '3.89 / 4.00' },
    { icon: 'mappin', label: { en: 'Based in', id: 'Domisili' }, value: 'Surabaya, Indonesia' }
  ]
}

export const socials = [
  { brand: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/safiracn' },
  { brand: 'github', label: 'GitHub', href: 'https://github.com/safiracn' },
  { label: 'Instagram', href: 'https://www.instagram.com/safiracn_', image: '/images/ig.webp' }
]

export const contact = {
  whatsapp: '6285859249749',
  whatsappDisplay: '+62 858-5924-9749',
  email: 'firafizua@gmail.com',
  address:
    'Jl. Raya Wonoayu, Dsn. Pager RT. 03, RW. 01, Ds. Pagerngumbuk, Kec. Wonoayu, Kab. Sidoarjo, Jawa Timur 61261',
  mapsLink: 'https://maps.app.goo.gl/d75981oLqx8ihr2RA?g_st=ic',
  mapEmbedSrc:
    'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3956.355853725231!2d112.6156500745484!3d-7.425813673148017!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zN8KwMjUnMzMuMCJTIDExMsKwMzcnMDUuNiJF!5e0!3m2!1sid!2sid!4v1783490133446!5m2!1sid!2sid'
}
