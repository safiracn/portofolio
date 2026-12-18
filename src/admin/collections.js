// Definisi koleksi yang bisa diatur di /admin. Satu editor generik membaca daftar ini.
// Tipe field:
//   text / textarea          -> satu kolom
//   bi / bi-textarea         -> dua kolom `${key}_en` dan `${key}_id`
//   select                   -> pilihan (options)
//   tags                     -> text[] (dipisah koma)
//   points                   -> jsonb [{ en, id }]
//   images                   -> jsonb [{ src, kind }] dengan upload
//   image                    -> satu URL gambar dengan upload
//   links                    -> jsonb [{ label, href }]
//   checkbox                 -> boolean (hintOn / hintOff = keterangan di bawah saklar)
//   relation                 -> dropdown baris tabel lain (tidak disimpan di tabel ini). `relation.listKey`
//                               di tabel itu menyimpan slug baris ini; CollectionEditor yang menyinkronkan.

const categoryOptions = [
  { value: 'data', label: 'Analisis Data' },
  { value: 'web', label: 'Pengembangan Web' },
  { value: 'mobile', label: 'Aplikasi Mobile' },
  { value: 'uiux', label: 'Desain UI/UX' },
  { value: 'desktop', label: 'Aplikasi Desktop' },
  { value: 'pm', label: 'Manajemen Proyek' }
]

const kindOptions = [
  { value: 'web', label: 'Web / back office (screenshot layar lebar)' },
  { value: 'mobile', label: 'Aplikasi HP (tampil dalam bingkai HP, maks. 3 layar)' }
]

const published = { key: 'published', type: 'checkbox', label: 'Tampilkan di situs', default: true }

