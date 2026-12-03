// Data diri & kontak. Teks bertanda **tebal** dirender jadi <strong> oleh utils/richText.js.
// Bentuk data sengaja dibuat datar supaya nanti mudah dipindah ke tabel Supabase.

export const profile = {
  firstName: 'Safira',
  lastName: "Choirun Nisa'",
  fullName: "Safira Choirun Nisa'",
  photo: '/images/foto.png',
  cv: '/cv/cv.pdf',
  role: 'Full stack developer and data analytics enthusiast',
  tagline: 'Information Systems student turning data into clear insights and ideas into reliable applications.',
  status: 'Open for a Data Analyst internship',
  about: [
    'Information Systems student passionate about **data analytics and fullstack development**, with hands-on experience in database systems, application development, and business process analysis.',
    'During my internship at **PT. ORDO Teknologi Karya** I built back office, accounting, inventory, and mobile app features for four client businesses, from the database up to the screens their staff use every day.',
    'I learn fast and approach every new dataset or tool with curiosity. Through campus organizations and committees, I have sharpened my **communication, teamwork, and problem solving**. My goal is to **turn data into clear insights** and build reliable applications.'
  ],
  facts: [
    { label: 'University', value: 'UPN "Veteran" Jawa Timur' },
    { label: 'GPA', value: '3.89 / 4.00' },
    { label: 'Based in', value: 'Surabaya, Indonesia' }
  ]
}

export const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/safiracn' },
  { label: 'GitHub', href: 'https://github.com/safiracn' },
  { label: 'Instagram', href: 'https://www.instagram.com/safiracn_' }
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
