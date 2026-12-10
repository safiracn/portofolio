<script setup>
// Masuk ke backoffice dalam dua langkah:
//   1. email + password, atau link masuk ke email admin
//   2. kode 6 digit dari aplikasi authenticator (2FA). Kunjungan pertama: scan QR dulu.
// Database hanya menerima perubahan dari sesi yang lolos dua-duanya (lihat is_admin() di Supabase),
// jadi pengecekan di halaman ini untuk alur tampilan; keamanannya tetap di database.
import { ref, watch, onMounted } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'
import { supabase, isRemembered, setRemembered } from '../lib/supabase'
import { ADMIN_EMAIL } from './auth'
import { theme, toggleTheme } from '../theme'

const props = defineProps({
  step: { type: String, required: true }, // email | mfa-enroll | mfa-verify
  email: { type: String, default: '' }, // email sesi yang sedang login (langkah 2FA)
  notice: { type: String, default: '' }
})
const emit = defineEmits(['verified', 'signout'])

// ---------- Langkah 1: password atau link email ----------
const mode = ref('password') // password | link
// email terakhir diisi otomatis kalau "Ingat saya" aktif; password diisi oleh pengelola password browser
const EMAIL_KEY = 'admin-email'
const remember = ref(isRemembered())
const address = ref((remember.value && localStorage.getItem(EMAIL_KEY)) || '')

// dipanggil sebelum masuk, supaya sesi baru langsung disimpan di tempat yang sesuai
function applyRemember(email) {
  setRemembered(remember.value)
  try {
    if (remember.value) localStorage.setItem(EMAIL_KEY, email)
    else localStorage.removeItem(EMAIL_KEY)
  } catch (e) {}
}
const password = ref('')
const showPassword = ref(false)
const sent = ref(false)
const sending = ref(false)
const error = ref('')

async function signInPassword() {
  error.value = ''
  const value = address.value.trim().toLowerCase()
  if (!value || !password.value) {
    error.value = 'Isi email dan password dulu.'
    return
  }
  sending.value = true
  // Email selain admin tidak dikirim ke server sama sekali; pesannya sama dengan password salah.
  let err = null
  if (value === ADMIN_EMAIL) {
    applyRemember(value)
    ;({ error: err } = await supabase.auth.signInWithPassword({ email: value, password: password.value }))
  } else {
    await new Promise((r) => setTimeout(r, 700))
    err = { message: 'Invalid login credentials' }
  }
  sending.value = false
  password.value = ''
  if (!err) return // langkah 2FA diambil alih AdminApp lewat onAuthStateChange
  error.value = /fetch|network/i.test(err.message)
    ? 'Tidak bisa terhubung ke server. Cek koneksi internet.'
    : /rate limit|too many|security purposes/i.test(err.message)
      ? 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.'
      : 'Email atau password salah. Belum pernah membuat password? Pakai "Link ke email" lalu buat password di Ringkasan.'
}

function switchMode(next) {
  mode.value = next
  error.value = ''
  sent.value = false
}