export const collections = [
  {
    key: 'featured',
    description: 'Sistem klien dari magang. Tampil besar dengan screenshot di section Proyek.',
    label: 'Proyek magang',
    icon: 'briefcase',
    subtitle: (r) => [r.client_en, r.period_en].filter(Boolean).join(' · '),
    table: 'projects',
    filter: { featured: true },
    titleKey: 'title_en',
    thumb: (r) => r.images?.[0]?.src,
    fields: [
      { key: 'title', type: 'bi', label: 'Judul', required: true },
      {
        key: '_experience',
        type: 'relation',
        label: 'Tempat magang',
        relation: { table: 'experiences', labelKey: 'company', imageKey: 'logo', listKey: 'project_slugs', empty: 'Tidak terkait tempat magang' }
      },
      { key: 'category', type: 'select', label: 'Jenis', options: kindOptions, default: 'web' },
      { key: 'slug', type: 'text', label: 'Slug (kosong = dibuat dari judul)', placeholder: 'tulus-bahagia' },
      { key: 'client', type: 'bi', label: 'Klien' },
      { key: 'period', type: 'bi', label: 'Periode' },
      { key: 'summary', type: 'bi-textarea', label: 'Ringkasan (1 kalimat)' },
      { key: 'points', type: 'points', label: 'Yang saya kerjakan (maks. 3 poin)' },
      { key: 'tools', type: 'tags', label: 'Stack (pisahkan dengan koma)' },
      { key: 'images', type: 'images', label: 'Screenshot (untuk aplikasi HP cukup screenshot mentah)' },
      published
    ]
  },
  {
    key: 'projects',
    description: 'Proyek kuliah dan pribadi, dengan filter kategori di situs.',
    label: 'Proyek lain',
    icon: 'code',
    subtitle: (r) => categoryOptions.find((o) => o.value === r.category)?.label || '',
    table: 'projects',
    filter: { featured: false },
    titleKey: 'title_en',
    thumb: (r) => r.images?.[0]?.src,
    fields: [
      { key: 'title', type: 'bi', label: 'Judul', required: true },
      { key: 'category', type: 'select', label: 'Kategori', options: categoryOptions, default: 'web' },
      { key: 'summary', type: 'bi-textarea', label: 'Deskripsi' },
      { key: 'tools', type: 'tags', label: 'Tools (pisahkan dengan koma)' },
      { key: 'images', type: 'images', label: 'Gambar (yang pertama dipakai sebagai cover)' },
      { key: 'links', type: 'links', label: 'Tautan (GitHub, Figma, Report, ...)' },
      published
    ]
  },
  {
    key: 'organizations',
    description: 'Organisasi kampus beserta peran dan foto.',
    label: 'Organisasi',
    icon: 'users',
    subtitle: (r) => r.role_en,
    table: 'activities',
    filter: { kind: 'organization' },
    titleKey: 'name_en',
    thumb: (r) => r.image,
    fields: [
      { key: 'name', type: 'bi', label: 'Nama organisasi', required: true },
      { key: 'role', type: 'bi', label: 'Peran' },
      { key: 'image', type: 'image', label: 'Foto' },
      { key: 'certificate', type: 'image', label: 'Sertifikat (opsional, tombol muncul kalau diisi)' },
      published
    ]
  },
  {
    key: 'committees',
    description: 'Kepanitiaan acara beserta peran dan foto.',
    label: 'Kepanitiaan',
    icon: 'award',
    subtitle: (r) => r.role_en,
    table: 'activities',
    filter: { kind: 'committee' },
    titleKey: 'name_en',
    thumb: (r) => r.image,
    fields: [
      { key: 'name', type: 'bi', label: 'Nama kegiatan', required: true },
      { key: 'role', type: 'bi', label: 'Peran' },
      { key: 'image', type: 'image', label: 'Foto' },
      { key: 'certificate', type: 'image', label: 'Sertifikat (opsional, tombol muncul kalau diisi)' },
      published
    ]
  },
  {
    key: 'publications',
    description: 'Artikel jurnal dan prosiding.',
    label: 'Publikasi',
    icon: 'stats',
    subtitle: (r) => [r.source, r.date_en].filter(Boolean).join(' · '),
    table: 'writings',
    filter: { kind: 'publication' },
    titleKey: 'title',
    fields: [
      { key: 'title', type: 'text', label: 'Judul', required: true },
      { key: 'type', type: 'bi', label: 'Jenis (mis. Journal article / Artikel jurnal)' },
      { key: 'source', type: 'text', label: 'Jurnal / prosiding' },
      { key: 'date', type: 'bi', label: 'Tanggal (mis. Dec 26, 2025 / 26 Des 2025)' },
      { key: 'href', type: 'text', label: 'Link artikel', required: true },
      published
    ]
  },
  {
    key: 'blog',
    description: 'Tulisan di Kompasiana atau platform lain.',
    label: 'Blog',
    icon: 'send',
    subtitle: (r) => r.source,
    table: 'writings',
    filter: { kind: 'blog' },
    titleKey: 'title',
    fields: [
      { key: 'title', type: 'text', label: 'Judul', required: true },
      { key: 'source', type: 'text', label: 'Platform', default: 'Kompasiana' },
      { key: 'href', type: 'text', label: 'Link tulisan', required: true },
      published
    ]
  },
  {
    key: 'experiences',
    description: 'Tempat magang atau kerja. Proyeknya dipilih dari form Proyek magang.',
    label: 'Pengalaman kerja',
    icon: 'briefcase',
    subtitle: (r) => [r.role_en, r.period_en].filter(Boolean).join(' · '),
    table: 'experiences',
    filter: {},
    titleKey: 'company',
    thumb: (r) => r.logo,
    fields: [
      { key: 'company', type: 'text', label: 'Perusahaan', required: true },
      { key: 'role', type: 'bi', label: 'Posisi', required: true },
      { key: 'period', type: 'bi', label: 'Periode (mis. Jul to Dec 2026 / Jul sampai Des 2026)' },
      { key: 'location', type: 'text', label: 'Lokasi' },
      { key: 'description', type: 'bi-textarea', label: 'Deskripsi singkat' },
      { key: 'highlights', type: 'points', label: 'Poin pencapaian' },
      { key: 'logo', type: 'image', label: 'Logo perusahaan' },
      { key: 'certificate', type: 'image', label: 'Sertifikat (opsional, tombol muncul kalau diisi)' },
      published
    ]
  },
  {
    key: 'education',
    description: 'Riwayat sekolah dan kampus di section Tentang saya.',
    label: 'Pendidikan',
    icon: 'graduation',
    subtitle: (r) => r.period_en,
    table: 'education',
    filter: {},
    titleKey: 'school',
    thumb: (r) => r.logo,
    fields: [
      { key: 'school', type: 'text', label: 'Nama sekolah / kampus', required: true },
      { key: 'degree', type: 'bi', label: 'Jurusan' },
      { key: 'meta', type: 'bi', label: 'Keterangan (mis. GPA 3.89 / 4.00 / IPK 3.89 / 4.00)' },
      { key: 'period', type: 'bi', label: 'Periode' },
      { key: 'location', type: 'text', label: 'Lokasi' },
      { key: 'initials', type: 'text', label: 'Inisial (dipakai kalau logo tidak ada)', placeholder: 'UPN' },
      { key: 'logo', type: 'image', label: 'Logo' },
      {
        key: 'current',
        type: 'checkbox',
        label: 'Sedang berjalan',
        hintOn: 'Ditandai border biru dan label Ongoing',
        hintOff: 'Sudah selesai',
        default: false
      },
      published
    ]
  }
]

// Nilai awal form kosong sesuai tipe field
export function emptyRecord(collection) {
  const record = { ...collection.filter }
  for (const f of collection.fields) {
    if (f.type === 'bi' || f.type === 'bi-textarea') {
      record[`${f.key}_en`] = ''
      record[`${f.key}_id`] = ''
    } else if (f.type === 'image') {
      record[f.key] = null
    } else if (['points', 'images', 'links'].includes(f.type)) {
      record[f.key] = []
    } else if (f.type === 'tags') {
      record[f.key] = []
    } else if (f.type === 'relation') {
      record[f.key] = ''
    } else if (f.type === 'checkbox') {
      record[f.key] = f.default ?? false
    } else {
      record[f.key] = f.default ?? ''
    }
  }
  return record
}
