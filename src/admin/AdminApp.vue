<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { supabase, STORAGE_BUCKET } from '../lib/supabase'
import { localRows } from '../content'
import { profile as localProfile } from '../data/profile'
import { collections } from './collections'
import CollectionEditor from './CollectionEditor.vue'
import { toasts, toast } from './toast'

// Hanya akun ini yang boleh mengubah data. Aturan yang sama dijaga di database (supabase/schema.sql),
// jadi pengecekan di sini hanya untuk tampilan; keamanannya tetap di database.
const ADMIN_EMAIL = 'firafizua@gmail.com'

const session = ref(null)
const ready = ref(false)
const email = ref('')
const sent = ref(false)
const authError = ref('')
const sending = ref(false)
const menuOpen = ref(false)

const isAdmin = computed(() => session.value?.user?.email?.toLowerCase() === ADMIN_EMAIL)

const activeTab = ref('overview')
const activeCollection = computed(() => collections.find((c) => c.key === activeTab.value))
const pageTitle = computed(() => activeCollection.value?.label || 'Ringkasan')

let subscription = null

onMounted(async () => {
  document.title = 'Backoffice, Portfolio'
  if (!supabase) {
    ready.value = true
    return
  }
  const { data } = await supabase.auth.getSession()
  session.value = data.session
  ready.value = true
  subscription = supabase.auth.onAuthStateChange((_event, s) => {
    const wasAdmin = isAdmin.value
    session.value = s
    if (!wasAdmin && isAdmin.value) loadOverview()
  }).data.subscription
  if (isAdmin.value) loadOverview()
})

onBeforeUnmount(() => subscription?.unsubscribe())

function openTab(key) {
  activeTab.value = key
  menuOpen.value = false
}

