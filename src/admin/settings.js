// Halaman pengaturan di /admin. Semuanya menyimpan ke satu baris `site_settings`:
// kolom yang sudah ada (status, tagline, about, roles, cv_url) dan sisanya di kolom JSON `extra`.
// Menambah pengaturan baru cukup menambah field di sini dan membacanya di src/content.js (applyExtra).
import { brandLabels } from '../components/AppIcon.vue'

// Kolom asli tabel site_settings; field lain disimpan di `extra`
export const SETTINGS_COLUMNS = ['status_show', 'status_en', 'status_id', 'tagline_en', 'tagline_id', 'about_en', 'about_id', 'roles', 'cv_url']

const brandOptions = [
  { value: '', label: 'Tanpa logo bawaan (pakai gambar)' },
  ...Object.entries(brandLabels).map(([value, label]) => ({ value, label }))
]

const factIcons = ['graduation', 'award', 'mappin', 'briefcase', 'code', 'users', 'globe', 'stats', 'database', 'mail', 'phone', 'office'].map(
  (value) => ({ value, label: value })
)

// Section yang bisa disembunyikan. Hero selalu tampil.
export const SECTIONS = [
  { id: 'about', label: 'Tentang saya, pendidikan, skill' },
  { id: 'experience', label: 'Pengalaman kerja' },
  { id: 'projects', label: 'Proyek' },
  { id: 'publication', label: 'Publikasi dan blog' },
  { id: 'organization', label: 'Organisasi dan kepanitiaan' },
  { id: 'contact', label: 'Kontak' }
]

export const settingsPages = [
  {
    key: 'profile',
    label: 'Profil',
    icon: 'users',
    description: 'Nama, foto, teks hero, about me, fakta singkat, dan CV.',
    groups: [
      {
        title: 'Identitas',
        fields: [
          { key: 'first_name', type: 'text', label: 'Nama depan', required: true },
          { key: 'last_name', type: 'text', label: 'Nama belakang (tampil berwarna)' },
          { key: 'photo', type: 'image', label: 'Foto di hero', hint: 'Disarankan PNG dengan latar transparan, rasio sekitar 9:10.' }
        ]
      },
      {
        title: 'Hero',
        fields: [
          { key: 'roles', type: 'tags', label: 'Peran yang diketik bergantian (pisahkan dengan koma)', placeholder: 'Full Stack Developer, Data Analyst' },
          { key: 'tagline', type: 'bi-textarea', label: 'Tagline', rows: 2 },
          {
            key: 'status_show',
            type: 'checkbox',
            label: 'Badge status',
            hintOn: 'Badge hijau tampil di atas nama',
            hintOff: 'Badge disembunyikan'
          },
          { key: 'status', type: 'bi', label: 'Teks badge', placeholder: 'Open for Data Analyst internship' },
          { key: 'cv_url', type: 'file', label: 'File CV (tombol Download CV)', hint: 'Kosong = memakai /cv/cv.pdf bawaan situs.' }
        ]
      },
      {
        title: 'About me',
        fields: [
          {
            key: 'about',
            type: 'bi-textarea',
            label: 'Paragraf about me',
            rows: 7,
            hint: 'Pisahkan paragraf dengan satu baris kosong. Tulis **teks** supaya tebal.'
          },
          {
            key: 'facts',
            type: 'list',
            label: 'Fakta singkat (kartu di samping about me)',
            addLabel: 'Tambah fakta',
            itemTitle: (x) => x.value,
            item: [
              { key: 'icon', type: 'select', label: 'Ikon', options: factIcons, default: 'award' },
              { key: 'label', type: 'bi', label: 'Label', placeholder: 'GPA' },
              { key: 'value', type: 'text', label: 'Isi', placeholder: '3.89 / 4.00' }
            ]
          }
        ]
      }
    ]
  },
  {
    key: 'contact',
    label: 'Kontak & sosial',
    icon: 'phone',
    description: 'WhatsApp, email, alamat, peta, dan ikon sosial media di hero.',
    groups: [
      {
        title: 'Kontak',
        fields: [
          { key: 'whatsapp', type: 'text', label: 'Nomor WhatsApp (format internasional, angka saja)', placeholder: '6285859249749' },
          { key: 'whatsapp_display', type: 'text', label: 'Nomor yang ditampilkan', placeholder: '+62 858-5924-9749' },
          { key: 'email', type: 'text', label: 'Email', hint: 'Juga tujuan pesan dari form kontak.' },
          { key: 'address', type: 'textarea', label: 'Alamat', rows: 2 },
          {
            key: 'map_embed',
            type: 'url',
            label: 'Link embed Google Maps',
            placeholder: 'https://www.google.com/maps/embed?pb=...',
            hint: 'Google Maps > Bagikan > Sematkan peta > salin isi src="...". Kosongkan untuk menyembunyikan peta.'
          }
        ]
      },
      {
        title: 'Sosial media',
        fields: [
          {
            key: 'socials',
            type: 'list',
            label: 'Ikon di bawah tombol Download CV',
            addLabel: 'Tambah sosial media',
            itemTitle: (x) => x.label,
            item: [
              { key: 'label', type: 'text', label: 'Nama', placeholder: 'LinkedIn' },
              { key: 'href', type: 'url', label: 'Link' },
              { key: 'brand', type: 'select', label: 'Logo', options: brandOptions },
              { key: 'image', type: 'image', label: 'Atau gambar logo sendiri' }
            ]
          }
        ]
      }
    ]
  },
  {
    key: 'skills',
    label: 'Keahlian',
    icon: 'code',
    description: 'Tools yang berjalan di bawah hero, soft skill, dan bahasa.',
    groups: [
      {
        title: 'Tools dan teknologi',
        fields: [
          {
            key: 'tools',
            type: 'list',
            label: 'Dibagi otomatis jadi dua baris berjalan',
            addLabel: 'Tambah tool',
            itemTitle: (x) => x.label,
            item: [
              { key: 'label', type: 'text', label: 'Nama', placeholder: 'Laravel' },
              { key: 'brand', type: 'select', label: 'Logo', options: brandOptions },
              { key: 'image', type: 'image', label: 'Atau gambar logo sendiri' }
            ]
          }
        ]
      },
      {
        title: 'Soft skill dan bahasa',
        fields: [
          { key: 'soft_skills', type: 'points', label: 'Soft skill', addLabel: 'Tambah soft skill' },
          {
            key: 'languages',
            type: 'list',
            label: 'Bahasa',
            addLabel: 'Tambah bahasa',
            itemTitle: (x) => x.name?.en,
            item: [
              { key: 'name', type: 'bi', label: 'Bahasa', placeholder: 'English' },
              { key: 'level', type: 'bi', label: 'Tingkat', placeholder: 'Basic' }
            ]
          }
        ]
      }
    ]
  }
]
