import { reactive } from 'vue'
import { supabase } from '../lib/supabase'
import { localExtra } from '../content'
import { profile as localProfile } from '../data/profile'
import { SETTINGS_COLUMNS } from './settings'
import { sanitizeDesign } from '../design'

// Satu salinan baris site_settings untuk semua halaman pengaturan di /admin.
// `record` berbentuk datar: kolom tabel + isi `extra`. Nilai kosong diisi data lokal,
// jadi form selalu menampilkan apa yang sekarang tampil di situs.
export const settings = reactive({
  record: null,
  loading: false,
  error: '',
  hasExtra: true, // false = migrasi 2026-12-11 belum dijalankan
  saved: '' // isi record saat terakhir dimuat/disimpan, untuk mendeteksi perubahan
})

export const isDirty = () => !!settings.record && JSON.stringify(settings.record) !== settings.saved

export async function loadSettings(force = false) {
  if (settings.record && !force) return
  settings.loading = true
  settings.error = ''
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
  settings.loading = false
  if (error) {
    settings.error = error.message
    return
  }
  const row = data || {}
  settings.hasExtra = 'extra' in row
  const aboutOf = (lang) => localProfile.about.map((p) => p[lang]).join('\n\n')
  settings.record = {
    ...localExtra(),
    ...(row.extra || {}),
    status_show: row.status_show ?? localProfile.status.show,
    status_en: row.status_en || localProfile.status.text.en,
    status_id: row.status_id || localProfile.status.text.id,
    tagline_en: row.tagline_en || localProfile.tagline.en,
    tagline_id: row.tagline_id || localProfile.tagline.id,
    about_en: row.about_en || aboutOf('en'),
    about_id: row.about_id || aboutOf('id'),
    roles: row.roles?.length ? row.roles : [...localProfile.roles],
    cv_url: row.cv_url || null
  }
  // desain selalu lengkap dan valid, walau tersimpan sebagian atau belum pernah disimpan
  settings.record.design = sanitizeDesign(settings.record.design)
  settings.saved = JSON.stringify(settings.record)
}

export async function saveSettings() {
  const r = settings.record
  const columns = { id: 1, updated_at: new Date().toISOString() }
  const extra = {}
  for (const [key, value] of Object.entries(r)) {
    if (SETTINGS_COLUMNS.includes(key)) columns[key] = typeof value === 'string' ? value.trim() : value
    else extra[key] = value
  }
  if (settings.hasExtra) columns.extra = extra
  const { error } = await supabase.from('site_settings').upsert(columns)
  if (error) throw error
  settings.saved = JSON.stringify(r)
}