// ---------- Login ----------
async function sendLink() {
  authError.value = ''
  if (!email.value.trim()) {
    authError.value = 'Isi email dulu.'
    return
  }
  sending.value = true
  const { error } = await supabase.auth.signInWithOtp({
    email: email.value.trim(),
    // akun admin dibuat manual di dashboard Supabase; email lain tidak bisa mendaftar dari sini
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` }
  })
  sending.value = false
  if (error) {
    authError.value = /fetch/i.test(error.message)
      ? 'Tidak bisa terhubung ke Supabase. Cek koneksi internet.'
      : /signups not allowed|not found/i.test(error.message)
        ? 'Email ini belum terdaftar di Supabase (Authentication > Users).'
        : error.message
    return
  }
  sent.value = true
}

async function signOut() {
  await supabase.auth.signOut()
  session.value = null
  sent.value = false
}

// ---------- Ringkasan: jumlah data per koleksi ----------
const counts = ref({})

async function loadCounts() {
  const entries = await Promise.all(
    collections.map(async (c) => {
      let q = supabase.from(c.table).select('id', { count: 'exact', head: true })
      for (const [k, v] of Object.entries(c.filter)) q = q.eq(k, v)
      const { count, error } = await q
      // null = tabel belum ada (migrasi belum dijalankan); tidak dianggap kosong saat impor
      return [c.key, error ? null : count ?? 0]
    })
  )
  counts.value = Object.fromEntries(entries)
}


// ---------- Badge status ----------
const settings = ref({ status_show: true, status_en: '', status_id: '' })
const savingSettings = ref(false)

// ---------- Profil & CV (kosong = pakai teks bawaan di src/data/profile.js) ----------
const profileForm = ref({ tagline_en: '', tagline_id: '', about_en: '', about_id: '', roles: '', cv_url: '' })
const savingProfile = ref(false)
const uploadingCv = ref(false)
const fallbackAbout = (lang) => localProfile.about.map((p) => p[lang]).join('\n\n')

async function loadSettings() {
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
  if (error) {
    toast(error.message, 'error')
    return
  }
  if (!data) return
  settings.value = data
  profileForm.value = {
    tagline_en: data.tagline_en || localProfile.tagline.en,
    tagline_id: data.tagline_id || localProfile.tagline.id,
    about_en: data.about_en || fallbackAbout('en'),
    about_id: data.about_id || fallbackAbout('id'),
    roles: (data.roles?.length ? data.roles : localProfile.roles).join(', '),
    cv_url: data.cv_url || ''
  }
}

async function saveProfile() {
  savingProfile.value = true
  const f = profileForm.value
  const { error } = await supabase
    .from('site_settings')
    .update({
      tagline_en: f.tagline_en.trim(),
      tagline_id: f.tagline_id.trim(),
      about_en: f.about_en.trim(),
      about_id: f.about_id.trim(),
      roles: f.roles.split(',').map((x) => x.trim()).filter(Boolean),
      cv_url: f.cv_url || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', 1)
  savingProfile.value = false
  if (error) toast(error.message, 'error')
  else toast('Profil disimpan.')
}

async function uploadCv(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  if (file.type !== 'application/pdf') {
    toast('CV harus berupa PDF.', 'error')
    return
  }
  uploadingCv.value = true
  const path = `cv/${Date.now()}-cv.pdf`
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { contentType: 'application/pdf' })
  uploadingCv.value = false
  if (error) {
    toast(`Upload gagal: ${error.message}`, 'error')
    return
  }
  profileForm.value.cv_url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl
  await saveProfile()
}

async function saveSettings() {
  savingSettings.value = true
  const { status_show, status_en, status_id } = settings.value
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 1, status_show, status_en, status_id, updated_at: new Date().toISOString() })
  savingSettings.value = false
  if (error) toast(error.message, 'error')
  else toast('Badge status disimpan.')
}

function loadOverview() {
  loadCounts()
  loadSettings()
}

// ---------- Impor data lokal (sekali, saat database masih kosong) ----------
const importing = ref(false)

// Hanya tabel yang masih kosong yang diisi, jadi data yang sudah ada tidak pernah dobel.
const emptyTables = computed(() => {
  const tables = [...new Set(collections.map((c) => c.table))]
  return tables.filter((t) => collections.filter((c) => c.table === t).every((c) => counts.value[c.key] === 0))
})

async function importLocal() {
  const tables = emptyTables.value
  if (!tables.length) return
  importing.value = true
  try {
    const all = localRows()
    const done = []
    for (const table of tables) {
      const rows = all[table] || []
      if (!rows.length) continue
      const { error } = await supabase.from(table).insert(rows)
      if (error) throw error
      done.push(`${rows.length} ${table}`)
    }
    toast(`Impor selesai: ${done.join(', ')}.`)
    loadCounts()
  } catch (err) {
    toast(err.message, 'error')
  }
  importing.value = false
}
</script>

<template>
  <div class="admin">
    <!-- ---------- Belum tersambung ---------- -->
    <div v-if="!supabase" class="auth-page">
      <div class="auth-card">
        <span class="auth-logo">S</span>
        <h1>Backoffice belum tersambung</h1>
        <p>Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di <code>.env.local</code> (lokal) atau Environment Variables di Vercel, lalu jalankan ulang.</p>
        <a class="btn-ghost" href="/">Kembali ke situs</a>
      </div>
    </div>

    <div v-else-if="!ready" class="auth-page">
      <span class="spinner" aria-label="Memuat"></span>
    </div>

    <!-- ---------- Login ---------- -->
    <div v-else-if="!session" class="auth-page">
      <div class="auth-card">
        <span class="auth-logo">S</span>
        <h1>Masuk ke backoffice</h1>
        <template v-if="!sent">
          <p>Kami kirim link masuk ke email admin. Tidak perlu password.</p>
          <form class="login" @submit.prevent="sendLink">
            <label class="input-icon">
              <AppIcon name="mail" :size="18" />
              <input v-model="email" type="email" autocomplete="email" placeholder="email@contoh.com" required />
            </label>
            <button class="btn-primary block" type="submit" :disabled="sending">
              {{ sending ? 'Mengirim...' : 'Kirim link masuk' }}
            </button>
          </form>
          <p v-if="authError" class="auth-error" role="alert"><AppIcon name="alert" :size="16" /> {{ authError }}</p>
        </template>
        <div v-else class="sent">
          <span class="sent-icon"><AppIcon name="mail" :size="24" /></span>
          <p>Link masuk sudah dikirim ke <strong>{{ email }}</strong>. Buka email itu lalu klik linknya.</p>
          <button class="btn-ghost" @click="sent = false">Pakai email lain</button>
        </div>
        <a class="back" href="/">← Kembali ke situs</a>
      </div>
    </div>

    <!-- ---------- Bukan admin ---------- -->
    <div v-else-if="!isAdmin" class="auth-page">
      <div class="auth-card">
        <span class="auth-logo warn">!</span>
        <h1>Akses ditolak</h1>
        <p>Akun <strong>{{ session.user.email }}</strong> bukan admin portofolio ini.</p>
        <button class="btn-ghost" @click="signOut">Keluar</button>
      </div>
    </div>

    <!-- ---------- Dashboard ---------- -->
    <div v-else class="shell">
      <aside class="side" :class="{ open: menuOpen }">
        <div class="brand">
          <span class="auth-logo small">S</span>
          <span>
            <strong>Backoffice</strong>
            <small>Portofolio Safira</small>
          </span>
        </div>

        <nav class="nav">
          <button class="nav-item" :class="{ on: activeTab === 'overview' }" @click="openTab('overview')">
            <AppIcon name="layout" :size="18" />
            <span>Ringkasan</span>
          </button>
          <p class="nav-group">Konten</p>
          <button
            v-for="c in collections"
            :key="c.key"
            class="nav-item"
            :class="{ on: activeTab === c.key }"
            @click="openTab(c.key)"
          >
            <AppIcon :name="c.icon" :size="18" />
            <span>{{ c.label }}</span>
            <small v-if="counts[c.key] !== undefined" class="count">{{ counts[c.key] }}</small>
          </button>
        </nav>

        <div class="side-foot">
          <div class="who">
            <span class="avatar">{{ session.user.email.charAt(0).toUpperCase() }}</span>
            <span class="who-mail">{{ session.user.email }}</span>
          </div>
          <button class="btn-ghost block" @click="signOut">
            <AppIcon name="logout" :size="16" />
            Keluar
          </button>
        </div>
      </aside>

      <!-- HP: klik area gelap untuk menutup menu -->
      <div v-if="menuOpen" class="scrim" aria-hidden="true" @click="menuOpen = false"></div>

      <div class="body">
        <header class="topbar">
          <button class="icon-btn menu-btn" aria-label="Menu" @click="menuOpen = !menuOpen">
            <AppIcon :name="menuOpen ? 'x' : 'menu'" :size="20" />
          </button>
          <h1>{{ pageTitle }}</h1>
          <a class="btn-ghost" href="/" target="_blank" rel="noopener">
            <AppIcon name="external" :size="15" />
            Lihat situs
          </a>
        </header>

        <main class="content">
          <!-- ---------- Ringkasan ---------- -->
          <div v-if="activeTab === 'overview'" class="overview">
            <section class="stat-grid">
              <button v-for="c in collections" :key="c.key" class="stat" @click="openTab(c.key)">
                <span class="stat-icon"><AppIcon :name="c.icon" :size="20" /></span>
                <strong>{{ counts[c.key] ?? '–' }}</strong>
                <span>{{ c.label }}</span>
              </button>
            </section>

            <div class="panels">
              <form class="panel" @submit.prevent="saveSettings">
                <div class="panel-head">
                  <h2>Badge status di hero</h2>
                  <span class="pill" :class="settings.status_show ? 'on' : 'off'">
                    {{ settings.status_show ? 'Tampil' : 'Disembunyikan' }}
                  </span>
                </div>

                <!-- pratinjau badge seperti di situs -->
                <div class="badge-preview" :class="{ muted: !settings.status_show }">
                  <span class="dot" aria-hidden="true"></span>
                  {{ settings.status_en || 'Teks badge' }}
                </div>

                <label class="switch-row">
                  <span>Tampilkan badge di situs</span>
                  <input v-model="settings.status_show" type="checkbox" class="switch" />
                </label>
                <label class="lang-input">
                  <span class="lang">EN</span>
                  <input v-model="settings.status_en" type="text" />
                </label>
                <label class="lang-input">
                  <span class="lang">ID</span>
                  <input v-model="settings.status_id" type="text" />
                </label>
                <button class="btn-primary" type="submit" :disabled="savingSettings">
                  <AppIcon name="check" :size="16" />
                  {{ savingSettings ? 'Menyimpan...' : 'Simpan' }}
                </button>
              </form>

              <form class="panel wide" @submit.prevent="saveProfile">
                <div class="panel-head">
                  <h2>Profil &amp; CV</h2>
                </div>

                <div class="cv-row">
                  <span>
                    <strong>File CV</strong>
                    <small v-if="profileForm.cv_url">
                      <a :href="profileForm.cv_url" target="_blank" rel="noopener">Lihat CV yang dipakai</a>
                    </small>
                    <small v-else>Masih memakai <code>{{ localProfile.cv }}</code> bawaan situs</small>
                  </span>
                  <label class="btn-ghost">
                    <AppIcon name="upload" :size="16" />
                    {{ uploadingCv ? 'Mengunggah...' : 'Unggah CV (PDF)' }}
                    <input type="file" accept="application/pdf" hidden :disabled="uploadingCv" @change="uploadCv" />
                  </label>
                </div>

                <label class="field-label" for="roles">Peran yang diketik di hero (pisahkan dengan koma)</label>
                <input id="roles" v-model="profileForm.roles" type="text" placeholder="Full Stack Developer, Data Analyst" />

                <span class="field-label">Tagline di hero</span>
                <label class="lang-input">
                  <span class="lang">EN</span>
                  <input v-model="profileForm.tagline_en" type="text" />
                </label>
                <label class="lang-input">
                  <span class="lang">ID</span>
                  <input v-model="profileForm.tagline_id" type="text" />
                </label>

                <span class="field-label">About me (pisahkan paragraf dengan baris kosong, **teks** jadi tebal)</span>
                <label class="lang-input">
                  <span class="lang">EN</span>
                  <textarea v-model="profileForm.about_en" rows="6"></textarea>
                </label>
                <label class="lang-input">
                  <span class="lang">ID</span>
                  <textarea v-model="profileForm.about_id" rows="6"></textarea>
                </label>

                <button class="btn-primary" type="submit" :disabled="savingProfile">
                  <AppIcon name="check" :size="16" />
                  {{ savingProfile ? 'Menyimpan...' : 'Simpan profil' }}
                </button>
              </form>

              <div class="panel">
                <div class="panel-head">
                  <h2>Impor data lokal</h2>
                </div>
                <p>Salin isi <code>src/data/</code> ke database. Hanya bagian yang masih kosong yang diisi, jadi aman diklik kapan saja.</p>
                <p v-if="Object.values(counts).includes(null)" class="hint warn">
                  <AppIcon name="alert" :size="15" /> Sebagian tabel belum ada. Jalankan dulu
                  <code>supabase/migrations/2026-12-10-konten-dinamis.sql</code> di Supabase SQL Editor.
                </p>
                <p v-if="!emptyTables.length" class="hint">
                  <AppIcon name="check" :size="15" /> Semua bagian sudah berisi data, impor tidak diperlukan.
                </p>
                <button class="btn-ghost" :disabled="importing || !emptyTables.length" @click="importLocal">
                  <AppIcon name="upload" :size="16" />
                  {{ importing ? 'Mengimpor...' : 'Impor data lokal' }}
                </button>
              </div>
            </div>
          </div>

          <CollectionEditor v-else :collection="activeCollection" @changed="loadCounts" />
        </main>
      </div>
    </div>

    <!-- ---------- Toast ---------- -->
    <div class="toasts" aria-live="polite">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type">
        <AppIcon :name="t.type === 'error' ? 'alert' : 'check'" :size="17" />
        {{ t.message }}
      </div>
    </div>
  </div>
</template>

<style>
/* Gaya backoffice; memakai token warna situs dari style.css */
.admin {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

.admin code {
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--surface-2);
  font-size: 0.85em;
}

/* ---------- Tombol ---------- */
.admin .btn-primary,
.admin .btn-ghost,
.admin .btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, filter 0.15s ease;
}

.admin .btn-primary {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.admin .btn-primary:hover {
  filter: brightness(1.08);
}

.admin .btn-ghost {
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text);
}

.admin .btn-ghost:hover {
  background: var(--surface-2);
}

.admin .btn-danger {
  border: 1px solid #dc2626;
  background: #dc2626;
  color: #fff;
}

.admin .btn-danger:hover {
  filter: brightness(1.08);
}

.admin .btn-primary:disabled,
.admin .btn-ghost:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.admin .block {
  width: 100%;
}

.admin .small {
  min-height: 36px;
  padding: 0 12px;
  font-size: 0.82rem;
}

.admin .icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: var(--text-2);
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.admin .icon-btn:hover {
  background: var(--surface-2);
  color: var(--text);
}

.admin .icon-btn.danger:hover {
  background: #fee2e2;
  color: #b42318;
}

.admin .icon-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.admin .icon-btn.mini {
  width: 28px;
  height: 28px;
  font-size: 0.8rem;
}

.admin .pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
}

.admin .pill.on {
  background: #dcfce7;
  color: #15803d;
}

.admin .pill.off {
  background: var(--surface-2);
  color: var(--text-3);
}

.admin .spinner {
  width: 26px;
  height: 26px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: admin-spin 0.8s linear infinite;
}

@keyframes admin-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Halaman login ---------- */
.admin .auth-page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at 20% 10%, var(--accent-soft), transparent 45%),
    var(--bg);
}

.admin .auth-card {
  display: grid;
  gap: 14px;
  width: min(420px, 100%);
  padding: 32px 28px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: 0 24px 60px -32px rgba(15, 27, 61, 0.4);
}

.admin .auth-card h1 {
  font-size: 1.45rem;
  font-weight: 800;
}

.admin .auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 1.3rem;
  font-weight: 800;
}

.admin .auth-logo.small {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  font-size: 1.05rem;
}

.admin .auth-logo.warn {
  background: #fee2e2;
  color: #b42318;
}

.admin .login {
  display: grid;
  gap: 10px;
}

.admin .input-icon {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text-3);
}

.admin .input-icon:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.admin .input-icon input {
  flex: 1;
  min-height: 46px;
  border: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  outline: none;
}

.admin .auth-error {
  display: flex;
  gap: 6px;
  color: #b42318;
  font-size: 0.86rem;
  font-weight: 600;
}

.admin .sent {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 18px;
  border-radius: 14px;
  background: var(--surface-2);
  text-align: center;
}

.admin .sent-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
}

.admin .back {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-3);
}

.admin .back:hover {
  color: var(--accent);
}

/* ---------- Kerangka dashboard ---------- */
.admin .shell {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
}

.admin .side {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100vh;
  padding: 20px 14px;
  border-right: 1px solid var(--border);
  background: var(--surface);
}

.admin .brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 6px;
}

.admin .brand strong {
  display: block;
  font-size: 0.98rem;
}

.admin .brand small {
  font-size: 0.78rem;
  color: var(--text-3);
}

.admin .nav {
  display: grid;
  gap: 2px;
}

.admin .nav-group {
  margin: 14px 10px 6px;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-3);
}

.admin .nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 42px;
  padding: 0 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.admin .nav-item span {
  flex: 1;
}

.admin .nav-item:hover {
  background: var(--surface-2);
  color: var(--text);
}

.admin .nav-item.on {
  background: var(--accent-soft);
  color: var(--accent);
}

.admin .count {
  min-width: 24px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text-3);
  font-size: 0.74rem;
  font-weight: 700;
  text-align: center;
}

.admin .nav-item.on .count {
  background: var(--surface);
  color: var(--accent);
}

.admin .side-foot {
  display: grid;
  gap: 10px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.admin .who {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 0 4px;
}

.admin .avatar {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.85rem;
  font-weight: 800;
}

.admin .who-mail {
  overflow: hidden;
  font-size: 0.82rem;
  color: var(--text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin .body {
  min-width: 0;
}

.admin .topbar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 68px;
  padding: 0 clamp(16px, 4vw, 36px);
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}

.admin .topbar h1 {
  flex: 1;
  font-size: 1.3rem;
  font-weight: 800;
}

.admin .menu-btn {
  display: none;
}

.admin .content {
  max-width: 1080px;
  padding: 28px clamp(16px, 4vw, 36px) 60px;
}

/* ---------- Ringkasan ---------- */
.admin .overview {
  display: grid;
  gap: 24px;
}

.admin .stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 12px;
}

.admin .stat {
  display: grid;
  justify-items: start;
  gap: 4px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}

.admin .stat:hover {
  background: var(--surface-2);
}

.admin .stat strong {
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text);
}

.admin .stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  margin-bottom: 6px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}

.admin .panels {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 16px;
  align-items: start;
}

.admin .panel {
  display: grid;
  gap: 14px;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}

.admin .panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.admin .panel h2 {
  font-size: 1.02rem;
  font-weight: 800;
}

.admin .panel p {
  font-size: 0.9rem;
}

.admin .panel > .btn-primary,
.admin .panel > .btn-ghost {
  justify-self: start;
}

.admin .hint {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #15803d;
  font-weight: 600;
}

.admin .hint.warn {
  display: block;
  color: #b45309;
}

.admin .badge-preview {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg);
  font-size: 0.84rem;
  font-weight: 600;
}

.admin .badge-preview.muted {
  opacity: 0.45;
  text-decoration: line-through;
}

.admin .dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.2);
}

.admin .switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.admin .switch {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 24px;
  margin: 0;
  border-radius: 999px;
  background: var(--border-strong);
  appearance: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.admin .switch::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s ease;
}

.admin .switch:checked {
  background: var(--accent);
}

.admin .switch:checked::after {
  transform: translateX(20px);
}

.admin .lang-input {
  display: grid;
  grid-template-columns: 40px 1fr;
}

.admin .lang {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-strong);
  border-right: none;
  border-radius: 10px 0 0 10px;
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 0.72rem;
  font-weight: 800;
}

.admin .lang-input textarea,
.admin .panel > input[type='text'] {
  padding: 9px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 0 10px 10px 0;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
  resize: vertical;
}

.admin .panel > input[type='text'] {
  min-height: 42px;
  border-radius: 10px;
}

.admin .lang-input textarea:focus,
.admin .panel > input[type='text']:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

/* panel profil memenuhi satu baris penuh, di bawah badge dan impor */
.admin .panel.wide {
  grid-column: 1 / -1;
  order: 1;
}

.admin .panel .field-label {
  margin-bottom: -6px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-2);
}

.admin .cv-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px dashed var(--border-strong);
  border-radius: 12px;
}

.admin .cv-row > span {
  display: grid;
  gap: 2px;
}

.admin .cv-row small,
.admin .cv-row a {
  font-size: 0.8rem;
  color: var(--text-3);
}

.admin .cv-row a {
  color: var(--accent);
}

.admin .cv-row .btn-ghost {
  cursor: pointer;
}

.admin .lang-input input {
  min-height: 42px;
  padding: 9px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 0 10px 10px 0;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
}

.admin .lang-input input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

/* ---------- Toast ---------- */
.admin .toasts {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1000;
  display: grid;
  gap: 8px;
}

.admin .toast {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 380px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #0f1b3d;
  color: #fff;
  font-size: 0.88rem;
  font-weight: 600;
  box-shadow: 0 16px 40px -16px rgba(0, 0, 0, 0.5);
  animation: toast-in 0.25s ease;
}

.admin .toast.success svg {
  color: #4ade80;
}

.admin .toast.error {
  background: #7f1d1d;
}

@keyframes toast-in {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
}

@media (max-width: 900px) {
  .admin .panels {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 820px) {
  .admin .shell {
    grid-template-columns: 1fr;
  }

  .admin .side {
    position: fixed;
    z-index: 20;
    left: 0;
    width: 270px;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: 0 0 40px rgba(0, 0, 0, 0.25);
  }

  .admin .side.open {
    transform: none;
  }

  .admin .menu-btn {
    display: inline-flex;
  }

  .admin .scrim {
    position: fixed;
    inset: 0;
    z-index: 15;
    background: rgba(8, 13, 28, 0.4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .admin .spinner,
  .admin .toast {
    animation: none;
  }
}
</style>
