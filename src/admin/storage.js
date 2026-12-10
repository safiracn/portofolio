import { supabase, STORAGE_BUCKET } from '../lib/supabase'

// Jenis file yang boleh diunggah. Sama dengan batas bucket di
// supabase/migrations/2026-12-11-keamanan-dan-pengaturan.sql (SVG sengaja ditolak).
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const MAX_BYTES = 15 * 1024 * 1024

// Unggah satu file ke folder `folder/` dan kembalikan URL publiknya
export async function uploadFile(file, folder, allowed = IMAGE_TYPES) {
  if (!allowed.includes(file.type)) {
    throw new Error(`Jenis file ${file.type || 'ini'} tidak didukung.`)
  }
  if (file.size > MAX_BYTES) throw new Error('File lebih dari 15 MB.')
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
  const path = `${folder}/${Date.now()}-${safeName}`
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { contentType: file.type })
  if (error) throw error
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl
}
