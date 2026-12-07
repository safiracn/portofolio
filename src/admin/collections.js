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
//   checkbox                 -> boolean

const categoryOptions = [
  { value: 'data', label: 'Analisis Data' },
  { value: 'web', label: 'Pengembangan Web' },
  { value: 'mobile', label: 'Aplikasi Mobile' },
  { value: 'uiux', label: 'Desain UI/UX' },
  { value: 'desktop', label: 'Aplikasi Desktop' },
  { value: 'pm', label: 'Manajemen Proyek' }
]

export const collections = [
  {
    key: 'featured',
    label: 'Proyek magang',
    icon: 'briefcase',
    subtitle: (r) => [r.client_en, r.period_en].filter(Boolean).join(' · '),
    table: 'projects',
    filter: { featured: true },
    titleKey: 'title_en',
    thumb: (r) => r.images?.[0]?.src,
    fields: [
      { key: 'title', type: 'bi', label: 'Judul', required: true },
      { key: 'slug', type: 'text', label: 'Slug (anchor, huruf kecil-dan-strip)', placeholder: 'tulus-bahagia' },
      { key: 'client', type: 'bi', label: 'Klien' },
      { key: 'period', type: 'bi', label: 'Periode' },
      { key: 'summary', type: 'bi-textarea', label: 'Ringkasan (1 kalimat)' },
      { key: 'points', type: 'points', label: 'Yang saya kerjakan (maks. 3 poin)' },
      { key: 'tools', type: 'tags', label: 'Stack (pisahkan dengan koma)' },
      { key: 'images', type: 'images', label: 'Screenshot' },
      { key: 'published', type: 'checkbox', label: 'Tampilkan di situs', default: true }
    ]
  },
  {
    key: 'projects',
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
      { key: 'published', type: 'checkbox', label: 'Tampilkan di situs', default: true }
    ]
  },
  {
    key: 'organizations',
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
      { key: 'image', type: 'image', label: 'Foto' }
    ]
  },
  {
    key: 'committees',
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
      { key: 'image', type: 'image', label: 'Foto' }
    ]
  },
  {
    key: 'publications',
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
      { key: 'href', type: 'text', label: 'Link artikel', required: true }
    ]
  },
  {
    key: 'blog',
    label: 'Blog',
    icon: 'send',
    subtitle: (r) => r.source,
    table: 'writings',
    filter: { kind: 'blog' },
    titleKey: 'title',
    fields: [
      { key: 'title', type: 'text', label: 'Judul', required: true },
      { key: 'source', type: 'text', label: 'Platform', default: 'Kompasiana' },
      { key: 'href', type: 'text', label: 'Link tulisan', required: true }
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
    } else if (['points', 'images', 'links'].includes(f.type)) {
      record[f.key] = []
    } else if (f.type === 'tags') {
      record[f.key] = []
    } else if (f.type === 'checkbox') {
      record[f.key] = f.default ?? false
    } else {
      record[f.key] = f.default ?? ''
    }
  }
  return record
}
