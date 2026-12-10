import { createClient } from '@supabase/supabase-js'

// Diisi lewat .env.local (lokal) dan Environment Variables di Vercel.
// Kalau kosong, situs tetap jalan dengan data lokal di src/data/.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// "Ingat saya di komputer ini" (halaman masuk backoffice):
//   aktif  -> sesi login disimpan di localStorage, tetap masuk walau browser ditutup
//   mati   -> sesi login di sessionStorage, hilang saat tab/browser ditutup
// Hanya token sesi yang dipindah; data lain milik Supabase (mis. code verifier link email) tetap di
// localStorage supaya link yang dibuka di tab baru tetap jalan.
const REMEMBER_KEY = 'admin-remember'
const isSessionKey = (key) => key.endsWith('-auth-token')

function store(kind) {
  try {
    return window[kind]
  } catch (e) {
    return null // penyimpanan diblokir browser
  }
}

export function isRemembered() {
  return store('localStorage')?.getItem(REMEMBER_KEY) === '1'
}

export function setRemembered(on) {
  const local = store('localStorage')
  if (on) local?.setItem(REMEMBER_KEY, '1')
  else local?.removeItem(REMEMBER_KEY)
}

const authStorage = {
  getItem: (key) => store('localStorage')?.getItem(key) ?? store('sessionStorage')?.getItem(key) ?? null,
  setItem(key, value) {
    const local = store('localStorage')
    const session = store('sessionStorage')
    if (!isSessionKey(key) || isRemembered() || !session) {
      local?.setItem(key, value)
      session?.removeItem(key)
    } else {
      session.setItem(key, value)
      local?.removeItem(key)
    }
  },
  removeItem(key) {
    store('localStorage')?.removeItem(key)
    store('sessionStorage')?.removeItem(key)
  }
}

export const supabase = url && anonKey ? createClient(url, anonKey, { auth: { storage: authStorage } }) : null

export const STORAGE_BUCKET = 'portfolio'