async function sendLink() {
  error.value = ''
  const value = address.value.trim().toLowerCase()
  if (!value) {
    error.value = 'Isi email dulu.'
    return
  }
  sending.value = true
  // Email selain admin tidak dikirimi apa pun, tapi pesannya dibuat sama supaya
  // orang lain tidak bisa menebak email mana yang terdaftar sebagai admin.
  if (value === ADMIN_EMAIL) {
    applyRemember(value)
    const { error: err } = await supabase.auth.signInWithOtp({
      email: value,
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` }
    })
    if (err && /fetch|network/i.test(err.message)) {
      sending.value = false
      error.value = 'Tidak bisa terhubung ke server. Cek koneksi internet.'
      return
    }
    if (err && /security purposes|rate limit|after \d+ seconds/i.test(err.message)) {
      sending.value = false
      error.value = 'Terlalu sering meminta link. Tunggu sebentar lalu coba lagi.'
      return
    }
  } else {
    await new Promise((r) => setTimeout(r, 700))
  }
  sending.value = false
  sent.value = true
}

// ---------- Langkah 2: authenticator ----------
const code = ref('')
const factorId = ref('')
const qr = ref('')
const secret = ref('')
const verifying = ref(false)
const preparing = ref(false)
const showSecret = ref(false)

async function prepareMfa() {
  error.value = ''
  code.value = ''
  preparing.value = true
  try {
    const { data: list, error: listErr } = await supabase.auth.mfa.listFactors()
    if (listErr) throw listErr
    if (props.step === 'mfa-verify') {
      factorId.value = list.totp[0]?.id || ''
    } else {
      // pendaftaran yang dulu tidak selesai dihapus dulu, baru buat QR baru
      for (const f of list.all.filter((x) => x.status === 'unverified')) {
        await supabase.auth.mfa.unenroll({ factorId: f.id })
      }
      const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Backoffice portofolio'
      })
      if (enrollErr) throw enrollErr
      factorId.value = data.id
      qr.value = data.totp.qr_code
      secret.value = data.totp.secret
    }
  } catch (err) {
    error.value = err.message
  }
  preparing.value = false
}

async function verify() {
  error.value = ''
  const digits = code.value.replace(/\D/g, '')
  if (digits.length !== 6) {
    error.value = 'Kode terdiri dari 6 angka.'
    return
  }
  // sesi yang sudah lolos 2FA disimpan sesuai pilihan "Ingat saya"
  applyRemember(props.email.toLowerCase())
  verifying.value = true
  const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId: factorId.value, code: digits })
  verifying.value = false
  if (err) {
    error.value = /invalid|expired/i.test(err.message) ? 'Kode salah atau sudah kedaluwarsa. Coba kode terbaru.' : err.message
    code.value = ''
    return
  }
  emit('verified')
}

// kirim otomatis begitu 6 angka terisi
watch(code, (v) => {
  if (v.replace(/\D/g, '').length === 6 && !verifying.value) verify()
})

watch(
  () => props.step,
  (s) => {
    if (s !== 'email') prepareMfa()
  }
)
onMounted(() => {
  if (props.step !== 'email') prepareMfa()
})
</script>

<template>
  <div class="auth-page">
    <!-- ---------- Panel merek ---------- -->
    <aside class="auth-brand">
      <div class="auth-brand-top">
        <BrandMark :size="44" on-dark />
        <span>
          <strong>Safira's Portfolio</strong>
          <small>Backoffice</small>
        </span>
      </div>
      <div class="auth-brand-copy">
        <h2>Semua isi portofolio, diatur dari satu tempat.</h2>
        <p>Proyek, pengalaman, profil, kontak, sampai teks tombol. Ubah di sini, situs langsung ikut berubah.</p>
      </div>
      <ul class="auth-points">
        <li><AppIcon name="mail" :size="16" /> Hanya email pemilik yang bisa masuk</li>
        <li><AppIcon name="shield" :size="16" /> Kode 2FA dari aplikasi authenticator</li>
        <li><AppIcon name="database" :size="16" /> Database menolak semua akun lain</li>
      </ul>
    </aside>

    <!-- ---------- Form ---------- -->
    <main class="auth-main">
      <!-- bilah atas: kembali ke situs + tema -->
      <div class="auth-top">
        <a class="back" href="/"><AppIcon name="arrowup" :size="15" class="back-arrow" /> Kembali ke situs</a>
        <span class="auth-top-actions">
          <button v-if="step !== 'email'" class="link-btn" type="button" @click="emit('signout')">Keluar</button>
          <button
            type="button"
            class="icon-btn theme-btn"
            :aria-label="theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'"
            :title="theme === 'dark' ? 'Tema terang' : 'Tema gelap'"
            @click="toggleTheme"
          >
            <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="17" />
          </button>
        </span>
      </div>

      <div class="auth-card">
        <div class="auth-mobile-mark">
          <BrandMark :size="40" />
          <strong>Safira's Portfolio</strong>
        </div>

        <!-- langkah 1 -->
        <template v-if="step === 'email'">
          <p class="eyebrow">Langkah 1 dari 2</p>
          <h1>Masuk ke backoffice</h1>

          <p v-if="notice" class="notice warn"><AppIcon name="alert" :size="16" /> <span>{{ notice }}</span></p>

          <div class="seg" role="tablist" aria-label="Cara masuk">
            <button type="button" role="tab" :aria-selected="mode === 'password'" :class="{ on: mode === 'password' }" @click="switchMode('password')">
              Password
            </button>
            <button type="button" role="tab" :aria-selected="mode === 'link'" :class="{ on: mode === 'link' }" @click="switchMode('link')">
              Link ke email
            </button>
          </div>

          <form v-if="mode === 'password'" class="auth-form" @submit.prevent="signInPassword">
            <label class="input-icon">
              <AppIcon name="mail" :size="18" />
              <input v-model="address" name="email" type="email" autocomplete="username" placeholder="email@contoh.com" required />
            </label>
            <label class="input-icon">
              <AppIcon name="lock" :size="18" />
              <input
                v-model="password"
                name="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Password backoffice"
                required
              />
              <button
                type="button"
                class="icon-btn mini"
                :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                @click="showPassword = !showPassword"
              >
                <AppIcon :name="showPassword ? 'eyeoff' : 'eye'" :size="16" />
              </button>
            </label>
            <label class="remember">
              <input v-model="remember" type="checkbox" />
              <span>Ingat saya di komputer ini</span>
            </label>
            <button class="btn-primary block" type="submit" :disabled="sending">
              {{ sending ? 'Memeriksa...' : 'Masuk' }}
            </button>
            <p class="fine">Password ini khusus backoffice, bukan password Gmail. Buat atau ganti di Ringkasan &gt; Password masuk.</p>
          </form>

          <template v-else-if="!sent">
            <p class="muted">Link masuk dikirim ke email admin, tanpa password.</p>
            <form class="auth-form" @submit.prevent="sendLink">
              <label class="input-icon">
                <AppIcon name="mail" :size="18" />
                <input v-model="address" type="email" autocomplete="email" placeholder="email@contoh.com" required />
              </label>
              <label class="remember">
                <input v-model="remember" type="checkbox" />
                <span>Ingat saya di komputer ini</span>
              </label>
              <button class="btn-primary block" type="submit" :disabled="sending">
                {{ sending ? 'Mengirim...' : 'Kirim link masuk' }}
              </button>
            </form>
          </template>

          <div v-else class="sent">
            <span class="sent-icon"><AppIcon name="mail" :size="22" /></span>
            <p>
              Kalau <strong>{{ address }}</strong> terdaftar sebagai admin, link masuk sudah dikirim ke sana.
              Buka email itu lalu klik linknya. Cek juga folder spam.
            </p>
            <button class="btn-ghost small" @click="sent = false">Pakai email lain</button>
          </div>
        </template>

        <!-- langkah 2: daftar authenticator -->
        <template v-else-if="step === 'mfa-enroll'">
          <p class="eyebrow">Langkah 2 dari 2 · sekali saja</p>
          <h1>Aktifkan 2FA</h1>
          <p class="muted">
            Scan QR ini dengan Google Authenticator, Microsoft Authenticator, atau 2FAS, lalu ketik 6 angka yang muncul.
          </p>

          <div class="qr-box">
            <span v-if="preparing" class="spinner" aria-label="Menyiapkan QR"></span>
            <img v-else-if="qr" :src="qr" alt="QR code 2FA" width="176" height="176" />
          </div>
          <button v-if="secret" type="button" class="link-btn" @click="showSecret = !showSecret">
            {{ showSecret ? 'Sembunyikan kode manual' : 'Tidak bisa scan? Tampilkan kode manual' }}
          </button>
          <code v-if="showSecret" class="secret">{{ secret }}</code>
        </template>

        <!-- langkah 2: verifikasi -->
        <template v-else>
          <p class="eyebrow">Langkah 2 dari 2</p>
          <h1>Kode authenticator</h1>
          <p class="muted">Buka aplikasi authenticator di HP lalu ketik 6 angka untuk <strong>{{ email }}</strong>.</p>
        </template>

        <form v-if="step !== 'email'" class="auth-form" @submit.prevent="verify">
          <input
            v-model="code"
            class="code-input"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="7"
            placeholder="000000"
            aria-label="Kode 6 angka"
            :disabled="preparing || !factorId"
            autofocus
          />
          <label class="remember">
            <input v-model="remember" type="checkbox" />
            <span>Ingat saya di komputer ini</span>
          </label>
          <button class="btn-primary block" type="submit" :disabled="verifying || preparing || !factorId">
            {{ verifying ? 'Memeriksa...' : 'Verifikasi' }}
          </button>
        </form>

        <p v-if="error" class="auth-error" role="alert"><AppIcon name="alert" :size="16" /> {{ error }}</p>

        <p v-if="step === 'mfa-verify'" class="fine">
          HP hilang? Hapus faktor MFA akun ini di Supabase (Authentication &gt; Users), lalu masuk lagi untuk scan QR baru.
        </p>

      </div>
    </main>
  </div>
</template>
