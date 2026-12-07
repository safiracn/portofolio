import { createClient } from '@supabase/supabase-js'

// Diisi lewat .env.local (lokal) dan Environment Variables di Vercel.
// Kalau kosong, situs tetap jalan dengan data lokal di src/data/.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anonKey ? createClient(url, anonKey) : null

export const STORAGE_BUCKET = 'portfolio'
