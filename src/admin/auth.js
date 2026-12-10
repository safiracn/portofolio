import { supabase } from '../lib/supabase'

// Satu-satunya akun admin. Harus sama dengan public.is_admin() di Supabase.
export const ADMIN_EMAIL = 'firafizua@gmail.com'

// Keluar otomatis setelah sekian lama tidak ada aktivitas
export const IDLE_LIMIT_MS = 30 * 60 * 1000

// Status akses untuk sesi saat ini:
//   signed-out  belum masuk
//   denied      masuk dengan akun lain (langsung dikeluarkan)
//   mfa-enroll  admin, belum punya authenticator
//   mfa-verify  admin, punya authenticator, belum memasukkan kode di sesi ini
//   ready       admin + 2FA, boleh mengubah data
export async function resolveAccess(session) {
  if (!session) return 'signed-out'
  if (session.user?.email?.toLowerCase() !== ADMIN_EMAIL) return 'denied'
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) throw error
  if (data.currentLevel === 'aal2') return 'ready'
  if (data.nextLevel === 'aal2') return 'mfa-verify'
  return 'mfa-enroll'
}
